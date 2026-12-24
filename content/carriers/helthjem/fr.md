---
title: Suivi Helthjem : statuts, points de retrait et contact
description: Suivre un colis Helthjem en Norvège : où trouver le numéro, sens des statuts norvégiens, livraisons de nuit, points de retrait et contacts.
slug: suivi-helthjem
published: 2026-11-22
updated: 2026-12-25
---

Helthjem est un service norvégien de livraison de colis pour les boutiques en ligne : il dépose les colis sur ton paillasson ou dans ta boîte aux lettres, y compris lors de tournées nocturnes, ou les achemine vers un point de retrait. Colle le numéro dans la case ci-dessus pour suivre le tien ; le propre site de Helthjem, `helthjem.no`, propose aussi une page de suivi. Comme Helthjem rédige son suivi en norvégien, les statuts sont traduits ci-dessous.

## Où trouver ton numéro de suivi Helthjem

La boutique qui a expédié le colis te fournit le numéro, généralement dans son e-mail d’expédition ou sur ta page de commande. Rien reçu ? Demande à la boutique et consulte [où trouver ton numéro de suivi](guide:find-tracking-number).

Les formats de numéros que Peek rattache à Helthjem ressemblent à ceci (chiffres inventés), comparés aux numéros Bring proches :

| Numéro | À qui il appartient |
| --- | --- |
| `370724764829173648` | Helthjem : 18 chiffres commençant par `37072476`. |
| `00370724764829173648` | Le même avec `00` devant, comme sous un code-barres : 20 chiffres. |
| `370748291736482919` | Bring : ses numéros à 18 chiffres commencent aussi par `370` ou `373`. |
| `RR482917367NO` | Bring : numéros postaux se terminant par `NO`. |

Le dernier chiffre d’un tel numéro est un chiffre de contrôle. La recherche de Helthjem accepte aussi son numéro d’envoi à 17 chiffres, avec ou sans `401` devant.

Les numéros Helthjem [ressemblent beaucoup à la plage](guide:tracking-number-formats) `370` de Bring ; Peek les distingue grâce au préfixe `37072476` et au chiffre de contrôle. Si Helthjem ne connaît pas un numéro ou ne le conserve plus, sa recherche ne trouve rien. Vérifie les chiffres, essaie Bring ou demande à la boutique quel transporteur elle a utilisé.

## Signification des statuts de suivi Helthjem

La page de suivi Helthjem affiche le statut du colis et ses scans avec leur lieu, le jour prévu, la boutique expéditrice et, le cas échéant, le point de retrait avec son adresse ainsi qu’une photo du dépôt. Helthjem classe le colis et chaque scan dans l’un de douze états rédigés en norvégien bokmål. Dans l’ordre habituel :

| Statut | Ce que ça veut dire pour toi |
| --- | --- |
| `Nettbutikken har meldt at en pakke er på vei!` | La boutique a [annoncé un colis](guide:tracking-statuses). Helthjem ne l’a pas encore reçu. |
| `Vi har mottatt pakken din, og gjør den klar for veien videre.` | Reçu au terminal Helthjem nommé dans le scan, en préparation pour l’étape suivante. |
| `Pakken er under transport.` | En transit : scan d’un terminal ou d’un centre de tri. |
| `Planlagt levering natt til 8. oktober!` | Programmé sur la tournée de nuit menant à la date indiquée. Aucun livreur ne l’a encore : il part cette nuit-là. |
| `Budet fikk ikke med seg pakken din ut i natt.` | Le livreur de nuit n’a pas pu emporter ton colis. Il attend une tournée ultérieure. |
| `Pakken er levert på dørmatten din!` | Déposé sur ton paillasson. |
| `Pakken er levert i postkassen din!` | Déposé dans ta boîte aux lettres. |
| `På vei til hentested`, `Leveres til hentested` | Acheminé vers un point de retrait au lieu de ton domicile. |
| `Klar til henting` | Prêt à être retiré au point indiqué sur la page Helthjem. |
| `Pakken er hentet` | Retiré au point de retrait. |
| `Pakke ikke hentet` | Non retiré à temps : retourne à la boutique. |
| `Returneres` | En cours de retour vers la boutique, ou déjà retourné. |
| `Pakken er kansellert` | L’envoi a été annulé. |

**Le lieu paraît faux.** Sur `Vi har mottatt pakken din…` et `Pakken er under transport.`, le lieu indiqué est le terminal ou le centre de tri Helthjem qui a traité le colis, et non ton adresse. En 2023, Helthjem exploitait son propre terminal colis à Vestby, près d’Oslo, et le registre des sociétés y répertorie toujours une agence Helthjem : un scan à Vestby indique donc où le colis a été trié, pas où il va.

## Livraison Helthjem : tournées de nuit, paillasson et points de retrait

**Qui livre.** En 2023, Helthjem vendait la livraison de colis aux boutiques et confiait les colis aux distributeurs de journaux du réseau Helthjem, qui livraient tous six jours par semaine. Les colis plus volumineux ne pouvant être déposés à la porte voyageaient avec PostNord.

**Tournées nocturnes.** La veille d’une livraison à domicile, Helthjem programme le colis sur une tournée de nuit et l’annonce : `Planlagt levering natt til 8. oktober!` signifie qu’il part dans la nuit menant au 8 octobre. Aucun livreur ne l’a encore à ce moment-là.

**Où il est laissé.** Sur ton paillasson (`Pakken er levert på dørmatten din!`) ou dans ta boîte aux lettres (`Pakken er levert i postkassen din!`). Le plus souvent, le livreur prend une photo du dépôt : tu la vois sur la page de suivi Helthjem une fois connecté avec Vipps. Peek ne l’affiche pas.

**Points de retrait (*hentested*).** En 2023, Helthjem remettait des colis en magasin pour les colis volumineux, pour les clients préférant les retirer, et dans les zones non couvertes par ses distributeurs. Un colis dirigé vers un point de retrait affiche `På vei til hentested`, et Helthjem lui appose une nouvelle étiquette avec un nouveau numéro ; ton numéro initial continue de le retrouver. Une fois prêt, le statut passe à `Klar til henting` et la page Helthjem affiche le nom et l’adresse du point. S’il n’est pas retiré à temps, `Pakke ikke hentet` s’affiche et il repart à la boutique.

**Colis PostNord.** Lorsque Helthjem identifie un colis comme un produit PostNord, sa page de suivi te renvoie vers le suivi de PostNord avec le numéro d’envoi.

**Colis venus de Chine via 4PX.** Une ligne `Parcel arrival notified` dans l’historique 4PX correspond à l’avis de Helthjem indiquant que la boutique a annoncé le colis, relayé en anglais après le transfert depuis 4PX.

## Colis Helthjem en retard, manquant ou abîmé

**Aucune mise à jour.** Après la programmation d’une tournée de nuit ou `Budet fikk ikke med seg pakken din ut i natt.`, le colis attend une tournée nocturne. Si rien ne bouge pendant plusieurs jours, demande à la boutique et consulte [pourquoi un suivi ne se met plus à jour](guide:tracking-not-updating).

**Livré mais introuvable.** Le dernier scan précise où il a été laissé : sur le paillasson ou dans la boîte aux lettres. Regarde la photo de livraison sur la page Helthjem s’il y en a une, vérifie les deux endroits et demande aux personnes de ton foyer. Toujours introuvable ? Contacte la boutique et lis [livré mais non reçu](guide:delivered-not-received).

**Perdu, abîmé ou en retard.** C’est la boutique qui est cliente de Helthjem : commence donc par elle. Le Conseil norvégien des consommateurs (*Forbrukerrådet*) indique que lorsqu’un achat en ligne n’arrive pas, il faut d’abord contacter le vendeur. Pour une boutique norvégienne, tu peux ensuite saisir l’Autorité de la consommation (*Forbrukertilsynet*) pour une médiation. Si tu as payé par carte de crédit, la loi te donne le droit de demander le remboursement à ta banque lorsque tu ne reçois pas ce que tu as commandé. Voir [colis perdu](guide:lost-parcel).

**Retourné ou annulé.** Après `Pakke ikke hentet`, `Returneres` ou `Pakken er kansellert`, demande un remboursement ou une nouvelle livraison à la boutique.

## Service client et contact Helthjem

Tu peux joindre Helthjem, en norvégien, au 400 64 009 (du lundi au vendredi de 8 h à 16 h, heure de Norvège) ou par le chat de [helthjem.no/kontakt-oss](https://helthjem.no/kontakt-oss) : des conseillers y répondent du lundi au vendredi de 8 h à 16 h et le samedi de 8 h à 13 h, un chatbot 24 h/24. Prépare ton numéro de suivi ou ton code de retrait. Après quatre jours sans nouveau scan avant la mise en livraison, la note de Peek propose un lien direct « Demande de l’aide à Helthjem » vers cette page. Pour la commande elle-même, un remboursement ou une réclamation, contacte la boutique : c’est elle qui a réservé Helthjem.

> Helthjem prévient qu’il ne demande jamais de données de carte par SMS ou e-mail et ne réclame rien de plus une fois qu’il a ton colis. Nkom, l’autorité norvégienne des communications, recommande de se méfier de tout lien reçu par SMS, même lorsque tu attends un colis : ces liens mènent vers de fausses pages réclamant les données de ta carte, et un lien prétendant provenir d’une entreprise norvégienne sans domaine en `.no` appelle une vigilance accrue. La police conseille de chercher soi-même le site plutôt que d’utiliser le lien. Plus dans [arnaques aux faux SMS de livraison](guide:delivery-scam-texts).

## Suivre un colis Helthjem avec Peek

[Peek](/) suit plus de 5 500 transporteurs et identifie aussitôt Helthjem à partir de 18 chiffres commençant par `37072476`, ou du même numéro précédé de `00`, lorsque le chiffre de contrôle est valide (« Transporteur détecté »). D’autres numéros de 18 chiffres commençant par `370` ou `373` peuvent appartenir à Bring : lorsque leur chiffre de contrôle GS1 est valide, Peek interroge Bring, avec Matkahuolto pour `373` ; si plusieurs transporteurs connaissent le colis, tu choisis. Les numéros d’envoi Helthjem à 17 chiffres et ses autres codes-barres à 20 chiffres nécessitent « Changer », ou un lien vers le colis sur `helthjem.no/sporing/`.

Peek affiche le statut, le lieu de chaque scan (y compris des scans de tri masqués sur la page Helthjem), l’heure de livraison, la boutique expéditrice et le nom du point de retrait pendant l’attente ou une fois retiré. Si Helthjem réétiquette un colis pour un point de retrait, Peek affiche aussi le nouveau numéro sous « Helthjem le suit sous le numéro ». Les statuts gardent le norvégien de Helthjem et les horaires s’affichent dans ton fuseau horaire (« Heures dans ton fuseau horaire : » suivi de son nom). Lorsque Helthjem programme la tournée de nuit, Peek affiche la date indiquée dans `Planlagt levering natt til …` comme jour prévu. Il laisse de côté la date estimée générale de la page Helthjem, l’adresse du point de retrait, la photo et les codes postaux.

Lorsque Helthjem signale un colis livré par PostNord, la fiche indique « Livraison par PostNord » et Peek peut le suivre chez PostNord sous son numéro d’envoi. Tant que PostNord n’a que l’annonce du colis sans scan propre, la fiche indique « Annoncé à PostNord, pas encore reçu ».

Tant que le colis est ouvert dans Peek — ou le jour de la livraison si les notifications sont activées — Peek interroge directement Helthjem jusqu’à toutes les 10 minutes, et jusqu’à toutes les 2 minutes dès 6 h heure d’Oslo le jour où Helthjem (ou PostNord après relais) scanne le colis « En livraison », tant que son suivi répond (via les services de suivi seuls, toutes les heures, toutes les 3 heures après un jour sans nouvelle et jusqu’à toutes les 15 minutes ce jour-là) ; sinon, ainsi qu’après deux jours sans nouveauté (12 heures tant que le colis reste sur « Étiquette créée » ou « Pris en charge »), il vérifie toutes les heures, et toutes les 6 heures après sept jours sans nouveauté sur « Étiquette créée ». Le jour de la livraison, après quelques heures sans nouvelles, Peek vérifie moins souvent. Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison. Pour les notifications, choisis « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Après quatre jours sans scan sur « Étiquette créée », « Pris en charge » ou « En transit », Peek affiche la date du dernier scan (« Aucune mise à jour depuis … ») et indique « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. », avec le lien « Demande de l’aide à Helthjem ». Peek ne peut pas contacter Helthjem pour toi.

## Questions sur le suivi Helthjem

### Helthjem est-il un transporteur fiable ?

Oui. Helthjem Netthandel AS est immatriculée à Oslo comme entreprise postale et de messagerie ; lors de son assemblée générale 2025, le groupe médiatique norvégien Polaris Media déclarait y détenir une participation de 34 %. En 2023, ses colis circulaient avec les distributeurs de journaux qui ont adopté le nom Helthjem en 2015. Méfie-toi toutefois des SMS usurpant son nom et menant vers des pages qui demandent les données de ta carte.

### À quelle heure livre Helthjem ?

Les livraisons à domicile peuvent avoir lieu sur une tournée de nuit. Lorsque Helthjem en programme une, le suivi affiche `Planlagt levering natt til …` la veille, avec la date à laquelle aboutit cette nuit. Peek affiche cette date comme jour prévu.

### Que signifie « Budet fikk ikke med seg pakken din ut i natt » ?

Le livreur de nuit n’a pas emporté ton colis. Il reste chez Helthjem en attente d’une tournée nocturne suivante.

### Pourquoi Helthjem ne trouve-t-il pas mon numéro de suivi ?

Soit Helthjem ne connaît pas le numéro ou ne le conserve plus, soit il appartient à un autre transporteur : les numéros Bring commencent aussi par `370` ou `373`. Vérifie les chiffres, essaie Bring ou demande à la boutique quel transporteur elle a réservé.

### Comment contacter Helthjem ?

Appelle le 400 64 009 (du lundi au vendredi de 8 h à 16 h, heure de Norvège) ou utilise le chat de [helthjem.no/kontakt-oss](https://helthjem.no/kontakt-oss). Pour un remboursement ou une réclamation, contacte la boutique qui a expédié le colis.

:::sources
- [Brønnøysund Register Centre: Helthjem Netthandel AS](https://virksomhet.brreg.no/nb/oppslag/enheter/914919010) – société à Oslo, services postaux et de messagerie
- [Brønnøysund Register Centre: Helthjem Netthandel AS avd Vestby](https://virksomhet.brreg.no/nb/oppslag/underenheter/925669946) – site de Vestby
- [Konkurransetilsynet: Schibsted Delivery's notice of its acquisition of Amedia Distribusjon (23 October 2023)](https://konkurransetilsynet.no/wp-content/uploads/2023/10/2023_0474-1-OFF-Schibsted-Delivery-AS-Amedia-Distribusjon-AS-1.pdf) – réseau Helthjem depuis 2015, distribution six jours par semaine, livraison pour boutiques, PostNord pour les gros colis, points de retrait, terminal de Vestby
- [Polaris Media: Annual general meeting 2025](https://www.polarismedia.no/wp-content/uploads/2025/05/Presentasjon-ordin%C3%A6r-generalforsamling-2025-1.pdf) – participation de 34 % dans Helthjem Netthandel
- [Forbrukerrådet: Netthandel](https://www.forbrukerradet.no/forside/okonomi-og-betaling/netthandel-misfornoyd/) – contacter d’abord le vendeur, médiation, remboursement par carte de crédit
- [Nkom: Slik kan du avsløre SMS-svindel](https://nkom.no/aktuelt/slik-kan-du-avslore-sms-svindel) – liens dans les SMS colis, fausses pages de carte bancaire, adresses .no
- [Politiet: Beskytt deg mot svindel og ID-tyveri](https://www.politiet.no/rad/beskytt-deg-mot-svindel-og-id-tyveri) – rechercher le site soi-même
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formats de numéros, suivi et page d’aide Helthjem, douze états et libellés, tournées de nuit, points de retrait et nouvelles étiquettes, PostNord, 4PX, champs lus par Peek et fréquence de vérification
:::
