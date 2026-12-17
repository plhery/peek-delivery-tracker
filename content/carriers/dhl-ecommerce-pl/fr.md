---
title: Suivi DHL eCommerce Pologne : statuts, retrait et aide
description: Suivez un colis DHL en Pologne : numéro de bordereau à 11 chiffres, signification des statuts DHL eCommerce, points DHL POP, consignes et réclamations.
slug: suivi-dhl-ecommerce-pologne
published: 2026-11-23
updated: 2026-11-23
---

DHL eCommerce Poland (anciennement DHL Parcel Polska) est le réseau national de colis de DHL en Pologne, qui livre les commandes des boutiques en ligne. Suivez un colis sur le site Mój DHL ou dans l’application Mój DHL avec son numéro de bordereau à 11 chiffres, ou collez-le dans le champ ci-dessus. DHL vous envoie un e-mail ou un SMS dès l’expédition du colis, avec le jour de livraison, le lieu et la tranche horaire prévue.

## Où trouver mon numéro de suivi DHL ?

DHL l’appelle le numéro de bordereau (numer listu przewozowego). Pour les colis nationaux, il compte 11 chiffres, uniquement des chiffres, dont le dernier est une clé de contrôle calculée à partir des dix autres : c’est ainsi que Peek distingue un bordereau DHL d’un numéro mal saisi.

| Numéro (inventé) | De quoi il s’agit |
| --- | --- |
| `14829173640` | 11 chiffres se terminant par la clé de contrôle : un numéro de bordereau. |
| `34829173642` | Également un numéro de bordereau. Ils ne commencent pas tous par le même chiffre : 1, 2 et 3 sont tous utilisés. |

Cherchez-le dans l’e-mail d’expédition de la boutique. Mój DHL permet de suivre plusieurs colis à la fois, et son menu propose aussi « Return your parcel » : les boutiques peuvent laisser leurs clients renvoyer un colis via l’application.

Aucun numéro ? Demandez à la boutique ou consultez [comment trouver votre numéro de suivi](guide:find-tracking-number).

Onze chiffres correspondent aussi aux numéros de colis de [GLS France](carrier:gls-fr), [GLS Allemagne](carrier:gls-de), [GLS Suisse](carrier:gls-ch) et [La Poste Suisse](carrier:swiss-post), et, s’ils commencent par un chiffre de 2 à 9, à ceux du transporteur tchèque [PPL](carrier:ppl). Si DHL indique que le numéro est erroné, vérifiez que l’e-mail de la boutique mentionne bien DHL.

## Signification des statuts de suivi DHL eCommerce Poland

Peek interroge Mój DHL pour obtenir le statut actuel en polonais si vous utilisez Peek en polonais, et en anglais dans les autres langues. En polonais, vous voyez les libellés polonais de DHL pour ces mêmes statuts. Voici les libellés anglais que reçoit Peek, dans l’ordre habituel :

| Ce qu’indique DHL | Ce que cela signifie pour vous |
| --- | --- |
| `Shipment preparation` | La boutique a créé l’étiquette ; DHL n’a pas encore le colis. |
| `Posted` | L’expéditeur a remis le colis à DHL. |
| `On its way` | Il circule dans le réseau DHL. |
| `Parcel redirected` | La livraison a été redirigée ; le colis reste en cours d’acheminement. |
| `For delivery` | Le livreur l’a pris en charge pour la livraison. |
| `Parcel has been delivered` | Livré. Certaines réponses indiquent simplement `Delivered`. |
| `Return to the Sender` | Le colis repart chez l’expéditeur. |
| `The parcel has returned to Sender` | Le retour est parvenu à l’expéditeur (ou `Delivered to the Sender`). |
| `The sender has requested the withdrawal of the shipment` | L’expéditeur a demandé à DHL de retirer l’envoi. |
| `Shipment disposed of` | DHL a procédé à la destruction ou à l’élimination du colis. |
| `The shipment is lost` | DHL considère le colis comme perdu. |

Lorsque DHL affiche l’historique des scans, chaque étape est libellée en polonais ou en anglais : `Przesyłka została nadana przez nadawcę w oddziale DHL.` (`The shipment has been dropped off at depot by the sender.`) lors du dépôt par l’expéditeur, `Przesyłka w transporcie do oddziału doręczającego.` (`The shipment is in transit to the delivery depot.`) en transit, `Przesyłka przekazana kurierowi do doręczenia` (`With delivery courier`) le jour de la livraison et `Przesyłka doręczona do Odbiorcy.` (`Delivered to customer.`) à la remise. Un colis envoyé vers un point DHL POP ou une consigne DHL BOX reçoit `Delivery in the way to the DHL Point`, puis `Shipment is waiting in …` avec l’adresse et les horaires du point, et Peek l’affiche sous « Prêt à être retiré ».

Pour un colis retiré par l’expéditeur, détruit ou perdu, il n’y a plus rien à attendre : Peek le signale comme « À vérifier ». Adressez-vous d’abord à la boutique, puis consultez la section sur les réclamations ci-dessous.

## Points DHL POP, consignes DHL BOX et modification de livraison

**Points relais et consignes.** DHL recense 24 000 lieux en Pologne pour déposer et retirer des colis : des points DHL POP et des consignes automatiques DHL BOX 24/7, dont 9 000 consignes automatiques. Les points POP se trouvent dans des stations-service, commerces et kiosques, notamment dans les magasins Żabka, ABC et Lewiatan. DHL livre aussi en point relais et en consigne le samedi, dans son service standard et sans frais supplémentaires.

**Modifier la livraison.** DHL indique que les destinataires peuvent modifier eux-mêmes la date ou l’adresse de livraison, gratuitement et sans passer par l’expéditeur. Dans Mój DHL, les options d’un colis permettent de le rediriger vers un point relais, de changer l’adresse de livraison, de refuser le colis, d’appeler ou de localiser le livreur et de récupérer le code PIN du colis. Le menu principal comporte aussi « Redirect parcel ».

## Colis DHL en retard, perdu ou endommagé

**Aucune mise à jour.** `Shipment preparation` signifie que la boutique a créé une étiquette et que DHL n’a pas encore le colis : demandez à la boutique quand elle compte le remettre. Pour des délais plus longs sans nouvelles, voir [un suivi qui ne se met pas à jour](guide:tracking-not-updating).

**En retard, perdu ou endommagé.** Pour un achat en ligne, commencez par la boutique. Selon Your Europe, le vendeur est responsable de tout dommage subi par la marchandise depuis l’expédition jusqu’à la réception, et doit livrer sous 30 jours sauf accord différent. Si rien n’arrive, relancez le vendeur en lui donnant un délai supplémentaire raisonnable ; s’il ne le respecte pas non plus, vous pouvez résilier le contrat et obtenir un remboursement.

**Réclamations auprès de DHL.** DHL24, le portail en ligne de DHL eCommerce Poland, propose un formulaire de réclamation (« Zgłoszenie reklamacji / dyspozycji ») demandant le numéro d’étiquette ou le numéro d’ordre de transport. Livré mais introuvable ? Consultez [colis livré mais non reçu](guide:delivered-not-received).

## Service client et réclamations DHL Pologne

- **Dans Mój DHL :** le menu propose « Contact us » et « Make a complaint », en polonais ou en anglais.
- **Sur DHL24 :** le formulaire de réclamation mentionné ci-dessus.
- **Qui contacter en premier :** la boutique, qui a choisi DHL et répond de votre commande jusqu’à sa réception.

> Un SMS vous demandant de payer un supplément pour un colis peut être une arnaque. Le CSIRT NASK, l’une des équipes nationales polonaises de cybersécurité, met en garde contre des messages se faisant passer pour des transporteurs et menant vers un faux formulaire de paiement destiné à voler vos données bancaires. Ne cliquez pas sur le lien : saisissez vous-même le numéro dans Mój DHL ou Peek. Transférez le SMS entier, lien compris, gratuitement au 8080, et si vous avez déjà saisi vos coordonnées bancaires, appelez aussitôt votre banque.

## Suivre un colis DHL eCommerce Poland avec Peek

Pour un numéro à 11 chiffres, [Peek](/) interroge simultanément les transporteurs probables (GLS France, GLS Allemagne, GLS Suisse, PostLogistics de La Poste Suisse et DHL eCommerce Poland, ainsi que PPL si le numéro commence par un chiffre de 2 à 9 et, pour les utilisateurs en Pologne, GLS Pologne en plus) et affiche « DHL eCommerce Poland a ce colis. » lorsque seul DHL reconnaît le numéro. Si un réseau GLS le reconnaît aussi, sélectionnez DHL eCommerce Poland via « Changer » ; choisi ainsi, d’autres numéros de 11 à 34 lettres et chiffres fonctionnent également. Les numéros Allegro Delivery commençant par `AD` sont refusés, car Allegro les suit lui-même, et les codes `JJD` vont vers DHL Allemagne (`JJD000090` suivi de 14 à 16 chiffres vers DHL eCommerce Pays-Bas) sauf si vous choisissez DHL eCommerce Poland. Les liens de mojdhl.pl (`paczki=`) et sprawdz.dhl.com.pl (`sn=`) fonctionnent ; un lien dhl.com avec `tracking-id=` est lu comme DHL Allemagne, saisissez donc plutôt le numéro.

Peek lit le statut actuel depuis Mój DHL en polonais ou en anglais, comme indiqué ci-dessus, et l’historique des scans depuis sprawdz.dhl.com.pl en anglais, quelle que soit la langue de Peek. Chaque scan comporte le libellé anglais de DHL (`The shipment is in transit to the delivery depot.`, par exemple), le lieu indiqué par DHL et l’heure locale sur place. Lorsque l’historique ne peut pas être lu, Peek n’affiche que le statut actuel (`Parcel has been delivered` en anglais, par exemple), daté du moment où Peek l’a constaté, sauf pour les colis livrés et retournés qui conservent l’horodatage de DHL. Dans les deux cas, il ajoute le jour de livraison prévu (avec le créneau horaire lorsque DHL le fournit), l’expéditeur (en général la boutique) et l’heure de livraison. Un numéro couvrant plusieurs colis ne peut pas être suivi ainsi. Peek n’affiche ni le code PIN de retrait (à récupérer dans Mój DHL) ni le nom du signataire.

Peek vérifie au maximum une fois par heure, y compris le jour de la livraison, attend 2 heures après une vérification échouée (une actualisation manuelle attend le même délai ; via les services de suivi seuls, toutes les heures et toutes les 3 heures après un jour sans nouvelle), et vérifie toutes les 6 heures après sept jours sans nouvelles à l’étape « Étiquette créée ». Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison.

Si quatre jours passent sans nouvelle mise à jour alors que le colis reste sur « Étiquette créée », « Pris en charge » ou « En transit », Peek affiche « Aucune mise à jour depuis quatre jours » (ou « Aucune mise à jour depuis … »), et une fois passé « Étiquette créée », accompagné du message « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. » et du lien « Demande de l’aide à DHL eCommerce Poland ».

Peek peut vous envoyer des notifications pour « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Il ne peut ni rediriger le colis ni contacter DHL ou la boutique à votre place.

## Questions sur le suivi DHL en Pologne

### Puis-je modifier l’adresse ou le jour de livraison d’un colis DHL ?

Oui. DHL indique que les destinataires peuvent changer eux-mêmes la date ou l’adresse de livraison, gratuitement et sans contacter l’expéditeur. Dans Mój DHL, vous pouvez aussi rediriger le colis vers un point DHL POP.

### Où puis-je retirer un colis DHL en Pologne ?

Dans un point DHL POP ou une consigne DHL BOX 24/7. DHL en compte 24 000, avec des points POP dans des stations-service, commerces et kiosques tels que Żabka, ABC et Lewiatan.

### Qu’est-ce qu’un colis DHL eCommerce ?

Un colis national envoyé par une boutique en ligne et acheminé par DHL eCommerce Poland, anciennement DHL Parcel Polska. Il est livré par coursier ou déposé en point DHL POP ou en consigne DHL BOX.

### Puis-je suivre un colis Allegro Delivery avec DHL ?

Non, pas ici. Allegro assure lui-même le suivi des colis Allegro Delivery ; Peek n’accepte donc pas leurs numéros en `AD` : suivez-les chez Allegro.

:::sources
- [DHL eCommerce Poland : Mój DHL tracking](https://mojdhl.pl/tracking) – page et application de suivi, numéro de bordereau à 11 chiffres pour les colis nationaux, menu (contact, réclamation, redirection, retour), options d’un colis (redirection vers un point, changement d’adresse, refus, livreur, PIN), plusieurs numéros à la fois
- [DHL24 : portail DHL eCommerce Poland](https://dhl24.com.pl/) – alertes par e-mail et SMS, modifications gratuites de date ou d’adresse, 24 000 points et consignes, types de points POP, retours dans Mój DHL
- [DHL : DHL eCommerce ma już 9 tys. automatów DHL BOX 24/7](https://www.dhl.com/pl-pl/home/prasa/prasa-archiwum/2026/dhl-ecommerce-ma-juz-9-tys-automatow-dhl-box-24-7-paczka-coraz-czesciej-czeka-po-drodze.html) – 9 000 consignes DHL BOX 24/7 parmi les points DHL POP, livraisons en point relais et en consigne le samedi dans le service standard, sans frais supplémentaires
- [DHL24 : Zgłoszenie reklamacji / dyspozycji](https://dhl24.com.pl/pl/claim/disposition/create.html) – formulaire de réclamation, numéro d’étiquette ou d’ordre de transport
- [DHL24 : Wyślij paczkę](https://dhl24.com.pl/pl/paczka.html) – points DHL POP chez Żabka, ABC et Lewiatan, DHL BOX 24/7
- [Your Europe : Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – responsabilité du vendeur jusqu’à la livraison, 30 jours, délai supplémentaire, remboursement
- [CSIRT NASK : oszustwo na „przesyłkę”](https://www.gov.pl/web/baza-wiedzy/uwaga-csirt-nask-ostrzega-w-okresie-przedswiatecznej-goraczki-zakupowej-wraca-popularne-oszustwo-na-przesylke) – faux SMS de transporteurs, formulaire de paiement, 8080, banque
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce que lit Peek : 11 chiffres et clé de contrôle, libellés de statuts et de scans et langue demandée par Peek, Allegro Delivery
:::
