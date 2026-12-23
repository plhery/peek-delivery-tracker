---
title: PostNL jälgimine: numbrid, staatused ja tarne välismaale
description: PostNL jälgimine väljaspool Hollandit: mida tähendavad NL- ja 3S-numbrid, mida ütlevad postnl.post staatused, kes toob kohale ja kellelt küsida.
slug: postnl-paki-jalgimine
published: 2026-12-03
updated: 2026-12-24
---

PostNL on Hollandi post. See saadab Hollandi poodide pakke ja kirju välismaale ning oma rahvusvahelise haru Spring GDS kaudu veab pakke veebimüüjatele üle kogu maailma. Mõlemat saab jälgida PostNL rahvusvahelisel lehel [postnl.post](https://postnl.post/) või ülalolevas lahtris. Sinu riigis toimetab paki kohale kohalik vedaja, sageli riiklik post. Numbri leiad poe saatmiskirjast või oma tellimuse lehelt.

## PostNL jälgimisnumber: kuidas see välja näeb

Arendajatele mõeldud dokumentatsiooni järgi kasutab PostNL kahte tüüpi triipkoode. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `CW000000005NL` | Kaks tähte, 9 numbrit, seejärel NL: PostNL rahvusvaheline postinumber. C-algus tähistab pakki väljaspool ELi asuvasse riiki, näiteks Ühendkuningriiki, USAsse, Kanadasse või Austraaliasse. |
| `LA000000005NL` | L: väikepakk või kiri koos jälgimisega. `LW` on sama teenus. |
| `RI000000005NL` | R: tähitud kiri. `RF` on sama teenus. |
| `UL000000005NL` | U: jälgimiseta saadetis. Ära looda skaneeringutele oma riigis. |
| `3SABCD000000000` | 3S, tähtedest kliendikood ja seejärel numbrid, kokku 15 märki: PostNL pakitriipkood. |
| `3SABCD0000000` | Sama triipkood 13-märgilisel kujul. PostNL kasutab seda teenuses Parcel EU, oma pakiteenuses Hollandist teistesse ELi riikidesse, näiteks Iirimaale. |

NL-numbri üheksast numbrist viimane on kontrollnumber, nii et üks vale number muudab kogu numbri tavaliselt kehtetuks.

postnl.post võtab korraga vastu kuni 150 numbrit. See vastab NL-numbritele ja 15-märgilistele 3S-triipkoodidele, kuid lükkab 13-märgilised tagasi teatega „The shipment barcode was incorrect.“. Nende puhul, näiteks Parcel EU triipkoodi korral Iirimaale, küsi poest partneri numbrit. Kui pood tellib Parcel EU sildi, annab PostNL talle välismaa partneri triipkoodi, kes paki kohale toob, ja seda koodi saab jälgida partneri juures. See võib veel muutuda seni, kuni pakk on Hollandis.

## PostNL jälgimisstaatuste selgitus

postnl.post kuvab edenemisriba `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered` ja selle all ingliskeelsed skaneeringud. Enamik skaneeringuid nimetab riigi, kus need tehti. Read, mida näed, ligikaudses järjekorras:

| postnl.post ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `Pre-advised`, `Preparing` | Saatja on saadetise vormistanud ja andmed PostNL-ile saatnud. Pakk ei pruugi veel PostNL-i käes olla. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL on saatja kogusaadetise vastu võtnud; sinu paki enda skaneering võib alles tulla. |
| `The item is received by PostNL` | PostNL on sinu paki skaneerinud. See võib ilmuda päevi pärast vastuvõtukeskuse rida. |
| `Departed`, `Transit` | Teel riikide vahel, sageli lennukiga. |
| `Arrived` | Jõudnud oma teekonnal mõnda riiki, tavaliselt sinu omasse. |
| `Customs` | Sihtriigi tollis. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Sorteerimisel skaneeringu juures näidatud riigis. |
| `The item is at the local delivery office` | Kohalikus jaotuskeskuses, mis paki kohale toimetab. |
| `The item is out for delivery` | Teel sinu poole. |
| `Driver is en route to the pickup location` | Teel väljastuspunkti, mitte sinu ukse taha. |
| `Pick-up point` | Ootab sind väljastuspunktis. |
| `Unsuccesfull`, `Undelivered` | Tarnekatse ebaõnnestus. Kirjapilt on PostNL enda oma. |
| `Undeliverable item, has been returned to shipper` | Liigub tagasi saatjale. |
| `The item has been returned and arrived at PostNL` | Tagastus on jõudnud PostNL-i. |
| `Delivered` | Kohale toimetatud. |

`The shipment barcode was not found.` tähendab, et postnl.postil ei ole selle numbri kohta veel midagi või on mõni märk vale. „Destination: unknown“ tulemuste lehel tähendab, et ükski skaneering pole veel sihtriiki nimetanud. Kui annad 3S-triipkoodi või S10-numbri (näiteks NL-numbri) puhul Peekile tarne postiindeksi, loeb see ka PostNL enda jälgimislehte, mille read on teistsugused: välismaale PostNL poolt toimetatava paki puhul `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (kohaletoimetamisel) ja `We missed you; we’ll try again` (ebaõnnestunud tarnekatse).

## Kes toob PostNL pakid kohale sinu riigis

PostNL või Spring GDS veab paki sinu riigini. Spring GDS ütleb, et see „haldab rahvusvahelist etappi, samas kui kohalik partner hoolitseb lõpptarne eest“, ning et kui pakk jõuab sinu riiki, „antakse see sageli üle sinu kohalikule postiteenistusele (nt USPS, Royal Mail, Correos)“.

- **Ameerika Ühendriigid**: [USPS](carrier:usps). Välismaalt tuleva saadetise päring käib saatja kaudu, kes pöördub oma riigi posti poole. Äripakkide puhul USA mandriosasse ja Puerto Ricosse sõlmib pood lisakokkuleppe, mis lubab PostNL-il tema eest tollivormistuse teha ja tollimaksud ette tasuda.
- **Ühendkuningriik**: [Royal Mail](carrier:royal-mail), üks kohalikest postidest, mida Spring GDS nimetab.
- **Iirimaa**: [An Post](carrier:an-post) postisaadetiste puhul. Parcel EU triipkood läheb selle asemel PostNL partnerile Iirimaal, keda PostNL ei nimeta.
- **Kanada**: [Canada Post](carrier:canada-post). Kui selle Track-tööriist ei näita midagi, palub Canada Post lasta saatjal algatada uurimine oma riigi postis.
- **Austraalia**: [Australia Post](carrier:australia-post).

NL-number järgib UPU S10 standardit — numeratsiooni, mida postiteenistused omavahel vahetatavate saadetiste puhul jagavad —, nii et paki saabudes võid seda proovida oma riigi posti lehel. Jälgimiseta `UL`-saadetis ei pruugi seal midagi näidata.

Tarnekatsed, teatised ja hoiuaeg sõltuvad sinu kohaliku vedaja reeglitest; vaata [luhtunud tarne](guide:missed-delivery) ja [välja võtmata pakid](guide:uncollected-parcel). Tollimaksudest ja tasudest loe lehelt [tollis kinni peetud pakid](guide:customs).

## PostNL pakk ei uuene, on kadunud või tagastatud

**Skaneeringuid veel pole.** `Pre-advised` või `Preparing` tähendab, et müüja on saadetise vormistanud, kuid ei pruugi seda veel üle andnud olla. Spring GDS soovitab pärast numbri saamist oodata esimese skaneeringuni 24 kuni 48 tundi.

**Teel kinni jäänud.** Pärast olekut `Departed` või `Transit` ei saa lennuki või laevaga liikuv pakk enne saabumist skaneeringuid ning toll hoiab pakke sageli mitu päeva. Proovi seejärel sama numbrit oma riikliku posti lehel. Pärast nelja päeva ilma uue skaneeringuta olekus „Label created“, „Received by carrier“ või „In transit“ näitab Peek sinu loendis viimase skaneeringu päeva („No tracking update since Mon 12 Oct“) ja paki lehel: „Parcels often go quiet on long flights, at customs or over a weekend.“ koos lingiga „Get help from PostNL“ PostNL klienditeenindusse. Pärast kolme nädalat ilma skaneeringuta seisab lehel selle asemel: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Loe lähemalt [miks jälgimine enam ei uuene](guide:tracking-not-updating). Pakk, millel on ainult `Pre-advised` või `Preparing`, ei saa kumbagi märkust: järgmisest päevast kirjutab Peek „The sender hasn’t handed it to PostNL yet.“

**Kohale toimetatud, aga pole kohal.** Spring GDS soovitab kontrollida naabrite juurest, turvalistest kohtadest nagu veranda või garaaž ning vastuvõtulauast, kui see on olemas. Samuti märgib see, et vedajad märgivad saadetise mõnikord kohale toimetatuks kuni 24 tundi enne tegelikku saabumist. Pärast seda võta ühendust müüjaga. Vaata [märgitud kohale toimetatuks, aga kätte saamata](guide:delivered-not-received).

**Kadunud või kahjustatud.** Teavita müüjat kohe ja pildista kahjustatud pakendit: müüjal on fotosid vaja, et esitada Spring GDS-ile nõue. Vaata [kadunud pakk](guide:lost-parcel).

**Tagastatud.** Palu müüjal tellimus uuesti saata või raha tagasi maksta. Spring GDS nimetab sagedaste põhjustena „Incorrect Address“ ja „Unclaimed“ pärast hoiuaja lõppu ning ütleb, et alanud tagastust ei saa enam tagasi pöörata. Vaata [saatjale tagastatud](guide:returned-to-sender).

## PostNL kontakt ja klienditeenindus

Seisuga 22. oktoober 2026:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.“ Hollandi-siseste tarnete puhul suunab see PostNL klienditeenindusse.
- **Spring GDS**: ei saa andmekaitse ja müüjatega sõlmitud lepingute tõttu saadetisi tarbijatega arutada. Konto kuulub müüjale ja tema algatab uurimised Spring GDS-iga.
- **Sinu kohalik vedaja**: luhtunud tarne või uue tarnekuupäeva jaoks võta ühendust otse temaga; Spring GDS ei saa kohalikke kordustarneid korraldada.

Kõige muu puhul on pood või müügiplatvorm, kust ostsid, kõige kiirem tee.

## Jälgi PostNL pakki Peekiga

[Peek](/) tunneb kehtiva kontrollnumbriga NL-numbrid ja neljatähelise kliendikoodiga 3S-triipkoodid kohe ära. Kolmetäheline 3S-triipkood läheb vedajale [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), kuigi ka PostNL enda juhised näitavad kolmetähelisi koode. Lühema kliendikoodi puhul ei saa Peek vedajat kuju järgi määrata (kahe tähega küsib see ka DHL eCommerce Netherlandsilt): kleebi see siiski sisse, sest Peek jälgib enam kui 5 500 vedajat. Kontrollimise ajal kuvatakse „Checking tracking services…“; kui tuleb ette vale vedaja, vali „Change“ alt PostNL. Lingid lehtedelt postnl.post (`/track?barcodes=`) ja mailingtechnology.com, mis on Spring GDS jälgimisleht (`/tracking?tn=`), loetakse PostNL-iks. 3S-triipkoodi või S10-numbri jaoks pakub vorm ka valikulist välja „Delivery postcode“: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.“ Sellega — ja riigiga, kui postiindeks asub väljaspool Hollandit — küsib Peek esmalt PostNL enda jälgimislehelt; ilma selleta küsitakse teistest allikatest.

Peek loeb postnl.post lehte ning postiindeksi sisestamisel ka PostNL enda jälgimislehte. See näitab staatust, ajalugu koos iga skaneeringu riigiga, tarneaega ja sihtriiki. Skaneeringute ajad kuvatakse sinu seadme ajavööndis (lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja ajavööndi nimega); mitme ajavööndiga riikides, nagu USA, Kanada ja Austraalia, peab Peek eeldama ühte, nii et skaneering võib mõne tunni võrra nihkes olla. PostNL ei anna saatjat. Eeldatava tarnekuupäeva või ajavahemiku annab ainult PostNL enda jälgimisleht, kui oled postiindeksi sisestanud. NL-numbri puhul küsib Peek kohe, kui PostNL nimetab sihtriigi, sama numbriga selle riigi riiklikult postilt, näiteks Royal Maililt või USPS-ilt, ja lülitub sellele ümber niipea, kui seal on värskem edenemine. postnl.post peab 13-märgilisi 3S-triipkoode vigaseks, nii et nende puhul ilma postiindeksita otsib Peek pakki [universaalsete jälgimisteenuste](guide:universal-tracker) kaudu.

Kui pakk on sul avatud või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek PostNL-i kuni iga 30 minuti järel, ka kohaletoimetamise ajal; muidu ning pärast kahte uudisteta päeva (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib ta kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Käsitsi värskendamine ootab samad 30 minutit. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Kui kohaletoimetamise võtab üle teine vedaja, järgib Peek pakki kohale toimetava vedaja rütmi. Peek võib sind teavitada igast skaneeringust, olulistest sammudest või ainult tarnepäeval. See ei saa sinu eest PostNL-i ega poega ühendust võtta.

## Küsimused PostNL jälgimise kohta

### Kus on minu PostNL pakk?

Viimane skaneering näitab selle etappi ja riiki, kus see asub. Niipea kui skaneering näitab sinu riiki, proovi sama numbrit oma riikliku posti lehel: seal on tavaliselt üksikasjalikumad kohalikud skaneeringud.

### Mida tähendab „The shipment barcode was incorrect“?

postnl.post ei võta seda triipkoodi vastu. Tavaliselt on tegu 13-märgilise 3S-triipkoodiga, PostNL Parcel EU vorminguga. Küsi poest kohaletoimetava partneri numbrit ja jälgi seda partneri juures.

### Kes toimetab PostNL pakid kohale USAs või Ühendkuningriigis?

Tavaliselt riiklik post. Spring GDS, PostNL rahvusvaheline haru, ütleb, et sinu riiki jõudev pakk antakse sageli üle kohalikule postiteenistusele, nagu USPS või Royal Mail. Niipea kui skaneering näitab sinu riiki, proovi sama NL-numbrit selle posti lehel.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 numbrit, edenemisriba, skaneeringute sõnastus, vastused „not found“ ja „incorrect“, sihtriik, võta ühendust oma veebipoega
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13- või 15-märgilised 3S-triipkoodid, tähtedest kliendikood, S10 vahemik NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13-märgiline 3S ja sihtkohad, partneri triipkood, Parcel Non-EU C ja CW, LA/LW, RI/RF, UL, USA lisakokkulepe tollivormistuse ja ettemakstud tollimaksude jaoks
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – PostNL kontserni osa, piiriülene e-kaubandus
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – kohalik postiteenistus, kohalik partner, numbri vorming, esimene skaneering, pausid transiidis ja tollis, kohale toimetatud, aga kätte saamata, nõuded, tagastused, kordustarned, tarbijatega suhtlus puudub
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – jälgimisküsimused suunatakse veebipoele
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – saatja algatab uurimise oma postis
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – väljaspool USAd asuv saatja pöördub oma posti poole
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – postide jagatud numeratsioon, kontrollnumber
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek loeb ja näitab
:::
