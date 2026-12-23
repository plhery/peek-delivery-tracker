---
title: Amazon Logistics suivi : où suivre ton colis et que faire
description: Suivi colis Amazon Logistics (numéro FR, BE ou TBA) : où suivre dans Vos commandes, différence avec Amazon Shipping, Amazon Locker (3 j) et service client.
slug: amazon-logistics-suivi
published: 2026-10-11
updated: 2026-12-23
---

Un numéro Amazon Logistics en `FR` ne se suit en général que dans le compte Amazon qui a passé la commande : ouvre Vos commandes, ou, si quelqu'un d'autre a commandé, demande-lui de partager le suivi depuis l'app Amazon. Peek peut suivre ce lien.

Amazon Logistics est le réseau de livraison d'Amazon : en France, des entreprises de livraison indépendantes livrent depuis les agences de livraison de proximité d'Amazon (en plus du groupe [La Poste](carrier:la-poste) et d'autres transporteurs) ; en Belgique, des partenaires locaux livrent notamment depuis l'agence d'Anvers aux côtés de [bpost](carrier:bpost). Amazon Logistics n'a pas de page de suivi publique. Selon ce que tu as en main :

- **Une commande passée sur Amazon** (numéro de commande comme `000-0000000-0000000`) : ton colis se suit dans Vos commandes, sur le site Amazon où tu as commandé (amazon.fr, amazon.com.be…). Si Vos commandes ou l'e-mail d'expédition donne le numéro d'un autre transporteur, La Poste par exemple, colle ce numéro dans le champ ci-dessus : Peek le suit chez ce transporteur.
- **Un numéro `TBA`, `FR` ou `BE`, ou un lien track.amazon** : colle-le ci-dessus. Peek interroge d'abord le suivi public d'Amazon. Celui-ci répond quand le vendeur expédie avec [Amazon Shipping](carrier:amazon-shipping), le service de livraison d'Amazon pour les entreprises, que tu aies commandé « sur Amazon.fr ou tout autre site internet », ou quand Amazon expédie pour un vendeur une commande passée ailleurs que sur Amazon. Peek suit alors le colis tout seul ; sinon, il te renvoie vers Vos commandes.

## Numéro de suivi Amazon Logistics : TBA, FR et les autres

Voici les formes que Peek reconnaît comme Amazon Logistics, avec des chiffres inventés :

| Forme (inventée) | Ce que c'est |
| --- | --- |
| `FR0000000000` | FR et 10 chiffres. |
| `BE0000000000` | BE et 10 chiffres. |
| `CH0000000000` | Un autre code pays européen et 10 chiffres (`DE`, `ES`, `IT`, `CH`…). |
| `TBA000000000000` | TBA et 12 chiffres. |
| `TBC000000000000` | TBC ou TBM et 12 chiffres. |
| `TBAU000000000` | TBAU et 9 chiffres : un numéro d'Amazon en Australie. |
| `TBR482917364` | TBR et 9 chiffres : un numéro d'Amazon au Brésil. |

Majuscules, minuscules, espaces et tirets sont acceptés.

Deux pièges. Un numéro de commande comme `000-0000000-0000000` n'est pas un numéro de suivi. Et deux autres lettres suivies de 10 chiffres, comme `US0000000000`, ne sont pas une forme Amazon Logistics pour Peek. Pas de numéro du tout ? Lis [où trouver son numéro de suivi](guide:find-tracking-number).

## Que signifient les statuts Amazon Logistics ?

Le statut d'Amazon, c'est le plus souvent un jour. Voici les mots de la page qu'ouvre un lien partagé depuis l'app Amazon, et ce que Peek affiche quand tu ajoutes ce lien :

| Amazon écrit | Ce que ça veut dire pour toi | Peek affiche |
| --- | --- | --- |
| `Livraison prévue demain`, `Arrive le jeudi` | Le colis est en route ou va bientôt partir. Le jour est une estimation et peut changer. | « En transit », ou « Étiquette créée » avant le départ |
| `Livraison prévue aujourd'hui` | Il est attendu aujourd'hui. C'est seulement quand Peek affiche « En livraison » qu'Amazon l'a signalé chez le livreur. | « En transit », puis « En livraison » |
| `Livré aujourd'hui` | Pour Amazon, le colis est livré. Tu n'as rien ? Lis [colis livré mais non reçu](guide:delivered-not-received). | « Livré » |
| `Livré`, pour un colis envoyé dans un Locker ou un point de retrait | Il y est arrivé et t'attend. Va le chercher avant la date limite. | « Prêt à être retiré » |
| Probablement livré (en anglais, `Likely delivered`) | Amazon ne peut plus suivre le colis et suppose seulement qu'il est arrivé. Si tu ne l'as pas, contacte Amazon. | La dernière étape connue |
| `Date de livraison actuellement indisponible` | Le colis est en retard et Amazon n'a pas de nouvelle date. Contacte Amazon plutôt que d'attendre. | « À vérifier » |
| Annulé (en anglais, `Cancelled`) | Le colis repart chez Amazon, par exemple parce qu'il a été refusé à la porte. | « À vérifier » |

Amazon écrit en général dans la langue de son site : sur amazon.de, `Ankunft heute` veut dire « Livraison prévue aujourd'hui ». Un lien partagé ne montre ni scans ni lieux, au mieux un créneau horaire, et cesse de marcher quelques semaines après la livraison.

## Livraison Amazon Logistics : jour de livraison et points de retrait

Les options ci-dessous sont celles d'amazon.fr.

**Choisir son jour.** Si tu es membre Prime, l'option « Mon Jour Amazon » te permet de choisir le jour de la semaine où tu reçois tes articles éligibles.

**Amazon Locker.** Choisis une consigne Amazon Locker au moment de commander, ou ajoute-la à ton carnet d'adresses dans Vos adresses. Quand le colis est arrivé, Amazon t'envoie un e-mail de confirmation de livraison avec les instructions. Dans la plupart des Lockers, le code à six chiffres de cet e-mail suffit ; certains demandent de scanner un code-barres ou d'utiliser l'application Amazon, alors garde ton téléphone sur toi. Pour qu'une autre personne retire le colis, transfère-lui l'e-mail. Tu as trois jours calendaires : passé la date indiquée dans l'e-mail, Amazon renvoie automatiquement le colis et te rembourse.

**Amazon Counter.** C'est un commerce partenaire que tu choisis comme adresse de livraison. À l'arrivée du colis, tu reçois un e-mail avec un code-barres unique, que le personnel scanne pour te remettre le colis.

**Points relais.** Amazon livre aussi dans les points de retrait de ses partenaires, comme [Mondial Relay](carrier:mondial-relay), [Relais Colis](carrier:relais-colis) ou La Poste.

## Colis Amazon Logistics en retard ou pas reçu

Pour un colis en retard ou marqué livré mais introuvable, contacte le service client Amazon (voir plus bas). Si l'article est vendu et expédié par un vendeur Marketplace, contacte d'abord le vendeur. Si le problème n'est pas réglé avec lui, la Garantie A à Z te permet de demander un remboursement à Amazon quand la livraison ou l'état de l'article ne te convient pas.

Les étapes pas à pas sont dans [colis livré mais non reçu](guide:delivered-not-received) et [suivi de colis qui ne bouge plus](guide:tracking-not-updating). Qui expédie quelle commande : [suivre une commande Amazon](guide:amazon-orders).

## Amazon Logistics contact : passer par le service client Amazon

Pour une question de livraison, Amazon renvoie vers son service client. Voici ce qu'en dit About Amazon, lu le 27 octobre 2026 :

- **La page Service client** d'amazon.fr regroupe l'aide, le suivi des colis et les retours. Pour ouvrir le chat, clique sur « Autres sujets et anglais », sous la liste de tes articles commandés, puis sur « Nous contacter ». Dans l'application, ouvre « Autres sujets et anglais », puis « J'ai toujours besoin d'aide ».
- **L'assistant virtuel** répond 24 h/24, 7 j/7 et peut passer la conversation à un conseiller.
- **Les conseillers** répondent par chat ou par téléphone de 6 h à minuit, 7 j/7. Pour être appelé, choisis « Demander à être rappelé » dans le chat.
- **En Belgique**, amazon.com.be a son propre service client, en français, en néerlandais ou en anglais.

> Amazon prévient : si tu reçois un message sur une commande, ne réponds pas et ne clique sur aucun lien ; vérifie dans ton compte ou dans l'application Amazon que la commande figure bien dans ton historique. Amazon ne te demandera jamais de payer par téléphone ou par e-mail, ni d'acheter une carte cadeau. N'appelle pas un numéro reçu par SMS ou par e-mail, ou trouvé sur un moteur de recherche, et signale le message avec l'outil de signalement d'Amazon. Les autres signes d'un faux message sont dans [arnaque colis par SMS](guide:delivery-scam-texts).

## Suivre un colis Amazon Logistics avec Peek

[Peek](/) ne peut pas suivre un colis Amazon Logistics à partir de son numéro : Amazon n'affiche son historique et sa photo que dans ton compte, et un lien partagé depuis l'app Amazon ne donne que le statut et le jour prévu. Colle l'un de ces numéros, ou un lien track.amazon, et Peek vérifie d'abord le suivi public d'Amazon Shipping (track.amazon.fr pour un numéro FR ou BE). Si Amazon répond, Peek suit le colis comme un colis [Amazon Shipping](carrier:amazon-shipping) et affiche « Le suivi public est disponible avec Amazon Shipping. Peek te tiendra au courant de cette livraison. » Si Amazon ne donne plus son historique, Peek le dit et tu peux garder le colis comme référence.

Sinon, Peek affiche « Peek ne peut pas suivre ce numéro : Amazon n’affiche son suivi que dans ton compte Amazon. » et « Dans l’app Amazon, ouvre le suivi du colis, partage-le et choisis Peek, ou colle le lien dans Peek. », avec le bouton « Voir mes commandes Amazon », qui ouvre l'historique de commandes du site que désigne le numéro : amazon.fr pour FR, amazon.com.be pour BE, amazon.de pour CH, amazon.com pour TBA, amazon.ca pour TBC, amazon.com.mx pour TBM, amazon.com.au pour TBAU et amazon.com.br pour TBR. Si la vérification échoue, touche « Réessayer ». Un numéro de commande donne « On dirait un numéro de commande Amazon ».

## Questions sur le suivi Amazon Logistics

### Comment suivre un colis Amazon Logistics (numéro FR, BE ou TBA) ?

Ouvre **Vos commandes** sur le site Amazon où tu as commandé (amazon.fr, amazon.com.be…) : par son numéro, Amazon Logistics n'affiche son suivi que dans ton compte (ou via un lien partagé depuis l'app Amazon, que Peek peut suivre). Tu peux aussi coller ton numéro `FR`, `BE` ou `TBA` ci-dessus : s'il passe par le suivi public d'[Amazon Shipping](carrier:amazon-shipping) (track.amazon.fr pour un numéro FR ou BE), Peek le suit directement ; sinon il t'envoie vers Vos commandes.

### Que veut dire un numéro de suivi TBC sur Amazon ?

C'est une forme de numéro Amazon : TBC et 12 chiffres, comme TBA ou TBM. Si Amazon Shipping ne le connaît pas, le bouton « Voir mes commandes Amazon » de Peek ouvre amazon.ca ; ton colis se suit, lui, dans Vos commandes sur le site où tu as commandé.

### Pourquoi mon numéro de suivi Amazon ne marche pas ailleurs ?

Parce qu'Amazon Logistics n'affiche pas le suivi d'un numéro en dehors de ton compte : il ne se suit que dans Vos commandes, ou via un lien partagé depuis l'app Amazon que Peek peut suivre. Un numéro accepté par track.amazon.fr est un colis Amazon Shipping, ou une commande passée hors d'Amazon et expédiée par Amazon : Peek peut le suivre.

### Comment contacter Amazon Logistics en Belgique ?

Par le service client Amazon du site où tu as commandé. Celui d'amazon.com.be répond en français, en néerlandais ou en anglais.

:::sources
- [About Amazon France : Les clients Amazon mettent leurs livreurs à l'honneur](https://www.aboutamazon.fr/actualites/activite-logistique/les-clients-amazon-mettent-leurs-livreurs-a-lhonneur) – entreprises de livraison indépendantes, agences de livraison d'Amazon, groupe La Poste
- [About Amazon (Europe) : Amazon announces plans to launch Amazon.com.be](https://www.aboutamazon.eu/news/job-creation-and-investment/amazon-announces-plans-to-launch-amazon-com-be-in-the-coming-months) – Amazon Logistics et les entreprises de livraison locales en Belgique, bpost
- [About Amazon (Europe) : Amazon announces plans to invest over €1 billion in Belgium](https://www.aboutamazon.eu/news/job-creation-and-investment/amazon-announces-plans-to-invest-over-1-billion-to-enhance-belgian-customer-experience) – agence de livraison d'Anvers, bpost
- [About Amazon (Europe) : Amazon.com.be launches in Belgium](https://www.aboutamazon.eu/news/amazon-prime/amazon-com-be-launches-in-belgium) – service client en français, néerlandais ou anglais
- [Amazon Shipping : Suivre votre colis](https://track.amazon.fr/) – commande passée sur Amazon.fr ou tout autre site, envoi créé par le vendeur avec Amazon Shipping
- [About Amazon France : Expédié par Amazon](https://www.aboutamazon.fr/actualites/innovations/expedie-par-amazon) – ventes sur Amazon ou via d'autres canaux de vente
- [About Amazon France : Garantir des livraisons fiables et efficaces](https://www.aboutamazon.fr/actualites/activite-logistique/garantir-des-livraisons-fiables-et-efficaces-pendant-les-periodes-exceptionnelles) – Mon Jour Amazon, points de retrait partenaires
- [About Amazon France : Comment retirer un colis dans un Amazon Locker](https://www.aboutamazon.fr/actualites/activite-logistique/comment-utiliser-amazon-locker) – e-mail, code à six chiffres, trois jours, renvoi et remboursement
- [About Amazon France : Un service de proximité très pratique](https://www.aboutamazon.fr/actualites/innovations/un-service-de-proximite-tres-pratique) – Amazon Counter, code-barres
- [About Amazon France : La Garantie A à Z](https://www.aboutamazon.fr/actualites/nos-boutiques/amazon-etend-les-protections-apportees-par-la-garantie-a-a-z-en-france) – vendeur d'abord, remboursement
- [About Amazon France : Comment contacter le service client Amazon](https://www.aboutamazon.fr/actualites/nos-boutiques/comment-contacter-le-service-client-amazon) – chat, téléphone, horaires, rappel
- [About Amazon France : Six conseils contre les arnaques](https://www.aboutamazon.fr/actualites/nos-boutiques/six-conseils-pratiques-pour-se-proteger-des-tentatives-darnaques-par-usurpation-didentite) – faux messages, signalement
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ce que Peek reconnaît et vérifie, Amazon Shipping et ventes hors d'Amazon (MCF) dans le suivi public d'Amazon
:::
