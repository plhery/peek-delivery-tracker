---
title: Suivi Poste Italiane : codes 1UW et 3UW, statuts et délais
description: Suivi colis Poste Italiane (Cerca Spedizioni / SDA / Crono) : codes 1UW, 3UW, 8UW, 5P et IT, traduction des statuts italiens, délais et +39 06 4526 3160.
slug: suivi-poste-italiane
published: 2026-11-17
updated: 2026-11-28
---

Poste Italiane est l'opérateur postal italien qui achemine aussi les commandes e-commerce (boutiques italiennes, Vinted, eBay) via ses réseaux Crono et SDA. Suis ton colis avec son *codice spedizione* (`1UW`, `3UW`, `8UW`, `5P`, `RA` ou code international en `…IT`) dans « Cerca Spedizioni » sur poste.it, dans l'app Poste Italiane ou ci-dessus — vers la France, la Belgique ou la Suisse, un code postal `…IT` bascule ensuite vers ta poste nationale après le centre d'échange italien.

## Numéro de suivi Poste Italiane : où le trouver et à quoi il ressemble

Poste l'appelle *codice spedizione*. Il figure sous le code-barres du reçu ou de la lettre de voiture (*lettera di vettura*) : saisis-le sans espaces ni tirets. En ligne, regarde l'e-mail de la boutique (ou le message Scegli Tu de Poste) ; en Italie, l'avis de passage (*avviso di giacenza*) porte le numéro du recommandé, le bureau de retrait et, le cas échéant, l'accès à Ritiro Digitale. Le « Codice Prenotazione Ritiro » (`CP` suivi de chiffres) ne sert qu'à un enlèvement expéditeur, pas au suivi. Rien reçu ? Voir [où trouver son numéro de suivi](guide:find-tracking-number).

Tous les exemples ci-dessous sont inventés :

| Numéro (inventé) | Ce que c'est |
| --- | --- |
| `RA00000000000` | `RA` et 11 chiffres : code d'envoi et recommandé. |
| `3UW0000000000` | `1UW`, `3UW` ou `8UW` et 10 lettres/chiffres : colis Poste Delivery Business. |
| `5PA0000000000` | `5P` et 11 lettres/chiffres : colis Crono. |
| `JF00000000000` | `EF`, `EG`, `GF`, `JF`, `JG` ou `LF` et 11 chiffres : Poste Delivery Web et MyPoste. |
| `JJITA0000000000000` | `JJITA` et 13 lettres/chiffres : code italien au format ISO. |
| `2IMA0000000000` | `2IMA` et 10 chiffres (ou `2IVC`, 4 chiffres, lettre/chiffre, 5 chiffres) : étiquette Posta1. |
| `000000A000000` | Chiffres et lettres mêlés (6 chiffres, lettre, 6 chiffres, ou début `1C`, `3C`, `9C`, `F`, `D`) : style SDA et Crono. |
| `050000201242` | 12 chiffres avec clé valide : l'exemple donné sur poste.it pour recommandés, assurés, actes judiciaires et colis. |
| `RR000000005IT` | Deux lettres, neuf chiffres et `IT` (`RR…IT`, `CW…IT`, `ZC…IT`) : envoi international parti d'Italie. |

Certains formats sont partagés : un code `5P` suivi de onze chiffres passant la clé Colissimo peut relever de [La Poste](carrier:la-poste) ; les 12 chiffres existent chez BRT ou [Colis Privé](carrier:colis-prive), et `000A00000000B`, `9C0000I000000` ou `9C0000J000000` chez [AliExpress / Cainiao](carrier:cainiao). Voir [reconnaître un numéro de suivi](guide:tracking-number-formats).

**Ce qui est suivi :** recommandés, envois assurés, actes judiciaires et colis (dès le jour ouvré suivant le dépôt en Poste Delivery Express, ex-Paccocelere, et Standard, ex-*pacco ordinario*). Poste Delivery International Express est suivi jusqu'à destination (hors Tunisie, Groenland, îles Féroé et certains codes postaux suisses) ; International Standard et Postapriority Internazionale s'arrêtent au centre d'échange italien sur poste.it. Posta Ordinaria (ex-Posta4) et Postamail Internazionale n'ont aucun suivi ; Posta1 a disparu le 1er mai 2026. Visibilité : 2 mois pour un colis, 24 mois pour un courrier.

## Statuts Poste Italiane : sens des messages en italien

Chaque scan comporte une phrase italienne issue de la *Legenda degli stati di spedizione*, affichée telle quelle dans Peek :

| Libellé Poste Italiane | Signification |
| --- | --- |
| `Presa in carico` | Envoi accepté et orienté vers sa destination. |
| `In attesa di sdoganamento` | Contrôle douanier en cours ; des documents peuvent être demandés. |
| `completata la fase di verifica per lo svincolo…` | Vérification douanière achevée, envoi dédouané. |
| `In transito` | En acheminement entre les centres de Poste Italiane. |
| `In transito presso il Centro di lavorazione Internazionale` | A quitté l'Italie vers un opérateur étranger (dernier scan pour Postapriority Internazionale et International Standard). |
| `presso il Centro di lavorazione Internazionale` | Même étape pour un recommandé, sur une ligne séparée après `In transito`. |
| `In consegna` | En tournée de livraison. |
| `consegna non andata a buon fine…` | Livraison échouée (par exemple adresse incomplète ou erronée). |
| `disponibile per il ritiro dal giorno lavorativo successivo alla data indicata` | Retrait possible au bureau de poste dès le jour ouvré suivant la date indiquée. |
| `disponibile per il ritiro entro i termini indicati su SMS/email` | Disponible en Punto Poste ou consigne (*locker*) dans le délai du SMS/e-mail. |
| `la spedizione è stata consegnata` | Livré. |
| `sono in corso delle verifiche sulla spedizione. contatta assistenza` | Vérification en cours : contacte le service client. |
| `in restituzione al mittente…` | En retour vers l'expéditeur. |
| `Resa al mittente` | Non distribué (garde expirée, adresse erronée ou refus) et renvoyé. |
| `Tracciatura non disponibile` | Dépôt très récent ou suivi expiré (2 mois colis, 24 mois courrier). |

`In consegna` reste parfois affiché après la remise ou pendant la garde au guichet, et un échec fait repasser l'envoi en `In transito`. Toute date prévue est « purement indicative » (*meramente indicativa*). Voir [comprendre les statuts de suivi](guide:tracking-statuses).

## Livraison en France, Belgique ou Suisse et retrait en Italie

**Vers la France, la Belgique ou la Suisse.** Un envoi postal `…IT` passe à la poste locale après le centre d'échange italien ; dans l'autre sens, poste.it n'affiche un envoi étranger qu'après sa prise en charge en Italie. Entre l'Italie, la France et la Belgique, l'union douanière de l'UE supprime tout droit de douane. En Suisse, selon l'OFDF/BAZG, la poste ou le transporteur déclare chaque envoi : TVA de 8,1 % (2,6 % taux réduit : livres, alimentation), franchise jusqu'à 5 CHF d'impôt ou de droit, plus d'éventuels frais de dédouanement ; voir [colis en douane](guide:customs).

**En Italie (*giacenza* et Punto Poste).** Poste effectue 2 essais au pied de l'immeuble (*piano strada*) : avis après le premier, second passage automatique (dès le jour ouvré suivant en Crono et Poste Delivery Business), puis garde gratuite (*giacenza*) au bureau de poste ; voir [colis non réclamé](guide:uncollected-parcel) :

- **Délais et procuration :** de 3 jours ouvrés en locker à 10 en bureau de poste (Poste Delivery Web : 10 bureau, 7 Punto Poste, 3 locker ; Crono : 10 en Punto Poste ; recommandé : 30 jours, Raccomandata 1 : 15 jours). Rendez-vous via « Prenota » ou au 06 4526 4526 ; retrait par un tiers au guichet avec procuration, sa pièce d'identité et copie de la tienne, ou en Punto Poste/locker par code PIN.
- **Scegli Tu et PostePlus :** si activé, Scegli Tu permet une modification unique (jour, adresse en Italie, bureau/Punto Poste, voisin, lieu sûr, vacances) ; PostePlus est réservé aux résidents en Italie.
- **Douane hors UE en Italie :** payable à la livraison, au guichet ou moins cher sur www.poste.it via « Paga » (frais Poste sur marchandise : 3 € jusqu'à 22 €, 7 € jusqu'à 150 €, 21 € au-delà ; en ligne : 1 € jusqu'à 150 €, 18 € au-delà). S'y ajoutent, selon la Commission européenne, un droit de douane de 3 € par type de produit sur les colis jusqu'à 150 € depuis le 1er juillet 2026 et, pour les achats en ligne, la taxe de gestion de l'Union de 2 € par type de produit, quelle que soit la valeur, depuis le 1er novembre 2026. Poste signale aussi d'importants ralentissements (*significativi rallentamenti*) techniques du dédouanement hors UE, sans délai estimé de retour à la normale.

## Colis bloqué, perdu ou endommagé

Pour un achat en ligne, vois d'abord le vendeur (livraison sous 30 jours et responsabilité jusqu'à remise dans l'UE) ; voir [suivi figé](guide:tracking-not-updating), [colis perdu](guide:lost-parcel) et [indiqué livré mais non reçu](guide:delivered-not-received). Chez Poste, expéditeur et destinataire peuvent réclamer, mais l'indemnité va à l'expéditeur sauf renonciation formelle (et via la poste d'origine pour un envoi venu de l'étranger). Signale tout dommage à la remise (*consegna cautelare* ou refus) ; voir [colis endommagé](guide:damaged-parcel).

**Délais :** 20 jours calendaires après prise en charge en Crono/Business ; du 6e jour ouvré à 3 mois en Standard. Dépôt sur [Reclami](https://www.poste.it/assistenza/reclami), par PEC à `reclamiretail@postecert.it`, en recommandé à Casella Postale 160, 00144 Roma ou au guichet (réponse sous 45 jours calendaires, puis conciliation et AGCOM).

## Contacter Poste Italiane

Relevé sur poste.it le 16 novembre 2026 :

- **Depuis l'étranger ou un mobile :** `+39 06 4526 3160`, lun.–sam. hors jours fériés italiens, 8 h–20 h, tarif opérateur.
- **Fixe italien :** `803 160` (gratuit, mêmes horaires). Réponse uniquement au titulaire du compte enregistré.
- **Écrit et chat :** `assistenza.spedizioni@posteitaliane.it`, [Scrivici](https://www.poste.it/assistenza/scrivici), [Contact us](https://www.poste.it/assistenza/scrivici-en) et *Assistente Digitale* 24 h/24.

> Des SMS frauduleux peuvent s'insérer par *spoofing* dans le fil officiel Poste Italiane. Ne clique sur aucun lien : tape `www.poste.it`. Poste ne demande jamais carte, OTP ni mot de passe ; signale à `antiphishing@posteitaliane.it` et vois [faux SMS de livraison](guide:delivery-scam-texts).

## Suivre un colis Poste Italiane avec Peek

[Peek](/) reconnaît aussitôt Poste Italiane sur `RA`, `JF`, `EF`, `EG`, `GF`, `JG` ou `LF` et 11 chiffres ; `1UW`, `3UW` ou `8UW` et 10 lettres ou chiffres ; `2IMA` et 10 chiffres ; `2IVC`, 4 chiffres, une lettre ou un chiffre et 5 chiffres ; `5P` et 11 lettres ou chiffres ; `1P`, 2 chiffres, une lettre et 8 chiffres ; `JJITA` et 13 lettres ou chiffres ; `F`, 3 chiffres, `D` et 8 chiffres ; et sur les numéros postaux de 13 caractères finissant par `IT` qui commencent par `C`, `E`, `L` ou `R` (avec une clé de contrôle valide), ou `ZA`/`ZC`. Un code `5P` composé uniquement de chiffres qui valide la clé de contrôle de [La Poste](carrier:la-poste) est interrogé simultanément chez les deux transporteurs : Peek nomme celui qui le connaît et, si les deux le connaissent, c'est toi qui choisis. Les autres numéros postaux valides finissant par `IT` et les numéros `IT` commençant par `X` (hors préfixes `XR`/`XT`/`XU`/`XW`/`XY` de Chronopost) sont demandés à Poste Italiane, que Peek nomme lorsqu'elle les connaît. Les codes de 6 chiffres, une lettre et 6 chiffres (style SDA, comme `482917A365428`) et `D` + 5 chiffres + une lettre + 6 chiffres sont demandés à Poste Italiane seule ; les autres codes de style SDA sont demandés à Poste Italiane avec AliExpress / Cainiao ou [Sengi Express](carrier:sengi-express).

Les codes à 12 chiffres qui valident la clé de contrôle de Poste Italiane sont demandés à Poste Italiane et aux autres transporteurs qui utilisent cette forme, dont [BRT](carrier:brt) lorsque tu fais la recherche depuis l'Italie ; si Poste Italiane est seule à le connaître, Peek la nomme, et si un autre transporteur le connaît aussi, tu choisis le tien. Saisir une forme partagée dans le champ de cette page interroge aussi aussitôt Poste Italiane, ou tu peux choisir Poste Italiane avec « Changer » ou « Changer de transporteur ». Les liens de suivi de poste.it et sda.it contenant le code fonctionnent aussi.

Peek lit directement Poste Italiane (en passant par un navigateur si besoin), et affiche le statut, les 20 derniers scans avec leur bureau de poste ou leur ville sur la carte, le jour de livraison prévu lorsque Poste en donne un et les frais d'importation lorsque Poste les indique. Les libellés restent dans l'italien de Poste, avec les heures exactes dans ton propre fuseau horaire ; l'historique se termine par « Heures dans ton fuseau horaire : … ».

Quand Poste fournit une adresse de destinataire, sa ville termine l'itinéraire sur la carte pour le propriétaire du colis (masquée sur les liens partagés) ; « Destinataire » ne s'affiche que si tu es connecté à un compte Peek, jamais sur les liens partagés ni sans compte. Peek laisse de côté l'expéditeur, le poids, le bureau de retrait et le signataire. Un code inconnu et un code trop ancien pour être suivi apparaissent tous deux comme introuvables. Quand les scans de Poste montrent un numéro postal valide de 13 caractères finissant par `IT` (comme `RR…IT`, `CW…IT` ou `ZC…IT`) parti à l'étranger, Peek vérifie aussi auprès du transporteur qui livre là-bas, comme Royal Mail, USPS ou DHL, et bascule vers ce transporteur dès qu'il a des scans plus récents.

Tant que le suivi propre de Poste Italiane répond, Peek vérifie toutes les heures et jusqu'à toutes les 30 minutes quand le colis est ouvert dans Peek ou le jour de livraison avec notifications actives ; ces vérifications passent à toutes les 10 minutes à partir de 6 h heure italienne le jour où il est en livraison. Après un échec, il attend une heure (un rafraîchissement manuel attend la même durée). Via les services de suivi seuls, Peek vérifie toutes les heures, toutes les 3 heures après une journée calme et jusqu'à toutes les 15 minutes le jour de livraison quand le colis est ouvert ou que ses notifications sont actives. Dès qu'un transporteur à l'étranger prend le relais, son rythme s'applique.

Après deux jours sans nouvelles (12 heures tant que le colis reste sur « Étiquette créée » ou « Pris en charge »), Peek vérifie toutes les heures, et toutes les 6 heures après sept jours sans nouvelles à « Étiquette créée ». Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ou son lien depuis une heure, Peek vérifie toutes les 6 heures, même en livraison.

Après 24 heures à « Étiquette créée » sans étape suivante, Peek indique « L’expéditeur ne l’a pas encore remis à Poste Italiane. » Après quatre jours sans nouveau scan alors que le colis reste à « Étiquette créée », « Pris en charge » ou « En transit », Peek le signale et, une fois passé « Étiquette créée », affiche aussi la note « Un colis reste souvent silencieux pendant un long vol, à la douane ou le week-end. » avec « Demande de l’aide à Poste Italiane » (vers le centre d'aide en italien de Poste Italiane ; une fois que Peek suit un transporteur qui livre à l'étranger, le libellé et le lien basculent vers ce transporteur lorsqu'il dispose d'une page d'aide). Il peut t'alerter pour « Chaque scan », « Étapes importantes » ou « Livraison seulement », et ne peut pas contacter Poste Italiane à ta place.

## Questions fréquentes sur le suivi Poste Italiane

### Code 1UW, 3UW, 8UW ou 5P : quel transporteur livre ce colis ?

Poste Italiane : `1UW`, `3UW` et `8UW` (+ 10 caractères) sont des colis Poste Delivery Business, et `5P` (+ 11 caractères) des colis Crono. Suis-les dans « Cerca Spedizioni » sur `poste.it` ou directement en haut de cette page.

### Qui livre en France, Belgique ou Suisse un colis Poste Italiane ?

Pour un envoi postal `…IT` (`RR…IT`, `CW…IT`, `ZC…IT`), `poste.it` suit le colis jusqu'au centre d'échange international italien (`Centro di lavorazione Internazionale`), puis La Poste, bpost ou La Poste suisse prend le relais (sans droits de douane au sein de l'UE ; TVA suisse 8,1 % en Suisse au-delà de 5 CHF d'impôt).

### Combien de temps met un colis Poste Italiane en Italie et vers l'Europe ?

À titre indicatif en Italie : 4 jours ouvrés en Crono, 1–2 jours en Crono Express et 1–4 jours après le dépôt en Poste Delivery Express (hors samedi, option payante réservée à Business Express). À l'international : 2 jours vers l'UE (2–4 hors UE) en International Express et 10–15 jours vers l'UE (10–25 hors UE) en International Standard (hors samedis et fériés).

### Combien de jours un colis reste-t-il en Punto Poste, locker ou bureau de poste ?

En Poste Delivery Web : 10 jours ouvrés au bureau de poste, 7 en Punto Poste et 3 en locker (10 jours ouvrés en Punto Poste pour Crono ; 30 jours pour un recommandé, 15 pour Raccomandata 1).

### Comment contacter Poste Italiane depuis la France, la Belgique ou la Suisse ?

Appelle le `+39 06 4526 3160` (lundi–samedi 8 h–20 h, hors fériés italiens, tarif opérateur) ou écris à `assistenza.spedizioni@posteitaliane.it` (le `803 160` ne fonctionne que depuis un fixe italien). Signale les SMS frauduleux à `antiphishing@posteitaliane.it`.

:::sources
- [Poste Italiane : FAQ Spedizioni](https://www.poste.it/assistenza/faq-spedizioni-e-consegne/) – code, avis, procuration, recommandés
- [Poste Italiane : FAQ Delivery Web](https://www.poste.it/assistenza/faq-poste-delivery-web) – 2 essais, garde (10/7/3), PIN, code CP
- [Poste Italiane : Legenda stati](https://www.poste.it/cerca/views/risultati-spedizioni.html) – statuts, 12 chiffres, 2 et 24 mois
- [TG Poste : Tracking Poste](https://tgposte.poste.it/2022/03/09/tracking-poste-come-seguire-lo-stato-delle-spedizioni-di-poste-italiane/) – Dove Quando, centres de tri
- [Poste Italiane : FAQ Scegli Tu](https://www.poste.it/assistenza/faq-scegli-tu) – modification unique
- [Poste Italiane : FAQ PostePlus](https://www.poste.it/assistenza/faq-posteplus) – résidents en Italie
- [Poste Italiane : FAQ Punto Poste](https://www.poste.it/assistenza/faq-rete-punto-poste) – commerces et consignes
- [Poste Italiane : Chiamaci](https://www.poste.it/assistenza/chiamaci/) – numéros, horaires, titulaire
- [Poste Italiane : Scrivici](https://www.poste.it/assistenza/scrivici) – e-mail et 06 4526 4526
- [Poste Italiane : Contact us](https://www.poste.it/assistenza/scrivici-en) – contact en anglais
- [Poste Italiane : Reclami](https://www.poste.it/assistenza/reclami) – réclamations et PEC
- [Poste Italiane : Raccomandata](https://www.poste.it/posta-raccomandata/raccomandata) – numéro sur l'avis
- [Poste Italiane : Ritiro Digitale](https://www.poste.it/ritiro-digitale) – retrait numérique
- [Poste Italiane : Difendersi dalle truffe](https://www.poste.it/sicurezza-online/guide-per-operare-in-sicurezza/come-difendersi-dalle-truffe) – spoofing SMS
- [Poste Italiane : Delivery Express](https://www.poste.it/pacchi/poste-delivery-express/) – 1 à 4 jours ouvrés
- [Poste Italiane : International Express](https://www.poste.it/pacchi/poste-delivery-international-express/) – délais et exceptions
- [Poste Italiane : International Standard](https://www.poste.it/pacchi/poste-delivery-international-standard/) – délais
- [Poste Italiane : CGC Express](https://www.media.poste.it/d9e41964-551f-4f58-9887-6608322cdf87/web/poste-delivery-express-cgc) – ex-Paccocelere
- [Poste Italiane : CGC Standard](https://www.media.poste.it/e12354a8-ea52-44ce-a996-e83c184000ca/web/poste-delivery-standard-cgc) – ex-pacco ordinario
- [Poste Italiane : Carta non universali](https://www.media.poste.it/37381c9f-a87e-4292-8b89-00e88fa53323/web/carta-servizi-non-universali) – Crono, délais, samedi
- [Poste Italiane : Carta universali](https://www.media.poste.it/c919f7cf-8236-428e-82fc-f8b2be8428b8/web/carta-servizi-universali) – Standard, Posta4
- [Poste Italiane : Posta Ordinaria](https://www.poste.it/lettera/posta-ordinaria) – sans suivi
- [Poste Italiane : Servizio Universale](https://www.poste.it/variazione-servizio-postale-universale) – fin de Posta1
- [Poste Italiane : Spedizioni da estero](https://www.poste.it/ricevere-spedizioni-da-estero) – dédouanement et taxe 2 €
- [Poste Italiane : Aggiornamenti operativi](https://www.poste.it/aggiornamenti-operativi) – ralentissements douaniers
- [Commission européenne : Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit 3 € et taxe 2 €
- [UE : Union douanière](https://european-union.europa.eu/priorities-and-actions/actions-topic/customs_fr) – marché intérieur
- [BAZG : Envois postaux et courrier rapide](https://www.bazg.admin.ch/de/postversand-interneteinkauf-kurierverkehr-einfuhr-firmen) – TVA suisse et 5 CHF
- [BAZG : Frais de dédouanement](https://www.bazg.admin.ch/de/verzollungskosten-und-paketverfolgung) – frais transporteur
- [Your Europe : Expédition et livraison](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – règle des 30 jours
- [Poste Italiane: Assistenza](https://www.poste.it/assistenza/) – centre d'aide en italien
- [Universal Parcel Scraper : Poste Italiane](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/poste-italiane) – règles Peek
:::
