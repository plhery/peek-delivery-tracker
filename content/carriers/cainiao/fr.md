---
title: Cainiao suivi : numéros, statuts et qui contacter
description: Suivre un colis Cainiao venu d'AliExpress : à quoi ressemble le numéro, ce que veut dire chaque statut, où il t'attend en France et qui contacter s'il bloque.
slug: cainiao-suivi
published: 2026-10-11
updated: 2026-12-26
---

Cainiao est le groupe logistique d'Alibaba : il achemine à l'étranger les colis de vendeurs de plateformes comme AliExpress et, en France, il a aussi son propre réseau de livraison. Pour suivre ton colis, saisis son numéro sur [global.cainiao.com](https://global.cainiao.com/?lang=fr-FR), le site de suivi de Cainiao, qui ne suit que les colis Cainiao et AliExpress, ou colle-le dans le champ ci-dessus. Sur AliExpress, le numéro se trouve dans le suivi de ta commande : l'aide d'AliExpress, en anglais, indique « My Orders », puis la commande, puis « Tracking ».

## Numéro de suivi Cainiao : LP, CNG, DOFR ou numéro postal

Aucune page de Cainiao ne donne la forme des numéros LP, CNG, DOFR ou CNFR. Son site accepte jusqu'à 100 numéros à la fois, un par ligne, et prévient : « N'entrez pas de caractères autres que des lettres ou des chiffres. » L'exemple qu'il montre sur sa page de suivi est [un numéro postal](guide:tracking-number-formats) : deux lettres, neuf chiffres, puis HK. Les formes à connaître, avec des chiffres inventés :

| Numéro | À qui il appartient |
| --- | --- |
| `LP12345678901234` | LP et 14 chiffres : probablement Cainiao, sans certitude. |
| `CNG12345678900000` | CNG et 14 chiffres : Cainiao. |
| `DOFR1234567890123HD` | DOFR ou CNFR, 13 chiffres, puis HD : Cainiao. |
| `RR000000005CN` | Un numéro postal : le site de Cainiao suit cette forme, mais la poste aussi, ici [China Post](carrier:china-post). |
| `YT1234567890123456` | Pas Cainiao, mais [YunExpress](carrier:yunexpress). |

Le suivi de Cainiao reconnaît aussi d'autres formes, comme AP suivi de 14 chiffres. Quand un transporteur local prend le relais, son numéro peut apparaître sous le numéro principal. Aucune page de Cainiao ne dit où trouver le numéro hors d'AliExpress, ni ne parle de SMS aux destinataires : lis [où trouver son numéro de suivi](guide:find-tracking-number). Si le site répond « Le numéro de suivi n'est pas valide », c'est qu'il ne reconnaît pas ce que tu as saisi : vérifie le numéro. S'il n'affiche aucun suivi, Cainiao te demande de vérifier qu'il s'agit bien d'un colis Cainiao ou AliExpress.

## Suivi colis Cainiao : ce que veulent dire les statuts

Le site de Cainiao s'ouvre en anglais tant que tu n'as pas choisi une autre langue avec le bouton en haut à droite ; son interface existe entièrement en français. Peek affiche la plupart des scans en français, avec les mots de Cainiao, et les plus rares en anglais. Les principaux, dans l'ordre :

| Ce qu'affiche Cainiao, en anglais (et en français) | Ce que ça veut dire pour toi |
| --- | --- |
| `Shipment information received by warehouse electronically` (`Informations de livraison reçues par l'entrepôt par voie électronique`) | L'entrepôt du vendeur a reçu les données de ta commande. |
| `Warehouse packaging complete` | L'entrepôt du vendeur a emballé ta commande ; aucun transporteur ne l'a encore. |
| `Received by logistics company` (`Reçu par la société de logistique`) | Le premier scan d'un transporteur. |
| `Export customs clearance complete` (`Dédouanement d'export terminé`) | Dédouané à l'export, le colis poursuit sa route. |
| `Departed from departure country/region` (`A quitté le pays/région de départ`) | Il quitte le pays de départ. |
| `Import customs clearance started` (`Début du dédouanement d'importation`) | Il passe la douane à l'arrivée. |
| `Received by local delivery company` (`Reçu par la société de livraison locale`) | Remis au transporteur qui va te livrer, pas à toi. |
| `Out for delivery` (`En cours de livraison`) | En tournée de livraison. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` (`Échec de la tentative de livraison.Impossible de livrer dans la boîte aux lettres`) | Une tentative a échoué ; la raison suit la première phrase. |
| `Arrived at pick-up point. Package available for collection.` (`Arrivé au point de retrait. Colis prêt à être récupéré.`) | Il t'attend dans un point de retrait. |
| `Package delivered` (`Colis livré`) | Livré, ou retiré par toi au point de retrait. |
| `Delivery failed` (`Échec de la livraison`) | Après les tentatives, la livraison est classée en échec. |

`Carrier update` est un avis de Cainiao : le colis est en route. `Accepted for transportation by postal service` (`Accepté par le service postal`) veut dire qu'un partenaire postal prend le relais : ce n'est pas le premier scan du colis. `Delivery Carrier Accepted` veut dire que le transporteur local l'a. À l'arrivée au point de retrait, c'est le point qui signe, pas toi. Et `Processing delay at sorting center` (`Retard de traitement au centre de tri`) est un retard, pas une anomalie. `Shipment cancelled` (« Envoi annulé » dans Peek), en revanche, veut dire que l'ordre d'enlèvement du vendeur a été clos avant tout enlèvement : l'envoi est annulé et ne sera pas livré, et Peek affiche « À vérifier ».

Le centre d'aide de Cainiao explique en français ses grands statuts, avec deux faux amis. `En attente de prise en charge par le transporteur` : le transporteur a reçu le message et ira chercher le colis plus tard. Mais `Ramassage` et `En attente de ramassage` parlent de toi : le premier veut dire que le colis est en cours de livraison ou à l'agence locale et que tu peux planifier la livraison ou le retrait, le second qu'il attend au bureau de poste que tu viennes le chercher, ou qu'il est en route vers ce bureau. `Arrivée à destination` : il est dans ton pays mais doit encore être dédouané. `Non trouvé` : numéro incorrect, invalide ou expiré, ou colis pas encore accepté par le transporteur. Après la remise, les statuts de ta poste ou du transporteur local sont expliqués dans [les étapes du suivi d'un colis](guide:tracking-statuses).

## Cainiao livraison : consignes, points relais et livraison manquée

Cainiao dit assurer la livraison locale dans neuf pays et régions, sans les nommer ; sur une autre page, il cite l'Espagne, la France et la Pologne, où il a installé ses propres consignes. Sur fr.cainiao.com, un site destiné aux vendeurs, Cainiao France décrit un réseau actif « depuis près de trois ans », avec livraison porte-à-porte et « options de retrait » : plus de 500 consignes automatiques, 50 métropoles couvertes, des centres de tri à Paris et Lyon et des « partenaires 3PL » qu'il ne nomme pas. Ses pages ne nomment pas le transporteur qui livre ses colis en France.

En Belgique et en Suisse, aucune page de Cainiao ne nomme le transporteur qui livre. Après la remise, la page de suivi affiche ses coordonnées quand Cainiao les a. Mais en livraison économique, prévient l'`Avis de suivi` : « La livraison économique n'inclut pas le suivi du colis après remise au transporteur du pays/de la région de destination. » Pour connaître ce transporteur, demande au vendeur.

Cainiao France ne publie pour les destinataires ni nombre de tentatives, ni durée de garde en consigne ou en point de retrait, ni règle de signature. Le centre d'aide de Cainiao dit seulement que `Non livré` couvre un destinataire absent, une livraison reprogrammée ou reportée à ta demande et une adresse introuvable ; il conseille alors de demander au transporteur une nouvelle livraison ou d'aller chercher le colis. `Avisé`, `Première notification au destinataire` et `En attente de retrait` veulent dire que le colis t'attend. Va le chercher tout de suite, conseille Cainiao, sinon il risque de repartir chez l'expéditeur ; il ne donne aucun nombre de jours.

## Colis Cainiao non reçu, perdu ou bloqué : que faire

**Pas encore de suivi.** Selon la FAQ de Cainiao, le suivi s'actualise « au maximum 11 jours » après l'envoi ; si rien n'a bougé « 12 jours après l'expédition », tu peux contacter le vendeur. Les autres silences, pendant le vol ou à la douane, sont expliqués dans [le suivi d'un colis venu de Chine](guide:tracking-from-china).

**Bloqué dans ton pays.** Après `Arrivée à destination`, Cainiao explique en général un silence par le pays de destination, qui n'a pas transmis ses mises à jour, et suggère de demander au bureau de poste local. Une adresse ou un téléphone invalide peut aussi retarder le colis : la FAQ en français conseille alors de contacter « le partenaire de livraison du dernier kilomètre ». En douane, « Les destinataires doivent prendre contact avec les douanes pour coopérer avec le dédouanement. » Délais et frais de douane, pays par pays : [colis bloqué en douane](guide:customs). Voir aussi [pourquoi un suivi de colis ne bouge plus](guide:tracking-not-updating).

**Très en retard ou perdu.** Cainiao demande d'attendre la dernière date de livraison promise. Ensuite, pour une commande AliExpress, passe par « Aide », puis « Service client », ou par « Litiges et rapports » sur AliExpress. Aucune page de Cainiao ne propose de formulaire de réclamation aux destinataires : le remboursement passe par AliExpress ou le vendeur.

**Livré mais pas reçu.** Pour `Livré`, Cainiao conseille de contacter l'expéditeur ou le transporteur. Pour un colis AliExpress, sa page de suivi peut demander « L'avez-vous bien reçu ? », avec un lien vers son centre d'aide. AliExpress conseille d'attendre ou de demander à la poste locale ou au transporteur du pays. Étape par étape : [colis livré mais non reçu](guide:delivered-not-received).

**Renvoyé.** `Non réclamé` et `Terme de stockage expiré` veulent dire que personne n'a retiré le colis à temps, `Livraison non réussie` que l'adresse ou le téléphone n'était pas clair. Demande au vendeur ce qui se passe ensuite.

## Cainiao contact : téléphone et e-mail en France

Relevé le 9 octobre 2026, aucune page de Cainiao ne propose de canal réservé aux destinataires en France, en Belgique ou en Suisse. Il publie :

- **Cainiao France :** +33 9 70 01 80 12 et livraison@service.cainiao.com, « Lundi–Vendredi, 09:00–18:00 (UTC+2) », sur la page « Contactez-nous » de fr.cainiao.com. Ce site s'adresse aux vendeurs, ne dit pas que les destinataires peuvent s'en servir et ne donne pas le coût de l'appel.
- **E-mail :** cainiaoglobalcs@service.cainiao.com, sous « Customer Service » sur la page de contact anglaise de cainiao.com, sans dire qui il sert et sans téléphone.
- **Commandes AliExpress :** la même page renvoie au service client d'AliExpress, dont l'aide propose un « Online Service ».

Rien pour la Belgique et la Suisse : fr.cainiao.com ne couvre que la « France métropolitaine ». Commence donc par le vendeur ou AliExpress, puis par le transporteur nommé dans le suivi.

## Suivre un colis Cainiao avec Peek

[Peek](/) affiche ces colis sous le nom « AliExpress / Cainiao ». Il reconnaît d'emblée les numéros DOFR, CNFR, CNG, AP et CNBR ; pour les numéros LP, et d'autres références Cainiao comme CNUSUP ou CNMEX, il interroge Cainiao parmi les transporteurs probables. Pour un numéro postal saisi seul, Peek interroge la poste, et aussi Cainiao s'il finit par TY, MI, XX ou GO. Pour les autres numéros postaux, colle le lien de global.cainiao.com qui contient `mailNoList=` : il mène à Cainiao quel que soit le numéro. Les liens de track.cainiao.com et des commandes AliExpress ne sont pas reconnus.

AliExpress donne parfois déjà le numéro du transporteur qui livrera, par exemple un numéro SDA pour un colis vers l'Italie, alors que Cainiao a encore le colis. Pour certaines de ces formes, Peek interroge Cainiao en plus de ce transporteur. Si les deux connaissent le numéro, Peek range le colis sous « AliExpress / Cainiao », qui a les scans d'avant la frontière, et interroge aussi le transporteur qui livre pour le dernier kilomètre : ses scans rejoignent l'historique dès que son suivi connaît le colis.

Tant que tu gardes le colis ouvert, ou le jour de sa livraison avec les notifications activées, Peek vérifie le suivi jusqu'à toutes les 30 minutes, y compris quand le colis est en livraison (après une vérification qui échoue, il attend une heure) ; sinon toutes les heures. Il place chaque scan sur une carte et peut t'envoyer des notifications : « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Quand un autre transporteur prend le relais pour la livraison, Peek suit le rythme de celui qui livre le colis. Après deux jours sans nouvelles, ou après 12 heures si le colis en est encore à « Étiquette créée » ou à « Pris en charge », Peek ne vérifie plus que toutes les heures, et toutes les 6 heures après sept jours sans nouvelles sur « Étiquette créée ». Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison. Il affiche le statut, l'historique, le lieu d'un scan quand Cainiao en donne un, la livraison prévue sous forme de fourchette de dates quand elle existe, l'heure de livraison et le numéro du transporteur local quand Cainiao le publie. Il ne peut ni contacter Cainiao ni réclamer à ta place.

## Questions sur le suivi Cainiao

### Colis Cainiao, c'est quoi ?

Un colis acheminé par Cainiao, le groupe logistique d'Alibaba, fondé en 2013 et basé à Hangzhou, en Chine. Il transporte notamment les commandes AliExpress : Cainiao France cite AliExpress parmi ses clients.

### Combien de temps met un colis Cainiao pour arriver en France ?

Ça dépend de l'option choisie par le vendeur. Cainiao promet aux vendeurs, sans date pour ta commande, 5 à 10 jours calendaires en Premium vers des pays très demandés comme la Belgique, 10 à 18 jours en Standard vers les pays clés (7 au plus vite vers la France après l'enlèvement) et 20 à 45 jours en Economy.

### Cainiao livre-t-il le samedi ?

Cainiao ne le dit pas : aucune de ses pages ne donne de jours de livraison pour la France, la Belgique ou la Suisse. Seul Cainiao España annonce aux vendeurs des livraisons le week-end, dans les principales zones urbaines d'Espagne.

### Peut-on retirer un colis Cainiao en point relais ?

Parfois : Cainiao France propose des « options de retrait » en plus de la livraison à domicile et annonce plus de 500 consignes. Quand le colis t'attend, le suivi affiche `Arrivé au point de retrait. Colis prêt à être récupéré.` Cainiao ne dit pas combien de jours le colis y reste.

:::sources
- [Cainiao France : À propos de Cainiao](https://fr.cainiao.com/about-us.html) – réseau en France, AliExpress, contact
- [Cainiao France : Livraison express locale](https://fr.cainiao.com/local-express.html) – consignes, métropoles, partenaires 3PL
- [Cainiao : Suivi Global Express](https://global.cainiao.com/?lang=fr-FR) – Cainiao et AliExpress uniquement, exemple de numéro
- [Cainiao : Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4&lang=fr-FR) – lettres et chiffres, langue
- [Cainiao : Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i&lang=fr-FR) – statuts en français, retrait
- [Cainiao : FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp&lang=fr-FR) – délais, douane, retours, litiges
- [Cainiao : fichier de langue du suivi](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – Avis de suivi, messages
- [Cainiao : About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, neuf pays
- [Cainiao : Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – France, consignes
- [Cainiao : Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – délais
- [Cainiao : Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-mail, AliExpress, Hangzhou
- [Cainiao España : Entrega exprés local](https://es.cainiao.com/local-express.html) – week-end en Espagne
- [AliExpress : How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [AliExpress : I haven't received my parcel but it shows "Delivered".](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060071162&language=en) – livré mais non reçu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce que Peek affiche, `Shipment cancelled` après un ordre d'enlèvement clos
:::
