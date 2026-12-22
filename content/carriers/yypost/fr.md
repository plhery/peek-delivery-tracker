---
title: Suivi YYpost : numéros YY…CN, statuts et livraison
description: Suis un colis YYpost (远邮) de Chine vers la France et la Belgique : numéro YY…CN, signification des statuts, délais annoncés, douane UE et recours en cas de perte.
slug: suivi-yypost
published: 2026-12-22
updated: 2026-12-22
---

**YYpost** (`深圳市远邮国际物流有限公司`, Shenzhen Yuanyou International Logistics) est un logisticien de Shenzhen qui expédie des colis e-commerce de Chine vers l'Europe — citant sur son accueil **France**, **Belgique**, Royaume-Uni, Allemagne, Italie, Espagne, Portugal, Pays-Bas et pays nordiques (Suède, Danemark, Norvège, Finlande) — par ses lignes et des réseaux postaux comme [PostNL](carrier:postnl), [Swiss Post](carrier:swiss-post), [Australia Post](carrier:australia-post), [Singapore Post](carrier:singapore-post) et [China Post](carrier:china-post) (ePacket, EMS, ETK). Colle ton code `YY…CN` ci-dessus dans [Peek](/) ou cherche-le sur `yypostal.com`, dont la page de suivi est en chinois. Pas de numéro ? Voir [trouver un numéro](guide:find-tracking-number).

## À quoi ressemble un numéro YYpost

Un numéro YYpost compte 13 caractères, comme les numéros postaux internationaux : `YY`, neuf chiffres et `CN`. Le dernier chiffre se calcule à partir des huit autres, ce qui permet de repérer une faute de frappe. Exemples inventés :

:::anatomy YY 48291736 7 CN
- YY | Préfixe YYpost
- 48291736 | Numéro de série (8 chiffres)
- 7 | Chiffre de contrôle
- CN | Pays d'origine (Chine)
:::

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `YY482917367CN` | `YY` + 9 chiffres + `CN` : le format habituel. |
| `YY482917360CN` | Le même numéro avec une faute de frappe : le dernier chiffre (`0` au lieu de `7`) ne correspond pas aux autres. |

Le vendeur t'envoie ce code par e-mail ou l'affiche dans ta commande. Voir [formats de numéros](guide:tracking-number-formats).

## Que signifient les statuts YYpost

Le suivi YYpost est en anglais. Il couvre l'entrepôt de Shenzhen, le vol via Hong Kong et la douane, puis reprend les lignes du livreur local quand c'est [iMile](carrier:imile), [EcoScooting](carrier:ecoscooting) (Espagne et Portugal) ou GOFO (États-Unis) :

| YYpost affiche | Signification | Peek affiche |
| --- | --- | --- |
| `Has been put into storage` | Premier scan physique à Shenzhen. | « Pris en charge » |
| `create, Shipment order created` | Le livreur local a reçu les données du colis, souvent après son départ de Shenzhen : ton colis ne recule pas. | « Étiquette créée » si c'est la seule ligne, sinon l'étape ne change pas |
| `Has left the warehouse`, `Export customs clearance completed`, `Handover to airline`, `Flight departure`, `Flight arrival` | Départ de Shenzhen, export et vol international. | « En transit » |
| `Import clearance start`, `Waiting for import clearance` | Dédouanement en cours ou en attente. | « À la douane » |
| `Import customs clearance completed`, `Shipment been picked up by the destination partner`, `Package departed from sorting center` | Dédouané et en transit chez le partenaire local. | « En transit » |
| `Out of delivery` | En tournée locale (chez [EcoScooting](carrier:ecoscooting), la 1re ligne reste « En transit »). | « En livraison » |
| `Delivery Exception, …` / `Delivery Failed, Your shipment delivery attempt failed […]` | Tentative échouée du livreur local. | « Tentative de livraison » |
| `Address Corrected` | Adresse corrigée ; reprend sa route. | « En transit » |
| `Delivered` | Livré. | « Livré » |

YYpost note chaque scan à l'heure du lieu où il a été fait. Peek les convertit dans ton fuseau horaire.

## Livraison en France et en Belgique, délais et douane

**Délais annoncés.** YYpost donne des durées indicatives, sans garantie : **6 à 12 jours** pour un petit paquet postal recommandé vers la France ou la Belgique, **6 à 8 jours ouvrés** par sa ligne européenne.

**Qui livre.** Le site de YYpost ne nomme pas de livreur pour la France ni la Belgique. Un numéro `YY…CN` a la forme d'un numéro postal : Peek demande donc aussi à [La Poste / Colissimo](carrier:la-poste) en France et à [bpost](carrier:bpost) en Belgique, et suit le colis chez eux dès qu'ils l'ont scanné. Si YYpost affiche le numéro d'un autre livreur dont Peek lit le suivi, Peek fait de même avec lui. Tu gardes l'historique de YYpost dans tous les cas.

**Adresse fausse.** Sur sa ligne européenne, YYpost n'assure ni retour ni deuxième livraison, sauf accord avec le vendeur. Si ton adresse contient une erreur, préviens le vendeur tout de suite.

**Douane et TVA dans l'UE.** Un achat venu de l'extérieur de l'UE paie la TVA et, jusqu'à 150 €, un droit de douane de **3 € par « article de marchandise »** (du 1er juillet 2026 au 1er juillet 2028, même si la TVA est réglée à la commande par IOSS). S'y ajoutent depuis le 1er novembre 2026 des frais de gestion européens de **2 € par article**, quelle que soit la valeur. Un « article » regroupe les produits de même code douanier et de même pays d'origine : deux t-shirts comptent pour un, un t-shirt et un pantalon pour deux. Le vendeur a pu inclure ces frais dans son prix ; sinon, le transporteur te les demande. Voir [colis en douane](guide:customs) et [colis de Chine](guide:tracking-from-china).

## Colis YYpost bloqué, en retard, perdu ou endommagé

**En pause.** Quelques jours sans scan après le vol ou à la douane sont normaux ([suivi bloqué](guide:tracking-not-updating)). En cas de `Delivery Exception` ou `Delivery Failed`, lis la raison après la virgule, puis préviens le vendeur et, s'il y a un numéro local, le livreur.

**Retard, perte ou « Livré » sans colis.** Contacte d'abord le **vendeur ou la plateforme** : c'est le vendeur qui est client de YYpost et qui peut réclamer. Fais-le vite, car YYpost refuse toute réclamation plus de 50 jours après l'arrivée d'un petit paquet recommandé dans son entrepôt, et plus de 60 jours sur sa ligne européenne. Selon *Your Europe*, dans l'UE le vendeur doit livrer sous **30 jours** dès la commande (sauf accord contraire) ; en retard, accorde un délai supplémentaire raisonnable puis tu peux annuler avec remboursement rapide (sans délai supplémentaire en cas de refus ou de date impérative annoncée avant). Le vendeur répond des dommages jusqu'à réception et doit prouver la livraison.

**Produit défectueux.** Chez un vendeur professionnel, la garantie légale de conformité dure **2 ans** à partir de la livraison : réparation ou remplacement gratuit, sinon réduction ou remboursement. En **France**, tu n'as pas à prouver que le défaut existait à la livraison pendant 24 mois pour un produit neuf ou reconditionné, 12 mois pour une occasion. En **Belgique**, la preuve revient au vendeur pendant les deux ans ; pour une occasion, il peut réduire la garantie à un an s'il te l'a clairement annoncé. Voir [livré mais non reçu](guide:delivered-not-received), [endommagé](guide:damaged-parcel), [perdu](guide:lost-parcel) et [retourné](guide:returned-to-sender).

## Suivre YYpost avec Peek

Colle ton numéro dans [Peek](/). Si YYpost n'est pas proposé, touche « Changer » (ou « Changer de transporteur » sur un colis déjà ajouté) et cherche `Yuanyou` ou `远邮`.

Peek affiche l'étape en cours, les scans avec leur lieu, le pays de destination et le numéro du livreur local quand YYpost le donne. Il n'y a pas de date de livraison prévue, car YYpost n'en publie pas. « Ouvrir le site YYpost » montre ton colis sur le site d'origine. Tu peux être prévenu à chaque scan, aux étapes importantes ou seulement à la livraison. Peek ne peut pas changer l'adresse ni contacter le vendeur à ta place.

## Questions fréquentes sur YYpost

### Que faire si le numéro YYpost est introuvable ?

Compare d'abord les neuf chiffres avec ceux du message du vendeur. Si le numéro est juste, le vendeur n'a sans doute pas encore remis le colis à YYpost. Sans aucun scan après quelques jours, demande-lui si le colis est vraiment parti.

### Combien YYpost rembourse-t-il pour un colis perdu ?

Rien à toi directement : YYpost indemnise le vendeur, jusqu'à 100 RMB (environ 14 €) pour un petit paquet recommandé perdu. Ton remboursement ne dépend pas de cette somme : le vendeur te doit le prix payé si le colis n'arrive pas.

### Comment contacter YYpost ?

Passe par le vendeur ou la plateforme où tu as commandé. Le site de YYpost n'affiche ni téléphone ni e-mail pour les destinataires.

:::sources
- [YYpost : Accueil](http://www.yypostal.com/) – `深圳市远邮国际物流有限公司`, pays (dont France et Belgique), réseaux postaux
- [YYpost : 邮政挂号小包 (petit paquet recommandé)](http://www.yypostal.com/productandservice/registration/general) – 6 à 12 jours, réclamation sous 50 jours, 100 RMB au plus
- [YYpost : 专线 (lignes propres)](http://www.yypostal.com/productandservice/special/aucommon) – ligne européenne : 6 à 8 jours ouvrés, ni retour ni deuxième livraison, réclamation sous 60 jours
- [YYpost : Suivi](http://www.yypostal.com/track.html) – page officielle de suivi
- [YYpost : Contact](http://www.yypostal.com/aboutus/relation) – aucun contact destinataire vérifié
- [Commission européenne : EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € (≤ 150 €, jusqu'au 1er juillet 2028) et 2 € (depuis 1er novembre 2026)
- [Commission européenne : Guidance PDF](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € toute valeur ; 3 € avec IOSS
- [Your Europe : Expédition](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – 30 jours, délai supplémentaire, exceptions, dommages, 3 € par article
- [Your Europe : FAQ Expédition](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_fr.htm) – preuve de livraison
- [Service-Public.fr : Garantie légale de conformité](https://www.service-public.gouv.fr/particuliers/vosdroits/F11094) – 2 ans, défaut présumé pendant 24 mois (neuf, reconditionné) ou 12 mois (occasion)
- [SPF Économie : Garantie légale](https://news.economie.fgov.be/214975-garantie-legale-le-consommateur-mieux-protege/) – Belgique : preuve à charge du vendeur pendant 2 ans, occasion 1 an au moins
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – format `YY…CN`, signification des statuts, livreurs locaux
:::
