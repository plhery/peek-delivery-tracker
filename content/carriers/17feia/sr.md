---
title: 17FEIA praćenje: FEI…YQ brojevi, statusi i dostava
description: Pratite 17FEIA (一起飞) paket iz Kine: 17-znakovni FEI…YQ format, "Awaiting carrie scan" i carinski statusi, predaja DPD/DHL/FedExu i podrška.
slug: 17feia-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-25
---

Pratite paket kompanije 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) iz Kine tako što ćete nalepiti njegov 17-znakovni broj `FEI…YQ` (`FEI`, dva slova kao `SZ`, deset cifara i `YQ`) u polje iznad ili na www.17feia.com. 17FEIA otprema pakete iz svojih skladišta u Šendženu ili Šangaju, obavlja uvozno carinjenje i predaje dostavu lokalnom partneru — kada njen zapis navede DPD Germany, DHL ili FedEx sa brojem partnera, Peek automatski prati primopredaju.

## Broj za praćenje 17FEIA: kako izgleda

Peek poznaje brojeve 17FEIA kao FEI, dva slova, deset cifara i YQ: ukupno 17 znakova. Za polaske iz Šendžena dva slova posle FEI su SZ. Svaki primer ispod je izmišljen:

| Broj | Šta je to |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, dva slova, deset cifara i YQ: broj 17FEIA. Peek imenuje 17FEIA samo po broju. |
| `FEISZ482910573YQ` | Samo devet cifara: nije oblik 17FEIA. Proverite da li nedostaje cifra. |
| `FEISZ4829105736AB` | Dva druga slova umesto YQ na kraju. Peek ne imenuje 17FEIA samo po broju, ali pita alat za praćenje 17FEIA da li ga ima. |
| `HHWKG4829105736YQ` | YQ, ali sa HHW napred: broj [HuaHan Logistics](carrier:huahan). |

U Peeku mala slova, razmaci i crtice nisu važni.

**Gde ga pronaći.** U mejlu o slanju, na stranici porudžbine ili na vašem nalogu kod posrednika za prosleđivanje, ako ste ga koristili. Inače pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number). Kasnije zapis 17FEIA može dati Peeku i sopstveni broj prevoznika koji dostavlja.

## Objašnjenje statusa praćenja 17FEIA

Zapis 17FEIA većini redova daje kratku oznaku na kineskom i red teksta, najnovije prvo. Peek prikazuje engleski tekst i čita korak iz oznake. Sopstveni redovi 17FEIA redosledom kojim ih paket obično susreće:

| 17FEIA kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Item information received.` | 17FEIA ima podatke o paketu, ne i sam paket. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Na putu u skladište 17FEIA, koje ga još nema. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Skladište 17FEIA u Šendženu ili Šangaju ima paket. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Skladište čeka da klijent 17FEIA, koji je naručio pošiljku, potvrdi porudžbinu. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Porudžbina je potvrđena. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Paket je napustio skladište. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Paket se prijavljuje za izvoz u Kini, uobičajen korak pre leta. Carina ga ne zadržava i to nije carina vaše zemlje. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Let je krenuo iz Kine. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Zaustavljanje usput, zatim sledeći let. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Sleteo je tamo gde paket prolazi uvoznu carinu. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Carinski posrednik preuzeo je pošiljku u svoje skladište radi carinjenja. Nije dostava vama. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Uvozna carina ga proverava. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Pošto je let sleteo u luku carinjenja, uvozna carina pregleda pošiljku i još je nije pustila. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Uvozna carina ga je propustila. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Predat u depo dostavnog prevoznika. Sledi prvo skeniranje tog prevoznika ("carrie" je pravopis alata za praćenje). | "In transit" |

**Dva reda koja ništa ne menjaju.** `Estimated departure date:` sa datumom je plan upisan pre leta, ne skeniranje: Peek ga izostavlja. `Flight delayed.` (`航班延误`) znači da let kasni: Peek zadržava status prethodnog reda.

**Traka napretka.** Stranica za praćenje 17FEIA prikazuje i traku od 仓库收货 (prijem u skladište) preko 飞机起飞 (avion poleteo) i 飞机落地 (avion sleteo) do 成功签收 (potpisano). Peek ne kopira traku, ali red označen sa 成功签收 prikazuje kao "Delivered".

**Redovi dostavnog prevoznika.** Posle primopredaje alat za praćenje 17FEIA može proslediti skeniranja dostavnog prevoznika, označena sa 运输途中 (u tranzitu), njegovim rečima i sa njegovim mestom, poput DHL-ovog `The international shipment has been processed in the export parcel center`. Peek ih čita po tekstu: prijem ostaje "In transit", dok izlazak na dostavu ili dostava pomeraju status napred.

**Zašto vremena izgledaju izvan reda.** Skladišni koraci u Kini su po pekinškom vremenu (UTC+8), zimi 8 sati ispred Londona i 13 ispred Njujorka. Skeniranja dostavnog prevoznika su po lokalnom vremenu. Redovi leta i carine ne navode mesto, a vremenska zona koju im 17FEIA daje nije uvek njihova. Vodite se redosledom redova.

## Ko dostavlja pakete 17FEIA

Posle uvozne carine 17FEIA predaje paket prevozniku koji ga vozi dalje do vas. Na [17feia.com](https://www.17feia.com/) 17FEIA reklamira dostavu već od 7 dana u Evropi, 6 dana u Ujedinjenom Kraljevstvu i 12 dana u SAD.

**Šta pokazuje kod Peeka.** Peek poznaje tri naziva koja 17FEIA daje partnerima: DPD-DE za [DPD Germany](carrier:dpd-de), DE-DHL za [DHL](carrier:dhl) u Nemačkoj i FEDEX-GROUND za [FedEx](carrier:fedex). Iz zapisa 17FEIA čita pet odredišta: Nemačku, Francusku, Holandiju, Poljsku i Sjedinjene Države. Jedna istorija u kodu Peeka pokazuje kako DHL u Nemačkoj prima paket namenjen Francuskoj da bi ga predao kompaniji koja tamo dostavlja.

**Propuštena dostava.** Pokušaji i preuzimanje slede pravila dostavnog prevoznika: pitajte njega sa njegovim sopstvenim brojem. Pogledajte [propuštena dostava](guide:missed-delivery).

**Carina u EU.** Roba kupljena onlajn van EU podleže carini od €3 po stavci za pakete vrednosti do €150 od 1. jula 2026. i naknadi Unije za obradu od €2 po stavci, bez obzira na vrednost, od 1. novembra 2026. Stavka je roba koja deli tarifno svrstavanje, opis i, gde je potrebno, poreklo. Peek nije mogao da proveri kako se one naplaćuju za paket 17FEIA: pitajte prodavca ili posrednika da li je vaša cena to uključivala. Drugde ono što dugujete zavisi od vaše zemlje. Dok uvozna carina pregleda pošiljku i nije je pustila, zapis 17FEIA glasi `Customs inspection in Progress, Release Pending.` Pogledajte [paketi zadržani na carini](guide:customs), a pre plaćanja posle SMS-a ili imejla [prevarni SMS-ovi o dostavi](guide:delivery-scam-texts).

## Paket 17FEIA se ne ažurira, izgubljen je ili vraćen

17FEIA radi za onoga ko je naručio pošiljku: prodavca ili posrednika kog ste koristili. Za zakasneli, izgubljeni, oštećeni ili vraćeni paket prvo se obratite njima.

**Broj nije pronađen.** Za broj koji ne poznaje alat za praćenje 17FEIA ne pokazuje napredak. Paket prikazuje "Waiting for 17FEIA" i Peek nastavlja da proverava. Ako 17FEIA ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Proverite broj prema poruci o slanju: FEI, dva slova, deset cifara, YQ.

**Zaglavljeno na `The order has information pending customer confirmation.`** Ako ste koristili posrednika, proverite tamo svoj nalog ili poruke. Inače pitajte prodavca.

**Tišina posle leta.** Posle `Flight has departed.` danima možda neće biti ništa novo. Posle četiri dana bez novog reda Peek označava paket danom tog reda ("No tracking update since Mon 12 Oct"). Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ništa nije stiglo.** Proverite oko svog doma i pitajte komšije, zatim dostavnog prevoznika i prodavca. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Zatražite od prodavca ili posrednika povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt i korisnička podrška 17FEIA

Na [17feia.com](https://www.17feia.com/) 17FEIA navodi (na dan 23. decembra 2026) telefon `400-880-9976`, kineski servisni broj, imejl `info@17feia.com` i adresu kancelarije u Šangaju: `上海市闵行区中春路7001号明谷科技园G栋7层`. O svojoj porudžbini pitajte prodavca ili posrednika koji je naručio pošiljku: oni su klijenti 17FEIA. O dostavi pitajte dostavnog prevoznika.

## Pratite paket 17FEIA pomoću Peeka

[Peek](/) odmah imenuje 17FEIA iz broja FEI…YQ ("Detected carrier"): nijedan drugi prevoznik kojeg Peek prati ne koristi taj oblik. Radi i link ka stranici za praćenje 17FEIA sa brojem posle `orderNumber=`. Poštanski broj ili nalog nisu potrebni.

Za bilo koji drugi broj, poput broja dostavnog prevoznika, svejedno ga nalepite: Peek prati više od 5.500 prevoznika. Kada oblik odgovara nekolicini prevoznika, nijednom sigurno, Peek prikazuje "Checking tracking services…" dok se raspituje; kada ne odgovara nijednom, Peek ga potraži čim ga dodate. Da biste sami izabrali prevoznika, dodirnite "Change" i potražite 17FEIA, Feia ili 一起飞, ili koristite "Change carrier" na paketu koji ste već dodali. Peek pita 17FEIA samo za brojeve sastavljene od FEI, dva slova, deset cifara i dva slova: za drugi broj red kaže da 17FEIA "doesn’t issue numbers like this one".

Peek prikazuje status, svaki red na engleskom 17FEIA sa njegovim mestom gde je navedeno i odredišnu zemlju. Skladišne korake čita po pekinškom vremenu, a skeniranja dostavnog prevoznika po lokalnom vremenu njihovog mesta i prikazuje vremena u vremenskoj zoni vašeg uređaja. Redovi leta i carine ne navode mesto, pa Peek uzima sat okolnih redova: pekinško vreme dok red ne kaže da je let stigao, zatim sat dostavnog prevoznika ako 17FEIA prosleđuje njegova skeniranja, inače sat vaše zemlje. Ta vremena mogu odstupati za nekoliko sati. Peek izostavlja traku napretka, poreklo, poštanske brojeve i težinu. 17FEIA ne daje očekivani datum dostave, naziv usluge, podatke o pošiljaocu ili primaocu niti dokaz o dostavi.

Kad 17FEIA imenuje DPD Germany, DHL ili FedEx sa brojem oblika tog prevoznika, kartica paketa to navodi ("Delivery with DPD Germany", na primer) i navodi taj broj posle broja 17FEIA. Dok taj prevoznik ima samo najavu paketa bez sopstvenog skeniranja, kartica umesto toga prikazuje "Announced to …, not received yet". Čim taj prevoznik pokaže skeniranje barem jednako sveže kao najnovije od 17FEIA, Peek prati paket tamo i čuva istoriju 17FEIA. Kada alat za praćenje 17FEIA nije dostupan, Peek umesto toga pita servise za praćenje i prikazuje njihovu istoriju njihovim rečima.

Dok držite paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta i do svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu, dok god sopstveni alat za praćenje 17FEIA odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier") Peek proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za "Every scan", "Important steps" ili "Delivery only"; "Important steps" uključuje carinu u luci carinjenja, ne i izvoznu deklaraciju u Kini. Peek ne može da kontaktira 17FEIA, prodavca ni vašeg posrednika umesto vas.

## Pitanja o praćenju 17FEIA

### Šta je 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) kineska je prekogranična logistička kompanija koja prima pakete u svojim skladištima u Šendženu ili Šangaju, avionom ili kamionom ih šalje u inostranstvo i predaje lokalnom prevozniku posle uvozne carine. Njene tovarne liste imaju 17 znakova: `FEI`, dva slova, deset cifara i `YQ`.

### Gde mogu da pratim broj FEI…YQ?

Nalepite puni 17-znakovni broj `FEI…YQ` (ili link `17feia.com` koji sadrži `orderNumber=`) u polje iznad u Peeku, koji odmah prepoznaje 17FEIA, ili ga potražite direktno na www.17feia.com.

### Šta znači "Arrived at delivery hub，Awaiting carrie scan." u praćenju 17FEIA?

Uvozna carina je završena i 17FEIA je predala paket u depo lokalnog dostavnog prevoznika ("carrie" je pravopis 17FEIA), gde čeka prvo skeniranje tog prevoznika. Čim ga lokalni prevoznik skenira, njegov alat za praćenje može da se ažurira pre alata 17FEIA.

### Ko dostavlja pakete 17FEIA posle carine?

Lokalni prevoznik kome 17FEIA predaje paket posle uvoznog carinjenja. Kod Peeka prepoznaje predaje za DPD Germany (`DPD-DE`), DHL u Nemačkoj (`DE-DHL`) i FedEx (`FEDEX-GROUND`) kada zapis 17FEIA sadrži tog prevoznika i broj; inače pitajte prodavca ili posrednika.

### Koga da kontaktiram ako je moj paket 17FEIA zaglavljen ili nedostaje?

Kontaktirajte prodavca ili posrednika koji je naručio pošiljku: oni su klijent 17FEIA (na svom sajtu navodi telefon `400-880-9976` i imejl `info@17feia.com`). Čim lokalni prevoznik skenira paket, o dostavi se obratite tom prevozniku.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po stavci do €150 od 1. jula 2026., naknada Unije za obradu €2 od 1. novembra 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po stavci bez obzira na vrednost, šta je stavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik broja i polasci iz Šendžena, alat i link, oznake, redovi i koraci (uključujući carinski pregled), traka napretka, skladišta, satovi, partneri, odredišta, šta Peek čita, primopredaja
:::
