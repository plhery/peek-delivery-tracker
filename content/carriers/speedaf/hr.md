---
title: Praćenje Speedaf Express: brojevi, statusi i kontakti
description: Prati paket Speedaf Express (速达非) iz Kine u Nigeriju, Keniju, Ganu, Pakistan ili UAE: brojevi NG/KE/PK, status pending Tax, 3 pokušaja i telefoni.
slug: speedaf-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, osnovan 2019. sa ZTO-om među izvornim dioničarima) zračno prevozi pakete e-trgovine iz Kine u Afriku, na Bliski istok, u Pakistan i dijelove Europe te ih dostavlja vlastitim kuririma (5–10 radnih dana okvirno za eParcel). Prati svoj tovarni list s kodom zemlje (`NG…`, `KE…`, `PK…`, `AE…`) velikim slovima na [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), u aplikaciji Speedafa ili u polju iznad.

## Broj za praćenje Speedafa: kako izgleda

Broj Speedafa počinje kodom odredišne zemlje: NG za Nigeriju, KE za Keniju i tako dalje. Dva oblika, s izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `NG482910573R` | Kod zemlje, 9 znamenki i slovo, obično R, ponekad E. |
| `KE482910573649` | Kod zemlje i 12 znamenki. |
| `PK482910573649T` | Isto s T na kraju. |
| `LP48291057364918` | Nije Speedaf: referenca [Cainiao](carrier:cainiao) s AliExpressa. |

Praćenje Speedafa prima do 20 brojeva odjednom, po jedan u retku. Upiši ih velikim slovima: mala slova čita kao nepoznata. Uopće nemaš broj? Pogledaj [kako pronaći broj za praćenje](guide:find-tracking-number) ili [narudžbe s AliExpressa](guide:aliexpress-orders).

## Što znače statusi praćenja Speedafa

Speedaf skeniranja piše na engleskom, inače na kineskom, a ponekad na jeziku tvoje zemlje. Lokacije se pojavljuju u zagradama, poput 【this】, unutar retka. Redoslijedom kojim ih paket iz Kine prolazi:

| Speedaf piše | Peek prikazuje | Što znači za tebe |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Skladište Speedafa u Kini, navedeno ispred, ima paket. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Spakirano u pošiljku, zatim izašlo iz skladišta. |
| `clearance in progress` | In transit | Izvozna deklaracija u Kini. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Do zračne luke, na let, zatim sletjelo u tvoju zemlju. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Prebačeno iz zračne luke na carinu u tvojoj zemlji. |
| `pending Tax` | At customs | Treba platiti carinu prije nego što ga carina pusti (vidi niže). |
| `Customs clearance tax paid` | At customs | Carina je plaćena; carinjenje se nastavlja. |
| `Customs Clearance Completed` | In transit | Carina ga je pustila. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | U skladištu ili distribucijskom centru Speedafa u tvojoj zemlji. |
| `Received in` | In transit | Ima ga prva poslovnica Speedafa u tvojoj zemlji. Nije novo preuzimanje. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Kreće se između centara Speedafa i poslovnice koja tebi dostavlja. |
| `scanned for delivery` | Out for delivery | Kurir ga ima na dostavi. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Dostava je pomaknuta za drugi dan, naveden u zagradama iza. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Paket je odbijen. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kurir se vratio jer carina nije bila plaćena. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | U poslovnici je Speedafa navedenoj ispred. Preuzmi ga s kodom za preuzimanje. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Dostavljeno ili preuzeto. Redak može navesti mjesto preuzimanja. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Vraća se u skladište Speedafa. |
| `Warehouse received` | Returned to sender | Vraćeni paket ponovno je u skladištu Speedafa. |

Samo `In Transit` može skrivati zadržavanje: kod Speedafa iza njega znači paket zadržan radi inventure. `Products not for personal use` i `Clearance Exception` znače da carina ima pitanje ili problem; `Long Time Tax No Paid,Email To Sender` da carina dugo čeka uplatu i Speedaf piše pošiljatelju. Na kineskom potraži `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") i `包裹【已签收】` ("Delivered").

## Dostava Speedafa: vrata, poslovnica i pokušaji

Speedaf ima vlastite kurire na zadnjoj milji s dostavom od vrata do vrata i pouzećem (COD). Stranica "Look for Service Site" prikazuje lokacije na karti.

Pravila dostave dolaze iz uvjeta pojedine zemlje pisanih za pošiljatelja i razlikuju se. Uvjeti Nigerije i UAE-a pokrivaju domaće dostave Speedafa ondje:

- **Ujedinjeni Arapski Emirati:** "Every shipment will have 3 free delivery attempts"; paket koji se ne može dostaviti vraća se pošiljatelju.
- **Kenija, Uganda i Pakistan:** paket se vraća pošiljatelju ako "cannot be delivered successfully upon a third attempt", ili ako ga odbiješ ili odbiješ platiti naknade. Sve tri dodaju da Speedaf dostavlja na adresu, "but not necessarily to the named receiver in person".
- **Nigerija i UAE:** paket se smatra nedostavljivim ako odbiješ njega ili iznos pouzeća (COD), ako je adresa pogrešna ili izvan područja Speedafa, ili ako traženi dan dostave "exceeds Speedaf holding time". Nijedna ne navodi to vrijeme čuvanja.

Speedaf ne objavljuje rok preuzimanja za svoje poslovnice. Propustio si kurira? Pogledaj [propuštene dostave](guide:missed-delivery).

## Carina kod Speedafa: pending Tax

Ako se duguje carina, praćenje staje na `pending Tax`. Za paket u Južnoafričku Republiku stranica praćenja Speedafa tada uz broj tovarnog lista prikazuje poveznicu "I want to pay taxes", a nakon uplate "Taxes paid".

Ako SMS ili e-pošta traže plaćanje, najprije ih usporedi s praćenjem na speedaf.com: pogledaj [lažne SMS poruke o dostavi](guide:delivery-scam-texts) i [paketi zadržani na carini](guide:customs).

## Paket Speedafa kasni, izgubljen je ili dostavljen, ali nije primljen

**Zapeo.** Ako se praćenje danima ne miče, pogledaj [praćenje paketa iz Kine](guide:tracking-from-china) i [praćenje koje se ne ažurira](guide:tracking-not-updating).

**Tko može potraživati naknadu.** Uvjeti Speedafa za Keniju, Ugandu i Pakistan kažu "The claim is only between the shipper and SPEEDAF"; uvjeti Nigerije i UAE-a "Claims will only be settled with the Shipper." Za online narudžbu pošiljatelj je trgovina, pa od trgovine ili platforme zatraži povrat novca ili novi paket.

**Brzo javi trgovini.** Uvjeti Speedafa propisuju kratke rokove:

- **Oštećenje:** pisano unutar 7 kalendarskih dana od dostave u Keniji i Ugandi, unutar 72 sata u Nigeriji i UAE-u, unutar 48 sati u Saudijskoj Arabiji.
- **Dostavljeno, ali nije primljeno:** osporena potvrda dostave unutar 5 kalendarskih dana u Nigeriji i UAE-u, 5 radnih dana u Pakistanu.
- **Izgubljeno:** u Nigeriji i UAE-u reklamacija praćenja unutar 14 kalendarskih dana od preuzimanja. Bez skeniranja dulje od 24 sata Speedaf traži 7 radnih dana i potom proglašava paket izgubljenim ako nije pronađen.

Stranica praćenja Speedafa navodi tko je potpisao za paket: provjeri to najprije. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received) i [izgubljeni paketi](guide:lost-parcel).

## Kontakt broj i korisnička služba Speedafa

Pročitano 28. listopada 2026. (Egipat i Maroko 8. studenoga, Nigerija i Kina 14. studenoga 2026.), svaka nacionalna stranica Speedafa navodi vlastite kontakte na dnu stranice (Irska i Zambija otvaraju se putem izbornika zemlje: odaberi zemlju, zatim English):

| Zemlja | Telefon | E-pošta | Radno vrijeme |
| --- | --- | --- | --- |
| Nigerija | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (i WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Pon–Pet 8:00–17:00, Sub 8:00–14:00 |
| Gana | +233 30 824 9100 | gh.info@speedaf.com | Pon–Sub 8:30–17:30 |
| Kenija | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Pon–Pet 8:00–18:00, Sub 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | Pon–Pet 9:00–17:00, Sub 9:00–14:00 |
| Zambija | +260 971269390 | zm.info@speedaf.com | Pon–Pet 7:45–17:15, Sub 8:00–13:00 |
| Južnoafrička Republika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | nije navedeno |
| Pakistan | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Pon–Ned 9:00–18:00 |
| UAE | +971 800 178 | ae.info@speedaf.com | Pon–Sub 9:00–18:00 |
| Saudijska Arabija | nije naveden | sa.info@speedaf.com | nije navedeno |
| Irska | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Pon–Pet 8:30–17:30 |
| Egipat | +20 15818, +20 1050383370 | eg.info@speedaf.com | Sub–Čet 9:00–18:00 |
| Maroko | +212 522 100 888 | ma.info@speedaf.com | Pon–Pet 9:00–18:00 |
| Kina | +86 400 888 0975 | info@speedaf.com | Pon–Pet 9:30–18:30 |

Centar za pomoć Speedafa dodaje dežurnu liniju za ostale zemlje na popisu: Kazahstan +7 778 371 9358, Mauricijus 4687316, Maldivi +960 7678788, Švicarska +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, pon–pet 8:00–18:30), Srbija +41 798559737, Crna Gora +382 60021040, Albanija +355 45620111. Svaka stranica ima i obrazac "Customer Support".

## Prati paket Speedafa uz Peek

[Peek](/) prepoznaje broj Speedafa po obliku kad počinje s NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV ili TR, zatim 9 znamenki i R ili E, ili s jednim od tih kodova, CV ili IE, zatim 12 znamenki i T. S 12 znamenki bez T oblik sam nije dovoljan: Peek pita Speedaf i vidjet ćeš "Checking tracking services…", zatim "Speedaf has this parcel." ako Speedaf poznaje broj. Peek ne poznaje oblik broja za Švicarsku, Albaniju, Crnu Goru ni Srbiju: za njih i svaki broj koji ne odgovara nijednom obliku odaberi "Speedaf" putem "Change". Poveznica za praćenje speedaf.com s `tradeNo=` čita se kao Speedaf bez obzira na broj u njoj. Peek šalje broj velikim slovima, pa su mala slova u redu.

Peek čita vlastito praćenje Speedafa: status, povijest, zemlju odredišta i vrijeme dostave. Svako skeniranje nosi sat svoje lokacije, kineski u skladištima, zatim tvoje zemlje, a Peek ga prikazuje u vremenskoj zoni tvog uređaja; na peektracker.com i u aplikacijama za iPhone i Android povijest završava s "Times are in your time zone:" i njezinim nazivom. Speedaf navodi lokacije samo unutar redaka, pa nema karte; očekivani dan dostave Peek obično ne prikazuje: kad Speedaf pomakne dostavu na drugi dan, novi je dan u retku tog skeniranja. Ako Speedaf poznaje broj ali ne prikazuje skeniranja, kao kod nekih starijih paketa, Peek prikazuje "Waiting for Speedaf" i nastavlja provjeravati; za 12-znamenkasti broj koji nije zaveden pod Speedaf stranica paketa pita "Do you know who delivers it?" dok ga neki prijevoznik ne prepozna. Ako Speedaf ni dva dana kasnije ne poznaje broj paketa zavedenog pod Speedaf i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica.

Ime osobe koja je potpisala za paket ostaje u skeniranju dostave za tebe; podijeljena poveznica ga skriva i prikazuje to skeniranje kao `Delivered`. Peek izostavlja i potvrdu dostave, poveznicu za plaćanje carine i broj kutija te prati samo broj koji si dodao, ne ostale kutije tovarnog lista. Speedaf dostavlja sam, pa nema drugog prijevoznika.

Dok imaš paket otvoren ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta i do svake 2 minute od 6:00 po lokalnom vremenu na dan kad Speedaf skenira paket na dostavi, dok odgovara vlastito praćenje Speedafa (samo preko servisa za praćenje svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svaki sat. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Nakon dva dana bez vijesti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez vijesti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može te obavještavati za svako skeniranje, samo važne korake ili "Delivery only". Ne može platiti carinu, ponovno zakazati dostavu ni kontaktirati Speedaf ili trgovinu umjesto tebe.

## Pitanja o praćenju Speedafa

### Je li Speedaf Express pouzdan?

Da. Speedaf je logistička tvrtka osnovana 2019., sa ZTO-om među izvornim dioničarima, koja vodi vlastito praćenje na speedaf.com i kurire na zadnjoj milji diljem Afrike, Bliskog istoka, Pakistana i odabranih europskih tržišta.

### U koje zemlje Speedaf dostavlja i koliko to traje?

Speedaf uz Kinu navodi Egipat, Južnoafričku Republiku, Maroko, UAE, Ganu, Nigeriju, Keniju, Ugandu, Saudijsku Arabiju, Pakistan, Kazahstan, Mauricijus, Maldive, Švicarsku, Crnu Goru, Albaniju, Irsku, Srbiju i Zambiju. Njegova usluga eParcel navodi okvirno vrijeme prijenosa 5–10 radnih dana iz Kine (nije zajamčeno).

### Što znači "pending Tax" u praćenju Speedafa?

Carina ili porez dospijevaju prije nego što carina u tvojoj zemlji pusti paket (za Južnoafričku Republiku speedaf.com dodaje poveznicu "I want to pay taxes"). Nakon uplate slijede `Customs clearance tax paid` i `Customs Clearance Completed`.

### Koliko pokušaja dostave radi Speedaf?

U UAE-u uvjeti Speedafa navode 3 besplatna pokušaja dostave, a u Keniji, Ugandi i Pakistanu paket se vraća pošiljatelju ako treći pokušaj ne uspije ili odbiješ dostavu ili naknade.

### Kako kontaktirati korisničku službu Speedafa u Nigeriji, Keniji, Gani, Pakistanu ili UAE-u?

Koristi lokalnu liniju ili e-poštu svoje zemlje iz tablice iznad — npr. Nigerija `+234 800 070 7070`, Kenija `+254 741 000 666`, Gana `+233 30 824 9100`, Pakistan `+92 311 118 7654` ili UAE `+971 800 178`. Reklamacije se rješavaju samo s pošiljateljem, pa brzo kontaktiraj i trgovinu.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – osnovan 2019., ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – zemlje; kontakti Irske i Zambije (odaberi zemlju, zatim English); kontakti Kine (pročitano 14. studenoga 2026.)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – paketi iz Kine za online prodavače, 5-10 radnih dana
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – vlastiti kuriri na zadnjoj milji, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, od vrata do vrata
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – vrijeme prijenosa; praćenje na stranici ili u aplikaciji za korisnike, linije po zemljama (pročitano 14. studenoga 2026.)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – do 20 brojeva; poveznica za carinu za Južnoafričku Republiku
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – karta lokacija
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – obrazac za kontakt
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefoni, e-pošta, radno vrijeme, WhatsApp (pročitano 14. studenoga 2026.)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefon, e-pošta, radno vrijeme
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefoni, e-pošta, radno vrijeme, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefon, e-pošta, radno vrijeme
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefoni, e-pošta, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefon, e-pošta, radno vrijeme, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefon, e-pošta, radno vrijeme
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-pošta
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefoni, e-pošta, radno vrijeme (pročitano 8. studenoga 2026.)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefon, e-pošta, radno vrijeme (pročitano 8. studenoga 2026.)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – pokušaji, odbijanje, primatelj, reklamacije, rokovi dostave
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – isto za Ugandu
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – pokušaji, primatelj, reklamacije, osporena dostava
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – domaća dostava: pokušaji, nedostavljivi paketi, rokovi reklamacija, reklamacije s pošiljateljem
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – domaća dostava: nedostavljivi paketi, rokovi reklamacija, reklamacije s pošiljateljem
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – oštećenje unutar 48 sati
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mreža, oblici brojeva (RE, RW i TR provjereni 8. studenoga 2026.), tekstovi i značenja skeniranja, što prikazuju stranica Speedafa i Peek
:::
