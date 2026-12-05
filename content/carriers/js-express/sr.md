---
title: JS Express praćenje: JSE…YQ brojevi, skeniranja i dostava
description: Pratite JS Express (急速国际) pošiljku iz Kine: kako izgleda JSE…YQ broj, šta znače skeniranja i ko dostavlja u SAD, Kanadi i Evropi.
slug: js-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, takođe JS EXP) je kineska logistička kompanija za prekogranične onlajn prodavnice, kojom u Sudžouu upravlja 急创速供应链管理（苏州）有限公司. Ako je prodavnica poslala vašu porudžbinu preko JS Express-a, broj počinje sa JSE i završava se sa YQ: nalepite ga u polje iznad. JS Express iznosi pošiljku iz Kine, a kurir u vašoj zemlji je dostavlja: istorija pokazuje USPS, GOFO ili SpeedX u Sjedinjenim Državama, Straightship u Kanadi, Yodel u Velikoj Britaniji, DHL, iMile ili J&T Express u Nemačkoj, Colissimo u Francuskoj i CTT Express u Španiji, kao i FedEx na nekim linijama.

## Broj za praćenje JS Express: kako izgleda

Tovarni listovi JS Express-a sastoje se od JSE, dva slova, deset cifara i YQ — ukupno 17 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, dva slova, deset cifara i YQ: tovarni list JS Express-a. |
| `JSEAA000000000YQ` | Samo devet cifara: nije format JS Express-a. Proverite da li nedostaje cifra. |
| `JXCAA0000000000YQ` | Takođe se završava na YQ, ali počinje sa JXC: broj prevoznika [Juxi Express](carrier:juxi-express). |

Drugi kineski špediteri koriste isti format sa sopstvenim početnim slovima: FEI za 17FEIA, WNB za WanbExpress, SFC za SFC, CJP za CJ Packet. JSE označava JS Express. Razmaci i mala slova nisu važni u Peek-u. Nulu upisanu na mestu drugog od dva slova čita kao O, a slovo O među deset cifara kao nulu. Tragač JS Express-a traži ceo broj: deo broja ne pronalazi ništa.

**Gde ga pronaći.** Prodavnica šalje broj u imejlu o otpremi ili ga navodi na stranici porudžbine. JS Express navodi da blisko sarađuje sa Amazon-om, Walmart-om, Shopify-jem, eBay-om, AliExpress-om, Wish-om i Shopee-jem. Ako ne možete da ga pronađete, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Nema linka za deljenje.** Stranice za praćenje JS Express-a primaju broj u formularu, pa nijedan link ne otvara jednu pošiljku: kopirajte broj. Engleska stranica „Express Query” odgovara odmah; kineska najpre traži slikovni kod (验证码).

## Objašnjenje statusa praćenja JS Express

Stranica JS Express-a navodi svako skeniranje kao vreme, mesto u 【zagradama】 i tekst, najnovije na vrhu sa oznakom „Latest”. Tekstovi su uglavnom na engleskom. Redosledom kojim ih pošiljka dobija:

| JS Express kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Prodavnica je poslala podatke o porudžbini JS Express-u. JS Express još nema pošiljku. | „Label created” |
| `PRE-ADVICE` | Partner ima podatke o pošiljci pre nego što skladište JS Express-a primi pošiljku. | Faza koju je pošiljka već imala |
| `Item has been collected` | Skladište JS Express-a u Kini ima pošiljku: prvo stvarno skeniranje. | „Received by carrier” |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sortirano u JS Express-u u Kini. | „In transit” |
| `Domestic allocation has begun`, `Under domestic allocation` | Još u skladištu JS Express-a u Kini, posle sortiranja i pre polaska. | „In transit” |
| `Waybill Generated for` | Kurir u vašoj zemlji je napravio svoj tovarni list dok je pošiljka još u skladištu JS Express-a u Kini. | „Label created”, ili faza koju je pošiljka već imala, obično „In transit” |
| `Arrive at transit center` | U tranzitnom centru JS Express-a u Kini, između sortiranja i polaska. | „In transit” |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Na izlazu, zatim na aerodromu u Kini. | „In transit” |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Na nekim linijama između prethodna dva: izvozni centar u Kini sortira i pakuje pošiljku, zatim ona stiže u izlaznu luku u Kini. | „In transit” |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Objekat u Kini meri težinu i dimenzije pošiljke i šalje je dalje liniji koja je prevozi avionom. | „In transit” |
| `Start on-site transportation and shipment` | Na aerodromu u Kini nakon dolaska: počela je obrada na licu mesta pre nego što kineska izvozna carina pusti pošiljku. | „In transit” |
| `Released From Export Customs` | Kineska izvozna carina je gotova. Ne carina vaše zemlje. | „In transit” |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Let je poleteo, ponekad uz presedanje i povezani let. | „In transit” |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Sletela u vašu zemlju. NOA je obaveštenje aerodromskog zemaljskog operatera o dolasku. | „In transit” |
| `The customs clearance agent is queuing up to pick up the goods` | Carinski agent u vašoj zemlji čeka u redu na kargo terminalu aerodroma da preuzme pošiljku: ni agent ni carina je još nemaju. | „In transit” |
| `The customs clearance agent has picked up the goods` | Agent je preuzeo pošiljku sa kargo terminala radi uvoznog carinjenja. | „At customs” |
| `The goods have been picked up abroad` | Agent u vašoj zemlji je preuzeo pošiljku sa aerodroma. Nije novo preuzimanje od prodavca. | „In transit” |
| `Customs clearance agent received the shipment in destnation country.` | Carinski agent u vašoj zemlji primio je pošiljku radi uvoznog carinjenja nakon leta. „destnation” je sopstveni pravopis JS Express-a. | „At customs” |
| `Inbound to customs temporary warehouse` | U carinskom skladištu, čeka uvozno carinjenje. | „At customs” |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Carina vaše zemlje ju je propustila. | „In transit” |
| `Depart from the destination distribution center.` | Distributivni centar u vašoj zemlji šalje pošiljku dalje posle carine. | „In transit” |
| `In transit, it's progressing through post network` | Pošta u vašoj zemlji prenosi pošiljku kroz svoju mrežu pre dostavne rute. | „In transit” |
| `collection by overseas warehouse` | Skladište JS Express-a u vašoj zemlji primilo je pošiljku posle carine. | „In transit” |
| `Load cargo overseas`, `Vehicles depart from` | To skladište utovara pošiljku za kurira, zatim vozilo polazi iz mesta prikazanog uz skeniranje. | „In transit” |
| `Delivery to local courier`, `Last Mile Delivery` | Predato kuriru koji dostavlja u vašoj zemlji, pre njegovog prvog skeniranja. Još nije isporučeno vama. | „In transit” |
| `Delivery in progress` | Na nekim rutama: prevoznik u vašoj zemlji ima pošiljku nakon dolaska u stanicu i pre dostavne rute. Uprkos rečima, još nije na dostavi. | „In transit” |
| `到达待取` | Sopstveni status JS Express-a na kineskom: stiglo, čeka preuzimanje. Mesto je samo država. | „Ready for pickup” |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | Sopstveno obaveštenje JS Express-a nakon neuspele dostave kurira: adresa je nejasna ili pogrešna. Traži da kontaktirate lokalnu kancelariju čiji telefon prikazuje stranica JS Express-a; Peek izostavlja brojeve telefona. | „Needs attention” |

**Skeniranja kurira.** Posle `Delivery to local courier` istorija se nastavlja rečima kurira. U SAD, USPS: `Accepted at USPS Origin Facility` ili `Accepted at USPS Facility` (prvo skeniranje, ne nova pošiljka), `Out for Delivery`, `Delivered, Front Door/Porch`. Skeniranja SpeedX-a dolaze bez njegovog imena: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` i `Processing at Designated Facility`, sva „In transit”. Bez imena dolaze i skeniranja drugog američkog partnera: `Arrived at Origin Hub` (prvo čvorište kod aerodroma dolaska), `Departed Destination Hub` i `Arrived At Warehouse` (skladište poslednje milje pre dostavne rute), sva „In transit”. U Kanadi, Straightship-ovo `Package is received at a Straightship station`, zatim `Package will be delivered before 9:00pm`, vozačeva ruta tog dana („Out for delivery”: sledi isporuka ili pokušaj), i `Delivered` sa gradom u zagradama. U Nemačkoj, DHL-ova na engleskom i ponekad sa tačkom na kraju: `The instruction data for this shipment have been provided by the sender to DHL electronically`, njegov zapis podataka o pošiljci („Label created”, ili „In transit” ako je prethodilo skeniranje), zatim `The shipment is in transit to DHL` („In transit”); manja pošiljka može dobiti i nemačko `Die Sendung wurde im Briefzentrum bearbeitet.` iz DHL-ovog centra za pisma („In transit”). Vozač iMile-a može završiti rutu sa `Route not completed` („Delivery attempted”). Redovi J&T Express Germany dolaze na nemačkom sa mestima u zagradama 【】: `【】【】Ihr Sendung wurde abgeholt.` je njegovo prvo skeniranje kad preuzme pošiljku posle leta i carine; slede `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (napustila jedno mesto za sledeće) i `【】Die Sendung ist bei【】 angekommen.` (u čvorištu ili dostavnom depou pre rute), svi „In transit”. Gde dostavlja FedEx, `Shipment information sent to FedEx` je njegova nalepnica upisana pre nego što skladište JS Express-a primi pošiljku („Label created”); slede `Arrived at FedEx location`, `Left FedEx origin facility` i `On the way` („In transit”). U Mađarskoj slede kurirova `Arrived to HU HUB`, `Linehaul Transit` (prevoz iz čvorišta do sortirnog centra) i `Shipment arrived to sorting centre / Shipment in the sorting centre`, sva „In transit”. U Španiji špansko `Enviado` prevoznika CTT Express znači da je poslao pošiljku dalje nakon prijema i pre dostavne rute („In transit”).

**Kurir bez imena.** Na nekim linijama JS Express prenosi skeniranja dostavnog kurira velikim slovima bez navođenja kurira ili njegove zemlje. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` i `SHIPMENT PROCESSED` znače da je čvorište kurira primilo pošiljku, a `DEPARTED FROM DEPOT` da napušta čvorište prema dostavnom depou, sva „In transit”. `RECEIVED AT LOCAL DEPOT` je taj depo pre svake rute i ponovo posle propuštene: sopstveni depo kurira, ne mesto za preuzimanje, pa Peek zadržava status prethodnog reda. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` i `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` su neuspele dostave („Delivery attempted”). Kod trećeg pokušaja kurir traži da zakažete dostavu; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` tada znači da je pošiljka na putu ka dostavi koju ste ugovorili („In transit”). `DELIVERY EXCEPTION` je problem u čvorištu kurira pre rute, a `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION`, posle `ARRIVE AT THE WAREHOUSE` („In transit”), znači da kurir drži pošiljku dok podaci ne budu potvrđeni: Peek oba prikazuje kao „Needs attention”. Ako Peek ne prikazuje broj kurira, pitajte prodavca ko dostavlja i šta kuriru treba.

**Redovi koji nisu skeniranja.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS-ovo `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` i, u evropskom čvorištu, `Shipment Data Uploaded` pa `Processed` jesu partnerski zapisi podataka o pošiljci, ponekad danima pre nego što primi pošiljku. `Consignee Contacted`, upisan u trenutku kada dostavni kurir beleži neuspelu dostavu, jeste njegov poziv ili poruka vama: ni on ne menja status.

**Vremena van redosleda.** Vremena nemaju vremensku zonu i mešaju satove: pekinško vreme u Kini, lokalno vreme na aerodromima i kod većine kurira i UTC za Straightship, satima ispred kanadskih satova. Pratite redosled redova, a ne vremena. U Peek-u nemački redovi J&T Express Germany prikazuju vremena koja daje sopstveni tragač J&T Express Germany.

## Ko dostavlja JS Express pošiljke

**Sjedinjene Države.** Istorija JS Express-a pokazuje dostavu preko [USPS-a](carrier:usps) sa njegovim skeniranjima do isporuke, ili [GOFO-a](carrier:gofo) sa njegovim skeniranjima od sortirnog centra do dostavne rute, ili [SpeedX-a](carrier:speedx), čija ga skeniranja ne imenuju. Kada USPS primi pošiljku, prihvata zahtev za potragu Missing Mail od pošiljaoca ili primaoca, od 7 dana nakon slanja.

**Kanada.** Kanadski kurir [Straightship](carrier:straightship) dostavlja neke pošiljke JS Express-a; njegova skeniranja vide se u istoriji JS Express-a.

**Nemačka, Francuska i Španija.** Evropska linija JS Express-a pokriva zemlje kao što su Velika Britanija, Francuska, Nemačka, Italija, Španija, Švajcarska i Danska, mada ne i neke udaljene poštanske brojeve. Za Nemačku JS Express navodi DPD i druge kurire za poslednju milju i kaže da se više od 98 % pošiljki dostavlja u roku od 8 radnih dana; tamo je istorija pokazala skeniranja [DHL Paketa](carrier:dhl), [iMile-a](carrier:imile) iz nemačkog centra i [J&T Express Germany](carrier:j-and-t-de) na nemačkom. U Francuskoj je pokazala skeniranja [Colissima](carrier:la-poste) na francuskom, a u Španiji [CTT Express-a](carrier:ctt-express).

**Velika Britanija, Irska, Australija i drugde.** Na nekim linijama istorija pokazuje skeniranja [FedEx-a](carrier:fedex). U Velikoj Britaniji istorija JS Express-a pokazuje skeniranja Yodel-a; dva od njih, `DESPATCHED AND ON ROUTE TO YODEL` i `PARCEL PICKED UP`, stižu dok je pošiljka još u skladištu JS Express-a u Kini. Za Australiju JS Express navodi Australia Post i Fastway, sada [Aramex Australia](carrier:aramex-au), ispod 4 kg, i DPEX iznad. Zapis JS Express-a može da sadrži broj lokalnog kurira, ali ne i naziv, a stranica JS Express-a ne prikazuje nijedno. Peek navodi kurira kada taj broj odgovara jednom prevozniku u vašoj zemlji i pita poštu vaše zemlje za [prijemni broj pošiljke](guide:tracking-number-formats) (dva slova, devet cifara, dva slova); više ispod. Ako Peek ne navede kurira, pitajte prodavca ko dostavlja.

Pokušaji dostave, obaveštenja i mesta za preuzimanje prate pravila lokalnog kurira: JS Express ne objavljuje nijedna. Red `到达待取` navodi samo zemlju, pa proverite praćenje kurira ili pitajte prodavca gde pošiljka čeka.

## JS Express pošiljka ne stiže ili je praćenje zastalo

**„未获取到任何数据,请提供有效单号!”** Engleska stranica JS Express-a ovako na kineskom odgovara na nepoznat broj: „podaci nisu pronađeni, unesite važeći broj tovarnog lista”. `No track data for now!` znači da još nema skeniranja. Peek za oba prikazuje „Waiting for JS Express” i nastavlja da proverava. Ako JS Express ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Proverite broj znak po znak; ako posle nekoliko dana nema ničeg, pitajte prodavca da li je pošiljka poslata.

**Zastoj na `Electronic notification of order creation received.`** JS Express još nije preuzeo pošiljku. Pitajte prodavnicu kada je predata.

**Zastoj na `Inbound to customs temporary warehouse`.** Čeka carinu vaše zemlje. Na nekim rutama redovi glase `Start Custom clearance Process`, zatim `customs clearance completed`; raniji `Under customs clearance, please wait patiently.` jeste kineska izvozna carina na polaznom aerodromu, pa Peek za njega prikazuje „In transit”. JS Express prodaje evropsku liniju i standardnu američku liniju sa plaćenim carinama (DDP): uvozne poreze naplaćuje prodavnici unapred, pa na tim linijama ne bi trebalo da plaćate. Ako kurir zatraži uplatu, proverite sa prodavcem pre plaćanja. U EU se od 1. novembra 2026. plaća naknada za obradu od €2 po vrsti proizvoda; plaća je prodavac ili dostavna kompanija i može je preneti na vas. Pogledajte [pošiljke zadržane na carini](guide:customs); ako pošiljka ostane tamo danima, javite prodavcu. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Ništa posle `Delivery to local courier`.** Lokalni kurir je ima. Ako Peek prikazuje broj kurira, potražite ga na njegovom praćenju; ako ne, pitajte prodavca ko dostavlja.

**Isporučeno, ali ništa nije stiglo.** Prvo pitajte lokalnog kurira (USPS u SAD), zatim prodavca. Na svojoj američkoj liniji JS Express pomaže da se proveri isporuka koju kurir prikazuje a vi je niste dobili, ali za to ne plaća odštetu, pa odlučuju pravila prodavca. Pogledajte [označeno kao isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili vraćeno.** Prodavac je klijent JS Express-a. Prema uslovima JS Express-a klijent podnosi pisani zahtev u roku od 30 dana od prijema pošiljke u JS Express-u, a zahteve za osigurane pošiljke preko sopstvenog naloga. Tražite zato od prodavnice ili platforme povraćaj novca ili novu pošiljku bez odlaganja. Pošiljka koja ne može da se isporuči (niko kod kuće, odbijena, pogrešna adresa, carina) šalje se nazad uz naknadu ako pošiljalac zatraži ili se uništava; na američkoj liniji JS Express vraćenu pošiljku niti vraća u Kinu niti ponovo šalje. Na nekim rutama `Refused` pa `Returned` znače da je pošiljka odbijena na dostavnoj ruti i vraćena u sortirni centar kurira, još ne prodavcu: Peek prikazuje „Needs attention”. Pogledajte [izgubljene pošiljke](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt telefon i korisnička podrška JS Express

Prema kineskoj stranici za kontakt JS Express-a pročitanoj 30. oktobra 2026. navedeno je sledeće. Engleska stranica za kontakt je starija i još daje druge brojeve i adrese.

- **Dežurna linija**: 400-0353-518, kineski servisni broj naveden i za međunarodne upite. JS Express ne objavljuje radno vreme i ne kaže da li radi iz inostranstva.
- **QQ i WeChat**: poslovni QQ 4000353518 i zvanični WeChat nalog js-express.
- **Žalbe**: obrazac na engleskoj stranici za žalbe i ista dežurna linija.
- **Kancelarije**: sedište i skladište u Sudžouu, dodatna skladišta širom Kine, kao i kancelarije njegove mreže u Hongkongu i u Volnatu u Kaliforniji. Jedini telefon američke kancelarije je kineska dežurna linija.

Reklamacije JS Express-a idu preko prodavca koji je rezervisao pošiljku. Za porudžbinu pitajte prodavca; za samu dostavu lokalnog kurira.

## Praćenje JS Express pošiljke pomoću aplikacije Peek

[Peek](/) prepoznaje broj JS Express-a po njegovom obliku — JSE, dva slova, deset cifara i YQ, koji ne koristi nijedan drugi prevoznik u njegovom katalogu — i po njemu pita tragač JS Express-a. Ako imate samo broj lokalnog kurira, nalepite njega: Peek prati više od 5.500 prevoznika.

Peek prikazuje istoriju engleske stranice JS Express-a, svako skeniranje sa mestom i zemlju odredišta koju ta stranica izostavlja. `到达待取` se prikazuje kao „Arrived, awaiting collection”. Brojevi telefona se uklanjaju; ime potpisnika se čuva. Peek izostavlja fotografije isporuke i broj porudžbine prodavnice koje zapis JS Express-a može da sadrži. Kao očekivanu dostavu prikazuje dan procene JS Express-a; čim je pošiljka na dostavi, uključujući Straightship-ovo `Package will be delivered before 9:00pm`, dan se ne prikazuje jer „Out for delivery” već znači danas. Redovi koji nisu skeniranja ne menjaju status.

Peek čita redove u Kini po pekinškom vremenu, Straightship-ove po UTC-u i nemačke redove J&T Express Germany po pomaku koji svaki red navodi, ostalima određuje sat na osnovu mesta ili odredišta i sve ih prikazuje u vremenskoj zoni vašeg uređaja, najnovije prve.

Kada broj kurira odgovara jednom prevozniku koji radi u vašoj zemlji, kao USPS barkod u SAD ili Straightship broj u Kanadi, Peek prikazuje „Delivery with” tog prevoznika sa njegovim brojem i pita i njega; međunarodni prijemni broj pošiljke ide pošti vaše zemlje. Dok taj prevoznik ima samo najavu pošiljke bez sopstvenog skeniranja, umesto toga prikazuje „Announced to …, not received yet”. Čim taj prevoznik pokaže skeniranje barem jednako novo kao poslednje JS Express-ovo, Peek prati pošiljku tamo, prikazuje oba broja i čuva skeniranja JS Express-a. Dotle ostaje kod JS Express-a, čija istorija često prenosi i skeniranja kurira.

Dok vam je pošiljka otvorena ili na dan isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a do svaka 2 minuta (svakih 5 kada mora da otvori praćenje JS Express-a u pregledaču) od 6 ujutru po lokalnom vremenu na dan kada pošiljka krene na dostavu, dok sopstveni tragač JS Express-a odgovara; inače na sat vremena. Preko servisa za praćenje proverava na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan isporuke pod istim uslovom. Kada drugi prevoznik preuzme dostavu, Peek prati ritam dostavnog prevoznika. Sa brojem SpeedX-a za pošiljku za SAD Peek može da je prati na [SpeedX-u](carrier:speedx). Posle dva dana bez vesti (12 sati dok pošiljka još prikazuje „Label created” ili „Received by carrier”) Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez vesti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skeniranju, samo o važnim koracima (carina, problemi, „Ready for pickup”, na dostavi, isporuka i povrat) ili „Delivery only”. Peek ne može da kontaktira JS Express ni prodavca umesto vas.

## Pitanja o praćenju JS Express pošiljki

### Šta je JS Express (急速国际)?

Kineska logistička kompanija za prekogranične onlajn prodavce, kojom upravlja 急创速供应链管理（苏州）有限公司. Navodi da je počela u Hongkongu 2010. i otvorila bazu u Sudžouu 2011. godine.

### Gde mogu da pratim JS Express pošiljku?

U polju iznad ili na engleskoj stranici „Express Query” JS Express-a na js-exp.com. Njegova kineska stranica najpre traži slikovni kod.

### Šta znači 未获取到任何数据 na praćenju JS Express-a?

„Podaci nisu pronađeni”: tragač JS Express-a ne poznaje broj zbog greške u kucanju ili zato što ga JS Express još nije primio. Proverite ga kod prodavca.

### Ko dostavlja JS Express pošiljke u mojoj zemlji?

Kurir u vašoj zemlji. Istorija JS Express-a pokazuje dostavu preko USPS-a, GOFO-a ili SpeedX-a u SAD, Straightship-a u Kanadi, Yodel-a u Velikoj Britaniji, DHL-a, iMile-a ili J&T Express-a u Nemačkoj, Colissima u Francuskoj i CTT Express-a u Španiji, kao i FedEx-a na nekim linijama. Drugde pitajte prodavca koja kompanija dostavlja.

### Koga da kontaktiram zbog nestale JS Express pošiljke?

Prodavca kod kog ste naručili: on je rezervisao pošiljku kod JS Express-a i podnosi reklamacije. Dežurna linija JS Express-a, 400-0353-518, je kineski broj.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – kompanija koja upravlja uslugom
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Sudžou 2011, prekogranična e-trgovina
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Sudžou 2011, ogranci, platforme
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – engleski tragač, šta prikazuje, odgovori
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – slikovni kod
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – reklamacije klijenata, 30 dana, neisporučive pošiljke
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dana od prijema u JS Express-u, zahtevi sa naloga klijenta
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – obrazac, dežurna linija
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – dežurna linija, QQ, WeChat, stariji brojevi i adrese
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – dežurna linija za međunarodne upite, QQ, WeChat, kancelarije
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – linija za Nemačku: DPD i drugi, preko 98 % u roku od 8 radnih dana; linija za Australiju: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – plaćene carine (DDP), povrati se niti vraćaju u Kinu niti ponovo šalju, isporučeno ali nije primljeno
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – zemlje, plaćene carine (DDP), udaljeni poštanski brojevi
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway je postao Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 po vrsti proizvoda od 1. novembra 2026, plaća prodavac ili dostavna kompanija, može se preneti
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – pošiljaoci ili primaoci, od 7 dana
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, tekstovi skeniranja i faze, satovi (nemački redovi J&T Express Germany po navedenom pomaku od 9. novembra), skeniranja USPS-a, GOFO-a, SpeedX-a, Straightship-a, Yodel-a, DHL-a, iMile-a, J&T Express Germany, FedEx-a, Colissima i CTT Express-a, skeniranja neimenovanog kurira iz čvorišta, depoa, neuspele dostave, preusmeravanja i izuzetka, skeniranja čvorišta neimenovanog američkog partnera, nemački centri iMile-a, rezervno čitanje u pregledaču, carina, odbijanja i povrati, broj kurira, šta Peek prikazuje i kako predaje pošiljku
:::
