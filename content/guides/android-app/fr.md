---
title: Peek pour Android sur Google Play et F-Droid
description: Peek pour Android est sur Google Play et F-Droid, et aussi dans le dépôt F-Droid de Peek et sur GitHub. Sans compte. Ajoute le widget, partage tes liens vers Peek.
slug: application-suivi-colis-android
picture: Un téléphone Android avec le widget « Colis » sur son écran d'accueil, et Pip, le colis avec un visage, qui jette un œil par-dessus le téléphone.
published: 2026-11-19
updated: 2026-12-25
---

Peek pour Android est sur [Google Play](https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker) et [F-Droid](https://f-droid.org/packages/com.plhery.peekdeliverytracker/), et aussi dans le dépôt F-Droid de Peek et sur GitHub. Il demande Android 12 ou plus récent, pas de compte, et il ajoute un widget « Colis » à ton écran d'accueil et « Ajouter à Peek » à ton menu de partage.

Il suit les colis de plus de 5 500 transporteurs : colle un numéro de suivi, le lien d'un transporteur ou tout un e-mail d'expédition, et [Peek](/) trouve le transporteur et affiche le trajet sur une carte. Si un texte contient plusieurs numéros de suivi, Peek ajoute jusqu'à 10 colis d'un coup. C'est gratuit, sans achats intégrés et sans pub. Pour un iPhone, un iPad ou un Mac, voir [Peek pour iPhone, iPad et Mac](guide:iphone-app).

## Peek est-il sur Google Play ?

Oui. Sur ton téléphone Android, ouvre [Peek sur Google Play](https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker) et installe-le. Le bouton « Installer Peek » de [peektracker.com/android](https://peektracker.com/android), « Peek pour Android », y mène aussi, et la même page explique comment l'installer sans Google Play.

### Comment installer Peek sans Google Play ?

Installe-le depuis F-Droid, le magasin d'apps libres et open source : ouvre [Peek sur F-Droid](https://f-droid.org/packages/com.plhery.peekdeliverytracker/) sur ton téléphone, ou cherche « Peek » dans l'app F-Droid. Le bouton « Ouvrir F-Droid » de [peektracker.com/android](https://peektracker.com/android), sous « Sans Google Play », y mène aussi.

F-Droid compile lui-même chaque version à partir du code source de Peek, donc une nouvelle version y arrive plus tard que dans le dépôt de Peek et sur GitHub. Pour avoir chacune dès sa sortie, ajoute le dépôt de Peek à l'app F-Droid :

:::steps
- Copie l'adresse | Sur [peektracker.com/android](https://peektracker.com/android), sous « Sans Google Play », touche « Copier l’adresse ».
- Ajoute le dépôt | Dans l'app F-Droid, va dans **Paramètres** › **Dépôts** › **+**, puis colle l'adresse en entier.
- Installe Peek | Touche le nouveau dépôt pour voir ses apps, puis installe « Peek ». F-Droid n'installe rien tant que tu ne l'as pas choisi.
:::

Ou touche « Ouvrir GitHub » sur la même page : dans la version la plus récente des [versions de Peek sur GitHub](https://github.com/plhery/peek-delivery-tracker/releases), touche le fichier .apk, puis laisse ton navigateur l'installer. La version la plus récente y est marquée « Latest ».

Cette version est signée par Peek, pas par Google, donc elle ne peut pas mettre à jour une copie de Google Play, ni l'inverse : si tu as Peek depuis Google Play, ou une ancienne copie du dépôt ou de GitHub, désinstalle-la d'abord. F-Droid, le dépôt de Peek et GitHub proposent la même app signée, donc une copie venue de l'un se met à jour depuis les autres.

### Quelle différence entre les versions Google Play et F-Droid ?

| Quoi | Version Google Play | Version F-Droid et GitHub |
| --- | --- | --- |
| Services de Google | Firebase, ML Kit, Play Integrity | Aucun |
| Scanner de codes-barres | Oui | Non, et pas d'autorisation pour l'appareil photo |
| « Noter Peek » dans « Réglages » | Oui, il ouvre la page de Peek sur Google Play | Non |
| Notifications | Par les services Google Play | Par une app UnifiedPush comme ntfy, ou Peek vérifie environ toutes les 15 minutes |
| Signée et mise à jour par | Google, via Google Play | Peek, via F-Droid, ou d'abord via son propre dépôt |

Les notifications de chaque version sont expliquées dans [les notifications de livraison](guide:parcel-notifications).

## De quelle version d'Android Peek a-t-il besoin ?

Android 12 ou plus récent, dans les deux versions. Un appareil sans appareil photo au dos peut quand même l'installer, simplement sans le scanner.

Il parle onze langues : anglais, allemand, français, italien, espagnol, portugais, portugais du Brésil, polonais, russe, ukrainien et chinois simplifié. Choisis-en une dans « Réglages » › « Préférences » › « Langue » (« Réglages » s'ouvre avec le bouton du compte, en haut de « Livraisons »), ou dans le réglage de langue par app d'Android. Si tu la choisis dans les réglages de Peek, « Ajouter à Peek », le nom du widget dans le sélecteur et le raccourci « Ajouter un colis » restent dans la langue de ton téléphone ; les textes du widget lui-même suivent celle de Peek.

## Peut-on utiliser Peek sur Android sans compte ?

Oui. Colle un numéro de suivi sur le premier écran et Peek le suit, listé sur ce téléphone seulement ; le widget et le raccourci du prochain colis fonctionnent aussi. « Livraisons » affiche « Tous tes colis au même endroit », avec « Sur tous tes appareils et dans ChatGPT, ajoutés depuis tes e-mails, et bien plus encore. » et un bouton « Se connecter ».

Peek oublie un colis recherché 30 jours après sa livraison ; l'app garde alors sa dernière réponse, marquée « Plus mis à jour », jusqu'à ce que tu le supprimes. « Réglages » › « Sur cet appareil » › « Tout oublier » les oublie tous d'un coup. Les sauvegardes du téléphone lui-même incluent les colis qu'il suit et les préférences de Peek.

Un compte ajoute la même liste sur tous tes appareils et sur peektracker.com, les Amis, les e-mails de livraison et « Ajouter des colis par e-mail » ([suivre ses colis depuis ses e-mails](guide:add-parcels-by-email)). Connecte-toi avec « Continuer avec Google », « Se connecter par e-mail » ou « Continuer avec Apple », qui passe par le site de Peek. Une fois connecté, tu relies Peek à un assistant IA dans « Réglages » › « Livraisons » › « Assistants » : voir [le guide des assistants](guide:ai-assistants). « Explorer la démo », sur l'écran de connexion, ne demande pas de compte. [Utiliser Peek sans compte](guide:account-or-guest) compare les deux.

## Comment ajouter le widget Peek à mon écran d'accueil ?

Ajoute « Colis », l'unique widget de Peek, depuis le sélecteur de widgets, où il est décrit ainsi : « Consulte tes colis en route en un coup d’œil, le prochain en premier. » Les étapes de Google :

:::steps
- Ouvre les widgets | Sur un écran d'accueil, maintiens le doigt sur un espace vide, puis touche **Widgets**.
- Trouve Peek | Touche Peek pour voir son widget, « Colis ».
- Place-le | Maintiens le doigt sur le widget, fais-le glisser où tu veux, puis relâche.
:::

Google prévient : « Certaines de ces étapes ne s'appliquent qu'à Android 14 ou version ultérieure. »

« Colis » fait d'abord quatre cases sur deux et se réduit jusqu'à deux sur deux. Il liste les colis en route, puis ceux livrés dans la dernière journée, dans l'ordre de Peek. Chaque colis ouvre sa page ; le reste du widget ouvre ta liste. Il est redessiné au moins toutes les 20 minutes, et ses jours changent à minuit, même quand l'app est fermée. Quand [Peek IA](guide:peek-ai) a une estimation pour un colis, le widget ajoute « ✦ Peek IA » et quelques mots à côté de la date, là où ils tiennent ; « Réglages » › « Préférences » › « Peek IA » le désactive.

| Le widget affiche | Ce que ça veut dire |
| --- | --- |
| « Aucun colis en route pour le moment » | Aucun colis n'est en route : « Ajoute un numéro ou un lien de suivi pour commencer. » |

« Colis » ne s'ajoute qu'à l'écran d'accueil : il n'y a pas de widget pour l'écran verrouillé, ni rien qui ressemble aux activités en direct.

### Peek a-t-il des raccourcis sur son icône ?

Oui. Maintiens le doigt sur l'icône de Peek pour trouver « Ajouter un colis », qui ouvre l'écran du même nom, et un raccourci au nom de ton prochain colis en route, qui l'ouvre. Pour en épingler un sur ton écran d'accueil, maintiens le doigt dessus et fais-le glisser à sa place. Peek n'a pas de commandes vocales sur Android : ces raccourcis remplacent les actions Siri de l'iPhone.

## Comment partager un lien de suivi vers Peek sur Android ?

Partage-le et choisis « Ajouter à Peek », qui accepte tout texte ou lien partagé.

:::steps
- Partage | Partage le numéro de suivi, le lien ou la page depuis n'importe quelle app, puis choisis « Ajouter à Peek ».
- Enregistre | Sur la carte qui s'ouvre, touche « Enregistrer le suivi ». Elle indique « Enregistré. Ouvre Peek dans les 10 minutes pour vérifier et ajouter ton colis. »
- Ouvre Peek | Dans ces 10 minutes, « Ajouter un colis » s'ouvre avec les informations déjà remplies.
:::

Les liens de colis de Peek (peektracker.com/p/…) s'ouvrent dans l'app une fois qu'elle est installée. Pour envoyer un colis à quelqu'un d'autre, voir [partager le suivi d'un colis](guide:share-parcel).

### Peek peut-il scanner un code-barres sur Android ?

Seule la version Google Play le peut. Touche l'icône de code-barres au bout du champ de suivi (nom lu à voix haute : « Scanner le code-barres »), sur le premier écran ou dans « Ajouter un colis » ; avec une liste vide, il y a aussi un bouton « Scanner le code-barres ». « Scanner un code-barres de suivi » s'ouvre avec l'appareil photo arrière et suit le code-barres le plus proche du centre. Si tu refuses l'appareil photo, le scanner disparaît jusqu'à ce que tu l'autorises dans les paramètres d'Android. Tu ne sais pas quel numéro est le numéro de suivi ? Voir [où trouver son numéro de suivi](guide:find-tracking-number).

:::sources
- [Peek : Peek pour Android](https://peektracker.com/android) – Google Play, F-Droid, Android 12, le dépôt F-Droid, GitHub, la signature
- [Google Play : Peek](https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker) – la fiche de l'app
- [F-Droid : Peek](https://f-droid.org/packages/com.plhery.peekdeliverytracker/) – la fiche de l'app dans le catalogue de F-Droid
- [Peek : app Android (en anglais)](https://github.com/plhery/peek-delivery-tracker/blob/main/android/README.md) – les deux versions, la compilation de F-Droid à partir du code source avec la signature de Peek, contenu et rafraîchissement du widget, raccourcis, clés de signature, versions marquées Latest
- [Peek : fiche F-Droid (en anglais)](https://github.com/plhery/peek-delivery-tracker/blob/main/android/fdroid/com.plhery.peekdeliverytracker.yml) – nom, quelles copies antérieures désinstaller
- [F-Droid : Comment ajouter un dépôt à F-Droid](https://f-droid.org/fr/tutorials/add-repo/) – Paramètres › Dépôts › +, puis le choix des apps à installer
- [Peek : versions sur GitHub](https://github.com/plhery/peek-delivery-tracker/releases) – les fichiers .apk, la plus récente marquée Latest
- [Peek : textes en français](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/fr.json) – chaque libellé de Peek cité ici
- [Peek : manifeste Android](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/AndroidManifest.xml) – « Ajouter à Peek », liens de colis, appareil photo, sauvegardes
- [Peek : le widget « Colis »](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/res/xml/parcels_widget.xml) – écran d'accueil seulement, ses tailles
- [Peek : Peek IA dans le widget](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/kotlin/com/plhery/peekdeliverytracker/widget/WidgetPeekAi.kt) – « ✦ Peek IA » à côté de la date d'un colis, là où il tient
- [Peek : Réglages](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/kotlin/com/plhery/peekdeliverytracker/ui/settings/SettingsSheet.kt) – « Tout oublier », « Langue », pas d'activités en direct, « Peek IA »
- [Peek : le scanner de la version Play](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/play/kotlin/com/plhery/peekdeliverytracker/platform/CameraLabelScanner.kt) – codes-barres, autorisation de l'appareil photo
- [Peek : aide (en anglais)](https://peektracker.com/support.html) – pas besoin de compte, « Tout oublier »
- [Aide Android : Ajouter des applications, des raccourcis et des widgets aux écrans d'accueil](https://support.google.com/android/answer/9450271?hl=fr) – ajouter un widget, épingler un raccourci, Android 14
:::
