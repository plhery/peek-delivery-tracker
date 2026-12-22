---
title: Suivi YYpost : numéros YY…CN, statuts et livraison
description: Suis un colis YYpost (远邮) de Chine vers la France et la Belgique : format YY…CN (UPU S10), signification des statuts, douane UE et recours.
slug: suivi-yypost
published: 2026-12-22
updated: 2026-12-22
---

**YYpost** (`深圳市远邮国际物流有限公司`, Shenzhen Yuanyou International Logistics) est un logisticien de Shenzhen qui expédie des colis e-commerce de Chine vers l'Europe — citant sur son accueil **France**, **Belgique**, Royaume-Uni, Allemagne, Italie, Espagne, Portugal, Pays-Bas et pays nordiques (Suède, Danemark, Norvège, Finlande) — par ses lignes et des réseaux postaux comme [PostNL](carrier:postnl), [Swiss Post](carrier:swiss-post), [Australia Post](carrier:australia-post), [Singapore Post](carrier:singapore-post) et [China Post](carrier:china-post) (ePacket, EMS, ETK). Colle ton code `YY…CN` ci-dessus dans [Peek](/) ou consulte `www.yypostal.com/track.html`. Pas de numéro ? Voir [trouver un numéro](guide:find-tracking-number).

## À quoi ressemble un numéro YYpost

Les codes YYpost suivent le format postal UPU S10 de 13 caractères (`YY`, neuf chiffres avec clé de contrôle et `CN`). Exemples inventés :

:::anatomy YY 48291736 7 CN
- YY | Préfixe YYpost
- 48291736 | Numéro de série (8 chiffres)
- 7 | Clé de contrôle UPU S10
- CN | Pays d'origine (Chine)
:::

| Numéro ou lien (inventé) | Ce que c'est |
| --- | --- |
| `YY482917367CN` | `YY` + 9 chiffres (clé valide) + `CN` : détecté aussitôt. |
| `YY482917360CN` | Mauvaise clé (`0` au lieu de `7`) : vérifie la saisie. |
| `http://www.yypostal.com/track.html?c=YY482917367CN` | Lien YYpost : Peek extrait le code et choisit YYpost. |

Espaces, tirets et minuscules sont ignorés. Le vendeur envoie le code par e-mail. Voir [formats de numéros](guide:tracking-number-formats).

## Que signifient les statuts YYpost

Le suivi YYpost renvoie des lignes en anglais depuis Shenzhen, export, vol via Hong Kong et douane jusqu'aux scans relayés de partenaires locaux ([GOFO](carrier:gofo), [iMile](carrier:imile), [EcoScooting](carrier:ecoscooting)) :

| YYpost affiche | Signification | Peek affiche |
| --- | --- | --- |
| `Has been put into storage` | Premier scan physique à Shenzhen. | « Pris en charge » |
| `create, Shipment order created` | Ordre créé par le partenaire local (ne fait pas reculer l'étape s'il y a d'autres scans). | « Étiquette créée » si isolé |
| `Has left the warehouse`, `Export customs clearance completed`, `Handover to airline`, `Flight departure`, `Flight arrival` | Départ de Shenzhen, export et vol international. | « En transit » |
| `Import clearance start`, `Waiting for import clearance` | Dédouanement en cours ou en attente. | « À la douane » |
| `Import customs clearance completed`, `Shipment been picked up by the destination partner`, `Package departed from sorting center` | Dédouané et en transit chez le partenaire local. | « En transit » |
| `Out of delivery` | En tournée locale (chez [EcoScooting](carrier:ecoscooting), la 1re ligne reste « En transit »). | « En livraison » |
| `Delivery Exception, …` / `Delivery Failed, Your shipment delivery attempt failed […]` | Tentative échouée du livreur local. | « Tentative de livraison » |
| `Address Corrected` | Adresse corrigée ; reprend sa route. | « En transit » |
| `Delivered` | Livré. | « Livré » |

Un avis iMile de date programmée garde l'étape précédente. **Horaires :** YYpost renvoie des heures locales sans fuseau ; Peek déduit le fuseau du lieu (ou scans voisins / pays / Pékin) et affiche ton fuseau ; les lignes EcoScooting sans code ni lieu utilisent l'heure de Madrid.

## Livraison en France et Belgique, douane UE et droits

**Qui livre sur place.** Le site YYpost ne nomme pas un transporteur unique pour la France ou la Belgique. Si la réponse YYpost donne un numéro de partenaire reconnu ([GOFO](carrier:gofo), [iMile](carrier:imile), [EcoScooting](carrier:ecoscooting), [PostNL](carrier:postnl)), Peek l'interroge ; sans numéro (ou avec un code postal S10), Peek interroge la poste du pays de destination ([La Poste / Colissimo](carrier:la-poste) en France, [bpost](carrier:bpost) en Belgique). Dans les deux cas, Peek bascule sur ce transporteur uniquement lorsqu'il a un scan au moins aussi récent que YYpost et si Peek peut lire son suivi, en gardant l'historique YYpost.

**Douane et TVA dans l'UE.** Aux achats hors UE s'ajoutent à la TVA un droit temporaire de **3 € par « article de marchandise »** jusqu'à 150 € (du 1er juillet 2026 jusqu'au 1er juillet 2028, IOSS compris) et les frais de gestion UE (*Union handling fee*) de **2 € par article**, quelle que soit la valeur (depuis le 1er novembre 2026). Selon *Your Europe*, « article de marchandise » regroupe même code et pays d'origine (deux t-shirts = 3 € ; t-shirt et pantalon = 6 €), perçus par le vendeur ou transporteur. Voir [colis en douane](guide:customs) et [colis de Chine](guide:tracking-from-china).

## Colis YYpost bloqué, en retard, perdu ou endommagé

**Introuvable ou en pause.** Vérifie les neuf chiffres entre `YY` et `CN`. Des pauses après vol ou douane sont normales ([suivi bloqué](guide:tracking-not-updating)). En cas de `Delivery Exception` ou `Delivery Failed`, préviens le vendeur et, s'il y a un numéro local, le livreur.

**Retard, perte ou « Livré » sans colis.** Contacte d'abord le **vendeur ou la plateforme** (`yypostal.com` n'affiche ni téléphone ni e-mail vérifié pour les destinataires). Selon *Your Europe*, dans l'UE le vendeur doit livrer sous **30 jours** dès la commande (sauf accord contraire) ; en retard, accorde un délai supplémentaire raisonnable puis tu peux annuler avec remboursement rapide (sans délai supplémentaire en cas de refus ou de date impérative annoncée avant). Le vendeur répond des dommages jusqu'à réception et doit prouver la livraison.

**Garantie légale UE.** Auprès d'un professionnel, une garantie gratuite d'au moins **2 ans** court dès la livraison (réparation/remplacement gratuit, ou réduction/remboursement ; 1re année présomption du défaut ; 1 an minimum sur accord pour l'occasion ; ventes entre particuliers exclues). Voir [livré mais non reçu](guide:delivered-not-received), [endommagé](guide:damaged-parcel), [perdu](guide:lost-parcel) et [retourné](guide:returned-to-sender).

## Suivre YYpost avec Peek

Colle `YY482917367CN` (inventé) ou le lien `yypostal.com/track.html?c=…` dans [Peek](/) : YYpost est détecté immédiatement. Tu peux aussi le choisir via « Changer » lors de l'ajout (ou « Changer de transporteur » ensuite, en cherchant `Yuanyou` ou `远邮`).

Peek interroge YYpost directement et affiche l'étape, jusqu'à 100 scans avec lieux dans ton fuseau horaire, le pays de destination et le numéro du partenaire lorsqu'il est reconnu ; il omet la référence vendeur, les liens POD, le poids, le nom du service et toute date estimée car le suivi YYpost n'en fournit pas. « Ouvrir le site YYpost » ouvre le colis sur `yypostal.com/track.html`. Tu peux activer des alertes pour chaque scan, les étapes clés ou la livraison seule. Peek ne modifie pas l'adresse et ne contacte pas le vendeur.

## Questions fréquentes sur YYpost

### Qu'est-ce que YYpost ?

**Shenzhen Yuanyou International Logistics Co., Ltd.** (`深圳市远邮国际物流有限公司`), un logisticien chinois exploitant des lignes colis et canaux postaux vers l'Europe (dont la France et la Belgique).

### Qui livre un colis YYpost en France ou en Belgique ?

Le site de YYpost ne nomme pas un transporteur unique pour la France ou la Belgique. Quand le suivi YYpost fournit un numéro de partenaire reconnu (ou via [La Poste / Colissimo](carrier:la-poste) en France ou [bpost](carrier:bpost) en Belgique sans numéro de partenaire), Peek bascule vers ce transporteur uniquement lorsqu'il publie un scan au moins aussi récent et si Peek peut le lire. Sinon, demande au vendeur.

### Pourquoi le suivi revient-il sur `create, Shipment order created` ?

Le partenaire local crée souvent son enregistrement après le départ de Shenzhen. Peek ignore cette ligne pour l'étape afin d'éviter un retour en arrière.

### Comment contacter YYpost pour un colis perdu ?

YYpost ne publie aucun contact destinataire vérifié sur son site public. Contacte le vendeur ou la plateforme où tu as commandé.

:::sources
- [YYpost : Accueil](http://www.yypostal.com/) – `深圳市远邮国际物流有限公司`, pays (dont France et Belgique), réseaux postaux
- [YYpost : Suivi](http://www.yypostal.com/track.html) – page officielle de suivi
- [YYpost : Contact](http://www.yypostal.com/aboutus/relation) – aucun contact destinataire vérifié
- [Commission européenne : EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € (≤ 150 €, jusqu'au 1er juillet 2028) et 2 € (depuis 1er novembre 2026)
- [Commission européenne : Guidance PDF](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € toute valeur ; 3 € avec IOSS
- [Your Europe : Expédition](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – 30 jours, délai supplémentaire, exceptions, dommages, 3 € par article
- [Your Europe : FAQ Expédition](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_fr.htm) – preuve de livraison
- [Your Europe : Garanties](https://europa.eu/youreurope/citizens/consumers/shopping/guarantees/index_fr.htm) – 2 ans, 1re année, occasion dès 1 an
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^YY\d{9}CN$` S10, lien, statuts (dont `Delivery Failed`), horloges locales, partenaires et La Poste / bpost
:::
