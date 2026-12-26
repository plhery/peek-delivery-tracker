# Shared translations

`en`, `de`, `fr`, `it`, `es`, `pt`, `pt-br`, `pl`, `ru`, `zh` and `uk` JSON files are the source of
all web and iOS copy.

- Add or change a key in **all eleven** files, keeping `{{variable}}` placeholders.
- The web imports them directly with typed keys. For iOS, run `npm run ios:resources`,
  which regenerates `Localization.json`. Don't edit the generated file or put strings in
  Swift views.
- `node scripts/generate-ios-resources.mjs --check` verifies key parity, placeholders,
  native references and generated output.
- The iOS app also runs on iPad and Mac. Copy it shows that names the iPhone needs a `<key>.ipad`
  variant, which an iPad reads instead, and a `<key>.mac` one for a Mac; `ios:resources` refuses
  a key without them, unless only an iPhone or an iPad shows it.
- The Android app reads a `<key>.android` variant instead, which names "this device" and
  Android's settings on every phone, foldable and tablet. The Android tests refuse a key the
  app shows that names the iPhone, an Apple app or the iPhone's Home Screen without one. A thing of the
  system's own is called as each system calls it: a passkey is *chave-passe*, *chave-senha*, ключ входа and
  ключ допуску on Apple's, and *chave de acesso*, ключ доступа and ключ доступу on Android.

**Tone.** Informal and concise. Spanish and `pt` are the European variants; Portuguese
pages and emails declare `pt-PT`. Passport collectibles are postage stamps (sellos, selos, znaczki,
марки, 邮票).

**Shops** are the ones the reader buys from ("the shops you buy from", *die Shops, in denen du einkaufst*):
"your shops" reads as a merchant's own. **The third alert setting** stands beside "Notifications" on one row,
so its name is no longer than "Important steps" is in the same language, give or take a letter.

- **German** says *du*, lowercase, and *ihr* only to two friends together; the spelling is Germany's (ß).
  A *Paket* has a *Sendungsnummer* and is collected at an *Abholstelle* (not *Abholort*) or from a
  *Paketstation*; a scan is a *Scan*, a carrier a *Paketdienst*, the local one an *örtlicher Zustelldienst*
  (a *Zusteller* is the person), a delivery round a *Zustelltour*. A parcel on its way back is a
  *Rücksendung*; *Retoure* and *Rückgabe* are goods given back to a shop. Peek sends *Mitteilungen*;
  *Benachrichtigung* is Android's setting and the card a driver leaves. A step written ahead is *im
  Voraus eingetragen*, and the reader *meldet sich an* to a *Konto*.
- **French** says *tu*, and writes *Vos commandes* only as the name of a shop's own menu. The parcel is a
  *colis* with a *numéro de suivi*, collected at a *point de retrait* or from a *consigne*; a scan is a
  *scan*, a carrier a *transporteur*, a delivery round a *tournée*, a carrier's steps written ahead its
  *planning*. Peek sends *notifications* and has *Réglages*, as Apple does; *Paramètres* is Android's,
  Gmail's and Outlook's. A shop is a *boutique*, and a button or a link is an infinitive.
- **Spanish** says *tú*, and *vosotros* only to two friends together. A *paquete* has a *número de
  seguimiento* and is collected at a *punto de recogida* or from a *taquilla* (not *locker*); *envío* is
  the sending. A scan is an *escaneo*, a carrier a *transportista* (*el*), its depot a *centro de reparto*
  (not *depósito*), and a parcel *sale a reparto*. Peek *avisa* and sends *notificaciones*. What has just
  happened takes the perfect (*Peek ha añadido*, not *añadió*), and *comprobar* its object (*Peek lo
  comprueba*). Settings are *Ajustes*; *Configuración* is Outlook's.
- **Italian** says *tu*. A *pacco* has a *numero di tracciamento* and is collected at a *punto di ritiro* or
  from a *locker*; *spedizione* is the sending. A scan is a *scansione*, a carrier a *corriere*, always the
  company (the person is the *autista*), a delivery round a *giro di consegna*, a carrier's steps written
  ahead its *tabella di marcia*. A parcel sent back is *restituito*; *reso* is what goes back to a shop.
  Peek *avvisa*, sends *notifiche* and does a *controllo* (*verifica* only proves something). The reader
  *accede* to an *account*.
- **European Portuguese** (`pt`) says *tu*. The tracked parcel is always *encomenda* (feminine, so its
  adjectives and pronouns agree); *envio* only means sending, as in *e-mail de envio*, and an order is a
  *pedido*. It has a *número de seguimento*, is *pronta para levantamento* at a *ponto de levantamento* or in a
  *cacifo*, and *levantada* by the reader, while a carrier *recolhe* it from the sender. A scan is a *registo*,
  the company a *transportadora* (the *estafeta* is the person), a parcel on its round *em distribuição*, a
  carrier's steps written ahead its *calendário previsto*. Shops are *as lojas onde compras*, as *as tuas lojas*
  are ones you run. Peek sends *notificações*.
- **Brazilian Portuguese** (`pt-br`) says *você*. The parcel is an *encomenda* with a *código
  de rastreamento* (not *número*), ready for *retirada* at a *ponto de retirada* or in a *locker*; a scan is
  a *movimentação*, a carrier a *transportadora*, written with no article before its name (*de {{carrier}}*),
  and its steps written ahead a *cronograma*, *registrado com antecedência*. A parcel *se move* or *se
  movimenta*, never *se mexe*, and *saiu para entrega* on a *rota*. The reader *entra* and *exclui*.
  The postcode stays *código postal*, as the field takes any country's. *Ajustes* is Apple's
  Settings app, *Configurações* Peek's and Android's.
- **Polish** says *ty*, lowercase, with no past tense that would give the reader a gender (never *dodałeś*).
  The parcel is a *przesyłka* (feminine, so statuses and pronouns agree), or a *paczka* on the front door and in
  shop texts, with a *numer śledzenia*, collected at a *punkt odbioru* or from an *automat paczkowy* (not
  *skrytka*); a scan is a *skan*, a delivery round a *trasa*, a carrier's steps written ahead its *harmonogram*,
  *wpisany z góry*. The company is the *przewoźnik* (the *kurier* is the person), and that word before a name
  keeps the name undeclined: *przewoźnika {{carrier}}*, *ze sklepu {{shop}}*. Peek *wysyła powiadomienia na* a
  phone: only a person is *powiadamiany*. The shops a reader buys from are *sklepy*, as *twoje sklepy* are shops
  one runs.
- **Russian** says *вы*, lowercase mid-sentence; its past tense is plural and marks no gender. A
  посылка has a трек-номер and is picked up at a пункт выдачи or a постамат (not ячейка); a scan is an
  отметка, a carrier a служба доставки (the курьер is the person), its depot a местный склад, a carrier's
  steps written ahead its плановый график, записано заранее, and Pip is Пип. Peek проверяет an order and
  читает only a page or a letter. The shops a reader buys from are магазины, as ваши магазины are shops one
  runs. An estimate is вероятно, its likeliest hour вероятнее всего.
- **Chinese** is Simplified, says 你 and uses full-width punctuation, with a space between
  Chinese and Latin words or digits but none beside a placeholder that becomes Chinese. A 包裹
  has a 运单号 and waits at a 取件点 or in a 快递柜; a carrier is a 快递公司 (not 承运商), its depot a
  派送网点, a scan a 扫描, the whole journey 物流 (派送 is its last leg), and a parcel on its way back is
  退回. The statuses read as Chinese trackers write them (已揽收, 运输中, 派送中, 已签收, 待取件).
  The shops a reader buys from are 商店 or 常用的商店: 你的商店 is a shop one runs. One 轻点 on a
  phone, 点击 on a computer, and 登录 to an 账号.
- **Ukrainian** says *ви*, lowercase mid-sentence, with no Russianisms. A посилка (feminine) has a
  трек-номер and is picked up at a пункт видачі, a поштомат (a комірка is one of its compartments) or a
  відділення; a scan is a відмітка, an app a застосунок, a map a мапа, and Pip is Піп. A carrier is a служба
  доставки (the кур’єр is the person), its steps written ahead a плановий графік, записано наперед. Peek
  запитує a carrier: перевіряти one is to vet it, and перевіряти новини to fact-check them. Shops are магазини,
  де ви купуєте, as свої магазини are ones you run. Apple's Settings app is Параметри, Peek's and Android's
  Налаштування. Quotes are «ялинки» and the apostrophe is ’ (п’ятниця).

**Parcel card.** Keep the sentences in the card short: under a parcel's status line, one short
sentence. Cut a sentence that tells the reader nothing new and nothing they can act on ("Tracking
starts when they do" doesn't bring much info). A note doesn't add that Peek keeps asking the
carrier: the page says when it last checked.

**French elision.** Copy writes *de {{carrier}}* and *que {{name}}*: the web and both apps write
*d’* and *qu’* when the value starts with a vowel (*En attente d’Amazon*), never before an *h*.

**Other little words.** Copy writes the usual form and the web and both apps suit it to the value:
Italian *a {{carrier}}* (*ad Amazon*) and *alle {{time}}* (*all’1:10*), Spanish *a las {{time}}* (*a la 1:10*),
Portuguese *às {{time}}* (*à 1:10*), Ukrainian *о {{time}}* (*об 11:05*). A calendar day takes its article after the
French *depuis {{date}}* and *pour {{date}}* (*depuis le lun 21 déc*, *depuis hier*), the Spanish *para {{date}}*
(*para el lun 21 dic*) and the European Portuguese words of a day (*Chega na seg 4 jan*, *no sáb 2 jan*).

European Portuguese also says a carrier's or a shop's name with its article. Copy writes the bare word, *de {{carrier}}*,
*a {{carrier}}*, *em {{shop}}*, *por {{shop}}* or *com {{carrier}}*, and the reader sees *da DHL*, *aos CTT*, *no
AliExpress*, *pela Amazon*, *com a GLS*. The names and their articles are a table in
[`messages.ts`](../../src/lib/messages.ts), `LittleWords.swift` and `LittleWords.kt`; a name whose gender isn't sure stays
out of it and keeps the bare word (*de iMile*). A name that starts a sentence or stands alone has none.

All these rules are in those three files, and [`little-word-cases.json`](../little-word-cases.json) holds the cases the
three platforms' tests replay: a new rule or name goes in all four.

**Counts.** A key's `.one`, `.few` and `.many` forms are picked from `count` by the language's
CLDR rule in Polish, Russian and Ukrainian, and `.one` for 1 in the other languages. Russian and
Ukrainian read 21 and 101 with `.one` too, so their `.one` writes `{{count}}` wherever its other
forms do.

## Tracking messages

[`../tracking-messages.json`](../tracking-messages.json) maps the exact descriptions our
adapters and app generate to message keys and values. Web and iOS share it, and unknown
carrier text stays as written. Add new synthesized descriptions here rather than
classifying carrier wording in the UI. See [LOCALIZATION.md](../../docs/LOCALIZATION.md).

## Carrier errors

Typed carrier failures are stored as `carrier:<kind>` in `sync_error`, and the map picks
localized guidance for each. A number the carrier finds several parcels under is stored as
`carrier:several_parcels`, so the owner is asked to add each parcel's own number. A number
the parcel's own carrier does not issue is stored as `carrier:refused_number`, so the owner
is asked to check the number or the carrier; a refused postcode stays `carrier:invalid_input`. A
placeholder number, such as 123456789, is `carrier:placeholder_number`: the owner is asked to
check the number and add the parcel again. A parcel with scans whose every source answered
without a new one is `carrier:no_new_scans`: the scans found are kept. Unknown
codes get generic copy. Full diagnostics stay in the server audit. Only offer "edit input"
when the carrier actually has editable inputs.
