---
title: Suivi Qilin International (QLGJ) : numéros QL…YQ et statuts
description: Suis un colis Qilin International (琪林国际物流) venu de Chine : format QL…YQ, sens des statuts, relais DHL en Europe, douane en France et contact.
slug: suivi-qilin-international
published: 2026-12-06
updated: 2026-12-06
---

Qilin International (QLGJ, 广州市琪林国际物流有限公司) est un logisticien chinois de l'e-commerce transfrontalier : petits colis, express international, fret aérien et maritime, transport terrestre, entreposage et envois Amazon FBA dédouanés taxes comprises, à côté de canaux postaux comme China Post et PostNL. Pour suivre ton colis, colle son numéro `QL…YQ` de 17 caractères dans le champ ci-dessus. Peek interroge directement le traceur de Qilin International, affiche en anglais les lignes chinoises qu'il connaît et suit le transporteur qui prend le relais quand Qilin donne un numéro que Peek reconnaît.

## Numéro de suivi Qilin International : à quoi il ressemble

Un numéro Qilin International fait 17 caractères : `QL`, treize chiffres et `YQ`. Avec un exemple inventé :

:::anatomy QL 4829173605142 YQ
- QL | Le préfixe de Qilin International (`琪林`, Qi Lin)
- 4829173605142 | Treize chiffres : le numéro de l'envoi
- YQ | Le suffixe
:::

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `QL4829173605142YQ` | Le format de Qilin International : Peek le reconnaît aussitôt, à sa forme. |
| `QL482917360514YQ` | Douze chiffres seulement entre `QL` et `YQ` : il en manque un. Vérifie le numéro. |
| Une autre référence de l'expéditeur | De 6 à 40 lettres et chiffres : tu peux choisir Qilin International toi-même (plus bas). |

Espaces, tirets et minuscules ne comptent pas dans Peek.

**Où le trouver.** Le vendeur donne le numéro `QL…YQ` dans l'e-mail d'expédition ou sur la page de ta commande. Sinon, consulte [comment trouver ton numéro de suivi](guide:find-tracking-number) et [les formats de numéros de suivi](guide:tracking-number-formats).

## Statuts de suivi Qilin International expliqués

Le traceur de Qilin International (une plateforme Hualei) mêle des lignes de tri et de vol en anglais, des avis en chinois et, sur les lignes européennes, des scans recopiés de [DHL](carrier:dhl). Peek affiche en anglais les lignes chinoises qu'il connaît et lit chaque ligne ainsi :

| Qilin International indique | Ce que ça veut dire pour toi | Peek affiche |
| --- | --- | --- |
| Un avis de données reçues, ou le préavis d'un partenaire français annonçant que l'expéditeur prépare le colis | Avant le premier scan à Shenzhen : seules les données existent. | « Étiquette créée » |
| `Inbound in sorting center` | Premier scan au centre de tri de Shenzhen. | « Pris en charge » |
| `SZX, START SITE TRANSPORT SHIPMENT`, `exit customs clearance complete`, `Domestic customs clearance completed` | Départ vers l'aéroport et dédouanement à l'export en Chine. | « En transit » |
| `Wait for a flight`, `Cargo handed over to the airline`, `抵达航司已起飞` (remis à la compagnie, vol parti), `The flight has taken off` | En attente d'un vol, remis à la compagnie aérienne, décollage. | « En transit » |
| `Arrived at … Airport`, `航班已抵达` (vol arrivé) | Atterrissage à l'aéroport de destination. | « En transit » |
| `Arrived at customs clearance warehouse` | À l'entrepôt de dédouanement à l'import. | « À la douane » |
| `Customs clearance completed`, `清关完成，中转德国中` (dédouané, en route vers l'Allemagne) | Dédouanement à l'import terminé. | « En transit » |
| `抵达德国，已交服务商` (arrivé en Allemagne, remis au transporteur qui livre) | Remis à DHL en Allemagne, pas livré chez toi. | « En transit » |
| `The instruction data for this shipment have been provided by the sender to DHL electronically` | Copie DHL : DHL a reçu les données du colis. | « Étiquette créée » pour la ligne ; le colis reste « En transit » |
| `The international shipment has been processed in the parcel center of origin` (ou `in the export parcel center`) | Copie DHL : traité dans un centre colis en Allemagne. | « En transit » |
| `The shipment will be transported to the destination country/destination area and, from there, handed over to the delivery organization.` | DHL l'achemine vers le pays de destination et l'y remet à l'organisation qui livre. | « En transit » |

`Estimated departure is …` et `Estimated arrival date is …` donnent le jour prévu du vol réservé : des prévisions, pas des mouvements. Peek les affiche sans changer l'étape du colis.

**Heures.** Les lignes situées en Chine (lieu écrit en chinois, Shenzhen, Shanghai, Guangzhou, China ou `CN`) ou sans lieu sont à l'heure de Pékin (UTC+8, 7 heures de plus qu'à Paris en hiver) et Peek les convertit à ton heure. Les lignes situées à l'étranger, comme l'arrivée à l'aéroport, gardent l'heure locale affichée, faute de fuseau. Les copies DHL sont lues à l'heure de la ville nommée, sinon de l'Allemagne ou du pays de destination.

## Services, relais DHL, livraison en France et douane

D'après le site de Qilin International (`qlgj168.com`), ses produits comprennent l'express TNT et DHL, les petits colis [China Post](carrier:china-post) (recommandés ou ordinaires, EUB et EMS) et [PostNL](carrier:postnl), des lignes dédiées et l'aérien avec livraison finale (`空派`).

**Qui livre en France.** Sur les lignes européennes vues par Peek, le colis est dédouané à l'arrivée, passe par l'Allemagne et y est remis à DHL, qui l'achemine vers le pays de destination et le remet à l'organisation qui livre. Un préavis d'un partenaire français est déjà apparu avant le premier scan à Shenzhen, mais ni le site de Qilin ni son traceur ne nomment le transporteur qui livre en France. Si le traceur donne son numéro, Peek le suit (plus bas) ; sinon, demande au vendeur quel transporteur livre et s'il existe un numéro local. Les passages, les avis et la garde en point relais sont ceux de ce transporteur ([livraison manquée](guide:missed-delivery)).

**Douane et TVA en France.** Selon la douane française, un colis venu d'un pays hors de l'UE et reçu en **France métropolitaine** est soumis à la TVA dès le premier euro, et aux éventuels droits de douane au-delà de 150 €. Jusqu'à 150 €, un droit forfaitaire de 3 € par catégorie d'article s'applique depuis le 1er juillet 2026 ; depuis le 1er novembre 2026 s'y ajoutent des frais de traitement de 2 € par catégorie d'article, quelle que soit la valeur. Ces deux montants sont dus par la plateforme, le vendeur ou, le cas échéant, le transporteur : compris dans le prix ou demandés plus tard, ils ne sont jamais réclamés aux particuliers par la douane. À part :

- la TVA à l'importation, que le transporteur te demande, dans certains cas, à la réception du colis ;
- les éventuels frais de dédouanement du transporteur : ses honoraires, sans lien avec ce que perçoit la douane.

Dans les **DOM**, la TVA s'applique au-delà de 22 €, avec l'octroi de mer ; elle n'est provisoirement pas applicable en Guyane et à Mayotte. En **Belgique**, comme dans toute l'UE, le même droit de 3 € jusqu'à 150 € et les mêmes frais de 2 € s'appliquent, selon la Commission européenne. En **Suisse**, selon l'OFDF, la TVA est de 8,1 % (2,6 % au taux réduit), les droits et la TVA inférieurs à 5 francs ne sont pas perçus, et La Poste comme les sociétés de courrier rapide facturent leurs propres frais de dédouanement. Plus de détails dans [colis bloqué en douane](guide:customs).

## Colis Qilin International bloqué, introuvable ou en retard

- **Introuvable.** Vérifie les treize chiffres entre `QL` et `YQ`. Tant que les données du vendeur ne sont pas arrivées chez Qilin, son traceur ne connaît pas le numéro ; après deux jours, demande au vendeur de le confirmer.
- **Bloqué sur `Wait for a flight` ou `Arrived at customs clearance warehouse`.** L'attente d'un vol, les longs trajets et le dédouanement en Europe peuvent laisser le suivi muet plusieurs jours. Consulte [pourquoi le suivi ne bouge plus](guide:tracking-not-updating) et [suivre un colis venu de Chine](guide:tracking-from-china).
- **Plus rien après `抵达德国，已交服务商`.** Le colis est chez DHL : les scans suivants sont les siens, puis ceux du transporteur qui livre. Si rien ne vient pendant plusieurs jours, demande au vendeur le numéro de ce transporteur.
- **Bloqué en douane en France.** La douane demande de ne pas s'adresser à elle mais au transporteur chargé de l'acheminement et des formalités, qui connaît la situation de l'envoi. Un colis qui exige des documents reste bloqué jusqu'à ce que le transporteur les reçoive. La douane ne te demandera jamais de payer par SMS ou e-mail.
- **Livré mais pas reçu, perdu, endommagé ou retourné.** Contacte le vendeur ou la marketplace : ce sont eux qui ont le contrat avec Qilin et qui réclament au transporteur. Selon L'Europe est à vous, le commerçant répond des dommages de l'expédition à la réception et doit livrer sous 30 jours, sauf autre délai convenu ; sinon, signale-le-lui et accorde-lui un délai supplémentaire raisonnable ; s'il ne livre toujours pas, tu peux mettre fin au contrat et être remboursé. Consulte [livré mais pas reçu](guide:delivered-not-received), [colis perdu](guide:lost-parcel), [colis endommagé](guide:damaged-parcel) et [retour à l'expéditeur](guide:returned-to-sender).

## Contacter Qilin International

Sur le site de Qilin International (`qlgj168.com`), consulté le 6 décembre 2026 :

- **Service client :** la page 客服中心 (centre de service client) et le bas de chaque page donnent un seul numéro, présenté comme le numéro national du service client (全国统一客服电话) : `13622809342` (`+86 136 2280 9342` depuis la France). Ni horaires ni adresse e-mail.
- **Suivi en ligne :** `www.qlgj168.com:8082/trackIndex.htm`, en chinois.

Le site s'adresse aux entreprises qui expédient : pour un achat en ligne, contacte d'abord le vendeur.

## Suivre un colis Qilin International avec Peek

- **Un numéro `QL…YQ` :** colle tes 17 caractères (par exemple `QL4829173605142YQ`, inventé) dans [Peek](/), qui reconnaît Qilin International aussitôt avec « Transporteur détecté ».
- **Une autre référence :** colle-la quand même, Peek suit plus de 5 500 transporteurs. Pour la suivre chez Qilin International, touche « Changer » en ajoutant le colis (ou « Changer de transporteur » sur un colis déjà ajouté) et choisis Qilin International dans « Tous les transporteurs » ; taper `QLGJ` ou `琪林国际` le trouve aussi.

Peek lit directement le traceur de Qilin International et affiche l'étape (« Étiquette créée », « Pris en charge », « En transit » ou « À la douane »), l'historique avec les lieux, le pays de destination et, quand Qilin les donne, le transporteur qui livre et son numéro. Un numéro DHL va à DHL ; un autre, au transporteur dont Peek reconnaît le format sans hésiter, ou à la poste du pays de destination pour un numéro postal international, dès que ce transporteur montre ses propres scans récents. La carte indique par exemple « Livraison par DHL », ou « Annoncé à DHL, pas encore reçu » tant que DHL connaît le colis sans l'avoir scanné. Le traceur ne donne pas de date de livraison prévue, Peek non plus. « Ouvrir le site Qilin International » ouvre ton colis sur le traceur de Qilin.

Tant que Qilin ne liste aucun scan pour ton numéro, Peek affiche « En attente de Qilin International » et continue de vérifier. Après deux jours sans le trouver, il affiche « Numéro de suivi à vérifier » et « Après deux jours, le transporteur ne connaît toujours pas ce numéro. Vérifie-le, choisis un autre transporteur ou supprime le colis. »

Peek vérifie le colis au plus toutes les 10 minutes quand tu l'as ouvert, et toutes les heures sinon. Après deux jours sans nouvelles (12 heures sur « Étiquette créée » ou « Pris en charge »), il le vérifie toutes les heures, puis toutes les 6 heures après sept jours sur « Étiquette créée ». Si seuls des services de suivi répondent, c'est toutes les heures, puis toutes les 3 heures après une journée sans changement. Quand les notifications du colis sont coupées et que personne n'a ouvert Peek ni son lien depuis une heure, c'est toutes les 6 heures.

Si un colis « Étiquette créée », « Pris en charge » ou « En transit » reste quatre jours sans nouveau scan, Peek signale le jour du dernier (« Aucune mise à jour depuis lun 12 oct »). Sauf sur « Étiquette créée », il ajoute « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. » et le lien « Demande de l’aide à Qilin International », vers sa page de service client (« Demande de l’aide à DHL » une fois que Peek suit DHL). Après trois semaines, la note devient « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. » Sur « Étiquette créée », dès le lendemain de l'étiquette, Peek indique plutôt « L’expéditeur ne l’a pas encore remis à Qilin International. »

Tu peux choisir les alertes « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Peek suit seulement le statut de l'envoi : il ne peut ni rediriger ton colis ni contacter Qilin International à ta place.

## Questions fréquentes sur le suivi Qilin International

### Qu'est-ce que Qilin International (QLGJ) ?

Qilin International (**广州市琪林国际物流有限公司**) est un logisticien chinois de l'e-commerce transfrontalier : petits colis, express, fret aérien et maritime, entreposage.

### À quoi ressemble un numéro de suivi Qilin International ?

Il fait 17 caractères : `QL`, treize chiffres et `YQ` (par exemple `QL4829173605142YQ`, inventé). Peek le reconnaît comme Qilin International dès que tu le colles.

### Qui livre un colis Qilin International en France ?

Sur les lignes européennes, Qilin remet le colis à DHL en Allemagne, et DHL le remet dans le pays de destination à l'organisation qui livre. Si Peek reçoit un numéro qu'il reconnaît, il suit ce transporteur ; sinon, demande au vendeur qui livre en France.

### Pourquoi `Estimated departure is …` ne change-t-il pas l'étape de mon colis ?

Cette ligne, comme `Estimated arrival date is …`, donne le jour prévu d'un vol réservé, pas un mouvement. Peek garde l'étape du scan précédent jusqu'à ce que le vol parte.

### Comment contacter Qilin International ?

Pour un achat en ligne, contacte d'abord le vendeur. Le site de Qilin donne un seul numéro de service client : `13622809342` (`+86 136 2280 9342` depuis la France).

:::sources
- [Qilin International : 首页 (accueil)](http://www.qlgj168.com/) – nom de la société, services, FBA, lignes dédiées, TNT, DHL, China Post, PostNL, numéro du service client
- [Qilin International : 公司介绍 (présentation)](http://www.qlgj168.com/about.aspx) – aérien avec livraison, transport terrestre, entreposage
- [Qilin International : 客服中心 (service client)](http://qlgj168.com/kfzx.aspx) – numéro `13622809342`
- [Douane française : Vous achetez sur internet](https://www.douane.gouv.fr/demarche/vous-achetez-sur-internet) – TVA dès le premier euro, droits au-delà de 150 €, taxes demandées par le transporteur, honoraires, DOM
- [Douane française : Petits colis : ce qui change pour vos achats en ligne](https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne) – droit de 3 € et frais de 2 € par catégorie d'article, redevables, jamais réclamés aux particuliers
- [Douane française : Mon colis est bloqué](https://www.douane.gouv.fr/fiche/mon-colis-est-bloque) – s'adresser au transporteur, documents, pas de paiement par SMS ou e-mail
- [Commission européenne : EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de 3 € depuis le 1er juillet 2026, frais de 2 € depuis le 1er novembre 2026
- [OFDF : Réception de lettres et de paquets](https://www.bazg.admin.ch/fr/reception-de-lettres-et-paquets) – TVA suisse, montants inférieurs à 5 francs, frais de dédouanement
- [L'Europe est à vous : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – livraison sous 30 jours, responsabilité du commerçant, fin du contrat
- [Universal Parcel Scraper : Qilin International](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/qlgj) – format `QL…YQ`, traceur Hualei, lignes et étapes, copies DHL, vols prévus, heures, relais, page d'aide
:::
