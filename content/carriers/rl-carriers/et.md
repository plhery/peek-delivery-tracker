---
title: R+L Carriers jälgimine: PRO numbrid, staatused ja nõuded
description: Jälgi R+L Carriersi veosaadetist PRO numbri abil: vorming ja kontrollnumber, Shipment Delayed ja Not Found, 800-543-5589 ning kahjunõuded.
slug: rl-carriers-paki-jalgimine
published: 2026-12-04
updated: 2026-12-04
---

Jälgige R+L Carriersi (R&L Carriers) USA veosaadetist selle PRO numbriga: üheksa numbrit või kaks tähte ja seitse numbrit, mis lõpevad kontrollnumbriga (mõnikord kirjutatud sidekriipsu või algustähega `I`). Kleepige PRO ülalolevasse kasti või sisestage kuni 25 PRO numbrit või pealekorjetaotluse ID-d saadetiste jälgimislehel aadressil rlcarriers.com. Kui teie kaup hilineb, on kadunud või kahjustatud, alustage veo tellinud poest või saatjast või helistage R+L Carriersile numbril 800-543-5589.

## R+L Carriersi jälgimisnumber: PRO number

R+L-i jälgimissüsteem otsib veost selle PRO numbri järgi. Peek tunneb selle jaoks järgmisi kujusid. Väljamõeldud numbritega:

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `48291057-3` | Üheksa numbrit, millest viimane on kontrollnumber, siin kirjutatud sidekriipsu järel. |
| `482910573` | Sama PRO ilma sidekriipsuta. |
| `RL482910-5` | Kaks tähte ja seitse numbrit, viimane on kontrollnumber. Seda võib kirjutada ka ilma sidekriipsuta. |
| `I482910573` | PRO nii, nagu R+L-i jälgimissüsteem seda kirjutab, tähega `I` ees. `I` ei kuulu numbri hulka: Peek võtab PRO vastu nii sellega kui ka ilma. |

R+L-i jälgimissüsteem kontrollib viimast numbrit, nii et valesti sisestatud numbri saab tabada (vt allpool). Peek eemaldab enne R+L-ilt küsimist tühikud ja sidekriipsud. Selle kataloog tunneb R+L Carriersi ka nimedega R&L Carriers, R and L Carriers ja RL Carriers.

**Kust seda leida.** Poe saatmiskirjast või teie tellimuse lehelt; ettevõtetevahelise kaubaveo puhul küsige selle saatnud ettevõttelt. Vaadake [kuidas leida jälgimisnumbrit](guide:find-tracking-number).

**Teised sama kujuga vedajad.** Ainult üheksa numbrit sobivad ka vedajatele [TNT](carrier:tnt), TForce Freight ja XPO ning `I` koos üheksa numbriga sobib [Australia Postile](carrier:australia-post). Kui teie e-kiri nimetab neist üht, jälgige seal. Lisateave: [jälgimisnumbrite vormingud](guide:tracking-number-formats).

## Mida R+L Carriersi jälgimisstaatused tähendavad

R+L-i jälgimissüsteem võtab saadetise selle ajaloo kohal kokku ja loetleb seejärel iga rea kuupäeva ja kellaajaga. Terminalid nimetab see linna ja osariigi järgi. Selle ridadel puudub kood: Peek loeb nende sõnastust. Järjekorras, milles saadetis nendega kohtub, kus punktid tähistavad linna ja osariiki või terminali:

| Mida R+L ütleb | Mida see teile tähendab | Mida Peek näitab |
| --- | --- | --- |
| `Picked Up in …` | R+L on kauba saatjalt peale võtnud, saatja linnas. Peek näitab kogu sõnastust, kuid ei võta linna rea kohaks. | „Received by carrier“ |
| `Arrived at origin terminal` | See on jõudnud saatja pool asuvasse R+L-i terminali. | „In transit“ |
| `Departed … in route to …` | See on ühest terminalist lahkunud järgmisse või sihtterminali. | „In transit“ |
| `Arrived at …` | See on jõudnud teel olevasse terminali, mis on nimetatud oma linna järgi. | „In transit“ |
| `Arrived at destination terminal` | See on teie poolel asuvas terminalis, viimases peatuses enne kohaletoimetamist. | „In transit“ |
| `Shipment Delayed` | Miski on seda kinni pidanud. R+L-i kokkuvõte nimetab saadetise siis hilinenuks ja jätab alles eeldatava kohaletoimetamise päeva. | „In transit“ |
| `Delivered` | Kohale toimetatud. | „Delivered“ |

**Kokkuvõte.** Ridade kohal nimetab R+L-i jälgimissüsteem saadetise teel olevaks, hilinenuks või kohale toimetatuks. Kui see kokkuvõte on ridadest eespool, lähtub Peek kokkuvõttest: kohale toimetatuna kokku võetud saadetis näitab „Delivered“ isegi siis, kui uusim rida seda ei ütle. Kui jälgimissüsteemil on kokkuvõte, kuid veel pole ridu, näitab Peek ainult staatust.

Peeki kood ei tunne ühtegi R+L-i sõnastust kulleri käes olemise, ebaõnnestunud kohaletoimetamise, probleemi ega tagastamise kohta. Muud read järgivad reegleid, mida Peek kasutab iga vedaja puhul. Rida, mida ükski neist ei mõista, kuvatakse siiski nii, nagu see on kirjutatud, ja loetakse märgiks, et kaup liigub („In transit“); pärast kohaletoimetamist ei muuda see midagi. Lisateave: [jälgimisstaatuste selgitus](guide:tracking-statuses).

## Kuidas R+L Carriers kohale toimetab

Kuni kaup liigub, annab R+L-i jälgimissüsteem eeldatava kohaletoimetamise päeva ja Peek näitab seda kuni saadetise kohaletoimetamiseni. R+L-i jälgimissüsteem ei nimeta kohaletoimetamiseks ühtegi teist vedajat ning Peeki kood ei anna saadetist kellelegi üle.

See leht ei anna kohaletoimetamisaegu, tarneaja kokkuleppeid, katseid ega reegleid kauba terminalist kättesaamiseks. Küsige veo tellinud poelt või ettevõttelt, kuidas ja millal see teie ukseni jõuab: broneering R+L-iga on nende käes.

## R+L Carriersi saadetist ei leita, see hilineb, on kahjustatud või kadunud

**Ei leitud.** Tundmatu PRO puhul vastab R+L-i jälgimissüsteem `No records found for Number:`, millele järgneb PRO tähega `I` ees. Peek näitab siis R+L Carriersi alla liigitatud PRO puhul „Waiting for R+L Carriers“ ja küsib hiljem uuesti. Kontrollige iga numbrit poe e-kirja järgi. Kui number on õige, küsige saatjalt, kas R+L on kauba peale võtnud.

**Üks number on vale.** PRO puhul, mille kontrollnumber ei klapi, vastab R+L-i jälgimissüsteem PRO-ga, millele järgneb `Pro number failed check digit validation.` Peek näitab siis „Check the tracking number“. Võrrelge numbrit numbrimärgi haaval poe e-kirja või saatedokumentidega.

**Hilineb või ei uuene.** Pärast olekut `Shipment Delayed` hoiab Peek saadetist olekus „In transit“ koos R+L-i eeldatava päevaga. Pärast nelja päeva ilma uue reata saab saadetis, mis näitab „Received by carrier“ või „In transit“, märgise oma viimase rea päevaga („No tracking update since Mon 12 Oct“). Küsige poelt või saatjalt. Vaadake [jälgimine ei uuene](guide:tracking-not-updating).

**Kahjustatud, puudulik või kadunud.** Teatage kõigepealt poele või saatjale: nemad tellisid veo. Kaubale, mida veoettevõte veab USA osariikide vahel, sätestab föderaalseadus järgmised reeglid:

- Vedaja vastutab kauba tegeliku kadumise või kahjustumise eest isiku ees, kellele kviitung või veokiri (bill of lading) annab õiguse hüvitisele. Tema vastutust võib piirata saatja deklareeritud või vedajaga kirjalikult kokku lepitud väärtusega.
- Vedaja ei tohi anda vähem kui 9 kuud nõude esitamiseks ega vähem kui 2 aastat kohtusse pöördumiseks alates päevast, mil ta kirjalikult lükkab tagasi mis tahes osa nõudest. Tegeliku tähtaja määrab veokiri või leping.
- Nõue on nende tähtaegade jooksul vedajale esitatud kirjalik taotlus, mis tuvastab saadetise, peab vedajat vastutavaks ja nõuab kindlat või kindlaksmääratavat rahasummat. Märge kahjustuse või puudujäägi kohta saatelehel ei loeta iseenesest nõudeks.
- Kui vedaja neid vajab, lisatakse nõudele veokiri, veotasude tõend ja arve. Terve pakendi või saadetise puhul, mis ei saabunudki, kui vedaja ei saa kadumist muul viisil kinnitada, saab ta kaubasaajalt (consignee) kinnitatud kirjaliku avalduse, et kaup ei ole saabunud ühestki muust allikast.
- Vedaja kinnitab nõude kirjalikult 30 päeva jooksul. Ta maksab, lükkab tagasi või teeb kindla kirjaliku pakkumise 120 päeva jooksul; kui ta seda ei saa, kirjutab ta nõude seisust siis ja edaspidi iga 60 päeva järel.

Kui jälgimine ütleb `Delivered` ja midagi pole saabunud, vaadake [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received). Lisateave: [kahjustatud pakid](guide:damaged-parcel) ja [kadunud pakid](guide:lost-parcel).

## R+L Carriersi klienditeenindus ja kontakt

17. novembril 2026 R+L Carriersi veebilehelt loetu põhjal:

- **Telefon:** 800-543-5589, number, mille R+L toob välja oma lehtede ülaosas.
- **R+L Cares:** vorm R+L-i saidil lahendamata probleemi, küsimuse või tagasiside jaoks; R+L ütleb, et see läheb otse tippjuhtkonnale.
- **Nõuded:** R+L-i sait lingib lehele Cargo Claims, kus on juhised veosekahju nõude esitamiseks.

R+L veab kaupa selle jaoks, kes veo tellis, seega küsige kõigepealt temalt: poelt veebitellimuse puhul, saatvalt ettevõttelt ettevõtetevahelise veo puhul. Broneering on nende käes ja nemad saavad seda R+L-iga lahendada.

## Jälgi R+L Carriersi saadetist Peekiga

Üheksakohalise PRO kuju ei ütle Peekile, et see kuulub R+L-ile: üheksa numbrit sobivad ka teistele vedajatele. Kleepige see siiski: Peek jälgib enam kui 4 500 vedajat. Kahe tähe ja seitsme numbri puhul küsib Peek kohe R+L-ilt ja näitab „R+L Carriers has this parcel.“, kui R+L PRO-d tunneb. Üheksa numbri puhul, mis on sisestatud sidekriipsuga enne kontrollnumbrit, loetleb Peek R+L-i sobivate vedajate seas ja küsib sellelt koos TNT, TForce Freighti ja XPO-ga. Peek eemaldab numbri lisamisel sidekriipsu ning üheksa sidekriipsuta numbri puhul küsib TNT-lt, TForce Freightilt ja XPO-lt, kui number läbib nende kontrolli, kuid mitte R+L-ilt: vajutage „Change“ ja otsige R+L Carriersi nime järgi. Juba lisatud saadetise puhul kasutage valikut „Change carrier“. Kui jälgimisteenus näitab seejärel kauba liikumist ja nimetab R+L Carriersi, liigitab Peek saadetise R+L-i alla ja küsib hilisematel kontrollidel R+L-i jälgimissüsteemist.

Algustähega `I` sobib number R+L Carriersile ja Australia Postile: Peek küsib R+L-ilt, mitte Australia Postilt, ja liigitab saadetise R+L-i alla, kui R+L PRO-d tunneb. Töötab ka link R+L-i saadetiste jälgimislehele koos PRO-ga (`pro=`): Peek määrab kohe R+L-i („Detected carrier“).

Peek küsib R+L-i jälgimissüsteemilt ainult PRO alusel: kontot ega postiindeksit pole vaja. See näitab staatust, iga rida (terminali linna ja osariigiga, kui rida neid nimetab), eeldatavat kohaletoimetamise päeva ja kaalu teie enda ühikutes (R+L annab naelad). See näitab teile saaja nime ja, kuni saadetis on teel, saaja linna kaardil (jagatud link jätab mõlemad välja). See jätab välja tükiarvu, viited, saatja, saaja aadressi ülejäänud osa, veokirja numbri ja dokumendid. R+L-i jälgimissüsteem ei anna Peekile kohaletoimetamise tõendit. „Open the R+L Carriers website“ saadetise lehel avab PRO R+L-i jälgimissüsteemis.

Kui R+L-i jälgimissüsteem pole kättesaadav või ei suuda saadetist lugeda, küsib Peek [jälgimisteenustelt](guide:universal-tracker) ja näitab nende ajalugu nende endi sõnadega.

R+L-i ridadel on kuupäev ja kellaaeg, kuid mitte ajavöönd. Peek loeb igaüht selle terminali linna kella järgi, muul juhul terminali osariigi (põhiline, kui osariigil on mitu), muul juhul eelneva või järgneva rea järgi, muul juhul idaranniku aja (Eastern time) järgi, ning näitab iga kellaaja teie seadme ajavööndis.

Peek kontrollib kuni iga 10 minuti järel, kuni teil on saadetis avatud või selle kohaletoimetamise päeval sisselülitatud teavitustega, kuni R+L-i enda jälgimisleht vastab (ainult jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kohaletoimetamise päeval kuni iga 15 minuti järel); muul ajal, ja niipea kui saadetisel pole kahe päeva jooksul olnud ühtegi uut rida (12 tundi, kui see näitab endiselt „Label created“ või „Received by carrier“), kontrollib see kord tunnis ning iga 6 tunni järel pärast seitset päeva ilma uudisteta olekus „Label created“. Kui saadetise teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega saadetise linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui saadetis on juba kulleri käes. See võib teid teavitada valikutega „Every scan“, „Important steps“ või „Delivery only“. Peek ei saa teie eest ühendust võtta R+L-i, poe ega saatjaga, tellida kohaletoimetamist ega esitada nõuet.

## Küsimused R+L Carriersi jälgimise kohta

### Mis on R+L Carriersi PRO number ja kust ma selle leian?

PRO number on R+L Carriersi kaubaveo jälgimisnumber: üheksa numbrit või kaks tähte ja seitse numbrit, kus viimane number on kontrollnumber (mõnikord näidatud sidekriipsu järel või algustähega `I` R+L-i jälgimissüsteemis). Saate selle poe saatmiskirjast või veo tellinud ettevõttelt.

### Miks R+L Carriers ütleb „No records found for Number“ või et kontrollnumber ebaõnnestus?

`Pro number failed check digit validation.` tähendab, et vähemalt üks number on valesti trükitud: võrrelge iga numbrit saatmiskirjaga. `No records found for Number:` tähendab, et R+L-i jälgimissüsteemis pole veel kirjet — veenduge, et e-kiri nimetab R+L Carriersi, ja küsige saatjalt, kas R+L on kauba peale võtnud.

### Mida tähendab „Shipment Delayed“ R+L Carriersi jälgimises?

Miski on kaupa teel kinni pidanud ja rida ei anna põhjust. R+L-i kokkuvõte märgib saadetise hilinenuks, säilitades eeldatava kohaletoimetamise päeva, ja Peek hoiab seda olekus „In transit“ — küsige poelt või saatjalt värskendust.

### Mis on R+L Carriersi klienditeeninduse telefoninumber?

Helistage 800-543-5589 (toodud R+L Carriersi veebilehe ülaosas) või saatke R+L Caresi vorm aadressil rlcarriers.com lahendamata probleemide korral. Veebitellimuse puhul võtke kõigepealt ühendust poe või saatjaga, sest veobroneering on nende käes.

### Kui kaua on mul aega R+L Carriersile veosekahju nõude esitamiseks?

USA osariikidevahelise kaubaveo puhul ei luba föderaalseadus (49 U.S.C. 14706 ja 49 CFR Part 370) vedajal anda vähem kui 9 kuud kirjaliku nõude esitamiseks ega vähem kui 2 aastat hagi esitamiseks pärast seda, kui ta selle mis tahes osa kirjalikult tagasi lükkab, ning tegeliku piiri määrab veokiri või leping; vedajad peavad nõude kinnitama 30 päeva jooksul ning selle lahendama või seisu uuendama 120 päeva jooksul. Alustage veo tellijast ja vaadake R+L-i lehte Cargo Claims.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – nimed, PRO kujud ja `I` ees, jälgimislingid, süsteemi sõnastused ja nende etapid, kokkuvõte, vastused mitteleidmise ja kontrollnumbri kohta, eeldatav kohaletoimetamise päev, kaal, kellad, mida Peek välja jätab
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kujusid jagavad vedajad, üleandmise puudumine, jälgimisteenused varuvariandina
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO number või pealekorjetaotluse ID, kuni 25 numbrit, muud viited MyRLC-ga (loetud 17. novembril 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – vorm probleemide, küsimuste ja tagasiside jaoks, saadetud R+L-i tippjuhtkonnale; 800-543-5589 lehe ülaosas; link Cargo Claims veosekahju nõude esitamise juhistele (loetud 17. novembril 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – vastutus veokirja alusel õigustatud isiku ees, piiratud väärtus, 9 kuud nõudeks ja 2 aastat hagiks
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – mida nõue sisaldab, märkused kättesaamiskviitungitel, toetavad dokumendid, 30, 120 ja 60 päeva
:::
