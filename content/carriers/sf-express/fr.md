---
title: Suivi SF Express : numéro, statuts, douane et livraison
description: Suivre un colis SF Express depuis la Chine : numéro à 12 chiffres ou SF, sens des statuts en anglais, livraison SF International, douane et contacts.
slug: suivi-sf-express
published: 2026-11-17
updated: 2026-12-24
---

SF Express (顺丰, en abrégé SF) est un groupe logistique chinois fondé en 1993 et basé à Shenzhen. Sa branche transfrontalière, SF International, expédie des colis à l’international pour les entreprises, les boutiques en ligne et les particuliers. Chaque site régional de SF dispose de son propre outil de suivi : www.sf-express.com pour la Chine continentale, htm.sf-express.com pour Taïwan et www.sf-international.com pour le réseau international. Tu peux aussi coller ton numéro dans le champ ci-dessus.

## Numéro de suivi SF Express : à quoi il ressemble

SF l’appelle numéro de lettre de transport (*waybill number*). Son suivi demande un « 12-digit waybill No. or 15-digit waybill No. started with SF », autrement dit 12 chiffres ou 15 caractères commençant par `SF`. Avec des chiffres fictifs :

| Numéro (exemple fictif) | Ce que c’est |
| --- | --- |
| `SF4829105736499` | `SF` suivi de 13 chiffres : une lettre de transport SF Express. |
| `482910573647` | 12 chiffres : également une lettre de transport SF, mais beaucoup d’autres transporteurs attribuent aussi des numéros à 12 chiffres. |

Les minuscules et les espaces n’ont pas d’importance dans Peek.

**Où le trouver.** Il est imprimé sur le bordereau collé sur le colis. Pour un achat en ligne, il figure dans l’e-mail d’expédition ou sur la page de ta commande. Si tu ne mets pas la main dessus, consulte [retrouver un numéro de suivi](guide:find-tracking-number).

**Le suivi sur les sites de SF.** Le site taïwanais fait d’abord résoudre un puzzle d’image et demande le numéro de téléphone de l’expéditeur ou du destinataire avant d’ouvrir le détail d’un envoi. Lorsqu’un bordereau est marqué « under privacy protection » (sous protection de la vie privée), il affiche les lignes d’historique mais pas la carte. Pour les bordereaux émis en Chine continentale, SF International renvoie au site de SF Express et demande de s’y connecter pour consulter les détails.

## Statuts SF Express : que signifient-ils ?

Le suivi anglophone de SF affiche une étiquette récapitulative au-dessus des lignes de chaque envoi :

| SF affiche | Ce que cela veut dire pour toi |
| --- | --- |
| `In transit` | En route. De nombreuses lignes du suivi portent le même libellé. |
| `Accepted` | Livré : ce mot traduit 已签收, « signé à la réception ». |
| `Redirected` | 已转寄 : réacheminé vers une autre adresse. Une ligne peut indiquer `The shipment is being forwarded`. |
| `Returned` | 已退回 : en cours de retour vers l’expéditeur. Une ligne peut indiquer `The shipment is being returned`. |
| `Detained` | 已扣件 : SF retient le colis. Contacte SF avec le numéro de bordereau pour en connaître le motif. |
| `Lost` | 已遗失 : SF a enregistré le colis comme perdu. Contacte le vendeur. |
| `Abandoned` | 已作废 : le bordereau a été annulé. Demande à l’expéditeur si l’envoi est parti sous un autre numéro. |

D’autres lignes signalent que le colis a quitté ou rejoint un centre de tri, qu’il se trouve à bord d’un vol ou qu’il passe la douane. Une ligne évoquant un accès restreint à l’adresse du destinataire correspond à une tentative de livraison infructueuse. Si une ligne indique que le colis a été déposé dans un bureau de poste ou un point de retrait en libre-service, il t’y attend.

Dans Peek, les lignes indiquant que le dédouanement est en cours s’affichent sous l’étape « À la douane », et celle confirmant la fin du dédouanement repasse à « En transit » ; une ligne de dédouanement antérieure au premier vol du colis correspond au dédouanement à l’export, qui passe à « En transit » dès qu’un vol la suit. `The shipment is queuing up for flight resources，please wait patiently` signifie que l’envoi attend une place à bord d’un avion : il poursuit son acheminement (« En transit »). `The shipment has arrived at the warehouse and is waiting for inspection and acceptance. Please wait patiently.` apparaît lorsque le livreur remet le colis à un entrepôt qui contrôle les marchandises avant d’accuser réception : Peek affiche alors « En livraison » jusqu’à la ligne de remise finale.

Le suivi de SF horodate chaque événement à l’heure de Chine (UTC+8), y compris pour les scans effectués dans ton pays : un scan réalisé le soir à Paris, Bruxelles, Genève ou Montréal peut donc déjà porter la date du lendemain matin.

## Livraison SF Express en France, en Belgique, en Suisse et au Canada

Les conditions de transport de SF pour les envois expédiés de Chine continentale vers l’étranger prévoient ces règles :

- Le colis est livré à l’adresse indiquée par l’expéditeur, pas nécessairement à toi en main propre : une autre personne présente sur place peut le réceptionner, et dans un immeuble doté d’un point de réception centralisé (service courrier ou accueil), le dépôt à cet endroit vaut livraison.
- SF ne livre pas à une adresse réduite à une boîte postale ou à un seul code postal.
- Le livreur local peut passer sans prévenir : ne compte pas sur un appel préalable.
- La preuve de livraison peut prendre la forme d’une signature ou d’un cachet, d’un SMS, d’une photo prise à ton adresse, dans une station ou un point de service SF ou devant une consigne automatique, ou encore d’un enregistrement de retrait dans le système de SF.

**E-Parcel et E-Commerce Express.** Les vendeurs en ligne expédient souvent les petits colis via E-Parcel (jusqu’à 2 kg) ou E-Commerce Express (EX-CD). Dans le pays d’arrivée, SF confie la remise finale à un partenaire local, désigné sur ses pages uniquement comme « service partner » ou « agent », sans préciser quel transporteur livre en France, en Belgique, au Luxembourg, en Suisse ou au Canada. Pour un envoi EX-CD, aucun retour, changement d’adresse ni seconde présentation n’est accepté : la fiche produit de SF indique « Return, change of address, and re-delivery will not be accepted for EX-CD ».

**Modifier l’adresse.** Pour les envois Standard Express, Global Express+ et Economy Express partis de Chine continentale, l’expéditeur ou le destinataire peut demander une correction d’adresse via la ligne du service client de SF, pour des destinations incluant notamment les pays de l’Union européenne, le Royaume-Uni et le Canada ; la Suisse ne figure pas dans cette liste. Le service est facturé 70 RMB par envoi et par modification, en plus d’éventuels frais de transport supplémentaires. E-Parcel et EX-CD n’y sont pas éligibles.

## Douane SF Express : frais sur les colis venus de Chine

Les droits et taxes dépendent de ton pays : tous les détails figurent dans [colis bloqué en douane](guide:customs). En France, en Belgique et au Luxembourg, comme dans toute l’Union européenne, les achats à distance expédiés hors UE d’une valeur intrinsèque allant jusqu’à 150 € supportent depuis le 1er juillet 2026 un droit de douane forfaitaire de 3 € par catégorie d’articles. Depuis le 1er novembre 2026 s’ajoute des frais de traitement de l’UE (*Union handling fee*) de 2 € par catégorie d’articles, quelle que soit la valeur du colis. En Belgique, bpost précise en outre percevoir la TVA éventuelle et des frais administratifs de dédouanement lorsque la TVA n’a pas été réglée à l’achat.

La Suisse et le Canada n’appartiennent pas à l’Union européenne et appliquent leurs propres règles. En Suisse, selon l’Office fédéral de la douane et de la sécurité des frontières (OFDF) et La Poste suisse, tout envoi de marchandises venant de l’étranger est en principe déclaré en douane, avec la TVA sur la valeur de la marchandise (frais d’expédition et prestations compris) et des droits calculés au poids brut ; les cadeaux envoyés entre particuliers sont exonérés jusqu’à 100 CHF (hors alcool et tabac), et c’est le transporteur chargé du dédouanement qui sert d’interlocuteur.

Si tu refuses le colis ou ne règles pas les droits et frais dus, les conditions de SF lui permettent de retourner l’envoi à l’expéditeur, à la demande et aux frais de ce dernier. Si la douane retient l’envoi et que l’expéditeur ne régularise pas la situation dans les 30 jours calendaires suivant la notification écrite de SF, le colis est réputé abandonné et SF peut en disposer comme elle l’entend, y compris le détruire.

## Colis SF Express en retard, perdu ou retourné

**Qui fait la démarche.** Les règles d’indemnisation de SF s’adressent à l’expéditeur. En E-Parcel et en EX-CD, c’est le marchand qui dépose la réclamation, captures d’écran du remboursement sur la plateforme à l’appui. Pour une commande en ligne, contacte donc d’abord le vendeur ou la place de marché ; dans l’Union européenne, le professionnel reste responsable du bien jusqu’à sa remise effective et dispose par défaut de 30 jours pour livrer, sauf accord différent.

**Plus de mise à jour.** Le vendeur peut ouvrir une recherche auprès de SF après 10 jours ouvrés sans nouvelle ligne (à compter de 15 jours ouvrés après l’envoi) en E-Parcel, ou après 7 jours ouvrés sans mise à jour en EX-CD. Les réclamations sont recevables jusqu’à 90 jours après l’expédition en E-Parcel (plafond de 200 RMB sans valeur déclarée assurée) et jusqu’à 60 jours en EX-CD (plafond de 300 RMB). Voir aussi [suivi qui ne bouge plus](guide:tracking-not-updating) et [suivre un colis venu de Chine](guide:tracking-from-china).

**Colis endommagé.** Les conditions de SF exigent qu’une avarie soit signalée par écrit dans les 7 jours calendaires suivant la livraison. Accepter le colis sans mentionner de réserve sur le justificatif de livraison vaut présomption de remise en bon état. Conserve le carton, le contenu et le calage intérieur : SF peut demander à les inspecter.

**Retourné.** `Returned` indique que le colis repart chez l’expéditeur. Les conditions de SF citent notamment le refus de livraison, le non-paiement des frais ou droits de douane, ou un destinataire introuvable. Demande au vendeur un nouvel envoi.

**Indiqué livré, mais introuvable.** Vérifie auprès des voisins, du gardien ou de l’accueil de ton immeuble ainsi que dans les consignes ou points de retrait proches. En E-Parcel ou EX-CD, lorsque le site officiel du partenaire local indique le colis comme livré, SF précise pouvoir aider à vérifier mais ne verser aucune indemnisation. Préviens rapidement le vendeur ; voir [colis marqué livré mais non reçu](guide:delivered-not-received).

## Contacter SF Express : numéro et service client

Au 17 novembre 2026, le site européen de SF International ne mentionne aucun numéro de téléphone en France, en Belgique, au Luxembourg ni en Suisse. Il indique pour toute l’Europe un numéro WhatsApp : `+31 6 43249528`, du lundi au vendredi de 9 h 00 à 17 h 00 (sans fuseau horaire précisé), fermé le week-end et les jours fériés. Parmi ses implantations européennes figurent sa filiale française (`SF EXPRESS FRANCE`, Zae du Parc des Aubins, Rue de la Tourniole, 95820 Bruyères-sur-Oise) et sa filiale belge (`SF Express (Belgium) B.V.`, Rue Saint Exupéry 17A/11, B-4460 Grâce-Hollogne), uniquement avec leur adresse postale.

La page mondiale de contact de SF International indique par ailleurs ces lignes téléphoniques, aux horaires locaux :

- **Canada** : `1 289 203 2630` (depuis l’étranger `+1 289 203 2630`), du lundi au vendredi de 9 h 00 à 17 h 30 heure de l’Est (EST), fermé le week-end et les jours fériés.
- **Chine continentale** : `95338`, ou `+86 755 95338` depuis l’étranger, tous les jours de 8 h 00 à 21 h 00, ou de 9 h 00 à 20 h 00 pour l’E-Parcel et l’E-Commerce Express (UTC+8, soit 7 heures d’avance sur Paris, Bruxelles et Genève en hiver, 6 en été).
- **Hong Kong** : `273 00 273`, ou `+852 2730 0273`, du lundi au vendredi de 8 h 00 à 20 h 30, week-ends et jours fériés de 8 h 00 à 20 h 00.
- **Taïwan** : `412 8830` (composer le `02` devant depuis un mobile), ou `+886 412 8830` depuis l’étranger selon SF, du lundi au vendredi de 8 h 00 à 20 h 00 et le samedi de 8 h 00 à 17 h 30.

Garde ton numéro de bordereau sous la main. Pour toute question sur la commande elle-même, adresse-toi au vendeur.

Pages de SF citées ici, lues le 17 novembre 2026 : sur www.sf-express.com « About SF » et « Track & Trace » ; sur htm.sf-express.com le suivi pour Taïwan (lu le 2 novembre 2026) ; sur www.sf-international.com « Company Profile », « Tracking », « Contact Us » (monde et Europe), la page d’accueil Europe, « E-Parcel », « E-Commerce Express », « Address Correction Service » et les « Terms and Conditions of Waybill (Chinese Mainland to Overseas Countries) » sous « Terms of Use ».

## Suivre un colis SF Express avec Peek

[Peek](/) reconnaît immédiatement SF Express à partir d’un numéro en `SF` dont le chiffre de contrôle est valide. Un numéro à 12 chiffres correspond à de nombreux transporteurs, comme [Mondial Relay](carrier:mondial-relay), [BRT](carrier:brt) ou [Colis Privé](carrier:colis-prive), entre autres : colle-le malgré tout, Peek suit plus de 5 500 transporteurs. Comme Peek ne peut pas interroger SF pour vérifier si un numéro à 12 chiffres lui appartient lors de la détection, touche « Changer » et choisis SF Express sous « Correspond à ce numéro » s’il n’est pas proposé d’emblée, ou utilise plus tard « Changer de transporteur » sur la fiche du colis. Un lien sf-express.com contenant `waybill-detail/`, un lien du site taïwanais avec `#search/bill-number/` ou un lien de suivi SF International avec le numéro après `No=` désigne lui aussi directement SF Express.

Peek lit le suivi en anglais du site taïwanais de SF : il reprend le statut et l’historique dans les termes de SF, lignes de remise comprises, et affiche les étiquettes globales de SF sous la forme « Cancelled » (annulé), « Forwarded » (réacheminé), « Retourné à l’expéditeur », « Held » (retenu) ou « Lost » (perdu). Il lit les horaires de SF à l’heure chinoise et convertit chaque scan dans le fuseau horaire de ton appareil, mentionné au bas de l’historique (« Heures dans ton fuseau horaire : … »). Peek affiche la date de livraison prévue quand SF en donne une, mais pas de preuve de livraison, et suit le numéro SF jusqu’au bout plutôt qu’un éventuel numéro de partenaire local.

Peek vérifie le suivi jusqu’à toutes les 10 minutes tant que tu gardes le colis ouvert à l’écran ou le jour de sa livraison avec les notifications activées, et toutes les heures le reste du temps — ainsi qu’après deux jours sans nouveau scan ou après 12 heures passées sur « Étiquette créée » ou « Pris en charge », et toutes les 6 heures après sept jours sans nouvelles sur « Étiquette créée ». Dans ces mêmes conditions, dès que le colis passe en tournée de livraison et tant que le site de SF répond directement, la vérification monte jusqu’à toutes les 5 minutes entre 6 h 00 et minuit heure de Chine (soit jusqu’à 17 h 00 en hiver et 18 h 00 en été à Paris, Bruxelles et Genève) ; lorsque seuls les services de suivi répondent, Peek interroge toutes les heures, toutes les 3 heures après une journée sans scan et jusqu’à toutes les 15 minutes le jour de la livraison si le colis est ouvert ou si les notifications sont activées. Lorsque les notifications du colis sont désactivées et que personne n'a ouvert Peek ni son lien depuis une heure, Peek le vérifie toutes les 6 heures, même en cours de livraison. Tu peux choisir les alertes « Chaque scan », « Étapes importantes » ou « Livraison seulement ». Peek ne peut contacter ni SF ni le vendeur à ta place.

## Questions fréquentes sur le suivi SF Express

### SF Express est-il fiable ?

Oui. Fondé en 1993, le groupe SF est coté aux Bourses de Shenzhen et de Hong Kong. Il se présente comme le premier prestataire de services logistiques intégrés en Chine et en Asie et le quatrième dans le monde en chiffre d’affaires 2025, en citant un rapport Frost & Sullivan.

### Que signifie « Accepted » dans le suivi SF Express ?

Livré. Le suivi anglophone de SF emploie `Accepted` pour traduire 已签收, « signé à la réception » : le colis est arrivé à l’adresse de livraison. Cela ne veut pas dire que SF vient seulement de le prendre en charge.

### Quel est le délai de livraison de SF International vers la France, la Belgique, la Suisse ou le Canada ?

SF ne donne que des délais indicatifs et précise qu’elle « does not make any transit time commitment » (aucun engagement de délai). En E-Parcel, elle indique 14 à 18 jours ouvrés vers la France, la Belgique, le Luxembourg, la Suisse et le Canada. En EX-CD au départ du sud de la Chine, elle annonce 6 à 10 jours ouvrés vers la France, 8 à 12 vers la Belgique et 10 à 15 vers le Luxembourg et le Canada ; la Suisse n’y figure pas.

### SF Express livre-t-il en boîte postale ?

Non. Les conditions de transport de SF pour les envois partis de Chine continentale excluent toute adresse composée uniquement d’une boîte postale ou d’un code postal. Indique une adresse de rue complète ou un point de retrait lorsque le marchand en propose un.

:::sources
- [Commission européenne : EU customs reform (en anglais)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – droit de douane de 3 € jusqu’à 150 € depuis le 1er juillet 2026 et frais de traitement de 2 € depuis le 1er novembre 2026
- [Commission européenne : Customs Guidance on EUR 3 customs duty (en anglais)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – calcul par catégorie d’articles et frais indépendants de la valeur
- [Your Europe : Livraison et droits des acheteurs](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_fr.htm) – responsabilité du vendeur jusqu’à la réception et délai légal par défaut de 30 jours dans l’UE
- [bpost : Shopping hors UE](https://www.bpost.be/fr/shopping-hors-ue) – TVA, frais d’importation et frais administratifs en Belgique
- [OFDF : Frais de dédouanement et suivi des colis](https://www.bazg.admin.ch/fr/frais-dedouanement-et-suivi-des-colis) – dédouanement assuré par le transporteur en Suisse
- [La Poste suisse : Dédouanement à l’importation](https://www.post.ch/fr/reception/dedouanement-a-l-importation) – déclaration, TVA, droits au poids brut et franchise de 100 CHF pour les cadeaux entre particuliers
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numéros et liens reconnus, libellés de statuts et de scans, conversion de l’heure chinoise
:::
