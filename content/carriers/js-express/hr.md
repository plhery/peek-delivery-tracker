---
title: JS Express praćenje: JSE…YQ brojevi, skeniranja i dostava
description: Pratite JS Express (急速国际) pošiljku iz Kine: kako izgleda JSE…YQ broj, što znače skeniranja i tko dostavlja u SAD-u, Kanadi i drugdje.
slug: js-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, također JS EXP) je kineska logistička tvrtka za prekogranične internetske trgovine, kojom u Suzhouu upravlja 急创速供应链管理（苏州）有限公司. Ako je trgovina poslala vašu narudžbu putem JS Expressa, broj počinje s JSE i završava s YQ: zalijepite ga u polje iznad. JS Express prevozi pošiljku iz Kine, a dostavlja je kurir u vašoj zemlji: povijest pokazuje USPS, GOFO ili SpeedX u Sjedinjenim Državama, Straightship u Kanadi, Yodel u Ujedinjenom Kraljevstvu, DHL, iMile ili J&T Express u Njemačkoj, Colissimo u Francuskoj i CTT Express u Španjolskoj, te FedEx na nekim linijama.

## Broj za praćenje JS Express: kako izgleda

Tovarni listovi JS Expressa sastoje se od JSE, dva slova, deset znamenki i YQ — ukupno 17 znakova. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, dva slova, deset znamenki i YQ: tovarni list JS Expressa. |
| `JSEAA000000000YQ` | Samo devet znamenki: nije format JS Expressa. Provjerite nedostaje li znamenka. |
| `JXCAA0000000000YQ` | Također završava na YQ, ali počinje s JXC: broj [Juxi Expressa](carrier:juxi-express). |

Drugi kineski otpremnici koriste isti oblik s vlastitim početnim slovima: FEI za 17FEIA, WNB za WanbExpress, SFC za SFC, CJP za CJ Packet. JSE označava JS Express. Razmaci i mala slova u Peeku nisu važni. Nulu upisanu kao drugo od dvaju slova čita kao O, a slovo O među deset znamenki kao nulu. Sustav praćenja JS Expressa zahtijeva cijeli broj: njegov dio ne pronalazi ništa.

**Gdje ga pronaći.** Trgovina navodi broj u e-poruci o otpremi ili na stranici vaše narudžbe. JS Express kaže da blisko surađuje s Amazonom, Walmartom, Shopifyjem, eBayem, AliExpressom, Wishem i Shopeejem. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Nema poveznice za dijeljenje.** Stranice za praćenje JS Expressa primaju broj u obrascu, pa nijedna poveznica ne otvara jednu pošiljku: kopirajte broj. Engleska stranica „Express Query“ odgovara odmah; kineska najprije traži slikovni kod (验证码).

## Objašnjenje statusa praćenja JS Express

Stranica JS Expressa navodi svako skeniranje kao vrijeme, mjesto u 【zagradama】 i tekst, najnovije na vrhu s oznakom „Latest“. Tekstovi su uglavnom na engleskom. Redoslijedom kojim ih pošiljka dobiva:

| JS Express kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Trgovina je poslala podatke narudžbe JS Expressu. JS Express još nema pošiljku. | „Label created“ |
| `PRE-ADVICE` | Partner ima podatke o pošiljci prije nego što skladište JS Expressa primi pošiljku. | Stupanj koji je pošiljka već imala |
| `Item has been collected` | Skladište JS Expressa u Kini ima pošiljku: prvo stvarno skeniranje. | „Received by carrier“ |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sortirano u JS Expressu u Kini. | „In transit“ |
| `Domestic allocation has begun`, `Under domestic allocation` | Još u skladištu JS Expressa u Kini, nakon sortiranja i prije polaska. | „In transit“ |
| `Waybill Generated for` | Kurir u vašoj zemlji izradio je svoj tovarni list dok je pošiljka još u skladištu JS Expressa u Kini. | „Label created“, ili stupanj koji je pošiljka već imala, obično „In transit“ |
| `Arrive at transit center` | U tranzitnom centru JS Expressa u Kini, između sortiranja i polaska. | „In transit“ |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Na izlazu, zatim u zračnoj luci u Kini. | „In transit“ |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Na nekim linijama između prethodna dva: izvozni centar u Kini sortira i pakira pošiljku, zatim stiže u izlaznu luku u Kini. | „In transit“ |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Pogon u Kini važe i mjeri pošiljku te je šalje dalje liniji koja je prevozi zrakoplovom. | „In transit“ |
| `Start on-site transportation and shipment` | U zračnoj luci u Kini nakon dolaska: počela je obrada na licu mjesta prije puštanja kineske izvozne carine. | „In transit“ |
| `Released From Export Customs` | Kineska izvozna carina je završena. Ne carina vaše zemlje. | „In transit“ |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Let je poletio, ponekad uz međuslijetanje i povezni let. | „In transit“ |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Sletjelo u vašu zemlju. NOA je obavijest zemaljskog rukovatelja zračne luke o dolasku. | „In transit“ |
| `The customs clearance agent is queuing up to pick up the goods` | Carinski agent u vašoj zemlji čeka u redu na teretnom terminalu zračne luke za preuzimanje pošiljke: još je nema ni agent ni carina. | „In transit“ |
| `The customs clearance agent has picked up the goods` | Agent je preuzeo pošiljku s teretnog terminala za uvozno carinjenje. | „At customs“ |
| `The goods have been picked up abroad` | Agent u vašoj zemlji preuzeo je pošiljku iz zračne luke. Nije novo preuzimanje od prodavatelja. | „In transit“ |
| `Customs clearance agent received the shipment in destnation country.` | Carinski agent u vašoj zemlji zaprimio je pošiljku za uvozno carinjenje nakon leta. „destnation“ je vlastiti pravopis JS Expressa. | „At customs“ |
| `Inbound to customs temporary warehouse` | U carinskom skladištu, čeka uvozno carinjenje. | „At customs“ |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Carina vaše zemlje ju je propustila. | „In transit“ |
| `Depart from the destination distribution center.` | Distribucijski centar u vašoj zemlji šalje pošiljku dalje nakon carine. | „In transit“ |
| `In transit, it's progressing through post network` | Pošta u vašoj zemlji prevozi pošiljku kroz svoju mrežu prije bilo kakve dostavne rute. | „In transit“ |
| `collection by overseas warehouse` | Skladište JS Expressa u vašoj zemlji zaprimilo je pošiljku nakon carine. | „In transit“ |
| `Load cargo overseas`, `Vehicles depart from` | To skladište utovaruje pošiljku za kurira, zatim vozilo polazi s mjesta prikazanog uz skeniranje. | „In transit“ |
| `Delivery to local courier`, `Last Mile Delivery` | Predano kuriru koji dostavlja u vašoj zemlji, prije njegova prvog skeniranja. Još nije dostavljeno vama. | „In transit“ |
| `Delivery in progress` | Na nekim rutama: prijevoznik u vašoj zemlji ima pošiljku nakon dolaska na njegovu stanicu i prije dostavne rute. Unatoč riječima još nije na dostavi. | „In transit“ |
| `到达待取` | Vlastiti status JS Expressa na kineskom: stiglo, čeka preuzimanje. Mjesto je samo država. | „Ready for pickup“ |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | Vlastita obavijest JS Expressa nakon neuspjele dostave kurira: adresa je nejasna ili netočna. Traži da kontaktirate lokalni ured čiji broj telefona navodi stranica JS Expressa; Peek izostavlja telefonske brojeve. | „Needs attention“ |

**Skeniranja kurira.** Nakon `Delivery to local courier` povijest se nastavlja riječima kurira. U SAD-u, USPS: `Accepted at USPS Origin Facility` ili `Accepted at USPS Facility` (prvo skeniranje, ne nova pošiljka), `Out for Delivery`, `Delivered, Front Door/Porch`. Skeniranja SpeedX-a dolaze bez njegova naziva: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` i `Processing at Designated Facility`, sva „In transit“. Neimenovana dolaze i skeniranja drugog američkog partnera: `Arrived at Origin Hub` (njegovo prvo čvorište kod zračne luke dolaska), `Departed Destination Hub` i `Arrived At Warehouse` (skladište zadnje milje prije dostavne rute), sva „In transit“. U Kanadi, Straightshipovo `Package is received at a Straightship station`, zatim `Package will be delivered before 9:00pm`, vozačeva ruta tog dana („Out for delivery“: slijedi dostava ili pokušaj), i `Delivered` s gradom u zagradama. U Njemačkoj, DHL-ova na engleskom i ponekad s točkom na kraju: `The instruction data for this shipment have been provided by the sender to DHL electronically`, evidencija podataka pošiljke („Label created“, ili „In transit“ ako je prije bilo skeniranja), zatim `The shipment is in transit to DHL` („In transit“); manja pošiljka može dobiti i `Die Sendung wurde im Briefzentrum bearbeitet.` na njemačkom iz DHL-ova pismovnog centra („In transit“). Vozač iMilea može završiti rutu s `Route not completed` („Delivery attempted“). Retci J&T Express Germany dolaze na njemačkom s mjestima u zagradama 【】: `【】【】Ihr Sendung wurde abgeholt.` je prvo skeniranje kad preuzme pošiljku nakon leta i carine; slijede `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (napustila jedno mjesto prema sljedećem) i `【】Die Sendung ist bei【】 angekommen.` (u čvorištu ili dostavnom depou prije rute), svi „In transit“. Gdje dostavlja FedEx, `Shipment information sent to FedEx` je njegova naljepnica upisana prije nego skladište JS Expressa primi pošiljku („Label created“); slijede `Arrived at FedEx location`, `Left FedEx origin facility` i `On the way` („In transit“). U Mađarskoj slijede kurirova `Arrived to HU HUB`, `Linehaul Transit` (prijevoz iz čvorišta u sortirni centar) i `Shipment arrived to sorting centre / Shipment in the sorting centre`, sva „In transit“. U Španjolskoj španjolsko `Enviado` CTT Expressa znači da je poslao pošiljku dalje nakon zaprimanja i prije dostavne rute („In transit“).

**Kurir bez imena.** Na nekim linijama JS Express prenosi skeniranja dostavnog kurira velikim slovima bez navođenja kurira ili njegove države. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` i `SHIPMENT PROCESSED` znače da je čvorište kurira primilo pošiljku, a `DEPARTED FROM DEPOT` odlazak prema dostavnom depou, sva „In transit“. `RECEIVED AT LOCAL DEPOT` je taj depo prije svake rute i ponovno nakon promašene: vlastiti depo kurira, ne mjesto preuzimanja, pa Peek zadržava status prethodnog retka. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` i `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` su neuspjele dostave („Delivery attempted“). Kod trećeg vas kurir traži da dogovorite dostavu; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` tada znači da je pošiljka na putu prema dostavi koju ste dogovorili („In transit“). `DELIVERY EXCEPTION` je problem u čvorištu kurira prije rute, a `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION`, nakon `ARRIVE AT THE WAREHOUSE` („In transit“), znači da kurir drži pošiljku dok se podaci ne potvrde: Peek oboje prikazuje kao „Needs attention“. Ako Peek ne prikazuje broj kurira, pitajte prodavatelja tko dostavlja i što kurir treba.

**Retci koji nisu skeniranja.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS-ovo `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` i, u europskom čvorištu, `Shipment Data Uploaded` pa `Processed` partnerski su zapisi podataka pošiljke, katkad danima prije nego što ima pošiljku. `Consignee Contacted`, upisan u trenutku kad dostavni kurir bilježi neuspjelu dostavu, njegov je poziv ili poruka vama: ni on ne mijenja status.

**Vremena izvan redoslijeda.** Vremena ne nose vremensku zonu i miješaju satove: pekinško vrijeme u Kini, lokalno vrijeme u zračnim lukama i kod većine kurira te UTC za Straightship, satima ispred kanadskih satova. Vodite se redoslijedom redaka, ne vremenima. U Peeku njemački retci J&T Express Germany prikazuju vremena koja daje vlastiti sustav praćenja J&T Express Germany.

## Tko dostavlja JS Express pošiljke

**Sjedinjene Države.** Povijest JS Expressa prikazuje dostavu putem [USPS-a](carrier:usps) s njegovim skeniranjima do uručenja, ili [GOFO-a](carrier:gofo) s njegovim skeniranjima od sortirnog centra do dostavne rute, ili [SpeedX-a](carrier:speedx), čija ga skeniranja ne imenuju. Kad USPS primi pošiljku, prihvaća zahtjev Missing Mail od pošiljatelja ili primatelja od 7 dana nakon slanja.

**Kanada.** Kanadski kurir [Straightship](carrier:straightship) dostavlja dio JS Express pošiljki; njegova se skeniranja prikazuju u povijesti JS Expressa.

**Njemačka, Francuska i Španjolska.** Europska linija JS Expressa pokriva zemlje poput Ujedinjenog Kraljevstva, Francuske, Njemačke, Italije, Španjolske, Švicarske i Danske, ali ne i neke udaljene poštanske brojeve. Za Njemačku JS Express navodi DPD i druge kurire za zadnju milju te kaže da se više od 98 % pošiljki dostavi unutar 8 radnih dana; ondje je povijest pokazala skeniranja [DHL Paketa](carrier:dhl), [iMilea](carrier:imile) iz njemačkog centra i [J&T Express Germany](carrier:j-and-t-de) na njemačkom. U Francuskoj je pokazala skeniranja [Colissima](carrier:la-poste) na francuskom, a u Španjolskoj [CTT Expressa](carrier:ctt-express).

**Ujedinjeno Kraljevstvo, Irska, Australija i drugdje.** Na nekim linijama povijest pokazuje skeniranja [FedExa](carrier:fedex). U Ujedinjenom Kraljevstvu povijest JS Expressa prikazuje skeniranja Yodela; dva od njih, `DESPATCHED AND ON ROUTE TO YODEL` i `PARCEL PICKED UP`, dolaze dok je pošiljka još u skladištu JS Expressa u Kini. Za Australiju JS Express navodi Australia Post i Fastway, sada [Aramex Australia](carrier:aramex-au), ispod 4 kg, te DPEX iznad. Zapis JS Expressa može sadržavati broj lokalnog kurira, ali ne i naziv, a stranica JS Expressa ne prikazuje nijedno. Peek imenuje kurira kad taj broj odgovara jednom prijevozniku u vašoj zemlji i pita poštu vaše zemlje za [prijamni broj pošiljke](guide:tracking-number-formats) (dva slova, devet znamenki, dva slova); više dolje. Ako Peek ne imenuje kurira, pitajte prodavatelja tko dostavlja.

Pokušaji dostave, obavijesti i mjesta preuzimanja slijede pravila lokalnog kurira: JS Express ne objavljuje nijedna. Redak `到达待取` navodi samo državu, pa provjerite kurirovo praćenje ili pitajte prodavatelja gdje pošiljka čeka.

## JS Express pošiljka ne stiže ili je praćenje zapelo

**„未获取到任何数据,请提供有效单号!“** Engleska stranica JS Expressa ovako na kineskom odgovara na nepoznat broj: „podaci nisu pronađeni, unesite valjani broj tovarnog lista“. `No track data for now!` znači da još nema skeniranja. Peek za oboje prikazuje „Waiting for JS Express“ i nastavlja provjeravati. Ako JS Express ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Provjerite broj znak po znak; ako nakon nekoliko dana nema ničeg, pitajte prodavatelja je li pošiljka poslana.

**Zapelo na `Electronic notification of order creation received.`** JS Express još nije preuzeo pošiljku. Pitajte trgovinu kad je predana.

**Zapelo na `Inbound to customs temporary warehouse`.** Čeka carinu vaše zemlje. Na nekim rutama retci glase `Start Custom clearance Process`, zatim `customs clearance completed`; raniji `Under customs clearance, please wait patiently.` kineska je izvozna carina u zračnoj luci polaska, pa Peek za njega prikazuje „In transit“. JS Express prodaje svoju europsku liniju i standardnu američku liniju s plaćenim carinama (DDP): uvozne poreze naplaćuje trgovini unaprijed, pa ih na tim linijama od vas ne bi trebali tražiti. Ako kurir zatraži plaćanje, provjerite s prodavateljem prije uplate. U EU se od 1. studenoga 2026. plaća naknada za rukovanje od €2 po vrsti proizvoda; plaća je prodavatelj ili dostavna tvrtka i može je prenijeti na vas. Pogledajte [pošiljke zadržane na carini](guide:customs); ako pošiljka ondje stoji danima, javite prodavatelju. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Ništa nakon `Delivery to local courier`.** Lokalni kurir je ima. Ako Peek prikazuje broj kurira, potražite ga na njegovu praćenju; ako ne, pitajte prodavatelja tko dostavlja.

**Dostavljeno, ali ništa nije stiglo.** Prvo pitajte lokalnog kurira (USPS u SAD-u), zatim prodavatelja. Na svojoj američkoj liniji JS Express pomaže provjeriti dostavu koju kurir prikazuje, a vi je niste primili, no za to ne plaća odštetu, pa odlučuju pravila prodavatelja. Pogledajte [označeno dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili vraćeno.** Prodavatelj je klijent JS Expressa. Prema uvjetima JS Expressa klijent podnosi pisani zahtjev u roku od 30 dana od zaprimanja pošiljke u JS Expressu, a zahtjeve za osigurane pošiljke podnosi putem vlastitog računa. Zatražite stoga povrat novca ili novu pošiljku od trgovine ili platforme bez čekanja. Pošiljka koju nije moguće dostaviti (nikoga nema kod kuće, odbijena, pogrešna adresa, carina) šalje se natrag uz naknadu ako pošiljatelj to zatraži ili se uništava; na američkoj liniji JS Express vraćenu pošiljku niti vraća u Kinu niti šalje ponovno. Na nekim rutama `Refused` pa `Returned` znače da je pošiljka odbijena na dostavnoj ruti i vraćena u sortirni centar kurira, još ne prodavatelju: Peek prikazuje „Needs attention“. Pogledajte [izgubljene pošiljke](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj i korisnička služba JS Express

Prema kineskoj stranici za kontakt JS Expressa pročitanoj 30. listopada 2026. navedeno je sljedeće. Engleska stranica za kontakt starija je i još daje druge brojeve i adrese.

- **Dežurna linija**: 400-0353-518, kineski servisni broj naveden i za međunarodne upite. JS Express ne objavljuje radno vrijeme i ne navodi radi li iz inozemstva.
- **QQ i WeChat**: poslovni QQ 4000353518 i službeni WeChat račun js-express.
- **Pritužbe**: obrazac na engleskoj stranici za pritužbe i ista dežurna linija.
- **Uredi**: sjedište i skladište u Suzhouu, dodatna skladišta diljem Kine te uredi njegove mreže u Hong Kongu i u Walnutu u Kaliforniji. Jedini telefon američkog ureda je kineska dežurna linija.

Reklamacije JS Expressa idu preko prodavatelja koji je rezervirao pošiljku. Za narudžbu pitajte prodavatelja; za samu dostavu lokalnog kurira.

## Pratite JS Express pošiljku pomoću Peeka

[Peek](/) prepoznaje broj JS Expressa po njegovu obliku — JSE, dva slova, deset znamenki i YQ, koji ne koristi nijedan drugi prijevoznik u njegovu katalogu — i po njemu pita sustav praćenja JS Expressa. Ako imate samo broj lokalnog kurira, zalijepite njega: Peek prati više od 4.500 prijevoznika.

Peek prikazuje povijest engleske stranice JS Expressa, svako skeniranje s njegovim mjestom i odredišnu zemlju koju ta stranica izostavlja. `到达待取` se prikazuje kao „Arrived, awaiting collection“. Telefonski brojevi se uklanjaju; ime potpisnika se čuva. Peek izostavlja fotografije dostave i broj narudžbe trgovine koje zapis JS Expressa može sadržavati. Kao očekivanu dostavu prikazuje dan procjene JS Expressa; čim je pošiljka na dostavi, uključujući Straightshipovo `Package will be delivered before 9:00pm`, dan se ne prikazuje jer „Out for delivery“ već znači danas. Retci koji nisu skeniranja ne mijenjaju status.

Peek čita retke u Kini po pekinškom vremenu, Straightshipove po UTC-u i njemačke retke J&T Express Germany uz odmak koji svaki redak navodi, ostalima određuje sat prema mjestu ili odredištu i sve ih prikazuje u vremenskoj zoni vašeg uređaja, najnovije prve.

Kad broj kurira odgovara jednom prijevozniku koji djeluje u vašoj zemlji, poput USPS barkoda u SAD-u ili Straightship broja u Kanadi, Peek prikazuje „Delivery with“ tog prijevoznika s njegovim brojem i pita i njega; međunarodni prijamni broj pošiljke ide pošti vaše zemlje. Dok taj prijevoznik ima samo najavu pošiljke bez vlastitog skeniranja, umjesto toga se prikazuje „Announced to …, not received yet“. Čim taj prijevoznik pokaže skeniranje barem jednako novo kao zadnje JS Expressovo, Peek prati pošiljku ondje, prikazuje oba broja i čuva skeniranja JS Expressa. Dotad ostaje kod JS Expressa, čija povijest često prenosi i skeniranja kurira.

Dok imate pošiljku otvorenu ili na dan dostave s uključenim obavijestima, Peek provjerava najviše svakih 10 minuta, i najviše svake 2 minute (svakih 5 kad mora otvoriti praćenje JS Expressa u pregledniku) od 6:00 po lokalnom vremenu na dan kada pošiljka krene na dostavu, dok vlastiti sustav praćenja JS Expressa odgovara; inače svaki sat. Putem servisa za praćenje provjerava svaki sat, svaka 3 sata nakon mirnog dana i najviše svakih 15 minuta na dan dostave pod istim uvjetom. Kad drugi prijevoznik preuzme dostavu, Peek slijedi ritam dostavnog prijevoznika. Uz broj SpeedX-a za pošiljku u SAD Peek je može pratiti na [SpeedX-u](carrier:speedx). Nakon dva dana bez novosti (12 sati dok pošiljka još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati o svakom skeniranju, samo o važnim koracima (carina, problemi, „Ready for pickup“, na dostavi, dostava i povrat) ili „Delivery only“. Peek ne može kontaktirati JS Express ni prodavatelja umjesto vas.

## Pitanja o praćenju JS Express pošiljaka

### Što je JS Express (急速国际)?

Kineska logistička tvrtka za prekogranične internetske prodavatelje, kojom upravlja 急创速供应链管理（苏州）有限公司. Navodi da je započela u Hong Kongu 2010. i otvorila bazu u Suzhouu 2011. godine.

### Gdje mogu pratiti JS Express pošiljku?

U polju iznad ili na engleskoj stranici „Express Query“ JS Expressa na js-exp.com. Njegova kineska stranica najprije traži slikovni kod.

### Što znači 未获取到任何数据 na praćenju JS Expressa?

„Podaci nisu pronađeni“: sustav praćenja JS Expressa ne poznaje broj zbog tipfelera ili zato što ga JS Express još nije zaprimio. Provjerite ga s prodavateljem.

### Tko dostavlja JS Express pošiljke u mojoj zemlji?

Kurir u vašoj zemlji. Povijest JS Expressa pokazuje dostavu putem USPS-a, GOFO-a ili SpeedX-a u SAD-u, Straightshipa u Kanadi, Yodela u Ujedinjenom Kraljevstvu, DHL-a, iMilea ili J&T Expressa u Njemačkoj, Colissima u Francuskoj i CTT Expressa u Španjolskoj, te FedExa na nekim linijama. Drugdje pitajte prodavatelja koja tvrtka dostavlja.

### Koga kontaktirati zbog nestale JS Express pošiljke?

Prodavatelja kod kojeg ste naručili: on je rezervirao pošiljku kod JS Expressa i podnosi zahtjeve. Dežurna linija JS Expressa, 400-0353-518, kineski je broj.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – tvrtka koja upravlja uslugom
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hong Kong 2010, Suzhou 2011, prekogranična e-trgovina
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Suzhou 2011, podružnice, platforme
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – engleski sustav praćenja, što prikazuje, odgovori
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – slikovni kod
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – reklamacije klijenata, 30 dana, nedostavljive pošiljke
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dana od zaprimanja u JS Expressu, zahtjevi s računa klijenta
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – obrazac, dežurna linija
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – dežurna linija, QQ, WeChat, stariji brojevi i adrese
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – dežurna linija za međunarodne upite, QQ, WeChat, uredi
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – linija za Njemačku: DPD i drugi, više od 98 % unutar 8 radnih dana; linija za Australiju: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – plaćene carine (DDP), povrati se niti vraćaju u Kinu niti ponovno šalju, dostavljeno ali nije primljeno
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – zemlje, plaćene carine (DDP), udaljeni poštanski brojevi
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway je postao Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 po vrsti proizvoda od 1. studenoga 2026., plaća prodavatelj ili dostavna tvrtka, može se prenijeti
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – pošiljatelji ili primatelji, od 7 dana
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, tekstovi skeniranja i stupnjevi, satovi (njemački retci J&T Express Germany s navedenim odmakom od 9. studenoga), skeniranja USPS-a, GOFO-a, SpeedX-a, Straightshipa, Yodela, DHL-a, iMilea, J&T Express Germany, FedExa, Colissima i CTT Expressa, skeniranja neimenovanog kurira iz čvorišta, depoa, neuspjele dostave, preusmjeravanja i iznimke, skeniranja čvorišta neimenovanog američkog partnera, njemački centri iMilea, pričuvno čitanje preglednikom, carina, odbijanja i povrati, broj kurira, što Peek prikazuje i kako predaje pošiljku
:::
