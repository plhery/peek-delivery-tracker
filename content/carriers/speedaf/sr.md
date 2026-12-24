---
title: Praćenje Speedaf Express: brojevi, statusi i kontakti
description: Prati paket Speedaf Express (速达非) iz Kine u Nigeriju, Keniju, Ganu, Pakistan ili UAE: brojevi NG/KE/PK, status pending Tax, 3 pokušaja i telefoni.
slug: speedaf-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, osnovan 2019. sa ZTO-om među izvornim akcionarima) vazdušno prevozi pakete e-trgovine iz Kine u Afriku, na Bliski istok, u Pakistan i delove Evrope, dostavljajući ih sopstvenim kuririma (5–10 radnih dana okvirno za eParcel). Prati svoj tovarni list sa kodom zemlje (`NG…`, `KE…`, `PK…`, `AE…`) velikim slovima na [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), u aplikaciji Speedafa ili u polju iznad.

## Broj za praćenje Speedafa: kako izgleda

Broj Speedafa počinje kodom odredišne zemlje: NG za Nigeriju, KE za Keniju i tako dalje. Dva oblika, sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `NG482910573R` | Kod zemlje, 9 cifara i slovo, obično R, ponekad E. |
| `KE482910573649` | Kod zemlje i 12 cifara. |
| `PK482910573649T` | Isto sa T na kraju. |
| `LP48291057364918` | Nije Speedaf: referenca [Cainiao](carrier:cainiao) sa AliExpressa. |

Praćenje Speedafa prima do 20 brojeva odjednom, po jedan u redu. Upiši ih velikim slovima: mala slova čita kao nepoznata. Uopšte nemaš broj? Pogledaj [kako pronaći broj za praćenje](guide:find-tracking-number) ili [porudžbine sa AliExpressa](guide:aliexpress-orders).

## Šta znače statusi praćenja Speedafa

Speedaf skeniranja piše na engleskom, inače na kineskom, a ponekad na jeziku tvoje zemlje. Lokacije se pojavljuju u zagradama, poput 【this】, unutar reda. Redosledom kojim ih paket iz Kine prolazi:

| Speedaf piše | Peek prikazuje | Šta znači za tebe |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Skladište Speedafa u Kini, navedeno ispred, ima paket. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Spakovano u pošiljku, zatim izašlo iz skladišta. |
| `clearance in progress` | In transit | Izvozna deklaracija u Kini. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Do aerodroma, na let, zatim sletelo u tvoju zemlju. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Prebačeno sa aerodroma na carinu u tvojoj zemlji. |
| `pending Tax` | At customs | Treba platiti carinu pre nego što ga carina pusti (vidi ispod). |
| `Customs clearance tax paid` | At customs | Carina je plaćena; carinjenje se nastavlja. |
| `Customs Clearance Completed` | In transit | Carina ga je pustila. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | U skladištu ili distributivnom centru Speedafa u tvojoj zemlji. |
| `Received in` | In transit | Ima ga prva poslovnica Speedafa u tvojoj zemlji. Nije novo preuzimanje. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Kreće se između centara Speedafa i poslovnice koja tebi dostavlja. |
| `scanned for delivery` | Out for delivery | Kurir ga ima na dostavi. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Dostava je pomerena za drugi dan, naveden u zagradama iza. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Paket je odbijen. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kurir se vratio jer carina nije bila plaćena. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | U poslovnici je Speedafa navedenoj ispred. Preuzmi ga sa kodom za preuzimanje. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Dostavljeno ili preuzeto. Red može da navede mesto preuzimanja. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Vraća se u skladište Speedafa. |
| `Warehouse received` | Returned to sender | Vraćeni paket ponovo je u skladištu Speedafa. |

Samo `In Transit` može da skriva zadržavanje: kod Speedafa iza njega znači paket zadržan radi popisa. `Products not for personal use` i `Clearance Exception` znače da carina ima pitanje ili problem; `Long Time Tax No Paid,Email To Sender` da carina dugo čeka uplatu i Speedaf piše pošiljaocu. Na kineskom potraži `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") i `包裹【已签收】` ("Delivered").

## Dostava Speedafa: vrata, poslovnica i pokušaji

Speedaf ima sopstvene kurire na poslednjoj milji sa dostavom od vrata do vrata i pouzećem (COD). Stranica "Look for Service Site" prikazuje lokacije na mapi.

Pravila dostave dolaze iz uslova pojedine zemlje pisanih za pošiljaoca i razlikuju se. Uslovi Nigerije i UAE pokrivaju domaće dostave Speedafa tamo:

- **Ujedinjeni Arapski Emirati:** "Every shipment will have 3 free delivery attempts"; paket koji ne može da se dostavi vraća se pošiljaocu.
- **Kenija, Uganda i Pakistan:** paket se vraća pošiljaocu ako "cannot be delivered successfully upon a third attempt", ili ako ga odbiješ ili odbiješ da platiš naknade. Sve tri dodaju da Speedaf dostavlja na adresu, "but not necessarily to the named receiver in person".
- **Nigerija i UAE:** paket se smatra nedostavljivim ako odbiješ njega ili iznos pouzeća (COD), ako je adresa pogrešna ili van područja Speedafa, ili ako traženi dan dostave "exceeds Speedaf holding time". Nijedna ne navodi to vreme čuvanja.

Speedaf ne objavljuje rok preuzimanja za svoje poslovnice. Propustio si kurira? Pogledaj [propuštene dostave](guide:missed-delivery).

## Carina kod Speedafa: pending Tax

Ako se duguje carina, praćenje staje na `pending Tax`. Za paket u Južnoafričku Republiku stranica praćenja Speedafa tada uz broj tovarnog lista prikazuje link "I want to pay taxes", a posle uplate "Taxes paid".

Ako SMS ili imejl traže plaćanje, najpre ih uporedi sa praćenjem na speedaf.com: pogledaj [lažne SMS poruke o dostavi](guide:delivery-scam-texts) i [paketi zadržani na carini](guide:customs).

## Paket Speedafa kasni, izgubljen je ili dostavljen, ali nije primljen

**Zapeo.** Ako se praćenje danima ne pomera, pogledaj [praćenje paketa iz Kine](guide:tracking-from-china) i [praćenje koje se ne ažurira](guide:tracking-not-updating).

**Ko može da potražuje naknadu.** Uslovi Speedafa za Keniju, Ugandu i Pakistan kažu "The claim is only between the shipper and SPEEDAF"; uslovi Nigerije i UAE "Claims will only be settled with the Shipper." Za onlajn porudžbinu pošiljalac je prodavnica, pa od prodavnice ili platforme zatraži povraćaj novca ili novi paket.

**Brzo javi prodavnici.** Uslovi Speedafa propisuju kratke rokove:

- **Oštećenje:** pisano u roku od 7 kalendarskih dana od dostave u Keniji i Ugandi, u roku od 72 sata u Nigeriji i UAE, u roku od 48 sati u Saudijskoj Arabiji.
- **Dostavljeno, ali nije primljeno:** osporena potvrda dostave u roku od 5 kalendarskih dana u Nigeriji i UAE, 5 radnih dana u Pakistanu.
- **Izgubljeno:** u Nigeriji i UAE reklamacija praćenja u roku od 14 kalendarskih dana od preuzimanja. Bez skeniranja duže od 24 sata Speedaf traži 7 radnih dana i potom proglašava paket izgubljenim ako nije pronađen.

Stranica praćenja Speedafa navodi ko je potpisao za paket: proveri to najpre. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received) i [izgubljeni paketi](guide:lost-parcel).

## Kontakt broj i korisnička služba Speedafa

Pročitano 28. oktobra 2026. (Egipat i Maroko 8. novembra, Nigerija i Kina 14. novembra 2026.), svaka nacionalna stranica Speedafa navodi sopstvene kontakte na dnu stranice (Irska i Zambija otvaraju se putem izbora zemlje: izaberi zemlju, zatim English):

| Zemlja | Telefon | Imejl | Radno vreme |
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

Centar za pomoć Speedafa dodaje dežurnu liniju za ostale zemlje na listi: Kazahstan +7 778 371 9358, Mauricijus 4687316, Maldivi +960 7678788, Švajcarska +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, pon–pet 8:00–18:30), Srbija +41 798559737, Crna Gora +382 60021040, Albanija +355 45620111. Svaka stranica ima i obrazac "Customer Support".

## Prati paket Speedafa uz Peek

[Peek](/) prepoznaje broj Speedafa po obliku kad počinje sa NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV ili TR, zatim 9 cifara i R ili E, ili sa jednim od tih kodova, CV ili IE, zatim 12 cifara i T. Sa 12 cifara bez T oblik sam nije dovoljan: Peek pita Speedaf i videćeš "Checking tracking services…", zatim "Speedaf has this parcel." ako Speedaf poznaje broj. Peek ne poznaje oblik broja za Švajcarsku, Albaniju, Crnu Goru ni Srbiju: za njih i svaki broj koji ne odgovara nijednom obliku izaberi "Speedaf" putem "Change". Link za praćenje speedaf.com sa `tradeNo=` čita se kao Speedaf bez obzira na broj u njemu. Peek šalje broj velikim slovima, pa su mala slova u redu.

Peek čita sopstveno praćenje Speedafa: status, istoriju, zemlju odredišta i vreme dostave. Svako skeniranje nosi sat svoje lokacije, kineski u skladištima, zatim tvoje zemlje, a Peek ga prikazuje u vremenskoj zoni tvog uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava sa "Times are in your time zone:" i njenim nazivom. Speedaf navodi lokacije samo unutar redova, pa nema mape; očekivani dan dostave Peek obično ne prikazuje: kada Speedaf pomeri dostavu na drugi dan, novi dan je u redu tog skeniranja. Ako Speedaf poznaje broj ali ne prikazuje skeniranja, kao kod nekih starijih paketa, Peek prikazuje "Waiting for Speedaf" i nastavlja da proverava; za 12-cifreni broj koji nije zaveden pod Speedaf stranica paketa pita "Do you know who delivers it?" dok ga neki prevoznik ne prepozna. Ako Speedaf ni dva dana kasnije ne poznaje broj paketa zavedenog pod Speedaf i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link.

Ime osobe koja je potpisala za paket ostaje u skeniranju dostave za tebe; podeljeni link ga skriva i prikazuje to skeniranje kao `Delivered`. Peek izostavlja i potvrdu dostave, link za plaćanje carine i broj kutija, i prati samo broj koji si dodao, ne ostale kutije tovarnog lista. Speedaf dostavlja sam, pa nema drugog prevoznika.

Dok imaš paket otvoren ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta i do svaka 2 minuta od 6:00 po lokalnom vremenu na dan kad Speedaf skenira paket na dostavi, dok odgovara sopstveno praćenje Speedafa (samo preko servisa za praćenje svakog sata, na svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Posle dva dana bez vesti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek proverava svakog sata, a na svakih 6 sati posle sedam dana bez vesti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da te obaveštava za svako skeniranje, samo važne korake ili "Delivery only". Ne može da plati carinu, ponovo zakaže dostavu ni kontaktira Speedaf ili prodavnicu umesto tebe.

## Pitanja o praćenju Speedafa

### Da li je Speedaf Express pouzdan?

Da. Speedaf je logistička kompanija osnovana 2019., sa ZTO-om među izvornim akcionarima, koja vodi sopstveno praćenje na speedaf.com i kurire na poslednjoj milji širom Afrike, Bliskog istoka, Pakistana i odabranih evropskih tržišta.

### U koje zemlje Speedaf dostavlja i koliko to traje?

Speedaf uz Kinu navodi Egipat, Južnoafričku Republiku, Maroko, UAE, Ganu, Nigeriju, Keniju, Ugandu, Saudijsku Arabiju, Pakistan, Kazahstan, Mauricijus, Maldive, Švajcarsku, Crnu Goru, Albaniju, Irsku, Srbiju i Zambiju. Njegova usluga eParcel navodi okvirno vreme prenosa 5–10 radnih dana iz Kine (nije zagarantovano).

### Šta znači "pending Tax" u praćenju Speedafa?

Carina ili porez dospevaju pre nego što carina u tvojoj zemlji pusti paket (za Južnoafričku Republiku speedaf.com dodaje link "I want to pay taxes"). Posle uplate slede `Customs clearance tax paid` i `Customs Clearance Completed`.

### Koliko pokušaja dostave radi Speedaf?

U UAE uslovi Speedafa navode 3 besplatna pokušaja dostave, a u Keniji, Ugandi i Pakistanu paket se vraća pošiljaocu ako treći pokušaj ne uspe ili odbiješ dostavu ili naknade.

### Kako da kontaktiram korisničku službu Speedafa u Nigeriji, Keniji, Gani, Pakistanu ili UAE?

Koristi lokalnu liniju ili imejl svoje zemlje iz tabele iznad — npr. Nigerija `+234 800 070 7070`, Kenija `+254 741 000 666`, Gana `+233 30 824 9100`, Pakistan `+92 311 118 7654` ili UAE `+971 800 178`. Reklamacije se rešavaju samo sa pošiljaocem, pa brzo kontaktiraj i prodavnicu.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – osnovan 2019., ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – zemlje; kontakti Irske i Zambije (izaberi zemlju, zatim English); kontakti Kine (pročitano 14. novembra 2026.)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – paketi iz Kine za onlajn prodavce, 5-10 radnih dana
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – sopstveni kuriri na poslednjoj milji, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, od vrata do vrata
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – vreme prenosa; praćenje na sajtu ili u aplikaciji za korisnike, linije po zemljama (pročitano 14. novembra 2026.)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – do 20 brojeva; link za carinu za Južnoafričku Republiku
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – mapa lokacija
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – obrazac za kontakt
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefoni, imejl, radno vreme, WhatsApp (pročitano 14. novembra 2026.)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefon, imejl, radno vreme
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefoni, imejl, radno vreme, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefon, imejl, radno vreme
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefoni, imejl, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefon, imejl, radno vreme, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefon, imejl, radno vreme
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – imejl
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefoni, imejl, radno vreme (pročitano 8. novembra 2026.)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefon, imejl, radno vreme (pročitano 8. novembra 2026.)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – pokušaji, odbijanje, primalac, reklamacije, rokovi dostave
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – isto za Ugandu
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – pokušaji, primalac, reklamacije, osporena dostava
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – domaća dostava: pokušaji, nedostavljivi paketi, rokovi reklamacija, reklamacije sa pošiljaocem
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – domaća dostava: nedostavljivi paketi, rokovi reklamacija, reklamacije sa pošiljaocem
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – oštećenje u roku od 48 sati
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mreža, oblici brojeva (RE, RW i TR provereni 8. novembra 2026.), tekstovi i značenja skeniranja, šta prikazuju stranica Speedafa i Peek
:::
