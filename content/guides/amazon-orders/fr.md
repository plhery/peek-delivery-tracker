---
title: Suivi de commande Amazon : trouver le numéro de suivi
description: Suivi de commande Amazon : où trouver le transporteur et le numéro de suivi dans Vos commandes, quoi faire avec Amazon Logistics et comment suivre dans Peek.
slug: suivi-commande-amazon
picture: Un téléphone affiche l'avancée d'une commande, deux camionnettes se passent un colis, et Pip regarde.
published: 2026-10-16
updated: 2026-12-16
---

Pour le suivi d'une commande Amazon, ouvre **Vos commandes** puis **Suivre le colis** : Amazon y affiche le transporteur et le numéro de suivi de chaque colis, distinct du numéro de commande à 17 chiffres. Copie ce numéro dans [Peek](/) pour suivre ton colis Amazon avec tous les autres, sur tous les sites Amazon ; si Amazon livre lui-même (Amazon Logistics), le suivi reste parfois réservé à ton compte Amazon. Dans les apps Peek pour iPhone, Android et Mac, tu peux aussi importer tes commandes Amazon : Peek trouve chaque colis pour toi.

## Où trouver le numéro de suivi sur Amazon ?

:::steps
- Ouvre Vos commandes | Sur le site, c'est en haut à droite. Dans l'application Amazon, touche l'icône en forme de personne, puis Vos commandes.
- Choisis Suivre le colis | Le bouton est à côté de chaque colis en route ou tout juste livré. Une commande en plusieurs colis a un bouton par colis.
- Copie le numéro de suivi | Le transporteur est en gras, Colissimo par exemple, et son numéro de suivi juste en dessous.
- Colle-le dans Peek | Peek reconnaît le transporteur et suit le colis.
:::

:::picture amazon-orders/orders-fr.webp 480x300
Vos commandes sur Amazon : une commande, avec le bouton Suivre le colis mis en évidence à côté. Une commande d'exemple, pas une vraie.
:::

:::picture amazon-orders/track-fr.webp 480x300
La page Suivre le colis d'Amazon : le transporteur Colissimo et, juste en dessous, le numéro de suivi, tous deux mis en évidence. Valeurs d'exemple.
:::

Sur les autres sites Amazon, les mêmes boutons s'appellent :

| Site | Vos commandes | Suivre le colis |
| --- | --- | --- |
| amazon.com, amazon.co.uk | Your Orders | Track package |
| amazon.de | Meine Bestellungen | Sendung verfolgen |
| amazon.it | I miei ordini | Traccia il mio pacco |
| amazon.es | Mis pedidos | Localiza tu paquete |
| amazon.pl | Moje zamówienia | Śledź przesyłkę |

### Pas de numéro de suivi ?

- **Une commande récente.** Le numéro apparaît en général quand le transporteur a le colis.
- **Amazon le livre lui-même.** La commande peut n'afficher aucun numéro, ou un numéro d'Amazon : deux lettres pour le pays et 10 chiffres, comme `FR1234567890`. Colle-le quand même dans Peek : Peek le suit si le suivi public d'Amazon le connaît, et te dit si seul ton compte Amazon le montre. Dans l'app Amazon, tu peux aussi ouvrir le suivi du colis, le partager et choisir Peek, ou coller le lien dans Peek : Peek le suit alors sans ton compte. Ou [importe tes commandes dans l'app](#importer-tes-commandes-amazon-dans-l-app), qui suit aussi ces colis.
- **Le numéro de commande,** trois groupes de chiffres comme `123-1234567-1234567`, n'est jamais un numéro de suivi.

## Importer tes commandes Amazon dans l'app

L'app Peek sur iPhone, iPad, Mac et Android lit elle-même tes commandes sur Amazon : tu n'as aucun numéro à copier.

:::steps
- Ouvre Importer depuis les boutiques | Dans l'app, ouvre Réglages, puis Importer depuis les boutiques, et choisis Amazon.
- Connecte-toi à Amazon | La page d'Amazon s'ouvre dans l'app. Ta connexion reste sur ton appareil, et Peek ne voit jamais ton mot de passe.
- Peek les suit | Peek ajoute les colis en route, y compris ceux qu'Amazon livre lui-même, et les commandes pas encore expédiées. Ceux déjà livrés, tu peux les ajouter depuis la liste.
:::

Les nouvelles commandes apparaissent ensuite quand tu ouvres Peek. Tu commandes sur plusieurs sites Amazon, comme amazon.fr et amazon.de ? Ajoute chacun : chaque site a sa propre connexion. Si tu tapes dans Peek un numéro de commande Amazon, ou un numéro que seul ton compte Amazon suit, Peek te propose aussi l'import.

## Claude ou ChatGPT peuvent-ils le faire pour moi ?

Oui, si l'assistant peut piloter un navigateur où tu es connecté à Amazon. Le plus fiable est ton propre navigateur, sur un ordinateur : Claude le fait avec Claude in Chrome, avec une offre Claude payante ; ChatGPT, depuis une conversation Work dans son application pour ordinateur, avec son extension de navigateur. Un assistant qui a son propre navigateur dans le cloud, comme un dot de ChatGPT, peut te demander de te connecter à Amazon dans ce navigateur, mais Amazon peut le refuser. Dans une conversation sans navigateur, ou qui peut seulement lire tes onglets ouverts, l'assistant n'a pas accès à tes commandes, et les e-mails d'Amazon ne donnent pas le numéro de suivi.

### Avec Peek dans l'assistant

Connecte Peek une fois. Dans Claude, ajoute « Peek Parcel Tracker » depuis le [répertoire de connecteurs de Claude](https://claude.ai/directory/peek-parcel-tracker). Dans ChatGPT, installe « Peek Parcel Tracker » depuis le [répertoire de plugins de ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31). [Toutes les étapes sont ici](guide:ai-assistants).

Puis demande :

> Importe mes colis Amazon dans Peek.

Peek indique à l'assistant où Amazon affiche les numéros. L'assistant ajoute chaque colis, avec le nom de son article, et te dit lesquels Amazon suit seulement dans ton compte.

### Sans le connecteur Peek

Copie ceci dans l'assistant :

> Importe mes colis Amazon dans Peek, dans ce navigateur, comme le montre https://peektracker.com/fr/guides/suivi-commande-amazon : copie le numéro de suivi de chaque colis depuis Vos commandes, puis Suivre le colis, et ajoute-le sur peektracker.com. Sur Amazon, lis seulement : n'achète, n'annule, ne retourne et ne modifie rien, et ne te connecte pas à ma place.

Connecte-toi d'abord à Peek dans ce navigateur : sans compte, Peek ne recherche que quelques colis par jour.

Dans les deux cas, l'assistant ne fait que lire Amazon. Si Amazon te demande de te connecter, fais-le toi-même dans cette fenêtre, puis redemande-lui.

Colis en retard, ou marqué livré mais introuvable ? Lis [livré mais pas reçu](guide:delivered-not-received) et [colis perdu](guide:lost-parcel).

:::sources
- [Amazon.fr : Suivre votre colis](https://www.amazon.fr/gp/help/customer/display.html?nodeId=GENAFPTNLHV7ZACW) – Vos commandes, Suivre le colis, les numéros de suivi ; la même page sur amazon.com, .co.uk, .de, .it, .es et .pl donne leurs mots
- [Amazon.fr : Coordonnées des transporteurs](https://www.amazon.fr/gp/help/customer/display.html?nodeId=GBPEXEXYULHB5WCH) – le nom du transporteur et le numéro de suivi sous Suivre le colis, un transporteur par colis
- [Amazon.fr : Informations de suivi manquantes](https://www.amazon.fr/gp/help/customer/display.html?nodeId=G6ZFEB9ZDU7QHMER) – pas de numéro tant que le colis n'a pas rejoint le transporteur
- [Amazon.fr : Livraisons d'Amazon Logistics](https://www.amazon.fr/gp/help/customer/display.html?nodeId=GEW3XT9JEMBLTKRV) – les colis qu'Amazon livre lui-même, suivis dans Vos commandes
- [Amazon Help : Return a Gift (en anglais)](https://www.amazon.com/gp/help/customer/display.html?nodeId=GMTDJ6XPUMN7NWNB) – le numéro de commande à 17 chiffres
- [About Amazon : How to track your packages (en anglais)](https://www.aboutamazon.com/news/retail/track-amazon-package) – le menu des commandes en haut à droite, l'icône en forme de personne dans l'application, Track package
- [Claude Help Center : Get started with Claude in Chrome (en anglais)](https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome) – les offres Claude payantes, le panneau latéral, Claude in Chrome dans les connecteurs d'une conversation
- [ChatGPT : Browser extension (en anglais)](https://learn.chatgpt.com/docs/chrome-extension) – installée depuis l'application ChatGPT pour ordinateur ; lit les sites où tu es connecté et agit dessus depuis une conversation Work dans cette application, et utilise aussi les plugins
- [ChatGPT : Browser (en anglais)](https://learn.chatgpt.com/docs/browser) – ChatGPT Work sur le web et sur téléphone utilise un navigateur dans le cloud, distinct du tien, et te demande de t'y connecter à un site, avec les offres Plus et Pro
- [ChatGPT : Meet dots (en anglais)](https://learn.chatgpt.com/docs/dots) – le navigateur d'un dot dans le cloud, sa demande de connexion, et le fait que certains sites bloquent les navigateurs dans le cloud
- [Amazon.com : Conditions of Use (en anglais)](https://www.amazon.com/gp/help/customer/display.html?nodeId=GLSBYFE9MGKKQXXM) – Amazon peut limiter, par des mesures techniques, l'usage de son site par un logiciel qui agit pour un client
- [Peek : Connecter Peek à Claude, ChatGPT ou Gemini](https://peektracker.com/fr/assistants) – les étapes de Peek pour Claude et ChatGPT
- [Peek sur GitHub : les outils des assistants](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – ce que Peek dit à un assistant sur Amazon : Your Orders, Track package, « Delivery By », « Tracking ID », lecture seule
- [Peek sur GitHub : textes en français](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/fr.json) – sans compte, quelques recherches par jour
- [Peek sur GitHub : Importer depuis les boutiques](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/SHOPS.md) – les apps lisent les commandes d'une boutique sur ses propres pages, sur l'appareil
- [Universal Parcel Scraper : données transporteurs](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers) – les formes des numéros d'Amazon
:::
