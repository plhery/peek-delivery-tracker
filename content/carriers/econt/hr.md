---
title: Praćenje Econt pošiljki: broj pošiljke, statusi i uredi
description: Pratite Econt paket u Bugarskoj: gdje pronaći broj pošiljke, što znače engleski statusi Econta, uredi, Econtomati, reklamacije i kontakti.
slug: econt-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-25
---

Econt Express je bugarski kurir, osnovan 1993. godine, koji dostavlja na vaša vrata, u svoje urede i u paketomate Econtomat. Pratite paket putem „Track a shipment“ na [econt.com](https://www.econt.com/en/services/track-shipment), putem poveznice u Econtovu e-mailu ili SMS-u, ili lijepljenjem broja pošiljke u polje iznad. Broj dolazi iz Econtove obavijesti ili e-maila trgovine o otpremi.

## Econt broj za praćenje: gdje ga pronaći

Econt ga naziva brojem pošiljke (shipment number) ili brojem tovarnog lista (waybill number). Econtovi e-mailovi i SMS-ovi sadrže poveznicu koja otvara praćenje; SMS je opcija koju plaća pošiljatelj, pa ga ne dobiva svaki paket. Nema poruke? Pitajte trgovinu ili pogledajte [gdje još pronaći broj za praćenje](guide:find-tracking-number).

Econt ne objavljuje format, ali ogledni brojevi tovarnih listova u njegovu XML priručniku za integraciju imaju 13 znamenki, a i Peek čita Econtove brojeve pošiljki kao 13 znamenki, poput izmišljenog `1048291057364`.

Trinaest znamenki odgovara i drugim dostavljačima, među njima [DPD France](carrier:dpd-fr), ukrajinskoj [Ukrposhti](carrier:ukrposhta) i rumunjskom [FAN Courieru](carrier:fan-courier), pa provjerite kojeg dostavljača navodi e-mail trgovine ili SMS.

## Što znače Econtovi statusi praćenja

econt.com otvara se na bugarskom, uz prekidač na engleski. Ovo su Econtove oznake skeniranja na engleskom, onako kako ih Peek čita, redoslijedom kojim ih paket prolazi.

| Econtov status | Što to znači za vas |
| --- | --- |
| `Awaiting delivery to Econt` | Pošiljatelj je [izradio naljepnicu](guide:tracking-statuses), ali još nije predao paket. |
| `Submitted to courier` | Prvo na popisu: kurir ga je preuzeo od pošiljatelja. Kasnije: na dostavi je. |
| `Arrival at an office` | Stigao je u Econtov ured ili logistički centar naveden pokraj njega, moguće vaš ured za preuzimanje. |
| `Received by line-haul` | Na magistralnoj je liniji između centara; mjesto pokazuje rutu od grada do grada. |
| `Change delivery terms` | Netko je promijenio dostavu, na primjer ured. Paket se nije pomaknuo. |
| `Shipment forwarding` | Prosljeđuje se na drugo mjesto. |
| `Failed delivery` | Kurir nije mogao dostaviti i vratio ga je u ured. |
| `Delivered` | Dostavljeno vama ili preuzeto. |
| `Delivery return` | Vraća se pošiljatelju. |
| `Shipment destruction` | Paket se uništava; Peek prikazuje „Needs attention“. Pitajte trgovinu ili Econt. |
| `Return receipt: Delivered` | Potpisana povratnica stigla je pošiljatelju; ne govori ništa novo o vašem paketu. |

`Submitted to courier` je redak koji zbunjuje: iste riječi znače preuzimanje na početku i završnu dostavu na kraju, pa pročitajte što je bilo prije toga. `Failed delivery` navodi razlog u zagradama. Redak `Change delivery terms` navodi što se promijenilo.

Na bugarskoj stranici sažetak glasi `В офис` kada paket čeka u uredu (spreman za preuzimanje čim Econt navede ured koji ga čuva) i `Доставена` kada je dostavljen. `Information` je bilješka bez koraka.

## Econt dostava, uredi i Econtomati

**Na vrata**, unutar grada, Econt dostavlja na adresu do 18:00 sljedećeg radnog dana; drugdje prema vlastitom rasporedu. E-mail ili SMS obavještava vas gdje je paket i koji ured ili kurir ga ima. Pošiljatelj može naručiti vremenski okvir dostave ili, uz naknadu, subotnju dostavu.

**U uredu**, paket poslan za sljedeći radni dan ondje je rano ujutro, čim ured otvori. Econt naplaćuje dnevnu naknadu za ležarinu nakon što paket čeka više od sedam dana.

**Na Econtomatu**, otvorenom 24/7: odaberite „Receive a shipment“, skenirajte QR kod ili unesite dva PIN koda, platite karticom u aplikaciji Econt ako ima što za platiti i izvadite paket iz otvorenog pretinca. Econtomati primaju pakete do 61 x 44 x 37 cm.

**Promjena dostave.** Econt navodi da u bilo kojem trenutku možete promijeniti primatelja, mjesto i vrijeme dostave: telefonom, putem obavijesti e-poštom ili u svom profilu e-Econt. Opcije uključuju drugi ured, adresu, grad ili dan, ili ostavljanje kod susjeda.

**Provjera robe.** Econtov cjenik ima tri besplatne opcije koje pošiljatelj može dodati za vas: Review, Review and Test te Review, Test and Select.

## Econt paket kasni, izgubljen je ili oštećen

Econt navodi sljedeći radni dan za mjesta s Econtovim uredom, do tri radna dana za mjesta bez njega i jedan do dva radna dana iz Econtomata, ovisno o tome kada je paket poslan. Nema kretanja danima? Pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating), a zatim pitajte Econt ili trgovinu.

**Oštećen, nestao ili izgubljen.** Podnesite reklamaciju putem „I want to file a claim“ na Econtovoj stranici korisničke službe i obavijestite trgovinu.

## Econt kontakt broj i korisnička služba

Econtovi kanali, na njegovoj [stranici korisničke službe](https://www.econt.com/en/client-center):

- **Iz Bugarske ili Grčke:** 0 7001 7300, po cijeni lokalnog poziva ili prema vašoj tarifi.
- **Iz drugih zemalja:** +359 88 565 43 21, prema vašoj tarifi.
- **Chat** s „Ask Ena“.
- **Uredi** i njihovo radno vrijeme putem tražilice ureda na istoj stranici.

## Praćenje Econt paketa uz Peek

[Peek](/) ne može prepoznati Econtov paket po njegovih 13 znamenki: nudi ih drugim dostavljačima, poput Ukrposhte, a zajedno s njima pita i Econt kada broj dodate na web-stranici iz Bugarske ili u aplikaciji na telefonu čija je regija Bugarska. Od bilo kuda drugdje Peek pita Econt zadnji, nakon što ostali dostavljači i servisi za praćenje nisu pronašli broj. Ako broj upišete u polje na ovoj stranici, Peek prvo pita Econt, gdje god se nalazili. Ako ga nijedan ne poznaje, vidjet ćete „not found yet · Peek keeps checking“: odaberite „Econt“ pomoću „Change“. Ili zalijepite poveznicu econt.com s `/services/track-shipment/`, `/tracking/` ili `/tracking/?num=` i brojem, što odmah upućuje na Econt.

Zatim prikazuje vlastiti status, određen iz Econtova sažetka kada on utvrđuje status, povijest s uredom svakog skeniranja u uredu na karti (ured koji Econt navodi na bugarskom prikazuje se kao njegov grad ondje gdje ga Peek može smjestiti) i vrijeme dostave. Dok paket čeka, prikazuje naziv Econtova ureda koji ga čuva. Peek ne prikazuje očekivani dan dostave ni težinu za pakete Econt. Broj paketa te reference pošiljatelja i narudžbe izostavljeni su; ime primatelja prikazuje se osobi koja je dodala paket kao „Recipient“, a podijeljena poveznica paketa ga skriva.

Skeniranja zadržavaju gornje engleske oznake; dostava koju Econt potpiše imenom prikazuje se kao `Delivered: <name>` osobi koja je dodala paket, a Peekovim vlastitim riječima bez imena ili na podijeljenoj poveznici; retci `Return receipt: …` ne mijenjaju ništa. Vremena se čitaju kao sofijsko vrijeme. Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, provjerava do svakih 10 minuta, ili svake 2 minute od 6:00 po sofijskom vremenu na dan kada Econt skenira paket na dostavu, dok god vlastito praćenje Econta odgovara (samo putem servisa za praćenje svaki sat, svaka 3 sata nakon dana bez novosti i do svakih 15 minuta taj dan); inače svaki sat. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Može vas obavještavati o svakom skeniranju, važnim koracima ili samo na dan dostave. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“), Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi.

## Pitanja o praćenju Econta

### Mogu li vidjeti praćenje Econta na engleskom?

U Peeku da: prikazuje skeniranja Econta s engleskim oznakama iz gornje tablice. econt.com također ima englesku verziju s „Track a shipment“.

### Koliko dugo traje dostava Econtom?

U Bugarskoj sljedeći radni dan ondje gdje mjesto ima Econtov ured, do tri radna dana ondje gdje ga nema i jedan do dva radna dana iz Econtomata, ovisno o tome kada je poslan, navodi Econt.

### Kako pratiti Econt paket prema broju tovarnog lista?

Zalijepite broj u polje iznad i odaberite „Econt“ pomoću „Change“: Peek ne može prepoznati Econt samo po znamenkama. Ili ga unesite pod „Track a shipment“ na econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – „Track a shipment“ na engleskoj stranici
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bugarska stranica i oznake
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – osnovan 1993., Bugarska
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefoni i cijena poziva, Ask Ena, uredi, „I want to file a claim“
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – sljedeći radni dan, vremena dostave, vremenski okviri, subota, ležarina, promjene, obavijesti, opcije pregleda
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, dimenzije, kako preuzeti
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – poveznica za praćenje u obavijestima
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – susjed, prosljeđivanje, odabir ureda
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-znamenkasti ogledni brojevi tovarnih listova
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek čita
:::
