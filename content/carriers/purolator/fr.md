---
title: Purolator suivi : NIC, statuts et livraison manquée
description: Suivi Purolator en français : où saisir ton NIC ou ta référence, sens des statuts, livraison manquée et cueillette, douanes Canada et service à la clientèle.
slug: purolator-suivi
published: 2026-10-15
updated: 2026-11-27
---

Purolator est un transporteur canadien de colis et de fret, détenu à 91 % par Postes Canada. Pour suivre un colis Purolator en français, entre son NIC (numéro d'identification du colis, ou PIN en anglais) ou la référence de suivi de l'expéditeur dans l'outil de repérage de [purolator.com](https://www.purolator.com/fr/), ou colle le NIC dans le champ ci-dessus. Ce numéro vient de l'expéditeur : pour une commande en ligne, il est dans le courriel de confirmation d'expédition de la boutique.

## Numéro de suivi Purolator : le NIC et sa forme

Purolator appelle son numéro de suivi le NIC, pour numéro d'identification du colis (PIN sur son site en anglais). Chaque envoi en reçoit un, et c'est la référence à donner à Purolator pour toute question sur cet envoi. NIC, PIN, numéro de repérage ou numéro de suivi : c'est la même chose.

| Forme (inventée) | Ce que c'est |
| --- | --- |
| `482917364051` | 12 chiffres. Peek lit le dernier comme un chiffre de contrôle. |
| `BKM482917364` | 3 lettres et 9 chiffres. Le suivi de Purolator l'appelle aussi un NIC. |

L'outil de repérage accepte aussi une référence de suivi de 15 caractères au plus, si l'expéditeur en a créé une : un numéro de commande, un code, même une phrase. Elle fonctionne comme un NIC.

Douze chiffres, c'est une longueur courante. DPD France, Mondial Relay, Colis Privé, BRT, FedEx et plusieurs transporteurs chinois ont aussi des numéros de 12 chiffres : vérifie quel transporteur nomme le courriel de la boutique. Un numéro de 16 chiffres n'est jamais un numéro Purolator (c'est souvent [Postes Canada](carrier:canada-post)), et 13 caractères qui finissent par `CA` sont un numéro de Postes Canada. Plus de détails dans [numéro de suivi : à quel transporteur appartient-il](guide:tracking-number-formats).

Un envoi peut aussi recevoir un nouveau NIC en route : l'historique affiche alors un scan avec le nouveau numéro.

## Statuts du suivi Purolator : ce qu'ils veulent dire

Sur purolator.com en français, l'outil de repérage affiche les scans en français, sous un statut résumé comme `Livré`. Sur le site en anglais, les mêmes scans sont en anglais : c'est cette version que Peek affiche. Voici les deux, dans l'ordre où un colis les rencontre.

| Sur purolator.com/fr | En anglais (dans Peek) | Ce que ça veut dire pour toi |
| --- | --- | --- |
| `L'expéditeur a créé l'étiquette` | `Shipper created a label` | L'expéditeur a fait l'étiquette. Purolator n'a pas encore le colis. |
| `Informations de l'étiquette transmises par voie électronique` | `Label information electronically submitted` | Pareil : les données de l'étiquette sont chez Purolator, le colis non. |
| `Cueilli par Purolator` | `Picked up by Purolator` | Purolator a pris le colis en charge. |
| `Arrivé au centre de tri` | `Arrived at sort facility` | Il est arrivé à un terminal Purolator ; le lieu indiqué est la ville et la province du terminal. |
| `A quitté le centre de tri` | `Departed sort facility` | Il repart vers le terminal suivant ou vers ton dépôt local. |
| `Dans un véhicule pour livraison` | `On vehicle for delivery` | Il est dans le camion aujourd'hui. |
| `Tentative de livraison - destinataire non disponible` | `Attempted delivery - receiver unavailable` | Le livreur est passé et personne n'a pu prendre le colis. |
| `Correction de l'adresse requise - code d'entrée manquant` | `Address correction required - missing entry code` | Le livreur n'a pas pu entrer dans ton immeuble. |
| `Disponible pour cueillette pendant 5 jours ouvrables à partir de la date d'arrivée au comptoir` | `Available for pickup for 5 business days from arrival date at the counter` | Il t'attend à un comptoir. |
| `Envoi livré` | `Shipment delivered` | Livré chez toi, ou récupéré par toi au comptoir. |

`Correction d'adresse requise - résolution en cours` veut dire que Purolator corrige l'adresse. Si `Livraison prévue pour le prochain jour ouvrable` suit, le colis a repris sa route.

D'autres scans ne sont donnés ici que dans leur version anglaise. `Delayed in transit due to missed connection` et `Delayed in transit due to rail delay` signalent un retard dans le réseau de Purolator lui-même (correspondance manquée, retard ferroviaire) ; le colis continue d'avancer. `Cleared customs` : la douane l'a libéré. `Shipment unavailable - En route to Purolator pickup location` : il est en route vers le comptoir qui va le garder, et tu ne peux pas encore le récupérer.

## Tentative de livraison Purolator, cueillette et signature

Quand personne n'est là, le suivi affiche d'habitude la tentative de livraison, puis `Disponible pour cueillette pendant 5 jours ouvrables à partir de la date d'arrivée au comptoir` dans la même ville, puis `Envoi livré` quand tu as récupéré le colis. Ce délai de 5 jours ouvrables est écrit dans le statut de Purolator lui-même : ne tarde pas.

Les comptoirs qui gardent les colis sont les Centres d'expédition Purolator, les agents d'expédition autorisés et les magasins PostNet. Le Guide des services de Purolator compte plus de 130 Centres d'expédition et plus de 550 agents autorisés au Canada ; son [outil de recherche](https://www.purolator.com/fr/expedition/trouver-un-centre-dexpedition) les trouve.

La signature dépend de ce que l'expéditeur a choisi :

- **Sans signature** : c'est la règle par défaut pour une livraison résidentielle. « Signature requise » est une option de l'expéditeur.
- **Signature d'adulte requise** : tu montres à la livraison une pièce d'identité avec photo émise par le gouvernement qui prouve ton âge. Sinon, le colis ne t'est pas remis et part à un Centre d'expédition ou chez un agent, où il te faut une pièce d'identité avec photo du gouvernement et une adresse valide. Ces colis ne sont jamais laissés à la porte.

L'expéditeur peut aussi choisir « À retenir pour cueillette » : le colis va directement dans un dépôt Purolator au Canada au lieu de ton adresse.

## Suivi Purolator qui ne bouge pas, colis en retard ou perdu

Aucun résultat, ça veut souvent dire que Purolator n'a pas encore scanné le colis : selon son aide, le suivi n'affiche des détails qu'une fois le colis reçu et scanné. Vérifie aussi les chiffres : un seul chiffre de travers suffit pour ne rien trouver.

Les retards apparaissent dans l'historique comme des scans à part (correspondance manquée, retard ferroviaire) ; l'ancienne aide de Purolator cite aussi la météo et les problèmes mécaniques. Le colis repart ensuite. Voir aussi [suivi de colis qui ne bouge plus](guide:tracking-not-updating).

Perdu, abîmé ou indiqué livré sans être là ? Contacte d'abord la boutique : c'est elle qui a le contrat avec Purolator, et elle peut t'expliquer comment se passe une réclamation.

Pour un achat aux États-Unis ou au Mexique livré par messagerie, l'Agence des services frontaliers du Canada (ASFC) prévoit une remise des droits de douane si la valeur est de 150 $ CA ou moins, et des taxes de vente et d'accise à 40 $ CA ou moins. Diviser une commande en plusieurs colis pour rester sous ces seuils n'est pas permis. C'est l'importateur qui paie les droits et taxes, et l'ASFC ne réglemente pas les frais de courtage : ils sont propres au transporteur. Plus de détails dans [colis bloqué en douane](guide:customs).

## Service à la clientèle Purolator : numéro de téléphone

Le numéro de Purolator au Canada, d'après son Guide des services, est le **1 888 SHIP-123 (1 888 744-7123)**. Garde ton NIC sous la main : Purolator le demande pour toute question sur un envoi.

Tu reçois un texto au sujet d'une tentative de livraison, avec un lien ? Ne clique pas : entre toi-même ton NIC dans l'outil de repérage de Purolator. Le gouvernement du Canada conseille de transférer les pourriels reçus par texto au 7726 (SPAM).

## Suivre un colis Purolator avec Peek

[Peek](/) interroge Purolator pour 3 lettres et 9 chiffres, sauf quelques préfixes qui appartiennent à d'autres transporteurs, mais ne le reconnaît pas d'après cette seule forme : les envois intérieurs de TNT en Australie et certains numéros Colis Privé ont la même, donc Peek interroge aussi TNT Australia et Colis Privé, et suit le colis sous celui qui connaît le numéro. Quand Purolator connaît le numéro, Peek affiche « Purolator a ce colis. » Un numéro de 12 chiffres est partagé aussi : s'il commence par 0 à 6 et que son chiffre de contrôle est bon, Peek interroge Purolator, BRT, Colis Privé, Sending, Paquetexpress et Metropolitan Warehouse, cinq en même temps et le sixième si aucun des cinq ne le connaît, Purolator en tête pour qui lit depuis le Canada, et retient celui qui connaît le numéro. Si des transporteurs de marques différentes le connaissent, ou aucun, choisis Purolator avec « Changer », ou avec « Changer de transporteur » pour un colis déjà ajouté. Les liens de purolator.com qui contiennent `pin=`, `pins=` ou `searchValue=` fonctionnent aussi.

Peek affiche le statut, chaque scan avec sa ville, sa province et son pays sur une carte, le jour de livraison prévu, le pays de destination et, pour un envoi d'un seul colis, le poids. Peek lit le suivi de Purolator en anglais : les statuts restent dans l'anglais de Purolator, tels quels, même sur ta page en français. Le nom du destinataire est laissé de côté. Le comptoir qui garde un colis n'apparaît pas (seulement le statut `Available for pickup…`), et la livraison ne peut pas être modifiée depuis Peek.

Les heures sont celles des scans de Purolator, affichées dans le fuseau horaire de ton appareil. Pour un envoi transfrontalier, Purolator les envoie sans fuseau horaire : Peek les lit alors à l'heure de la ville du scan, et l'historique de Purolator reste affiché. Le site de Purolator répond aussi parfois par une vérification au lieu des données ; des services de suivi prennent alors le relais.

Tant que tu gardes le colis ouvert dans Peek, ou le jour de sa livraison avec les notifications activées, Peek vérifie jusqu'à toutes les 10 minutes, et toutes les 2 minutes à partir de 6 h, heure locale du lieu du dernier scan, le jour où Purolator scanne le colis en livraison, tant que le suivi de Purolator répond. Sinon, il vérifie toutes les heures. Après deux jours sans nouvelles (12 heures tant que le colis en est à « Étiquette créée » ou à « Pris en charge »), Peek vérifie toutes les heures, puis toutes les 6 heures une fois le colis à « Étiquette créée » depuis sept jours. Quand le site de Purolator répond par une vérification et que seuls des services de suivi répondent, Peek vérifie toutes les heures, toutes les 3 heures après un jour sans nouveau scan, et, le jour où le colis part en livraison, jusqu'à toutes les 15 minutes tant que le colis est ouvert dans Peek ou a les notifications activées. Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison.

Quand le dernier scan date de quatre jours et que le colis en est encore à « Étiquette créée », « Pris en charge » ou « En transit », Peek le signale avec le jour de ce scan, par exemple « Aucune mise à jour depuis lun 12 oct ». La page du colis dit alors « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. », avec un lien « Demande de l’aide à Purolator » vers sa page de contact (en anglais). Après trois semaines sans nouveau scan, elle dit « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. »

Notifications au choix : « Chaque scan », « Étapes importantes » ou « Livraison seulement ».

## Questions sur le suivi Purolator

### Que faire après une livraison manquée Purolator, et combien de temps le colis est-il gardé ?

Après une tentative de livraison manquée, le suivi indique d'habitude que le colis attend dans la même ville, à un comptoir (Centre d'expédition Purolator, agent autorisé ou magasin PostNet), où il reste disponible 5 jours ouvrables à partir de son arrivée au comptoir, comme le dit le statut de Purolator. Apporte une pièce d'identité avec photo émise par le gouvernement si le colis demande une signature d'adulte.

### Comment faire un suivi Purolator en français ?

Sur [purolator.com](https://www.purolator.com/fr/), l'outil de repérage affiche les statuts en français, comme `Dans un véhicule pour livraison` ou `Envoi livré`, dès que tu saisis ton NIC ou la référence de suivi.

### Le NIC Purolator, c'est le numéro de suivi ?

Oui. NIC est le nom que Purolator donne à son numéro de suivi, en général 12 chiffres ou 3 lettres et 9 chiffres.

### Le texto de tentative de livraison Purolator est-il une arnaque ?

Ne te fie pas au lien du texto : vérifie toi-même ton NIC dans l'outil de repérage de Purolator. S'il n'y a aucune tentative dans le suivi, transfère le texto au 7726.

### Peut-on suivre un colis Purolator sans le NIC ?

Seulement avec la référence de suivi de l'expéditeur, s'il en a créé une : l'outil de repérage l'accepte comme un NIC. Sinon, demande le NIC à la boutique.

:::sources
- [Purolator : Repérage (site en français)](https://www.purolator.com/fr/) – statuts en français, statut résumé, délai de 5 jours ouvrables (lus par son service de suivi)
- [Purolator : Guide des services de Purolator](https://web.purolator.com/app/guides/pdf/fr/Purolator_Service_Guide_French.pdf) – téléphone, Centres d'expédition et agents, À retenir pour cueillette, signatures, signature d'adulte
- [Purolator : Détails du suivi](https://eshiponline.purolator.com/ShipOnline/Help/Default/trackingdetails_F.htm) – aucun scan avant la prise en charge, nouveau NIC, retards dus à la météo
- [Purolator : Repérage - Par NIC / Par référence](https://eshiponline.purolator.com/ShipOnline/Help/Default/trackingRef_F.htm) – suivi par NIC, référence de 15 caractères
- [Purolator : Créer l'envoi - Confirmation de l'envoi](https://eshiponline.purolator.com/ShipOnline/Help/Default/shipstep3_F.htm) – définition du NIC
- [Purolator : Tracker](https://www.purolator.com/en/shipping/tracker) – statuts en anglais, formes du NIC
- [ASFC : Mémorandum D8-2-16](https://www.cbsa-asfc.gc.ca/publications/dm-md/d8/d8-2-16-fra.html) – seuils de 150 $ et 40 $ par messagerie, pas de fractionnement
- [ASFC : Guide d'importation, étape 4](https://www.cbsa-asfc.gc.ca/import/guide-4-fra.html) – l'importateur paie, frais de courtage non réglementés
- [Gouvernement du Canada : Mobile spam](https://ised-isde.canada.ca/site/canada-anti-spam-legislation/en/hung-mobile-spam) – transférer les pourriels par texto au 7726
- [Wikipédia : Purolator](https://fr.wikipedia.org/wiki/Purolator) – 91 % Postes Canada
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce que Peek lit et affiche
:::
