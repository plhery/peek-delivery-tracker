---
title: 17FEIA praćenje: FEI…YQ brojevi, statusi i dostava
description: Pratite 17FEIA (一起飞) paket iz Kine: 17-znakovni FEI…YQ format, "Awaiting carrie scan" i carinski statusi, predaja DPD/DHL/FedExu i podrška.
slug: 17feia-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-25
---

Pratite paket tvrtke 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) iz Kine tako da zalijepite njegov 17-znakovni broj `FEI…YQ` (`FEI`, dva slova kao `SZ`, deset znamenki i `YQ`) u polje iznad ili na www.17feia.com. 17FEIA otprema pakete iz svojih skladišta u Shenzhenu ili Šangaju, rješava uvoznu carinu i predaje dostavu lokalnom partneru — kada njezin zapis navede DPD Germany, DHL ili FedEx s partnerskim brojem, Peek automatski prati primopredaju.

## Broj za praćenje 17FEIA: kako izgleda

Peek poznaje brojeve 17FEIA kao FEI, dva slova, deset znamenki i YQ: ukupno 17 znakova. Za polaske iz Shenzhena dva slova nakon FEI jesu SZ. Svaki primjer u nastavku je izmišljen:

| Broj | Što je to |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, dva slova, deset znamenki i YQ: broj 17FEIA. Peek imenuje 17FEIA samo po broju. |
| `FEISZ482910573YQ` | Samo devet znamenki: nije oblik 17FEIA. Provjerite nedostaje li znamenka. |
| `FEISZ4829105736AB` | Dva druga slova umjesto YQ na kraju. Peek ne imenuje 17FEIA samo po broju, ali pita alat za praćenje 17FEIA ima li ga. |
| `HHWKG4829105736YQ` | YQ, ali s HHW naprijed: broj [HuaHan Logistics](carrier:huahan). |

U Peeku mala slova, razmaci i crtice nisu važni.

**Gdje ga pronaći.** U poruci e-pošte o otpremi, na stranici vaše narudžbe ili na računu vašeg posrednika za prosljeđivanje, ako ste ga koristili. Inače pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number). Kasnije zapis 17FEIA može Peeku dati i vlastiti broj prijevoznika koji dostavlja.

## Objašnjenje statusa praćenja 17FEIA

Zapis 17FEIA većini redaka daje kratku oznaku na kineskom i redak teksta, najnovije najprije. Peek prikazuje engleski tekst i čita fazu iz oznake. Vlastiti reci 17FEIA redom kojim ih paket obično susreće:

| 17FEIA kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Item information received.` | 17FEIA ima podatke o paketu, ne i sam paket. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Na putu u skladište 17FEIA, koje ga još nema. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Skladište 17FEIA u Shenzhenu ili Šangaju ima paket. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Skladište čeka da kupac 17FEIA, koji je naručio pošiljku, potvrdi narudžbu. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Narudžba je potvrđena. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Paket je napustio skladište. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Paket se prijavljuje za izvoz u Kini, uobičajen korak prije leta. Carina ga ne zadržava i to nije carina vaše zemlje. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Let je krenuo iz Kine. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Zaustavljanje usput, zatim sljedeći let. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Sletio je tamo gdje paket prolazi uvoznu carinu. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Carinski posrednik preuzeo je pošiljku u svoje skladište radi carinjenja. Nije dostava vama. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Uvozna carina ga provjerava. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Nakon što je let sletio u luku carinjenja, uvozna carina pregledava pošiljku i još je nije pustila. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Uvozna carina ga je propustila. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Predan u depo prijevoznika koji dostavlja. Slijedi prvo skeniranje tog prijevoznika ("carrie" je pravopis samog alata za praćenje). | "In transit" |

**Dva retka koja ništa ne mijenjaju.** `Estimated departure date:` s datumom je plan upisan prije leta, ne skeniranje: Peek ga izostavlja. `Flight delayed.` (`航班延误`) znači da let kasni: Peek zadržava status prethodnog retka.

**Traka napretka.** Stranica za praćenje 17FEIA prikazuje i traku od 仓库收货 (primitak u skladište) preko 飞机起飞 (zrakoplov uzletio) i 飞机落地 (zrakoplov sletio) do 成功签收 (potpisano). Peek ne kopira traku, ali redak s oznakom 成功签收 prikazuje kao "Delivered".

**Reci prijevoznika koji dostavlja.** Nakon primopredaje alat 17FEIA može proslijediti skeniranja dostavnog prijevoznika, označena s 运输途中 (u tranzitu), njegovim riječima i s njegovim mjestom, poput DHL-ova `The international shipment has been processed in the export parcel center`. Peek ih čita po tekstu: primitak ostaje "In transit", dok izlazak na dostavu ili dostava pomiču status naprijed.

**Zašto vremena izgledaju izvan reda.** Skladišni koraci u Kini su po pekinškom vremenu (UTC+8), zimi 8 sati ispred Londona i 13 ispred New Yorka. Skeniranja dostavnog prijevoznika su po lokalnom vremenu. Reci o letu i carini ne navode mjesto, a vremenska zona koju im 17FEIA daje nije uvijek njihova. Ravnajte se prema redoslijedu redaka.

## Tko dostavlja pakete 17FEIA

Nakon uvozne carine 17FEIA predaje paket prijevozniku koji ga vozi do vas. Na [17feia.com](https://www.17feia.com/) 17FEIA oglašava dostavu već od 7 dana u Europi, 6 dana u Ujedinjenom Kraljevstvu i 12 dana u SAD-u.

**Što pokazuje kod Peeka.** Peek poznaje tri naziva koja 17FEIA daje svojim partnerima: DPD-DE za [DPD Germany](carrier:dpd-de), DE-DHL za [DHL](carrier:dhl) u Njemačkoj i FEDEX-GROUND za [FedEx](carrier:fedex). Iz zapisa 17FEIA čita pet odredišta: Njemačku, Francusku, Nizozemsku, Poljsku i Sjedinjene Države. Jedna povijest u kodu Peeka pokazuje kako DHL u Njemačkoj preuzima paket namijenjen Francuskoj kako bi ga predao tvrtki koja ondje dostavlja.

**Propuštena dostava.** Pokušaji i preuzimanje slijede pravila dostavnog prijevoznika: pitajte njega s njegovim vlastitim brojem. Pogledajte [propuštena dostava](guide:missed-delivery).

**Carina u EU-u.** Roba kupljena online izvan EU-a podliježe carini od €3 po stavci za pakete vrijednosti do €150 od 1. srpnja 2026. te naknadi Unije za obradu od €2 po stavci, bez obzira na vrijednost, od 1. studenoga 2026. Stavka je roba koja dijeli tarifnu oznaku, opis i, gdje je potrebno, podrijetlo. Peek nije mogao provjeriti kako se one naplaćuju za paket 17FEIA: pitajte prodavatelja ili posrednika je li vaša cijena to uključivala. Drugdje ono što dugujete ovisi o vašoj zemlji. Dok uvozna carina pregledava pošiljku i nije je pustila, zapis 17FEIA glasi `Customs inspection in Progress, Release Pending.` Pogledajte [paketi zadržani na carini](guide:customs), a prije plaćanja nakon SMS-a ili e-pošte [prijevarni SMS-ovi o dostavi](guide:delivery-scam-texts).

## Paket 17FEIA se ne ažurira, izgubljen je ili vraćen

17FEIA radi za onoga tko je naručio pošiljku: prodavatelja ili posrednika kojeg ste koristili. Za paket koji kasni, izgubljen je, oštećen ili vraćen najprije se obratite njima.

**Broj nije pronađen.** Za broj koji ne poznaje alat za praćenje 17FEIA ne prikazuje napredak. Paket prikazuje "Waiting for 17FEIA" i Peek nastavlja provjeravati. Ako 17FEIA ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Provjerite broj prema poruci o otpremi: FEI, dva slova, deset znamenki, YQ.

**Zapelo na `The order has information pending customer confirmation.`** Ako ste koristili posrednika, provjerite svoj račun ili poruke ondje. Inače pitajte prodavatelja.

**Tišina nakon leta.** Nakon `Flight has departed.` danima možda neće biti ništa novo. Nakon četiri dana bez novog retka Peek označava paket danom tog retka ("No tracking update since Mon 12 Oct"). Pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ništa nije stiglo.** Provjerite oko svog doma i pitajte susjede, zatim dostavnog prijevoznika i prodavatelja. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Zatražite od prodavatelja ili posrednika povrat novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt i korisnička podrška 17FEIA

Na [17feia.com](https://www.17feia.com/) 17FEIA navodi (na dan 23. prosinca 2026.) telefon `400-880-9976`, kineski servisni broj, e-poštu `info@17feia.com` i adresu ureda u Šangaju: `上海市闵行区中春路7001号明谷科技园G栋7层`. O svojoj narudžbi pitajte prodavatelja ili posrednika koji je naručio pošiljku: oni su kupci 17FEIA. O dostavi pitajte dostavnog prijevoznika.

## Pratite paket 17FEIA uz Peek

[Peek](/) odmah imenuje 17FEIA iz broja FEI…YQ ("Detected carrier"): nijedan drugi prijevoznik kojeg Peek prati ne koristi taj oblik. Radi i poveznica na stranicu za praćenje 17FEIA s brojem nakon `orderNumber=`. Poštanski broj ili račun nisu potrebni.

Za bilo koji drugi broj, poput broja dostavnog prijevoznika, svejedno ga zalijepite: Peek prati više od 5500 prijevoznika. Kada oblik odgovara nekolicini prijevoznika, nijednom sigurno, Peek prikazuje "Checking tracking services…" dok pita uokolo; kada ne odgovara nijednom, Peek ga potraži čim ga dodate. Da biste sami odabrali prijevoznika, dodirnite "Change" i potražite 17FEIA, Feia ili 一起飞, ili upotrijebite "Change carrier" na paketu koji ste već dodali. Peek pita 17FEIA samo za brojeve sastavljene od FEI, dva slova, deset znamenki i dva slova: za drugi broj redak kaže da 17FEIA "doesn’t issue numbers like this one".

Peek prikazuje status, svaki redak na engleskom 17FEIA s njegovim mjestom kad je navedeno i odredišnu zemlju. Skladišne korake čita po pekinškom vremenu, a skeniranja dostavnog prijevoznika po lokalnom vremenu njihova mjesta te prikazuje vremena u vremenskoj zoni vašeg uređaja. Reci o letu i carini ne navode mjesto, pa Peek uzima sat okolnih redaka: pekinško vrijeme dok redak ne navede da je let stigao, zatim sat dostavnog prijevoznika ako 17FEIA prosljeđuje njegova skeniranja, inače sat vaše zemlje. Ta vremena mogu odstupati za nekoliko sati. Peek izostavlja traku napretka, podrijetlo, poštanske brojeve i težinu. 17FEIA ne daje očekivani datum dostave, naziv usluge, podatke o pošiljatelju ili primatelju niti dokaz o dostavi.

Kad 17FEIA imenuje DPD Germany, DHL ili FedEx s brojem oblika tog prijevoznika, kartica paketa to navodi ("Delivery with DPD Germany", na primjer) i navodi taj broj nakon broja 17FEIA. Dok taj prijevoznik ima samo najavu paketa, bez vlastitog skeniranja, kartica umjesto toga prikazuje "Announced to …, not received yet". Čim taj prijevoznik pokaže skeniranje barem jednako svježe kao najnovije od 17FEIA, Peek prati paket ondje i čuva povijest 17FEIA. Kada alat za praćenje 17FEIA nije dostupan, Peek umjesto toga pita servise za praćenje i prikazuje njihovu povijest njihovim riječima.

Dok držite paket otvoren, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta i do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu, dok god vlastiti alat za praćenje 17FEIA odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier") Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati za "Every scan", "Important steps" ili "Delivery only"; "Important steps" uključuje carinu u luci carinjenja, ne i izvoznu deklaraciju u Kini. Peek ne može kontaktirati 17FEIA, prodavatelja ni vašeg posrednika umjesto vas.

## Pitanja o praćenju 17FEIA

### Što je 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) kineska je prekogranična logistička tvrtka koja prima pakete u svojim skladištima u Shenzhenu ili Šangaju, zrakoplovom ili kamionom ih šalje u inozemstvo i predaje lokalnom prijevozniku nakon uvozne carine. Njezine tovarne liste imaju 17 znakova: `FEI`, dva slova, deset znamenki i `YQ`.

### Gdje mogu pratiti broj FEI…YQ?

Zalijepite puni 17-znakovni broj `FEI…YQ` (ili poveznicu `17feia.com` s `orderNumber=`) u polje iznad u Peeku, koji odmah prepoznaje 17FEIA, ili ga potražite izravno na www.17feia.com.

### Što znači "Arrived at delivery hub，Awaiting carrie scan." u praćenju 17FEIA?

Uvozna carina je završena i 17FEIA je predala paket u depo lokalnog dostavnog prijevoznika ("carrie" je pravopis 17FEIA), gdje čeka prvo skeniranje tog prijevoznika. Čim ga lokalni prijevoznik skenira, njegov se alat za praćenje može ažurirati prije alata 17FEIA.

### Tko dostavlja pakete 17FEIA nakon carine?

Lokalni prijevoznik kojem 17FEIA predaje paket nakon uvoznog carinjenja. Kod Peeka prepoznaje predaje za DPD Germany (`DPD-DE`), DHL u Njemačkoj (`DE-DHL`) i FedEx (`FEDEX-GROUND`) kada zapis 17FEIA sadrži tog prijevoznika i broj; inače pitajte prodavatelja ili posrednika.

### Koga kontaktirati ako je moj paket 17FEIA zapeo ili nedostaje?

Kontaktirajte prodavatelja ili posrednika koji je naručio pošiljku: oni su kupac 17FEIA (na svojoj web-stranici navodi telefon `400-880-9976` i e-poštu `info@17feia.com`). Čim lokalni prijevoznik skenira paket, o dostavi se obratite tom prijevozniku.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po stavci do €150 od 1. srpnja 2026., naknada Unije za obradu €2 od 1. studenoga 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po stavci bez obzira na vrijednost, što je stavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik broja i polasci iz Shenzhena, alat i poveznica, oznake, reci i faze (uključujući carinski pregled), traka napretka, skladišta, satovi, partneri, odredišta, što Peek čita, primopredaja
:::
