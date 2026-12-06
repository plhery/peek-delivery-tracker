---
title: Suivi DPD China (DPD Chine) : numéros 8415 et statuts
description: Suis avec son numéro à 14 chiffres un colis DPD China (Lenton Group) venu de Chine : sens des statuts, qui livre en France, Predict, douane et TVA, et contact.
slug: suivi-dpd-chine
published: 2026-12-06
updated: 2026-12-06
---

**DPD China** est la marque DPD by Geopost en Chine continentale, à Hong Kong, à Taïwan et à Singapour, représentée par **Lenton Group**. Elle achemine des colis de la Chine vers l'Europe (`ezEurope`, France et Belgique comprises), l'Afrique du Sud, l'Australie et la Nouvelle-Zélande, le Kazakhstan et le Canada, et des envois de l'étranger vers la Chine (`ezChina`). Pour suivre ton colis, colle son numéro à 14 chiffres, ou un lien `tracking.dpd.cn`, dans le champ ci-dessus, ou cherche-le sur [le traceur de DPD China](https://tracking.dpd.cn/). Peek affiche dans une seule liste les scans en Chine et ceux du réseau DPD qui livre.

## Numéro de suivi DPD China : à quoi il ressemble

Les numéros de colis DPD ont 14 chiffres ; chez DPD China, les quatre premiers sont `8415`, le préfixe de son dépôt. Avec des chiffres inventés :

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `84154829173605` | `8415` et dix chiffres : le format de DPD China. D'autres réseaux DPD et d'autres transporteurs utilisent aussi 14 chiffres, donc Peek ne l'attribue pas à DPD China d'après sa seule forme : quand tu l'ajoutes, il demande à DPD China s'il le connaît. |
| `https://tracking.dpd.cn/?trackNo=84154829173605` | Un lien du traceur de DPD China : Peek choisit DPD China aussitôt. |
| `8415482917360` | Seulement 13 chiffres : il en manque un. Vérifie le numéro dans l'e-mail d'expédition. |
| Un autre numéro à 14 chiffres | Sans `8415` devant, Peek ne le rapproche pas de DPD China ; si le vendeur te dit qu'il est parti avec DPD China, choisis-le à la main (plus bas). |

Espaces, tirets et minuscules n'ont pas d'importance dans Peek.

**Où le trouver.** Le vendeur ou son logisticien en Chine crée l'envoi chez DPD China et te donne le numéro dans l'e-mail d'expédition ou sur la page de la commande. Si tu n'as que le numéro de commande, consulte [trouver son numéro de suivi](guide:find-tracking-number), [les formats de numéros de suivi](guide:tracking-number-formats) et [suivre un colis venu de Chine](guide:tracking-from-china).

## Statuts de suivi DPD China expliqués

Le traceur de DPD China (Hub-ez) donne des lignes en anglais, de la plus récente à la plus ancienne : celles de Chine et celles du réseau DPD qui livre à l'arrivée. Peek lit chaque ligne ainsi :

| DPD China affiche | Ce que ça veut dire pour toi | Peek affiche |
| --- | --- | --- |
| `Order Created` | Le vendeur a transmis les données de l'envoi ; DPD China n'a pas encore le colis. | « Étiquette créée » |
| `Order Printed` | L'étiquette est imprimée ; le colis n'a pas encore été remis à DPD China. | « Étiquette créée » |
| `Depot scan in Shenzhen` | Premier scan physique, au dépôt de DPD China à Shenzhen. | « Pris en charge » |
| `Add Hawb to Mawb …` | Le colis est regroupé sous la lettre de transport aérien du vol international. | « En transit » |
| `Processed for export` | Formalités d'export en Chine avant le départ. Ce n'est pas la douane française. | « En transit » |
| `Shipment check weight via supplier` | Contrôle du poids. | « En transit » |
| `Hub inbound`, `Hub sorted`, `Hub out-scanned` | Entrée, tri et sortie d'un centre de transit. | « En transit » |
| `In transit`, `Arrival TS Hub`, `Despatched from Sorting Facility` | Transit international et centres de tri du réseau DPD. | « En transit » |
| `Arrived at destination depot` | Arrivé au dépôt qui dessert ton adresse. | « En transit » |
| `Out for Delivery Scan` | En cours de livraison. | « En livraison » |
| `Information that the parcel is delivered successfully.` | Livré. | « Livré » |

**Les avis qui ne font pas avancer le colis.** `Signature available`, `The signature or the runsheet completed has been received. POD available`, `Email notification has been sent successfully!`, `Notification has been sent successfully!`, `Redirection Requested to safe place` et `Redirection requested to PUDO` (redirection vers un point relais) apparaissent dans l'historique, mais ne changent pas l'étape du colis.

Quand aucune ligne n'a d'étape, Peek prend le statut résumé du traceur : `Info Received` donne « Étiquette créée », `InTransit` « En transit », `Delivered` « Livré », `Return` « Retourné à l’expéditeur » et `Exception` « Problème signalé ».

**Heures.** Chaque scan porte l'heure locale du lieu où il a été fait, sans fuseau : heure de Chine pour les scans de départ, heure locale pour ceux du réseau DPD à l'arrivée. Peek les affiche telles quelles.

## Lignes, livraison en France et douane

D'après les pages de DPD China :

- **De la Chine vers l'Europe (`ezEurope`) :** 25 pays européens, dont la **France**, la **Belgique**, le Luxembourg, l'Allemagne et l'Espagne, avec trois portes d'entrée principales en Europe : les aéroports de **Londres (LHR)**, **Paris (CDG)** et **Amsterdam (AMS)**. La livraison passe par le réseau Geopost, à domicile, en point relais, en entreprise ou vers les entrepôts Amazon (FBA). Les services proposés aujourd'hui vers l'UE sont DPD Classic Home, DPD Classic Business et DPD Shop.
- **Limites :** 31,5 kg par colis, 175 cm de long et 300 cm de pourtour ; le poids volumétrique se calcule longueur × largeur × hauteur / 6000. L'adresse e-mail du destinataire est obligatoire pour la douane.
- **Predict :** pour les particuliers, DPD envoie un avis Predict ; après l'avoir reçu, tu peux modifier l'adresse de livraison.

**Qui livre en France.** DPD China livre en Europe par le réseau Geopost, dont les marques sont DPD, [Chronopost](carrier:chronopost), SEUR, BRT, Speedy et Jadlog. En France, la liste des partenaires DPD donne [DPD France](carrier:dpd-fr) et Chronopost France. Le traceur de DPD China ne nomme pas l'entreprise qui livre et ne donne pas d'autre numéro, mais il continue d'afficher les scans du réseau qui livre (`Arrived at destination depot`, `Out for Delivery Scan`). Selon DPD France, certains colis venus de l'étranger et expédiés par une filiale DPD sont pris en charge par Chronopost à leur arrivée en France, et DPD France ne connaît alors pas leur numéro : essaie le [suivi Chronopost](https://www.chronopost.fr/fr/suivi-colis). Toujours selon DPD France, un numéro qui reste « inconnu » chez les deux est erroné ou n'est pas dans le réseau Geopost : contacte alors l'expéditeur.

**Avec DPD France.** D'après DPD France :

- Predict te donne un créneau de livraison précis et des notifications en temps réel, et te permet de reprogrammer la livraison, par exemple pour retirer le colis en point Pickup ou changer de date. L'application myDPD permet de gérer la livraison depuis ton téléphone.
- Si tu es absent ou si la date proposée ne te va pas, tu peux replanifier la livraison avec le lien reçu par e-mail ou SMS, jusqu'à 23 h le jour où tu le reçois. En cas d'absence, le livreur laisse un avis de passage dans ta boîte aux lettres, et tu peux choisir une nouvelle date ou un autre mode de livraison sur l'espace destinataires en ligne. Avec Predict, il peut aussi déposer le colis dans un Relais Pickup proche, si sa taille et ton adresse le permettent.
- Un colis en Relais Pickup y reste 9 jours calendaires à partir de son dépôt ; si tu ne le retires pas dans ce délai, il repart chez l'expéditeur.

**En Belgique et en Suisse.** En Belgique, le partenaire DPD est [DPD Belgium](carrier:dpd-be). La Suisse ne fait pas partie des 25 pays européens que DPD China dessert avec `ezEurope`.

**Douane et TVA en France.** Selon la douane française, un colis venu d'un pays hors de l'UE et reçu en **France métropolitaine** est soumis à la **TVA** dès le premier euro, et aux éventuels **droits de douane** au-delà de 150 €. Jusqu'à 150 €, un **droit de douane forfaitaire** de 3 € par catégorie d'article s'applique depuis le 1er juillet 2026 ; depuis le 1er novembre 2026 s'y ajoutent des **frais de traitement** de 2 € par catégorie d'article, sans seuil de valeur. Ces deux montants sont dus par les plateformes de e-commerce, les vendeurs ou, le cas échéant, les transporteurs : la douane ne s'adresse pas aux particuliers pour les payer. À part :

- la TVA, que le transporteur te demande dans certains cas à la réception du colis ;
- les **honoraires de dédouanement** que le transporteur peut ajouter, souvent appelés « frais de douane », sans lien avec ce que perçoit la douane.

Si une somme reste due, refuser de la payer peut empêcher la remise du colis. Dans les **DOM**, la TVA s'applique quand la valeur totale de l'envoi dépasse 22 €, avec l'octroi de mer et l'octroi de mer régional dans les mêmes conditions ; elle n'est provisoirement pas applicable en Guyane et à Mayotte. En **Belgique**, comme dans toute l'UE, le droit de 3 € jusqu'à 150 € et les frais de 2 € s'appliquent aussi, selon la Commission européenne. Plus de détails dans [colis bloqué en douane](guide:customs).

## Colis DPD China bloqué, introuvable ou perdu

- **`No Found`.** Le traceur de DPD China n'a aucune donnée pour ce numéro. Vérifie les 14 chiffres ; s'ils sont bons, demande au vendeur de confirmer le numéro.
- **Bloqué sur `Order Created` ou `Order Printed`.** Seules les données de l'étiquette existent : DPD China n'a pas encore scanné le colis à son dépôt. Si `Depot scan in Shenzhen` n'arrive pas après quelques jours, demande au vendeur s'il l'a bien expédié.
- **Plus de nouvelles pendant le trajet.** Entre `Processed for export` et l'arrivée en Europe ou au dépôt de livraison, plusieurs jours sans scan sont courants. Selon DPD China, aucun avis n'est envoyé quand un colis prend du retard ; pour toute question, il renvoie à son service client. Consulte [pourquoi le suivi ne bouge plus](guide:tracking-not-updating).
- **Bloqué en douane en France.** La douane demande de ne pas s'adresser à elle mais au transporteur chargé de l'acheminement et des formalités, qui connaît la situation de l'envoi et t'indiquera les démarches. La douane ne te contactera jamais par SMS ou e-mail pour te faire payer des droits et taxes.
- **Livré mais pas reçu.** Regarde si le colis a été laissé dans un lieu sûr (`Redirection Requested to safe place`) ou en point relais (`Redirection requested to PUDO`). L'aide de DPD China, écrite pour l'expéditeur, demande de vérifier d'abord auprès du destinataire, puis de contacter son service client en cas de doute.
- **Perdu ou endommagé.** Pour un achat en ligne, réclame auprès du vendeur ou de la marketplace ; DPD France aussi, quand son Service Clients t'a signalé le colis comme perdu, t'invite à adresser ta réclamation à l'expéditeur. Selon L'Europe est à vous, le commerçant répond des dommages de l'expédition à la réception et doit livrer sous 30 jours, sauf autre délai convenu ; sinon, signale-le-lui et accorde-lui un délai supplémentaire raisonnable ; s'il ne livre toujours pas, tu peux mettre fin au contrat et être remboursé. Consulte [livré mais pas reçu](guide:delivered-not-received), [colis perdu](guide:lost-parcel), [colis endommagé](guide:damaged-parcel) et [retour à l'expéditeur](guide:returned-to-sender).

## Contacter DPD China

Sur les pages [contact en anglais](https://www.dpd.com/cn/en/contact/), [contact en chinois](https://www.dpd.com/cn/zh/contact/) et [aide](https://www.dpd.com/cn/en/support/) de DPD China, consultées le 6 décembre 2026 :

- **Téléphone (Shenzhen, Chine) :** `0755-2550 7972` (`+86 755 2550 7972` depuis la France). Horaires de bureau : du lundi au vendredi de 9 h à 18 h, heure de Chine.
- **Réclamations :** le formulaire de réclamation du site ou la ligne du service client `021-34096560` (`+86 21 3409 6560` depuis la France).
- **Formulaire :** sur [dpd.com/cn/en/contact/](https://www.dpd.com/cn/en/contact/), avec la catégorie « Parcel Tracking » et un champ pour le numéro.
- **Suivi :** [tracking.dpd.cn](https://tracking.dpd.cn/) ou la plateforme Hub-ez ([tracking.hub-ez.com](https://tracking.hub-ez.com)).

**Si c'est DPD France qui livre**, son Service Clients répond du lundi au vendredi de 8 h à 20 h et le samedi de 10 h à 18 h : par téléphone au 09 70 80 85 66 (service gratuit, non surtaxé, prix d'un appel), par son formulaire de contact ou en message privé sur WhatsApp, Messenger et X.

DPD China travaille pour le vendeur qui expédie : pour un achat en ligne, contacte d'abord le vendeur.

## Suivre un colis DPD China avec Peek

- **Un numéro `8415` à 14 chiffres :** colle-le (par exemple `84154829173605`, inventé) dans [Peek](/). Pendant qu'il interroge DPD China et d'autres réseaux à 14 chiffres, Peek affiche « Vérification des services de suivi… ». Si DPD China le connaît, la ligne affiche DPD China avec « a ce colis » ; sinon, elle indique « pas encore trouvé · Peek continue de vérifier ». Tu peux aussi appuyer sur « Changer » et choisir DPD China dans « Correspond à ce numéro ».
- **Un lien DPD China :** un lien `tracking.dpd.cn/?trackNo=…` choisit DPD China aussitôt.
- **Un autre numéro à 14 chiffres :** colle-le quand même : Peek suit plus de 5 500 transporteurs. Pour le suivre chez DPD China, appuie sur « Changer » en ajoutant le colis (ou « Changer de transporteur » sur un colis déjà ajouté) et choisis DPD China dans « Tous les transporteurs » ; taper `DPD (CN)` le trouve aussi.

Peek lit directement le traceur de DPD China et affiche l'étape (« Étiquette créée », « Pris en charge », « En transit », « En livraison », « Livré », « Problème signalé » ou « Retourné à l’expéditeur »), chaque ligne dans l'anglais de DPD China, les lieux avec une majuscule initiale (`SHENZHEN` devient Shenzhen) et le pays de destination. Il retire des lignes les adresses e-mail et les numéros de téléphone avec indicatif international. DPD China ne donne ni date de livraison prévue ni le nom de l'entreprise qui livre, donc Peek non plus. « Ouvrir le site DPD China » ouvre ton colis sur `tracking.dpd.cn`.

Si DPD China ne connaît pas encore un numéro `8415` et que tu l'ajoutes quand même, Peek affiche « Probablement DPD China » et « En attente du premier scan de DPD China », avec la note « Ressemble à un numéro DPD China, pas encore connu : les expéditeurs le créent souvent avant la remise. », et continue de demander. Après une semaine, la note devient « DPD China ne connaît toujours pas ce numéro après une semaine. Vérifie-le auprès de l’expéditeur, ou choisis un autre transporteur. » et le bouton « Choisir un autre transporteur » apparaît. Un colis que tu suis déjà avec DPD China comme transporteur affiche plutôt « En attente de DPD China » ; si après deux jours DPD China ne connaît toujours pas le numéro, Peek affiche « Numéro de suivi à vérifier » et « Après deux jours, le transporteur ne connaît toujours pas ce numéro. Vérifie-le, choisis un autre transporteur ou supprime le colis. »

Peek vérifie le colis au plus toutes les 10 minutes quand tu l'as ouvert, et toutes les heures sinon ; le jour où le colis part en livraison, si tu l'as ouvert ou qu'une alerte est activée, toutes les 2 minutes à partir de 6 h, heure locale du transporteur. Après deux jours sans nouvelles (12 heures sur « Étiquette créée » ou « Pris en charge »), il le vérifie toutes les heures, puis toutes les 6 heures après sept jours sur « Étiquette créée ». Si seuls des services de suivi répondent, c'est toutes les heures, toutes les 3 heures après une journée sans changement et toutes les 15 minutes le jour de la livraison. Quand les notifications du colis sont coupées et que personne n'a ouvert Peek ni son lien depuis une heure, c'est toutes les 6 heures, même en livraison.

Si un colis « Étiquette créée », « Pris en charge » ou « En transit » reste quatre jours sans nouveau scan, Peek signale le jour du dernier (« Aucune mise à jour depuis lun 12 oct »). Sauf sur « Étiquette créée », il ajoute « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. », et après trois semaines, « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. » Peek n'a pas de page d'aide pour DPD China, donc la note n'a pas de lien pour lui demander de l'aide. Sur « Étiquette créée », dès le lendemain de l'étiquette, Peek indique plutôt « L’expéditeur ne l’a pas encore remis à DPD China. »

Tu peux choisir les alertes « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Peek suit seulement le statut de l'envoi : il ne peut ni rediriger ton colis, ni payer la douane, ni réclamer auprès de DPD China ou du vendeur à ta place.

## Questions fréquentes sur le suivi DPD China

### Qu'est-ce que DPD China ?

C'est la marque DPD by Geopost en Chine continentale, à Hong Kong, à Taïwan et à Singapour, représentée par **Lenton Group**, avec ses équipes dans 12 villes chinoises et plus de 50 partenaires en Chine. Elle achemine des colis de la Chine vers l'Europe et d'autres pays, et de l'étranger vers la Chine.

### Pourquoi mon numéro DPD commence-t-il par 8415 ?

Les numéros de colis DPD ont 14 chiffres, et `8415` est le préfixe du dépôt de DPD China. Quand tu le colles dans Peek, il interroge DPD China.

### Qui livre un colis DPD China en France ?

Le réseau Geopost, auquel DPD China confie les colis pour l'Europe : en France, DPD France ou Chronopost. Si ton numéro est inconnu chez DPD France, DPD France conseille d'essayer le suivi Chronopost. Le traceur de DPD China continue d'afficher les scans jusqu'à la livraison.

### Combien de temps un colis DPD reste-t-il en Relais Pickup ?

Chez DPD France, 9 jours calendaires à partir de son dépôt dans le relais. Passé ce délai, il repart chez l'expéditeur.

### Comment contacter DPD China ?

Pour un achat en ligne, contacte d'abord le vendeur. DPD China donne le `0755-2550 7972` (`+86 755 2550 7972` depuis la France), avec des horaires de bureau du lundi au vendredi de 9 h à 18 h, heure de Chine, et le formulaire de [dpd.com/cn/en/contact/](https://www.dpd.com/cn/en/contact/). Si c'est DPD France qui livre, appelle son Service Clients au 09 70 80 85 66.

:::sources
- [DPD China : Home](https://www.dpd.com/cn/en/) – lignes de la Chine vers l'Europe, l'Afrique du Sud, l'Australie, la Nouvelle-Zélande, le Kazakhstan et le Canada, `ezChina`
- [DPD China : About us](https://www.dpd.com/cn/en/about-us/) – Lenton Group représente DPD en Chine continentale, à Hong Kong, à Taïwan et à Singapour ; marques de Geopost ; Predict
- [DPD China : Services](https://www.dpd.com/cn/en/services/) – `ezEurope`, dédouanement par plusieurs portes européennes, réseau Geopost, livraison à domicile, en point relais, en entreprise et FBA
- [DPD China : Partner Network](https://www.dpd.com/cn/en/partner-network/) – équipes dans 12 villes et plus de 50 partenaires en Chine
- [DPD China : Support](https://www.dpd.com/cn/en/support/) – DPD Classic Home, Classic Business et DPD Shop, 25 pays, LHR, CDG et AMS, limites de poids et de dimensions, e-mail obligatoire, Predict, retards sans avis, livré mais pas reçu, ligne `021-34096560`, Hub-ez
- [DPD China : Contact (EN)](https://www.dpd.com/cn/en/contact/) – formulaire avec la catégorie Parcel Tracking
- [DPD China : 联系我们 (contact)](https://www.dpd.com/cn/zh/contact/) – téléphone `0755-2550 7972`, horaires de bureau du lundi au vendredi de 9 h à 18 h
- [DPD China : Tracking](https://tracking.dpd.cn/) – traceur de DPD China
- [DPD : Find your local DPD partner](https://www.dpd.com/) – DPD France, Chronopost France et DPD Belgium parmi les partenaires DPD, marques de Geopost
- [DPD France : Pourquoi mon suivi colis indique-t-il « numéro de colis inconnu » ?](https://www.dpd.com/fr/fr/faq/pourquoi-mon-suivi-colis-indique-t-il-numero-de-colis-inconnu/) – colis de filiales DPD pris en charge par Chronopost, suivi Chronopost, numéro erroné ou hors réseau Geopost
- [DPD France : Livraison à domicile DPD Predict](https://www.dpd.com/fr/fr/expedier-des-colis/domicile-predict/) – créneau précis, notifications, reprogrammation, application myDPD, retrait en point Pickup ou changement de date
- [DPD France : Comment re-planifier la livraison de mon colis ?](https://www.dpd.com/fr/en/faq/comment-re-planifier-la-livraison-de-mon-colis/) – replanifier avant 23 h, avis de passage, espace destinataires, Relais Pickup en cas d'absence avec Predict, horaires et numéro du Service Clients
- [DPD France : Pendant combien de temps mon colis est-il gardé en relais Pickup ?](https://www.dpd.com/fr/en/faq/pendant-combien-de-temps-mon-colis-est-il-garde-en-relais-pickup/) – 9 jours calendaires, retour à l'expéditeur
- [DPD France : Comment procéder en cas de perte totale de ma commande ?](https://www.dpd.com/fr/en/faq/comment-proceder-en-cas-de-perte-totale-de-ma-commande/) – réclamation auprès de l'expéditeur
- [Douane française : Vous achetez sur internet](https://www.douane.gouv.fr/demarche/vous-achetez-sur-internet) – TVA dès le premier euro, droits au-delà de 150 €, taxes demandées par le transporteur, honoraires, DOM
- [Douane française : Petits colis : ce qui change pour vos achats en ligne](https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne) – droit de 3 € et frais de 2 € par catégorie d'article, redevables, jamais réclamés aux particuliers, refus de paiement
- [Douane française : Mon colis est bloqué](https://www.douane.gouv.fr/fiche/mon-colis-est-bloque) – s'adresser au transporteur, pas de paiement demandé par SMS ou courriel
- [Commission européenne : EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de 3 € depuis le 1er juillet 2026, frais de 2 € depuis le 1er novembre 2026
- [L'Europe est à vous : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – livraison sous 30 jours, responsabilité du commerçant, fin du contrat
- [Universal Parcel Scraper : DPD China](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/dpd-cn) – format `8415` et dix chiffres sans détection par la forme, lien du traceur, traceur Hub-ez, lignes et étapes, avis sans étape, statut résumé, heures locales, contacts retirés, données que le traceur ne donne pas
:::
