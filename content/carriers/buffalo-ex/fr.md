---
title: Suivi BUFFALO : codes BUFZA, douane Afrique du Sud et aide
description: Suis un colis BUFFALO International Logistics de Chine en Afrique du Sud : codes BUFZA...YQ, scans TVA et douane SARS, horaires de livraison et contact.
slug: suivi-buffalo-ex
published: 2026-11-24
updated: 2026-12-27
---

**BUFFALO** (*BUFFALO International Logistics*, souvent appelé *Buffaloex* ou *Buffalo Express*) est un transporteur de logistique e-commerce transfrontalière Chine–Afrique en activité depuis avril 2017 ([buffaloex.com](https://www.buffaloex.com/)). Son siège est à Shanghai et sa filiale africaine à Johannesburg. Ses entrepôts intégrés couvrent 35 000 m², dont un entrepôt sous douane de 6 500 m², et l’entreprise exploite 300 véhicules en propre. BUFFALO indique que ses systèmes sont intégrés aux systèmes douaniers et bancaires sud-africains et qu’elle occupe la première place en part de marché sur les petits colis e-commerce de la Chine vers l’Afrique du Sud. Tu peux vérifier un envoi sur [buffaloex.com/tracks.html](https://www.buffaloex.com/tracks.html) ou coller ton numéro `BUFZA` dans le champ ci-dessus.

## Numéros de suivi BUFFALO (format `BUFZA...YQ`)

Les envois e-commerce transfrontaliers acheminés de Chine en Afrique du Sud via BUFFALO portent un code-barres de 17 caractères commençant par `BUFZA` et se terminant par `YQ` :

| Format (inventé) | De quoi il s’agit |
| --- | --- |
| `BUFZA6482917305YQ` | Numéro standard BUFFALO de 17 caractères Chine–Afrique du Sud (`BUFZA` + 10 chiffres + `YQ`). |
| `BUFZA4SK73918BUYQ` | Variante de code colis transfrontalier de 17 caractères `BUFZA...BU...YQ`. |

La page de contact de BUFFALO oriente les numéros de commande commençant par `BUFEX-` vers ZA-BUFFALO. Si tu as perdu ton numéro de suivi, la FAQ de BUFFALO conseille de le demander à ton fournisseur ou de te connecter à ton compte BUFFALO. Voir [les formats de numéros de suivi](guide:tracking-number-formats).

## Ce que signifient les statuts de suivi BUFFALO

D’après le [support BUFFALO](https://www.buffaloex.com/support.html) et le flux de suivi BUFFALO, les envois passent par l’entrepôt en Chine, le vol export, le paiement des taxes douanières sud-africaines, les dépôts de Johannesburg/régionaux et la livraison locale :

| BUFFALO indique | Ce que cela signifie pour toi | Peek affiche |
| --- | --- | --- |
| `Order Confirmed` | Commande créée alors que le colis est encore chez le fournisseur, avant son envoi à l’entrepôt BUFFALO en Chine. | « Étiquette créée » |
| `Enter Warehouse` | Le colis est arrivé dans l’entrepôt BUFFALO en Chine. | « Pris en charge » |
| `Out of Warehouse`, `Air Shipping`, `International Shipping` | Sorti de l’entrepôt BUFFALO en Chine et expédié vers l’Afrique du Sud par fret aérien ou maritime. | « En transit » |
| `Clearance`, `At Destination`, `Arrival at South Africa customs`, `Customs VAT and duty can be paid now, please pay in time`, `Tax Paid`, `Clearance finished` | Dédouanement export en Chine en attente du vol, ou douane import sud-africaine ; la TVA et les droits d’importation doivent être réglés avant libération. | « À la douane » (`Clearance finished` : « En transit ») |
| `Inbound`, `AIR DC Received the parcel`, `BUFFALO Airport Warehouse received`, `Transit the parcel from AIRDC to JHBDC`, `JHB DC Received the parcel`, `Dispatching`, `WAYBILL IMPORTED`, `Transit to thirdparty Express`, `RETURNS` | Dédouané et en transit entre les dépôts BUFFALO de l’aéroport (`AIR DC`) et de Johannesburg (`JHB DC`), remis à un transporteur tiers sud-africain ou revenu au dépôt entre deux tournées. | « En transit » (`RETURNS` : « Tentative de livraison ») |
| `Driver Pick the Order`, `SCAN VEHICLE DEPARTURE` | Chargé chez un livreur BUFFALO ou un transporteur local pour livraison aujourd’hui. | « En livraison » |
| `Returned to BUFFALO warehouse[...]` | Repris par le dépôt BUFFALO indiqué entre crochets après un échec de livraison du transporteur local ; suis le SMS ou l’e-mail envoyé par BUFFALO, ou contacte le service client. | « À vérifier » |
| `Client Received` | Livré à ton adresse ou retiré au comptoir. | « Livré » |

## TVA et droits sud-africains, horaires de livraison et modifications d’adresse

D’après le [support BUFFALO](https://www.buffaloex.com/support.html) et [À propos de BUFFALO](https://www.buffaloex.com/about.html) :

- **TVA et droits d’importation :** lorsque le suivi affiche `Customs VAT and duty can be paid now, please pay in time`, la TVA et les droits d’importation doivent être réglés avant que la douane sud-africaine ne libère le colis. Les vidéos TVA/droits de BUFFALO expliquent le paiement en ligne ou par virement bancaire et l’envoi de la preuve de paiement, et son formulaire d’assistance répond aux questions sur les taxes ainsi que sur les pièces d’identité ou codes d’importateur. Voir [les colis retenus en douane](guide:customs).
- **Horaires et délais de livraison :** BUFFALO livre partout en Afrique du Sud **du lundi au samedi, de 08:00 à 17:00** (pas de livraison le dimanche ni les jours fériés). Une fois le colis indiqué en transit, BUFFALO annonce une livraison sous **1 à 5 jours**, selon l’adresse du destinataire.
- **Modifications d’adresse, de téléphone ou de valeur déclarée :** selon la FAQ de BUFFALO, la valeur déclarée, la quantité et le code SH **ne peuvent plus** être modifiés une fois le colis entré dans l’entrepôt de transit, et l’adresse de livraison ou le téléphone **ne peuvent plus** être changés après l’arrivée du colis en Afrique du Sud.

## Colis BUFFALO retardé, retourné au dépôt ou manquant

- **Suivi figé :** la FAQ de BUFFALO indique que le colis est en transit et n’a pas encore atteint l’étape suivante ; le service client peut fournir des précisions. Voir [pourquoi le suivi ne se met plus à jour](guide:tracking-not-updating).
- **Scan `RETURNS` en soirée :** dans les scans d’un transporteur local relayés par les services de suivi, `RETURNS` apparaît parfois le soir après `SCAN VEHICLE DEPARTURE` : le colis est simplement revenu au dépôt après une tournée et repart le lendemain matin. En revanche, `Returned to BUFFALO warehouse[...]` suit un échec de livraison et nécessite une action.
- **Indiqué `Client Received` mais introuvable :** BUFFALO conseille de vérifier d’abord auprès de la famille, des voisins et de la sécurité de la résidence ou de l’immeuble, puis de contacter le service client sud-africain (`support@buffaloex.com`). Voir [colis livré mais non reçu](guide:delivered-not-received), [colis perdu](guide:lost-parcel), [colis endommagé](guide:damaged-parcel) et [retourné à l’expéditeur](guide:returned-to-sender).

## Service client et contacts BUFFALO

Coordonnées officielles publiées sur [la page Contact de BUFFALO](https://www.buffaloex.com/contact.html) :

- **Service client Afrique du Sud :** `support@buffaloex.com`, téléphone `+27-10-510-9307`, WhatsApp `+27-67-758-6614`.
- **Service client Chine :** `service@bufflogistics.com`, ligne `+86-400-921-9066`.
- **Formulaire en ligne et FAQ statuts :** [buffaloex.com/contact.html](https://www.buffaloex.com/contact.html) et [buffaloex.com/support.html](https://www.buffaloex.com/support.html).
- **Bureaux :** siège de Shanghai (Room 301, Building A, Lane 1156, Shenbin South Road, Minhang District, Shanghai), bureau de Guangzhou (Room 401, Building 3, Site 5, Greenland Airport International Center, Huadu District, Guangzhou) et filiale de Johannesburg en Afrique du Sud.

> Méfie-toi des faux SMS imitant la douane sud-africaine ou BUFFALO avec des liens ressemblants. Vérifie toujours tout solde de TVA ou droits par rapport à ton statut sur [buffaloex.com/tracks.html](https://www.buffaloex.com/tracks.html) avant de payer. Voir [les arnaques aux SMS de livraison](guide:delivery-scam-texts).

## Suivre un colis BUFFALO avec Peek

[Peek](/) détecte automatiquement BUFFALO comme unique candidat lorsque tu saisis un code `BUFZA...YQ` de 17 caractères (`BUFZA6482917305YQ` ou `BUFZA4SK73918BUYQ`, inventés), et reconnaît directement les liens collés `buffaloex.com/tracks.html?order=`, `buffaloex.com/track.html?order=` et `buffaloex.com/express/record?order=`. Si tu dois sélectionner BUFFALO manuellement, appuie sur « Changer » lors de l’ajout ou sur « Changer de transporteur » sur l’écran du colis (rechercher « Buffaloex », « Buffalo Express » ou « BUFFALO International » le trouve aussi).

Le suivi de BUFFALO n’affiche un colis qu’avec les quatre derniers chiffres du téléphone du destinataire. Saisis-les sous « 4 derniers chiffres du numéro de téléphone » quand tu ajoutes le colis, ou appuie sur « Ajouter les chiffres » sur sa page : Peek lit alors le suivi de BUFFALO, et n’envoie ces chiffres qu’à BUFFALO. Sans eux, Peek interroge des services de suivi. Il interprète les scans avec les règles propres au vocabulaire de BUFFALO, si bien qu’un `RETURNS` en soirée s’affiche en « Tentative de livraison », `SCAN VEHICLE DEPARTURE` en « En livraison » et `Returned to BUFFALO warehouse[...]` s’affiche en « À vérifier », et il montre chaque scan avec son étape (« Étiquette créée », « Pris en charge », « En transit », « À la douane », « En livraison », « À vérifier », « Livré »).

Avec les chiffres du téléphone, tant que le colis est ouvert dans Peek, ou le jour de sa livraison si les notifications sont activées, Peek vérifie le suivi de BUFFALO jusqu’à toutes les 10 minutes, et jusqu’à toutes les 5 minutes à partir de 6 h (heure d’Afrique du Sud) le jour où le colis est en livraison ; sinon toutes les heures. Via les services de suivi seuls, il vérifie toutes les heures, toutes les 3 heures après une journée sans nouveau scan, et jusqu’à toutes les 15 minutes le jour où le colis est en livraison. Après sept jours sans nouvelle sur « Étiquette créée », il vérifie toutes les 6 heures. Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison.

Quand le scan le plus récent remonte à quatre jours et que le colis reste sur « Étiquette créée », « Pris en charge » ou « En transit », Peek le signale avec le jour de ce scan, par exemple « Aucune mise à jour depuis lun 12 oct ». Une fois passé « Étiquette créée », la page du colis indique aussi « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. », avec un lien « Demande de l’aide à BUFFALO » vers la page de contact de BUFFALO. Après trois semaines sans nouveau scan, elle affiche « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. »

Tu peux choisir entre les réglages d’alertes « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Peek se limite au suivi des mises à jour et ne peut ni payer les droits de douane SARS, ni soumettre de code d’importateur, ni contacter BUFFALO à ta place.

## Questions fréquentes sur le suivi BUFFALO

### À quoi ressemble un numéro de suivi BUFFALO ?

Les numéros de suivi BUFFALO de la Chine vers l’Afrique du Sud comptent 17 caractères, commençant par `BUFZA` et se terminant par `YQ` — par exemple `BUFZA6482917305YQ` ou `BUFZA4SK73918BUYQ` (inventés).

### Quand BUFFALO livre-t-il en Afrique du Sud ?

Selon [buffaloex.com/support.html](https://www.buffaloex.com/support.html), BUFFALO livre du lundi au samedi de **08:00 à 17:00** (hors dimanches et jours fériés), avec une livraison prévue sous **1 à 5 jours** une fois le colis en transit.

### Pourquoi mon colis BUFFALO est-il bloqué à la douane sud-africaine ?

Si le suivi indique `Customs VAT and duty can be paid now, please pay in time`, la TVA et les droits d’importation doivent être payés avant la libération par la douane sud-africaine. Le formulaire de demande de BUFFALO traite les questions sur les paiements de taxes ainsi que sur les pièces d’identité ou codes d’importateur.

### Comment contacter le service client BUFFALO en Afrique du Sud ?

Écris à `support@buffaloex.com` avec ton numéro `BUFZA...YQ` ou envoie une demande via [buffaloex.com/contact.html](https://www.buffaloex.com/contact.html) (ligne Chine `+86-400-921-9066`).

:::sources
- [BUFFALO International Logistics : site officiel](https://www.buffaloex.com/) – réseau logistique transfrontalier Chine–Afrique
- [BUFFALO : à propos](https://www.buffaloex.com/about.html) – en activité depuis avril 2017, siège Shanghai, filiale Johannesburg, 35 000 m² d’entrepôts (6 500 m² sous douane), 300 véhicules, intégration douane et banques
- [BUFFALO : support et FAQ suivi](https://www.buffaloex.com/support.html) – signification officielle des statuts (`Order Confirmed` à `Client Received`), horaires lun.–sam. 08:00–17:00, délai 1–5 jours et limites de modification d’adresse
- [BUFFALO : contact](https://www.buffaloex.com/contact.html) – `support@buffaloex.com`, `service@bufflogistics.com`, `+86-400-921-9066` et adresses bureaux/entrepôts (URL d’aide liée par Peek)
- [BUFFALO : suivi colis](https://www.buffaloex.com/tracks.html) – page officielle de suivi
- [Universal Parcel Scraper : buffalo-ex](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/buffalo-ex) – règle de détection `BUFZA...YQ`, règles de liens `buffaloex.com`, catalogue de statuts (`RETURNS`, `SCAN VEHICLE DEPARTURE`, `Returned to BUFFALO warehouse`), suivi de BUFFALO avec les chiffres du téléphone, services de suivi et URL d’aide
:::
