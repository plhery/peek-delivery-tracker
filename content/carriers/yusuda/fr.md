---
title: Suivi Yusuda : numéros SYD…YQ, délais et livraison
description: Suivre un colis Yusuda depuis la Chine vers la France : numéros SYD…YQ et XM, délais indicatifs, douane UE, étapes planifiées et contacts du transporteur.
slug: suivi-yusuda
published: 2026-12-22
updated: 2026-12-24
---

Yusuda — officiellement Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`, également appelée YUSUDA Global Logistics et `裕速达`) — est un transitaire de Guangzhou (Chine). Il expédie des colis e-commerce vers l'Europe (dont la France, l'Allemagne, l'Italie, l'Espagne, les Pays-Bas et le Royaume-Uni), les États-Unis et le Canada, puis les remet à un transporteur local après dédouanement. Colle ton numéro `SYD…YQ` ou ta référence `XM` ci-dessus, ou saisis-le sur la page d'accueil de Yusuda (`www.ysdhy.cn`). Pas encore de numéro ? Voir [où trouver un numéro de suivi](guide:find-tracking-number).

## Numéros de suivi Yusuda

Les bordereaux Yusuda comptent 15 caractères : `SYD`, dix chiffres et `YQ`. Yusuda utilise aussi des références `XM` de 13 caractères : `XM`, un chiffre, quatre lettres ou chiffres comprenant au moins une lettre, puis six chiffres.

| Format | Exemple inventé | Ce que c'est |
| --- | --- | --- |
| `SYD` + 10 chiffres + `YQ` | `SYD4829173605YQ` | Bordereau international Yusuda de 15 caractères. |
| `XM` + 1 chiffre + 4 lettres/chiffres (au moins une lettre) + 6 chiffres | `XM4A9K2738194` | Référence Yusuda de 13 caractères. |
| `SYD` + 9 chiffres + `YQ` | `SYD482917360YQ` | Trop court : il manque un chiffre entre `SYD` et `YQ`. |

Si les quatre caractères après `XM` et un chiffre ne sont que des chiffres (`XM41234738194`, inventé), ce format correspond plutôt à [La Poste / Colissimo](carrier:la-poste). Les espaces, points et tirets sont ignorés dans Peek.

Lorsque le vendeur choisit un canal postal via Yusuda — China Post EUB, EMS ou E-Express —, le code est un numéro postal de 13 caractères finissant par `CN`, relevant de [China Post](carrier:china-post) ou d'[EMS](carrier:ems). Après dédouanement, un colis `SYD…YQ` passe chez un transporteur local sous un second numéro. Voir aussi [formats de numéros de suivi](guide:tracking-number-formats).

## Ce que signifient les statuts Yusuda

Yusuda gère la collecte à Guangzhou, le tri en entrepôt, l'exportation, le vol, le dédouanement à l'importation et la remise locale. Comme la page de Yusuda ne publie pas de liste de libellés, Peek classe les scans dans ces étapes :

| Étape dans Peek | Ce qui se passe |
| --- | --- |
| « Étiquette créée » | Bordereau enregistré ; Yusuda n'a pas encore scanné le colis à Guangzhou. |
| « Pris en charge » | Reçu, pesé et trié à l'entrepôt de départ de Yusuda. |
| « En transit » | Sorti d'exportation, en vol ou entre centres de tri. |
| « À la douane » | Contrôle douanier à destination (déclaration, TVA ou droits). |
| « En livraison » | En tournée avec le livreur local. |
| « Prêt à être retiré » | Disponible en bureau de poste, point relais ou consigne. |
| « Tentative de livraison » | Le livreur local n'a pas pu remettre le colis. |
| « À vérifier » | Incident, adresse incomplète ou blocage douanier. |
| « Livré » | Remis par le réseau de livraison local. |
| « Retourné à l’expéditeur » | Renvoi vers l'expéditeur après échec de livraison ou de dédouanement. |

**Étapes écrites à l'avance.** Le suivi de Yusuda utilise la même plateforme que [GZYL](carrier:gzyl), où toute la route — livraison comprise — peut être générée d'avance avant tout mouvement réel. Ces lignes sont un calendrier préétabli, pas des scans : même un « Delivered » écrit à l'avance ne prouve pas que tu as reçu le colis. Peek les sépare des vrais scans pour qu'elles ne modifient pas le statut.

## Lignes Yusuda et délais indicatifs

Sur sa page services sur `ysdhy.cn`, Yusuda indique des moyennes indicatives de la sortie d'entrepôt à la livraison, hors contrôles douaniers, jours fériés et météo :

| Canal | Poids max. | Délai indicatif | Détails publiés |
| --- | --- | --- | --- |
| Ligne Europe (`欧洲专线小包`) | 0,05–2 kg | 8–14 jours ouvrés (Europe de l'Ouest) | 20+ pays d'Europe (France, Allemagne, Italie, Espagne, Pays-Bas, Royaume-Uni…) ; TVA / IOSS ; livraison locale |
| Ligne États-Unis (`美国专线小包`) | 0,05–2 kg | 7–12 jours ouvrés | Vol direct depuis Guangzhou ; livraison locale |
| Ligne Canada (`加拿大专线小包`) | 0,05–2 kg | 9–15 jours ouvrés | Déclarations CBSA ; livraison locale |
| China Post EUB (`中邮EUB`) | 2 kg (côté ≤ 60 cm) | 10–20 jours ouvrés | Petit paquet recommandé économique (200+ destinations) |
| China Post EMS (`中邮EMS`) | 30 kg | 5–10 jours ouvrés (principaux pays développés) | Dédouanement prioritaire via le réseau postal (200+ destinations) |
| China Post E-Express (`中邮E特快`) | 2 kg | 6–12 jours ouvrés | Service postal à délai encadré (Europe, Amérique du Nord, Asie-Pacifique) |

## Livraison en France, en Belgique ou en Suisse et frais de douane

Après le dédouanement, Yusuda indique remettre le colis à un réseau de livraison local dans le pays de destination — en France, il peut s'agir par exemple de [La Poste / Colissimo](carrier:la-poste), [Chronopost](carrier:chronopost) ou [Colis Privé](carrier:colis-prive), en Belgique de [bpost](carrier:bpost) ou en Suisse de [La Poste suisse](carrier:swiss-post). Dès que le suivi Yusuda affiche ce partenaire et son numéro local, Peek le montre ; il suit le colis chez lui une fois que ce transporteur l'a scanné, si Peek peut lire son suivi. Avis de passage, nouvelles présentations et délais de retrait dépendent alors de ce transporteur local.

**Douane et TVA.** Pour les achats en ligne hors UE livrés en France ou en Belgique, s'ajoutent à la TVA un droit de douane temporaire de 3 € par « article de marchandise » jusqu'à 150 € (du 1er juillet 2026 au 1er juillet 2028) et la redevance européenne de 2 € par article (depuis le 1er novembre 2026). Selon *Your Europe*, un « article de marchandise » regroupe les produits de même code et pays d'origine (deux t-shirts = 3 €, un t-shirt et un pantalon = 6 €), et le vendeur ou transporteur perçoit le droit de 3 €. Vérifie sur ta facture si TVA (IOSS) et droits étaient inclus. En Suisse (hors UE), les règles suisses s'appliquent. Voir [colis bloqué à la douane](guide:customs) et [suivre un colis venant de Chine](guide:tracking-from-china).

## Colis Yusuda bloqué, en retard, perdu ou marqué livré

**Aucun scan au début.** Selon la FAQ de la page services de Yusuda, le premier scan apparaît généralement **24 à 48 heures** après la sortie d'entrepôt ; passé **72 heures** sans rien, demande au vendeur de vérifier auprès de son conseiller Yusuda.

**Pause en cours de route.** Plusieurs jours sans mise à jour sont normaux pendant le vol, la douane ou le transfert au transporteur local. Voir [pourquoi le suivi ne se met plus à jour](guide:tracking-not-updating).

**Retard, perte, avarie ou livré non reçu.** Yusuda sert les commerçants : contacte d'abord le vendeur ou la plateforme. Dans l'UE (France, Belgique), *Your Europe* rappelle que le commerçant doit livrer sous 30 jours (sauf autre délai convenu) et répond de tout dommage jusqu'à la réception, avec une garantie légale gratuite d'au moins 2 ans en cas de produit défectueux. Si la commande n'arrive pas à temps, accorde-lui un délai supplémentaire raisonnable ; s'il ne livre toujours pas, tu peux annuler et te faire rembourser (sans délai supplémentaire s'il refuse de livrer ou si la date était essentielle et annoncée avant l'achat). Si le colis est marqué livré sans rien recevoir, vérifie boîte aux lettres, gardien et voisins, puis préviens le vendeur. Voir [livré mais non reçu](guide:delivered-not-received), [colis endommagé](guide:damaged-parcel), [colis perdu](guide:lost-parcel) et [retour à l'expéditeur](guide:returned-to-sender).

## Contacter Yusuda

Commence par le vendeur, qui dispose d'un conseiller dédié chez Yusuda. Tels que lus le 22 décembre 2026 sur la page contact de `ysdhy.cn` (en chinois, heure de Pékin) :

- **Téléphone :** `19919081024` (`+86 199 1908 1024` depuis l'étranger)
- **E-mail :** 3971994207@qq.com
- **Horaires :** du lundi au samedi, de 9 h à 18 h (hors jours fériés légaux chinois)
- **Localisation :** Guangzhou, province du Guangdong (la page indique de demander l'adresse complète du bureau à un conseiller)

Ignore le formulaire de la page contact : celle-ci précise qu'il s'agit d'un formulaire de démonstration (`当前为前端演示表单`) et invite à appeler le `19919081024`.

## Suivre un colis Yusuda avec Peek

Colle ton numéro `SYD…YQ` ou ta référence `XM` dans [Peek](/). Si Yusuda n'est pas proposé seul, appuie sur « Changer » lors de l'ajout (ou « Changer de transporteur » ensuite) et sélectionne Yusuda (la recherche sur `YUSUDA` ou `裕速达` fonctionne aussi).

Peek affiche le statut, les scans avec leurs lieux en heure locale (convertis depuis l'heure de Pékin), le pays de destination et le transporteur local dès que Yusuda transmet son numéro, tout en séparant les étapes écrites à l'avance des vrais scans. Le bouton « Ouvrir le site Yusuda » ouvre la page de suivi de Yusuda. Peek n'affiche ni date de livraison prévue, ni poids, ni signature ou preuve de livraison, et ne peut pas contacter Yusuda ou le vendeur pour toi.

## Questions fréquentes sur le suivi Yusuda

### Yusuda est-elle une société fiable ?

Yusuda est le nom commercial de Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`), dont le site affiche le numéro ICP `粤ICP备2026171493号`. Sa page de présentation sur `ysdhy.cn` indique une fondation en 2016 avec les canaux China Post, l'ouverture de sa ligne États-Unis en 2019, l'ajout des lignes Europe et Canada en 2022 et le lancement du suivi en ligne en 2024.

### Les délais annoncés par Yusuda sont-ils garantis ?

Non. Dans la FAQ de sa page services, Yusuda précise que tous les délais publiés sont des moyennes indicatives en conditions normales, hors contrôles douaniers, jours fériés et météo extrême ; seul un produit postal à délai encadré comme China Post E-Express comporte des normes plus précises, soumises aux conditions du canal.

### Yusuda accepte-t-elle les batteries, liquides ou poudres ?

Selon la FAQ de Yusuda, certains produits à batterie intégrée peuvent être déclarés sur certaines lignes dédiées avec une fiche MSDS ou les documents de batterie conformes aux règles aériennes. Les batteries seules, liquides, poudres et objets magnétiques restent très restreints et exigent une confirmation séparée avant expédition.

:::sources
- [Yusuda : Accueil](http://www.ysdhy.cn/) – raison sociale `广州裕速达货运代理有限公司`, canaux, suivi, téléphone `19919081024`, e-mail `3971994207@qq.com`, ICP `粤ICP备2026171493号`
- [Yusuda : À propos](http://www.ysdhy.cn/about.html) – création en 2016, ligne États-Unis (2019), Europe et Canada (2022), suivi en ligne (2024)
- [Yusuda : Services](http://www.ysdhy.cn/services.html) – délais, limites de poids, 20+ pays d'Europe (dont France), TVA/IOSS, FAQ délais indicatifs, batteries/liquides/poudres, fenêtre 24–48 h et seuil 72 h
- [Yusuda : Contact](http://www.ysdhy.cn/contact.html) – téléphone `19919081024`, e-mail `3971994207@qq.com`, lundi–samedi 09:00–18:00 hors jours fériés, Guangzhou (adresse détaillée sur demande), formulaire de démonstration
- [Commission européenne : Réforme douanière UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de 3 € (≤ 150 €, jusqu'au 1er juillet 2028) et redevance de 2 € (depuis le 1er novembre 2026)
- [Your Europe : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – 30 jours, responsabilité du commerçant, garantie légale 2 ans, droit de 3 € par « article de marchandise »
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formats `SYD…YQ` et `XM`, espaces/points/tirets, heure de Pékin, étapes écrites à l'avance, bascule transporteur local
:::
