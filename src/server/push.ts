import { generatedScans } from '../lib/generatedTrack';
import {
  carriesBack, collectedFromPickupPoint, currentScan, EARLY_STAGES, isFinal, keptEnd, laterAtOneInstant, MOVED_AFTER_DELIVERY_MS, returnUnderWay,
  sortEventsDesc, stepRank,
} from '../lib/stages';
import 'server-only';

import { connect, constants as http2Constants } from 'node:http2';
import { createHash, createPrivateKey, type KeyObject } from 'node:crypto';
import { SignJWT } from 'jose';
import { DateTime, FixedOffsetZone, IANAZone, type Zone } from 'luxon';
import webpush from 'web-push';
import { countryName, trackingPlace } from 'universal-parcel-scraper/app';
import { locatePlace } from 'universal-parcel-scraper/places';
import { CARRIER_CAPABILITIES, type ApiParcelAlertPreset } from '../generated/apiContract';
import { dayAndTime, firstOfMonth } from '../lib/format';
import { catalogLanguage, tagLocale, type Locale } from '../lib/locale';
import { deliveryWallClock, filled, languageTags, translateMessage, withClockTime } from '../lib/messages';
import { collectByWords } from '../lib/parcelStatus';
import { ALERT_PRESET_STAGES } from '../lib/notificationPresets';
import { pickupPoint } from '../lib/pickupPoint';
import type { PushKind } from '../lib/pushKinds';
import { romanisesPlace } from '../lib/scanPlace';
import { capitalized } from '../peek/parcel/summary';
import { parcelPrivateValues, PRIVATE_CARRIER_DATA, viewerLocation } from './privateDetails';
import { FCMAuthError, FcmClient, FCMError, fcmTokenGone } from './fcm';
import { parcelNumberMask } from './hiddenNumbers';
import { EVENING_HOUR } from './deliveryRound';
import { NonPublicAddressError, postToPublicEndpoint, type AddressLookup } from './publicAddress';
import { servedPlannedSteps, servedWrittenSteps } from './plannedSteps';
import { recordAccountPushSent, recordParcelAlertRemoved, recordParcelAlertSent, recordRoundAlertSilenced } from './metrics';
import { errorType, logOperationalEvent } from './observability';
import { outdatedTimetable } from './forwarderTimetable';
import { providerCopyScans } from './providerCopies';
import { checkVapidKeys, pushSettings } from './pushSettings';
import { copyTellsProblem, deliveriesToldByDay, lateScans, providerTwins, relayCopies, relayRepeats } from './relayCopies';
import { repeatedScans } from './scanRepeats';
import { stageNotices } from './stageNotices';
import { messagesFor } from './requestLocale';
import { QUIET_STAGES, returnStart, returnStep, withRelayStates } from './returnInProgress';
import { roundGoesToPoint } from './roundToPoint';
import { isSentBack, returnWord, wayBack } from './sentBack';
import { siteName } from './siteSettings';
import { beforeParcelNotification, buggyDevices, sweepAppNotices, withoutParcel, type AppSend } from './appBugNotices';
import { EXPIRED_PUSH_ENDPOINT, type AppDeviceBuild, type NativePushRetry, type RecentScan, type SupabaseServiceClient } from './supabase';
import { errorMessage, isRecord, type JsonObject } from './types';
import { WorkerLease } from './workerLease';

/**
 * What a notification says beyond the app's own words for a parcel's stages.
 * Its title is the news; the line under it names the parcel, then says when it
 * arrives or what the step means. Those sentences start in lower case where
 * their language allows, and are capitalised when no name comes before them.
 * Nothing assumes the reader is the recipient: an account also follows the
 * parcels it sends. `{{site}}` is the product's name.
 */
const PUSH_COPY: Record<Locale, Record<string, string>> = {
  en: {
    test_title: 'You’ll hear from {{site}}',
    test_body: 'This device gets a notification for the steps you chose. Change them any time in Settings › Notifications.',
    friend_title: '{{name}} is in',
    friend_body: 'Your passports are side by side now. Have a peek.',
    email_added_title: 'Added from your email',
    assistant_added_title: 'Added by {{name}}',
    update: 'Parcel update',
    title_registered: 'Label created',
    title_in_transit: 'On its way',
    title_ready_for_pickup: 'Ready for pickup',
    title_last_day: 'Last day to collect is tomorrow',
    title_delivered: 'It’s arrived',
    title_collected: 'Picked up',
    title_failed_attempt: 'Delivery missed',
    title_back: 'Back with the sender',
    body_update: 'tap to see what’s new',
    body_pending: 'waiting for the carrier’s first scan',
    body_registered: 'the carrier doesn’t have it yet',
    body_accepted: 'off it goes',
    body_in_transit: 'one step closer',
    body_customs: '{{site}} is keeping an eye on it',
    body_exception: 'the carrier flagged a problem. Tap to see what to do.',
    body_out_for_delivery: 'almost there',
    body_ready_for_pickup: 'waiting at the pickup point',
    body_delivered: 'delivered',
    body_collected: 'picked up',
    body_failed_attempt: 'the carrier couldn’t deliver it. Tap to see what happens next.',
    body_returning: 'returning to the sender',
    body_returned: 'the carrier sent it back',
    body_back: 'the return is complete',
    delivered_time: 'delivered at {{time}}',
    delivered_date: 'delivered on {{date}} at {{time}}',
    collected_time: 'picked up at {{time}}',
    collected_date: 'picked up on {{date}} at {{time}}',
    eta_day: 'arriving {{date}}',
    eta_date: 'arriving {{date}}',
    eta_changed_day: 'now arriving {{date}}',
    eta_changed_date: 'now arriving {{date}}',
    eta_by_day: 'arriving by {{date}}',
    eta_by_date: 'arriving by {{date}}',
    eta_window: 'arriving between {{from}} and {{to}}',
    eta_changed_by_day: 'now arriving by {{date}}',
    eta_changed_by_date: 'now arriving by {{date}}',
    eta_changed_window: 'now arriving between {{from}} and {{to}}',
  },
  de: {
    test_title: 'Ab jetzt hörst du von {{site}}',
    test_body: 'Dieses Gerät bekommt Mitteilungen für die Schritte, die du gewählt hast. Ändern kannst du sie jederzeit unter Einstellungen › Mitteilungen.',
    friend_title: '{{name}} ist dabei',
    friend_body: 'Eure Reisepässe liegen jetzt nebeneinander. Wirf einen Blick drauf.',
    email_added_title: 'Aus deiner E-Mail hinzugefügt',
    assistant_added_title: 'Von {{name}} hinzugefügt',
    update: 'Neues vom Paket',
    title_registered: 'Etikett erstellt',
    title_in_transit: 'Unterwegs',
    title_ready_for_pickup: 'Abholbereit',
    title_last_day: 'Morgen ist der letzte Abholtag',
    title_delivered: 'Angekommen',
    title_collected: 'Abgeholt',
    title_failed_attempt: 'Zustellung verpasst',
    title_back: 'Wieder beim Absender',
    body_update: 'tippe, um zu sehen, was sich getan hat',
    body_pending: 'wartet auf den ersten Scan des Paketdienstes',
    body_registered: 'der Paketdienst hat das Paket noch nicht',
    body_accepted: 'und los geht’s',
    body_in_transit: 'wieder ein Stück näher',
    body_customs: '{{site}} behält es im Auge',
    body_exception: 'der Paketdienst meldet ein Problem. Tippe, um zu sehen, was zu tun ist.',
    body_out_for_delivery: 'fast da',
    body_ready_for_pickup: 'wartet an der Abholstelle',
    body_delivered: 'zugestellt',
    body_collected: 'abgeholt',
    body_failed_attempt: 'der Paketdienst konnte es nicht zustellen. Tippe, um zu sehen, wie es weitergeht.',
    body_returning: 'geht zurück an den Absender',
    body_returned: 'der Paketdienst hat es zurückgeschickt',
    body_back: 'die Rücksendung ist abgeschlossen',
    delivered_time: 'um {{time}} Uhr zugestellt',
    delivered_date: 'am {{date}} um {{time}} Uhr zugestellt',
    collected_time: 'um {{time}} Uhr abgeholt',
    collected_date: 'am {{date}} um {{time}} Uhr abgeholt',
    eta_day: 'kommt {{date}}',
    eta_date: 'kommt am {{date}}',
    eta_changed_day: 'neuer Liefertermin: {{date}}',
    eta_changed_date: 'neuer Liefertermin: {{date}}',
    eta_by_day: 'kommt bis {{date}}',
    eta_by_date: 'kommt bis zum {{date}}',
    eta_window: 'kommt zwischen dem {{from}} und dem {{to}}',
    eta_changed_by_day: 'neuer Liefertermin: bis {{date}}',
    eta_changed_by_date: 'neuer Liefertermin: bis zum {{date}}',
    eta_changed_window: 'neuer Liefertermin: zwischen dem {{from}} und dem {{to}}',
  },
  fr: {
    test_title: '{{site}} te tient au courant',
    test_body: 'Cet appareil reçoit une notification pour les étapes que tu as choisies. Change-les quand tu veux dans Réglages › Notifications.',
    friend_title: '{{name}} est de la partie',
    friend_body: 'Vos passeports sont maintenant côte à côte. Jette un œil.',
    email_added_title: 'Ajouté depuis ton e-mail',
    assistant_added_title: 'Ajouté par {{name}}',
    update: 'Des nouvelles du colis',
    title_registered: 'Étiquette créée',
    title_in_transit: 'En route',
    title_ready_for_pickup: 'Prêt à être retiré',
    title_last_day: 'Demain, dernier jour de retrait',
    title_delivered: 'Bien arrivé',
    title_collected: 'Colis retiré',
    title_failed_attempt: 'Livraison manquée',
    title_back: 'De retour chez l’expéditeur',
    body_update: 'touche pour voir ce qui a changé',
    body_pending: 'en attente du premier scan du transporteur',
    body_registered: 'le transporteur ne l’a pas encore reçu',
    body_accepted: 'c’est parti',
    body_in_transit: 'il se rapproche',
    body_customs: '{{site}} garde un œil dessus',
    body_exception: 'le transporteur signale un problème. Touche pour savoir quoi faire.',
    body_out_for_delivery: 'presque arrivé',
    body_ready_for_pickup: 'il attend au point de retrait',
    body_delivered: 'livré',
    body_collected: 'retiré',
    body_failed_attempt: 'le transporteur n’a pas pu le livrer. Touche pour voir la suite.',
    body_returning: 'il repart chez l’expéditeur',
    body_returned: 'le transporteur l’a renvoyé',
    body_back: 'le retour est terminé',
    delivered_time: 'livré à {{time}}',
    delivered_date: 'livré le {{date}} à {{time}}',
    collected_time: 'retiré à {{time}}',
    collected_date: 'retiré le {{date}} à {{time}}',
    eta_day: 'arrive {{date}}',
    eta_date: 'arrive le {{date}}',
    eta_changed_day: 'arrive désormais {{date}}',
    eta_changed_date: 'arrive désormais le {{date}}',
    eta_by_day: 'arrive d’ici {{date}}',
    eta_by_date: 'arrive d’ici le {{date}}',
    eta_window: 'arrive entre le {{from}} et le {{to}}',
    eta_changed_by_day: 'arrive désormais d’ici {{date}}',
    eta_changed_by_date: 'arrive désormais d’ici le {{date}}',
    eta_changed_window: 'arrive désormais entre le {{from}} et le {{to}}',
  },
  it: {
    test_title: '{{site}} ti terrà al corrente',
    test_body: 'Questo dispositivo riceve notifiche per i passaggi che hai scelto. Puoi cambiarli quando vuoi in Impostazioni › Notifiche.',
    friend_title: '{{name}} è nella tua cerchia',
    friend_body: 'I vostri passaporti ora sono fianco a fianco. Dai un’occhiata.',
    email_added_title: 'Aggiunto dalla tua e-mail',
    assistant_added_title: 'Aggiunto da {{name}}',
    update: 'Novità sul pacco',
    title_registered: 'Etichetta creata',
    title_in_transit: 'In viaggio',
    title_ready_for_pickup: 'Pronto per il ritiro',
    title_last_day: 'Domani ultimo giorno per il ritiro',
    title_delivered: 'È arrivato',
    title_collected: 'Ritirato',
    title_failed_attempt: 'Consegna mancata',
    title_back: 'Tornato al mittente',
    body_update: 'tocca per vedere cos’è cambiato',
    body_pending: 'in attesa della prima scansione del corriere',
    body_registered: 'il corriere non ha ancora il pacco',
    body_accepted: 'si parte',
    body_in_transit: 'un passo più vicino',
    body_customs: '{{site}} lo tiene d’occhio',
    body_exception: 'il corriere ha segnalato un problema. Tocca per vedere cosa fare.',
    body_out_for_delivery: 'manca poco',
    body_ready_for_pickup: 'in attesa al punto di ritiro',
    body_delivered: 'consegnato',
    body_collected: 'ritirato',
    body_failed_attempt: 'il corriere non è riuscito a consegnarlo. Tocca per vedere cosa succede ora.',
    body_returning: 'sta tornando al mittente',
    body_returned: 'il corriere lo ha rispedito indietro',
    body_back: 'la restituzione è completata',
    delivered_time: 'consegnato alle {{time}}',
    delivered_date: 'consegnato il giorno {{date}} alle {{time}}',
    collected_time: 'ritirato alle {{time}}',
    collected_date: 'ritirato il giorno {{date}} alle {{time}}',
    eta_day: 'arriva {{date}}',
    eta_date: 'arrivo previsto: {{date}}',
    eta_changed_day: 'ora arriva {{date}}',
    eta_changed_date: 'nuova data prevista: {{date}}',
    eta_by_day: 'arriva entro {{date}}',
    eta_by_date: 'arriva entro il giorno {{date}}',
    eta_window: 'arrivo previsto: {{from}} – {{to}}',
    eta_changed_by_day: 'ora arriva entro {{date}}',
    eta_changed_by_date: 'nuova data prevista: entro il giorno {{date}}',
    eta_changed_window: 'nuova data prevista: {{from}} – {{to}}',
  },
  es: {
    test_title: '{{site}} te mantendrá al tanto',
    test_body: 'Este dispositivo recibe notificaciones de los pasos que has elegido. Cámbialos cuando quieras en Ajustes › Notificaciones.',
    friend_title: '{{name}} se apunta',
    friend_body: 'Vuestros pasaportes ya están uno al lado del otro. Echa un vistazo.',
    email_added_title: 'Añadido desde tu correo',
    assistant_added_title: 'Añadido por {{name}}',
    update: 'Novedades del paquete',
    title_registered: 'Etiqueta creada',
    title_in_transit: 'En camino',
    title_ready_for_pickup: 'Listo para recoger',
    title_last_day: 'Mañana, último día de recogida',
    title_delivered: 'Ha llegado',
    title_collected: 'Recogido',
    title_failed_attempt: 'Entrega fallida',
    title_back: 'Ha vuelto al remitente',
    body_update: 'toca para ver qué hay de nuevo',
    body_pending: 'esperando el primer escaneo del transportista',
    body_registered: 'el transportista aún no lo tiene',
    body_accepted: 'en marcha',
    body_in_transit: 'un paso más cerca',
    body_customs: '{{site}} no lo pierde de vista',
    body_exception: 'el transportista ha detectado un problema. Toca para ver qué hacer.',
    body_out_for_delivery: 'ya casi llega',
    body_ready_for_pickup: 'esperando en el punto de recogida',
    body_delivered: 'entregado',
    body_collected: 'recogido',
    body_failed_attempt: 'el transportista no ha podido entregarlo. Toca para ver qué pasa ahora.',
    body_returning: 'se devuelve al remitente',
    body_returned: 'el transportista lo ha devuelto',
    body_back: 'la devolución ha terminado',
    delivered_time: 'entregado a las {{time}}',
    delivered_date: 'entregado el {{date}} a las {{time}}',
    collected_time: 'recogido a las {{time}}',
    collected_date: 'recogido el {{date}} a las {{time}}',
    eta_day: 'llega {{date}}',
    eta_date: 'llega el {{date}}',
    eta_changed_day: 'ahora llega {{date}}',
    eta_changed_date: 'ahora llega el {{date}}',
    eta_by_day: 'llega a más tardar {{date}}',
    eta_by_date: 'llega a más tardar el {{date}}',
    eta_window: 'llega entre el {{from}} y el {{to}}',
    eta_changed_by_day: 'ahora llega a más tardar {{date}}',
    eta_changed_by_date: 'ahora llega a más tardar el {{date}}',
    eta_changed_window: 'ahora llega entre el {{from}} y el {{to}}',
  },
  pt: {
    test_title: 'O {{site}} vai dando notícias',
    test_body: 'Este dispositivo recebe notificações dos passos que escolheste. Podes alterá-los quando quiseres em Definições › Notificações.',
    friend_title: '{{name}} juntou-se a ti',
    friend_body: 'Os vossos passaportes já estão lado a lado. Dá uma espreitadela.',
    email_added_title: 'Adicionada a partir do teu e-mail',
    assistant_added_title: 'Adicionada por {{name}}',
    update: 'Atualização da encomenda',
    title_registered: 'Etiqueta criada',
    title_in_transit: 'A caminho',
    title_ready_for_pickup: 'Pronta para levantamento',
    title_last_day: 'Amanhã é o último dia para levantar',
    title_delivered: 'Chegou',
    title_collected: 'Levantada',
    title_failed_attempt: 'Entrega falhada',
    title_back: 'Regressou ao remetente',
    body_update: 'toca para ver as novidades',
    body_pending: 'à espera do primeiro registo da transportadora',
    body_registered: 'a transportadora ainda não tem a encomenda',
    body_accepted: 'a viagem começou',
    body_in_transit: 'um passo mais perto',
    body_customs: 'o {{site}} está de olho nela',
    body_exception: 'a transportadora assinalou um problema. Toca para ver o que fazer.',
    body_out_for_delivery: 'quase a chegar',
    body_ready_for_pickup: 'à espera no ponto de levantamento',
    body_delivered: 'entregue',
    body_collected: 'levantada',
    body_failed_attempt: 'a transportadora não conseguiu entregá-la. Toca para ver o que se segue.',
    body_returning: 'a ser devolvida ao remetente',
    body_returned: 'a transportadora devolveu-a',
    body_back: 'a devolução está concluída',
    delivered_time: 'entregue às {{time}}',
    delivered_date: 'entregue a {{date}} às {{time}}',
    collected_time: 'levantada às {{time}}',
    collected_date: 'levantada a {{date}} às {{time}}',
    eta_day: 'chega {{date}}',
    eta_date: 'chega a {{date}}',
    eta_changed_day: 'afinal chega {{date}}',
    eta_changed_date: 'afinal chega a {{date}}',
    eta_by_day: 'chega até {{date}}',
    eta_by_date: 'chega até {{date}}',
    eta_window: 'chega entre {{from}} e {{to}}',
    eta_changed_by_day: 'afinal chega até {{date}}',
    eta_changed_by_date: 'afinal chega até {{date}}',
    eta_changed_window: 'afinal chega entre {{from}} e {{to}}',
  },
  pl: {
    test_title: '{{site}} da ci znać',
    test_body: 'To urządzenie dostaje powiadomienia o wybranych etapach. Zmienisz je w każdej chwili tutaj: Ustawienia › Powiadomienia.',
    friend_title: '{{name}} jest już w twoim kręgu',
    friend_body: 'Wasze paszporty leżą teraz obok siebie. Zerknij.',
    email_added_title: 'Dodano z e-maila',
    assistant_added_title: 'Dodano przez {{name}}',
    update: 'Nowe wieści o przesyłce',
    title_registered: 'Zarejestrowana przez nadawcę',
    title_in_transit: 'W drodze',
    title_ready_for_pickup: 'Do odbioru',
    title_last_day: 'Jutro ostatni dzień na odbiór',
    title_delivered: 'Dotarła',
    title_collected: 'Paczka odebrana',
    title_failed_attempt: 'Nieudane doręczenie',
    title_back: 'Wróciła do nadawcy',
    body_update: 'stuknij, aby zobaczyć szczegóły',
    body_pending: 'czeka na pierwszy skan przewoźnika',
    body_registered: 'przewoźnik jeszcze nie ma przesyłki',
    body_accepted: 'rusza w drogę',
    body_in_transit: 'o krok bliżej',
    body_customs: '{{site}} ma wszystko na oku',
    body_exception: 'przewoźnik zgłosił problem. Stuknij, aby zobaczyć, co zrobić.',
    body_out_for_delivery: 'już prawie na miejscu',
    body_ready_for_pickup: 'czeka w punkcie odbioru',
    body_delivered: 'dostarczono',
    body_collected: 'odebrano',
    body_failed_attempt: 'przewoźnikowi nie udało się doręczyć przesyłki. Stuknij, aby zobaczyć, co dalej.',
    body_returning: 'wraca do nadawcy',
    body_returned: 'przewoźnik ją odesłał',
    body_back: 'zwrot zakończony',
    delivered_time: 'dostarczono o {{time}}',
    delivered_date: 'dostarczono {{date}} o {{time}}',
    collected_time: 'odebrano o {{time}}',
    collected_date: 'odebrano {{date}} o {{time}}',
    eta_day: 'dotrze {{date}}',
    eta_date: 'dotrze {{date}}',
    eta_changed_day: 'nowy termin: {{date}}',
    eta_changed_date: 'nowy termin: {{date}}',
    eta_by_day: 'dotrze najpóźniej {{date}}',
    eta_by_date: 'dotrze najpóźniej {{date}}',
    eta_window: 'dotrze w dniach {{from}} – {{to}}',
    eta_changed_by_day: 'nowy termin: najpóźniej {{date}}',
    eta_changed_by_date: 'nowy termin: najpóźniej {{date}}',
    eta_changed_window: 'nowy termin: {{from}} – {{to}}',
  },
  'pt-br': {
    test_title: 'O {{site}} vai dar notícias',
    test_body: 'Este dispositivo recebe notificações das etapas que você escolheu. Altere quando quiser em Configurações › Notificações.',
    friend_title: '{{name}} entrou no seu círculo',
    friend_body: 'Agora seus passaportes estão lado a lado. Dê uma espiada.',
    email_added_title: 'Adicionada pelo seu e-mail',
    assistant_added_title: 'Adicionada por {{name}}',
    update: 'Atualização da encomenda',
    title_registered: 'Etiqueta criada',
    title_in_transit: 'A caminho',
    title_ready_for_pickup: 'Pronta para retirada',
    title_last_day: 'Amanhã é o último dia para retirar',
    title_delivered: 'Chegou',
    title_collected: 'Retirada',
    title_failed_attempt: 'Entrega não realizada',
    title_back: 'Voltou para o remetente',
    body_update: 'toque para ver as novidades',
    body_pending: 'aguardando a primeira movimentação da transportadora',
    body_registered: 'a transportadora ainda não recebeu a encomenda',
    body_accepted: 'começou a viagem',
    body_in_transit: 'um passo mais perto',
    body_customs: 'o {{site}} está de olho',
    body_exception: 'a transportadora informou um problema. Toque para ver o que fazer.',
    body_out_for_delivery: 'quase chegando',
    body_ready_for_pickup: 'esperando no ponto de retirada',
    body_delivered: 'entregue',
    body_collected: 'retirada',
    body_failed_attempt: 'a transportadora não conseguiu entregar. Toque para ver o que acontece agora.',
    body_returning: 'voltando para o remetente',
    body_returned: 'a transportadora devolveu a encomenda',
    body_back: 'a devolução foi concluída',
    delivered_time: 'entregue às {{time}}',
    delivered_date: 'entregue em {{date}} às {{time}}',
    collected_time: 'retirada às {{time}}',
    collected_date: 'retirada em {{date}} às {{time}}',
    eta_day: 'chega {{date}}',
    eta_date: 'chega em {{date}}',
    eta_changed_day: 'agora chega {{date}}',
    eta_changed_date: 'agora chega em {{date}}',
    eta_by_day: 'chega até {{date}}',
    eta_by_date: 'chega até {{date}}',
    eta_window: 'chega entre {{from}} e {{to}}',
    eta_changed_by_day: 'agora chega até {{date}}',
    eta_changed_by_date: 'agora chega até {{date}}',
    eta_changed_window: 'agora chega entre {{from}} e {{to}}',
  },
  ru: {
    test_title: '{{site}} будет держать вас в курсе',
    test_body: 'Это устройство будет получать уведомления о выбранных вами этапах. Изменить их можно в любой момент: Настройки › Уведомления.',
    friend_title: '{{name}} теперь в вашем круге',
    friend_body: 'Ваши паспорта теперь рядом. Загляните.',
    email_added_title: 'Добавлено из вашего письма',
    assistant_added_title: 'Добавлено через {{name}}',
    update: 'Новости о посылке',
    title_registered: 'Этикетка создана',
    title_in_transit: 'Уже в пути',
    title_ready_for_pickup: 'Готова к выдаче',
    title_last_day: 'Завтра последний день хранения',
    title_delivered: 'Посылка прибыла',
    title_collected: 'Посылка получена',
    title_failed_attempt: 'Не удалось вручить',
    title_back: 'Снова у отправителя',
    body_update: 'нажмите, чтобы узнать, что нового',
    body_pending: 'ждём первой отметки службы доставки',
    body_registered: 'служба доставки ещё не получила посылку',
    body_accepted: 'в путь!',
    body_in_transit: 'ещё на шаг ближе',
    body_customs: '{{site}} следит за ситуацией',
    body_exception: 'служба доставки сообщила о проблеме. Нажмите, чтобы узнать, что делать.',
    body_out_for_delivery: 'почти на месте',
    body_ready_for_pickup: 'ждёт в пункте выдачи',
    body_delivered: 'доставлено',
    body_collected: 'получено',
    body_failed_attempt: 'служба доставки не смогла вручить посылку. Нажмите, чтобы узнать, что дальше.',
    body_returning: 'возвращается отправителю',
    body_returned: 'служба доставки отправила её обратно',
    body_back: 'возврат завершён',
    delivered_time: 'доставлено в {{time}}',
    delivered_date: 'доставлено {{date}} в {{time}}',
    collected_time: 'получено в {{time}}',
    collected_date: 'получено {{date}} в {{time}}',
    eta_day: 'прибудет {{date}}',
    eta_date: 'прибудет {{date}}',
    eta_changed_day: 'теперь прибудет {{date}}',
    eta_changed_date: 'теперь прибудет {{date}}',
    eta_by_day: 'прибудет до {{date}} включительно',
    eta_by_date: 'прибудет до {{date}} включительно',
    eta_window: 'прибудет с {{from}} по {{to}}',
    eta_changed_by_day: 'теперь прибудет до {{date}} включительно',
    eta_changed_by_date: 'теперь прибудет до {{date}} включительно',
    eta_changed_window: 'теперь прибудет с {{from}} по {{to}}',
  },
  uk: {
    test_title: '{{site}} триматиме вас у курсі',
    test_body: 'Цей пристрій отримуватиме сповіщення про вибрані вами етапи. Змінити їх можна будь-коли: Налаштування › Сповіщення.',
    friend_title: '{{name}} тепер у вашому колі',
    friend_body: 'Ваші паспорти тепер поруч. Зазирніть.',
    email_added_title: 'Додано з вашого листа',
    assistant_added_title: 'Додано через {{name}}',
    update: 'Новини про посилку',
    title_registered: 'Етикетку створено',
    title_in_transit: 'Уже в дорозі',
    title_ready_for_pickup: 'Готова до видачі',
    title_last_day: 'Завтра останній день зберігання',
    title_delivered: 'Посилка прибула',
    title_collected: 'Посилку отримано',
    title_failed_attempt: 'Не вдалося вручити',
    title_back: 'Знову у відправника',
    body_update: 'натисніть, щоб побачити, що нового',
    body_pending: 'чекаємо першої відмітки служби доставки',
    body_registered: 'служба доставки ще не отримала посилку',
    body_accepted: 'вирушила в дорогу',
    body_in_transit: 'ще на крок ближче',
    body_customs: '{{site}} стежить за ситуацією',
    body_exception: 'служба доставки повідомила про проблему. Натисніть, щоб дізнатися, що робити.',
    body_out_for_delivery: 'майже на місці',
    body_ready_for_pickup: 'чекає в пункті видачі',
    body_delivered: 'доставлено',
    body_collected: 'отримано',
    body_failed_attempt: 'служба доставки не змогла вручити посилку. Натисніть, щоб дізнатися, що далі.',
    body_returning: 'повертається відправнику',
    body_returned: 'служба доставки відправила її назад',
    body_back: 'повернення завершено',
    delivered_time: 'доставлено о {{time}}',
    delivered_date: 'доставлено {{date}} о {{time}}',
    collected_time: 'отримано о {{time}}',
    collected_date: 'отримано {{date}} о {{time}}',
    eta_day: 'прибуде {{date}}',
    eta_date: 'прибуде {{date}}',
    eta_changed_day: 'тепер прибуде {{date}}',
    eta_changed_date: 'тепер прибуде {{date}}',
    eta_by_day: 'прибуде до {{date}} включно',
    eta_by_date: 'прибуде до {{date}} включно',
    eta_window: 'прибуде з {{from}} по {{to}}',
    eta_changed_by_day: 'тепер прибуде до {{date}} включно',
    eta_changed_by_date: 'тепер прибуде до {{date}} включно',
    eta_changed_window: 'тепер прибуде з {{from}} по {{to}}',
  },
  zh: {
    test_title: '{{site}} 会随时通知你',
    test_body: '这台设备会收到你所选环节的通知。随时可以在“设置 › 通知”中更改。',
    friend_title: '{{name}} 已加入',
    friend_body: '你们的护照现在并排放在一起了。快去看看吧。',
    email_added_title: '已从你的邮件添加',
    assistant_added_title: '由 {{name}} 添加',
    update: '包裹动态',
    title_registered: '已生成面单',
    title_in_transit: '在路上了',
    title_ready_for_pickup: '可以取件了',
    title_last_day: '明天是取件的最后一天',
    title_delivered: '包裹到了',
    title_collected: '已取件',
    title_failed_attempt: '派送未成功',
    title_back: '已回到寄件人处',
    body_update: '轻点查看最新动态',
    body_pending: '等待快递公司的首次扫描',
    body_registered: '快递公司还没收到包裹',
    body_accepted: '出发了',
    body_in_transit: '又近了一步',
    body_customs: '{{site}} 正在帮你盯着',
    body_exception: '快递公司报告了问题。轻点查看该怎么办。',
    body_out_for_delivery: '马上就到',
    body_ready_for_pickup: '已到取件点，等待领取',
    body_delivered: '已送达',
    body_collected: '已取件',
    body_failed_attempt: '快递公司没能送达。轻点查看后续安排。',
    body_returning: '正在退回寄件人',
    body_returned: '快递公司已将它退回',
    body_back: '退回已完成',
    delivered_time: '已于 {{time}} 送达',
    delivered_date: '已于{{date}} {{time}} 送达',
    collected_time: '已于 {{time}} 取件',
    collected_date: '已于{{date}} {{time}} 取件',
    eta_day: '预计送达：{{date}}',
    eta_date: '预计送达：{{date}}',
    eta_changed_day: '预计送达改为：{{date}}',
    eta_changed_date: '预计送达改为：{{date}}',
    eta_by_day: '预计最晚{{date}}送达',
    eta_by_date: '预计最晚{{date}}送达',
    eta_window: '预计{{from}}至{{to}}送达',
    eta_changed_by_day: '预计送达改为：最晚{{date}}',
    eta_changed_by_date: '预计送达改为：最晚{{date}}',
    eta_changed_window: '预计送达改为：{{from}}至{{to}}',
  },
};

const pushCopies = new Map<string, Record<string, string>>();

/** The copy in `locale`, with the product's name (`SITE_NAME`) where it names it. */
function pushCopy(locale: Locale): Record<string, string> {
  const name = siteName();
  const key = `${locale} ${name}`;
  let copy = pushCopies.get(key);
  if (!copy) {
    copy = Object.fromEntries(Object.entries(PUSH_COPY[locale]).map(([field, text]) => [field, text.replaceAll('{{site}}', name)]));
    pushCopies.set(key, copy);
  }
  return copy;
}

/**
 * What a notice relayed to an app on another server shows when the phone can't open it (`pushRelay.ts`): Peek's line
 * for a parcel's news, since the relay never reads what the notice says.
 */
export function sealedNoticeCopy(locale: Locale): { title: string; body: string } {
  const copy = pushCopy(locale);
  return { title: copy.update!, body: capitalized(copy.body_update!, languageTags[locale]) };
}

/**
 * The pictures a browser draws with a notification. Android keeps only the
 * outline of the badge, for the status bar: the mark's eyes on nothing.
 */
export const WEB_NOTIFICATION_PICTURES = { icon: '/icons/icon-192.png', badge: '/icons/badge-96.png' };

export interface PushSummary {
  attempted: number;
  sent: number;
  failed: number;
  expired: number;
  /** What each channel that dispatched sent: the composite's count, by the channel names its logs use. */
  sentByChannel?: Partial<Record<PushChannel, number>>;
  /**
   * The failed sends that are a UnifiedPush distributor's own (`distributorsOwn`), counted in `failed` too. The phone
   * chose that host: they say nothing of this server.
   */
  distributorFailed?: number;
}

/** An account's browsers, its phones, and the alerts of parcel links over either push. */
export type PushChannel = 'web' | 'native' | 'link_alert';

function emptySummary(): PushSummary {
  return { attempted: 0, sent: 0, failed: 0, expired: 0 };
}

export function notificationText(value: unknown, limit: number): string {
  const cleaned = String(value ?? '').trim().split(/\s+/).filter(Boolean).join(' ');
  const characters = [...cleaned];
  if (characters.length <= limit) return cleaned;
  return `${characters.slice(0, limit - 1).join('').trimEnd()}…`;
}

function stringField(row: JsonObject, name: string): string {
  return typeof row[name] === 'string' ? row[name] : '';
}

/**
 * The carrier's name as the apps write it, in the reader's language: the catalog's, and for an id the catalog does not
 * hold, the unknown carrier's, as the apps name it, never the bare id.
 */
function carrierDisplayName(value: unknown, locale: Locale): string {
  const carrier = typeof value === 'string' ? value : '';
  if (!carrier) return appWord(locale, 'add.carrier')!;
  const capability: { displayName: string; displayNames?: Partial<Record<Locale, string>> } =
    CARRIER_CAPABILITIES[(Object.hasOwn(CARRIER_CAPABILITIES, carrier) ? carrier : 'unknown') as keyof typeof CARRIER_CAPABILITIES];
  return capability.displayNames?.[locale] ?? capability.displayNames?.[catalogLanguage(locale)] ?? capability.displayName;
}

/** The language a notification is written in: its device's, or English. */
function notificationLocale(value: unknown): Locale {
  return (typeof value === 'string' && tagLocale(value)) || 'en';
}

/** What tells someone a friend took their invitation, in the language of the device it goes to. */
export function friendNotificationCopy(language: unknown, name: string): { locale: Locale; title: string; body: string } {
  const locale = notificationLocale(language);
  const copy = pushCopy(locale);
  return { locale, title: filled(locale, copy.friend_title!, { name }), body: copy.friend_body! };
}

/**
 * What tells someone an email they forwarded added a parcel, in the language of the device it goes to: the parcel's
 * name and its carrier, or the carrier alone. Never its number, like the other notifications.
 */
export function emailAddedNotificationCopy(language: unknown, label: unknown, carrier: unknown): { locale: Locale; title: string; body: string } {
  const locale = notificationLocale(language);
  const name = notificationText(label, 80);
  const carrierName = notificationText(carrierDisplayName(carrier, locale), 80);
  return { locale, title: pushCopy(locale).email_added_title!, body: name ? `${name} · ${carrierName}` : carrierName };
}

/**
 * What tells someone an assistant added a parcel, in the language of the device it goes to: the assistant's name in the
 * title, as the account's list of connected assistants shows it, then the parcel's name and carrier as for an email.
 */
export function assistantAddedNotificationCopy(
  language: unknown, assistant: unknown, label: unknown, carrier: unknown,
): { locale: Locale; title: string; body: string } {
  const { locale, body } = emailAddedNotificationCopy(language, label, carrier);
  const name = notificationText(assistant, 40) || 'AI';
  return { locale, title: filled(locale, pushCopy(locale).assistant_added_title!, { name }), body };
}

/**
 * What reminds a reader, the day before, that a parcel at its pickup point can be collected for one more day
 * (`claim_pickup_reminder_push`): the parcel's name, that it waits, then where: the pickup point as its carrier names
 * it, else the scan's place. A parcel link's alert (`link_id`) has no name, and leaves its line to a device that keeps
 * one, as the link's other notifications do (`afterName`).
 */
export function pickupReminderNotification(row: JsonObject, now = Date.now()): { web: JsonObject; native: JsonObject } {
  const locale = notificationLocale(row.locale);
  const link = stringField(row, 'link_id');
  const id = stringField(row, 'package_id');
  const told: JsonObject = { ...row, stage: 'ready_for_pickup', label: link ? null : row.label };
  const point = pickupPoint(stringField(row, 'pickup_point'))?.name;
  const title = pushCopy(locale).title_last_day!;
  const body = notificationBody(told, locale, now, told.label, undefined, point);
  const own = link ? { link_id: link, ...afterName(told, locale, now, '') } : { parcel_id: id };
  const kind = 'pickup-reminder' satisfies PushKind;
  return {
    web: {
      title, body, lang: locale, ...WEB_NOTIFICATION_PICTURES, tag: link ? `parcel-link-${link}` : `parcel-${id}`,
      ...link ? own : {}, data: { url: link ? `/p/${link}` : `/?parcel=${id}`, kind },
    },
    native: {
      aps: {
        alert: { title, body }, sound: 'default', badge: 1, 'thread-id': link ? `link-${link}` : id,
        ...link ? { 'mutable-content': 1 } : {},
      },
      ...own, push_kind: kind,
    },
  };
}

/** One of the app's own words in a notification's language, so both say the same. */
function appWord(locale: Locale, key: string): string | undefined {
  const messages: Record<string, string> = messagesFor(locale);
  return Object.hasOwn(messages, key) ? messages[key] : undefined;
}

/** A day of the year as a sentence names it: "9 October", without the year. */
export function notificationDay(day: DateTime, locale: Locale): string {
  return firstOfMonth(day.setLocale(languageTags[locale]).toLocaleString({ day: 'numeric', month: 'long' }), languageTags[locale]);
}

interface ExpectedDelivery {
  /** The day, or the days, filled into the sentence. */
  date: string;
  to?: string;
  /**
   * The sentence that writes it: a day or time that needs no word before it ("tomorrow"), a day of the year that may
   * ("9 October"), the last day of a window that has begun ("by tomorrow", "by 6 November"), or a window still ahead.
   */
  form: 'day' | 'date' | 'by_day' | 'by_date' | 'window';
}

/**
 * An estimate on the reader's clock, or, with `ownClock`, on the offset it states (a "Z" says nothing of the place):
 * its day, the time or slot the carrier gave on it, and the wall time it ends at where no zone is stated (`until`).
 */
function estimatePoint(
  value: unknown, zone: string, ownClock: boolean, languageTag: string, use24HourTime: boolean,
): { day: DateTime; time: string; instant: DateTime | null; until?: string } | null {
  const cleaned = notificationText(value, 100);
  if (!cleaned) return null;
  const slot = /^(\d{4}-\d{2}-\d{2})[ T]+(\d{2}:\d{2})(?:[–-](\d{2}:\d{2}))?$/.exec(cleaned);
  const clock = (time: string) => deliveryWallClock(time, languageTag, use24HourTime);
  if (slot) {
    const day = DateTime.fromISO(slot[1]!, { zone });
    return day.isValid ? { day, time: `${clock(slot[2]!)}${slot[3] ? `–${clock(slot[3])}` : ''}`, instant: null, until: slot[3] ?? slot[2]! } : null;
  }
  const expected = DateTime.fromISO(cleaned, { zone, setZone: ownClock && /[+-]\d{2}:?\d{2}$/.test(cleaned) });
  if (!expected.isValid) return null;
  const timed = /T\d{2}:\d{2}/.test(cleaned);
  return { day: expected.startOf('day'), time: timed ? clock(expected.toFormat('HH:mm')) : '', instant: timed ? expected : null };
}

/**
 * When a parcel is expected, as a notification says it. A window of days reads whole until it begins, then by its last
 * day. Out for delivery already says the parcel comes today, so only the hours a carrier gives for today are added.
 * A reader who chose no time zone (`ownClock`) reads an estimate that states its offset on that offset, today included,
 * as a delivery's time (`deliveryClock`): a parcel is delivered where its reader is. An estimate whose day is over says
 * nothing any more, nor does one whose hours are: hours that state no zone are over once they are on the reader's clock
 * and on the scan's own (`scanClock`).
 */
function expectedDelivery(
  value: unknown,
  from: unknown,
  stage: string,
  locale: Locale,
  timezone: string,
  now: number,
  ownClock = false,
  use24HourTime = true,
  scanClock: Zone | null = null,
): ExpectedDelivery | null {
  const zone = IANAZone.isValidZone(timezone) ? timezone : 'Europe/Zurich';
  const tag = languageTags[locale];
  const end = estimatePoint(value, zone, ownClock, tag, use24HourTime);
  if (!end) return null;
  const today = DateTime.fromMillis(now, { zone: end.day.zone }).startOf('day');
  if (!today.isValid || end.day < today) return null;
  const start = estimatePoint(from, zone, ownClock, tag, use24HourTime);
  const sameDay = (a: DateTime, b: DateTime) => a.toISODate() === b.toISODate();
  // Two times on one day are a slot on it.
  const time = start?.instant && end.instant && start.instant < end.instant && sameDay(start.day, end.day)
    ? `${start.time}–${end.time}` : end.time;
  const over = end.instant ? end.instant.toMillis() < now
    : end.until !== undefined && [end.day.zone, scanClock ?? end.day.zone]
      .every((clock) => DateTime.fromISO(`${end.day.toISODate()}T${end.until}`, { zone: clock }).toMillis() < now);
  const named = (day: DateTime) => {
    const relative = sameDay(day, today) ? 'time.today' : sameDay(day, today.plus({ days: 1 })) ? 'time.tomorrow' : null;
    return { text: relative ? appWord(locale, relative)! : notificationDay(day, locale), relative: !!relative };
  };
  if (stage === 'out_for_delivery') {
    // The end of a window of days that began before today is not today's hours.
    return sameDay(end.day, today) && time && !over && !(start && start.day.toISODate()! < today.toISODate()!)
      ? { date: dayAndTime(named(today).text, time, tag), form: 'day' } : null;
  }
  if (start && start.day.toISODate()! < end.day.toISODate()! && !sameDay(end.day, today)) {
    if (start.day.toISODate()! > today.toISODate()!) return { date: notificationDay(start.day, locale), to: notificationDay(end.day, locale), form: 'window' };
    const last = named(end.day);
    return { date: last.text, form: last.relative ? 'by_day' : 'by_date' };
  }
  const day = named(end.day);
  // The last day of a window is its whole day: the time it ends by says nothing of when the parcel comes.
  const shown = start && start.day.toISODate()! < end.day.toISODate()! ? '' : time;
  if (shown && over) return null;
  return { date: shown ? dayAndTime(day.text, shown, tag) : day.text, form: day.relative ? 'day' : 'date' };
}

/**
 * The clock a delivery's time is told on: the time zone its reader chose; else the scan's own, when its
 * source wrote the offset (a parcel is delivered where its reader is); else Zurich's. A time written
 * in UTC ("Z") says nothing of the place.
 */
function deliveryClock(row: JsonObject): Zone | string {
  const timezone = stringField(row, 'timezone');
  if (row.timezone_chosen !== false && IANAZone.isValidZone(timezone)) return timezone;
  return scanOffset(row) ?? 'Europe/Zurich';
}

/** The offset a scan's source wrote with its time; null when it wrote none, or "Z". */
function scanOffset(row: JsonObject): Zone | null {
  const offset = /[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?([+-])(\d{2}):?(\d{2})$/.exec(stringField(row, 'event_time'));
  const minutes = offset ? Number(offset[2]) * 60 + Number(offset[3]) : NaN;
  return minutes <= 14 * 60 ? FixedOffsetZone.instance(offset![1] === '-' ? -minutes : minutes) : null;
}

/** When a delivery happened, if its notification tells the time: the carrier gave a clock time, not in the future. */
function deliveredInstant(row: JsonObject, now: number): DateTime | null {
  // The queue distinguishes carrier times from date-only and observed updates.
  if (stringField(row, 'stage') !== 'delivered' || row.event_has_time !== true) return null;
  const delivered = DateTime.fromISO(stringField(row, 'occurred_at'), { zone: 'utc' });
  return delivered.isValid && delivered.toMillis() <= now ? delivered : null;
}

/**
 * A delivery's sentences, without a time, with today's and with another day's: "picked up" for a parcel collected
 * from its pickup point (`collected`, `toldScan`), "delivered" otherwise.
 */
function deliverySentences(row: JsonObject, locale: Locale): { plain: string; time: string; date: string } {
  const copy = pushCopy(locale);
  const told = row.collected === true ? 'collected' : 'delivered';
  return { plain: copy[`body_${told}`]!, time: copy[`${told}_time`]!, date: copy[`${told}_date`]! };
}

function deliveredMessage(row: JsonObject, locale: Locale, now: number, use24HourTime: boolean): string {
  const sentences = deliverySentences(row, locale);
  const instant = deliveredInstant(row, now);
  const zone = deliveryClock(row);
  const delivered = instant?.setZone(zone);
  const current = DateTime.fromMillis(now, { zone });
  if (!delivered?.isValid || !current.isValid) return sentences.plain;

  const sameDay = delivered.toISODate() === current.toISODate();
  const template = sameDay ? sentences.time : sentences.date;
  return withClockTime(locale, template, deliveryWallClock(delivered.toFormat('HH:mm'), languageTags[locale], use24HourTime), use24HourTime)
    .replace('{{date}}', notificationDay(delivered, locale));
}

const ETA_NOTIFICATION_STAGES = new Set([
  'registered', 'accepted', 'in_transit', 'customs', 'out_for_delivery',
]);

/**
 * The step a notification words: the scan's stage, but for a parcel collected from its pickup point (`collected`), one
 * on its way back to its sender (`returning`, or `sent_back` with a carrier that is not known to say when it is there)
 * and one that came back to them (`back`), and for a round to a shop or a locker (`to_point`), all told by `toldScan`.
 */
function toldStep(row: JsonObject): string {
  const stage = stringField(row, 'stage');
  if (stage === 'delivered' && row.collected === true) return 'collected';
  if (row.sent_back === true) return 'sent_back';
  if (row.returning === true) return 'returning';
  if (row.to_point === true) return 'to_pickup_point';
  return stage === 'returned' && row.back === true ? 'back' : stage;
}

/** The news a notification leads with: a title of its own (`toldStep`), or the app's word for the step. */
function notificationTitle(row: JsonObject, locale: Locale): string {
  const copy = pushCopy(locale);
  const news = toldStep(row);
  return notificationText(copy[`title_${news}`] ?? appWord(locale, `stage.${news}`) ?? copy.update, 80);
}

/**
 * Until when a parcel ready for pickup can be collected (`collect_by`, `toldScan`), in the app's words, on the clock a
 * delivery's time is told on (`deliveryClock`).
 */
function collectBySentence(row: JsonObject, locale: Locale, now: number): string | null {
  const today = DateTime.fromMillis(now, { zone: deliveryClock(row) }).toISODate();
  return today && collectByWords(stringField(row, 'collect_by'), today,
    (key, variables) => translateMessage(locale, key, variables, messagesFor(locale)), languageTags[locale]);
}

/**
 * What the step means: what customs asks of the reader (`asks`, `toldScan`), in the words of the parcel's page, else when
 * the parcel arrives, or until when it can be collected, if that is known, the stage's own sentence otherwise.
 */
function notificationDetail(row: JsonObject, locale: Locale, now: number, use24HourTime = true): string {
  const stage = stringField(row, 'stage');
  const copy = pushCopy(locale);
  if (stage === 'delivered') return deliveredMessage(row, locale, now, use24HourTime);
  if (stage === 'ready_for_pickup' && row.returning !== true) return collectBySentence(row, locale, now) ?? copy.body_ready_for_pickup!;
  const asked = row.asks ? appWord(locale, `attention.customs_${stringField(row, 'asks')}`) : undefined;
  if (asked) return asked;
  const expected = ETA_NOTIFICATION_STAGES.has(stage) && row.returning !== true
    ? expectedDelivery(row.expected_delivery, row.expected_delivery_from, stage, locale,
      stringField(row, 'timezone') || 'Europe/Zurich', now, row.timezone_chosen === false, use24HourTime, scanOffset(row))
    : null;
  if (!expected) {
    const step = toldStep(row);
    // Sent back, the parcel is on its way to its sender as in any return; a round to a shop is as near its end as any.
    return copy[`body_${step === 'sent_back' ? 'returning' : step === 'to_pickup_point' ? stage : step}`] ?? copy.body_update!;
  }
  const changed = row.expected_delivery_changed === true ? 'eta_changed' : 'eta';
  // Functions, so that a day written with a dollar sign is kept as it is.
  return copy[`${changed}_${expected.form}`]!
    .replace(/\{\{(?:date|from)\}\}/, () => expected.date).replace('{{to}}', () => expected.to ?? '');
}

/**
 * The scan's place as a notification says it: as written, unless it names a country alone ("FR" is "France", as the
 * parcel's page reads it, `scanPlace`), or it is in a script other than Latin and the reader's own
 * (`romanisesPlace`) and the place reader finds its town ("深圳市" is "Shenzhen, China") or its country. The stored
 * scan keeps its words.
 */
function notificationPlace(row: JsonObject, locale: Locale): unknown {
  const location = typeof row.location === 'string' ? row.location.trim() : '';
  const read = location ? trackingPlace(location) : null;
  if (read?.country && !read.place) return countryName(read.country, languageTags[locale]);
  if (!romanisesPlace(location, locale)) return row.location;
  const place = locatePlace(location);
  if (!place) return row.location;
  const country = countryName(place.country, languageTags[locale]);
  return place.precision === 'city' ? `${place.name}, ${country}` : country;
}

/**
 * The line under the title: what leads it (the parcel's name, for whoever may
 * read it), then the detail, then the scan's place on a line of its own (`notificationPlace`), or the `place` given.
 */
function notificationBody(
  row: JsonObject, locale: Locale, now: number, lead = row.label, detail = notificationDetail(row, locale, now),
  place: unknown = notificationPlace(row, locale),
): string {
  const name = notificationText(lead, 80);
  const primary = notificationText(name ? `${name} · ${detail}` : capitalized(detail, languageTags[locale]), 220);
  const remaining = 220 - [...primary].length - 1;
  const location = remaining > 1 ? notificationText(place, Math.min(140, remaining)) : '';
  return location ? `${primary}\n${location}` : primary;
}

function notificationBodies(row: JsonObject, locale: Locale, now: number, lead = row.label) {
  const detail = notificationDetail(row, locale, now);
  const alternate = notificationDetail(row, locale, now, false);
  const body = notificationBody(row, locale, now, lead, detail);
  return alternate === detail ? { body } : { body, body_12_hour: notificationBody(row, locale, now, lead, alternate) };
}

const DEVICE_CLOCK_KEYS = ['scan_at', 'body_same_day', 'body_other_day', 'date_locale', 'body_12_hour'] as const;

/**
 * What lets a device write a delivery's time on its own clock as the notification arrives, wherever it is
 * by then: the scan's instant (`scan_at`), the body with the time left for the device to write, for a
 * delivery on the device's day and on another (`{{time}}`, `{{date}}`), and the language tag the day is
 * written in. The body beside them is what shows where no device code runs. Nothing when the body tells
 * no time. Flat strings, as every push service carries them.
 */
export function deviceClockFields(row: JsonObject, locale: Locale, now: number, lead = row.label): Record<string, string> {
  const instant = deliveredInstant(row, now);
  if (!instant) return {};
  const sentences = deliverySentences(row, locale);
  return {
    scan_at: instant.toISO()!,
    body_same_day: notificationBody(row, locale, now, lead, sentences.time),
    body_other_day: notificationBody(row, locale, now, lead, sentences.date),
    date_locale: languageTags[locale],
  };
}

/**
 * What lets a device that keeps a link's parcel under a name of its own lead the line with it, as an account's
 * notification does ("Birthday gift · one step closer"), the name never leaving the device: `after_name` is
 * `lowercase` when the sentence leads the line and starts with a capital only for that. A line led by a gift's step
 * keeps its words. Read by the apps' and the browser's push code (`named`).
 */
function afterName(row: JsonObject, locale: Locale, now: number, lead: unknown): { after_name?: 'lowercase' } {
  if (notificationText(lead, 80)) return {};
  const detail = notificationDetail(row, locale, now);
  return capitalized(detail, languageTags[locale]) === detail ? {} : { after_name: 'lowercase' };
}

// Database insertion times are identical for events imported in one transaction.
// Prefer carrier chronology; resolve coarse/missing timestamps by delivery progress,
// then by the order the scans' source listed them in.


export function compareNotificationEvents(left: JsonObject, right: JsonObject): number {
  const timestamp = (row: JsonObject, key: string) => {
    const value = Date.parse(stringField(row, key));
    return Number.isFinite(value) ? value : 0;
  };
  return timestamp(right, 'occurred_at') - timestamp(left, 'occurred_at')
    || laterAtOneInstant({ stage: stringField(left, 'stage'), tie: left.tie_order }, { stage: stringField(right, 'stage'), tie: right.tie_order })
    || timestamp(right, 'event_created_at') - timestamp(left, 'event_created_at')
    || stringField(right, 'event_id').localeCompare(stringField(left, 'event_id'));
}

/**
 * What a batch of new scans is measured against, by parcel: its newest stored
 * scan (`newestNews`), when it joined its account, the scans whose news it
 * already had (`scanNews`), and whether it is archived.
 */
interface ParcelTimes {
  latest: ReadonlyMap<string, string>;
  joined: ReadonlyMap<string, string>;
  /** The scans of one device's batch for a parcel (`scanNews`). */
  known: KnownScans;
  /** Each parcel's recent scans, which tell whether its delivery was a collection (`toldScan`). */
  recent: RecentScans;
  /** What a scan is to its parcel's return. */
  returnStep: ReturnType<typeof scanReturns>;
  /** A parcel's steps as its page reads them, and where a scan stands among them. */
  stepsOf: ReturnType<typeof pageSteps>;
  /** Whether its carrier is known to say when the sender has it. */
  wayBackOf: ReturnType<typeof wayBackWords>;
  /** The last day to collect each parcel that waits at its pickup point, where its carrier says (`toldScan`). */
  collectBy: ReadonlyMap<string, string>;
  /** When each parcel that is out for delivery had its estimate changed last (`roundTold`). */
  estimated: ReadonlyMap<string, string>;
  archived: ReadonlySet<string>;
  now: number;
}

/** A lookup that fails leaves its answer empty, and its rule then announces every batch as before. */
async function orNone<T>(load: () => Promise<T>, none: T): Promise<T> {
  try { return await load(); } catch { return none; }
}

/** Notes that a notification went out. Without its note the next dispatch sends it again, so a database that misses one answer is asked once more. */
async function noteSent(note: () => Promise<void>): Promise<void> {
  try { await note(); } catch { await note(); }
}

const NO_BUGGY: ReadonlyMap<string, AppDeviceBuild> = new Map();
const batchParcels = (batches: readonly JsonObject[][]) => batches.map((events) => stringField(events[0]!, 'package_id')).filter(Boolean);

type RecentScans = Awaited<ReturnType<SupabaseServiceClient['recentScans']>>;
type KnownScans = (batch: readonly JsonObject[]) => ReadonlySet<string>;
const NO_SCANS: RecentScans = new Map();

/** The parcels' notices in the stage of their scan before them, each with that scan (stageNotices.ts). */
function noticesIn(recent: RecentScans): Map<string, string> {
  return new Map([...recent.values()].flatMap((scans) => [...stageNotices(scans.map((scan) => ({
    id: scan.id, source: scan.source, stage: scan.stage, stageSource: scan.stageSource ?? null, at: Date.parse(scan.occurredAt),
    ...(scan.kept ? { kept: true } : {}), ...(scan.returnState ? { tellsReturn: true } : {}),
  })))]));
}

/**
 * The announcements and acceptances that came after their parcel had moved on, each with the scan its page keeps instead
 * (`currentScan`): the label of the carrier that takes it over, or a handover logged late. One that tells of a return is
 * no such notice, nor is an acceptance of a parcel on its way, which is told as that step (`stepTold`).
 */
function earlyNotices(recent: RecentScans, scansOf: ReturnType<typeof pageScans>): Map<string, string> {
  return new Map([...recent].filter(([, scans]) => scans.some((scan) => EARLY_STAGES.includes(scan.stage))).flatMap(([packageId]) => {
    const steps = sortEventsDesc(scansOf(packageId).listed.filter((scan) => scan.stage !== 'pending' && scan.source !== 'app'));
    return steps.flatMap((scan, index): [string, string][] => {
      const kept = EARLY_STAGES.includes(scan.stage) && !scan.returnState ? currentScan(steps.slice(index)) : undefined;
      return kept && kept !== scan && !(scan.stage === 'accepted' && kept.stage === 'in_transit') ? [[scan.id, kept.id]] : [];
    });
  }));
}

/** Two or more universal providers' rows of one scan, each with the row it is shown under (`providerTwins`). */
function twinRows(scans: readonly RecentScan[], paired?: ReadonlySet<string>): Map<string, string> {
  return providerTwins(scans.flatMap((scan) => {
    const slash = scan.source.indexOf('/');
    return slash < 0 ? [] : [{
      id: scan.id, provider_event_id: `${scan.source.slice(0, slash)}:`, universal_provider: scan.source.slice(slash + 1),
      stage: scan.stage, occurred_at: scan.occurredAt, ...(scan.location ? { location: scan.location } : {}),
    }];
  }), paired);
}

/**
 * The rows just stored (`fresh`) of two universal providers' rows of one scan that the timeline shows as one step
 * (`twinRows`), when the other row was stored before: the step's news was the parcel's already.
 */
function twinRepeats(scans: readonly RecentScan[], fresh: ReadonlySet<string>): string[] {
  return [...twinRows(scans)].flatMap(([copy, lead]) => fresh.has(copy) === fresh.has(lead) ? [] : [fresh.has(copy) ? copy : lead]);
}

/**
 * The carrier's rows of the scans a universal provider's copy repeats (`providerCopyScans`) in the copy's stage, each
 * with that copy: once the copy was told, the carrier's row of its scan is no news.
 */
function copiedScans(rows: readonly JsonObject[]): [scan: string, copy: string][] {
  return rows.flatMap((row) => {
    const events = Array.isArray(row.tracking_events) ? row.tracking_events.filter(isRecord) : [];
    const stage = new Map(events.map((event) => [String(event.id), event.stage]));
    return [...providerCopyScans(row)].flatMap(([copy, scans]) => [...scans]
      .filter((scan) => stage.get(scan) === stage.get(copy)).map((scan): [string, string] => [scan, copy]));
  });
}

/**
 * The scans of the batches whose news their parcel already had: the rows of a
 * scan two carriers tell but the first stored, in a handed-over parcel or one
 * that holds the rows of the carrier it was filed under before a correction,
 * a handed-over parcel's late scans (relayCopies.ts), the universal
 * copies its timeline leaves out (providerCopies.ts), a forwarder's timetable
 * once another carrier has the parcel (forwarderTimetable.ts), the copies shown under another
 * provider's row of the scan stored before (`twinRepeats`), the carrier's row of
 * a scan such a copy told before in its stage (`copiedScans`), a delivery another
 * source told before by its day alone (`deliveriesToldByDay`), a carrier's repeats
 * of a scan it had sent (scanRepeats.ts), its notices in the stage of the
 * scan before them (stageNotices.ts), its labels and acceptances after it moved
 * on (`earlyNotices`) and a source's scans stored after a newer
 * one of its own (`storedLate`). Copies are looked for only in
 * parcels with a confirmed carrier that hold a universal row. A
 * generated track's moves are no news either (generatedTrack.ts): they are
 * looked for in parcels whose batch holds a scan in transit. A repeat is told
 * from news by the scans the batch's own device still waits for: a scan only
 * another device still waits for was told to this one. With the parcels'
 * recent scans and their notices.
 */
/**
 * Whether a scan of this stage, this long after a delivery, is the round's own bookkeeping, which leaves the parcel
 * delivered (`MOVED_AFTER_DELIVERY_MS`). One that makes it ready for pickup tells its reader where to fetch it.
 */
function closesDelivery(stage: unknown, after: number): boolean {
  return CLOSING_STAGES.has(stage) && after >= 0 && after < MOVED_AFTER_DELIVERY_MS;
}
const CLOSING_STAGES: ReadonlySet<unknown> = new Set(['in_transit', 'customs', 'out_for_delivery', 'failed_attempt']);

/**
 * A source's scans stored after a newer scan of that source had reached the parcel: older news than it already had
 * (`lateScans`' rule, for every source: a carrier that publishes a scan an hour late). Scans one check stored never
 * make each other late. The newer scan counts only as news of its own: not the app's, not pending, no notice, not
 * dated after it was stored (a forecast). A late scan that tells a problem the newer one doesn't stays news, and so
 * does a delivery published after the scan on the way that followed it within the hour (`closesDelivery`).
 */
export function storedLate(scans: readonly RecentScan[], notices: ReadonlyMap<string, string> = new Map()): string[] {
  const dated = scans.flatMap((scan) => {
    const at = Date.parse(scan.occurredAt);
    const stored = Date.parse(scan.storedAt ?? '');
    return Number.isFinite(at) && Number.isFinite(stored) && scan.source !== 'app' ? [{ scan, at, stored }] : [];
  });
  const news = dated.filter(({ scan, at, stored }) => scan.stage !== 'pending' && !notices.has(scan.id) && at <= stored);
  return dated.filter((late) => news.some((newer) => newer.scan.source === late.scan.source && newer.stored < late.stored
    && newer.at > late.at && !copyTellsProblem({ stage: late.scan.stage }, { stage: newer.scan.stage })
    && !(late.scan.stage === 'delivered' && closesDelivery(newer.scan.stage, newer.at - late.at))))
    .map(({ scan }) => scan.id);
}

/** A parcel's recent scans as its page lists them, the rows it shows under each, and the scan a row is shown as. */
interface ListedScans { listed: RecentScan[]; relays: Map<string, RecentScan[]>; shownAs: (id: string) => string }

/**
 * Each parcel's `ListedScans`, by its id: without the provider copies its page leaves out (`hidden`), each row of a scan
 * told twice (`relayCopies`, `twinRows`) or notice under the scan it is shown under.
 */
function pageScans(recent: RecentScans, relayed: readonly JsonObject[], hidden: ReadonlyMap<string, unknown>, notices: ReadonlyMap<string, string>) {
  const read = new Map<string, ListedScans>();
  return (packageId: string): ListedScans => {
    const known = read.get(packageId);
    if (known) return known;
    const scans = recent.get(packageId) ?? [];
    const copies = new Map(relayed.filter((row) => row.id === packageId).flatMap((row) => [...relayCopies(row)]));
    const pairs = new Map([...twinRows(scans, new Set([...copies.keys(), ...copies.values()])), ...notices, ...copies]);
    const ids = new Set(scans.map((scan) => scan.id));
    const shownAs = (id: string) => {
      const seen = new Set([id]);
      let at = id;
      for (let next = pairs.get(at); next && ids.has(next) && !seen.has(next); next = pairs.get(at)) seen.add(at = next);
      return at;
    };
    const relays = new Map<string, RecentScan[]>();
    const listed: RecentScan[] = [];
    for (const scan of scans) {
      if (hidden.has(scan.id)) continue;
      const lead = shownAs(scan.id);
      if (lead === scan.id) listed.push(scan);
      else relays.set(lead, [...relays.get(lead) ?? [], scan]);
    }
    const shown = { listed, relays, shownAs };
    read.set(packageId, shown);
    return shown;
  };
}

/**
 * What a scan is to its parcel's return (`returnStep`), read over the parcel's recent scans as its page lists them
 * (`pageScans`), a row shown under another standing for it (`id`), with what either says of a return. `current` tells
 * whether the parcel is still on that return.
 */
function scanReturns(recent: RecentScans, scansOf: ReturnType<typeof pageScans>) {
  const read = new Map([...recent].filter(([, scans]) => scans.some((scan) => scan.returnState)).map(([packageId]) => {
    const { listed: own, relays, shownAs } = scansOf(packageId);
    const listed = withRelayStates(own, relays);
    const current = currentScan(sortEventsDesc(listed.filter((scan) => scan.stage !== 'pending')));
    return [packageId, { listed, shownAs, start: current && !isFinal(current.stage) ? returnStart(listed) : null }] as const;
  }));
  return (scan: JsonObject) => {
    const parcel = read.get(stringField(scan, 'package_id'));
    if (!parcel) return null;
    const id = parcel.shownAs(stringField(scan, 'event_id'));
    const step = returnStep(id, parcel.listed);
    return step && { ...step, id, current: step.start === parcel.start };
  };
}

/**
 * How a notification reads the return it tells, over its parcel's recent scans up to it as the page lists them
 * (`pageScans`): the ones that tell of it (`wayBack`), whether its carrier is not known to say when the sender has the
 * parcel (`isSentBack`), and whether the scan itself says that they do (`returnWord`).
 */
function wayBackWords(recent: RecentScans, scansOf: ReturnType<typeof pageScans>) {
  return (told: JsonObject): { tells: RecentScan[]; sentBack: boolean; withSender: boolean } => {
    const packageId = stringField(told, 'package_id');
    const id = stringField(told, 'event_id');
    const all = recent.get(packageId) ?? [];
    const carrier = all[0]?.parcelCarrier ?? '';
    const { listed, relays, shownAs } = scansOf(packageId);
    const own = all.find((scan) => scan.id === id);
    const lead = shownAs(id);
    const at = Date.parse(listed.find((scan) => scan.id === lead)?.occurredAt ?? stringField(told, 'occurred_at'));
    const tells = wayBack(listed.filter((scan) => scan.source !== 'app' && Date.parse(scan.occurredAt) <= at), relays);
    return {
      tells, sentBack: isSentBack(tells, carrier, stringField(told, 'stage') === 'returned'),
      withSender: own !== undefined && returnWord(own, carrier) === 'with_sender',
    };
  };
}

/**
 * A parcel's steps as its page reads them (`pageScans`), newest first, up to `now` or to the scan told when that one is
 * dated later: without the app's own and the pending ones, each with what a row under it says of a return or of a problem
 * (`copyTellsProblem`), and with the place of the scan told among them.
 */
function pageSteps(scansOf: ReturnType<typeof pageScans>, now: number) {
  return (told: JsonObject): { steps: RecentScan[]; index: number } => {
    const { listed, relays, shownAs } = scansOf(stringField(told, 'package_id'));
    const until = Math.max(now, Date.parse(stringField(told, 'occurred_at')) || 0);
    const problem = (scan: RecentScan) => relays.get(scan.id)
      ?.find((row) => copyTellsProblem({ stage: row.stage, stage_source: row.stageSource }, { stage: scan.stage }))?.stage;
    const steps = sortEventsDesc(withRelayStates(listed, relays).map((scan) => ({ ...scan, stage: problem(scan) ?? scan.stage }))
      .filter((scan) => scan.stage !== 'pending' && scan.source !== 'app' && Date.parse(scan.occurredAt) <= until));
    const id = shownAs(stringField(told, 'event_id'));
    return { steps, index: steps.findIndex((scan) => scan.id === id) };
  };
}

/**
 * Whether a scan's step is behind its parcel's page, whose current scan (`currentScan`) came at its instant or after it:
 * no further than that one's (`stepRank`), or another step once the parcel was delivered or returned. A scan in the
 * current one's stage isn't, nor is one that tells a problem the current one doesn't.
 */
function behindPage(told: JsonObject, { steps, index }: { steps: readonly RecentScan[]; index: number }): boolean {
  const current = currentScan(steps);
  if (index < 0 || !current || steps.indexOf(current) >= index || current.stage === told.stage) return false;
  return isFinal(current.stage) || stepRank(told.stage) <= stepRank(current.stage) && !copyTellsProblem(told, { stage: current.stage });
}

/**
 * Whether a scan out for delivery is of a round its reader was told of: UPS scans a parcel as it is loaded and again as
 * the van leaves, a second carrier tells the round too. The step beside it on the page is out for delivery on the same
 * round (`EVENING_HOUR`), on the scan's own clock, else the one a delivery's time is told on, and neither waits in the same
 * batch nor was there when the parcel was added. The round is news again with hours for today that the carrier gave after
 * that scan, and once it goes to a pickup point no earlier scan told of (`roundGoesToPoint`), or no longer does.
 */
function roundTold(
  scan: JsonObject, { steps, index }: { steps: readonly RecentScan[]; index: number }, waiting: ReadonlySet<string>,
  { estimated, joined, now }: Pick<ParcelTimes, 'estimated' | 'joined' | 'now'>,
): boolean {
  if (scan.stage !== 'out_for_delivery' || index < 0) return false;
  const packageId = stringField(scan, 'package_id');
  const clock = deliveryClock(scan);
  const round = (at: string) => DateTime.fromISO(at, { zone: scanOffset(scan) ?? clock }).plus({ hours: 24 - EVENING_HOUR }).toISODate();
  const day = round(steps[index]!.occurredAt);
  const added = Date.parse(joined.get(packageId) ?? '') + ADD_CHECK_MS;
  const toldOn = (others: readonly RecentScan[]) => {
    const end = others.findIndex(({ stage, occurredAt }) => stage !== 'out_for_delivery' || round(occurredAt) !== day);
    return others.slice(0, end < 0 ? undefined : end).filter(({ id, storedAt }) => !waiting.has(id) && !(Date.parse(storedAt ?? '') < added));
  };
  const toPoint = (step: RecentScan) => !wrappedGift(scan) && roundGoesToPoint(step, steps);
  const told = [...toldOn(steps.slice(0, index).reverse()), ...toldOn(steps.slice(index + 1))]
    .filter((step) => toPoint(step) === toPoint(steps[index]!));
  if (!told.length) return false;
  if (!(Date.parse(estimated.get(packageId) ?? '') > Math.max(...told.map(({ storedAt }) => Date.parse(storedAt ?? ''))))) return true;
  return !expectedDelivery(scan.expected_delivery, scan.expected_delivery_from, 'out_for_delivery', 'en', stringField(scan, 'timezone') || 'Europe/Zurich',
    now, scan.timezone_chosen === false || clock !== scan.timezone, true, scanOffset(scan));
}

async function scanNews(client: SupabaseServiceClient, batches: readonly JsonObject[][], now: number) {
  const moving = new Set(batchParcels(batches.filter((events) => events.some((event) => stringField(event, 'stage') === 'in_transit'))));
  const [relayed, copied, recent] = await Promise.all([
    orNone(() => client.relayScans(batchParcels(batches)), []),
    orNone(() => client.providerCopyScans(batchParcels(batches)), []),
    batches.length ? orNone(() => client.recentScans(batchParcels(batches)), NO_SCANS) : NO_SCANS,
  ]);
  const outdated = new Set(relayed.flatMap((row) => [...outdatedTimetable(row)]));
  const copies = new Map([...copied.flatMap((row) => [...providerCopyScans(row)]),
    ...[...outdated].map((id): [string, Set<string>] => [id, new Set()])]);
  const repeated = noticesIn(recent);
  const scansOf = pageScans(recent, relayed, copies, repeated);
  const notices = new Map([...repeated, ...earlyNotices(recent, scansOf)]);
  const always = new Set([...relayed.flatMap((row) => [...relayRepeats(row, copies), ...lateScans(row)]),
    ...copies.keys(),
    ...notices.keys(),
    ...[...recent].flatMap(([packageId, scans]) => moving.has(packageId) ? generatedScans(scans).map((scan) => scan.id) : [])]);
  const toldFirst = [...copiedScans(copied), ...relayed.flatMap(deliveriesToldByDay)];
  const stepsOf = pageSteps(scansOf, now);
  const known: KnownScans = (batch) => {
    const waiting = new Set(batch.map((event) => stringField(event, 'event_id')).filter(Boolean));
    const told = toldFirst.flatMap(([scan, copy]) => waiting.has(scan) && !waiting.has(copy) ? [scan] : []);
    const scans = batch.length ? recent.get(stringField(batch[0]!, 'package_id')) : undefined;
    if (!scans) return told.length ? new Set([...always, ...told]) : always;
    // The end of a parcel, told after the paperwork dated past it, is what its reader waits for.
    const { steps } = stepsOf(batch[0]!);
    const end = keptEnd(steps, steps[0]?.end);
    return new Set([...always, ...told, ...twinRepeats(scans, waiting), ...storedLate(scans, notices).filter((id) => id !== end?.id),
      ...repeatedScans(scans.map((scan) => ({ ...scan, at: Date.parse(scan.occurredAt), location: scan.location?.trim() ?? '' })), waiting)]);
  };
  return { known, recent, aside: new Set([...notices.keys(), ...copies.keys()]), stepsOf, returnStep: scanReturns(recent, scansOf), wayBackOf: wayBackWords(recent, scansOf) };
}

/**
 * Each parcel's newest scan, notices (`noticesIn`, `earlyNotices`) and the rows its page leaves out aside, a provider's
 * copy of a carrier's scan (`providerCopyScans`), which may be stamped hours after it, or a forwarder's outdated
 * timetable (`outdatedTimetable`): the news of the scan before such a row is not older than it. Read from the parcel's
 * recent scans when it has one, as `latestScanTimes` reads the stored ones otherwise.
 */
function newestNews(latest: ReadonlyMap<string, string>, recent: RecentScans, aside: ReadonlySet<string>, now: number): Map<string, string> {
  const newest = new Map(latest);
  for (const [packageId, scans] of recent) {
    if (!scans.some((scan) => aside.has(scan.id))) continue;
    const news = scans.filter((scan) => scan.stage !== 'pending' && scan.source !== 'app' && !aside.has(scan.id)
      && Date.parse(scan.occurredAt) <= now).sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))[0];
    if (news) newest.set(packageId, news.occurredAt);
  }
  return newest;
}

/**
 * What the batches are measured against. Whether a parcel is archived is read for the batches
 * `archivedAmong` names, all of them unless told: unlike the other lookups, that one must answer,
 * since an owner is never told about a parcel they put away (`putAway`). When it fails, so does
 * this, and the dispatch leaves its scans pending for the next one.
 */
async function parcelTimes(
  client: SupabaseServiceClient, batches: Iterable<JsonObject[]>, now: number, archivedAmong?: readonly JsonObject[][],
): Promise<ParcelTimes> {
  const all = [...batches];
  const ids = batchParcels(all);
  const archivable = archivedAmong ? batchParcels(archivedAmong) : ids;
  const at = (stage: string) => batchParcels(all.filter((events) => events.some((event) => stringField(event, 'stage') === stage)));
  const [ready, out] = [at('ready_for_pickup'), at('out_for_delivery')];
  const [latest, joined, { known, recent, aside, stepsOf, returnStep, wayBackOf }, collectBy, estimated, archived] = await Promise.all([
    orNone(() => client.latestScanTimes(ids), new Map<string, string>()),
    orNone(() => client.packageJoinTimes(ids), new Map<string, string>()),
    scanNews(client, all, now),
    ready.length ? orNone(() => client.lastDaysToCollect(ready), new Map<string, string>()) : new Map<string, string>(),
    out.length ? orNone(() => client.estimateTimes(out), new Map<string, string>()) : new Map<string, string>(),
    archivable.length ? client.archivedPackageIds(archivable) : new Set<string>(),
  ]);
  return { latest: newestNews(latest, recent, aside, now), joined, known, recent, stepsOf, returnStep, wayBackOf, collectBy, estimated, archived, now };
}

/**
 * The scan a batch announces: its newest, leaving out the row of a relay pair
 * that reached the parcel second, which repeats news the parcel already had,
 * an earlier carrier's scan that reached it after a later one, which is older
 * news, and a universal copy of a carrier's scan, which the timeline leaves
 * out. None when that is all the batch holds. A scan on the way within the
 * hour after the parcel's delivery is no news either, as its page keeps it
 * delivered (`currentScan`): the batch then announces the delivery it holds,
 * or nothing once that was told. Of a parcel the server keeps at its end over
 * late paperwork (`keptEnd`), only that end is news, as `ended`. Nor is a step behind the one the page is at (`behindPage`), a second
 * scan out for delivery on one round (`roundTold`), or a delivery with
 * nothing between it and another an earlier check stored. A batch that is the first to tell its reader
 * of the return its parcel is on (`returnStep`) announces it, as `returning`,
 * whatever else it holds, but to a viewer of a gift still wrapped; a later
 * scan that only says it again is no news, but in a stage many readers aren't
 * told of (`QUIET_STAGES`), nor is one whose return is over. Nor is a scan that says a second time that the parcel was
 * sent back, by a carrier that is not known to say when it is there (`wayBackWords`).
 */
function announcedScan(
  events: readonly JsonObject[], times: Pick<ParcelTimes, 'known' | 'stepsOf' | 'returnStep' | 'wayBackOf' | 'estimated' | 'joined' | 'now'>,
  batch: readonly JsonObject[] = events, oncePerRound = true,
): JsonObject | undefined {
  const { known, stepsOf, returnStep: stepOf, wayBackOf } = times;
  const told = known(batch);
  const unheard = events.filter((event) => !told.has(stringField(event, 'event_id'))).sort(compareNotificationEvents);
  const fresh = new Set(unheard.map((event) => stepOf(event)?.id));
  const first = (event: JsonObject) => {
    const back = stepOf(event);
    return back?.says === true && back.current && back.toldBy.every((id) => fresh.has(id));
  };
  if (unheard.some(first) && !wrappedGift(unheard[0]!)) {
    return { ...unheard.find((event) => stepOf(event)?.current)!, returning: true };
  }
  // Its own repeats included: nobody was told those either.
  const waiting = new Set(batch.map((event) => stringField(event, 'event_id')));
  const saidBefore = (event: JsonObject) => {
    const { tells, sentBack } = event.stage === 'returned' ? wayBackOf(event) : { tells: [], sentBack: false };
    return sentBack && tells.some((scan) => !waiting.has(scan.id) && !QUIET_STAGES.has(scan.stage));
  };
  const news = unheard.filter((event) => (QUIET_STAGES.has(event.stage) || !stepOf(event)?.says || first(event)) && !saidBefore(event));
  const newest = news[0];
  if (!newest) return undefined;
  const page = stepsOf(newest);
  const until = page.index < 0 ? [] : page.steps.slice(page.index);
  const had = (told: JsonObject, scan: RecentScan | undefined) => scan?.stage === 'delivered' && !waiting.has(scan.id)
    && Date.parse(scan.storedAt ?? '') < Date.parse(stringField(told, 'event_created_at'));
  const end = keptEnd(page.steps, page.steps[0]?.end);
  if (end) {
    const told = news.find((event) => { const { steps, index } = stepsOf(event); return steps[index]?.id === end.id; });
    return told && !had(told, page.steps[page.steps.indexOf(end) + 1]) ? { ...told, ended: true } : undefined;
  }
  if (behindPage(newest, page) || oncePerRound && roundTold(newest, page, waiting, times)) return undefined;
  if (newest.stage === 'delivered') return had(newest, page.steps[page.index - 1]) || had(newest, until[1]) ? undefined : newest;
  if (!CLOSING_STAGES.has(newest.stage) || currentScan(until)?.stage !== 'delivered') return newest;
  const at = Date.parse(stringField(newest, 'occurred_at'));
  return news.find((event) => event.stage === 'delivered' && closesDelivery(newest.stage, at - Date.parse(stringField(event, 'occurred_at'))));
}

/** A link's gift that has not arrived, for everyone but the lookup's owner. */
function wrappedGift(row: JsonObject): boolean {
  return row.gift === true && row.owner !== true && stringField(row, 'package_stage') !== 'delivered';
}

/**
 * The scan a batch tells of: its newest (`announcedScan`), or the return before it when the batch's scans after
 * the return only carry the parcel back (`returnUnderWay`), as the sync stores the parcel's stage. A later batch
 * of a return held on the schedule, stored or shown as returned (`pageScanAt`), carries the parcel back further:
 * its newest scan is told as the return's trip back. Both say the parcel is on its way back (`returning`), where a
 * return alone says the carrier sent it back, which holds from its start to its end. Whether the batch is news is
 * still judged on its newest scan. A delivery is told as a collection (`collected`) when the parcel's last
 * movement up to it, among its recent scans, made it ready for pickup (`collectedFromPickupPoint`), as its email
 * and its page say; taken back out for delivery, it was brought to the door. A parcel ready for pickup is told
 * with its last day to collect (`collect_by`). A scan that starts a return or goes on with it, as its carrier
 * says, is told as `returning` too, and the return that ends it as `back` (`returnStep`). A problem on the way
 * back that says nothing of the return is told as one. A gift still wrapped is not told of a return before its
 * page is. An acceptance of a parcel already on its way, as by the carrier that takes it over, is told as that
 * step, which its page stays at. A return whose carrier is not known to say when the sender has the parcel is told
 * as `sent_back`, from its start, and as `back` if a scan does say it (`wayBackWords`). A round its carrier says goes to a
 * shop or a locker is told so (`to_point`, roundToPoint.ts), as its page says, but not of a gift still wrapped. A scan that
 * asks something of the parcel's reader is told with it (`asks`, `askedAt`).
 */
function toldScan(newest: JsonObject, events: readonly JsonObject[], times: ToldTimes, batch: readonly JsonObject[] = events): JsonObject {
  const told = stepTold(newest, events, times, batch);
  if (told.returning !== true && told.stage !== 'returned') {
    const asks = askedAt(told, times);
    const recent = told.stage === 'out_for_delivery' && !wrappedGift(told) ? times.recent.get(stringField(told, 'package_id')) ?? [] : [];
    const round = recent.find(({ id }) => id === stringField(told, 'event_id'));
    return { ...told, ...(asks ? { asks } : {}), ...(round && roundGoesToPoint(round, recent) ? { to_point: true } : {}) };
  }
  const { sentBack, withSender } = times.wayBackOf(told);
  if (sentBack) return { ...told, sent_back: true };
  return withSender && told.returning !== true ? { ...told, back: true } : told;
}

type ToldTimes = Pick<ParcelTimes, 'known' | 'recent' | 'collectBy' | 'stepsOf' | 'returnStep' | 'wayBackOf'>;

/** The scan a parcel's page is at once the given one is its newest. */
function pageScanAt(scan: JsonObject, stepsOf: ParcelTimes['stepsOf']): RecentScan | undefined {
  const { steps, index } = stepsOf(scan);
  return index < 0 ? undefined : currentScan(steps.slice(index));
}

/** What the scan told asks its reader to do for customs, as its page flags it: while it is the page's current scan, and not on the way back. */
function askedAt(told: JsonObject, { stepsOf, returnStep: stepOf }: Pick<ToldTimes, 'stepsOf' | 'returnStep'>): RecentScan['recipientAction'] {
  const { steps, index } = stepsOf(told);
  const scan = steps[index];
  return scan && scan === currentScan(steps) && !stepOf(told)?.current ? scan.recipientAction : undefined;
}

/** The scan `toldScan` tells of, before what its carrier's word on a return is worth. */
function stepTold(
  newest: JsonObject, events: readonly JsonObject[], { known, recent, collectBy, stepsOf, returnStep: stepOf }: Omit<ToldTimes, 'wayBackOf'>, batch: readonly JsonObject[],
): JsonObject {
  if (newest.returning === true) return newest;
  const told = known(batch);
  const returned = returnUnderWay(events.filter((event) => !told.has(stringField(event, 'event_id'))).sort(compareNotificationEvents));
  if (returned) return { ...returned, returning: true };
  const page = pageScanAt(newest, stepsOf)?.stage;
  if (carriesBack(newest.stage) && (stringField(newest, 'package_stage') === 'returned' || page === 'returned' && !wrappedGift(newest))) {
    return { ...newest, stage: 'returned', returning: true };
  }
  const back = stepOf(newest);
  if (back?.step === 'ends') return { ...newest, back: true };
  if (back && back.step !== 'problem' && !wrappedGift(newest)) return { ...newest, returning: true };
  if (newest.stage === 'accepted' && page === 'in_transit') return { ...newest, stage: 'in_transit' };
  const lastDay = newest.stage === 'ready_for_pickup' ? collectBy.get(stringField(newest, 'package_id')) : undefined;
  if (lastDay) return { ...newest, collect_by: lastDay };
  if (stringField(newest, 'stage') !== 'delivered') return newest;
  const at = Date.parse(stringField(newest, 'occurred_at'));
  const before = (recent.get(stringField(newest, 'package_id')) ?? []).filter((scan) => Date.parse(scan.occurredAt) <= at);
  return collectedFromPickupPoint(before) ? { ...newest, collected: true } : newest;
}

const BACKFILL_TOLERANCE_MS = 60 * 60 * 1_000;
/** The check that runs as a parcel is added stores its history within this. */
const ADD_CHECK_MS = 5 * 60 * 1_000;
const DAY_MS = 24 * 60 * 60 * 1_000;

/**
 * A batch is announced by its newest scan (`announcedScan`), unless that scan
 * is not news; the batch is then recorded as handled without a notification.
 *
 * - Backfilled: older than the parcel's newest scan, give or take an hour of
 *   clock skew (partner scans can run ahead). A carrier change backfills
 *   history, a provider reports a scan late. The start of the return a parcel
 *   is still on (`returning`) stays news over the scans that carry it back, and
 *   the parcel's end (`ended`) over late paperwork.
 * - Known when added: from before the parcel joined its account, and either
 *   stored by the check that runs as it is added (the carrier had it then; a
 *   scan with a clock must also be from before) or more than a day older than
 *   the add, counting a whole day for a scan without a clock. That first check
 *   finds the history the owner added the parcel with, whose newest scan is
 *   always the parcel's newest. A first history that only arrives later, with
 *   scans from the hours before the add, is still announced.
 * - Stale: more than a day old when it would be announced. A leg a provider
 *   reports days late is stored and shown, but no longer worth a
 *   notification. A scan told by its day alone is stale a week after it.
 */
function isOldNews(newest: JsonObject, { latest, joined }: ParcelTimes, now: number): boolean {
  const packageId = stringField(newest, 'package_id');
  const scanned = Date.parse(stringField(newest, 'occurred_at'));
  const clockless = newest.event_has_time === false;
  if (scanned < now - (clockless ? 7 * DAY_MS : DAY_MS)) return true;
  const parcel = Date.parse(latest.get(packageId) ?? '');
  if (Number.isFinite(scanned) && Number.isFinite(parcel) && scanned < parcel - BACKFILL_TOLERANCE_MS
    && !((newest.returning === true || newest.ended === true) && scanned + (clockless ? DAY_MS : 0) >= now - DAY_MS)) return true;
  const since = Date.parse(joined.get(packageId) ?? '');
  if (!Number.isFinite(since)) return false;
  const stored = Date.parse(stringField(newest, 'event_created_at'));
  if (stored < since + ADD_CHECK_MS && (clockless || scanned < since)) return true;
  return scanned + (clockless ? DAY_MS : 0) < since - DAY_MS;
}

/**
 * Whether the parcel's account put it away, which its owner is not told about:
 * the daily check that follows it there updates it silently, and bringing it
 * back does not announce what was recorded meanwhile. Someone it was shared
 * with still gets their link's alerts.
 */
function putAway(newest: JsonObject, { archived }: Pick<ParcelTimes, 'archived'>): boolean {
  return archived.has(stringField(newest, 'package_id'));
}

/** Whether a batch that isn't told would be, had its reader not been told of the round it is on (`roundTold`). */
function silentForRound(events: readonly JsonObject[], times: ParcelTimes, now: number, batch: readonly JsonObject[] = events): boolean {
  const scan = announcedScan(events, times, batch, false);
  return scan !== undefined && scan.account_endpoint !== true && !putAway(scan, times) && !isOldNews(scan, times, now);
}

export class WebPushNotificationService {
  constructor(
    readonly client: SupabaseServiceClient,
    readonly publicKey: string,
    readonly privateKey: string,
    readonly subject: string,
    readonly now: () => number = () => Date.now(),
  ) {}

  async dispatch(signal?: AbortSignal): Promise<PushSummary> {
    signal?.throwIfAborted();
    const grouped = new Map<string, JsonObject[]>();
    for (const row of await this.client.listPendingPushNotifications()) {
      const key = JSON.stringify([stringField(row, 'subscription_id'), stringField(row, 'package_id')]);
      grouped.set(key, [...(grouped.get(key) ?? []), row]);
    }
    const summary = emptySummary();
    const unnoted: unknown[] = [];
    const times = await parcelTimes(this.client, grouped.values(), this.now());
    for (const events of grouped.values()) {
      signal?.throwIfAborted();
      const newest = announcedScan(events, times);
      const subscriptionId = stringField(events[0]!, 'subscription_id');
      const eventIds = events.map((event) => stringField(event, 'event_id')).filter(Boolean);
      if (!newest || putAway(newest, times) || isOldNews(newest, times, this.now())) {
        await this.client.recordPushDeliveries(subscriptionId, eventIds);
        recordAccountPushSent('skipped', 'webpush');
        if (silentForRound(events, times, this.now())) recordRoundAlertSilenced('account', 'web');
        continue;
      }
      if (!await this.client.stillPending('pending_push_notifications', newest)) continue;
      summary.attempted += 1;
      try {
        await this.send(toldScan(newest, events, times));
      } catch (error) {
        signal?.throwIfAborted();
        const status = typeof error === 'object' && error !== null && 'statusCode' in error
          ? Number(error.statusCode)
          : 0;
        if (status === 404 || status === 410) {
          await this.client.updatePushSubscription(subscriptionId, {
            disabled_at: new Date().toISOString(),
            last_error: EXPIRED_PUSH_ENDPOINT,
          });
          recordAccountPushSent('expired', 'webpush');
          summary.expired += 1;
        } else {
          logDeliveryFailure('web', error);
          await this.client.updatePushSubscription(subscriptionId, {
            last_error: 'Push delivery failed',
          });
          recordAccountPushSent('failed', 'webpush');
          summary.failed += 1;
        }
        continue;
      }
      recordAccountPushSent('sent', 'webpush');
      summary.sent += 1;
      // Sent is recorded, even while the server stops: the scan must not go out twice.
      try {
        await noteSent(() => this.client.recordPushDeliveries(subscriptionId, eventIds));
      } catch (error) {
        unnoted.push(error);
      }
      await orNone(() => this.client.updatePushSubscription(subscriptionId, {
        last_success_at: new Date().toISOString(),
        last_error: null,
      }), undefined);
    }
    if (unnoted.length > 0) throw new PushDispatchError(unnoted, summary);
    return summary;
  }

  async sendTest(subscription: JsonObject): Promise<void> {
    const locale = notificationLocale(subscription.locale);
    const copy = pushCopy(locale);
    await this.send(subscription, {
      title: copy.test_title,
      body: copy.test_body,
      ...WEB_NOTIFICATION_PICTURES,
      tag: 'parcel-post-ready',
      lang: locale,
      data: { url: '/' },
    });
  }

  async send(row: JsonObject, payload?: JsonObject): Promise<void> {
    await webpush.sendNotification(
      {
        endpoint: stringField(row, 'endpoint'),
        keys: {
          p256dh: stringField(row, 'p256dh'),
          auth: stringField(row, 'auth'),
        },
      },
      JSON.stringify(payload ?? this.payload(row)),
      {
        TTL: keptSeconds(row, this.now()),
        timeout: 15_000,
        vapidDetails: {
          subject: this.subject,
          publicKey: this.publicKey,
          privateKey: this.privateKey,
        },
      },
    );
  }

  payload(row: JsonObject): JsonObject {
    const locale = notificationLocale(row.locale);
    const packageId = stringField(row, 'package_id');
    const now = this.now();
    return {
      title: notificationTitle(row, locale),
      ...notificationBodies(row, locale, now),
      ...deviceClockFields(row, locale, now),
      ...WEB_NOTIFICATION_PICTURES,
      tag: `parcel-${packageId}`,
      lang: locale,
      data: { url: `/?parcel=${packageId}`, kind: 'delivery' satisfies PushKind },
    };
  }
}

/** The push service says the subscription is gone, as for an account's. */
const GONE_SUBSCRIPTION = new Set([404, 410]);

/** What a link's alert is sent through: a browser's push service, APNs, FCM, UnifiedPush or the inbox. */
function linkAlertTransport(row: JsonObject): 'web' | NativeTransport {
  if (stringField(row, 'apns_token')) return 'apns';
  if (stringField(row, 'fcm_token')) return 'fcm';
  const app = stringField(row, 'app_token') ? stringField(row, 'app_transport') : '';
  return app === 'unifiedpush' || app === 'inbox' ? app : 'web';
}
/** An alert whose sends keep failing is removed after this many in a row. */
const MAX_LINK_ALERT_FAILURES = 3;
const FINISHED_STAGES = new Set(['delivered', 'returned']);

/**
 * Notifications for parcel links, for people without an account, in a browser,
 * the iPhone app or the Android app (through FCM, UnifiedPush or the inbox). An alert is told about its parcel's scans with the
 * words an account gets, in the alert's language, when its preset covers the
 * scan's stage. It never carries the parcel's name or number: a device that keeps the parcel under a name leads
 * the line with it (`afterName`).
 *
 * - A batch of new scans announces its newest covered one, unless that is not
 *   news (`isOldNews`), as for accounts. A parcel its account archived is
 *   still announced to the people it was shared with, not to its owner.
 * - A gift on its way is announced as one: without the place of a scan, and
 *   without the scans its page leaves out.
 * - A link that hides its number masks the parcel's numbers in the scan's
 *   place, as its page does (`viewerScan`), and no viewer is told where a
 *   parcel was delivered or a place that names a signatory, a code, a door or a
 *   recipient detail the parcel holds.
 * - An alert on a browser or phone the parcel's owner gets account
 *   notifications on is passed over, so nobody is told twice.
 * - An alert ends with the journey, when the push service says its
 *   subscription is gone, and after a few failed sends in a row. A failed send
 *   is not repeated: anyone with a link can add an endpoint, so one that never
 *   works must cost a bounded number of requests. For the same reason failures
 *   are logged and counted in metrics, not reported as errors. A send that
 *   failed on the server's side, whatever the endpoint (the push service's
 *   outage or limit, the server's own credentials, the network), is not
 *   counted, or one outage would end every alert of its channel.
 */
export class ParcelLinkAlertService {
  readonly client: SupabaseServiceClient;

  constructor(
    readonly web: WebPushNotificationService | null,
    readonly native: NativePushNotificationService | null = null,
    readonly fcm: FcmPushNotificationService | null = null,
    readonly unifiedpush: UnifiedPushNotificationService | null = null,
    readonly inbox: InboxPushNotificationService | null = null,
  ) {
    const client = web?.client ?? native?.client ?? fcm?.client ?? unifiedpush?.client ?? inbox?.client;
    if (!client) throw new TypeError('Parcel link alerts need Web Push, APNs, FCM, UnifiedPush or the inbox');
    this.client = client;
  }

  /** Milliseconds, whichever channel keeps the clock. */
  now(): number {
    return this.web ? this.web.now() : (this.native ?? this.fcm ?? this.unifiedpush ?? this.inbox)!.now() * 1_000;
  }

  /** The service that sends an app's alerts of this transport, if this server has it. */
  private appService(transport: NativeTransport): AppPushNotificationService | null {
    return { apns: this.native, fcm: this.fcm, unifiedpush: this.unifiedpush, inbox: this.inbox }[transport];
  }

  async dispatch(signal?: AbortSignal, unifiedPushTime = new UnifiedPushTime()): Promise<PushSummary> {
    signal?.throwIfAborted();
    const { client } = this;
    const grouped = new Map<string, JsonObject[]>();
    const channels = {
      web: this.web !== null, apns: this.native !== null, fcm: this.fcm !== null,
      unifiedpush: this.unifiedpush !== null, inbox: this.inbox !== null,
    };
    for (const row of await client.listPendingParcelLinkAlerts(channels)) {
      const alertId = stringField(row, 'alert_id');
      grouped.set(alertId, [...(grouped.get(alertId) ?? []), row]);
    }
    const summary = emptySummary();
    let failed = 0;
    const sendErrors: string[] = [];
    const errors: unknown[] = [];
    // Only an owner's own alerts are held back by the archive (`putAway`). When it cannot be read, theirs wait for
    // the next dispatch, which fails with the lookup, and the people the parcel was shared with are still told.
    const owned = batchParcels([...grouped.values()].filter((events) => events[0]!.owner === true));
    const [times, archive] = await Promise.all([
      parcelTimes(client, grouped.values(), this.now(), []),
      owned.length
        // Followed before an account had it, a parcel keeps that browser's or phone's own alert, which the account's
        // settings rule too: quiet once archived or muted there.
        ? client.archivedPackageIds(owned, true).then((ids) => ({ ids }), (error: unknown) => ({ ids: null, error }))
        : { ids: new Set<string>() },
    ]);
    const viewers = [...grouped.values()].filter((events) => events[0]!.owner !== true).map((events) => stringField(events[0]!, 'link_id'));
    const hiding = viewers.length ? await orNone(() => client.numberHidingParcels(viewers), null) : new Map<string, JsonObject>();
    const recipients = viewers.length
      ? await orNone(() => client.linkRecipientDetails(viewers, PRIVATE_CARRIER_DATA), null) : new Map<string, JsonObject>();
    const appleTokens = [...grouped.values()].filter((events) => linkAlertTransport(events[0]!) === 'apns')
      .map((events) => stringField(events[0]!, 'apns_token'));
    const buggy = this.native && appleTokens.length ? await orNone(() => buggyDevices(client, appleTokens), NO_BUGGY) : NO_BUGGY;
    // UnifiedPush last: its addresses are on hosts the phones chose, and a slow one is waited for (`UnifiedPushTime`).
    const slow = (events: JsonObject[]) => Number(linkAlertTransport(events[0]!) === 'unifiedpush');
    for (const [alertId, events] of [...grouped].sort(([, one], [, other]) => slow(one) - slow(other))) {
      signal?.throwIfAborted();
      const owner = events[0]!.owner === true;
      if (owner && !archive.ids) continue;
      const announced = events.filter((event) => this.announces(event));
      const newest = announcedScan(announced, times, events);
      const transport = linkAlertTransport(events[0]!);
      const app = transport === 'web' ? null : this.appService(transport);
      const channel = app?.app ?? 'web';
      // A return held on the schedule (`return_held`) is still followed: its alert stays for the scan that ends the hold.
      // So is one read lately (`return_followed`), for a while, in case the carrier calls it off, and a delivery only a
      // provider reported (`unconfirmed_delivery`), in case the carrier disputes it.
      const finished = FINISHED_STAGES.has(stringField(events[0]!, 'package_stage')) && events[0]!.return_held !== true
        && events[0]!.return_followed !== true && events[0]!.unconfirmed_delivery !== true;
      const failures = Number(events[0]!.failures ?? 0);
      const eventIds = events.map((event) => stringField(event, 'event_id')).filter(Boolean);
      const remove = async (reason: 'delivered' | 'expired' | 'failed') => {
        // A phone may have given a new address while the one read was asked: its alert goes on there.
        const asked = transport === 'unifiedpush' && reason !== 'delivered' ? [stringField(events[0]!, 'app_endpoint')] : [];
        await client.deleteParcelLinkAlert(alertId, ...asked);
        recordParcelAlertRemoved(reason);
      };
      /** The batch is handled, whatever became of it; a journey that is over needs no alert. */
      const settle = async (failuresNow: number) => {
        if (finished) return await remove('delivered');
        await client.recordParcelLinkAlertDeliveries(alertId, eventIds);
        if (failuresNow !== failures) await client.setParcelLinkAlertFailures(alertId, failuresNow);
      };

      if (!newest || newest.account_endpoint === true || (owner && putAway(newest, { archived: archive.ids! }))
        || isOldNews(newest, times, this.now())) {
        await settle(failures);
        recordParcelAlertSent('skipped', channel);
        if (silentForRound(announced, owner ? { ...times, archived: archive.ids! } : times, this.now(), events)) recordRoundAlertSilenced('link', channel);
        continue;
      }
      if (transport === 'unifiedpush' && unifiedPushTime.over) continue;
      if (!await client.stillPending('pending_parcel_link_alerts', newest)) continue;
      summary.attempted += 1;
      const told = this.viewerScan(toldScan(newest, announced, times, events), hiding, recipients);
      const send = async () => {
        if (transport === 'web') return await this.web!.send(told, this.payload(told));
        const device = this.appDevice(told);
        const plain = transport === 'apns'
          && await beforeParcelNotification(client, this.native!.appSend, buggy.get(stringField(device, 'token')));
        const payload = this.appPayload(told);
        await app!.send(device, plain ? withoutParcel(payload) : payload, `link-${stringField(told, 'link_id')}`);
      };
      try {
        await (transport === 'unifiedpush' ? unifiedPushTime.spend(send) : send());
      } catch (error) {
        signal?.throwIfAborted();
        const status = typeof error === 'object' && error !== null && 'statusCode' in error ? Number(error.statusCode) : 0;
        if (transport !== 'web' ? app!.isExpired(error) : GONE_SUBSCRIPTION.has(status)) {
          await remove('expired');
          recordParcelAlertSent('expired', channel);
          summary.expired += 1;
        } else if (transport !== 'web' ? appSendFailedServerSide(error, transport) : webSendFailedServerSide(error)) {
          // No device or browser is at fault: the alert keeps its count, or every alert of the channel would go after
          // three scans.
          failed += 1;
          sendErrors.push(linkAlertFailure(error, transport));
          recordParcelAlertSent('failed', channel);
          await settle(failures);
        } else {
          failed += 1;
          sendErrors.push(linkAlertFailure(error, transport));
          recordParcelAlertSent('failed', channel);
          if (failures + 1 >= MAX_LINK_ALERT_FAILURES) await remove('failed');
          else await settle(failures + 1);
        }
        continue;
      }
      recordParcelAlertSent('sent', channel);
      summary.sent += 1;
      // Sent is recorded, even while the server stops: the alert must not go out twice.
      try {
        await noteSent(() => settle(0));
      } catch (error) {
        errors.push(error);
      }
    }
    if (failed > 0) logOperationalEvent('parcel_link_alerts_failed', { failed, errors: countedFailures(sendErrors) }, 'error');
    if ('error' in archive) errors.push(archive.error);
    if (errors.length > 0) throw new PushDispatchError(errors, summary);
    return summary;
  }

  /** Whether the alert's preset covers the scan. A gift on its way is not told what its page leaves out. */
  announces(row: JsonObject): boolean {
    const preset = stringField(row, 'preset');
    const stage = stringField(row, 'stage');
    const stages: readonly string[] = Object.hasOwn(ALERT_PRESET_STAGES, preset)
      ? ALERT_PRESET_STAGES[preset as ApiParcelAlertPreset] : [];
    return stages.includes(stage) && !(wrappedGift(row) && stage === 'registered');
  }

  /**
   * The scan as the alert may tell it: for a viewer, without a delivery's place or a place that names a signatory,
   * a code, a door or a recipient detail its parcel holds or held (`parcelPrivateValues`), and without a street's
   * postcode in any other (`viewerLocation`), as its page leaves them out; for a viewer of a link that hides its
   * number, its place with the parcel's numbers masked as its page masks them (`parcelNumberMask`). Without its place
   * when either could not be read.
   */
  viewerScan(row: JsonObject, hiding: ReadonlyMap<string, JsonObject> | null,
    recipients: ReadonlyMap<string, JsonObject> | null = new Map()): JsonObject {
    if (row.owner === true || typeof row.location !== 'string') return row;
    // A delivery's place can be the recipient's door; the page names it only when it names nobody's details.
    if (hiding === null || recipients === null || row.stage === 'delivered') return { ...row, location: null };
    const details = recipients.get(stringField(row, 'link_id'));
    const location = viewerLocation(row.location, parcelPrivateValues(details, details?.tracking_events));
    const parcel = hiding.get(stringField(row, 'link_id'));
    if (location === null || !parcel) return location === row.location ? row : { ...row, location };
    const events = Array.isArray(parcel.tracking_events) ? parcel.tracking_events.filter(isRecord) : [];
    // As the link's page masks it: with the numbers every scan, planned or written step and worded field names.
    const mask = parcelNumberMask(parcel, [...events, ...servedPlannedSteps(parcel, []), ...servedWrittenSteps(parcel, []), row]);
    return { ...row, location: mask(location) };
  }

  payload(row: JsonObject): JsonObject {
    const locale = notificationLocale(row.locale);
    const linkId = stringField(row, 'link_id');
    const stage = stringField(row, 'stage');
    const news = notificationTitle(row, locale);
    // A gift is announced as one while it travels and when it lands, in its page's words. The step it is at
    // then leads the line below, unless the title has just said it.
    const gift = row.gift === true && row.owner !== true && stage !== 'returned';
    const title = gift ? appWord(locale, stage === 'delivered' ? 'share.gift.here' : 'share.gift.headline')! : news;
    const lead = gift && stage !== 'delivered' && stage !== 'in_transit' ? news : '';
    // Neither the parcel's name nor its number: both are its owner's, and a name given without an account never
    // leaves its device, which leads the line with it (`afterName`). The scan's place, the clock it
    // was written on and the last day to collect it are part of what a gift keeps to itself. The alert is worded in the time zone its browser or
    // phone sent, as an account's in the one it saved; without one, a delivery is told on the scan's clock and the
    // rest on Zurich's, as for an account without one.
    const zone = stringField(row, 'timezone');
    const chosen = IANAZone.isValidZone(zone);
    const told: JsonObject = {
      ...row, timezone: chosen ? zone : 'Europe/Zurich', timezone_chosen: chosen,
      ...wrappedGift(row) ? { location: null, event_time: null, collect_by: null } : {},
    };
    const now = this.now();
    return {
      title: notificationText(title, 80),
      ...notificationBodies(told, locale, now, lead),
      ...deviceClockFields(told, locale, now, lead),
      ...WEB_NOTIFICATION_PICTURES,
      tag: `parcel-link-${linkId}`,
      lang: locale,
      link_id: linkId,
      ...afterName(told, locale, now, lead),
      data: { url: `/p/${linkId}`, kind: 'link' satisfies PushKind },
    };
  }

  /** Where APNs sends an iPhone's alert, FCM an Android phone's, or UnifiedPush and the inbox the Android app's without Google's services. */
  private appDevice(row: JsonObject): JsonObject {
    const transport = linkAlertTransport(row);
    if (transport === 'unifiedpush' || transport === 'inbox') {
      return {
        token: stringField(row, 'app_token'), environment: 'production',
        endpoint: stringField(row, 'app_endpoint'), p256dh: stringField(row, 'app_p256dh'), auth: stringField(row, 'app_auth'),
      };
    }
    return transport === 'fcm'
      ? { token: stringField(row, 'fcm_token'), environment: 'production' }
      : { token: stringField(row, 'apns_token'), environment: stringField(row, 'apns_environment') };
  }

  /** The same words for the phone apps, which open the link they follow when the notification is tapped. */
  appPayload(row: JsonObject): JsonObject {
    const { title, body, ...web } = this.payload(row);
    const clock = Object.fromEntries(DEVICE_CLOCK_KEYS.flatMap((key) => key in web ? [[key, web[key]]] : []));
    const linkId = stringField(row, 'link_id');
    return {
      // The iPhone's notification service runs for each: it adds the parcel's name, and writes a delivery's time.
      aps: { alert: { title, body }, sound: 'default', badge: 1, 'thread-id': `link-${linkId}`, 'mutable-content': 1 },
      link_id: linkId,
      push_kind: 'link' satisfies PushKind,
      ...'after_name' in web ? { after_name: web.after_name } : {},
      ...clock,
    };
  }
}

/** APNs refusing the server's own signing key or its app's topic, whatever the device. */
const APNS_SERVER_REASONS = new Set([
  'InvalidProviderToken', 'ExpiredProviderToken', 'MissingProviderToken', 'TooManyProviderTokenUpdates',
  'BadTopic', 'MissingTopic', 'TopicDisallowed', 'BadCertificate', 'BadCertificateEnvironment',
]);

/**
 * Whether an app's send failed on the server's side, whatever the device: its own credentials or settings (FCM's
 * service account, APNs's signing key and topic), the push service's outage or limit, or the network. Apple and
 * Google answer for those, never whoever added the alert, so they don't count toward the failures that end it.
 * A UnifiedPush endpoint is on a host the phone chose: only its server's outage or limit, and a notice too large
 * for it, are not the alert's fault; a host that cannot be reached, or is not public, counts. The inbox fails
 * only with the database.
 */
function appSendFailedServerSide(error: unknown, transport: NativeTransport): boolean {
  if (transport === 'unifiedpush') {
    return error instanceof UnifiedPushError && (error.statusCode === 413 || error.statusCode === 429 || error.statusCode >= 500);
  }
  if (error instanceof FCMAuthError) return true;
  if (error instanceof FCMError) {
    return error.statusCode === 401 || error.statusCode === 429 || error.statusCode >= 500
      || (error.statusCode === 403 && error.reason !== 'SENDER_ID_MISMATCH');
  }
  if (error instanceof APNsError) return error.statusCode === 429 || error.statusCode >= 500 || APNS_SERVER_REASONS.has(error.reason);
  return true;
}

/**
 * Whether a browser's send failed on the server's side, whatever the browser: the push service's outage or limit
 * (429, 5xx), a refusal of the server's own VAPID signature (401, 403) or of a notice too large for it (413), or no
 * answer at all: the network, or VAPID settings the request could not be signed with. Every endpoint is on a known
 * push service (`pushEndpoint`) and every key a point of the curve (`pushSubscription`), so only the push service's other
 * answers, a malformed request (400) above all, are the alert's fault. A subscription made for another server's key
 * keeps failing with 403 until the journey ends: one request for each scan it would have announced.
 */
function webSendFailedServerSide(error: unknown): boolean {
  const status = typeof error === 'object' && error !== null && 'statusCode' in error ? Number(error.statusCode) : 0;
  return !status || status === 401 || status === 403 || status === 413 || status === 429 || status >= 500;
}

export class APNsError extends Error {
  constructor(
    readonly statusCode: number,
    readonly reason = '',
  ) {
    super(reason || `APNs returned HTTP ${statusCode}`);
    this.name = 'APNsError';
  }
}

async function postApns(
  host: string,
  path: string,
  headers: Record<string, string>,
  payload: JsonObject,
  timeoutMs: number,
): Promise<{ status: number; reason: string }> {
  return await new Promise((resolve, reject) => {
    const session = connect(`https://${host}`);
    const finish = (error?: Error) => {
      session.close();
      if (error) reject(error);
    };
    const timeout = setTimeout(() => {
      session.destroy();
      reject(new Error('APNs request timed out'));
    }, timeoutMs);
    session.once('error', (error) => {
      clearTimeout(timeout);
      finish(error);
    });
    const request = session.request({
      [http2Constants.HTTP2_HEADER_METHOD]: 'POST',
      [http2Constants.HTTP2_HEADER_PATH]: path,
      ...headers,
    });
    let status = 0;
    const chunks: Buffer[] = [];
    let length = 0;
    request.on('response', (responseHeaders) => {
      status = Number(responseHeaders[http2Constants.HTTP2_HEADER_STATUS] ?? 0);
    });
    request.on('data', (chunk: Buffer) => {
      length += chunk.byteLength;
      if (length <= 65_536) chunks.push(chunk);
      else request.close(http2Constants.NGHTTP2_CANCEL);
    });
    request.once('error', (error) => {
      clearTimeout(timeout);
      finish(error);
    });
    request.once('end', () => {
      clearTimeout(timeout);
      let reason = '';
      try {
        const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (isRecord(body) && typeof body.reason === 'string') reason = body.reason;
      } catch {
        // APNs error bodies are best effort; status remains authoritative.
      }
      session.close();
      resolve({ status, reason });
    });
    request.end(JSON.stringify(payload));
  });
}

/**
 * How the server reaches a phone: APNs for the iPhone app, Firebase Cloud Messaging for the Android app, and for the
 * Android app without Google's services UnifiedPush or the inbox it polls.
 */
export type NativeTransport = 'apns' | 'fcm' | 'unifiedpush' | 'inbox';

/** A push service, or the inbox, keeps a notification a day for a device it can't reach, or until its news is over (`row.expires_at`). */
const KEPT_SECONDS = 86_400;
function keptSeconds(row: JsonObject, now: number): number {
  const over = Date.parse(stringField(row, 'expires_at'));
  return Number.isNaN(over) ? KEPT_SECONDS : Math.min(KEPT_SECONDS, Math.max(60, Math.floor((over - now) / 1_000)));
}

/** What replaces an earlier notification for the same thing: given, else the parcel's id, else the friend's. */
function collapseKey(row: JsonObject, given?: string): string {
  const packageId = stringField(row, 'package_id');
  return (given ?? (packageId || (row.friend_id ? `friend-${String(row.friend_id)}` : ''))).slice(0, 64);
}

/**
 * The iPhone's payload as FCM data, which holds strings alone: the alert's title and body
 * beside the payload's own fields (`parcel_id`, `link_id`, `kind`, `friend_id` and those of
 * `deviceClockFields`), which the Android app reads as the iPhone's notification service does.
 */
export function fcmData(payload: JsonObject): Record<string, string> {
  const { aps, ...fields } = payload;
  const alert = isRecord(aps) && isRecord(aps.alert) ? aps.alert : {};
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries({ title: alert.title, body: alert.body, ...fields })) {
    if (value === undefined || value === null) continue;
    data[key] = typeof value === 'string' ? value : JSON.stringify(value);
  }
  return data;
}

/**
 * An account's notifications on its phones, from one queue in the same words: each service
 * sends to the devices of its own transport. Payloads take the iPhone's shape (`payload`);
 * FCM, UnifiedPush and the inbox carry the same alert and fields as data (`fcmData`).
 */
/** How long a UnifiedPush device whose send failed waits before the next: doubling with each failure in a row, up to the cap. */
const UNIFIEDPUSH_RETRY_MS = 60_000;
const UNIFIEDPUSH_RETRY_MAX_MS = 15 * 60_000;
/**
 * A distributor's refusal puts its UnifiedPush device away once this many sends in a row failed, a quarter of an hour,
 * and the oldest notice has waited half a day: ntfy's 507 goes on until the phone's distributor app subscribes again. The
 * app registers again at its next launch, which enables it. A send nobody answers puts none away: this server's own
 * network may be down, and every phone would fall silent.
 */
const UNIFIEDPUSH_DEAD_FAILURES = 5;
const UNIFIEDPUSH_DEAD_AFTER_MS = 12 * 60 * 60_000;
/** A dispatch starts no UnifiedPush send once those before took this long together. */
const UNIFIEDPUSH_DISPATCH_MS = 5_000;

/**
 * The time a dispatch's UnifiedPush sends take, accounts' and link alerts' together. Each waits for a host the phone
 * chose, up to 15 seconds, and anyone with a link can name one: past `UNIFIEDPUSH_DISPATCH_MS` the notifications left
 * stay pending for the next dispatch, so that everybody else's, and the delivery emails, don't wait for them.
 */
export class UnifiedPushTime {
  #spent = 0;
  get over(): boolean { return this.#spent >= UNIFIEDPUSH_DISPATCH_MS; }

  async spend(send: () => Promise<void>): Promise<void> {
    const start = performance.now();
    try { await send(); } finally { this.#spent += performance.now() - start; }
  }
}

abstract class AppPushNotificationService {
  /**
   * The UnifiedPush devices whose sends failed: how many in a row, and until when the next waits. The endpoint is on a
   * host the phone chose, which may refuse each send alike for hours (ntfy answers 507 while the phone's app is not
   * connected): the device is not asked again on every dispatch, and its notices stay pending until a send goes through
   * or they are a day old. Kept on the device too (`retry_failures`, `retry_at`), which a server just started reads. A
   * device that registered again since (`since`, its `subscribed_at`) starts over, as its row does.
   */
  readonly #retries = new Map<string, NativePushRetry>();
  abstract readonly client: SupabaseServiceClient;
  /** Seconds. */
  abstract readonly now: () => number;
  abstract readonly transport: NativeTransport;

  /** `collapseId` replaces a later notification for the same thing; a parcel's id, or a friend's, unless given. */
  abstract send(row: JsonObject, payload?: JsonObject, collapseId?: string): Promise<void>;

  /** Whether the push service says the device's token will never take a notification again. */
  abstract isExpired(error: unknown): boolean;

  /** `send` for the app bug notices. */
  readonly appSend: AppSend = (device, payload, collapseId) => this.send(device, payload, collapseId);

  /** The app that metrics count this transport's sends for. */
  get app(): 'ios' | 'android' {
    return this.transport === 'apns' ? 'ios' : 'android';
  }

  private get serviceName(): string {
    return { apns: 'APNs', fcm: 'FCM', unifiedpush: 'UnifiedPush', inbox: 'Inbox' }[this.transport];
  }

  async dispatch(signal?: AbortSignal, unifiedPushTime = new UnifiedPushTime()): Promise<PushSummary> {
    signal?.throwIfAborted();
    const grouped = new Map<string, JsonObject[]>();
    for (const row of await this.client.listPendingNativePushNotifications(this.transport)) {
      const key = JSON.stringify([stringField(row, 'device_id'), stringField(row, 'package_id')]);
      grouped.set(key, [...(grouped.get(key) ?? []), row]);
    }
    const summary = emptySummary();
    const unnoted: unknown[] = [];
    const times = await parcelTimes(this.client, grouped.values(), this.now() * 1_000);
    // The iPhones on an app build with a bug get its notice first, and a notification a tap of which opens the list.
    const buggy = this.transport === 'apns'
      ? await orNone(() => buggyDevices(this.client, [...grouped.values()].map((events) => stringField(events[0]!, 'token'))), NO_BUGGY)
      : NO_BUGGY;
    const subscribed = new Map<string, string | undefined>();
    if (this.transport === 'unifiedpush') {
      // A server just started waits as the last one did, and counts on from its refusals; a device registered again
      // since this server counted starts over.
      const devices = [...new Set([...grouped.values()].map((events) => stringField(events[0]!, 'device_id')))];
      const stored = devices.length ? await orNone(() => this.client.nativePushRetries(devices), new Map<string, NativePushRetry>()) : new Map<string, NativePushRetry>();
      for (const [deviceId, retry] of stored) {
        subscribed.set(deviceId, retry.since);
        const known = this.#retries.get(deviceId);
        if (known && known.since === retry.since) continue;
        if (retry.failures > 0) this.#retries.set(deviceId, retry);
        else this.#retries.delete(deviceId);
      }
    }
    // The phones whose last send failed come last: a host that doesn't answer takes all of a dispatch's `UnifiedPushTime`.
    const failures = (events: JsonObject[]) => this.#retries.get(stringField(events[0]!, 'device_id'))?.failures ?? 0;
    for (const events of [...grouped.values()].sort((one, other) => failures(one) - failures(other))) {
      signal?.throwIfAborted();
      const newest = announcedScan(events, times);
      const deviceId = stringField(events[0]!, 'device_id');
      const eventIds = events.map((event) => stringField(event, 'event_id')).filter(Boolean);
      if (!newest || putAway(newest, times)
        || isOldNews(newest, times, this.now() * 1_000)) {
        await this.client.recordNativePushDeliveries(deviceId, eventIds);
        recordAccountPushSent('skipped', this.transport);
        if (silentForRound(events, times, this.now() * 1_000)) recordRoundAlertSilenced('account', this.transport === 'apns' ? 'ios' : 'android');
        continue;
      }
      if ((this.#retries.get(deviceId)?.at ?? 0) > this.now() * 1_000) continue;
      if (this.transport === 'unifiedpush' && unifiedPushTime.over) continue;
      if (!await this.client.stillPending('pending_native_push_notifications', newest)) continue;
      // What a refusal says is of the address asked: the phone may have given a new one meanwhile.
      const asked = this.transport === 'unifiedpush' ? [stringField(newest, 'endpoint')] : [];
      summary.attempted += 1;
      const send = async () => {
        const told = toldScan(newest, events, times);
        const plain = await beforeParcelNotification(this.client, this.appSend, buggy.get(stringField(told, 'token')));
        if (plain) await this.send(told, withoutParcel(this.eventPayload(told)));
        else await this.send(told);
      };
      try {
        await (this.transport === 'unifiedpush' ? unifiedPushTime.spend(send) : send());
      } catch (error) {
        signal?.throwIfAborted();
        if (this.isExpired(error)) {
          this.#retries.delete(deviceId);
          await this.client.updateNativePushDevice(deviceId, {
            disabled_at: new Date().toISOString(),
            last_error: `${this.serviceName} device token expired`,
          }, ...asked);
          recordAccountPushSent('expired', this.transport);
          summary.expired += 1;
        } else {
          if (this.transport === 'unifiedpush') {
            const known = this.#retries.get(deviceId);
            const failures = (known?.failures ?? 0) + 1;
            const wait = Math.min(UNIFIEDPUSH_RETRY_MAX_MS, UNIFIEDPUSH_RETRY_MS * 2 ** Math.min(failures - 1, 10));
            const since = known ? known.since : subscribed.get(deviceId);
            this.#retries.set(deviceId, { failures, at: this.now() * 1_000 + wait, ...since ? { since } : {} });
            if (error instanceof UnifiedPushError && distributorsOwn(error.statusCode, asked[0]!)) {
              summary.distributorFailed = (summary.distributorFailed ?? 0) + 1;
            }
            const waiting = this.now() * 1_000 - Date.parse(stringField(events[0]!, 'event_created_at'));
            if (error instanceof UnifiedPushError && failures >= UNIFIEDPUSH_DEAD_FAILURES && waiting >= UNIFIEDPUSH_DEAD_AFTER_MS) {
              this.#retries.delete(deviceId);
              logDeliveryFailure('native', error, this.transport);
              await this.client.updateNativePushDevice(deviceId, {
                disabled_at: new Date().toISOString(),
                last_error: 'UnifiedPush distributor refused every send for half a day',
              }, ...asked);
              recordAccountPushSent('expired', this.transport);
              summary.expired += 1;
              continue;
            }
          }
          logDeliveryFailure('native', error, this.transport);
          const retry = this.transport === 'unifiedpush' ? this.#retries.get(deviceId) : undefined;
          await this.client.updateNativePushDevice(deviceId, {
            last_error: `${this.serviceName} delivery failed`,
            ...retry ? { retry_failures: retry.failures, retry_at: new Date(retry.at).toISOString() } : {},
          }, ...asked);
          recordAccountPushSent('failed', this.transport);
          summary.failed += 1;
        }
        continue;
      }
      this.#retries.delete(deviceId);
      recordAccountPushSent('sent', this.transport);
      summary.sent += 1;
      // Sent is recorded, even while the server stops: the scan must not go out twice.
      try {
        await noteSent(() => this.client.recordNativePushDeliveries(deviceId, eventIds));
      } catch (error) {
        unnoted.push(error);
      }
      await orNone(() => this.client.updateNativePushDevice(deviceId, {
        last_success_at: new Date().toISOString(),
        last_error: null,
        ...this.transport === 'unifiedpush' ? { retry_failures: 0, retry_at: null } : {},
      }), undefined);
    }
    if (unnoted.length > 0) throw new PushDispatchError(unnoted, summary);
    return summary;
  }

  async sendTest(device: JsonObject): Promise<void> {
    const copy = pushCopy(this.locale(device));
    await this.send(device, this.payload(copy.test_title!, copy.test_body!, null));
  }

  eventPayload(row: JsonObject): JsonObject {
    const locale = this.locale(row);
    const now = this.now() * 1_000;
    const { body, body_12_hour } = notificationBodies(row, locale, now);
    const payload = this.payload(
      notificationTitle(row, locale),
      body,
      stringField(row, 'package_id'),
      {
        ...deviceClockFields(row, locale, now),
        ...body_12_hour ? { body_12_hour } : {},
      },
    );
    return { ...payload, push_kind: 'delivery' satisfies PushKind };
  }

  /** `clock` lets the app's notification service write a delivery's time on the device's clock (`deviceClockFields`). */
  payload(title: string, body: string, parcelId: string | null, clock: Record<string, string> = {}): JsonObject {
    const aps: JsonObject = {
      alert: { title, body },
      sound: 'default',
      badge: 1,
    };
    const payload: JsonObject = { aps };
    if (parcelId) {
      aps['thread-id'] = parcelId;
      payload.parcel_id = parcelId;
    }
    if (Object.keys(clock).length) {
      aps['mutable-content'] = 1;
      Object.assign(payload, clock);
    }
    return payload;
  }

  locale(row: JsonObject): Locale {
    return notificationLocale(stringField(row, 'locale'));
  }
}

/** The iPhone app's notifications, through APNs with a provider token. */
export class NativePushNotificationService extends AppPushNotificationService {
  static readonly EXPIRED_REASONS = new Set([
    'BadDeviceToken',
    'DeviceTokenNotForTopic',
    'Unregistered',
  ]);

  readonly transport = 'apns';
  #privateKey: KeyObject;
  #cachedToken: { token: string; issuedAt: number } | null = null;

  constructor(
    readonly client: SupabaseServiceClient,
    readonly teamId: string,
    readonly keyId: string,
    privateKey: string,
    readonly bundleId: string,
    readonly now: () => number = () => Date.now() / 1_000,
  ) {
    super();
    try {
      const key = createPrivateKey(privateKey.replaceAll('\\n', '\n').trim());
      if (
        key.asymmetricKeyType !== 'ec'
        || key.asymmetricKeyDetails?.namedCurve !== 'prime256v1'
      ) throw new TypeError('APNS_PRIVATE_KEY must be a P-256 private key');
      this.#privateKey = key;
    } catch (error) {
      throw new TypeError('APNS_PRIVATE_KEY must be a P-256 private key', { cause: error });
    }
  }

  async send(row: JsonObject, payload?: JsonObject, collapseId?: string): Promise<void> {
    const environment = stringField(row, 'environment') || 'production';
    const host = environment === 'development'
      ? 'api.sandbox.push.apple.com'
      : 'api.push.apple.com';
    const headers: Record<string, string> = {
      authorization: `bearer ${await this.providerToken()}`,
      'apns-topic': this.bundleId,
      'apns-push-type': 'alert',
      'apns-priority': '10',
      'apns-expiration': String(Math.floor(this.now()) + keptSeconds(row, this.now() * 1_000)),
      'content-type': 'application/json',
    };
    const collapse = collapseKey(row, collapseId);
    if (collapse) headers['apns-collapse-id'] = collapse;
    const response = await postApns(
      host,
      `/3/device/${stringField(row, 'token')}`,
      headers,
      payload ?? this.eventPayload(row),
      15_000,
    );
    if (response.status !== 200) throw new APNsError(response.status, response.reason);
  }

  async providerToken(): Promise<string> {
    const issuedAt = Math.floor(this.now());
    if (this.#cachedToken && issuedAt - this.#cachedToken.issuedAt < 50 * 60) {
      return this.#cachedToken.token;
    }
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES256', kid: this.keyId })
      .setIssuer(this.teamId)
      .setIssuedAt(issuedAt)
      .sign(this.#privateKey);
    this.#cachedToken = { token, issuedAt };
    return token;
  }

  isExpired(error: unknown): boolean {
    return error instanceof APNsError
      && (error.statusCode === 410 || NativePushNotificationService.EXPIRED_REASONS.has(error.reason));
  }
}

/**
 * The Android app's notifications, through Firebase Cloud Messaging. Each is a data message
 * the app writes itself (`fcmData`), sent at high priority and kept a day. Parcel and link alerts
 * queue independently while the device is offline.
 */
export class FcmPushNotificationService extends AppPushNotificationService {
  readonly transport = 'fcm';
  readonly fcm: FcmClient;

  constructor(
    readonly client: SupabaseServiceClient,
    projectId: string,
    clientEmail: string,
    privateKey: string,
    readonly now: () => number = () => Date.now() / 1_000,
    fetcher: typeof fetch = fetch,
  ) {
    super();
    this.fcm = new FcmClient(projectId, clientEmail, privateKey, now, fetcher);
  }

  async send(row: JsonObject, payload?: JsonObject, collapseId?: string): Promise<void> {
    const data = fcmData(payload ?? this.eventPayload(row));
    const key = data.parcel_id || data.link_id ? '' : collapseKey(row, collapseId);
    await this.fcm.send(stringField(row, 'token'), data, key, keptSeconds(row, this.now() * 1_000));
  }

  isExpired(error: unknown): boolean {
    return fcmTokenGone(error);
  }
}

/**
 * What an app's notice may weigh as UTF-8 JSON: a Web Push message is at most 4096 bytes once encrypted, and
 * aes128gcm adds 103 to a single record. The inbox keeps the same bound.
 */
const APP_DATA_BYTES = 3_993;
/** The fields that let a device write a delivery's time itself: without them, it shows `body` as it is. */
const CLOCK_DATA_KEYS = ['scan_at', 'body_same_day', 'body_other_day', 'date_locale', 'body_12_hour'];

/**
 * A notice's data within `APP_DATA_BYTES`: past it, the device's own clock fields go first, then the body and
 * the title are shortened as `notificationText` shortens them.
 */
export function boundedAppData(data: Record<string, string>, limit = APP_DATA_BYTES): Record<string, string> {
  const bounded = { ...data };
  const size = () => Buffer.byteLength(JSON.stringify(bounded));
  if (size() <= limit) return bounded;
  for (const key of CLOCK_DATA_KEYS) delete bounded[key];
  for (const key of ['body', 'title']) {
    while (size() > limit && [...(bounded[key] ?? '')].length > 1) {
      const length = [...bounded[key]!].length;
      bounded[key] = notificationText(bounded[key], Math.max(1, length - Math.max(1, Math.ceil((size() - limit) * 1.1))));
    }
  }
  if (size() > limit) throw new RangeError('The notice does not fit an app\'s push message');
  return bounded;
}

/** The Web Push Topic for a collapse key: at most 32 URL-safe base64 characters, so a hash of it. */
export function webPushTopic(collapse: string): string | undefined {
  return collapse ? createHash('sha256').update(collapse).digest('base64url').slice(0, 32) : undefined;
}

export class UnifiedPushError extends Error {
  readonly reason: string;

  constructor(readonly statusCode: number) {
    super(`The UnifiedPush endpoint returned HTTP ${statusCode}`);
    this.name = 'UnifiedPushError';
    this.reason = statusCode === 413 ? 'payload_too_large' : '';
  }
}

/**
 * Whether a UnifiedPush host's answer is its own matter, not this server's: its outage or ntfy's 507 while the phone's
 * app is not connected (5xx), or its refusal to take anybody's message for the phone (401 and 403, as an ntfy of the
 * reader's own that lets nobody write without an account). A wrong signature of this server's would be refused the same
 * way, but the browsers' push services refuse it too, and those count. Peek's relay answers 403 to a wrong
 * signature, and a server of one's own may have no browser to show it: there it counts.
 */
function distributorsOwn(statusCode: number, endpoint: string): boolean {
  return statusCode >= 500 || ((statusCode === 401 || statusCode === 403) && !endpoint.includes('/api/public/relay/'));
}

/**
 * The Android app's notifications without Google's services, through UnifiedPush: the same data as FCM's
 * (`fcmData`), as JSON in a Web Push message (aes128gcm, signed with the server's VAPID key) to the endpoint of
 * the distributor the phone chose. It is sent at high urgency, kept a day, and replaced by a later one with the
 * same Topic, a hash of the native collapse key. The endpoint names any host: each send resolves it
 * and connects only to public addresses (`postToPublicEndpoint`), and follows no redirect.
 */
export class UnifiedPushNotificationService extends AppPushNotificationService {
  readonly transport = 'unifiedpush';

  constructor(
    readonly client: SupabaseServiceClient,
    readonly publicKey: string,
    readonly privateKey: string,
    readonly subject: string,
    readonly now: () => number = () => Date.now() / 1_000,
    readonly lookup?: AddressLookup,
  ) {
    super();
  }

  async send(row: JsonObject, payload?: JsonObject, collapseId?: string): Promise<void> {
    const topic = webPushTopic(collapseKey(row, collapseId));
    const request = webpush.generateRequestDetails(
      { endpoint: stringField(row, 'endpoint'), keys: { p256dh: stringField(row, 'p256dh'), auth: stringField(row, 'auth') } },
      JSON.stringify(boundedAppData(fcmData(payload ?? this.eventPayload(row)))),
      {
        TTL: keptSeconds(row, this.now() * 1_000),
        urgency: 'high',
        ...topic ? { topic } : {},
        vapidDetails: { subject: this.subject, publicKey: this.publicKey, privateKey: this.privateKey },
      },
    );
    if (request.body.byteLength > 4_096) throw new UnifiedPushError(413);
    const status = await postToPublicEndpoint(request.endpoint, {
      headers: request.headers as Record<string, string | number>,
      body: request.body,
      timeoutMs: 15_000,
      lookup: this.lookup,
    });
    if (status < 200 || status >= 300) throw new UnifiedPushError(status);
  }

  isExpired(error: unknown): boolean {
    return error instanceof UnifiedPushError && GONE_SUBSCRIPTION.has(error.statusCode);
  }
}

/**
 * The Android app's notifications when it has no push service at all: each is stored as FCM's data for the
 * app to fetch (`/api/public/push/inbox`), replacing the one waiting for the same thing, and kept a day or until its
 * news is over. A device's notices go with its sign-out. Nothing tells the server a phone is gone, so none expires.
 */
export class InboxPushNotificationService extends AppPushNotificationService {
  readonly transport = 'inbox';

  constructor(
    readonly client: SupabaseServiceClient,
    readonly now: () => number = () => Date.now() / 1_000,
  ) {
    super();
  }

  async send(row: JsonObject, payload?: JsonObject, collapseId?: string): Promise<void> {
    await this.client.putPushInbox(
      stringField(row, 'token'),
      collapseKey(row, collapseId),
      boundedAppData(fcmData(payload ?? this.eventPayload(row))),
      stringField(row, 'device_id') || null,
      keptSeconds(row, this.now() * 1_000),
    );
  }

  /** The device just registered names itself by its id. */
  async sendTest(device: JsonObject): Promise<void> {
    await super.sendTest({ ...device, device_id: device.id });
  }

  isExpired(): boolean {
    return false;
  }
}

/** Logs what the push service said about a send that failed, without its endpoint or token. */
function logDeliveryFailure(channel: 'web' | 'native', error: unknown, transport?: NativeTransport): void {
  const status = typeof error === 'object' && error !== null && 'statusCode' in error ? Number(error.statusCode) : null;
  logOperationalEvent('push_delivery_failed', {
    channel,
    ...transport ? { transport } : {},
    status,
    reason: error instanceof APNsError || error instanceof FCMError || error instanceof FCMAuthError || error instanceof UnifiedPushError
      ? error.reason || null : error instanceof NonPublicAddressError ? 'non_public_address' : null,
    error_type: errorType(error),
  }, 'warning');
}

/** A send error's own code (`ECONNRESET`, `UND_ERR_CONNECT_TIMEOUT`), else its cause's. */
function errorCode(error: unknown): string | null {
  for (const candidate of [error, error instanceof Error ? error.cause : undefined]) {
    const code = typeof candidate === 'object' && candidate !== null && 'code' in candidate ? candidate.code : undefined;
    if (typeof code === 'string' && /^[A-Z][A-Z0-9_]{1,40}$/.test(code)) return code;
  }
  return null;
}

/**
 * One failed link alert's send, for the pass's log line: its transport, the status and reason the push service
 * answered, the error's code and type, and its message. Our own push errors name no endpoint or token, but a network
 * or library error may name the visitor's push endpoint, so addresses, host names, tokens (a link's id among them)
 * and long numbers are taken out of the message.
 */
export function linkAlertFailure(error: unknown, transport: 'web' | NativeTransport): string {
  const status = typeof error === 'object' && error !== null && 'statusCode' in error ? Number(error.statusCode) : 0;
  const reason = error instanceof APNsError || error instanceof FCMError || error instanceof FCMAuthError
    || error instanceof UnifiedPushError ? error.reason : error instanceof NonPublicAddressError ? 'non_public_address' : '';
  const message = errorMessage(error)
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/\S*/gi, '<url>')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '<ip>')
    .replace(/\b[0-9a-f]{1,4}(?::[0-9a-f]{0,4}){2,7}\b/gi, '<ip>')
    .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi, '<host>')
    .replace(/[A-Za-z0-9_-]{24,}/g, '<token>')
    .replace(/\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[a-z])(?=[A-Za-z0-9]*[A-Z])[A-Za-z0-9]{10,}\b/g, '<token>')
    .replace(/\d{9,}/g, '<num>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
  return [transport, Number.isFinite(status) && status > 0 ? String(status) : '', reason, errorCode(error) ?? '',
    `${errorType(error)}: ${message}`].filter(Boolean).join(' ');
}

/** Alike failures once each, with their number: `web 400 Error: Received unexpected response code x2 | …`. */
function countedFailures(failures: readonly string[]): string {
  const counts = new Map<string, number>();
  for (const failure of failures) counts.set(failure, (counts.get(failure) ?? 0) + 1);
  return [...counts].map(([failure, count]) => (count > 1 ? `${failure} x${count}` : failure)).join(' | ');
}

/** Carries what was delivered when a channel, or a part of one, failed. */
export class PushDispatchError extends AggregateError {
  constructor(errors: unknown[], readonly summary: PushSummary) {
    super(errors, `${errors.length} push channel(s) failed`);
    this.name = 'PushDispatchError';
  }
}

export class CompositePushNotificationService {
  constructor(
    readonly web: WebPushNotificationService | null,
    readonly native: NativePushNotificationService | null,
    readonly linkAlerts: ParcelLinkAlertService | null = null,
    readonly fcm: FcmPushNotificationService | null = null,
    /** Taken for each dispatch, so that two servers never send the same scans. */
    readonly lease: WorkerLease | null = null,
    readonly unifiedpush: UnifiedPushNotificationService | null = null,
    readonly inbox: InboxPushNotificationService | null = null,
  ) {}

  /**
   * Sends what every channel has waiting. While another server dispatches, as the old one of a
   * deploy may, this one sends nothing and the scans wait for its next dispatch.
   */
  async dispatch(signal?: AbortSignal): Promise<PushSummary> {
    signal?.throwIfAborted();
    if (!this.lease) return await this.dispatchChannels(signal);
    const summary = await this.lease.run((held) => this.dispatchChannels(held), signal);
    if (summary) return summary;
    logOperationalEvent('push_dispatch_skipped', { reason: 'lease_held' });
    return { ...emptySummary(), sentByChannel: {} };
  }

  /** Gives the dispatch lease up once the dispatch in progress, if any, has ended. */
  async releaseLease(): Promise<void> {
    await this.lease?.stop();
  }

  private async dispatchChannels(signal?: AbortSignal): Promise<PushSummary> {
    const combined: PushSummary & { sentByChannel: Partial<Record<PushChannel, number>> } = { ...emptySummary(), sentByChannel: {} };
    const errors: unknown[] = [];
    // Accounts first: a parcel link's alerts come on top of its owner's notifications. The iPhone's
    // and Android's sends all count as native.
    const channels = [
      ['web', this.web], ['native', this.native], ['native', this.fcm], ['native', this.inbox], ['native', this.unifiedpush],
      ['link_alert', this.linkAlerts],
    ] as const;
    const unifiedPushTime = new UnifiedPushTime();
    const add = (channel: PushChannel, summary: PushSummary) => {
      combined.attempted += summary.attempted;
      combined.sent += summary.sent;
      combined.failed += summary.failed;
      if (summary.distributorFailed) combined.distributorFailed = (combined.distributorFailed ?? 0) + summary.distributorFailed;
      combined.expired += summary.expired;
      combined.sentByChannel[channel] = (combined.sentByChannel[channel] ?? 0) + summary.sent;
    };
    for (const [channel, service] of channels) {
      if (!service) continue;
      try {
        add(channel, await service.dispatch(signal, unifiedPushTime));
      } catch (error) {
        signal?.throwIfAborted();
        // One channel's outage or schema drift must not hold back the others. What a channel sent before it
        // failed still counts.
        if (error instanceof PushDispatchError) add(channel, error.summary);
        errors.push(error);
      }
    }
    // The app bug notices nothing else sent (appBugNotices.ts): every 30 seconds at most, never failing the dispatch.
    if (this.native) await sweepAppNotices(this.native.client, this.native.appSend);
    if (errors.length > 0) throw new PushDispatchError(errors, combined);
    return combined;
  }
}

interface PushRuntime {
  signature: string;
  client: SupabaseServiceClient;
  service: CompositePushNotificationService;
}

const globalPush = globalThis as typeof globalThis & {
  __deliveryPushRuntime?: PushRuntime;
};

export function pushServices(client: SupabaseServiceClient): CompositePushNotificationService {
  const { web: webValues, apns: nativeValues, fcm: fcmValues } = pushSettings();
  const signature = JSON.stringify([webValues, nativeValues, fcmValues]);
  if (
    globalPush.__deliveryPushRuntime?.signature !== signature
    || globalPush.__deliveryPushRuntime.client !== client
  ) {
    let web: WebPushNotificationService | null = null;
    if (webValues.publicKey && webValues.privateKey) {
      checkVapidKeys(webValues);
      web = new WebPushNotificationService(
        client,
        webValues.publicKey,
        webValues.privateKey,
        webValues.subject,
      );
    }
    const native = Object.values(nativeValues).every(Boolean)
      ? new NativePushNotificationService(
          client,
          nativeValues.teamId,
          nativeValues.keyId,
          nativeValues.privateKey,
          nativeValues.bundleId,
        )
      : null;
    const fcm = Object.values(fcmValues).every(Boolean)
      ? new FcmPushNotificationService(client, fcmValues.projectId, fcmValues.clientEmail, fcmValues.privateKey)
      : null;
    // UnifiedPush signs with the browsers' VAPID key; the inbox needs nothing but the database.
    const unifiedpush = web
      ? new UnifiedPushNotificationService(client, webValues.publicKey, webValues.privateKey, webValues.subject)
      : null;
    const inbox = new InboxPushNotificationService(client);
    globalPush.__deliveryPushRuntime = {
      signature,
      client,
      service: new CompositePushNotificationService(
        web,
        native,
        new ParcelLinkAlertService(web, native, fcm, unifiedpush, inbox),
        fcm,
        new WorkerLease(client, 'push_dispatch'),
        unifiedpush,
        inbox,
      ),
    };
  }
  return globalPush.__deliveryPushRuntime.service;
}
