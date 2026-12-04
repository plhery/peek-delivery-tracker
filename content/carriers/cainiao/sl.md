---
title: Sledenje Cainiao: številke, statusi in stik
description: Sledite pošiljki Cainiao z AliExpressa: katere številke so Cainiaove, kaj pomeni vsak status, kje čaka neprevzeta pošiljka in na koga se obrniti.
slug: cainiao-sledenje-posiljke
published: 2026-10-11
updated: 2026-11-17
---

Cainiao je logistična skupina Alibabe: pošilja pošiljke v tujino za prodajalce na platformah, kot je AliExpress, njeno spletno mesto za sledenje [global.cainiao.com](https://global.cainiao.com/) pa spremlja samo pošiljke Cainiao in AliExpress. Vnesite številko tam ali v zgornje polje. Na AliExpressu je številka pod My Orders: poiščite naročilo in kliknite Tracking.

## Številka za sledenje Cainiao: kako je videti

Nobena stran Cainiao ne navaja oblik LP, CNG, DOFR ali CNFR. Njeno spletno mesto sprejema le črke in števke, njen lastni primer pa je številka poštne pošiljke: dve črki, devet števk, nato HK. Oblike z izmišljenimi števkami:

| Številka | Čigava je |
| --- | --- |
| `LP12345678901234` | LP in 14 števk: verjetno Cainiao, čeprav ne gotovo. |
| `CNG12345678900000` | CNG in 14 števk: Cainiao. |
| `DOFR1234567890123HD` | DOFR ali CNFR, 13 števk, nato HD: Cainiao. |
| `RR000000005CN` | [Številka poštne pošiljke](guide:tracking-number-formats): stran Cainiao sledi tej obliki, prav tako pa pošta, tukaj [China Post](carrier:china-post). |
| `YT1234567890123456` | Ni Cainiao, temveč [YunExpress](carrier:yunexpress). |

Sledenje Cainiao odgovarja tudi na druge oblike, kot sta AP in 14 števk. Nobena stran Cainiao ne pove, kje se številka pojavi zunaj AliExpressa, in nobena ne omenja SMS-ov prejemnikom: poglejte [kako najti svojo številko za sledenje](guide:find-tracking-number). Če stran ne prikaže sledenja, vas Cainiao prosi, da preverite, ali gre res za številko Cainiao ali AliExpress.

## Statusi sledenja Cainiao: kaj pomenijo

Glavne vrstice po vrstnem redu, v katerem jih sreča pošiljka:

| Cainiao zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Shipment information received by warehouse electronically` | Skladišče prodajalca ima podatke o naročilu. |
| `Warehouse packaging complete` | Skladišče prodajalca je zapakiralo naročilo; noben prevoznik ga še nima. |
| `Received by logistics company` | Prvo skeniranje prevoznika. |
| `Export customs clearance complete` | Izvozno carinjenje je končano; pošiljka je na poti. |
| `Departed from departure country/region` | Zapušča državo odpreme. |
| `Import customs clearance started` | Na carini v vaši državi ([kaj se tam dogaja](guide:customs)). |
| `Received by local delivery company` | Predano prevozniku, ki jo bo dostavil, ne vam. |
| `Out for delivery` | V dostavi: zadnji del poti. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Poskus ni uspel; razlog sledi prvemu stavku. |
| `Arrived at pick-up point. Package available for collection.` | Čaka na vas na prevzemnem mestu. |
| `Package delivered` | Dostavljeno vam ali ste jo prevzeli. |

`Carrier update` je obvestilo Cainiao: pošiljka je v tranzitu. `Accepted for transportation by postal service` je poštni partner, ki jo prevzame po predaji, ne prvo skeniranje; `Delivery Carrier Accepted` pomeni, da jo ima lokalni dostavljavec. Vrstico prevzemnega mesta podpiše prevzemno mesto, ne vi; `Package delivered` sledi, ko jo prevzamete. `Processing delay at sorting center` je zastoj, ne napaka. `Delivery failed` zaključi dostavo po njenih poskusih. `Shipment cancelled` pomeni, da se je prodajalčev nalog za prevzem zaprl pred kakršnim koli prevzemom: pošiljka je preklicana in ne bo dostavljena, Peek pa prikaže »Needs attention«. Za lastne statuse lokalnega dostavljavca poglejte [kaj pomenijo statusi sledenja](guide:tracking-statuses).

## Neuspešen poskus dostave Cainiao, prevzemna mesta in paketomati

Cainiao pravi, da lokalno dostavlja v devetih državah in regijah, ne da bi jih imenoval, drugod pa navaja Španijo, Francijo in Poljsko, kjer ima lastne paketomate. Za Združeno kraljestvo, Irsko in ZDA nobena stran Cainiao ne navede lokalnega dostavljavca niti pravil o poskusih dostave. Po predaji gumb »View Contact Information« na strani za sledenje prikaže podatke lokalnega dostavljavca, kadar jih Cainiao ima.

Obvestilo `Tracking notice` pri Cainiao pravi, da ekonomska dostava »ne vključuje sledenja po tem, ko je paket predan dostavljavcu ciljne države ali regije.« Za ime tega dostavljavca vprašajte prodajalca ali poglejte [kdo običajno dostavlja pošiljke iz Kitajske](guide:tracking-from-china) v vaši državi.

Cainiaov `Undelivered` pokriva odsotnost doma, naslov, ki ga voznik ni mogel najti, ali dostavo, prestavljeno oziroma odloženo na vašo zahtevo; svetuje, da pri dostavljavcu zaprosite za ponovno dostavo ali pošiljko prevzamete. `Awaiting Collection` in `First Notification to recipient` prav tako pomenita, da čaka na vas. Prevzemite jo takoj, svetuje Cainiao, »sicer se lahko vrne pošiljatelju.«

V Španiji, kjer ima Cainiao lastno omrežje in navaja stike [Ecoscooting](carrier:ecoscooting) kot svoje, pogosta vprašanja Ecoscooting pravijo, da poskusi znova v 3 delovnih dneh po neuspešnem poskusu in pošiljke hrani na svojih prevzemnih mestih ali v paketomatih 14 dni ter pošlje kodo PIN po e-pošti ali SMS-u.

## Sledenje Cainiao se ne posodablja ali pošiljka manjka

**Še brez sledenja.** Pogosta vprašanja Cainiao pravijo, da se sledenje običajno pojavi v 11 dneh po odpremi; če se po 12 dneh nič ne spremeni, lahko stopite v stik s prodajalcem. `Not Found` lahko pomeni tudi napačno številko ali to, da prevoznik pošiljke še ni vnesel.

**Zataknjena po prihodu v vašo državo.** Pogosta vprašanja Cainiao pravijo, da ciljna država običajno ni poslala posodobitev, in predlagajo, da vprašate na lokalni pošti. Zadrži jo lahko tudi napačen naslov ali telefonska številka; na carini Cainiao prejemnikom svetuje stik s carino. Za dolge premore poglejte [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Močna zamuda ali izguba.** Cainiao vas prosi, da počakate do najpoznejšega obljubljenega datuma dostave. Po tem pri naročilu z AliExpressa pojdite na Customer Service (pod Help) ali Disputes&Reports na AliExpressu. Nobenega obrazca za reklamacije Cainiao za prejemnike ni bilo mogoče najti: vračila denarja potekajo prek AliExpressa ali prodajalca.

**Dostavljeno, a je ni.** Cainiao svetuje, da stopite v stik s pošiljateljem ali prevoznikom. Pri pošiljkah z AliExpressa lahko stran vpraša »Did you receive it?« in ponudi povezavo na Help Center. Več v [dostavljeno, a neprejeto](guide:delivered-not-received).

**Vrnjeno.** `Unclaimed` in `Storage term expired` pomenita, da je nihče ni pravočasno prevzel, `Unsuccessful delivery` pa nejasen naslov ali telefonsko številko. Vprašajte prodajalca, kaj sledi.

## Podpora strankam in kontaktna številka Cainiao

Po podatkih z dne 9. oktobra 2026 angleška kontaktna stran Cainiao ne navaja nobene telefonske številke. Ponuja:

- **E-pošta**: cainiaoglobalcs@service.cainiao.com, kot »Customer Service«, ne da bi povedala, komu je namenjena.
- **Naročila na AliExpressu**: povezavo do podpore strankam AliExpress, katere Help Center ponuja »Online Service« z oznako 24/7.

Številke na kitajskem spletnem mestu služijo Kitajski in trgovcem. Začnite pri prodajalcu ali AliExpressu, nato pri prevozniku, navedenem v sledenju.

V Španiji pogosta vprašanja Ecoscooting navajajo +34 912 15 93 69, brezplačno linijo +34 800 00 03 69 in customersupport@ecoscooting.com (delavniki 9:00–18:00, konci tedna 9:00–13:00); trgovska stran Cainiao España daje prvo številko, e-pošto in isti delovni čas. Na Portugalskem Ecoscooting navaja +351 300 609 006.

## Sledite pošiljki Cainiao s Peekom

[Peek](/) te pošiljke prikazuje kot »AliExpress / Cainiao«. Številke DOFR, CNFR, CNG in AP prepozna takoj; za številke LP in druge reference Cainiao, kot so CNUSUP, CNBR ali CNMEX, vpraša Cainiao med verjetnimi prevozniki. Samostojno vnesene številke poštnih pošiljk gredo na pošto, razen tistih, ki se končajo na TY, MI, XX ali GO, za katere vpraša tudi Cainiao. Za druge številke poštnih pošiljk prilepite povezavo z global.cainiao.com z `mailNoList=`, ki doseže Cainiao ne glede na številko. Ne prepozna povezav s track.cainiao.com ali naročil z AliExpressa.

AliExpress vam včasih poda lastno številko dostavljavca, na primer številko SDA za pošiljko v Italijo, medtem ko ima pošiljko še vedno Cainiao. Za nekatere od teh oblik Peek poleg tega dostavljavca vpraša tudi Cainiao. Če jo poznata oba, pošiljka ostane pod AliExpress / Cainiao, skeniranja dostavljavca pa se pridružijo zgodovini takoj, ko ta pošiljko prijavi.

Dokler imate pošiljko odprto ali na dan njene dostave z vključenimi obvestili, preverja do vsakih 30 minut, tudi ko je pošiljka v dostavi (uro po neuspešnem preverjanju); sicer vsako uro. Ročna osvežitev čaka enako dolgo. Vsako skeniranje postavi na zemljevid in vas lahko obvešča o vsakem skeniranju, samo o pomembnih korakih ali »Delivery only«. Ko dostavo prevzame drug prevoznik, Peek sledi tempu prevoznika, ki pošiljko dostavlja. Po dveh dneh brez novic (12 urah, dokler pošiljka še kaže »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novic pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Prikazuje status, zgodovino, kraj skeniranja kadar ga Cainiao navede, pričakovano dostavo kot razpon dni kadar je podana, čas dostave in številko lokalnega dostavljavca kadar jo Cainiao objavi. Namesto vas ne more stopiti v stik s Cainiao ali vložiti zahtevka.

## Vprašanja o sledenju Cainiao

### Kje je moj paket Cainiao?

Zadnja vrstica sledenja pokaže njegovo fazo, kraj pa le, kadar ga skeniranje imenuje. Po `Received by local delivery company` ga ima dostavljavec v vaši državi; če se ekonomsko sledenje tam ustavi, vprašajte prodajalca katerega.

### Ali je Cainiao zaupanja vreden?

Cainiao je logistična skupina Alibabe, ustanovljena leta 2013 s sedežem v mestu Hangdžou na Kitajskem. AliExpress svoje kupce usmerja na stran za sledenje Cainiao.

### Kako dolgo traja dostava s Cainiao?

Odvisno od možnosti pošiljanja. Obljube Cainiao prodajalcem, ne datum za vaše naročilo: Premium traja 5 do 10 koledarskih dni v države z velikim povpraševanjem, kot so Španija, Nizozemska, Združeno kraljestvo in Belgija; Standard 10 do 18 dni v ključne države (najhitreje 7 po prevzemu v Združeno kraljestvo, Francijo ali Nemčijo); Economy 20 do 45.

### Kako dolgo Cainiao hrani pakete?

Cainiao ne poda števila dni in svetuje takojšen prevzem pošiljke. V Španiji pogosta vprašanja Ecoscooting navajajo 14 dni na svojih prevzemnih mestih in v paketomatih.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – samo Cainiao in AliExpress, vzorčna številka
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – črke in števke
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statusi, rok prevzema
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – zamude, carina, vračila, spori
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – obvestilo za ekonomsko dostavo, gumb za stik
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, devet držav
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Španija, Francija, Poljska, paketomati
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – roki dostave
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-pošta, povezava AliExpress
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kitajske številke
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – lastno omrežje v Španiji, stik
- [Ecoscooting: Delivery](https://ecoscooting.com/) – španske in portugalske linije, 3 dni, 14 dni
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj Peek prikazuje, `Shipment cancelled` za zaprt nalog za prevzem
:::
