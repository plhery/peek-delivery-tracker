---
title: Suivi JETSPEED : numéros JSD, statuts et livraison
description: Suis un colis JETSPEED (捷速达) venu de Chine : format JSD, sens des statuts en anglais, douane et TVA en France, livraisons inscrites à l'avance et contact.
slug: suivi-jetspeed
published: 2026-12-05
updated: 2026-12-05
---

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) est un transitaire chinois fondé en 2012. Il achemine des colis d'e-commerce transfrontalier, de l'express international, du fret aérien et maritime et des envois entre la Chine continentale et Hong Kong, depuis ses centres de Shenzhen et de Shanghai. Pour suivre ton colis, colle son numéro `JSD` de 15 caractères dans le champ ci-dessus ou cherche-le sur [la page de suivi de JETSPEED](https://www.jetspeed-express.com/cms/c/orders), en chinois, avec un menu de langue qui propose le français. Peek affiche l'historique à ton heure et sépare les vrais scans des étapes que JETSPEED inscrit à l'avance.

## Numéro de suivi JETSPEED : à quoi il ressemble

Les numéros que Peek reconnaît comme JETSPEED commencent par `JSD`, suivi de douze chiffres : 15 caractères en tout. Avec des chiffres inventés :

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `JSD482917360514` | `JSD` et douze chiffres : le format habituel de JETSPEED. Peek reconnaît JETSPEED tout de suite. |
| `JSD48291736051` | Seulement onze chiffres après `JSD` : il en manque un. Vérifie le numéro. |
| Autre référence de l'expéditeur | De 6 à 40 lettres et chiffres : Peek ne la rattache pas à JETSPEED d'après sa forme, mais tu peux choisir JETSPEED toi-même (voir plus bas). |

Espaces, tirets et minuscules sont ignorés dans Peek. Sur le site de JETSPEED, tu peux chercher plusieurs numéros d'un coup en les séparant par un point-virgule (`;`).

**Où le trouver.** D'après [la page de suivi de JETSPEED](https://www.jetspeed-express.com/cms/c/orders), le numéro figure généralement sur le reçu d'expédition, l'avis d'envoi ou le détail de la commande sur le site marchand. Si le vendeur ne te l'a pas encore donné, vois [comment trouver son numéro de suivi](guide:find-tracking-number) et [les formats de numéros de suivi](guide:tracking-number-formats).

## Statuts de suivi JETSPEED expliqués

Le traceur de JETSPEED affiche des lignes en anglais, de la plus récente à la plus ancienne. Selon la ligne de transport, il utilise l'un de deux styles : des phrases complètes avec le code du pays de destination, ou des phrases courtes avec le centre de départ ou le pays entre crochets. Peek lit les deux :

| JETSPEED indique | Ce que cela veut dire pour toi | Peek affiche |
| --- | --- | --- |
| `Order information received by the carrier.` | L'expéditeur a transmis les données de la commande ; JETSPEED n'a pas encore scanné le colis. | « Étiquette créée » |
| `[Example Hub] The order information has been sent` | La même annonce sur les lignes à crochets. | « Étiquette créée » |
| `Consignment received at the local warehouse in …` | Premier scan physique : le colis entre dans un entrepôt du réseau JETSPEED. | « Pris en charge » |
| `[Example Hub] Consignment received at transit point` | Premier scan physique au centre de départ nommé entre crochets. | « Pris en charge » |
| `Export customs/release [Example]` | Dédouanement à l'export, en Chine, avant le départ. Ce n'est pas la douane française. | « En transit » |
| `Shipment is ready for transfer to the departure airport.`, `Shipment arrived at the departure airport cargo facility.`, `Shipment handed over to the air carrier at the departure airport.` | Prêt à partir pour l'aéroport, arrivé au terminal de fret, puis remis à la compagnie aérienne. | « En transit » |
| `Shipment departed the origin airport; international line-haul transit is in progress.` | Le vol international est parti (`Departure international airport` ou `In air transportation` sur les lignes à crochets). | « En transit » |
| `Shipment arrived at FR Airport` | Atterri dans le pays de destination, ici la France. D'autres pays apparaissent par leur code ou leur nom (`UNITED KINGDOM`) ; `Arrive at airport [Example]` sur les lignes à crochets. | « En transit » |
| `During the panel removal process` | À l'aéroport d'arrivée, le fret aérien est en cours de dépalettisation. | « En transit » |
| `The panel has been removed and is awaiting customs inspection.` | Sorti de sa palette, il attend le contrôle de la douane à l'importation. | « À la douane » |
| `Customs clearance is in progress`, `Inspection documents are being submitted`, `The customs clearance is in good condition` | Le dédouanement à l'importation est en cours dans le pays de destination. | « À la douane » |
| `Customs clearance pending: required paperwork not received.`, `Import clearance failed: insufficient documentation submitted.`, `Customs clearance failed: incomplete documentation provided.`, `Customs clearance delayed: incomplete shipping documents.` | La douane attend des documents qu'elle n'a pas reçus, ou le dédouanement s'est arrêté faute de documents. Le colis reste en douane, il n'est pas renvoyé. | « À la douane » |
| `Clearance in the destination country has been completed` | Dédouanement à l'importation terminé. | « En transit » |
| `Shipment arrived at the FR destination processing facility.`, `Arrival processing is in progress.`, `Destination processing completed.` | Reçu et traité au centre d'arrivée en France (certaines lignes nomment aussi un partenaire avant le pays). | « En transit » |
| `Shipment transferred to the carrier.` | Remis au transporteur qui livre dans le pays de destination. | « En transit » |
| `Shipment arrived at the local warehouse; inbound processing is in progress.`, `Shipment entered the local delivery network.` | Dans l'entrepôt puis le réseau de ce transporteur. | « En transit » |
| `Arrived at [France] warehouse, sorting in progress`, `Arrived at the delivery station …` | Trié à l'entrepôt en France ou à l'agence de livraison. | « En transit » |
| `Delivery has been scheduled with the carrier.` | La tournée est planifiée avec le transporteur local ; le livreur n'est pas encore parti. | « En transit » |
| `… Out for Delivery` | La tournée telle que la prévoit le trajet de JETSPEED. | étape inscrite à l'avance, pas un scan |
| `…,Delivered …` | La livraison telle que la prévoit le trajet de JETSPEED. | étape inscrite à l'avance, pas un scan |

**Heures.** JETSPEED écrit toutes les heures sans fuseau, à l'heure de Chine (Shenzhen, UTC+8), y compris pour les scans faits en France : en hiver, cela fait 7 heures d'avance sur Paris, Bruxelles ou Genève. Peek les lit à l'heure de Chine et les affiche dans le fuseau de ton appareil.

**Étapes inscrites à l'avance.** Le traceur de JETSPEED peut lister des étapes datées après le moment où tu le consultes. Et Peek ne compte pas comme des scans les lignes de tournée (`Out for Delivery`) ni de livraison (`Delivered`) de JETSPEED : il les traite comme des étapes écrites d'après le trajet prévu, même une fois leur date passée. Ton colis garde le statut de son dernier vrai scan, et ces étapes sont repliées en haut de l'historique (voir plus bas).

## Délais, livraison en France et douane

La [page des services de JETSPEED](https://www.jetspeed-express.com/cms/c/services) donne des délais de référence de **2 à 7 jours ouvrés** pour l'express international, **3 à 8 jours** pour le fret aérien, **le jour même ou le lendemain** entre le delta de la rivière des Perles et Hong Kong, et selon le calendrier de chaque ligne pour le maritime. Ils courent en général à partir de l'entrée en entrepôt et de l'enregistrement de la prise en charge, sans compter les jours fériés du pays de destination, les contrôles à la frontière ni les attentes dues au destinataire.

**Qui livre en France.** JETSPEED s'appuie sur un réseau d'agents en Asie du Sud-Est, au Moyen-Orient, en Europe et en Amérique, chargés du dédouanement à l'arrivée, de l'enlèvement au port ou à l'aéroport et de la coordination de la livraison finale. Sa page de présentation place en Europe les points RTM et HAM (Rotterdam et Hambourg) pour le dédouanement et la livraison, mais ni son site ni son traceur ne nomment le transporteur qui livre en France, et aucun numéro de suivi local n'y figure. À partir de `Shipment transferred to the carrier.`, le colis est entre les mains de ce transporteur : demande au vendeur lequel c'est et s'il existe un numéro local. Les passages, les avis et la durée de garde en bureau de poste ou en point relais sont ceux de ce transporteur ([livraison manquée](guide:missed-delivery)).

**Douane et TVA en France.** Selon la douane française, un colis venu d'un pays hors UE et reçu en **France métropolitaine** est soumis à la TVA dès le premier euro, et aux éventuels droits de douane si la commande dépasse 150 €. Depuis le 1er juillet 2026, un droit de douane forfaitaire de 3 € s'applique par catégorie d'article dans les colis jusqu'à 150 €, et depuis le 1er novembre 2026, des frais de traitement de 2 € par catégorie d'article, quelle que soit la valeur. Ces deux montants sont dus par la plateforme, le vendeur ou, le cas échéant, le transporteur, qui peuvent les inclure dans le prix ou te les demander plus tard ; la douane, elle, ne demande jamais à un particulier de les payer. S'y ajoutent :

- la TVA à l'importation, sauf si tu l'as déjà payée à l'achat ;
- les éventuels frais de dédouanement du transporteur : ce sont ses honoraires, sans lien avec ce que perçoit la douane.

Dans les **DOM**, la TVA s'applique si l'envoi dépasse 22 €, avec l'octroi de mer ; elle n'est provisoirement pas applicable en Guyane et à Mayotte. En **Belgique**, autre pays de l'UE, le même droit de 3 € et les mêmes frais de 2 € s'appliquent selon la Commission européenne. En **Suisse**, d'après l'OFDF, la TVA est de 8,1 % (2,6 % au taux réduit), les droits de douane et les montants de TVA inférieurs à 5 francs ne sont pas perçus, et La Poste comme les sociétés de courrier rapide facturent leurs propres frais de dédouanement. Plus de détails dans [colis bloqué en douane](guide:customs).

## Colis JETSPEED bloqué, introuvable ou pas arrivé

- **Introuvable sur le traceur.** Si JETSPEED ne connaît pas le numéro, son site affiche `未查询到对应订单，请确认您输入的单号无误。` (« Aucune commande trouvée, vérifie le numéro saisi »). Vérifie les douze chiffres après `JSD`. Si tu viens de commander, laisse un jour ou deux au vendeur pour remettre le colis à JETSPEED ; s'il n'apparaît toujours pas après deux jours, demande au vendeur de confirmer le numéro.
- **Bloqué sur `Order information received by the carrier.` ou `[…] The order information has been sent`.** Seules les données de la commande existent : personne n'a encore scanné le colis dans un entrepôt JETSPEED. Si rien ne bouge après quelques jours, demande au vendeur s'il l'a bien expédié.
- **Plusieurs jours sans nouvelles.** C'est courant pendant le vol international, la dépalettisation (`During the panel removal process`) ou le dédouanement à l'import. JETSPEED prévient que les contrôles à la frontière et les jours fériés peuvent retarder un peu ses mises à jour. Vois [pourquoi le suivi ne bouge plus](guide:tracking-not-updating) et [suivre un colis venu de Chine](guide:tracking-from-china).
- **Bloqué faute de documents.** `Customs clearance pending: required paperwork not received.` et `Import clearance failed: insufficient documentation submitted.` veulent dire que la douane attend des papiers. D'après JETSPEED, l'expéditeur doit en général fournir la facture commerciale, la liste de colisage et le mandat de dédouanement : préviens le vendeur pour qu'il les fournisse. La douane française rappelle qu'un colis bloqué se règle avec le transporteur, pas avec elle, et qu'une marchandise qui demande des documents reste bloquée jusqu'à la réception des documents demandés par le transporteur.
- **JETSPEED indique `Delivered`, mais tu n'as rien reçu.** Peek ne compte pas cette ligne comme un scan. Regarde la boîte aux lettres, chez les voisins et à la loge, puis demande au vendeur le nom du transporteur qui livre et son numéro de suivi.
- **Perdu, abîmé ou retourné.** Le vendeur est le client de JETSPEED : réclame au vendeur ou à la marketplace ; c'est à eux de se retourner contre le transporteur. Selon L'Europe est à vous, le commerçant est responsable des dommages de l'expédition à la réception et doit livrer dans les 30 jours, sauf autre délai convenu ; passé ce délai, signale-le-lui et accorde-lui un délai supplémentaire raisonnable. S'il ne livre toujours pas, tu peux mettre fin au contrat et être remboursé. Vois [colis indiqué livré mais non reçu](guide:delivered-not-received), [colis perdu](guide:lost-parcel), [colis endommagé](guide:damaged-parcel) et [colis retourné à l'expéditeur](guide:returned-to-sender).

## Service client et téléphone JETSPEED

Sur la [page de contact de JETSPEED](https://www.jetspeed-express.com/cms/c/contactus), consultée le 5 décembre 2026 :

- **Téléphone :** `（852）26681868` (`+852 2668 1868` depuis la France), du lundi au samedi de 9 h à 18 h. La page ne précise pas le fuseau horaire.
- **E-mail :** `jetspeed-express@126.com`, pour les demandes de solutions de transport et les questions de documents. Le formulaire du site ne fait qu'ouvrir ta messagerie avec un message adressé à cette adresse. JETSPEED dit répondre en général le jour même ou le jour ouvré suivant aux demandes reçues les jours ouvrés de 9 h à 18 h.
- **Centres :** Shenzhen (groupage, tri et export ; du lundi au samedi de 9 h à 18 h) et Shanghai (du lundi au vendredi de 9 h à 18 h), plus des agents à l'étranger joignables les jours ouvrés locaux.
- **Suivi en ligne :** [jetspeed-express.com/cms/c/orders](https://www.jetspeed-express.com/cms/c/orders), 24 h/24.

JETSPEED précise qu'il n'est pas nécessaire de le contacter pour consulter le suivi. Son site s'adresse aux entreprises qui expédient, pas aux destinataires : pour un achat en ligne, contacte d'abord le vendeur ou la marketplace. JETSPEED indique qu'un opérateur suit chaque colis en anomalie et donne des nouvelles sous un jour ouvré.

## Suivre un colis JETSPEED avec Peek

- **Un numéro `JSD` :** colle tes 15 caractères (par exemple `JSD482917360514`, inventé) dans [Peek](/), qui reconnaît JETSPEED aussitôt avec « Transporteur détecté ».
- **Un lien JETSPEED :** un lien `jetspeed-express.com/search_kuai_di/search/orderid/…` choisit aussi JETSPEED, quel que soit le format de la référence.
- **Une autre référence :** colle-la quand même, Peek suit plus de 5 500 transporteurs. Pour suivre chez JETSPEED une référence de 6 à 40 lettres et chiffres, touche « Changer » en ajoutant le colis (ou « Changer de transporteur » sur un colis déjà ajouté) et choisis JETSPEED dans « Tous les transporteurs » ; taper `Jetspeed Express` ou `捷速达` le trouve aussi.

Peek lit directement le traceur de JETSPEED et affiche l'étape (« Étiquette créée », « Pris en charge », « En transit » ou « À la douane »), chaque ligne dans l'anglais de JETSPEED, le lieu que nomme la ligne ou ses crochets, et le pays de destination quand la ligne du centre d'arrivée l'indique. Il lit les heures à l'heure de Chine et les affiche à la tienne. JETSPEED ne donne pas de date de livraison prévue, Peek non plus. Peek ne passe pas le relais au transporteur local de lui-même, car le traceur ne donne pas son numéro : si le vendeur te le donne, ajoute-le comme un autre colis.

Quand JETSPEED liste des étapes datées dans le futur sur son horloge, Peek les garde de côté jusqu'à leur heure. En haut de l'historique apparaît « D’autres sites affichent peut-être plus d’étapes, mais ce ne sont que des prévisions. » et, avec « Les voir », chaque étape grisée avec son jour (« Prévu pour lun 12 oct »), sans changer l'étape du colis ni déclencher d'alerte. Dès que JETSPEED liste une ligne de tournée ou de livraison, la mention devient « Le site de JETSPEED affiche tout le trajet à l’avance, livraison comprise. Ces étapes ne sont pas de vrais scans. » et celles dont l'heure est passée apparaissent comme « Inscrit à l’avance pour … ». S'il s'agit d'un `Delivered` et qu'aucun scan ne dit que le colis est arrivé, Peek écrit sous le statut : « JETSPEED affiche des estimations plutôt que de vrais scans. Pour toute question, contacte le vendeur ou JETSPEED. »

Tant que JETSPEED ne connaît pas ton numéro, Peek affiche « En attente de JETSPEED » et continue de vérifier. Si JETSPEED ne le connaît toujours pas après deux jours et qu'aucun service de suivi ne le trouve, Peek l'indique et précise qu'un colis venu de l'étranger peut mettre plusieurs jours à apparaître.

Peek vérifie le colis au plus toutes les 10 minutes quand tu l'as ouvert, et toutes les heures sinon. Après deux jours sans nouvelles (12 heures s'il est encore sur « Étiquette créée » ou « Pris en charge »), il passe à une vérification par heure, puis toutes les 6 heures après sept jours sans nouvelles sur « Étiquette créée ». Si seuls des services de suivi répondent, c'est toutes les heures, puis toutes les 3 heures après une journée sans changement. Quand les notifications du colis sont coupées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures.

Si un colis « Étiquette créée », « Pris en charge » ou « En transit » reste quatre jours sans nouveau scan, Peek signale le jour du dernier (« Aucune mise à jour depuis lun 12 oct »). Sauf sur « Étiquette créée », il ajoute la note « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. » et le lien « Demande de l’aide à JETSPEED », qui ouvre sa page de contact. Après trois semaines, la note devient « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. » Sur « Étiquette créée », dès le lendemain de l'étiquette, Peek indique plutôt « L’expéditeur ne l’a pas encore remis à JETSPEED. » « Ouvrir le site JETSPEED » ouvre ton colis sur le traceur de JETSPEED.

Tu peux choisir les alertes « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Peek suit seulement le statut de l'envoi : il ne peut contacter ni JETSPEED ni le vendeur à ta place.

## Questions fréquentes sur le suivi JETSPEED

### Qu'est-ce que JETSPEED (捷速达国际快运) ?

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) est un transitaire chinois fondé en 2012. Il a commencé par l'express entre le sud de la Chine et Hong Kong et propose aujourd'hui l'express international, le fret aérien et maritime, le transport Chine–Hong Kong et la logistique pour les vendeurs d'e-commerce transfrontalier. Ses numéros habituels comptent 15 caractères : `JSD` et douze chiffres.

### Pourquoi mon numéro JSD est-il introuvable chez JETSPEED ?

Le site de JETSPEED répond `未查询到对应订单，请确认您输入的单号无误。` quand le numéro n'est pas encore dans son système ou contient une faute de frappe. Vérifie qu'il y a exactement douze chiffres après `JSD` et, s'il n'apparaît toujours pas après deux jours, demande au vendeur.

### Qui livre les colis JETSPEED en France ?

Un transporteur local avec lequel travaille le réseau d'agents de JETSPEED en Europe, mais ni son site ni son traceur ne le nomment ni ne donnent son numéro de suivi. Demande au vendeur quel transporteur livre et s'il existe un numéro local ; tu pourras alors le suivre aussi dans Peek.

### Que faire si JETSPEED indique `Delivered` et que je n'ai rien reçu ?

Peek traite les lignes de tournée et de livraison de JETSPEED comme des étapes inscrites à l'avance, pas comme des scans : elles ne prouvent pas que le colis a été livré. Si rien n'est arrivé, demande au vendeur le nom du transporteur qui livre et son numéro de suivi, et réclame auprès du vendeur si le colis reste introuvable.

### Comment contacter JETSPEED ?

Pour un achat en ligne, contacte d'abord le vendeur ou la marketplace. La page de contact de JETSPEED donne le téléphone `（852）26681868` (`+852 2668 1868`, du lundi au samedi de 9 h à 18 h) et l'e-mail `jetspeed-express@126.com`.

:::sources
- [JETSPEED : 首页 (accueil)](https://www.jetspeed-express.com/) – nom de la société, création en 2012, express, fret aérien et maritime, transport Chine–Hong Kong, recherche de plusieurs numéros avec `;`
- [JETSPEED : 关于捷速达 (présentation)](https://www.jetspeed-express.com/cms/c/aboutus) – historique depuis 2012, clients vendeurs d'e-commerce, réseau d'agents en Europe (RTM/HAM), anomalies suivies sous un jour ouvré
- [JETSPEED : 运营项目 (services)](https://www.jetspeed-express.com/cms/c/services) – délais de référence (2 à 7 jours ouvrés, 3 à 8 jours, jour même ou lendemain), point de départ et exclusions, documents de dédouanement, recherche avec `;`
- [JETSPEED : 订单查询 (suivi)](https://www.jetspeed-express.com/cms/c/orders) – page de suivi, format `JSD` et douze chiffres, où trouver le numéro, retards dus aux contrôles ou aux jours fériés
- [JETSPEED : 联系我们 (contact)](https://www.jetspeed-express.com/cms/c/contactus) – téléphone `（852）26681868`, horaires, e-mail, formulaire, délai de réponse, centres de Shenzhen et Shanghai, agents à l'étranger, suivi sans contact
- [Douane française : Vous achetez sur internet](https://www.douane.gouv.fr/demarche/vous-achetez-sur-internet) – TVA dès le premier euro en métropole, DOM, droits au-delà de 150 €, honoraires des transporteurs
- [Douane française : Petits colis : ce qui change pour vos achats en ligne](https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne) – droit forfaitaire de 3 € et frais de traitement de 2 € par catégorie d'article, dus par les plateformes, vendeurs ou transporteurs, jamais réclamés aux particuliers par la douane
- [Douane française : Mon colis est bloqué](https://www.douane.gouv.fr/fiche/mon-colis-est-bloque) – s'adresser au transporteur, colis bloqué jusqu'à réception des documents
- [Commission européenne : EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de 3 € depuis le 1er juillet 2026 et frais de 2 € depuis le 1er novembre 2026 dans toute l'UE
- [OFDF : Réception de lettres et de paquets](https://www.bazg.admin.ch/fr/reception-de-lettres-et-paquets) – TVA suisse 8,1 % et 2,6 %, montants inférieurs à 5 francs non perçus, frais de dédouanement de La Poste et des sociétés de courrier
- [L'Europe est à vous : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – livraison sous 30 jours, responsabilité du commerçant jusqu'à la réception, fin du contrat en cas de retard
- [Universal Parcel Scraper : JETSPEED](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/jetspeed) – détection `JSD` et douze chiffres, liens, libellés anglais et leurs étapes, heure de Chine, tournée et livraison inscrites à l'avance, étapes datées dans le futur, message de numéro introuvable et lieux
:::
