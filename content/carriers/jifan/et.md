---
title: Jifan jälgimine: JFGJ numbrid, skannid ja Pekingi aeg
description: Jälgi Jifan (吉凡国际物流) pakki Hiinast USA-sse: JFGJ…CN vorming, olekute tähendused, UPS-i lõpptarne, Pekingi ajavöönd ja millal müüjalt küsida.
slug: jifan-paki-jalgimine
published: 2026-12-05
updated: 2026-12-05
---

Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, või 吉凡国际物流) — on 2017. aastal Shenzhenis asutatud logistikaettevõte, mis saadab pakke Hiinast Ameerika Ühendriikidesse õhu- ja meretranspordiga; ettevõtte sõnul toimetab selle kuni 68 kg kaaluvad pakid USA-s kohale UPS. Selle jälgimisnumbrid järgivad vormingut `JFGJ` + üheksa numbrit + `CN`. Kleebi enda oma ülalolevasse kasti või otsi seda suurtähtedega [Jifani jälgijast](https://www.szjf56.cn/index/tracknumber/track).

## Jifani jälgimisnumber: milline see välja näeb

Jifani veebisait oma numbreid ei kirjelda, kuid neil on üks kindel kuju. JFGJ on ettevõtte initsiaalid: 吉凡国际, Jifan Guoji, „Jifan International“. Iga allolev näide on väljamõeldud:

| Number | Mis see on |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, üheksa numbrit ja CN: Jifani number. |
| `JFGJ48291057CN` | Ainult kaheksa numbrit: ei ole Jifani kuju ja Peek ei nimeta Jifani. Kontrolli, kas üks number on puudu. |
| `RR482910576CN` | Kaks tähte, üheksa numbrit ja CN: [China Posti](carrier:china-post) number, mitte Jifani oma, hoolimata samast CN-lõpust. |

Lehel peektracker.com saab ühe numbri võrra lühem JFGJ…CN-number märkuse: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." Peekis ei ole väiketähed, tühikud ega sidekriipsud olulised. Jifani jälgijas sisesta number suurtähtedega ja ilma tühikuteta.

**Kust seda leida.** Müüja saatmismeilist või oma tellimuse lehelt. Kui sa seda ei leia, vaata, [kuidas oma jälgimisnumber leida](guide:find-tracking-number).

**Jifani saidil.** Jälgijal, 快件跟踪 (paki jälgimine), on nupp 跟踪(Track). See võtab korraga kuni 20 numbrit ja leiab ainult viimase kahe kuu pakid.

## Jifani jälgimisolekute selgitus

Jifani jälgija on hiina keeles, kuid jälgimisread (轨迹) on inglise keeles, uusimad eespool, igaüks oma ajaga (时间). Nende kohal näitab kokkuvõterida sihtkohta (目的地), olekut (状态) ja uusimat rida. Kaks olekut, mida seal näha võid:

| Jälgija ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `运输途中` | Hiina keeles „teel“. Loe allolevaid ridu, et näha, kus pakk tegelikult on. |
| `查询不到` | Hiina keeles „ei leitud“. Jälgijas pole selle numbriga pakki ja ridu ei kuvata. |

Seejärel tulevad Jifani enda sammud Hiinas, alates tellimuse andmetest kuni väljalennuni. Ükski neist ei anna asukohta. Järjekorras, milles pakk neid tavaliselt läbib:

| Jifan ütleb | Mida see sinu jaoks tähendab | Peek kuvab |
| --- | --- | --- |
| `Order information received` | Müüja saatis Jifanile paki andmed. Jifani käes pakki veel ei ole. | "Label created" |
| `Arrive at the cross border receiving point` | Pakk on nüüd Jifani käes Hiina vastuvõtupunktis, kuhu võetakse vastu välismaale suunduvad pakid. | "Received by carrier" |
| `Goods leave the operation center` | Pakk lahkus Jifani operatsioonikeskusest Hiinas. | "In transit" |
| `Arrival at domestic internationality airport` | Hiina lennujaamas enne lendu. `internationality` on jälgija enda kirjapilt. | "In transit" |

Pärast lendu tulevad read Jifani esindajalt Ameerika Ühendriikides ja kohaletoimetavalt ettevõttelt: maandumine, imporditoll ja seejärel sorteerimiskeskused. USA-s algavad mõned neist ridadest linna, osariigi ja ZIP-koodiga. Jifani jälgija töötab samal süsteemil nagu [CTTYEX](carrier:cttyex)-i oma ja kirjutab read samal viisil, nii et CTTYEX-i lehel on kirjas sõnastused, mida võid kohata.

Peek loeb imporditollivormistuse rea olekuks "At customs". Kohaletoimetava ettevõtte esimene rida sinu piirkonnas jääb olekusse "In transit", mitte uueks alguseks: pakk on olnud Jifani käes juba Hiinast saati. Rida, mis ütleb, et pakk on kohale toimetatud, kuvatakse kui "Delivered".

**Iga kellaaeg on Pekingi aeg.** Jifani jälgija trükib ajad ilma ajavööndita. Igaüks neist on Pekingi aeg (UTC+8), isegi Ameerika Ühendriikidest pärinevate ridade puhul. Kuupäev vahetub Pekingis kell 16:00 UTC. Seega näitab New Yorgis talvel pärast kella 11:00 (suvel pärast keskpäeva) või Los Angeleses talvel pärast kella 08:00 (suvel 09:00) tehtud skann järgmise päeva kuupäeva.

## Kes toimetab Jifani pakke kohale

Jifani veebisait loetleb neli liini, kõik Ameerika Ühendriikidesse:

- **US economy small parcel** (美国经济小包-轻小件) kergetele, lamedatele esemetele: alla 360 g ja alla 1,8 cm paksused, otsestel kaubalendudel, toimetab kohale UPS kõikjal USA-s, sealhulgas ülemeresaartel ja sõjaväeaadressidel. Jifan ütleb, et seda saab jälgida kogu tee. Umbes 10 kuni 12 kalendripäeva.
- **US air small parcel** (美国空运小包标快): 0 kuni 4,5 kg, otsestel kaubalendudel, toimetab kohale UPS („UPS MI“, kirjutab Jifan) kõikjal USA-s, sealhulgas ülemeresaartel ja sõjaväeaadressidel. Umbes 8 kuni 10 kalendripäeva, ütleb ettevõte.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): väikesed pakid kuni 4,5 kg toimetatakse kohale samamoodi nagu lennuliinil. Suured, 4,5 kuni 68 kg, liiguvad teenusega UPS Ground ainult USA mandriosas. Umbes 20 kuni 25 kalendripäeva.
- **Oversize by sea** (美国海运超大件专线): 100 kuni 2 000 kg ühiku kohta, Matsoni ja COSCO laevadel, seejärel veoautoga ukseni, ainult USA mandriosas. Umbes 25 kuni 40 kalendripäeva.

Oma economy-pakkide ning kuni 4,5 kg õhu- ja mere-väikepakkide kohta ütleb Jifan, et üks saateleht katab kogu teekonna (一单到底). Selle jälgija ei nimeta kohaletoimetavat ettevõtet ega anna teist numbrit. Kui müüja andis sulle ka UPS-i numbri, saad seda jälgida vedajaga [UPS](carrier:ups).

Jifan ei avalda saajatele reegleid tarnekatsete, teatiste ega väljastuspunktide kohta: need kuuluvad kohaletoimetavale ettevõttele. Vaata [ebaõnnestunud tarned](guide:missed-delivery).

**Toll.** Jifani sait ei ütle saajatele midagi tollimaksude ega maksude kohta. Mida võid võlgneda, sõltub sinu riigist: vaata [tollis kinni peetud pakid](guide:customs).

## Jifani pakk ei uuene, kadunud või tagastatud

Jifani kliendid on ettevõtted, kes sellega pakke saadavad, mitte sina. Hilinenud, kadunud, kahjustatud või tagastatud paki korral võta esmalt ühendust müüja või turuplatsiga.

**`查询不到` (ei leitud).** Kontrolli numbrit kirjavigade suhtes, sisesta see suurtähtedega ja küsi müüjalt, kui otsing ikka ei õnnestu. Pakk näitab "Waiting for Jifan" ja Peek jätkab kontrollimist. Kui Jifan ei tunne numbrit ka kaks päeva hiljem ja keegi teine pole selle kohta vastanud, kuvab Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Ainult `Order information received`.** Jifanil on tellimuse andmed, mitte pakk. Kui mitu päeva ei tule midagi uut, küsi müüjalt, kas pakk anti üle.

**Vaikus pärast lennujaama.** Pärast olekut `Arrival at domestic internationality airport` ei pruugi midagi uut tulla enne, kui pakk maandub või jõuab USA tolli. Merepakid võtavad nädalaid, nii et pikad pausid on nende puhul tavalised. Kui teel oleval pakil pole neli päeva uut rida, märgistab Peek selle uusima rea päevaga ("No tracking update since Mon 12 Oct") ja märgib, et pakid jäävad sageli vaikseks pikkadel lendudel, tollis või nädalavahetusel; kolme nädala järel ilma uudisteta soovitab see küsida müüjalt. Vaata [miks jälgimine lakkab uuenemast](guide:tracking-not-updating) ja [Hiinast tulevate pakkide jälgimine](guide:tracking-from-china).

**Tollis.** Jifani jälgija ei näita ühtegi makstavat tollimaksu ega tasu. Seega ei saa see kinnitada SMS-i ega e-kirja, mis palub sul Jifani paki eest maksta. Loe juhendit [libasõnumid pakkide kohta](guide:delivery-scam-texts), enne kui midagi maksad.

**Kadunud, kahjustatud või tagastatud.** Jifani saidil pole saajatele midagi nõuete ega tagastuste kohta. Oma klientidele, saatjatele, teatab see, et maksab hilinemiste eest ning kadunud paki puhul tagastab saatekulu ja maksab sama summa lisaks. See käib Jifani ja müüja vahel: küsi müüjalt raha tagasi või uut pakki. Vaata [kadunud pakid](guide:lost-parcel), [kahjustatud pakid](guide:damaged-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

**Kohale toimetatud, aga pakki pole.** Vaata oma kodu ümber ja küsi naabritelt, seejärel anna müüjale teada: vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

## Jifani kontakt

Jifani [avalehel](https://www.szjf56.cn/), jaotises 联系我们 (võta meiega ühendust):

- **Infotelefon**: 400-186-0001, päringuteks (咨询电话), Hiina teenusnumber. Jifan ei anna lahtiolekuaegu ega ütle, kas vastatakse välismaalt või inglise keeles.
- **E-post**: 925930140@qq.com, QQ Maili aadress. Jifan ei ütle, kes seda loeb või mis keeles.
- **Kontor**: Nanwan, Longgang District, Shenzhen.

Leht on ainult hiina keeles, ilma kontaktivormi, vestluse või saajate toeta. Oma tellimuse asjus võta esmalt ühendust müüjaga.

## Jälgi Jifani pakki Peekiga

[Peek](/) tunneb Jifani kohe ära JFGJ…CN-numbri järgi ("Detected carrier"): ükski teine Peeki jälgitav vedaja seda kuju ei kasuta. Töötab ka link Jifani jälgijale, kus JFGJ-number on `nos=` järel; kui lingis on mitu numbrit, võtab Peek esimese.

Kleebi siiski ükskõik milline muu müüja antud number: Peek jälgib enam kui 5 500 vedajat. Kui numbri kuju ühtki ei nimeta, küsib Peek jälgimisteenustelt kohe lisamisel või vahetult pärast seda. Kui nemad vedajat ei nimeta, puuduta "Change" ja vali müüja nimetatud vedaja või kasuta juba lisatud pakil valikut "Change carrier". Peek loeb Jifani jälgijat ainult JFGJ-numbrite jaoks: kui valid Jifani teisele numbrile, ütleb vedajarida, et Jifan "doesn’t issue numbers like this one".

Peek loeb paki Jifani jälgijast: selle oleku, iga rea jälgija inglise keeles ja sihtriigi. Kui rida USA-s algab linna ja osariigiga, teeb Peek neist skanni asukoha ja jätab ZIP-koodi välja. Iga aeg loetakse Pekingi ajana ja kuvatakse sinu seadme ajavööndis; lehel peektracker.com ning iPhone’i ja Androidi rakendustes lõpeb ajalugu reaga "Times are in your time zone:" ja ajavööndi nimega.

Peeki olek järgib uusimat rida, millest ta aru saab, ja kokkuvõteolekut (`运输途中`) ainult siis, kui ta ei mõista ühtki rida. Rida, mida Peek ei tunne, loetakse selle sõnade järgi.

Jifani jälgija ei näita tarnekuupäeva, kaalu, teenuse nime, kohaletoimetavat ettevõtet ega teist numbrit, seega pole neid ka Peekil. See jätkab JFGJ-numbri jälgimist Jifani jälgijas lõpuni.

Kuni Jifani jälgija vastab, kontrollib Peek kuni iga 10 minuti järel, kui pakk on ekraanil, või sisselülitatud teavitustega, kui tarnet oodatakse täna. Ekraanilt väljas väljalülitatud teavitustega tehakse kontrolle tavaliselt kord tunnis. Kui vastab ainult jälgimisteenus, kontrollib Peek kord tunnis, iga 3 tunni järel, kui uusim skann on päeva vanune, ja kuni iga 15 minuti järel päeval, mil pakk läheb kulleri kätte — ainult seni, kuni hoiad selle lahti või teavitused on sisse lülitatud. Vedaja enda juures tehtavate kontrollide puhul kontrollib Peek pärast kaht uudisteta päeva (12 tundi, kui pakk näitab endiselt "Label created" või "Received by carrier") kord tunnis; nii vedaja kui ka jälgimisteenuse kaudu kontrollib ta iga 6 tunni järel pärast seitset uudisteta päeva olekus "Label created". Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta saab sind teavitada valikutega "Every scan", "Important steps" või "Delivery only". Ta ei saa sinu eest Jifani ega müüjaga ühendust võtta.

## Küsimused Jifani jälgimise kohta

### Mis on Jifan International Logistics (吉凡国际物流)?

Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司), 2017. aastal asutatud Shenzheni ettevõte omade sõnade järgi. See saadab ettevõtete jaoks pakke Hiinast Ameerika Ühendriikide ostjatele õhu- ja meretranspordiga. Selle numbrid algavad tähtedega `JFGJ` ja lõpevad tähtedega `CN`.

### Kuidas jälgida JFGJ…CN-numbrit?

Kleebi see ülalolevasse kasti või sisesta suurtähtedega ilma tühikuteta Jifani jälgijasse, [快件跟踪 lehel szjf56.cn](https://www.szjf56.cn/index/tracknumber/track) (mis võtab korraga kuni 20 numbrit ja leiab ainult viimase kahe kuu pakid).

### Kes toimetab Jifani pakke USA-s kohale ja kui kaua see aega võtab?

Jifani sait ütleb, et UPS toimetab kohale tema USA lennu-, economy- ja Matsoni mere-väikepakid (UPS Ground 4,5 kuni 68 kg merepakkidele; veoauto ukseni 100 kuni 2 000 kg ülegabariidilisele veosele). Esitatud ajad on umbes 8 kuni 10 kalendripäeva USA lennutranspordile, 10 kuni 12 economy-väikepakkidele, 20 kuni 25 Matsoni merepakkidele ja 25 kuni 40 ülegabariidilisele veosele — lähtu oma tellimuse puhul müüja hinnangust.

### Miks paistavad Jifani jälgimisajad ühe päeva võrra ees olevat?

Need ei ole valed: Jifani jälgija trükib iga skanni Pekingi ajas (UTC+8), isegi Ameerika Ühendriikide sees tehtud skannide puhul. Peking on talvel New Yorgist 13 tundi ja Los Angelesest 16 tundi ees, nii et skann pärast 11:00 New Yorgis või 08:00 Los Angeleses näitab järgmise päeva kuupäeva. Peek kuvab iga aja sinu seadme ajavööndis.

### Mida tähendab 查询不到 Jifani jälgijas?

Hiina keeles tähendab see „ei leitud“: ükski pakk Jifani jälgijas ei vasta sinu sisestatule. Kontrolli kirjavigu, sisesta number suurtähtedega ja küsi müüjalt, kui otsing ikka ei õnnestu. Üle kahe kuu vanuseid pakke jälgijas enam ei ole.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (avaleht)](https://www.szjf56.cn/) – ettevõtte nimi, asutatud 2017, ainult USA liinid, kaalud ja mõõdud, UPS-i ja UPS Groundi tarne, Matson ja COSCO, teeninduspiirkonnad, kalendripäevad, üks saateleht, hüvituslubadus oma klientidele, infotelefon, e-post, kontori linnaosa
- [Jifan: 快件跟踪 (jälgimine)](https://www.szjf56.cn/index/tracknumber/track) – hiinakeelne jälgija platvormil 吉凡物流, Track-nupp, tulemuste veerud, viimase kahe kuu pakid, 20 numbrit korraga
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – JFGJ numbrikuju ja initsiaalid, jälgimislink, CTTYEX-i süsteem, kokkuvõteolekud ja ingliskeelsed read, Jifani sammud Hiinas, selle esindaja ja kohaletoimetav ettevõte välismaal, Pekingi aeg, linnad, osariigid ja ZIP-koodid, mida Peek näitab ja välja jätab
:::
