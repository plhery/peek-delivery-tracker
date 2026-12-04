---
title: BRT jälgimine: numbrid, staatused ja luhtunud tarned
description: Jälgi BRT pakki Itaalias või Itaaliast: kust leida BRTcode või saadetise number, BRT ingliskeelsed staatused, luhtunud tarne, pakiautomaadid ja kontaktid.
slug: brt-paki-jalgimine
published: 2026-10-10
updated: 2026-11-20
---

BRT on Itaalia kiirkuller, mis kuulub nagu DPD-gi Geoposti kontserni. Jälgi pakki BRT SMS-is või e-kirjas oleva lingiga, väljal „Where is my shipment?“ lehel [brt.it](https://www.brt.it/en/) või kleepides numbri ülalolevasse kasti. BRT saadab selle numbri — BRTcode'i — paki vastuvõtmisel, kui saatja andis talle sinu kontaktandmed.

## BRT jälgimisnumber ja kust seda leida

BRTcode on BRT SMS-ides ja e-kirjades, saatelehel ning paberteatisel, mis jäetakse pärast nurjunud tarnekatset. Pole sõnumit? Vaata [kust veel jälgimisnumber leida](guide:find-tracking-number).

BRT enda lehed ei ole pikkuse osas ühel meelel, seega juhindu kujust:

| Kuju (väljamõeldud) | Mis see on |
| --- | --- |
| `012345678912` | 12 numbrit: saadetise number saatelehel. |
| `01234567891234` | 14 numbrit: BRTcode või saadetise number. |
| `012345678912345` | 15 numbrit: paki ID, mille saatja pakile paneb. |
| 19 numbrit | BRTcode vastavalt BRT jälgimisvormile. |

BRT 3-kohaline turvakood, mida kasutatakse tarne muutmiseks, ei ole jälgimisnumber.

Lehel brt.it ei leitud midagi? Number võib olla valesti trükitud või pakk pole veel BRT võrgus. BRT [täpsem otsing](https://vas.brt.it/vas/sped_numspe_par.htm) katab 12 kuud või 2 kuud paki ID-de puhul.

Neliteist numbrit sobib ka DPD-le Saksamaal, Šveitsis ja Ühendkuningriigis ning kaksteist Mondial Relayle, [Colis Privéle](carrier:colis-prive) ja teistele, nii et kontrolli, millist vedajat nimetab poe e-kiri või SMS. Rohkem lehel [jälgimisnumbrite vormingud](guide:tracking-number-formats).

## Mida BRT jälgimisstaatused tähendavad

BRT jälgimine aadressil vas.brt.it avaneb itaalia keeles võimalusega lülitada inglise keelele; allpool on selle ingliskeelsed sõnastused. Päised jäävad itaaliakeelseks: Data (kuupäev), Ora (kellaaeg), Filiale (esindus, kuhu pöörduda), Evento (sündmus). myBRT, kuhu brt.it kast viib, võib neid teisiti sõnastada.

| BRT staatus | Mida see sinu jaoks tähendab |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT-l on saatja andmed, kuid mitte veel pakki: [„silt loodud“ staatus](guide:tracking-statuses). |
| `COLLECTED` | BRT on selle saatjalt peale korjanud. |
| `DEPARTED` | See on lahkunud BRT esindusest või sõlmest. |
| `ARRIVED AT DEPOT` | See asub veerus Filiale nimetatud esinduses. |
| `FOR DELIVERY` | See on kulleriga teel. |
| `NOTICE OF ATTEMPTED DELIVERY` | Ei toimetatud kohale: kedagi polnud kodus, nii et kuller jättis teate. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Ei toimetatud kohale: saajat või aadressi ei leitud. |
| `TURMOIL` | Avalik meeleavaldus peab seda praegu kinni. |
| `PATRONAL HOLIDAY` | Sihtkoha kaitsepühaku püha peab paki sel päeval kinni enne jaotusdepoosse jõudmist. Tarnekatset ei tehta. |
| `DELIVERED` | Kohale toimetatud. |
| `ARRIVED AT BRT-fermopoint` | Ootab sind BRT-fermopointi poes. |
| `COLLECTED AT BRT-fermopoint` | Fermopointist välja võetud. |
| `ARRIVED AT BRT LOCKER` | Ootab BRT pakiautomaadis. |
| `COLLECTED AT BRT LOCKER` | Pakiautomaadist välja võetud. |
| `To collect at the parcel shop` | Välismaal: tarniv vedaja on jätnud selle ühte oma pakipunktidest. |
| `RETURNED TO SENDER` | Läheb saatjale tagasi. |

Ainuüksi `COLLECTED` tähistab BRT pealekorjet saatjalt, mitte sinu kättesaamist. Staatuses `UNKNOWN/INCOMPLETE CONSIGNEE` oled saaja (consignee) sina; BRT loetleb tundmatu saaja või puuduliku aadressi hoiule jäämise põhjuste seas (allpool). `DELIVERED` pärast staatust `RETURNED TO SENDER` tähendab, et pakk on saatja juures tagasi.

## BRT pakki ei toimetatud kohale: nurjunud katsed, fermopointid ja pakiautomaadid

Kui sind pole kodus, jätab BRT teate e-postiga, SMS-iga või paberil ning uus katse toimub tavaliselt järgmisel tööpäeval. BRT teenuseharta lisab teise katse ja selle ebaõnnestumisel kõne esindusest.

BRT sõnumis oleva lingiga, rakenduses myBRT või lehel mybrt.it oma BRTcode'i ja sihtnumbri või PIN-koodiga võid saada valida teise päeva või ajavahemiku, määrata BRT-fermopointi või esinduse, vabastada hoiul oleva paki või muuta aadressi, kui saatja seda lubab.

**Hoiul („in giacenza“).** Põhjuste seas on puuduv või tundmatu saaja, vale või puudulik aadress ja keeldutud kaup; jälgimise üksikasjad näitavad milline. Vabasta see BRT sõnumist või jälgimisest. BRT küsib saatjalt juhiseid; kirjalike juhisteta ütleb harta, et pakk läheb tagasi 10 päeva pärast saatja teavitamist, kui poe leping ei määra muid päevi. Kui saatja on juhised andnud, näitavad jälgimise üksikasjad, kas hoiutasu arvestatakse saatjale või sinule; BRT summat ei avalda.

**Esinduses** võta see isiklikult välja või saada keegi tema isikut tõendava dokumendi, sinu dokumendi koopia ja BRT volitusvormiga.

**BRT-fermopointi** poed (ajalehekioskid, tubakapoed, kirjatarvete kauplused ja teised, mõned avatud nädalavahetustel) saadavad sulle paki saabumisel sõnumi ja hoiavad seda 10 päeva.

**BRT pakiautomaadid** (poodides, kaubanduskeskustes ja tanklates; väliautomaadid avatud 24 tundi) võtavad üksikpakke kuni 20 kg: skaneeri QR-kood BRT sõnumist või sisesta 8-kohaline PIN. Rikkis ekraani või tühja kapi korral kasuta BRT kättesaamise e-kirja allosas olevat vormi.

## BRT pakk hilineb, kadus või sai kahjustada

BRT nimetab oma tarneaegu ligikaudseteks. Kui jälgimine jääb seisma, küsi poelt, kellel on leping BRT-ga, või jälgimises nimetatud esinduselt, või vali „The delivery is delayed“ BRT [Toe](https://services.brt.it/en/support) lehel; vaata [jälgimine, mis ei uuene](guide:tracking-not-updating).

Kadumise või kahjustuse korral: kui veokulud tasusid sina, kasuta BRT kahjuvormi koos fotodega; kui mitte, teavita saatjat. Uksel märgi nähtav kahjustus saatelehele konkreetselt (BRT ütleb, et üldised märkused ei loe midagi) ning teata varjatud kahjustusest kirjalikult 8 kalendripäeva jooksul kättesaamisest Itaalia-siseste pakkide puhul.

Ka saajad saavad esitada kaebuse: lisa BRT kaebusevorm, PDF lehel [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/), vormile aadressil services.brt.it/it/form-agcom. BRT vastab 45 päeva jooksul. Rahuldava vastuseta järgneb lepitus aadressil conciliazioni@brt.it ühinguga Casa del Consumatore, millega pead liituma (50 € aastas, 25 € kuni 50 € vaidluste puhul), ja seejärel regulaator AGCOM. Paki puhul, mis on [märgitud kohale toimetatuks, kuid ei saadud kätte](guide:delivered-not-received), uuri esmalt naabritelt ja perelt, seejärel kasuta vastavat teadet BRT Toe lehel; kaebusetee tuleb pärast seda.

## BRT kontaktnumber ja klienditugi

BRT kanalid saajatele seisuga 5. november 2026:

- **Vormid** BRT [Toe](https://services.brt.it/en/support) lehe kaudu, mis asendas lehe Contact us: vali oma juhtum (hilinemine, kahjustus, kohale toimetatud kuid kätte saamata jne), et jõuda teatevormini. Telefoninumbrit seal ei kuvata.
- **Tasuta number** 800 278 708, esmaspäevast reedeni 8.30–18.30 vastavalt BRT Itaalia teenusehartale. BRT ei märgi, kas see töötab välismaalt.
- **E-post** assistenzaclienti@brt.it, samuti harta kohaselt, koos sinu eesnime, perekonnanime, pealekorje- ja tarnesihtnumbrite ning BRTcode'iga, muidu BRT ei vasta.
- **Vestlus** lehel brt.it või sinu **esindus** [esinduste otsingu](https://services.brt.it/en/customer-service/search-for-a-branch) kaudu.

BRT dokumentidel olev Bologna number on selle kontor, mitte klienditugi.

> 16. aprillil 2026 hoiatas BRT oma nime kasutavate võlts-SMS-ide ja e-kirjade eest, näiteks luhtunud tarnete kohta. Kontrolli saatjat ja kahtluse korral ära klõpsa linkidel ega ava manuseid.

## BRT pakkide jälgimine Peekiga

[Peek](/) tunneb ära BRT 12-, 14- ja 15-kohalised numbrid ning selle `EOB`-algusega paki ID-d. `EOB` ID ja enamiku 15-kohaliste numbrite puhul on BRT ainus vedaja, kellelt ta küsib, olenemata sinu riigist; 12 numbri puhul küsib ta BRT-lt koos teiste seda kuju kasutavate vedajatega. 14 numbri puhul küsib ta kohe BRT-lt DPD võrgustike kõrval, kui sinu riik on Itaalia (iPhone'i ja Androidi rakendustes telefoni määratud piirkond; brauseris riik, kust paki lisad); mujal küsib ta tavaliselt esmalt DPD võrgustikelt ja teistelt vedajatelt ning BRT-lt ainult siis, kui ükski neist numbrit ei tunne. Toimivad ka vas.brt.it lingid parameetriga `brtCode=`; 19-kohalised BRTcode'id ja mybrt.it lingid ei toimi.

Peek näitab BRT ingliskeelseid staatusi, välja arvatud see, et pakiautomaadist või fermopointist kättesaamine ilmub olekuna „Delivered“. Kui Peek on seatud itaalia keelele, näed hoopis BRT itaaliakeelseid sõnastusi ja kohaletoimetamisel „Consegnata“; pakk, millel on Peekile ainult inglise keeles tuntud skaneering, näiteks pakiautomaadi oma, jääb ingliskeelseks. See paigutab iga skaneeringu koha kaardile, näitab kaalu ja saab sind oleku muutumisest teavitada. See jätab välja saatja, saaja, kaupmehe viite, pakkide arvu ja mahu. Väljastuspunkti üksikasju see ei näita. BRT ei anna oodatavat päeva, kuid 14-kohalise numbri puhul saab Peek näidata tarneprognoosi DPD jälgimisest, mis loeb samuti BRT numbreid, või Chronopostilt, kui Chronopost tõi paki Itaaliasse. Prognoos kaob, kui selle päev on möödas, või varem, kui BRT toimetab paki kohale või tagastab selle, jätab väljastuspunkti, teeb nurjunud tarnekatse või teatab probleemist. BRT skaneeringute kellaaegadel pole ajavööndit: Peek loeb neid Itaalia aja või välismaal depoo kohaliku aja järgi ning loetleb BRT enda ajaloo BRT järjekorras.

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel päeval, mil pakk läheb kohaletoimetamisele, alates kella 6.00 kohaliku aja järgi või, kui DPD või Chronoposti prognoos annab ajavahemiku, pool tundi enne selle algust, seni kuni BRT või DPD enda jälgimine vastab (iga 5 minuti järel, kui DPD jälgimine vajab brauserit; ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kahte uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes.

## Küsimused BRT jälgimise kohta

### Kus on minu BRT saadetis?

Seda ütleb BRT uusim jälgimisrida: `ARRIVED AT DEPOT` nimetab esinduse, kus pakk on, `FOR DELIVERY` tähendab, et see on kulleri käes. Pole veel midagi? See ei pruugi olla BRT-ni jõudnud.

### Kas BRT on sama mis DPD?

Mitte päris: mõlemad on Geoposti kontserni kaubamärgid. DPD võrgustikus Itaaliast lahkuva paki puhul lingib BRT jälgimise üksikasjade leht DPD jälgimisele.

### Kui kaua võtab BRT tarne aega?

Üldjuhul 24 kuni 48 tundi Itaalias, ütleb BRT, lisaks 12 kuni 24 tundi Calabria, Sitsiilia, Sardiinia ja üle 800 km kaugusel asuvate kohtade puhul; 48 kuni 72 tundi enamikku Euroopa riikidesse.

### Kus on lähim BRT pakipunkt?

BRT [fermopointi otsing](https://www.brt.it/en/brt-fermopoint/) leiab sulle lähimad BRT-fermopointi poed. Üle 20 kg pakid sinna minna ei saa.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, tarned, hoiustamised, ajad, kahjustused
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – kus BRTcode ilmub
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?“
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – pikkused, otsinguaknad
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – hoiustamised, tasud, esindused, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopointi otsija
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – poed, nädalavahetused, 10 päeva
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR-kood, PIN, piirangud
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – volitatud isikud
- [BRT: Support](https://services.brt.it/en/support) – teatevormid, hilinemised, kohale toimetatud kuid kätte saamata
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – katsed, hoiustamised, kahjustused, kontaktid, 45 päeva
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – kaebused, lepitus, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – saajad võivad esitada
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – liikmemaks
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – kokkulepitud hoiupäevad
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – võltssõnumid
- [DPD: Home](https://www.dpd.com/en/) – Geoposti kaubamärgid
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek loeb, DPD ja Chronoposti ajavahemikud
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – kui tihti Peek kontrollib: kuni iga 10 minuti järel, kuni pakk on lahti või selle tarnepäeval sisselülitatud teavitustega, iga 2 või 5 kohaletoimetamisel, pool tundi enne ajavahemikku, kord tunnis jälgimisteenuste kaudu (kuni iga 15 minuti järel kohaletoimetamisel), muul ajal kord tunnis
:::
