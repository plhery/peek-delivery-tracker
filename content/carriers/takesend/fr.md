---
title: Suivi Take Send : numéros TS, statuts et livraison
description: Suivre un colis Take Send (泰嘉物流) de Chine vers la France : numéros TS de 15 caractères, statuts, livraison par DPD ou la poste, douane UE et contact.
slug: suivi-take-send
published: 2026-12-22
updated: 2026-12-22
---

Take Send (`泰嘉物流`, `深圳市泰嘉物流有限公司`, Takesend Logistics, fondée en 2009 à Shenzhen) est un transitaire chinois implanté à Shenzhen, Guangzhou, Yiwu et Hong Kong pour les lignes dédiées, la poste et l'express international. Colle ton numéro `TS` de 15 caractères (ou un lien `k5.takesend.com`) ci-dessus dans [Peek](/). Pas encore de numéro ? Voir [où trouver un numéro de suivi](guide:find-tracking-number).

## Numéros de suivi Take Send

Les bordereaux Take Send habituels comptent 15 caractères : `TS`, une date à six chiffres commençant par `2` (`2AAMMJJ`) et sept chiffres. Exemples avec des chiffres inventés :

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `TS2610154829173` | `TS`, date à six chiffres (`261015`) et sept chiffres : format standard de Take Send. |
| `TS2613154829173` | Mois `13` invalide : vérifie s'il n'y a pas deux chiffres inversés. |
| `TS4829173605142` | `TS` et treize chiffres sans date `2AAMMJJ` : fonctionne en choisissant Take Send manuellement dans Peek. |

Les espaces, points, tirets et minuscules sont ignorés dans Peek. Le vendeur indique le numéro `TS` dans l'e-mail d'expédition ou le détail de la commande. S'il a réservé via Take Send un canal express ou postal direct, il peut plutôt te donner le numéro du transporteur sous-jacent — comme [DHL Express](carrier:dhl-express), [UPS](carrier:ups), [FedEx](carrier:fedex), [PostNL](carrier:postnl) ou [China Post](carrier:china-post). Voir aussi [formats de numéros de suivi](guide:tracking-number-formats).

## Ce que signifient les statuts Take Send

Le suivi de Take Send renvoie des lignes en anglais (de la plus récente à la plus ancienne) accompagnées d'un libellé récapitulatif :

| Libellé Take Send | Ce que cela signifie | Étape dans Peek |
| --- | --- | --- |
| `The Item is at the shippers warehouse`, `Shipment information received`, `Forecast has been received` | Préannonce électronique reçue ; le colis n'a pas encore été scanné chez Take Send. | « Étiquette créée » |
| `Enter the distribution center` | Premier scan physique au centre de tri de Take Send. | « Pris en charge » |
| `Leaving the distribution center`, `Scan receipt`, `Barcode scanning`, `Packaged` | Traitement, emballage et départ du centre de tri d'origine. | « En transit » |
| `Depart from facility to service provider` | Remis au partenaire aérien ou de consolidation. | « En transit » |
| `Export customs declaration completed` | Dédouanement export terminé en Chine avant le vol (pas la douane en France). | « En transit » |
| `Next stop destination airport` / `Arrived at destination airport` | En vol vers ou arrivé à l'aéroport de destination. | « En transit » |
| `Custom clearance in process - import` / `The package is being submitted for customs clearance` | Dédouanement à l'importation en cours. | « À la douane » |
| `Customs clearance completed` / `The package has been cleared through customs` | Dédouanement import terminé. | « En transit » |
| `The package has been transferred to the service provider` | Remis au partenaire de livraison local. | « En transit » |
| `Shipment out for delivery` | En tournée avec le livreur local aujourd'hui. | « En livraison » |
| `Shipment delivered` | Livré au destinataire ou à l'adresse indiquée. | « Livré » |

Hors de cette liste, Peek lit le libellé récapitulatif : `Info Received` (« Étiquette créée »), `Outbound` / `In Transit` / `Transit` (« En transit »), `Delivery` (« Livré »), `Alert` (« À vérifier ») et `Return` (« Retourné à l’expéditeur »). Les mentions internes `No Update`, `Enquiry`, `Case close` et les avis de calendrier maritime ne changent pas l'étape. Les lignes datées dans le futur (comme un `Flight Arrived（航班抵达）` anticipé) restent à part jusqu'à leur heure.

**Fuseaux horaires.** Take Send date les scans en Chine à l'heure de Pékin et les scans à l'étranger à l'heure de l'aéroport ou du lieu ; Peek date chaque scan d'après son lieu et convertit tout dans ton fuseau horaire.

## Qui livre un colis Take Send en France et frais de douane

Take Send est un transitaire et agent de premier rang, pas un livreur local en Europe. Selon ses pages [lignes dédiées](https://www.takesend.com/zhuanxian/), [canaux postaux](https://www.takesend.com/youzheng/) et [express international](https://www.takesend.com/kuaidi/) :

- **France et Allemagne :** ligne dédiée livrée par [DPD France](carrier:dpd-fr) / [DPD Allemagne](carrier:dpd-de) après dédouanement commercial (et ligne express DPD transitant par Amsterdam `AMS`).
- **Autres lignes dédiées :** [Poste Italiane](carrier:poste-italiane) ou DPD (Italie) ; [Correos](carrier:correos-spain) ou DPD (Espagne) ; [Royal Mail](carrier:royal-mail) ou Yodel (Royaume-Uni) ; [USPS](carrier:usps), [DHL Express](carrier:dhl-express), [UPS](carrier:ups) ou [FedEx](carrier:fedex) (États-Unis) ; [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [NZ Post](carrier:nz-post) (6–9 jours), Sagawa Express au Japon (5–7 jours), Russie (15–25 jours) et Correios au Brésil.
- **Poste et express :** [China Post](carrier:china-post), [EMS](carrier:ems), [PostNL](carrier:postnl), [Singapore Post](carrier:singapore-post), Hong Kong Post, DHL Allemagne petit paquet, DHL Express, UPS, FedEx et Aramex.

Quand le dossier Take Send indique un numéro propre à un partenaire (comme [YWE](carrier:ywe) aux États-Unis), Peek affiche ce transporteur et son numéro ; il suit le colis chez lui une fois que ce transporteur l'a scanné et si Peek peut lire son suivi.

**Douane et TVA dans l'UE.** Take Send propose une ligne européenne DDP (TVA prépayée) et un service de [paiement des droits](https://www.takesend.com/payduty/) pour les expéditeurs DHL et UPS, selon le contrat du vendeur.

Pour les achats en ligne hors UE livrés en France ou en Belgique, s'ajoutent à la TVA un droit de douane temporaire de 3 € par « article de marchandise » jusqu'à 150 € (du 1er juillet 2026 jusqu'au 1er juillet 2028) et la redevance européenne de 2 € par article (depuis le 1er novembre 2026). Selon *Your Europe*, un « article de marchandise » regroupe les produits de même code et pays d'origine (deux t-shirts = 3 €, un t-shirt et un pantalon = 6 €), et le vendeur ou transporteur perçoit le droit de 3 €. En Suisse (hors UE), les règles suisses s'appliquent. Voir [colis bloqué à la douane](guide:customs) et [suivre un colis venant de Chine](guide:tracking-from-china).

## Colis Take Send bloqué, retardé ou manquant

- **Préannonce seule.** Si le suivi reste sur `The Item is at the shippers warehouse`, `Shipment information received` ou `Forecast has been received`, attends quelques jours pour `Enter the distribution center`, puis écris au vendeur.
- **Pause en transit ou statut interne.** Plusieurs jours sans mise à jour après l'export sont normaux ([pourquoi le suivi ne se met plus à jour](guide:tracking-not-updating)). `Alert` signale une anomalie (« À vérifier ») ; `No Update`, `Enquiry` et `Case close` sont des états internes de dossier : contacte le vendeur si le colis tarde.
- **Livré non reçu, perdu ou endommagé.** Réclamations et remboursements passent par le vendeur ou la plateforme. Dans l'UE, *Your Europe* rappelle le délai de livraison de 30 jours (sauf autre accord ; passé une prolongation raisonnable, tu peux annuler et être remboursé), la responsabilité du commerçant pour les dommages jusqu'à la réception et la garantie légale gratuite d'au moins 2 ans. Voir [livré mais non reçu](guide:delivered-not-received), [colis endommagé](guide:damaged-parcel), [colis perdu](guide:lost-parcel) et [retour à l'expéditeur](guide:returned-to-sender).

## Contacter Take Send

Contacte d'abord le vendeur. Tels que lus le 22 décembre 2026 sur l'accueil, [À propos](https://www.takesend.com/about/) et le [Centre d'aide](https://www.takesend.com/kefu/) de `takesend.com` (en chinois, heure de Chine) :

- **Ligne nationale (Chine) :** 400-098-5699 (lun–ven 09:00–18:00, sam 09:00–16:00, dim 11:00–18:00).
- **Siège (Shenzhen Longhua) :** 0755-83895699 (+86 755 8389 5699 depuis l'étranger), opérations 0755-86180676 — Building B, Zhiyuan Yungu, No. 73 Guanlan Avenue, Longhua District, Shenzhen, Guangdong.
- **Autres agences :** Shenzhen Futian 0755-83249387, Guangzhou 020-81002670, Yiwu 0579-85812895.
- **En ligne et WeChat :** [takesend.com/kefu/](https://www.takesend.com/kefu/), chat sur [takesend.com](https://www.takesend.com/), WeChat `takesend`.

## Suivre un colis Take Send avec Peek

Colle ton numéro `TS` (`TS2610154829173`, inventé) ou un lien `k5.takesend.com` dans [Peek](/). Si Take Send n'est pas choisi d'emblée — ou pour tout autre `TS` + 13 chiffres — appuie sur « Changer » à l'ajout (ou « Changer de transporteur » ensuite) et sélectionne Take Send (`Takesend Logistics` ou `泰嘉物流`). Si tu as un numéro DPD, DHL, UPS, FedEx ou postal, colle-le directement.

Peek lit le suivi de Take Send en anglais et affiche étape, lieux (sans répéter le nom de Take Send), pays de destination et éventuel partenaire avec son numéro, en séparant les lignes futures. Peek n'affiche ni date prévue, ni poids, ni nom de service, ni bouton « Ouvrir le site Take Send » quand Take Send répond directement (le lien ouvre le service de suivi tant qu'il répond seul, puis le site du transporteur local après reprise s'il en a un). Peek ne contacte ni Take Send ni le vendeur.

## Questions fréquentes sur Take Send

### Qu'est-ce que Take Send (`泰嘉物流`) ?

Take Send (`深圳市泰嘉物流有限公司`, Takesend Logistics) est un transitaire chinois fondé en 2009 à Shenzhen (le site affiche le numéro ICP `粤ICP备12027267号`), avec des agences à Guangzhou, Yiwu et Hong Kong, proposant lignes dédiées, canaux postaux, entrepôt cloud et messagerie express.

### Quels canaux Take Send acceptent les produits avec batterie ou cosmétiques ?

Selon les pages de services de `takesend.com`, la ligne Europe DDP accepte les batteries intégrées ou associées ; le petit paquet postal PostNL (Pays-Bas) accepte batteries, batteries seules, batteries externes, liquides et cosmétiques ; et FedEx (Chine/Hong Kong) accepte batteries, électronique et cosmétiques.

### À quoi sert le service de paiement de droits proposé par Take Send ?

Sur [takesend.com/payduty/](https://www.takesend.com/payduty/), Take Send propose aux expéditeurs DHL et UPS de régler pour eux les droits de douane à destination (frais de service de 50 ¥ contre 150 ¥ de frais officiels cités par Take Send) afin d'éviter le refus du colis.

:::sources
- [Take Send : Accueil](https://www.takesend.com/) – présentation, siège à Shenzhen, agences, services, ligne nationale 400-098-5699 et chat en ligne
- [Take Send : À propos](https://www.takesend.com/about/) – fondation en 2009, agences Shenzhen/Guangzhou/Yiwu, numéros de téléphone, adresse à Shenzhen Longhua, horaires par jour (lun–ven, sam, dim), WeChat `takesend`, numéro ICP du site `粤ICP备12027267号`
- [Take Send : Centre d'aide](https://www.takesend.com/kefu/) – centre d'aide, Enterprise WeChat, ligne 400-098-5699 et horaires
- [Take Send : Lignes dédiées](https://www.takesend.com/zhuanxian/) – lignes France/Allemagne (DPD), Espagne/Italie (poste ou DPD), Royaume-Uni (Royal Mail ou Yodel), États-Unis, Canada, Australie, Nouvelle-Zélande (6–9 jours), Japon (5–7 jours), Russie (15–25 jours), Brésil, ligne Europe DDP
- [Take Send : Canaux postaux](https://www.takesend.com/youzheng/) – China Post, EMS, Hong Kong Post, Singapore Post, PostNL et DHL Allemagne petit paquet
- [Take Send : Express international](https://www.takesend.com/kuaidi/) – agent de premier rang DHL, UPS, FedEx, DPD (transit Amsterdam AMS) et Aramex
- [Take Send : Paiement des droits](https://www.takesend.com/payduty/) – règlement des droits à destination pour DHL et UPS (50 ¥ contre 150 ¥)
- [Take Send : Suivi K5](http://k5.takesend.com:8180/WebTrack) – page de suivi Kingtrans K5 et onglets d'état
- [Commission européenne : Réforme douanière UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de 3 € (≤ 150 €, jusqu'au 1er juillet 2028) et redevance de 2 € (depuis le 1er novembre 2026)
- [Your Europe : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – 30 jours, responsabilité du commerçant, garantie légale d'au moins 2 ans, droit de 3 € par « article de marchandise »
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formats `TS2AAMMJJ` + 7 chiffres et `TS` + 13 chiffres, liens `k5.takesend.com`, libellés et codes, horloges locales datées par lieu, lignes futures, reprise partenaire et absence de lien site direct
:::
