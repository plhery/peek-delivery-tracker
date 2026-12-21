---
title: Suivi de colis qui ne bouge plus : pourquoi et que faire ?
description: Suivi de colis bloqué en transit depuis des jours ? Causes normales, délais chez bpost, Mondial Relay, Colis Privé et La Poste suisse, et quand agir.
slug: suivi-colis-ne-bouge-plus
picture: Un calendrier aux jours barrés, une ligne de progression arrêtée à mi-chemin et Pip qui attend, l'air de s'ennuyer.
published: 2026-10-09
updated: 2026-11-27
---

Un suivi de colis qui ne bouge plus veut en général dire que le colis n'a pas encore été scanné au centre suivant, pas qu'il est bloqué ou perdu. Les transporteurs scannent dans les centres de tri et aux frontières, pas sur la route : un week-end, un vol, la douane ou un changement de transporteur peuvent laisser plusieurs jours de silence. Avant la date prévue, attends ; passé le délai du transporteur (chez [bpost](carrier:bpost), au moins 5 jours ouvrables vers un pays voisin ou 10 au-delà ; chez [La Poste suisse](carrier:swiss-post), plus de deux jours de retard sur le délai habituel ; chez [Mondial Relay](carrier:mondial-relay) en Belgique, au-delà des 3 à 6 jours ouvrés moyens), écris d'abord au vendeur : c'est lui qui a le contrat avec le transporteur.

## Pourquoi le suivi de mon colis ne bouge plus ?

Le suivi montre des scans, pas des déplacements, et plusieurs choses peuvent les espacer :

- **Les week-ends et les jours fériés.** On compte en jours ouvrables ou ouvrés : Vinted, par exemple, ne compte ni les week-ends ni les jours fériés dans ses jours ouvrés, et [GLS](carrier:gls-fr) livre en France du lundi au vendredi, entre 8 h et 18 h. Les jours sans service autour de Noël sont listés dans [les dates limites d'envoi des fêtes](guide:christmas-posting-dates).
- **La météo et les pics d'activité.** [Colis Privé](carrier:colis-prive) cite la météo défavorable et les problèmes logistiques. DHL ajoute les embouteillages, les accidents et les cas de maladie, et prévient qu'en Allemagne, un colis peut mettre plus longtemps avant Noël.
- **Une adresse fausse ou une étiquette illisible.** Colis Privé cite l'erreur dans l'adresse de livraison. DHL détaille : faute de frappe dans le code postal, numéro de rue manquant, étiquette manuscrite difficile à lire, étiquette décollée, emballage ouvert ou abîmé qu'il faut refaire. Le colis peut alors partir au mauvais endroit ou être trié à la main, avec plusieurs jours de retard.

## Combien de temps un colis peut-il rester bloqué en transit ?

Aucun transporteur ne donne de durée unique pendant laquelle le suivi peut rester muet. Avant la date de livraison prévue, les silences sont normaux, et ils tombent souvent aux mêmes endroits :

:::journey
- label | Étiquette créée | L'étiquette existe, mais le transporteur n'a parfois pas encore le colis.
- warehouse | Entre deux centres | Souvent aucun scan avant le centre suivant.
- plane | Long trajet | Rien à scanner dans un avion ou sur un bateau.
- customs | Douane | Plusieurs jours ouvrables, selon les documents.
- handover | Transporteur local | Ses scans n'apparaissent parfois que sur son propre site.
- home | Dernier kilomètre | En cours de livraison, puis livré : les scans s'enchaînent de nouveau.
:::

Quand un colis en est à l'étiquette créée, à la prise en charge ou en transit et que son dernier scan a quatre jours ou plus, [Peek](/) le signale dans ta liste avec le jour de ce scan (« Aucune mise à jour depuis lun 12 oct ») et affiche, sur la page du colis, la note « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. » Après trois semaines sans nouveau scan, la note devient « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. » Si le transporteur et les services de suivi répondent sans aucun scan (numéro introuvable, ou connu mais sans historique) pour un colis qui en a déjà, Peek garde ceux qu'il a trouvés et affiche sur la page du colis « Le transporteur n’a pas de nouveau scan pour l’instant. Ceux déjà trouvés sont gardés, et Peek continue de vérifier. »

### Colis envoyé mais pas de suivi : combien de temps attendre ?

De quelques heures à quelques jours. Si ton nouveau numéro ne donne rien ou reste bloqué sur `Étiquette créée`, le transporteur n'a peut-être pas encore le colis : cette première ligne vient en général du logiciel d'étiquettes du vendeur, pas d'un scan. Transporteur par transporteur :

- **Colis Privé :** `Colis attendu par Colis Privé` veut dire que l'expéditeur ne lui a pas encore remis le colis. Colis Privé te renvoie alors vers le site du vendeur.
- **[DPD France](carrier:dpd-fr) :** un numéro de colis « inconnu » veut très certainement dire que l'expéditeur ne lui a pas encore remis le colis. Un colis venu de l'étranger par une filiale de DPD (DPD UK, DPD Allemagne…) peut être pris en charge par [Chronopost](carrier:chronopost) à son arrivée en France : DPD France ne le reconnaît pas, essaie alors le suivi de Chronopost. Si le numéro reste inconnu, il est erroné ou hors du réseau Geopost : contacte l'expéditeur.
- **[UPS](carrier:ups) :** le premier scan, `Shipper created a label, UPS has not received the package yet.`, le dit en toutes lettres : l'expéditeur a créé l'étiquette, mais UPS n'a pas encore le colis.
- **bpost :** `en préparation` veut dire que l'expéditeur prépare encore le colis, ou que bpost l'a mais doit encore le trier. La plupart des colis sont traités dans les 5 jours.
- **La Poste suisse :** `Transmission des données par l’expéditeur` veut dire que le numéro existe, mais que l'envoi ne lui a normalement pas encore été remis.

Côté boutiques, Vinted prévient que le suivi peut mettre « jusqu'à 48 h » à s'afficher, et Zalando que son lien de suivi n'est pas disponible tant que le transporteur n'a pas reçu le colis.

Les autres statuts sont expliqués dans [les statuts de suivi](guide:tracking-statuses).

### Avion, douane, changement de transporteur

Pour un colis envoyé à l'étranger, DHL juge tout à fait normal, selon le pays de destination, que le statut ne change pas pendant un moment. Une fois le délai d'acheminement habituel dépassé, DHL aide à lancer une recherche.

- **La douane.** Plusieurs jours ouvrables selon que les documents sont complets ou non, d'après DHL. Voir aussi [les colis bloqués en douane](guide:customs).
- **Un transporteur local prend le relais.** bpost donne deux raisons à un statut figé : le colis est retardé, ou « nos collègues à l'étranger ne fournissent pas d'informations Track & Trace ». La Poste suisse prévient que le suivi des envois vers l'étranger n'est pas encore assuré intégralement pour tous les pays. DHL conseille d'essayer le même numéro sur le site de suivi du pays de destination.

Commande passée sur AliExpress, Temu ou Shein ? Lis [comment suivre un colis venu de Chine](guide:tracking-from-china). Colis suivi chez [Cainiao](carrier:cainiao) ou [YunExpress](carrier:yunexpress) ? Leur page dit où peut apparaître le numéro du transporteur local.

### En cours de livraison, puis plus rien

Attends [la fin de la journée](guide:delivery-times). En cas d'imprévu, la date peut glisser. Chez UPS, `Exception` est le statut générique, et il peut ne signaler qu'un simple retard : lis le scan en dessous. Chez [Chronopost](carrier:chronopost), `Livraison reportée de 24h` veut dire que l'agence garde le colis un jour sans tenter de le livrer, puis reprend la livraison d'elle-même. Si le suivi indique « livré » et que tu n'as rien reçu, lis [colis livré mais pas reçu](guide:delivered-not-received).

## Au bout de combien de temps un colis est-il déclaré perdu ?

Il n'y a pas de délai unique. La plupart des transporteurs disent à partir de quand [ils lancent une recherche](guide:lost-parcel), et bpost compte depuis le dernier changement de statut, pas depuis la date prévue : pour un envoi vers l'étranger, il demande d'attendre au moins 5 jours ouvrables sans changement (pays voisin), 10 pour les autres pays. Plusieurs réservent la démarche à l'expéditeur :

| Transporteur | Quand demander | Qui demande |
| --- | --- | --- |
| [Mondial Relay](carrier:mondial-relay) (BE) | Colis toujours pas arrivé au Point Relais après le délai moyen, que Mondial Relay situe entre 3 et 6 jours ouvrés | Toi, par e-mail ou par téléphone, avec ton numéro de colis |
| Colis Privé (FR) | Dès que le suivi affiche le bouton « Déposer une réclamation » (colis en retard, endommagé ou non livré) ; analyse sous 2 à 7 jours ouvrés | Toi, avec ton numéro de colis et ton code postal, sauf si le vendeur l'a déjà fait |
| bpost (BE) | Aucun délai publié pour un colis en Belgique. Vers l'étranger, statut inchangé depuis au moins 5 jours ouvrables (pays voisin) ou 10 (Royaume-Uni et autres pays) | L'expéditeur : « seul l'expéditeur » peut introduire une plainte |
| DPD (BE) | Aucun délai publié | L'expéditeur : DPD conseille au destinataire de s'adresser à lui |
| La Poste suisse (CH) | En Suisse, délai habituel dépassé de plus de deux jours, jusqu'à 1 an après le dépôt. Vers l'étranger, délai dépassé de quelques jours ouvrés, jusqu'à 6 mois | En Suisse, l'expéditeur ou le destinataire : le formulaire accepte les deux, mais La Poste conseille au destinataire de passer par l'expéditeur. Vers l'étranger, l'expéditeur |

## Qui contacter : le vendeur ou le transporteur ?

Le vendeur. C'est lui qui a choisi le transporteur et passé le contrat de transport : c'est lui, son client. bpost, DPD et La Poste suisse renvoient d'ailleurs les destinataires vers l'expéditeur, et chez GLS France, une demande d'indemnisation pour un retard s'adresse à l'expéditeur.

La loi va dans le même sens quand tu achètes à un professionnel : en France et en Belgique, le colis voyage aux risques du vendeur, sauf si tu as choisi toi-même un transporteur que la boutique ne proposait pas. En France, le risque ne passe à toi qu'une fois le colis entre tes mains ou celles d'une personne que tu as désignée. La Suisse a d'autres règles : tes droits, pays par pays, sont dans [colis livré mais pas reçu](guide:delivered-not-received).

Pour un retard, la loi fixe aussi un délai. En France et en Belgique, comme dans toute l'UE, sans date convenue, le vendeur doit livrer au plus tard 30 jours après ta commande. S'il ne livre pas à temps, tu lui demandes de le faire dans un délai supplémentaire raisonnable ; s'il le manque aussi, tu peux mettre fin au contrat et te faire rembourser. En Suisse, le SECO rappelle que tu peux interpeller le vendeur, lui fixer un délai convenable, puis te départir du contrat (Code des obligations, art. 102 et 107).

Acheté à un particulier sur Vinted ou Leboncoin ? C'est d'abord la protection de la plateforme qui compte, avec ses délais.

Que faire, dans l'ordre :

:::steps
- Vérifie la date | Avant la date de livraison prévue, le silence est normal. Compte comme le transporteur : depuis le dernier changement de statut chez bpost, après le délai habituel chez La Poste suisse ou chez Mondial Relay en Belgique.
- Vérifie le transporteur | Son suivi et ses annonces de perturbations, et le site du transporteur local si le colis a changé de mains.
- Écris au vendeur | Demande-lui de confirmer l'envoi, la bonne adresse et la date d'arrivée prévue.
- Passé le délai | Le vendeur ouvre l'enquête ou la réclamation. Colis Privé, Mondial Relay en Belgique et le formulaire de La Poste suisse acceptent aussi ta demande.
- Surveille le délai de la plateforme | Ouvre un litige sur eBay ou Vinted avant qu'il soit trop tard.
:::

## Colis en retard : quand réclamer sur Amazon, eBay ou Vinted ?

Une plateforme peut te rembourser, mais seulement dans les délais qu'elle fixe :

| Plateforme | Tu peux agir | Jusqu'à |
| --- | --- | --- |
| eBay (garantie client eBay) | Dès que la date de livraison estimée est passée | 30 jours calendaires après cette date |
| Vinted | Envoi intégré (bordereau Vinted) : 25 jours ouvrés après le passage en « Envoyée » | 2 jours après l'avis de Vinted ou le passage en livrée |

Sur Amazon, la garantie A à Z couvre les articles vendus et expédiés par un vendeur tiers : si la livraison pose problème et que tu n'arrives pas à le régler directement avec le vendeur, tu peux demander un remboursement à Amazon.

AliExpress te laisse ouvrir un litige jusqu'à 15 jours après la fin du délai de livraison de la commande.

> Sur Vinted, une commande indiquée comme livrée est finalisée, et le vendeur payé, si tu ne signales pas de problème sous 2 jours (14 avec un vendeur Pro). N'attends pas que le suivi se réveille.

## Questions fréquentes

### Mon suivi de colis est bloqué en transit depuis une semaine : est-ce normal ?

Dans un même pays, c'est long : en Belgique, Mondial Relay compte en moyenne 3 jours ouvrés après la prise en charge pour une livraison en Point Relais, et en France, GLS livre en 24 h dans la plupart des départements. Entre deux pays, une semaine n'a rien d'anormal : Vinted indique que la plupart de ses colis internationaux arrivent sous 7 jours ouvrés, et, depuis la Belgique, Mondial Relay compte 3 à 6 jours ouvrés vers l'étranger.

### Comment actualiser ou accélérer la mise à jour du suivi ?

On ne peut pas forcer un transporteur à scanner plus tôt, et un [site de suivi universel](guide:universal-tracker) ne montre que ce que le transporteur publie. [Peek](/) vérifie le suivi jusqu'à toutes les 10 minutes, et jusqu'à toutes les 2 minutes un colis en cours de livraison chez les transporteurs qu'il lit directement, ou toutes les 5 minutes quand la vérification doit ouvrir un navigateur (le jour même, dès 6 h, heure locale, ou, si le transporteur donne un créneau, à partir d'une demi-heure avant son début, et tant que c'est le suivi du transporteur qui répond), et peut t'envoyer une notification à chaque nouveau scan, pour que tu n'aies plus à actualiser la page. Quand ce sont des services de suivi comme 17TRACK qui répondent, il vérifie toutes les heures, toutes les 3 heures après une journée sans nouveau scan et jusqu'à toutes les 15 minutes le jour de la livraison. Quelques transporteurs fixent un intervalle plus long (toutes les heures pour GLS en Allemagne, en Autriche, en Suisse, en France, aux Pays-Bas, en Pologne, en Tchéquie, en Slovaquie, en Hongrie, en Roumanie et en Slovénie, pour DHL eCommerce en Pologne, pour Royal Mail, pour China Post, pour Morning Global, pour Kuwait Post, pour PasarEX et pour Correos de Costa Rica ; toutes les heures, et toutes les 30 minutes une fois le colis en cours de livraison, pour Correios au Brésil ; toutes les 30 minutes pour PostNL, USPS, GOFO aux États-Unis, Cainiao, J&T Express au Brésil et Onlog Express ; toutes les 30 minutes, et toutes les 10 minutes une fois le colis en cours de livraison, pour Poste Italiane ; toutes les 15 minutes pour une commande Amazon suivie par le lien de suivi partagé d'Amazon). Quand un autre transporteur prend le relais pour la livraison, Peek suit le rythme de celui qui livre le colis. Si le dernier scan a plus de deux jours (12 heures si le colis en est encore à l'étiquette créée ou à la prise en charge) et que tu l'as ajouté il y a plus longtemps que ça, Peek ne vérifie plus que toutes les heures, jusqu'au scan suivant. Si les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek ne le vérifie que toutes les 6 heures, même « En livraison ».

### Pourquoi mon numéro de suivi ne fonctionne pas ou reste inconnu ?

Peut-être que le colis n'a pas encore été scanné, que le numéro appartient à un autre transporteur ou qu'un caractère est faux. [Vérifie à quel transporteur il appartient](guide:tracking-number-formats) ou [retrouve le bon numéro](guide:find-tracking-number). Un colis sans scan dont le transporteur n'a pas encore enregistré le numéro, ou n'a pas pu être joint, n'affiche pas d'erreur mais « En attente de bpost » (ici avec bpost) et, s'il n'a pas pu être joint, sur sa page, « Impossible de joindre bpost pour l’instant. Peek continue d’essayer. » Si deux jours plus tard le transporteur ne connaît toujours pas le numéro et qu'aucune autre source ne répond pour lui, Peek l'indique et précise qu'un colis venu de l'étranger peut mettre plusieurs jours à apparaître. Dans un compte Peek, le numéro n'est ensuite revérifié que 3 et 7 jours après son ajout, et plus du tout après 14 jours, sauf si le colis est actualisé manuellement ou son lien ouvert. Chez beaucoup de transporteurs, Peek sait d'après la réponse si l'envoi est déjà enregistré mais pas encore scanné. Le transporteur connaît alors le numéro : Peek continue de vérifier et affiche « En attente de » suivi du nom du transporteur, sans te demander de contrôler le numéro.

:::sources
- [Mondial Relay Belgique : retard de livraison](https://www.mondialrelay.be/fr-be/faq/recevoir-un-colis/que-faire-en-cas-de-retard-de-livraison/) – délai moyen de 3 à 6 jours ouvrés, demande par e-mail ou par téléphone
- [Mondial Relay Belgique : délai moyen de livraison](https://www.mondialrelay.be/fr-be/faq/envoyer-un-colis/quel-est-le-delai-moyen-de-livraison/) – 3 jours ouvrés en Belgique, 3 à 6 à l'international
- [Universal Parcel Scraper : libellés Chronopost](https://github.com/plhery/universal-parcel-scraper/blob/main/carriers/chronopost/statuses.json) – « Livraison reportée de 24h »
- [Colis Privé : Comment suivre mon colis ?](https://colisprive.fr/aide/comment-suivre-mon-colis-3/) – « Colis attendu par Colis Privé », causes de retard
- [Colis Privé : Mon colis a du retard, que faire ?](https://colisprive.fr/aide/mon-colis-a-du-retard/) – bouton « Déposer une réclamation », 2 à 7 jours ouvrés
- [bpost : Mon colis semble coincé quelque part](https://www.bpost.be/fr/faq/mon-colis-semble-coince-quelque-part-il-na-pas-bouge-sur-track-trace-depuis-un-moment) – 5 et 10 jours ouvrables, seul l'expéditeur
- [bpost : Je ne reçois pas de nouvelles mises à jour via Track & Trace](https://www.bpost.be/fr/faq/je-ne-recois-pas-de-nouvelles-mises-jour-track-trace-est-ce-normal) – retard ou partenaires étrangers
- [DPD Belgique : Complaint and claim settlement (en anglais)](https://www.dpd.com/be/en/claims/) – le destinataire contacte l'expéditeur
- [La Poste suisse : Questions et réponses concernant l'expédition de lettres et de colis](https://www.post.ch/fr/aide-et-contact/expedier) – recherches, 1 an, 6 mois, suivi vers l'étranger
- [La Poste suisse : Formulaire de contact pour les recherches](https://www.post.ch/fr/pages/formulaires-de-contact/recherche-nationale) – plus de deux jours, expéditeur ou destinataire
- [bpost : Mon colis reste « en préparation »](https://www.bpost.be/fr/faq/mon-colis-reste-en-preparation-quest-ce-que-cela-signifie-et-que-puis-je-faire) – en préparation, 5 jours
- [La Poste suisse : Événements du suivi des envois](https://www.post.ch/fr/reception/suivi-des-envois/evenements-suivi-des-envois) – « Transmission des données par l’expéditeur »
- [DPD France : Pourquoi mon suivi colis indique-t-il « numéro de colis inconnu » ?](https://www.dpd.com/fr/fr/faq/pourquoi-mon-suivi-colis-indique-t-il-numero-de-colis-inconnu/) – colis pas encore remis par l'expéditeur, colis de filiales DPD pris en charge par Chronopost, numéro erroné ou hors du réseau Geopost (lu le 14 novembre 2026)
- [GLS France : Aide](https://gls-group.com/FR/fr/recevoir-colis/aide/) – livraison du lundi au vendredi de 8 h à 18 h, 24 h dans la plupart des départements, indemnisation d'un retard demandée à l'expéditeur (lu le 14 novembre 2026)
- [Peek : Routing (en anglais)](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – aucun nouveau scan quand toutes les sources répondent sans scan, scans déjà trouvés gardés ; attente du transporteur nommé ; après deux jours de numéro inconnu, demande de le vérifier (pas si Peek sait que le transporteur a enregistré l'envoi sans scan), puis, dans un compte, vérifications 3 et 7 jours après l'ajout et aucune après 14 (lu le 21 décembre 2026)
- [Universal Parcel Scraper : UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – premier scan, « Exception »
- [DHL : Why are there delays? (en anglais)](https://www.dhl.de/en/privatkunden/hilfe-kundenservice/empfangen/zustellung/wie-kommt-es-zu-verspaetungen.html) – problèmes d'adresse et d'étiquette
- [DHL : My shipment has not been delivered yet (en anglais)](https://www.dhl.de/en/privatkunden/hilfe-kundenservice/empfangen/zustellung/paket-nicht-geliefert.html) – intempéries, embouteillages, accidents, période avant Noël
- [DHL : International shipments (en anglais)](https://www.dhl.de/en/privatkunden/hilfe-kundenservice/themen/international/probleme-loesungen.html) – statut figé normal, suivi du pays de destination
- [DHL : What does my international shipment status mean? (en anglais)](https://www.dhl.de/en/privatkunden/hilfe-kundenservice/themen/international/sendungsverfolgung/was-bedeutet-mein-sendungsstatus.html) – dédouanement en plusieurs jours ouvrables
- [About Amazon France : Amazon étend les protections apportées par la Garantie A à Z en France](https://www.aboutamazon.fr/actualites/nos-boutiques/amazon-etend-les-protections-apportees-par-la-garantie-a-a-z-en-france) – vendeurs tiers, remboursement par Amazon si le problème de livraison n'est pas réglé avec le vendeur
- [eBay.fr : Règlement de la Garantie client eBay](https://www.ebay.fr/help/policies/ebay-money-back-guarantee-policy/ebay-money-back-guarantee-policy?id=4210) – 30 jours calendaires
- [Vinted : Le colis n'est pas arrivé](https://www.vinted.fr/help/658) – 5, 7 et 25 jours ouvrés, envoi intégré
- [Vinted : Termes et conditions de Vinted Pro](https://www.vinted.fr/pro-terms-and-conditions) – 14 jours calendaires avec un vendeur Pro, puis finalisation automatique
- [Vinted : Comment suivre un colis ?](https://www.vinted.fr/help/100) – 48 heures avant l'affichage du suivi, jours ouvrés hors week-ends et jours fériés, « J'ai un problème » dans les 2 jours après le passage en livrée
- [Vinted : Politique de remboursement de Vinted](https://www.vinted.fr/help/465) – 2 jours calendaires après l'avis de Vinted
- [Zalando : Où se trouve mon colis ?](https://www.zalando.fr/faq/where-is-my-parcel.html) – lien de suivi inactif avant la prise en charge
- [AliExpress : How to open dispute? (en anglais)](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060015227&language=en) – 15 jours
- [Service-Public.fr : Achat à distance, livraison du bien](https://www.service-public.gouv.fr/particuliers/vosdroits/F10037) – risque jusqu'à la prise de possession par toi ou un tiers désigné, transporteur choisi par toi, 30 jours, délai supplémentaire raisonnable, annulation et remboursement
- [SPF Economie (ConsumerConnect) : Colis endommagé ou perdu](https://consumerconnect.be/fr/themes/achat-produit-ou-service/livraison/livraison/colis-endommage-ou-perdu) – expédition aux risques du vendeur, transporteur choisi par toi
- [SPF Economie (ConsumerConnect) : Absence de livraison ou livraison partielle](https://consumerconnect.be/fr/themes/achat-produit-ou-service/livraison/livraison/absence-de-livraison) – 30 jours, nouveau délai raisonnable, annulation et remboursement
- [Your Europe : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – 30 jours, délai supplémentaire raisonnable, fin du contrat et remboursement dans toute l'UE
- [SECO : Problèmes après l'achat](https://www.seco.admin.ch/fr/problemes-apres-lachat) – défaut de livraison, art. 102 et 107 CO
:::
