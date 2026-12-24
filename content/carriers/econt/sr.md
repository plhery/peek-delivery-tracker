---
title: Praćenje Econt pošiljki: broj pošiljke, statusi i poslovnice
description: Pratite Econt paket u Bugarskoj: gde pronaći broj pošiljke, šta znače engleski statusi Econta, poslovnice, Econtomati, reklamacije i kontakti.
slug: econt-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-25
---

Econt Express je bugarski kurir, osnovan 1993. godine, koji dostavlja na vaša vrata, u svoje poslovnice i u paketomate Econtomat. Pratite paket putem „Track a shipment” na [econt.com](https://www.econt.com/en/services/track-shipment), putem linka u Econtovom mejlu ili SMS-u, ili lepljenjem broja pošiljke u polje iznad. Broj dolazi iz Econtovog obaveštenja ili mejla prodavnice o otpremi.

## Econt broj za praćenje: gde ga pronaći

Econt ga naziva brojem pošiljke (shipment number) ili brojem tovarnog lista (waybill number). Econtovi mejlovi i SMS-ovi sadrže link koji otvara praćenje; SMS je opcija koju plaća pošiljalac, pa ga ne dobija svaki paket. Nema poruke? Pitajte prodavnicu ili pogledajte [gde još pronaći broj za praćenje](guide:find-tracking-number).

Econt ne objavljuje format, ali ogledni brojevi tovarnih listova u njegovom XML priručniku za integraciju imaju 13 cifara, a i Peek čita Econtove brojeve pošiljki kao 13 cifara, poput izmišljenog `1048291057364`.

Trinaest cifara odgovara i drugim kuririma, među njima [DPD France](carrier:dpd-fr), ukrajinskoj [Ukrposhti](carrier:ukrposhta) i rumunskom [FAN Courieru](carrier:fan-courier), pa proverite kojeg kurira navodi mejl prodavnice ili SMS.

## Šta znače Econtovi statusi praćenja

econt.com se otvara na bugarskom, uz prebacivanje na engleski. Ovo su Econtove oznake skeniranja na engleskom, onako kako ih Peek čita, redosledom kojim ih paket prolazi.

| Econtov status | Šta to znači za vas |
| --- | --- |
| `Awaiting delivery to Econt` | Pošiljalac je [napravio nalepnicu](guide:tracking-statuses), ali još nije predao paket. |
| `Submitted to courier` | Prvo na listi: kurir ga je preuzeo od pošiljaoca. Kasnije: na dostavi je. |
| `Arrival at an office` | Stigao je u Econtovu poslovnicu ili logistički centar naveden pored, moguće vašu poslovnicu za preuzimanje. |
| `Received by line-haul` | Na magistralnoj je liniji između centara; mesto pokazuje rutu od grada do grada. |
| `Change delivery terms` | Neko je promenio dostavu, na primer poslovnicu. Paket se nije pomerio. |
| `Shipment forwarding` | Prosleđuje se na drugo mesto. |
| `Failed delivery` | Kurir nije mogao da dostavi i vratio ga je u poslovnicu. |
| `Delivered` | Dostavljeno vama ili preuzeto. |
| `Delivery return` | Vraća se pošiljaocu. |
| `Shipment destruction` | Paket se uništava; Peek prikazuje „Needs attention”. Pitajte prodavnicu ili Econt. |
| `Return receipt: Delivered` | Potpisana povratnica stigla je pošiljaocu; ne govori ništa novo o vašem paketu. |

`Submitted to courier` je red koji zbunjuje: iste reči znače preuzimanje na početku i završnu dostavu na kraju, pa pročitajte šta je bilo pre toga. `Failed delivery` navodi razlog u zagradama. Red `Change delivery terms` navodi šta se promenilo.

Na bugarskoj stranici sažetak glasi `В офис` kada paket čeka u poslovnici (spreman za preuzimanje čim Econt navede poslovnicu koja ga čuva) i `Доставена` kada je dostavljen. `Information` je beleška bez koraka.

## Econt dostava, poslovnice i Econtomati

**Na vrata**, unutar grada, Econt dostavlja na adresu do 18:00 sledećeg radnog dana; drugde prema sopstvenom rasporedu. Mejl ili SMS obaveštava vas gde je paket i koja poslovnica ili kurir ga ima. Pošiljalac može da poruči vremenski okvir dostave ili, uz naknadu, subotnju dostavu.

**U poslovnici**, paket poslat za sledeći radni dan tamo je rano ujutru, čim se poslovnica otvori. Econt naplaćuje dnevnu naknadu za ležarinu nakon što paket čeka više od sedam dana.

**Na Econtomatu**, otvorenom 24/7: izaberite „Receive a shipment”, skenirajte QR kod ili unesite dva PIN koda, platite karticom u aplikaciji Econt ako ima šta da se plati i izvadite paket iz otvorenog pretinca. Econtomati primaju pakete do 61 x 44 x 37 cm.

**Promena dostave.** Econt navodi da u bilo kom trenutku možete promeniti primaoca, mesto i vreme dostave: telefonom, putem obaveštenja mejlom ili u svom profilu e-Econt. Opcije uključuju drugu poslovnicu, adresu, grad ili dan, ili ostavljanje kod komšije.

**Provera robe.** Econtov cenovnik ima tri besplatne opcije koje pošiljalac može da doda za vas: Review, Review and Test i Review, Test and Select.

## Econt paket kasni, izgubljen je ili oštećen

Econt navodi sledeći radni dan za mesta sa Econtovom poslovnicom, do tri radna dana za mesta bez nje i jedan do dva radna dana iz Econtomata, u zavisnosti od toga kada je paket poslat. Nema kretanja danima? Pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating), a zatim pitajte Econt ili prodavnicu.

**Oštećen, nestao ili izgubljen.** Podnesite reklamaciju putem „I want to file a claim” na Econtovoj stranici korisničke službe i obavestite prodavnicu.

## Econt kontakt broj i korisnička služba

Econtovi kanali, na njegovoj [stranici korisničke službe](https://www.econt.com/en/client-center):

- **Iz Bugarske ili Grčke:** 0 7001 7300, po ceni lokalnog poziva ili prema vašoj tarifi.
- **Iz drugih zemalja:** +359 88 565 43 21, prema vašoj tarifi.
- **Čet** sa „Ask Ena”.
- **Poslovnice** i njihovo radno vreme putem pretrage poslovnica na istoj stranici.

## Praćenje Econt paketa uz Peek

[Peek](/) ne može da prepozna Econtov paket po njegovih 13 cifara: nudi ih drugim kuririma, poput Ukrposhte, a zajedno s njima pita i Econt kada broj dodate na veb-sajtu iz Bugarske ili u aplikaciji na telefonu čiji je region Bugarska. Od bilo kuda drugde Peek pita Econt poslednji, nakon što ostali kuriri i servisi za praćenje nisu pronašli broj. Ako broj unesete u polje na ovoj stranici, Peek prvo pita Econt, gde god da se nalazite. Ako ga nijedan ne poznaje, videćete „not found yet · Peek keeps checking”: izaberite „Econt” pomoću „Change”. Ili nalepite link econt.com sa `/services/track-shipment/`, `/tracking/` ili `/tracking/?num=` i brojem, što odmah upućuje na Econt.

Zatim prikazuje sopstveni status, određen iz Econtovog sažetka kada on utvrđuje status, istoriju sa poslovnicom svakog skeniranja u poslovnici na mapi (poslovnica koju Econt navodi na bugarskom prikazuje se kao njen grad tamo gde Peek može da je smesti) i vreme dostave. Dok paket čeka, prikazuje naziv Econtove poslovnice koja ga čuva. Peek ne prikazuje očekivani dan dostave ni težinu za pakete Econt. Broj paketa i reference pošiljaoca i porudžbine su izostavljeni; ime primaoca prikazuje se osobi koja je dodala paket kao „Recipient”, a podeljeni link paketa ga skriva.

Skeniranja zadržavaju gornje engleske oznake; dostava koju Econt potpiše imenom prikazuje se kao `Delivered: <name>` osobi koja je dodala paket, a Peekovim sopstvenim rečima bez imena ili na podeljenom linku; redovi `Return receipt: …` ne menjaju ništa. Vremena se čitaju kao sofijsko vreme. Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, proverava do svakih 10 minuta, ili na svaka 2 minuta od 6:00 po sofijskom vremenu na dan kada Econt skenira paket na dostavu, dokle god sopstveno praćenje Econta odgovara (samo putem servisa za praćenje na sat vremena, svaka 3 sata posle dana bez novosti i do svakih 15 minuta tog dana); inače na sat vremena. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Može da vas obaveštava o svakom skeniranju, važnim koracima ili samo na dan dostave. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”), Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi.

## Pitanja o praćenju Econta

### Mogu li da vidim praćenje Econta na engleskom?

U Peeku da: prikazuje skeniranja Econta sa engleskim oznakama iz gornje tabele. econt.com takođe ima englesku verziju sa „Track a shipment”.

### Koliko dugo traje dostava Econtom?

U Bugarskoj sledeći radni dan tamo gde mesto ima Econtovu poslovnicu, do tri radna dana tamo gde je nema i jedan do dva radna dana iz Econtomata, u zavisnosti od toga kada je poslat, navodi Econt.

### Kako pratiti Econt paket prema broju tovarnog lista?

Nalepite broj u polje iznad i izaberite „Econt” pomoću „Change”: Peek ne može da prepozna Econt samo po ciframa. Ili ga unesite pod „Track a shipment” na econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – „Track a shipment” na engleskoj stranici
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bugarska stranica i oznake
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – osnovan 1993., Bugarska
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefoni i cena poziva, Ask Ena, poslovnice, „I want to file a claim”
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – sledeći radni dan, vremena dostave, vremenski okviri, subota, ležarina, promene, obaveštenja, opcije pregleda
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, dimenzije, kako preuzeti
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – link za praćenje u obaveštenjima
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – komšija, prosleđivanje, izbor poslovnice
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-cifreni ogledni brojevi tovarnih listova
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek čita
:::
