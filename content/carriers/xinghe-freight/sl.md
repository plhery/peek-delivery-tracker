---
title: Xinghe Freight sledenje: številke GZXH…YQ in statusi
description: Sledite pošiljki Xinghe Freight (星和货运) GZXH…YQ iz Guangzhouja: zakaj uporablja sledilnik GZYL, kaj pomenijo vnaprej načrtovani koraki, dajatve EU in stik.
slug: xinghe-freight-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

Sledite pošiljki Xinghe Freight (星和货运, 广州星和货运代理有限公司, ustanovljeno v Guangzhouju leta 2014), tako da v polje zgoraj prilepite njeno 16-mestno številko `GZXH` + 10 števk + `YQ`. Spletna stran podjetja Xinghe Freight zahteve za sledenje preusmeri na nešifriran HTTP-sledilnik prevoznika GZYL, kjer so lahko koraki — vključno z `Delivered` — načrtovani vnaprej namesto dejansko skenirani; Peek ta sledilnik bere namesto vas, loči napovedane korake od pravih skeniranj in se po potrebi zanese na sledilne storitve.

## Številka za sledenje Xinghe Freight: kako je videti

Številke, ki jih Peek pozna kot številke Xinghe Freight, tvorijo GZXH, deset števk in YQ, skupaj 16 znakov. Z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `GZXH4829105736YQ` | GZXH, deset števk in YQ: oblika Xinghe Freight. Peek takoj prepozna Xinghe Freight. |
| `GZXH4829105736Y` | Enako brez končnega Q, kot se pogosto vtipka: Peek prepozna Xinghe Freight in pošlje poizvedbo z dodanim Q. |
| `GZXH482910573YQ` | Samo devet števk: ne ustreza obliki Xinghe. Peek vseeno prepozna Xinghe Freight, nato pa ob prvi poizvedbi sporoči, da ta prevoznik ne izdaja takšnih številk: preverite, ali manjka števka. |
| `YL4829105736YQ` | YL, deset števk in YQ: oblika tovornih listov [GZYL](carrier:gzyl). Isti sledilnik, drug špediter. |
| `JXCAA4829105736YQ` | Prav tako se konča z YQ, kot številke mnogih kitajskih špediterjev, a se začne z JXC: številka [Juxi Express](carrier:juxi-express). |

Presledki, vezaji in male črke pri lepljenju številke v Peek niso pomembni.

**Kje jo najdete.** Prodajalec odda pošiljko pri Xinghe in vam posreduje številko. Če je ne najdete, glejte [kako najti številko za sledenje](guide:find-tracking-number) (v angleščini).

## Pojasnilo statusov sledenja Xinghe Freight

Sledenje Xinghe deluje na sledilniku GZYL, zato koraki prihajajo v besedilu GZYL: v angleščini, vključno s tipkarskimi napakami. Peek jih bere s seznamom korakov za GZYL. Po vrstnem redu, v katerem jih pošiljka prejema:

| Sledilnik piše | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Order information received` | Prodajalec je poslal podatke o naročilu. Nihče še nima pošiljke. | »Label created« |
| `Arrive at the cross border receiving point` | Špediter ima pošiljko: prvo skeniranje v njegovih rokah. | »Received by carrier« |
| `Goods leave the operation center` | Pošiljka je zapustila operativni center. | »In transit« |
| `Arrive at the international airport` | Na letališču, čaka na let. | »In transit« |
| `Departing from the airport` | Letalo je vzletelo. | »In transit« |
| `Item arrives at destination airport` | Pristala je v vaši državi. | »In transit« |
| `local carrier Agent Import customs clearance` | Zastopnik v vaši državi opravlja uvozno carinjenje pošiljke. | »At customs« |
| `The import customs keep it for inspection` | Carina v vaši državi pregleduje pošiljko. | »At customs« |
| `Customs clearance completed` | Carinjenje je končano in pošiljka nadaljuje pot. | »In transit« |
| `Internationaliy Package received at processing center` | Obdelovalni center v vaši državi je prevzel ocarinjeno pošiljko. Ne gre za nov prevzem. | »In transit« |
| `Leave the email processing center` | Pošiljka je zapustila ta obdelovalni center. | »In transit« |
| `Arrival sorting, distribution center` | V distribucijskem centru v vaši državi, z mestom za besedilom. | »In transit« |
| `Leaving the sorting center` | Zapušča sortirni center, z mestom. | »In transit« |
| `Package is on the way` | Potuje naprej po vaši državi, z mestom. To še ne pomeni, da je pošiljka na dostavi. | »In transit« |
| `Delivered` | Dostava, z mestom. Lahko je načrt, ne skeniranje: glejte spodaj. | »Delivered« z opombo, razen če ga Peek zadrži (spodaj) |

**Prek Hongkonga.** Pošiljka lahko prikaže tudi `香港处理中心已收寄【Hong Kong】`: poštni sprejem v obdelovalnem centru v Hongkongu, ki ga sledilnik posreduje v kitajščini z mestom v oklepaju. Peek vrstico prikaže takšno, kot je napisana, pod »Received by carrier«.

**Vrstica v kitajščini.** Pri naročilu, ki še nima skeniranj, lahko stran sledilnika prikaže `货物电子信息已经收到`, kar pomeni, da so bili prejeti elektronski podatki o blagu. Platforma to vrstico zapiše sama. Prodajalec je ustvaril naročilo, vendar pošiljke še nihče ni skeniral. Peek vrstico prikaže v kitajščini, pod »Label created«.

**Časi.** Peek vsak čas na sledilniku bere kot pekinški čas, vključno s koraki v vaši državi, in ga prikaže v časovnem pasu vaše naprave. Pozimi je korak ob 20.00 po pekinškem času ob 13.00 v Parizu ali Berlinu, ob 12.00 v Londonu in ob 7.00 v New Yorku.

**Koraki, zapisani vnaprej.** Na tej sledilni platformi lahko špediterji celotno časovnico pošiljke zapišejo vnaprej, od prevzema do zadnjega koraka v vaši državi, sledilnik pa prikaže vsak korak, ko napoči njegov čas. Tak korak je načrt, ne skeniranje. Na sledilniku GZYL se načrt nato konča s korakom `Delivered`, ki ga platforma doda v večernem paketu na dan, ki ga prikaže: datiran je na dan po zadnjem koraku načrta, v delovnem času v Pekingu, ne glede na vašo državo. Peek te korake zadrži (glejte spodaj), kopija pri sledilni storitvi pa jih lahko še vedno prikazuje, zato tamkajšnji `Delivered` še ne dokazuje, da je pošiljka prispela.

## Kdo dostavlja pošiljke Xinghe Freight

Peek ne ve, kdo dostavlja pošiljke Xinghe v vaši državi. Koraki na sledilniku tam ne imenujejo nobenega podjetja, prav tako ne spletna stran Xinghe. Edino dostavno podjetje, ki mu Peek lahko preda pošiljko Xinghe, je [Swiss Post](carrier:swiss-post) v Švici in Lihtenštajnu, ko ga zapis Xinghe imenuje.

Lastna spletna stran Xinghe ne pove ničesar o paketih za spletne kupce: ni rokov dostave, števila poskusov dostave ali prevzemnih mest. To so pravila dostavnega podjetja. Vprašajte prodajalca, katero podjetje dostavlja vaše naročilo, in prosite za njegovo številko za sledenje.

**Carinske dajatve v EU.** Od 1. julija 2026 za blago, kupljeno na spletu zunaj EU v pošiljkah do vrednosti 150 €, velja 3 € carine na vrsto izdelka. Od 1. novembra 2026 se poleg tega plača še 2 € pristojbine Unije za obravnavo na vrsto izdelka, ne glede na vrednost. Postavka tukaj pomeni blago v pošiljki z isto tarifno uvrstitvijo in opisom ter poreklom, kadar ga je treba prijaviti, ne glede na število kosov. Kaj in kako plačate v Združenem kraljestvu, na Irskem, v ZDA, Kanadi in Avstraliji, glejte v vodniku [pošiljke na carini](guide:customs) (v angleščini).

## Pošiljka Xinghe Freight ne prispe ali sledenje stoji

**Samo `Order information received` ali `货物电子信息已经收到`.** Prodajalec je ustvaril naročilo, vendar pošiljke še nihče ni skeniral. Če po nekaj dneh ne sledi nič novega, vprašajte prodajalca, ali je bila pošiljka res odposlana.

**»Waiting for Xinghe Freight«.** Peek še nima nobenega koraka za vašo številko: sledilnik GZYL je ne pozna ali pa vsebuje le vnaprej zapisan načrt korakov, ki se lahko konča z `Delivered`, in tudi sledilne storitve, ki jih vpraša Peek, nimajo ničesar. Peek še naprej preverja. Za številko, ki je ne pozna, sledilnik GZYL prikaže en rezultat s številko kot referenco in vsemi drugimi polji praznimi. Peek ta odgovor razume kot »ni najdeno«: prikaže »Waiting for Xinghe Freight«, dva dni pozneje pa »Check the tracking number«. Vnaprej zapisan načrt šteje, kot da Xinghe ima naročilo, zato še naprej prikazuje »Waiting for Xinghe Freight«, brez poziva k preverjanju številke. Primerjajte številko s prodajalčevim sporočilom.

**Zastoj na carini.** Če vas prosijo za plačilo uvoznih dajatev, glejte [pošiljke na carini](guide:customs) (v angleščini). Če pošiljka tam ostane več dni, obvestite prodajalca.

**Sledilnik ali sledilna storitev prikazuje več kot Peek.** Dodatni koraki, vključno z `Delivered`, so lahko vnaprejšnji načrt, ki ga Peek zadrži, ne pa skeniranja. Ravnajte se po predvidenem roku dostave, ki ga je navedla trgovina, in se obrnite na prodajalca, ko rok poteče. Več v [zakaj se sledenje ne posodablja](guide:tracking-not-updating) (v angleščini) in [sledenje pošiljki iz Kitajske](guide:tracking-from-china) (v angleščini).

**`Delivered`, a nič ni prišlo.** Korak je lahko del vnaprej zapisane časovnice. Razen kadar pošiljko dostavlja Swiss Post, Peek pod »Delivered« zapiše: »Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight.« Povejte prodajalcu, da pošiljka ni prispela, ter vprašajte, katero podjetje jo dostavlja in kakšna je njegova številka. Več v [dostavljeno, a ne prejeto](guide:delivered-not-received) (v angleščini).

**Izgubljena ali vrnjena pošiljka.** Prodajalec je naročil prevoz pri Xinghe, zato pri prodajalcu ali spletni tržnici zaprosite za vračilo kupnine ali novo pošiljko. Glejte [izgubljene pošiljke](guide:lost-parcel) (v angleščini) in [vrnjeno pošiljatelju](guide:returned-to-sender) (v angleščini).

## Kontaktna številka in podpora strankam Xinghe Freight

Po podatkih z dne 6. novembra 2026 spletna stran Xinghe xinghe-express.cn, ki je samo v kitajščini, navaja:

- **Dežurna telefonska številka**: 19924483103, za katero piše, da je odprta 24 ur na dan, vsak dan (+86 199 2448 3103 iz tujine).
- **E-pošta**: 3975605292@qq.com, za poslovna povpraševanja in ponudbe.
- **Naslov**: Guangzhou, provinca Guangdong, brez ulice. Za celoten naslov obiskovalce prosi, naj najprej stopijo v stik.

Stran nima ničesar za prejemnike v tujini: njen kontaktni obrazec zgolj odpre e-pošto na ta naslov. Stranka podjetja Xinghe je prodajalec, zato se glede naročila najprej obrnite na prodajalca, če pa ta ne odgovori, na spletno tržnico.

## Sledite pošiljki Xinghe Freight s Peek

[Peek](/) pri številki GZXH…YQ takoj prepozna Xinghe Freight z oznako »Detected carrier«. Če vam je prodajalec dal številko druge oblike, jo vseeno prilepite: Peek sledi več kot 5.500 prevoznikom. Če želite številko ročno uvrstiti pod Xinghe, pritisnite »Change« in poiščite Xinghe Freight (tudi vnos 星和货运 ga najde) ali uporabite »Change carrier« pri že dodani pošiljki.

Peek vpraša sledilnik GZYL, prav tako kot polje za sledenje podjetja Xinghe. Prikaže status, vsak korak z njegovim krajem ter ciljno državo, kadar jo zapis vsebuje. Časi se berejo po pekinškem času in prikazujejo v časovnem pasu vaše naprave. Peek izpusti imena, naslov, poštne številke, težo, podatke o plačilu, podpis in dokazilo o dostavi, ki jih zapis lahko vsebuje, in ne prikaže predvidenega datuma dostave: sledilnik ga ne poda.

Kadar sledilnik vaše številke ne pozna, Peek namesto tega vpraša sledilne storitve in prikaže njihovo kopijo korakov, kar je lahko vse, kar ima Peek za številko Xinghe. Dokler noben vir nima koraka zanjo, pošiljka kaže »Waiting for Xinghe Freight«, dva dni pozneje pa »Check the tracking number«.

Peek zadrži vsak korak, zapisan več kot 12 ur pred časom, ki ga prikazuje, vsak korak, zapisan v isti sekundi kot korak, zapisan več kot pol ure pred svojim časom (razen registracije naročila), ter vsak korak z datumom po trenutku preverjanja po pekinškem času. Pri zapisu z vnaprej zapisanimi koraki zadrži tudi `Delivered`, celo če je bil zapisan na isti dan. Ravna se po korakih, ki jih obdrži, ne po povzetku statusa zapisa, in odloži kopije sledilnih storitev za korake, ki jih zadrži kot vnaprej zapisane, vključno z `Delivered`, tudi kadar druge korake obdrži. Kadar pa sledilnik nima zapisa vaše številke ali ni dosegljiv, Peek ne more ločiti načrtovanega koraka v kopiji sledilne storitve od skeniranja. Ko Peek zadrži vnaprej zapisane korake, se zgodovina sledenja odpre z eno vrstico, dokler pošiljka ni dostavljena ali vrnjena: »Xinghe Freight’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.« Možnost »Show them« za njo prikaže te korake v sivi barvi, najnovejše najprej, vsakega z dnem, ki mu ga je dal sledilnik: »Predicted for Mon 12 Oct«, dokler dan ni napočil, in »Written in advance for Mon 12 Oct«, ko je minil. Tak korak nikoli ne šteje kot skeniranje: ne spremeni statusa in ne sproži obvestila. Če je kateri od teh korakov dostava, katere čas je že napočil, in nobeno skeniranje ne pravi, da je bila pošiljka dostavljena ali vrnjena, Peek pod statusom doda: »Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight.«

Razen pri Swiss Post Peek pošiljke Xinghe ne spremlja naprej pri dostavnem podjetju: če vam prodajalec da številko tega podjetja, jo dodajte kot samostojno pošiljko. Medtem ko imate pošiljko odprto ali na dan njene dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut; sicer in ko pošiljka utihne, enkrat na uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko o vsakem skeniranju, samo pomembnih korakih ali samo dostavi: »Important steps« zajema oba carinska koraka in `Delivered`, ne pa letov ali sortiranja. Peek ne more stopiti v stik s Xinghe Freight, GZYL ali prodajalcem namesto vas.

## Vprašanja o sledenju Xinghe Freight

### Kaj je Xinghe Freight (星和货运)?

广州星和货运代理有限公司 (Guangzhou Xinghe Freight Forwarding), logistični špediter iz Guangzhouja, ustanovljen leta 2014, ki se ukvarja s pomorskim, zračnim in kopenskim tovorom, ladijskim posredništvom in carinsko dokumentacijo. Njegove številke pošiljk imajo 16 znakov: `GZXH`, deset števk in `YQ`.

### Zakaj moja pošiljka Xinghe Freight prikazuje sledenje GZYL?

Polje za sledenje podjetja Xinghe poizvedbe posreduje neposredno sledilniku GZYL, zato se besedilo korakov ujema z GZYL; Peek pošiljko ohrani pod Xinghe Freight in ta sledilnik bere namesto vas.

### Kdo dostavlja pošiljke Xinghe Freight v moji državi?

Niti spletna stran Xinghe niti sledilnik ne imenujeta lokalnega dostavnega partnerja (Peek jo lahko preda samo Swiss Post v Švici in Lihtenštajnu, ko ga zapis Xinghe imenuje). Vprašajte prodajalca, kateri lokalni prevoznik dostavlja vašo pošiljko, in prosite za njegovo številko za sledenje.

### Zakaj Peek ne prikaže sledenja (ali prikaže manj korakov) za mojo številko GZXH?

Ali sledilnik še nima zapisa ali pa vsebuje korake, zapisane vnaprej — vključno z načrtovanim `Delivered` — ki jih Peek zadrži za gumbom »Show them«, namesto da bi jih štel kot skeniranja. Primerjajte številko s prodajalčevim e-poštnim sporočilom in ga vprašajte, če se po nekaj dneh nič ne posodobi.

### Kako stopim v stik s Xinghe Freight?

Najprej se obrnite na prodajalca ali spletno tržnico, saj je prevoz naročil prodajalec. Kitajska spletna stran Xinghe (`xinghe-express.cn`) navaja 24-urno telefonsko številko 19924483103 (+86 199 2448 3103 iz tujine) in poslovni e-poštni naslov 3975605292@qq.com, brez posebnega kanala za prejemnike v tujini.

:::sources
- [Xinghe Freight: 广州星和货运代理有限公司 (domača stran)](http://xinghe-express.cn/) – ime podjetja, špediterske storitve, polje za sledenje, ki odpre sledilnik GZYL, dežurna številka in e-pošta
- [Xinghe Freight: 关于我们 (o nas)](http://xinghe-express.cn/about.html) – ustanovitev leta 2014, pomorski, zračni in kopenski tovor, ladijsko posredništvo, carinska deklaracija
- [Xinghe Freight: 产品服务 (storitve)](http://xinghe-express.cn/services.html) – ponujene storitve, brez podatkov o paketih za spletne kupce
- [Xinghe Freight: 联系我们 (kontakt)](http://xinghe-express.cn/contact.html) – 24-urna telefonska številka, e-pošta za poslovna povpraševanja in ponudbe, naslov naveden le kot Guangzhou, prošnja za predhodni stik pred obiskom, kontaktni obrazec, ki odpre e-pošto
- [Evropska komisija: Carinska reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € carine na vrsto izdelka za pošiljke do 150 € od 1. julija 2026, 2 € pristojbine Unije za obravnavo od 1. novembra 2026
- [Evropska komisija: Smernice za carino 3 € in pristojbino Unije za obravnavo (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – pristojbina za obravnavo na postavko ne glede na vrednost, kaj je postavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblika številke GZXH…YQ, Xinghe prek sledilnika GZYL, besedila korakov in faze, hongkonški sprejem, kitajska vrstica, pekinška ura, vnaprej zapisane časovnice, sledilne storitve kot rezerva, odgovor sledilnika za neznano številko, predaja Swiss Post, kaj Peek prikaže, zadrži in izpusti
:::
