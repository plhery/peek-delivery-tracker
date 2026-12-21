---
title: GOFO Express jälgimine: staatused, fotod ja tugi
description: Jälgi GOFO Expressi pakki USA-s: milline on jälgimisnumber, mida staatused tähendavad, nurjunud tarned, tarnefotod ja kuidas klienditoega ühendust võtta.
slug: gofo-express-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express on USA pakivedaja: see korjab pakid saatja laost kokku ja liigutab need läbi oma keskuste sinu piirkonda teenindavasse tarnejaama. Oma paki jälgimiseks kleebi number ülaltoodud kasti; ka GOFO enda lehel on jälgimisvahend. Numbri saad poelt, kes su tellimuse saatis, tavaliselt lähetuse e-kirjast või tellimuse lehelt. Pole seal midagi? Vaata [kuidas leida jälgimisnumber](guide:find-tracking-number).

## GOFO jälgimisnumber: milline see välja näeb

GOFO USA numbrid esinevad neljal kujul. Need, mille Peek seob GOFO-ga, väljamõeldud numbritega:

| Kuju (väljamõeldud) | Mis see on |
| --- | --- |
| `GFUS12345678901234` | GFUS, millele järgneb 14 numbrit: GOFO USA saatelehenumber. Tähe O kohe pärast GFUS loeb Peek nulliks |
| `GF1234567890123` | GF, millele järgneb 13 numbrit: vanem seeria, mida GOFO endiselt jälgib |
| `CR123456789012` | CR, millele järgneb 12 numbrit: veel üks vanem seeria |
| `MGP1234567890123` | MGP, millele järgneb 13 numbrit: jälgimisnumber, mis osal pakkidel on GFUS saatelehe kõrval |

Mõnel pakil on nii GFUS saatelehenumber kui ka CR jälgimisnumber või MGP jälgimisnumber (MGP ja 13 numbrit), ja kumbki neist leiab sama paki. DHgate'i pakkidel, mille GOFO toimetab kohale [DHLinki](carrier:dhlink) jaoks, on jälgimisnumbriks DHLinki enda number, `FC` ja 13 numbrit, ning GOFO jälgija leiab paki ka selle järgi.

**Sarnased numbrid.** GOFO haldab võrke ka teistes riikides, igal omad numbrid: 14 numbriga `GFCA` number kuulub [GOFO Canadale](carrier:gofo-ca), `GFFR` ja `CIFR` numbrid [GOFO France'ile](carrier:gofo-fr), `GFIT` ja `CIIT` numbrid [GOFO Italyle](carrier:gofo-it), `GFES` ja `CIES` numbrid GOFO Spainile ning `GFNL` ja `CINL` numbrid GOFO Netherlandsile. Peek tunneb need kohe ära ja jälgib neid selle riigi võrgus. `YT` number kuulub [YunExpressile](carrier:yunexpress) ka siis, kui lõpptarne teeb GOFO: GOFO USA jälgija võtab sama numbri vastu ning YunExpressi jälgimine näitab ka GOFO skänne.

## GOFO jälgimisstaatuste selgitus

GOFO skännid on inglise keeles. Siin on need, mida pakk võib kohata, ligikaudses järjekorras; mitte iga pakk ei läbi kõiki:

| GOFO staatus | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Shipping Label Created` | Saatja tegi sildi. Pakki pole veel GOFO käes. | „Label created“ |
| `Pick Up Start` | GOFO asus teele saatjalt pakki peale korjama; pakki pole veel nende käes. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO pole pakki saatja laost veel kätte saanud. | „Label created“ |
| `Pick Up Success` | GOFO võttis paki saatjalt peale. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Jõudis GOFO esimesse keskusesse. | „Received by carrier“ |
| `Arrived at Sorting Center` | Jõudis sorteerimiskeskusesse enne piirkondlikku keskust. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Jõudis keskusesse teel sinu poole. | „In transit“ |
| `Processing at GOFO Facility` | Sorteeritakse GOFO hoones. | „In transit“ |
| `Departed GOFO Regional Hub` | Lahkus sellest keskusest. | „In transit“ |
| `Loaded on Vehicle` | Laaditi sõidukile järgmiseks etapiks. | „In transit“ |
| `In Transit to Next Facility` | Liigub GOFO hoonete vahel. | „In transit“ |
| `Arrived at GOFO Delivery Station` | Kohalikus jaamas, mis teenindab sinu piirkonda. GOFO ütleb, et tarne järgneb tavaliselt 1–2 kalendripäeva jooksul. | „In transit“ |
| `Departed GOFO Delivery Station` | Lahkus jaamast. | „In transit“ |
| `Out for Delivery` | Täna kulleri käes. | „Out for delivery“ |
| `Delivered` | Kuller toimetas paki kohale. | „Delivered“ |
| `Delivery Exception, Business Closed` | Kuller ei saanud kohale toimetada, sest ettevõte oli suletud. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Aadress on vale või puudulik, mõnikord märgitakse päev pärast nurjunud tarnet: pakk ootab, kuni keegi lisab puuduvad andmed. | „Needs attention“ |
| `Label Cancelled` | Silt tühistati: selle numbri all ei tule ühtegi pakki. | „Needs attention“ |

GOFO kohaletoimetamise skänn võib koma järel lisada üksikasja ning tema jälgimisleht näitab ka eeldatavat tarnekuupäeva.

## GOFO tarne: fotod ja nurjunud tarned

**Tarnefotod.** Kui sisestad tellimuses kasutatud saaja nime, näitab GOFO jälgimisleht kättetoimetamistõendit, enamasti koos fotoga kohast, kuhu pakk jäeti. Peek jätab fotod välja.

**Nurjunud tarne.** `Delivery Exception` tähendab, et kuller proovis, kuid ei saanud kohale toimetada. Põhjus järgneb koma järel ja varieerub; `Business Closed` on üks neist. Peek näitab siis pakki staatusega „Delivery attempted“ ja tsiteerib GOFO rida jaotises „What GOFO Express says“. GOFO ütleb, et proovib tavaliselt uuesti 24 tunni jooksul. Aadressiprobleem, näiteks puuduv korterinumber, mida GOFO jälgimine võib näidata kui `Incorrect/Insufficient Address…` (vt ülalolevat tabelit), võib saata paki tagasi kohalikku lattu: anna sellest teada poele, kes selle saatis. Ise sa GOFO-st pakile järele minna ei saa.

## GOFO pakk hilineb, pole kätte saadud või pole tellitud

**Ei liigu.** Kui nähtaval on vaid `Shipping Label Created`, `Pick Up Start` või `Pickup Exception…`, pole pakk veel GOFO käes: küsi poelt, kas see on välja saadetud. Pärast ühte sellist päeva ütleb Peek, et saatja pole pakki veel üle andnud. Kui enne paki tarnele minekut möödub neli päeva ilma uue skännita, näitab Peek märkust lingiga „Get help from GOFO Express“ GOFO klienditeeninduse lehele. Rohkem teemal [jälgimine ei uuene](guide:tracking-not-updating).

**Sinu õigused tellimuse hilinemisel.** FTC reegli Mail, Internet, or Telephone Order Merchandise Rule alusel peab müüja saatma kauba välja enda nimetatud tähtaja jooksul või 30 päeva jooksul tellimusest, kui tähtaega pole antud. Kui saatmine hilineb, peab müüja sulle sellest teatama ja laskma valida viivitusega nõustumise või tühistamise ning täieliku tagasimakse vahel. Kui ta välja ei saada, võlgneb ta sulle täieliku raha tagastuse, mitte üksnes kinkekaardi või poekrediidi. FTC esimene samm: võta ühendust müüjaga.

**Kohale toimetatud, kuid kätte saamata.** Vaata tarnefotot GOFO jälgimislehel, otsi postkasti ümbrusest ning küsi naabritelt või hoone administraatorilt. Seejärel teata sellest GOFO-le, anna poele teada ja vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received). Kui sa ei saanud tellimust kunagi kätte ja ettevõte ei tühista tasu, soovitab FTC vaidlustada selle oma kaardiväljastaja juures. Krediitkaardi puhul peab vaidlustus olema kirjalik ja esitatud 60 päeva jooksul pärast esimese selle tasuga konto väljavõtte saatmist sulle.

**Sulle saadetud pakk, mida sa ei tellinud.** USA seaduse järgi ei pea sa maksma kauba eest, mida sa ei tellinud, ega seda tagasi saatma: FTC ütleb, et võid selle tasuta kingitusena endale jätta.

**Kadunud.** Võta ühendust poega: GOFO ütleb, et saatja saab sinu eest GOFO-s järelepärimise avada. Küsi poelt ka raha tagastamist või uut saadetist; rohkem juhendis [kadunud pakk](guide:lost-parcel).

**Tagastatud.** GOFO tagastab veol kahjustada saanud paki või paki vale või puuduliku aadressiga või aadressiga, mida ta ei saa teenindada, näiteks sõjaväeaadressiga. Kui see on juba tagasiteel, ei saa seda peatada: küsi poelt uut saadetist. Rohkem juhendis [saatjale tagastatud](guide:returned-to-sender).

## GOFO Expressi klienditeenindus

Kõiges, mis puudutab tellimust ennast, alusta poest, kes selle saatis. Tarne enda puhul loetles GOFO klienditeeninduse leht — sama, mille avab Peeki link „Get help from GOFO Express“ — 4. novembril 2026 järgmised kontaktid (kellaajad USA idaranniku aja järgi, Eastern):

- **Telefon, saajate infoliin:** +1 (949) 688-6032, kell 9–21 esmaspäevast reedeni, kell 11–19 laupäeval ja pühapäeval.
- **WhatsApp:** +1 (787) 469-5811, kell 9–21 esmaspäevast reedeni, kell 11–20 laupäeval ja pühapäeval.
- **E-post:** cs@mail.gofo.com, või päringuvorm ja vestlusaken samal lehel. Vorm küsib saatelehenumbrit, nii et hoia oma GOFO number käepärast.

## GOFO Expressi pakkide jälgimine Peekiga

[Peek](/) nimetab `GFUS` numbri puhul kohe GOFO Expressi („Detected carrier“). `GF`, `CR` või `MGP` numbri puhul küsib ta GOFO-lt, kas pakk on nende käes, ja nimetab GOFO Expressi, kui on. Tühikud numbris ei loe. Kuni GOFO numbrit ei tunne, kontrollib Peek edasi; GOFO Expressi alla pandud pakk (`GFUS` number või pakk, millele valisid GOFO) näitab vahepeal „Waiting for GOFO Express“. Kui GOFO ei tunne sellise paki numbrit ka kahe päeva pärast ja miski muu pole selle kohta vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peeki kontol kontrollitakse numbrit seejärel uuesti ainult 3 ja 7 päeva pärast lisamist ning pärast 14 päeva enam mitte, kui just pakki ei värskendata või selle linki ei avata. AliExpress / Cainiao jälgib osa AliExpressi pakke GOFO `GFUS` numbriga: kui GOFO on kaks päeva näidanud vaid silti, küsib Peek ka Cainiaolt teekonda enne GOFO-d. Saad valida GOFO Expressi ka nupuga „Change“ või kleepida GOFO USA jälgimislingi, milles on `searchID=` ja number.

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, loeb Peek GOFO USA jälgimist kuni iga 30 minuti järel, ka siis, kui pakk on kulleriga teel; muul ajal kord tunnis. Pärast ebaõnnestunud kontrolli ootab ta ühe tunni ja käsitsi värskendamine ootab sama kaua. Pärast kaht uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek iga tund ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta näitab staatust, iga skänni koos GOFO antud linna ja osariigiga, neid kohti kaardil, iga skänni täpset aega, tarneaega ja sihtkohta. Peek eemaldab igast skännist GOFO klienditoe kontaktidega rea ja näitab iga skänni nii, nagu GOFO selle kirjutab, tarne puhul koos koma järgse üksikasjaga. Peek näitab GOFO eeldatavat tarnepäeva seni, kuni pakk pole tarnele läinud, kohale toimetatud ega tagastatud, ning jätab välja tarnefotod, koordinaadid ja kaalu, nii et fotode vaatamiseks ava GOFO leht. Peek võib sind teavitada igast skännist, ainult tähtsatest sammudest või ainult tarnepäeval. Sinu eest GOFO või poega ühendust võtta ta ei saa.

## Küsimused GOFO jälgimise kohta

### Kas GOFO Express on usaldusväärne?

Jah. GOFO Express on oma jälgimissüsteemiga USA pakivedaja, mis jälgib pakke saatja laost läbi GOFO keskuste tema tarnejaamadeni. GOFO ütleb, et tema USA võrk katab üle 12 000 sihtnumbri (ZIP codes), jõudes 75%-ni elanikkonnast. GOFO haldab võrke ka Kanadas, Prantsusmaal, Itaalias, Hispaanias ja Hollandis, igal omad numbrid.

### Mida tähendab GOFO-s Shipping Label Created?

Saatja on teinud saatesildi ja pakk pole veel GOFO käes. Seejärel tulevad `Pick Up Start`, kui GOFO asub seda peale korjama, ja `Pick Up Success`, kui see on käes.

### Miks minu GOFO jälgimisnumber ei tööta?

Kontrolli, kas tegu on USA GOFO numbriga: GFUS, GF, CR või MGP. `GFCA`, `GFFR`, `GFIT`, `GFES` ja `GFNL` numbrid kuuluvad GOFO võrkudele teistes riikides ning `YT` numbrid YunExpressile. DHgate'i pakki, mille GOFO kohale toimetab, saab GOFO jälgijas otsida ka DHLinki `FC` numbriga. Kui pood andis sulle numbri alles äsja, ei pruugi GOFO seda veel tunda: Peek kontrollib edasi. Kui GOFO ei tunne seda ka kahe päeva pärast ja pakk on GOFO Expressi all, palub Peek sul selle üle kontrollida, valida muu vedaja või paki kustutada. Kui näidatakse `Label Cancelled`, ei tule selle numbri all midagi, nii et küsi poelt õiget numbrit.

### Miks on minu AliExpressi tellimusel GOFO number?

Cainiao, kes jälgib AliExpressi tellimusi, jälgib osa neist GOFO GFUS numbriga, kui GOFO need USA-s kohale toimetab. GFUS numbri puhul küsib Peek GOFO-lt ning seni, kuni GOFO näitab ainult silti, ka Cainiaolt. Rohkem juhendis [AliExpressi tellimused](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-post ja lahtiolekuajad, vorm ja vestlus, isejäreletulekut pole; KKK: kättetoimetamistõend, kordustarne, aadressiprobleemid, 1–2 päeva jaamast, saatja järelepärimine, tagastused
- [GOFO: Home](https://www.gofo.com/us/) – üle 12 000 sihtnumbri (ZIP codes), 75% elanikkonnast
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – saatmistähtajad, viivitused ja tagasimaksed, kaardivaidlustused, tellimata kaup
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO numbrikujud ja võrgud teistes riikides, GFUS, CR ja MGP numbrid, DHLinki FC numbrid, YunExpressi numbrid, GOFO jälgija ja abileht, skännide sõnastused, nende tähendused ja mida Peek igaühe puhul näitab, mida GOFO leht näitab ja mida Peek loeb, Cainiao
:::
