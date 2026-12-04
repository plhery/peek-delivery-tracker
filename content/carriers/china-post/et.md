---
title: China Post jälgimine: number, staatused ja kohaletoimetaja
description: Jälgi CN-lõpuga China Posti või EMS-i pakki: UPU S10 numbritüübid (L, R, C, E, U), hiinakeelsete skännide tõlked, kohalik post ja 11183/11185.
slug: china-post-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

Jälgi `CN`-lõpuga China Posti või EMS-i pakki (kaks tähte, üheksa numbrit ja `CN`, rahvusvaheline UPU S10 postiformaat) lehel ems.com.cn või ülaltoodud kastis. Kuna UPU lubab ühe S10 numbri saadetise kohta, toimetab sinu oma riiklik post — USPS USA-s, Royal Mail või Parcelforce Ühendkuningriigis, An Post Iirimaal, Canada Post Kanadas või Australia Post Austraalias — paki kohale sama numbriga kohe, kui see Hiinast lahkub; ametlike järelepärimiste jaoks nõuab China Post, et saatja pöörduks oma kohalikku postkontorisse (China Posti liinid: 8610 11183 EMS-i jaoks, 8610 11185 Postal Businessi jaoks).

## China Posti jälgimisnumber: kuidas see välja näeb

China Posti numbris on kaks tähte, üheksa numbrit ja `CN`: Ülemaailmse Postiliidu (UPU) kehtestatud rahvusvaheline postiformaat. Esimene täht ütleb, mis liiki saadetisega on tegu. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `LT000000005CN` | L: jälgitav pisipakk (kirjapost). |
| `RR000000005CN` | R: tähitud kirjapost. |
| `CP000000005CN` | C: pakk. |
| `EA000000005CN` | E: EMS, China Posti kiirteenus. |
| `UA000000005CN` | U: kaubaga pisipakk, UPU sõnul „without customer-oriented tracking“. Ära looda skännidele oma riigis. |
| `ZS12345678501` | ZS, ZC või ZA ja 11 numbrit: ka nendele vastab China Posti jälgimine. |
| `LP12345678901234` | Pole China Post: [Cainiao](carrier:cainiao) (AliExpress) logistikaviide. |
| `YT1234567890123456` | Pole China Post, vaid [YunExpress](carrier:yunexpress). |

Üheksast numbrist viimane on kontrollnumber, nii et valesti trükitud number muudab koodi peaaegu alati kehtetuks. UPU lubab ühe saadetise kohta ainult ühe sellise numbri, mistõttu töötab sama number sinu oma posti lehel kohe, kui pakk sinu riiki jõuab.

Mõne saadetise puhul küsib China Posti jälgimine saadetisel oleva kontakttelefoni nelja viimast numbrit.

## China Posti jälgimisstaatuste selgitus

China Post kirjutab oma skännid hiina keeles. Kohanimed on sulgudes, siin näidatud kujul `【…】`: Hiina sorteerimiskeskus või välismaal riigi nimi hiina keeles, näiteks `【英国】` Ühendkuningriigi või `【美国】` USA kohta. Järjekorras, milles pakk neid kohtab:

| China Post ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `已揽收` | Vastu võetud: pakk on China Posti käes. |
| `邮件到达【…】` | Jõudis China Posti kontorisse või sorteerimiskeskusesse. |
| `邮件离开【…】，正在发往下一站` | Lahkus sellest kontorist järgmise peatuse poole. |
| `【…】退回，备注:安检退回` | Sorteerimiskeskus saatis selle turvakontrollis tagasi ja tegeleb sellega enne edasisaatmist; see ei lähe saatjale tagasi. Peek näitab „Needs attention“. |
| `送交出口海关` | Esitatud Hiina eksporditollile. |
| `出口海关/留存待验` | Eksporditoll hoiab seda kontrolliks kinni. |
| `出口海关/放行` | Eksporditoll vabastas selle. |
| `【…】已出口直封` | Suletud ekspordisaadetisse ühes Hiina rahvusvahelises vahetuspunktis. |
| `已交承运商运输` | Üle antud veofirmale transpordiks. |
| `航空公司接收`, `航空公司启运` | Lennufirma võttis selle vastu ja lendas sellega välja. |
| `飞机进港` | Lend maandus. |
| `到达寄达地处理中心` | Jõudis sinu riigi töötluskeskusesse. |
| `送交境外进口海关` | Esitatud sinu riigi tollile. |
| `境外进口海关留存待验` | Sealne toll hoiab seda kontrolliks kinni. |
| `寄达地海关允许进口` | Toll lubas selle riiki. |
| `离开【…】处理中心` | Lahkus sellest keskusest. |
| `已到达【…】投递局` | Jõudis sinu tarnekontorisse. |
| `【…】安排投递`, `邮件正在派送中` | Kulleriga teel. |
| `已试投/投递失败` | Sinu post proovis seda kohale toimetada, kuid see ebaõnnestus. |
| `【…】已妥投`, `已签收` | Kohale toimetatud. |
| `已退回` | Saatjale tagastatud. |

Viimased skännid tulevad sinu riigi postilt ja China Post vahendab neid, vahel alles pärast kohaletoimetamist. Sinu oma posti jälgimisel sama numbriga on viimane etapp esimesest käest.

## Kes toimetab China Posti pakid kohale sinu riigis

China Post lennutab paki välja; sinu riigis võtab riiklik post selle üle, läbi tolli sinu ukseni:

- **Ameerika Ühendriigid**: [USPS](carrier:usps).
- **Ühendkuningriik**: [Royal Mail](carrier:royal-mail). Viib paki läbi Ühendkuningriigi tolli ja annab teada, kui tuleb tasuda käibemaks või tollimaks. EMS-numbrid (algavad E-ga) lähevad selle asemel [Parcelforce'ile](carrier:parcelforce), Ühendkuningriigi EMS-operaatorile.
- **Iirimaa**: [An Post](carrier:an-post). Alates 1. novembrist 2026 lisab EL käitlustasu 2 € tooteliigi kohta; kui pood ei võtnud seda kassas, küsib An Post seda enne kohaletoimetamist koos tollimaksu ja võimaliku käibemaksuga.
- **Kanada**: [Canada Post](carrier:canada-post). Otsi numbrit tema Track-tööriistas; kui midagi ei ilmu, palub Canada Post lasta saatjal oma riigi posti kaudu uurimine algatada.
- **Austraalia**: [Australia Post](carrier:australia-post). Ütleb, et välismaalt saabuvate saadetiste jälgimine sõltub lähetusriigis kasutatud teenusest ning toll võib võtta kuni 15 päeva.

Tarnekatsed, teatekaardid ja paki hoiuaeg postkontoris järgivad sinu posti reegleid; vaata selle lehte ja [nurjunud tarne](guide:missed-delivery). [Välja võtmata jäetud pakk](guide:uncollected-parcel) läheb saatjale tagasi. Välismaalt saabuvate pakkide tollimaksud, maksud ja käitlustasud on juhendis [tollikontrollis kinni olevad pakid](guide:customs).

## China Posti jälgimine ei uuene, pakk kadunud või tagastatud

**Skänne pole veel.** China Post ei näita midagi enne, kui on paki skänninud; enne seda on pood teinud vaid sildi. Küsi poelt, millal ta paki üle andis. Peek näitab vahepeal „Waiting for China Post“. Kui China Post ei näita numbri kohta midagi ka kahe päeva pärast ja miski muu pole selle kohta vastanud, näitab Peek „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Vaikus pärast Hiinast lahkumist.** Lennu ja sinu posti esimese skänni vahele võib jääda uudisteta päevi. Kontrolli oma posti jälgimist sama numbriga. U-ga algav number ei pruugi sinu riigis kunagi skänne saada. Rohkem juhendites [miks jälgimine lakkab uuenemast](guide:tracking-not-updating) ja [Hiinast saadetud paki jälgimine](guide:tracking-from-china).

**Kohale toimetatud, kuid seda pole seal.** Kohale toimetas sinu post, nii et alusta tema jälgimisest ja kättetoimetamistõendist, seejärel poest. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud või kahjustatud.** China Post ütleb, et „for formal inquiry of all international items, the sender shall go to local post office“. Ka USPS, Canada Post ja Australia Post suunavad saajad saatja poole, kes küsib lähetusriigi postilt. Anna siis poele või turuplatsile teada ja küsi tagasimakset või uut pakki; vaata [kadunud pakid](guide:lost-parcel).

**Tagastatud.** `已退回` tähendab, et pakk liigub tagasi saatja juurde. Küsi poelt, mida ta ette võtab; vaata [saatjale tagastatud](guide:returned-to-sender).

## China Posti kontaktnumber ja klienditeenindus

China Posti ingliskeelsel lehel 10. novembril 2026 loetu järgi on loetletud järgmised liinid:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post ei ütle, mis keeli seal räägitakse. Ametlik järelepärimine peab tulema saatjalt, nii et pood on kiirem. Tarne, kordustarne või tolli asjus võta ühendust oma postiga.

## China Posti paki jälgimine Peekiga

[Peek](/) tunneb kaks tähte, üheksa numbrit ja `CN`-i kohe ära China Postina, kui kontrollnumber on õige, välja arvatud juhul, kui see algab YY-ga: need on YYposti numbrid. Vale kontrollnumbriga ei pea Peek seda China Postiks, ja kui valid China Posti, ütleb ta, et China Post „doesn’t issue numbers like this one“: kontrolli numbrit poe e-kirjast. Ka 11-kohaline ZS-, ZC- või ZA-number tuntakse kohe ära China Postina. Kleebi mis tahes muu number siiski: Peek jälgib enam kui 4500 vedajat. Kui ta valib vale vedaja, vali China Post nupuga „Change“.

Peek loeb China Posti enda jälgimist. Kui China Post küsib telefoninumbri numbreid, proovib Peek selle asemel avalikku eelvaadet lehel ems.com.cn; Peek ei küsi neid sinult kunagi. Kui ka eelvaade keeldub ja ühelgi jälgimisteenusel pakki pole, ütleb Peek, et vaja on lisateavet: otsi numbrit China Posti lehel nelja numbriga. China Post annab külastajatele ainult kolm uusimat skänni, nii et Peek lisab vastuvõtmiskuupäeva, kui China Post selle annab, ja võtab täielikuma ajaloo jälgimisteenustest, kui mõnel see olemas on.

Ta näitab staatust, ajalugu iga skänni kontoriga (hiina keeles kirjutatud kontor nimetatuna linna järgi või nii, nagu kirjutatud, kui Peek ei oska seda paigutada) ja sihtriiki. Skännid ilmuvad inglise keeles, kui Peek tunneb China Posti sõnastust, muul juhul hiina keeles. China Post märgib oma skännide ajad Hiina aja järgi, isegi saabumise sinu riiki; hilisemad skännid, mille ta kopeerib sinu riiklikult postilt, säilitavad tavaliselt selle posti kohaliku aja. Peek näitab iga skänni sinu seadme ajavööndis; lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja ajavööndi nimega. China Post ei anna eeldatavat tarnekuupäeva, kaalu ega väljastuspunkti ning Peek jätab välja teenuse nime, kontaktid, saatja ja saaja andmed, kullerite nimed ja telefoninumbrid ning kaardikoordinaadid.

`CN`-lõpuga numbri puhul, niipea kui China Post nimetab sinu riigi, küsib Peek sama numbriga ka sinu riiklikult postilt (USPS, Royal Mail, An Post, Canada Post või Australia Post; Parcelforce Ühendkuningriiki minevate EMS-numbrite puhul) ja lülitub sellele üle, kui see näitab värskeid skänne, säilitades China Posti ajaloo. Kui China Post ei nimeta ühtegi riiki, lähtub Peek sinu omast: iPhone'i ja Androidi rakendustes telefonis seatud piirkonnast; lehel peektracker.com riigist, kust sa paki lisasid.

Peek kontrollib China Posti iga tund, ka siis, kui pakk on kulleriga teel, ja käsitsi värskendamine ootab sama kaua (ainult jälgimisteenuste kaudu kord tunnis ja pärast vaikset päeva iga 3 tunni järel); pärast seitset uudisteta päeva staatuses „Label created“ kontrollib Peek iga 6 tunni järel. Kui sinu post võtab tarne üle, järgib Peek pakki kohale toimetava vedaja tempot. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Peek võib sind teavitada režiimides „Every scan“, „Important steps“ või „Delivery only“. Ta ei saa sinu eest China Posti, sinu posti ega poega ühendust võtta.

## Küsimused China Posti jälgimise kohta

### Kus on minu China Posti pakk?

Vaata viimast skänni: sulgudes olev Hiina sorteerimiskeskus (`【…】`) tähendab, et see on endiselt Hiinas; niipea kui ilmub `到达寄达地处理中心`, on see jõudnud sinu riiki ja saad jälgida sama `CN`-numbrit oma riikliku posti lehel.

### Miks minu China Posti jälgimine ei uuene?

Jälgimine peatub tavaliselt rahvusvahelise lennu või imporditolli ajal China Posti ekspordiskänni ja sinu riikliku posti esimese skänni vahel. Pane tähele, et `U`-ga algavad numbrid (`UA…CN`) on ilma kliendijälgimiseta UPU pisipakid ja välismaal ei pruugi neile skänne tulla.

### Kui kaua võtab China Posti tarne aega?

Tarneajad sõltuvad valitud teenusest (EMS kiirpost vs tavaline kirjapost või pakk) ja sihtriigist, nii et jälgi poe või turuplatsi tellimusel näidatud hinnangut.

### Mida tähendab 已妥投 China Posti jälgimises?

See tähendab kohale toimetatud (näiteks `【英国】已妥投` = kohale toimetatud Ühendkuningriigis). Kuna lõpptarne tegi sinu kohalik riiklik post, kontrolli kõigepealt tema jälgimist ja kättetoimetamistõendit, kui midagi pole saabunud: vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

### Kes toimetab China Posti pakid kohale USA-s, Ühendkuningriigis, Iirimaal, Kanadas või Austraalias?

Sinu riiklik post täpselt sama `CN`-numbriga: USPS USA-s, Royal Mail Ühendkuningriigis (Parcelforce `E…CN` EMS-saadetiste puhul), An Post Iirimaal, Canada Post Kanadas ja Australia Post Austraalias.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – riigile kuuluv rahvuslik post
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – EMS-i kaubamärk
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – jälgimislehed, ametlikud järelepärimised saatjalt
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – Logistics and EMS-i ja Postal Businessi numbrid
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – numbriformaat, teenusetähed, jälgimiseta U-seeria, üks number saadetise kohta
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail viib kauba läbi Ühendkuningriigi tolli ja ütleb, kas tuleb tasuda käibemaks või tollimaks
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € tooteliigi kohta alates 1. novembrist 2026, makstakse kassas või postiteenusele enne kohaletoimetamist
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – Kanadasse saabuvad pakid, saatja uurib, tähtajad
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – jälgimine sõltub lähetusriigi teenusest
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – kuni 15 päeva
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – välismaalt saabuvad saadetised: järelepärimine saatja posti kaudu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – China Posti skännide sõnastused, telefoninumbri kontroll, avalik eelvaade brauseris ja mida Peek näitab
:::
