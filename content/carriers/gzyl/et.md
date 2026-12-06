---
title: GZYL paki jälgimine: YL…YQ numbrid, staatused ja kontakt
description: Jälgi GZYL (广州云链, Guangzhou Yunlian) pakki: YL…YQ numbrid, staatuste tähendus, miks Delivered võib olla ette ajastatud, Swiss Post ja kontakt.
slug: gzyl-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

GZYL (广州云链, Guangzhou Yunlian, `广州云链货运代理有限公司`) on Guangzhou kaubaekspediitor, mille saatelehed on kujul `YL`, kümme numbrit ja `YQ`. Kleebi oma `YL…YQ` number ülalolevasse lahtrisse, et jälgida seda inglise keeles ja jätta kõrvale ette ajastatud ennustused: GZYL-i jälgimissüsteem (millele viitab `yunlianhouyun.com`) võib kirjutada paki ajajoone ette ära, nii et rida `Delivered` ei pruugi seal olla päris kättetoimetamisskaneering.

## GZYL-i jälgimisnumber: kuidas see välja näeb

GZYL-i saatelehed koosnevad algusest `YL`, kümnest numbrist ja lõpust `YQ` — kokku 14 märki. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `YL0000000000YQ` | `YL`, kümme numbrit ja `YQ`: GZYL-i saatelehtede kuju. Peek kontrollib seda GZYL-i jälgimissüsteemis. |
| `YL7380000000YQ` | `YL738`, seitse numbrit ja `YQ`: selle kuju järgi tunneb Peek GZYL-i kohe ära. |
| `YL000000000YQ` | Ainult üheksa numbrit: ei vasta GZYL-i kujule. Kontrolli, kas üks number on puudu. |
| `GZXH0000000000YQ` | `GZXH`, kümme numbrit ja `YQ`: Xinghe Freight (星和货运), teine ekspediitor. Selle jälgimine töötab GZYL-i jälgimissüsteemis GZYL-i sõnastusega. |
| `JXCAA0000000000YQ` | Lõpeb samuti tähtedega `YQ`, nagu paljude Hiina ekspediitorite numbrid, kuid algab tähtedega `JXC`: [Juxi Expressi](carrier:juxi-express) number. |

Tühikud ja väiketähed ei loe, kui kleebid numbri Peeki.

**Kust seda leida.** Müüja vormistab paki GZYL-is ja saadab sulle numbri. Kui sa ei leia seda, vaata [kuidas leida jälgimisnumber](guide:find-tracking-number) (inglise keeles).

## GZYL-i jälgimisstaatuste selgitus

GZYL kirjutab oma sammud inglise keeles, kaasa arvatud kirjavead. Järjekorras, nagu pakk need saab:

| GZYL ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Order information received` | Müüja saatis GZYL-ile tellimuse andmed. GZYL-il pole pakki veel käes. | „Label created“ |
| `Arrive at the cross border receiving point` | GZYL-il on pakk käes: esimene skaneering nende käes. | „Received by carrier“ |
| `Goods leave the operation center` | Pakk lahkus GZYL-i operatsioonikeskusest. | „In transit“ |
| `Arrive at the international airport` | Lennujaamas, ootab lendu. | „In transit“ |
| `Departing from the airport` | Lend on väljunud. | „In transit“ |
| `Item arrives at destination airport` | Maandunud sinu riigis. | „In transit“ |
| `local carrier Agent Import customs clearance` | Agent sinu riigis tegeleb paki imporditollivormistusega. | „At customs“ |
| `The import customs keep it for inspection` | Sinu riigi toll kontrollib pakki. | „At customs“ |
| `Customs clearance completed` | Tollist läbi ja jälle teel. | „In transit“ |
| `Internationaliy Package received at processing center` | Töötluskeskus sinu riigis võttis tollist vabastatud paki vastu. See ei ole uus pealekorje. | „In transit“ |
| `Leave the email processing center` | Pakk lahkus sellest töötluskeskusest. | „In transit“ |
| `Arrival sorting, distribution center` | Jaotuskeskuses sinu riigis, linna nimi sõnade järel. | „In transit“ |
| `Leaving the sorting center` | Lahkub sorteerimiskeskusest, koos linna nimega. | „In transit“ |
| `Package is on the way` | Liigub sinu riigis edasi, koos linnaga. See ei tähenda, et pakk oleks kulleriga väljas. | „In transit“ |
| `Delivered` | Kohaletoimetamine, koos linnaga. See võib olla ajakava, mitte päris skaneering: vaata allpool. | „Delivered“, märkusega, välja arvatud juhul, kui Peek selle kinni peab (allpool) |

**Läbi Ameerika Ühendriikide.** Pakk võib näidata ka rida `Los Angeles Processing Center has received it`, mille järel on sulgudes linn: töötluskeskus Ameerika Ühendriikides võttis selle vastu teel sihtkohta. Peek näitab „In transit“.

**Rida hiina keeles.** Tellimusele, millel pole veel skaneeringuid, kirjutab platvorm, millel GZYL-i jälgimine töötab, omal algatusel `货物电子信息已经收到`: „kauba elektrooniline teave on kätte saadud“. Müüja lõi tellimuse, kuid keegi pole pakki skaneerinud. Peek näitab seda rida hiina keeles etapi „Label created“ all.

**Läbi China Posti.** Pakk võib näidata ka `广州处理中心已收寄`, mille järel on sulgudes linn: China Posti vastuvõtt Guangzhou töötluskeskuses, mille GZYL edastab hiina keeles. Xinghe Freighti numbritel on `香港处理中心已收寄` sama vastuvõtt Hongkongi töötluskeskuses. Peek näitab kumbagi rida hiina keeles etapi „Received by carrier“ all.

**Kellaajad.** Iga kellaaeg GZYL-i jälgimissüsteemis on Pekingi aja järgi, kaasa arvatud sammud sinu riigis, ilma ajavööndit näitamata. Talvel on sealne 20:00 keskpäev Londonis ja kell 7 hommikul New Yorgis.

**Ette kirjutatud sammud.** GZYL saab kirjutada kogu paki ajajoone ette ära — alates pealekorjest kuni viimase sammuni sinu riigis — ammu enne sammude juures näidatud kellaaegu, ja jälgimissüsteem näitab iga sammu siis, kui selle aeg kätte jõuab. Niimoodi kirjutatud samm on plaan, mitte sinu paki skaneering. Samal jälgimisplatvormil töötav [Meiteshun](carrier:mtscn) teeb seda samuti. GZYL-i plaan lõpeb seejärel reaga `Delivered`, mille platvorm lisab õhtuse paketina selle näidatud päeval: kuupäevaga üks päev pärast plaani viimast sammu, Pekingi tööajal, olenemata sinu riigist. Jälgimisteenused, mis kopeerivad GZYL-i kirjet, võivad näidata samu samme, seega ei tõenda `Delivered` GZYL-i jälgijas ega jälgimisteenuses, et sinu pakk saabus.

## Kes toimetab kohale GZYL-i pakid

Peek ei tea, kes toimetab GZYL-i pakke kohale USA-s, Ühendkuningriigis, Iirimaal, Kanadas või Austraalias: GZYL-i sammud sinu riigis ei nimeta ühtegi ettevõtet. Ainus kohaletoimetav ettevõte, kellele Peek saab GZYL-i paki üle anda, on [Swiss Post](carrier:swiss-post) Šveitsis ja Liechtensteinis.

Peek ei leidnud GZYL-ilt tarneaegu ega reegleid kättetoimetamiskatsete, väljastuspunktide või hoiutähtaja kohta: need sõltuvad kohaletoimetavast ettevõttest. Vaata GZYL-i jälgimislehel veergu `渠道转单号` (ülekandenumber) ja veergu `跟踪号码` (jälgimisnumber), kui seal on midagi muud peale sinu `YL…YQ` numbri: kumbki võib olla kohaletoimetava ettevõtte number, mille saad Peeki eraldi pakina lisada. Kui kumbagi pole, küsi müüjalt, milline ettevõte su tellimuse kohale toob, ja selle jälgimisnumbrit.

## GZYL-i pakk ei saabu või jälgimine seisab

**Ainult `Order information received` või `货物电子信息已经收到`.** Müüja lõi tellimuse, kuid GZYL ei ole pakki skaneerinud. Kui mõne päeva pärast midagi ei järgne, küsi müüjalt, kas see tõesti saadeti teele.

**Kinni tollis.** Kui sinult küsitakse impordimakse, vaata [tollis kinni peetud pakid](guide:customs) (inglise keeles). Iirimaal lisandub alates 1. novembrist 2026 tollimaksule ka €2 EL-i käitlustasu iga eraldiseisva kaubaliigi kohta (kaks ühesugust loevad ühena), olenemata paki väärtusest; kui pood ei kogunud mõlemat kassas, võib kohaletoimetav ettevõte neid enne üleandmist küsida. Kui pakk seisab seal päevi, anna müüjale teada.

**GZYL-i jälgija või jälgimisteenus näitab rohkem kui Peek.** Peek hoiab kinni sammud, mis on kirjutatud enne nende juures näidatud aega, GZYL-i plaani lõpetava `Delivered`-rea ning pärast viimast kontrolli kuupäevastatud sammud (allpool), nii et lisasammud võivad olla GZYL-i plaan, mitte skaneeringud. Samm, mille GZYL ette kirjutas, ei loe kunagi skaneeringuna: see ei muuda staatust ega eeldatavat kuupäeva ega saada teavitust. Kui Peek on ette kirjutatud sammud kinni pidanud, avaneb Peeki jälgimisajalugu kuni paki kohaletoimetamise või tagastamiseni ühe reaga: „GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ Selle järel loetleb „Show them“ need sammud hallina, uuemad eespool, igaühe juures GZYL-i antud päev („Predicted for Mon 12 Oct“, kuni päev on ees, ja „Written in advance for Mon 12 Oct“, kui see on möödas). Kui mõni neist on kohaletoimetamine, mille aeg on käes, ja ükski skaneering ei ütle, et pakk on kohale toimetatud või tagastatud, lisab Peek staatuse alla: „GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.“ Lähtu poe antud tarnehinnangust ja küsi müüjalt, kui see on möödas. Rohkem lehtedel [miks jälgimine enam ei uuene](guide:tracking-not-updating) (inglise keeles) ja [paki jälgimine Hiinast](guide:tracking-from-china) (inglise keeles).

**`Delivered`, aga midagi ei tulnud.** See samm võib olla osa GZYL-i plaanist, mitte skaneering. Kui pakki ei toimeta kohale Swiss Post, ütleb Peek etapi „Delivered“ all nii: „GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.“ Anna müüjale teada, et pakk pole saabunud, ning küsi, milline ettevõte selle kohale toob ja mis on selle number. Rohkem lehel [kohale toimetatud, aga kätte saamata](guide:delivered-not-received) (inglise keeles).

**Midagi ei leitud.** Numbri puhul, mida ta ei tunne, näitab GZYL-i jälgimissüsteem üht tulemust sinu numbriga veerus `参考号` (viide) ja kõiki teisi välju tühjana. Peek loeb selle vastuse mitteleituks: ta näitab „Waiting for GZYL“ ja kaks päeva hiljem „Check the tracking number“. Võrdle numbrit müüja sõnumiga.

**Kadunud või tagastatud.** Müüja vormistas paki GZYL-is, seega küsi raha tagastamist või uut pakki müüjalt või platvormilt. Vaata [kadunud pakid](guide:lost-parcel) (inglise keeles) ja [saatjale tagastatud](guide:returned-to-sender) (inglise keeles).

## GZYL-i kontaktnumber ja klienditeenindus

Nagu loeti 10. novembril 2026, loetleb GZYL-i veebilehe hiinakeelne kontaktileht (`联系我们`) ööpäevaringse infotelefoni (`全国24小时服务热线`), WeChati konto ja müügijärgse QQ konto (`售后QQ`), kuid mitte midagi saajatele: need kanalid teenindavad GZYL-i kliente ehk müüjaid. Müüja vormistas paki ja temalt tuleb oma tellimuse kohta küsida — ning platvormilt, kui müüja ei vasta.

## Jälgi GZYL-i pakki Peekiga

[Peek](/) määrab kohe GZYL-i numbrile, mis algab `YL738`, millele järgneb seitse numbrit ja `YQ` („Detected carrier“). Teised numbrid kujul `YL`, kümme numbrit ja `YQ` on ainult nõrk vaste. Kleebi oma number siiski: Peek jälgib üle 5500 vedaja. Lisamise ajal küsib Peek GZYL-i jälgimissüsteemist („Checking tracking services…“) ja näitab „GZYL has this parcel.“, kui jälgija tagastab numbrile tulemuse — isegi tühja tulemuse, mida ta näitab tundmatu numbri puhul. Muidu vajuta „Change“ ja vali GZYL jaotisest „Fits this number“ (ka `广州云链` sisestamine leiab selle üles) või kasuta juba lisatud pakil „Change carrier“. Töötab ka müüja viitenumber, aga alles pärast seda, kui oled ise GZYL-i valinud: vajuta „Change“ (või „Change carrier“) ja otsi GZYL. Seejärel näitab Peek tellimuse enda numbrit sildiga „GZYL tracks this as“. Peek jätab aga sidekriipsud ära, nii et sidekriipsudega viitenumbrit ei leita: küsi müüjalt `YL…YQ` numbrit.

Peek loeb GZYL-i enda jälgijat ja näitab staatust, iga sammu selle kohaga ning sihtriiki, kui GZYL-i kirje selle annab. Kellaaegu loetakse Pekingi aja järgi ja näidatakse sinu seadme ajavööndis; aadressil `peektracker.com` ning iPhone’i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja selle nimega. Peek jätab välja nimed, aadressi, postiindeksid, kaalu, tasud, allkirja ja kättetoimetamistõendi, mida GZYL-i kirje võib sisaldada, ega näita eeldatavat tarnekuupäeva: GZYL ei anna ühtegi.

Peek peab kinni iga sammu, mis on kirjutatud enam kui kaksteist tundi enne näidatud aega, iga sammu, mis on kirjutatud samal sekundil sammuga, mis kirjutati enam kui pool tundi enne oma aega (välja arvatud tellimuse registreerimine), ning iga sammu, mis on kuupäevastatud pärast kontrolli hetke Pekingi aja järgi. Tellimusel, millel on ette kirjutatud samme, peab ta kinni ka `Delivered`-rea, isegi kui see on kirjutatud samal päeval. Kui jälgija andmeliidesel pole numbri kohta samme, loeb Peek selle asemel GZYL-i jälgimislehte; too leht ei näita, millal samm kirjutati, nii et seal peab Peek kinni iga `Delivered`-rea. Ta lähtub sammudest, mille alles jätab, mitte kirje kokkuvõtvast staatusest. Tellimusel, mille kõik sammud kinni peetakse, pole Peekis veel jälgimisajalugu. Peek näitab siis „Waiting for GZYL“ ilma palveta numbrit kontrollida: ta peab ette kirjutatud samme märgiks, et GZYL-il on tellimus olemas — täpselt nagu saadetise puhul, mille GZYL loetleb ilma skaneeringuta — ja jätkab GZYL-i jälgijalt küsimist. Peek paneb kõrvale ka jälgimisteenuste koopiad sammudest, mille ta GZYL-i plaanina kinni peab, sealhulgas `Delivered`, isegi kui ta jätab tellimuse teised sammud alles. Kui aga GZYL-i jälgijaga ei saa ühendust, küsib Peek selle asemel jälgimisteenustelt ja nende koopiad võivad sisaldada GZYL-i ette kirjutatud samme.

Peale üleandmise Swiss Postile jääb Peek GZYL-i juurde: kui müüja annab sulle kohaletoimetava ettevõtte numbri, lisa see eraldi pakina. Kui hoiad paki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel päeval, mil pakk näitab „Out for delivery“ (alates kella 6-st kohaliku aja järgi või, kui vedaja annab ajavahemiku, pool tundi enne selle algust), kuni GZYL-i või Swiss Posti enda jälgija vastab — kuigi ükski GZYL-i samm, mida Peek tunneb, seda staatust ei anna. Muidu kontrollib ta kord tunnis. Jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel tarnepäeval samal tingimusel. Kui Swiss Post on üle võtnud, järgib Peek tema tempot. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta saab teavitada sind iga skaneeringu, ainult oluliste sammude või ainult kohaletoimetamise korral: „Important steps“ katab GZYL-i kaks tollisammu ja `Delivered`, mitte lende ega sorteerimist. Peek ei saa sinu eest GZYL-i ega müüjaga ühendust võtta.

## Küsimused GZYL-i jälgimise kohta

### Mis on GZYL (广州云链)?

GZYL on `广州云链货运代理有限公司` (Guangzhou Yunlian), kaubaekspediitor Guangzhous Hiinas, mille hiinakeelne veebileht on `yunlianhouyun.com`. Selle saatelehed kasutavad 14-kohalist kuju `YL`, kümme numbrit ja `YQ`.

### Kas iga YL…YQ jälgimisnumber kuulub GZYL-ile?

Mitte automaatselt. `YL`, kümme numbrit ja `YQ` on GZYL-i kuju — `YL738…YQ` numbritele määrab Peek GZYL-i kohe ja teiste `YL…YQ` koodide puhul küsib GZYL-i jälgijalt. Üheksa või üksteist numbrit GZYL-ile ei vasta ning `GZXH…YQ` kuulub Xinghe Freightile.

### Miks näitab GZYL „Delivered“, kuigi midagi pole saabunud?

GZYL kirjutab sageli suure osa paki ajajoonest ette ära ja lisab `Delivered` kindla ajakava järgi, mitte kohaliku kättetoimetamisskaneeringu põhjal. Peek peab ennustatud sammud kinni ja märgib, et GZYL näitab hinnanguid, mitte päris skaneeringuid — anna müüjale teada, et midagi ei tulnud, ja küsi, milline ettevõte selle kohale toob.

### Kes toimetab kohale GZYL-i pakid minu riigis?

GZYL-i skaneeringud ei nimeta kunagi kohalikku kohaletoimetavat ettevõtet (ainult Šveitsis ja Liechtensteinis saab Peek paki Swiss Postile üle anda). Vaata GZYL-i lehel veergu `渠道转单号` (ülekandenumber) või küsi müüjalt kohalikku vedajat ja selle jälgimisnumbrit.

### Kuidas ma saan GZYL-iga kadunud või hilinenud paki asjus ühendust võtta?

Võta esmalt ühendust müüja või platvormiga. Kuigi `yunlianhouyun.com` loetleb hiinakeelse ööpäevaringse infotelefoni, WeChati ja müügijärgse QQ äriklientidele (müüjatele), ei avalda GZYL ühtegi tugikanalit saajatele.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – ettevõtte nimi, hiinakeelne leht, pakiotsing (小包查询) GZYL-i jälgijas
- [广州云链货运代理有限公司 (GZYL): 联系我们 (kontakt)](http://yunlianhouyun.com/contact.html) – infotelefon, WeChat ja müügijärgne QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 iga eraldiseisva kaubaliigi kohta Iirimaal alates 1. novembrist 2026, olenemata väärtusest, lisaks €3 tollimaksule, kassas või enne kohaletoimetamist
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ettevõtte ja muud nimed, jälgija paljal aadressil, YL…YQ numbrikujud, YL738 määratakse kohe ja teised on nõrk vaste, Xinghe Freight GZYL-i jälgijas, otsing numbri või sidekriipsudega viite järgi, sammude sõnastus ja etapid, platvormi hiinakeelne rida, linnad sõnastuste järel, Pekingi aeg, ette kirjutatud ajajoon, vastus tundmatu numbri korral, jälgimislehe ülekande- ja jälgimisnumbri veerud, Swiss Post kui ainus üleandmine, mida Peek näitab, kinni peab ja välja jätab
:::
