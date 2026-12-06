---
title: Suivi Foshan Qianhe (FSQH) : numéros QH…FS et statuts
description: Suis un colis Foshan Qianhe (FSQH, 佛山乾和) venu de Chine : format QH…FS, sens des lignes en chinois et en anglais, livreur, douane en France et Peek.
slug: suivi-foshan-qianhe
published: 2026-12-05
updated: 2026-12-05
---

Foshan Qianhe (FSQH, `佛山乾和国际供应链管理有限公司`) est un commissionnaire de transport chinois qui se présente comme agent de premier rang (`一级代理`) pour le fret maritime, aérien et ferroviaire, et propose aussi l'express international, les petits colis et des lignes dédiées (`国际快递`, `国际小包`, `国际专线`). Colle ton numéro `QH…FS` de 16 caractères dans le champ ci-dessus, ou saisis-le sur le traceur de Foshan Qianhe (`轨迹查询`, `fsqh.hailei2018.com:8082`). Peek interroge directement ce traceur, affiche en anglais les lignes chinoises qu'il connaît et suit le livreur suivant quand Foshan Qianhe en donne un que Peek reconnaît.

## Numéro de suivi Foshan Qianhe : à quoi il ressemble

Un numéro Foshan Qianhe compte 16 caractères : `QH`, douze chiffres et `FS`. Avec des chiffres inventés :

:::anatomy QH 482917360514 FS
- QH | Préfixe
- 482917360514 | Douze chiffres
- FS | Suffixe
:::

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `QH482917360514FS` | `QH`, douze chiffres et `FS` : un numéro Foshan Qianhe. Peek interroge Foshan Qianhe en premier, avant [DHLink](carrier:dhlink), qui utilise aussi ce format. |
| `QH48291736051FS` | Seulement onze chiffres entre `QH` et `FS` : pas le format de Foshan Qianhe. Vérifie s'il manque un chiffre. |

Espaces, tirets et minuscules sont ignorés dans Peek.

**Où le trouver.** Foshan Qianhe travaille pour des expéditeurs professionnels : c'est la boutique ou le vendeur qui t'envoie le numéro, dans l'e-mail d'expédition ou sur la page de ta commande. Voir [comment trouver son numéro de suivi](guide:find-tracking-number).

## Statuts de suivi Foshan Qianhe expliqués

Foshan Qianhe ne publie pas de liste de statuts. Son traceur, sur la plateforme Hualei (华磊), mélange des lignes en anglais et des lignes en chinois sur l'entrepôt, l'export et le vol. Peek affiche en anglais les lignes chinoises qu'il connaît et range chaque ligne dans une étape :

| Foshan Qianhe indique | Ce que cela veut dire pour toi | Peek affiche |
| --- | --- | --- |
| `The electronic information of the goods has been received.`, `Shipment information received`, `Shipping Label Created` | Les données de l'envoi sont arrivées (`Shipping Label Created` est l'étiquette de [GOFO](carrier:gofo) sur la ligne vers les États-Unis) : Foshan Qianhe n'a pas encore le colis. | « Étiquette créée » |
| `Package received and scanned at warehouse` | Premier scan à l'entrepôt de Canton (Guangzhou) : Foshan Qianhe a ton colis. | « Pris en charge » |
| `Package departed from the warehouse`, `您的物品已离开华东仓` (*Your item has left the East China warehouse*), `货物发往机场途中` (*On the way to the airport*), `货物到达机场` (*Arrived at the airport*) | Départ de l'entrepôt, puis route vers l'aéroport de départ. | « En transit » |
| `国内清关完成` (*Export customs clearance completed*), `Customs export clearance completed`, `出口申报完成` (*Export declaration completed*) | Dédouanement à l'export en Chine : une étape de routine avant le vol, pas un blocage. | « En transit » |
| `安排航班中` (*Arranging a flight*), `Package handed over to airline`, `Package in transit to destination country` | Vol en préparation, colis remis à la compagnie aérienne, puis en vol. | « En transit » |
| `航班起飞，预计航班落地时间(…)` (*Flight departed, expected to land on …*) | L'avion est parti ; la date entre parenthèses est l'atterrissage prévu, le mois en premier. | « En transit » |
| `Flight ETD …`, `Flight ETA …` | Jour de départ ou d'arrivée prévu du vol réservé : une prévision, pas un mouvement. | l'étape du scan précédent |
| `航班落地，清关中` (*Flight landed, customs clearance in progress*) | L'avion a atterri dans le pays de destination ; le dédouanement à l'import est en cours. | « À la douane » |
| `清关完成` (*Customs clearance completed*), `Released from customs: customs cleared.` | Dédouané à l'import : le colis repart. | « En transit » |
| `已交仓` (*Handed to the warehouse*) | Remis à l'entrepôt de la ligne dans le pays de destination, d'où le livreur local le prend. | « En transit » |
| `Votre colis est en transit sur nos plateformes logistiques.` | Ligne de Colissimo, que le traceur recopie un jour après la remise à l'entrepôt de destination. | « En transit » |

**Horloges.** Le traceur n'indique pas de fuseau horaire. Les lignes enregistrées en Chine (en chinois, marquées `CN` ou sans lieu) sont lues à l'heure de Pékin ; les lignes de GOFO sont lues sur l'horloge de sa station ou de l'État américain cité ; les autres lignes venues de l'étranger gardent l'heure locale affichée. Peek affiche ensuite chaque heure dans ton fuseau (« Heures dans ton fuseau horaire : … »).

## Qui livre les colis Foshan Qianhe en France

Le site de Foshan Qianhe ne dit pas qui livre où. Après le dédouanement, Foshan Qianhe confie le colis à un livreur du pays de destination : [GOFO](carrier:gofo) sur la ligne vers les États-Unis, [Royal Mail](carrier:royal-mail) sur la ligne vers le Royaume-Uni. Peek suit ces deux-là automatiquement quand le numéro inscrit dans la fiche de Foshan Qianhe a leur format. Vers la France, le traceur recopie parfois une ligne de [Colissimo](carrier:la-poste) (voir le tableau plus haut). Pour un autre livreur que GOFO ou Royal Mail, le plus sûr est d'ajouter son numéro dans Peek comme un colis à part, si le vendeur ou le traceur de Foshan Qianhe te le donne.

**Si La Poste livre ton colis** et que tu es absent, un avis de passage, un e-mail ou un SMS te prévient. Tu peux demander une nouvelle livraison dès le lendemain ou dans les 6 jours suivants, ou un retrait dès le lendemain au bureau de poste ou dans un relais commerçant. Le colis y est gardé 15 jours au bureau de poste, 14 en relais commerçant et 5 en consigne Pick Up Station, en jours calendaires à compter du lendemain du dépôt de l'avis. Prends l'avis et une pièce d'identité. Voir aussi [livraison manquée](guide:missed-delivery).

## Douane et taxes à l'arrivée en France

Les lignes de Foshan Qianhe montrent le dédouanement à l'import à l'arrivée (`航班落地，清关中`, puis `清关完成`). Ce que tu paies dépend de ce que le vendeur a déjà encaissé à l'achat. Selon la douane française :

- **Droit de douane forfaitaire :** 3 € par catégorie d'article depuis le 1er juillet 2026, pour les ventes à distance d'une valeur inférieure ou égale à 150 €. Deux t-shirts identiques de couleurs différentes peuvent compter comme une seule catégorie ; un t-shirt et un jouet en font deux. Au-delà de 150 €, ce sont les droits de douane de droit commun.
- **Frais de traitement :** 2 € par catégorie d'article depuis le 1er novembre 2026, sans seuil de valeur. Ils s'ajoutent au droit de 3 € jusqu'à 150 €.
- **TVA :** due dès le premier euro en France métropolitaine sur les achats venus d'un pays hors de l'Union européenne.
- **Frais du transporteur :** des honoraires que le transporteur perçoit pour les opérations de dédouanement faites pour ton compte. Ils n'ont aucun lien avec ce que la douane perçoit.

Le droit de 3 € et les frais de 2 € sont dus par la plateforme, le vendeur ou le transporteur : ils peuvent être compris dans le prix payé à l'achat ou demandés plus tard, parfois par le transporteur à la réception. La douane ne s'adresse jamais aux particuliers pour ces montants : une demande de paiement en son nom est une arnaque. Si tu refuses de payer ce que le transporteur demande, il peut garder le colis un temps ou le retourner à l'expéditeur. Voir [colis bloqué en douane](guide:customs).

## Colis Foshan Qianhe bloqué, introuvable ou perdu

**Introuvable.** Vérifie les douze chiffres entre `QH` et `FS`. Tant que les données du vendeur ne sont pas arrivées chez Foshan Qianhe, son traceur ne connaît pas le numéro. Peek affiche alors « En attente de Foshan Qianhe » et continue de vérifier ; si le numéro reste inconnu après deux jours, il affiche « Numéro de suivi à vérifier ». Demande au vendeur de confirmer le numéro.

**Seulement la première ligne.** `The electronic information of the goods has been received.` ou `Shipping Label Created` veut dire que le vendeur a enregistré l'envoi, mais que l'entrepôt ne l'a pas encore scanné. Si rien ne suit au bout de quelques jours, demande au vendeur s'il a vraiment expédié le colis.

**Silence pendant le vol ou la douane.** Après `航班起飞…` ou `航班落地，清关中`, le suivi peut rester muet plusieurs jours. Voir [pourquoi le suivi ne bouge plus](guide:tracking-not-updating) et [suivre un colis venu de Chine](guide:tracking-from-china).

**Perdu, abîmé, retourné ou indiqué livré mais pas reçu.** Regarde si Peek affiche un livreur local, puis contacte la boutique ou la marketplace pour un remboursement ou un nouvel envoi : c'est elle qui a réservé le transport. Si c'est Colissimo qui livre, La Poste précise que le destinataire ne peut pas prétendre à une indemnisation en cas de perte ou d'avarie : seul l'expéditeur y a droit. Voir [colis perdu](guide:lost-parcel) et [colis indiqué livré mais non reçu](guide:delivered-not-received).

## Contacter Foshan Qianhe

Le site de Foshan Qianhe (`fsqh.hailei2018.com`), en chinois seulement, s'adresse aux expéditeurs professionnels (espace membre, calcul de tarif). Il n'affiche que des numéros de portable en Chine continentale, sans adresse, e-mail ni formulaire. Pour un retard, un remboursement ou un colis perdu, contacte la boutique ou la marketplace où tu as commandé.

## Suivre un colis Foshan Qianhe avec Peek

Colle un numéro `QH…FS` dans [Peek](/) : Peek interroge Foshan Qianhe en premier. Un lien du traceur de Foshan Qianhe contenant `documentCode=` classe aussi le colis chez Foshan Qianhe. Peek suit plus de 5 500 transporteurs : si un autre est proposé, touche « Changer » et choisis Foshan Qianhe sous « Tous les transporteurs » (chercher FSQH, 乾和 ou 佛山乾和 le trouve aussi), ou utilise « Changer de transporteur » sur un colis déjà ajouté.

Peek affiche l'étape actuelle, chaque ligne avec son lieu, le pays de destination et, s'il diffère de celui que tu as saisi, le numéro de suivi de Foshan Qianhe. Quand la fiche de Foshan Qianhe porte un numéro GOFO ou Royal Mail, Peek affiche « Livraison par GOFO » (ou Royal Mail) et ce numéro, puis interroge ce livreur ; tant qu'il n'a que l'annonce du colis, sans scan propre, Peek affiche « Annoncé à GOFO, pas encore reçu ». Dès que ce livreur montre un scan au moins aussi récent que la dernière ligne de Foshan Qianhe, Peek suit le colis chez lui et garde l'historique de Foshan Qianhe. Peek écarte le nombre de colis, le poids, la référence client, les noms, l'adresse, les codes postaux, le signataire, la preuve de livraison et le paiement, et n'affiche pas de date de livraison prévue : le traceur n'en donne pas.

Tant que tu gardes le colis ouvert ou, le jour de la livraison, avec les notifications activées, Peek vérifie jusqu'à toutes les 10 minutes. Sinon, et après deux jours sans nouveauté (12 heures sur « Étiquette créée » ou « Pris en charge »), il vérifie toutes les heures, et toutes les 6 heures après sept jours sans nouvelle sur « Étiquette créée ». Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison.

Après quatre jours sans nouvelle ligne sur « Étiquette créée », « Pris en charge » ou « En transit », Peek signale le jour de la dernière ligne (« Aucune mise à jour depuis lun 12 oct ») et rappelle : « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. » Après plus de trois semaines : « Rien de nouveau depuis plus de trois semaines. Si le colis n’est toujours pas arrivé, contacte le vendeur. » Sur « Étiquette créée », Peek dit plutôt : « L’expéditeur ne l’a pas encore remis à Foshan Qianhe. » Alertes : « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Peek ne peut ni rediriger ton colis ni contacter Foshan Qianhe pour toi.

## Questions fréquentes sur le suivi Foshan Qianhe

### Qu'est-ce que Foshan Qianhe (FSQH) ?

Un commissionnaire de transport chinois (`佛山乾和国际供应链管理有限公司`) : fret maritime, aérien et ferroviaire, express international, petits colis et lignes dédiées depuis la Chine.

### Pourquoi Peek interroge-t-il d'abord Foshan Qianhe pour un numéro QH…FS ?

DHLink utilise aussi le format `QH` + douze chiffres + `FS`. Peek désigne donc Foshan Qianhe comme premier candidat et l'interroge avant DHLink.

### Qui livre un colis Foshan Qianhe en France ?

Le site de Foshan Qianhe ne le dit pas. Le traceur recopie parfois une ligne de Colissimo ; pour connaître le livreur et son numéro, regarde le traceur de Foshan Qianhe ou demande au vendeur.

### Que veut dire `已交仓` sur un suivi Foshan Qianhe ?

`已交仓` (*Handed to the warehouse*, « En transit » dans Peek) : le colis est dédouané et remis à l'entrepôt de la ligne dans le pays de destination, d'où le livreur local le prend.

### Comment contacter Foshan Qianhe pour un colis en retard ou perdu ?

Son site ne donne que des numéros de portable en Chine. Contacte la boutique où tu as commandé : c'est elle qui a confié le colis à Foshan Qianhe.

:::sources
- [Foshan Qianhe : 首页 (accueil)](http://www.fsqh.hailei2018.com/) – nom `佛山乾和国际供应链管理有限公司`, rubriques 国际快递, 国际小包 et 国际专线, espace membre, champ de suivi, calcul de tarif par pays et poids, numéro de portable en en-tête
- [Foshan Qianhe : 公司介绍 (présentation)](http://www.fsqh.hailei2018.com/about.aspx) – agent de premier rang (一级代理) pour le fret maritime, aérien et ferroviaire
- [Foshan Qianhe : 联系我们 (contact)](http://www.fsqh.hailei2018.com/contact.aspx) – numéros de portable seulement, sans adresse ni e-mail
- [Foshan Qianhe : 轨迹查询 (traceur)](http://www.fsqh.hailei2018.com:8082/trackIndex.htm) – suivi par numéro, colonnes de la fiche
- [Douane : Petits colis : ce qui change pour vos achats en ligne](https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne) – 3 € par catégorie d'article depuis le 1er juillet 2026, 2 € de frais de traitement depuis le 1er novembre 2026, droit commun au-delà de 150 €, redevables, collecte à l'achat ou plus tard, la douane ne s'adresse pas aux particuliers, refus de payer
- [Douane : Vous achetez sur internet](https://www.douane.gouv.fr/demarche/vous-achetez-sur-internet) – TVA dès le premier euro en France métropolitaine, taxes demandées à la réception par le transporteur, honoraires de dédouanement du transporteur
- [Commission européenne : Réforme douanière de l'UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de 3 € par article jusqu'à 150 € depuis le 1er juillet 2026, frais de traitement de l'Union de 2 € depuis le 1er novembre 2026
- [La Poste : Récupérez vos courriers et colis après un premier passage du facteur](https://www.laposte.fr/conseils-pratiques/recuperez-vos-courriers-et-colis-apres-un-premier-passage-du-facteur) – avis de passage, nouvelle livraison ou retrait, garde de 15, 14 et 5 jours, pièce d'identité
- [Aide La Poste : Quelles sont les garanties et indemnisations pour un envoi avec Colissimo ?](https://aide.laposte.fr/kb/guide/fr/quelles-sont-les-garanties-et-indemnisations-pour-un-envoi-avec-colissimo-szK94qo8hI/Steps/5954606,5946756) – seul l'expéditeur est indemnisé, pas le destinataire
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – format `^QH\d{12}FS$` préféré avant DHLink, liens du traceur, plateforme Hualei, lignes et leur traduction, étapes, prévisions de vol, ligne Colissimo, relais vers GOFO et Royal Mail, horloges, ce que Peek lit et écarte
:::
