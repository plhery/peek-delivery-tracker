---
title: CNE Express praćenje: 3A5V brojevi, statusi i kontakt
description: Pratite CNE Express (递一物流) paket iz Kine: 3A5V… format, statusi Arrived at destination i carina, lokalni partneri, rokovi isporuke i kontakt.
slug: cne-express-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-25
---

Pratite CNE Express (递一物流, CNE EXPRESS CO LTD, osnovan u Šangaju 2003. godine) paket iz Kine tako što ćete nalepiti njegov broj formata `3A5V` + 9 cifara u polje iznad ili na [englesku stranicu za praćenje CNE-a](https://www.cne.com/en/track). CNE šalje prekogranične porudžbine za prodavce na eBay-u, Walmart-u, TikTok-u, Temu-u i SHEIN-u, a završnu dostavu predaje lokalnim partnerima kao što su USPS, Royal Mail, DHL, La Poste, Evri, GLS ili DPD — proverite `Last mile number` pod `Shipment Information` na CNE praćenju ili pustite da Peek automatski prati prepoznate predaje.

## Broj za praćenje CNE Express: kako izgleda

CNE ne objavljuje zvaničan format brojeva. Oblik koji Peek prepoznaje kao CNE-ov, sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `3A5V482910573` | 3A5V i 9 cifara: broj CNE Express-a. |
| `3A5V48291057` | Samo 8 cifara: nije CNE-ov oblik. Peek ne navodi CNE i oblik ne odgovara nijednom prevozniku, pa Peek po dodavanju traži broj preko servisa za praćenje. Proverite da li nedostaje cifra. |

Mala slova, razmaci i crtice u Peek-u nisu važni. CNE praćenje prihvata više brojeva odjednom, odvojenih razmacima ili zarezima.

**Gde ga pronaći.** U imejlu o slanju od prodavca ili na stranici porudžbine. Ako ne možete da ga nađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number) ili vodiče za [Temu porudžbine](guide:temu-orders) i [SHEIN porudžbine](guide:shein-orders).

**Drugi brojevi.** Pod `Shipment Information` CNE praćenje može prikazati i prodavčev `Order number` i `Last mile number`: broj dostavnog prevoznika za vaš paket, zajedno sa njegovim sajtom i telefonom.

**Poštanski paketi CNE-a.** CNE takođe prodaje usluge China Post-a, kao što su International E-packet i China Post Packet. Za broj u obliku China Post-a pogledajte [China Post](carrier:china-post).

## Objašnjenje statusa praćenja CNE Express

CNE praćenje stavlja zbirni status iznad redova svakog paketa. Na engleskom, kako ih CNE označava:

| CNE status | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping` | Na putu. | status najnovijeg reda |
| `Customs inspection` | Zadržano na carini (扣关 na kineskoj stranici CNE-a). | "At customs" |
| `Delivered` | Isporučeno. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Pogrešna adresa, izgubljen ili uništen paket ili drugi problem. | "Needs attention" |
| `Returned` | Poslato nazad prodavcu. | "Returned to sender" |
| `Not delivered` | Kineska stranica CNE-a navodi 未发送, „nije poslato“: paket još nije krenuo. | status najnovijeg reda |

Mogu se pojaviti i `Time out` i `Unknown`: kod njih se Peek vodi pojedinačnim redovima. Svaki red daje vreme, CNE tekst i mesto. Redovi koje ljudi vide, uobičajenim redosledom:

| CNE piše | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Parcel Infomation Received` | Prodavac je poslao CNE-u podatke o paketu (pravopisna greška je CNE-ova). CNE još nema paket. | "Label created" |
| `Picked Up by Courier` | CNE je preuzeo paket od prodavca u Kini. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | U objektu CNE-a: skenirano, sortirano, utovareno. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Napustilo je objekat. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Na aerodromu u Kini, zatim kroz izvoznu carinu kontinentalne Kine. Nije carina vaše zemlje. | "In transit" |
| `Shipment Departed From Original Country` | Let je napustio Kinu. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Usputno presedanje. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Paket je sleteo u vašu zemlju. Sortiranje i carina tek slede: nije još u vašoj lokalnoj dostavnoj pošti. | "In transit" |
| `The shipment is picked up by customs broker` | Carinski posrednik ga je preuzeo radi uvoznog carinjenja. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Prošlo je uvoznu carinu, zatim preuzeto sa aerodroma. | "In transit" |
| `Handled by local carrier` | CNE ga je predao prevozniku koji dostavlja u vašoj zemlji. Zatim sledi prijem kod tog prevoznika. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Kod dostavnog prevoznika ili u sortirnom centru pre njega. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Sortirano u vašoj zemlji i poslato u lokalnu stanicu dostavnog prevoznika pre rute dostave. Ovaj „transit“ je ta poslednja deonica, a ne usputna stanica u inostranstvu. | "In transit" |
| `On Board with Courier` | U kombiju kurira: na dostavi. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kurir nije zatekao nikoga kod kuće. Dostava će biti pokušana ponovo. | "Delivery attempted", ili "Needs attention" dok CNE status kaže `Exception` |
| `Sorting failed []` | Sortiranje nije uspelo. Prazne zagrade su CNE-ove. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE je vratio paket prodavcu, svom klijentu. | "Returned to sender" |

Posle predaje, u CNE istoriji pojavljuju se redovi dostavnog prevoznika, često kao kratka oznaka praćena objašnjenjem. Peek čita oznaku, a za tekstove koje ne poznaje status koji CNE dodeljuje tom redu. CNE praćenje ispisuje vremena bez vremenske zone i nisu sva po istom satu (pogledajte pitanja ispod).

## Ko dostavlja CNE Express pakete

CNE ima sopstvene linije za Evropu, SAD, Kanadu, Australiju, Brazil i druge zemlje i bira lokalne partnere u inostranstvu za isporuku. Stranica partnera navodi USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD i POST Luxembourg među globalnim logističkim partnerima.

Peek čita tri koda koje CNE dodeljuje dobavljačima za poslednju milju: DHL u Nemačkoj ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) u Ujedinjenom Kraljevstvu i [USPS](carrier:usps) u SAD. Kada CNE navede jednog od njih i priloži njegov broj za paket, kartica paketa u Peek-u to pokazuje (na primer, "Delivery with USPS") zajedno sa brojem. Dok taj prevoznik ima samo najavu bez sopstvenog skeniranja, kartica umesto toga prikazuje "Announced to …, not received yet". Bez tog broja Peek ne navodi dostavnog prevoznika: prevoznik prati paket po svom broju, ne po CNE-ovom. Drugi kodovi, poput US SPX, ne dodeljuju prevoznika u Peek-u.

CNE ne objavljuje pravila o pokušajima dostave, obaveštenjima ili mestima preuzimanja: važe pravila dostavnog prevoznika. Pogledajte njegovu stranicu, kao što su [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) ili [POST Luxembourg](carrier:post-luxembourg), i [propuštena dostava](guide:missed-delivery).

**Carina u EU.** Roba kupljena onlajn van EU podleže carini od 3 € po stavci za pakete vrednosti do 150 € od 1. jula 2026. i naknadi Unije za obradu od 2 € po stavci bez obzira na vrednost od 1. novembra 2026. Stavka je roba iste tarifne oznake, opisa i, gde je potrebno, porekla. U PDV zoni EU plaća se i uvozni PDV, osim ako je naplaćen pri kupovini preko IOSS-a. CNE je 22. oktobra 2026. obavestio prodavce da na svojim EU rutama od 26. oktobra unapred naplaćuje naknadu od 2 € od njih za svaku tarifnu oznaku u svakom paketu, povrh carine od 3 € koju na isti način naplaćuje od jula, i da carini prema podacima koje prodavac prijavi. Obaveštenje ne pominje PDV niti iznose koje bi dostavni prevoznik mogao tražiti od vas. Drugde troškovi zavise od vaše zemlje: pogledajte [paketi zadržani na carini](guide:customs).

**Kašnjenja.** Obaveštenja o kašnjenjima na rutama, kao što su štrajkovi ili loše vreme u inostranstvu, CNE objavljuje na svojoj kineskoj stranici vesti (新闻公告).

## CNE Express paket se ne ažurira, izgubljen ili vraćen

Klijenti CNE-a su prodavci koji su zakazali slanje: za zakasneli, izgubljen, oštećen ili vraćen paket prvo kontaktirajte prodavca ili platformu.

**Još ništa.** Ako CNE praćenje ništa ne nalazi, CNE još nema zapis o broju: Peek prikazuje "Waiting for CNE Express" i nastavlja proveru. Ako CNE ni posle dva dana ne poznaje broj i nijedan servis za praćenje ga ne pronalazi, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. `Not delivered` znači da paket još nije poslat (未发送 na kineskoj stranici CNE-a); Peek tada prikazuje status najnovijeg reda, poput "Label created" za `Parcel Infomation Received`. Ako se posle nekoliko dana ništa ne promeni, proverite broj kod prodavca.

**Danima bez ažuriranja.** Kada paket koji je još na putu četiri dana nema novi red, Peek ga označava danom poslednjeg reda ("No tracking update since Mon 12 Oct") i podseća da paketi često miruju tokom dugih letova, na carini ili vikendom; posle tri nedelje bez novosti savetuje da pitate prodavca. Dok Peek prati paket na CNE praćenju, beleška dodaje link "Get help from CNE Express" ka CNE stranici za kontakt. Paket koji još pokazuje "Label created" ne dobija ni belešku ni link: Peek kaže "The sender hasn’t handed it to CNE Express yet." Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Na carini.** `Customs inspection` (扣关, zadržano na carini) ili `The shipment is picked up by customs broker` znači da je paket na carini. CNE ga carini po podacima koje prijavljuje prodavac, pa najpre pitajte prodavca ako ostane tamo.

**Izgubljen, uništen, pogrešna adresa ili vraćen.** Za `Lost`, `Destroyed` ili `Invalid address` odmah obavestite prodavca i zatražite povraćaj novca ili nov paket: prodavac je angažovao CNE i CNE posluje sa njim. `Returned` ili `It was returned to customer's address by CNE` znači da se paket vratio prodavcu: zamolite prodavnicu da ga pošalje ponovo ili vam vrati novac. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

**Isporučeno, ali paketa nema.** Na CNE praćenju red sa `View POD` sadrži dokaz o dostavi, kao što je fotografija: CNE traži ime ili poštanski broj primaoca da bi ga prikazao. Proverite gde je mogao biti ostavljen, pitajte komšije, pa javite prodavcu. Pogledajte [isporučeno, ali nije primljeno](guide:delivered-not-received).

## Korisnička podrška i kontakt CNE Express

Na [CNE stranici za kontakt](https://www.cne.com/en/about/contact):

- **Dežurna linija**: 400-021-5600, kineski servisni broj koji CNE naziva National Service Hotline.
- **Glavna kancelarija u Šangaju**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Radno vreme**: od 08:30 do 18:00, od ponedeljka do nedelje. CNE ne navodi vremensku zonu; sortirni centri rade non-stop.
- **Onlajn formular**: konsultativni formular na istoj stranici. Izaberite `Complaint` kao tip i unesite telefon, imejl, ime, broj za praćenje i poruku.

CNE ne navodi imejl za korisničku podršku; druge kancelarije širom Kine služe prodavcima. Za svoju porudžbinu prvo pitajte prodavca: on je angažovao CNE, a ne vi.

## Pratite CNE Express paket pomoću Peek-a

[Peek](/) odmah prepoznaje CNE Express po broju sa 3A5V ("Detected carrier"). Link za praćenje na cne.com sa `?no=` svrstava paket pod CNE Express bez obzira na oblik broja; ako link sadrži više brojeva, Peek uzima prvi. Nalepite i bilo koji drugi CNE broj: Peek prati više od 5.500 prevoznika. Kada oblik broja odgovara nekolicini prevoznika, Peek prikazuje "Checking tracking services…" dok proverava; kada ne odgovara nijednom, traži ga nakon dodavanja. Ako Peek ne navede CNE, dodirnite "Change" i izaberite CNE Express pod "All carriers" (pretraga za CNE ili 递一物流 takođe ga nalazi), ili upotrebite "Change carrier" na već dodatom paketu.

Peek čita sopstveno praćenje CNE-a: status, svaki red sa mestom, odredišnu zemlju i dostavnog prevoznika kada CNE navede jednog od gornja tri sa njegovim brojem. Red `Arrived at destination` i CNE red o predaji lokalnom prevozniku čita po pekinškom vremenu, za ostale redove određuje sat po mestu ili deonici puta i sva vremena prikazuje u vremenskoj zoni vašeg uređaja. Izostavlja broj porudžbine prodavca, sajt i telefon dostavnog prevoznika i CNE dokaz o dostavi. CNE ne daje očekivani datum isporuke ni težinu.

Kada CNE navede dostavnog prevoznika i njegov broj, Peek pita i tog prevoznika: jednog od gornja tri, poštu vaše zemlje za broj poštanske pošiljke (dva slova, devet cifara, dva slova) ili jedinog prevoznika na koga oblik tog broja upućuje. Kada taj prevoznik pokaže skeniranje bar jednako sveže kao najnovije CNE-ovo, Peek prati paket tamo i čuva CNE istoriju.

Dok držite paket otvorenim ili na dan isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po satu najnovijeg skeniranja (UTC kada skeniranje ne navodi vremensku zonu) na dan kada CNE skenira paket za dostavu do svaka 2 minuta, dok sopstveno praćenje CNE-a odgovara (samo preko servisa za praćenje svakog sata, na svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Kada drugi prevoznik preuzme isporuku, Peek prati njegov ritam. Posle dva dana bez vesti (12 sati dok paket još pokazuje "Label created" ili "Received by carrier") Peek proverava svakog sata, a na svakih 6 sati posle sedam dana bez vesti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može vas obaveštavati za "Every scan", "Important steps" ili "Delivery only". Ne može da kontaktira CNE ili prodavca umesto vas.

## Pitanja o praćenju CNE Express

### Da li je CNE Express (递一物流) pouzdan?

Da. CNE EXPRESS CO LTD (递一国际物流有限公司), osnovan 2003. godine sa sedištem u Šangaju, upravlja sortirnim centrima u Đasinu i Dunguanu koji prema navodima kompanije od 2020. mogu da obrade više od 2 miliona pošiljaka dnevno, i šalje za prodavce na Amazon-u, eBay-u, Walmart-u, TikTok-u, Temu-u i SHEIN-u.

### Ko dostavlja CNE Express pakete i gde je broj za poslednju milju?

CNE predaje završnu isporuku lokalnom poštanskom ili kurirskom partneru — stranica partnera navodi USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri i POST Luxembourg. Pogledajte pod `Shipment Information` na CNE praćenju za `Last mile number` (Peek automatski prati predaje za DHL Nemačka, Royal Mail, USPS i važeću odredišnu poštu).

### Šta znači „Arrived at destination“ u CNE Express praćenju?

Vaš paket je sleteo u vašu zemlju, ne u lokalnu dostavnu poštu — sortiranje i uvozna carina tek predstoje pre predaje lokalnom prevozniku. CNE beleži ovo skeniranje po pekinškom vremenu dok lokalni prevoznici mogu koristiti lokalno vreme, pa vremenske oznake mogu izgledati van redosleda.

### Koliko traje isporuka preko CNE Express-a?

Stranice usluga CNE-a daju referentne rokove od 3 do 8 radnih dana za CNE Priority Express (za SAD, UK, Francusku i Nemačku) i 5 do 20 radnih dana za CNE Standard Express; oslonite se na procenu dostave koju prikazuje prodavnica.

### Kako da kontaktiram CNE Express zbog zaglavljenog ili nestalog paketa?

Prvo pitajte prodavca, jer prodavac ima ugovor sa CNE-om. Da biste direktno došli do CNE-a, pozovite kinesku dežurnu liniju `400-021-5600` ili šangajsku kancelariju `+86 21-5109 6677` (08:30 do 18:00, od ponedeljka do nedelje, vremenska zona nije navedena) ili pošaljite konsultativni formular na [cne.com/en/about/contact](https://www.cne.com/en/about/contact) pod `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – praćenje, oznake statusa, redovi, Shipment Information, View POD
- [CNE: 运单追踪 (praćenje, kineski)](https://www.cne.com/track) – 未发送 i 扣关 iza engleskih oznaka
- [CNE: Home](https://www.cne.com/en) – 2003, Šangaj, lokalni partneri u inostranstvu, destinacije, platforme, dežurna linija
- [CNE: 首页 (početna, kineski)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – sortirni centri, kapacitet od preko 2 miliona pošiljaka dnevno od 2020, platforme
- [CNE: Partner](https://www.cne.com/en/about/partner) – globalni logistički partneri
- [CNE: Contact us](https://www.cne.com/en/about/contact) – dežurna linija, kancelarija u Šangaju, radno vreme, konsultativni formular
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – usluge China Post-a koje prodaje CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 do 8 radnih dana, rute
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 do 20 radnih dana
- [CNE: 新闻公告 (vesti i obaveštenja)](https://www.cne.com/news/notice) – obaveštenja o kašnjenjima po odredištima
- [CNE: 关于欧盟国家2026年11月税改通知 (obaveštenje o poreskoj promeni u EU)](https://www.cne.com/news/article/rDe4ANa6KYOW) – 2 € naplaćivano unapred od prodavaca od 26. oktobra povrh 3 €, po paketu i tarifnoj oznaci; carinjenje po deklaraciji prodavca
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina 3 € od 1. jula 2026, naknada Unije za obradu 2 € od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po stavci bez obzira na vrednost, šta je stavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja i linkovi, formulacije i kodovi (sortiranje poslednje milje, lokalna stanica i neuspela dostava), dobavljači poslednje milje, vremenske zone, predaja, šta Peek čita
:::
