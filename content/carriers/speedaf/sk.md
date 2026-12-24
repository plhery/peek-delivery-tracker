---
title: Sledovanie Speedaf Express: čísla, stavy a kontakty
description: Sledujte balík Speedaf Express (速达非) z Číny do Nigérie, Kene, Ghany, Pakistanu či SAE: čísla NG/KE/PK, stav pending Tax, 3 pokusy a kontakty.
slug: speedaf-sledovanie-zasielky
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, založená v roku 2019 so ZTO medzi pôvodnými akcionármi) letecky prepravuje e-commerce balíky z Číny do Afriky, na Blízky východ, do Pakistanu a častí Európy a doručuje ich vlastnými kuriérmi (orientačný čas pri eParcel 5–10 pracovných dní). Sledujte svoj nákladný list s kódom krajiny (`NG…`, `KE…`, `PK…`, `AE…`) veľkými písmenami na [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), v aplikácii Speedaf alebo v poli vyššie.

## Sledovacie číslo Speedaf: ako vyzerá

Číslo Speedaf sa začína kódom cieľovej krajiny: NG pre Nigériu, KE pre Keňu a podobne. Dva formáty s vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `NG482910573R` | Kód krajiny, 9 číslic a písmeno, zvyčajne R, niekedy E. |
| `KE482910573649` | Kód krajiny a 12 číslic. |
| `PK482910573649T` | To isté s písmenom T na konci. |
| `LP48291057364918` | Nie je Speedaf: referencia [Cainiao](carrier:cainiao) z AliExpressu. |

Sledovanie Speedaf prijíma až 20 čísel naraz, jedno na riadok. Píšte ich veľkými písmenami: malé písmená číta ako neznáme. Nemáte vôbec žiadne číslo? Pozrite [ako nájsť sledovacie číslo](guide:find-tracking-number) alebo [objednávky AliExpress](guide:aliexpress-orders).

## Čo znamenajú stavy sledovania Speedaf

Speedaf píše skeny po anglicky, inak po čínsky a niekedy v jazyku vašej krajiny. Pobočky sa uvádzajú v zátvorkách, napríklad 【this】, vnútri riadku. V poradí, v akom nimi prechádza balík z Číny:

| Speedaf uvádza | Peek zobrazí | Čo to pre vás znamená |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Sklad Speedaf v Číne, uvedený pred textom, prevzal balík. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Zaradené do dávky a potom odoslané zo skladu. |
| `clearance in progress` | In transit | Vývozné colné vyhlásenie v Číne. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Na letisko, na nákladný let a potom pristálo vo vašej krajine. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Odovzdané z letiska na colnicu vo vašej krajine. |
| `pending Tax` | At customs | Pred prepustením z colnice treba uhradiť clo (pozrite nižšie). |
| `Customs clearance tax paid` | At customs | Clo je zaplatené; colné konanie pokračuje. |
| `Customs Clearance Completed` | In transit | Colnica balík prepustila. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | V sklade alebo distribučnom centre Speedaf vo vašej krajine. |
| `Received in` | In transit | Prevzala ho prvá pobočka Speedaf vo vašej krajine. Nejde o nové vyzdvihnutie. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Presun medzi centrami Speedaf a pobočkou, ktorá doručuje vám. |
| `scanned for delivery` | Out for delivery | Balík má kuriér na doručenie. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Doručenie sa presunulo na iný deň, uvedený v zátvorkách za textom. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Balík bol odmietnutý. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kuriér sa vrátil, pretože clo nebolo uhradené. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Čaká na pobočke Speedaf uvedenej pred textom. Vyzdvihnite ho s kódom. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Doručené alebo vyzdvihnuté. Riadok môže uviesť výdajné miesto. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Vracia sa do skladu Speedaf. |
| `Warehouse received` | Returned to sender | Vrátený balík je späť v sklade Speedaf. |

Samotné `In Transit` môže skrývať zadržanie: kód Speedaf pod ním označuje balík pozdržaný kvôli inventúre. `Products not for personal use` a `Clearance Exception` znamenajú otázku či problém na colnici; `Long Time Tax No Paid,Email To Sender` znamená, že clo dlho nebolo zaplatené a Speedaf píše odosielateľovi. V čínštine hľadajte `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") a `包裹【已签收】` ("Delivered").

## Doručenie Speedaf: k dverám, pobočka a pokusy

Speedaf prevádzkuje vlastných kuriérov na poslednej míli s doručením k dverám a na dobierku (COD). Stránka "Look for Service Site" ukazuje pobočky na mape.

Pravidlá doručenia pochádzajú z podmienok jednotlivých krajín napísaných pre odosielateľa a líšia sa. Podmienky Nigérie a SAE platia pre tamojšie vnútroštátne doručenia Speedaf:

- **Spojené arabské emiráty:** "Every shipment will have 3 free delivery attempts"; nedoručiteľný balík sa vracia odosielateľovi.
- **Keňa, Uganda a Pakistan:** balík sa vracia odosielateľovi, ak "cannot be delivered successfully upon a third attempt", alebo ak ho odmietnete či odmietnete zaplatiť poplatky. Všetky tri krajiny dodávajú, že Speedaf doručuje na adresu, "but not necessarily to the named receiver in person".
- **Nigéria a SAE:** balík sa považuje za nedoručiteľný, ak odmietnete balík alebo sumu dobierky (COD), ak je adresa nesprávna či mimo oblasti Speedaf alebo ak požadovaný deň doručenia "exceeds Speedaf holding time". Ani jedna krajina túto dobu uloženia neuvádza.

Speedaf nezverejňuje lehotu na vyzdvihnutie na svojich pobočkách. Zmeškali ste kuriéra? Pozrite [zmeškané doručenia](guide:missed-delivery).

## Colný poplatok Speedaf: stav pending Tax

Ak treba zaplatiť clo, sledovanie sa zastaví na `pending Tax`. Pri balíku do Juhoafrickej republiky potom stránka sledovania Speedaf vedľa čísla nákladného listu zobrazí odkaz "I want to pay taxes" a po úhrade "Taxes paid".

Ak po vás platbu žiada SMS alebo e-mail, najprv ju porovnajte so sledovaním na speedaf.com: pozrite [podvodné SMS o doručení](guide:delivery-scam-texts) a [balíky zadržané na colnici](guide:customs).

## Balík Speedaf mešká, stratil sa alebo je doručený, ale nedostaný

**Zasekol sa.** Ak sa sledovanie niekoľko dní nepohlo, pozrite [sledovanie balíka z Číny](guide:tracking-from-china) a [sledovanie, ktoré sa neaktualizuje](guide:tracking-not-updating).

**Kto môže reklamovať.** Podmienky Speedaf pre Keňu, Ugandu a Pakistan uvádzajú "The claim is only between the shipper and SPEEDAF"; podmienky Nigérie a SAE "Claims will only be settled with the Shipper." Pri online objednávke je odosielateľom obchod, preto požiadajte obchod alebo trhovisko o vrátenie peňazí či nový balík.

**Oznámte to obchodu rýchlo.** Podmienky Speedaf stanovujú krátke lehoty:

- **Poškodenie:** písomne do 7 kalendárnych dní od doručenia v Keni a Ugande, do 72 hodín v Nigérii a SAE, do 48 hodín v Saudskej Arábii.
- **Doručené, ale nedostané:** spochybnenie potvrdenia o doručení do 5 kalendárnych dní v Nigérii a SAE, do 5 pracovných dní v Pakistane.
- **Strata:** v Nigérii a SAE reklamácia sledovania do 14 kalendárnych dní od vyzdvihnutia. Bez skenu dlhšie než 24 hodín Speedaf pátra 7 pracovných dní a potom vyhlási balík za stratený, ak sa nenájde.

Stránka sledovania Speedaf uvádza, kto balík podpísal: skontrolujte to najskôr. Viac v [doručené, ale nedostané](guide:delivered-not-received) a [stratené balíky](guide:lost-parcel).

## Kontaktné číslo Speedaf a zákaznícka podpora

Podľa stavu k 28. októbru 2026 (Egypt a Maroko k 8. novembru, Nigéria a Čína k 14. novembru 2026) uvádza každý národný web Speedaf vlastné kontakty v päte stránky (Írsko a Zambia sa otvárajú cez výber krajiny: zvoľte krajinu, potom English):

| Krajina | Telefón | E-mail | Prevádzkový čas |
| --- | --- | --- | --- |
| Nigéria | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (aj WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Po–Pi 8:00–17:00, So 8:00–14:00 |
| Ghana | +233 30 824 9100 | gh.info@speedaf.com | Po–So 8:30–17:30 |
| Keňa | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Po–Pi 8:00–18:00, So 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | Po–Pi 9:00–17:00, So 9:00–14:00 |
| Zambia | +260 971269390 | zm.info@speedaf.com | Po–Pi 7:45–17:15, So 8:00–13:00 |
| Juhoafrická republika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | neuvedené |
| Pakistan | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Po–Ne 9:00–18:00 |
| SAE | +971 800 178 | ae.info@speedaf.com | Po–So 9:00–18:00 |
| Saudská Arábia | neuvedené | sa.info@speedaf.com | neuvedené |
| Írsko | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Po–Pi 8:30–17:30 |
| Egypt | +20 15818, +20 1050383370 | eg.info@speedaf.com | So–Št 9:00–18:00 |
| Maroko | +212 522 100 888 | ma.info@speedaf.com | Po–Pi 9:00–18:00 |
| Čína | +86 400 888 0975 | info@speedaf.com | Po–Pi 9:30–18:30 |

Centrum pomoci Speedaf pridáva linku pre ostatné krajiny na zozname: Kazachstan +7 778 371 9358, Maurícius 4687316, Maldivy +960 7678788, Švajčiarsko +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, po–pi 8:00–18:30), Srbsko +41 798559737, Čierna Hora +382 60021040, Albánsko +355 45620111. Každý web má aj formulár "Customer Support".

## Sledovanie balíka Speedaf v Peeku

[Peek](/) rozpozná číslo Speedaf podľa tvaru, keď sa začína NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV alebo TR a nasleduje 9 číslic a R alebo E, alebo keď za jedným z týchto kódov, CV alebo IE nasleduje 12 číslic a T. Ak je za kódom 12 číslic bez T, samotný tvar nestačí: Peek sa opýta Speedaf a zobrazí sa "Checking tracking services…", potom "Speedaf has this parcel.", ak Speedaf číslo pozná. Pre Švajčiarsko, Albánsko, Čiernu Horu ani Srbsko Peek tvar čísla nepozná: pri nich a pri číslach nezodpovedajúcich žiadnemu tvaru vyberte "Speedaf" cez "Change". Sledovací odkaz speedaf.com s `tradeNo=` sa číta ako Speedaf bez ohľadu na číslo v ňom. Peek odosiela číslo veľkými písmenami, takže malé písmená nevadia.

Peek číta vlastné sledovanie Speedaf: stav, históriu, cieľovú krajinu a čas doručenia. Každý sken nesie čas svojej pobočky – čínsky v skladoch, potom čas vašej krajiny – a Peek ho zobrazí v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android sa história končí textom "Times are in your time zone:" a jej názvom. Speedaf uvádza pobočky iba vnútri riadkov, takže mapa chýba; očakávaný deň doručenia Peek zvyčajne neukazuje: keď Speedaf presunie doručenie na iný deň, nový deň je v riadku tohto skenu. Ak Speedaf číslo pozná, no neukazuje skeny, ako pri niektorých starších balíkoch, Peek zobrazí "Waiting for Speedaf" a pokračuje v kontrolách; pri 12-miestnom čísle nezaradenom pod Speedaf sa stránka balíka pýta "Do you know who delivers it?", kým ho niektorý dopravca nespozná. Ak Speedaf ani o dva dni nepozná číslo balíka vedeného pod Speedaf a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz.

Meno toho, kto balík podpísal, zostáva pre vás v skene doručenia; zdieľaný odkaz ho skryje a ukáže tento sken ako `Delivered`. Peek tiež vynecháva potvrdenie o doručení, odkaz na úhradu cla a počet škatúľ a sleduje len pridané číslo, nie ostatné škatule nákladného listu. Speedaf doručuje sám, takže druhý dopravca nie je.

Kým máte balík otvorený alebo v deň doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď Speedaf naskenuje balík do rozvozu, kým odpovedá vlastné sledovanie Speedaf (iba cez sledovacie služby každú hodinu, každé 3 hodiny po tichom dni a až každých 15 minút v ten deň); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Po dvoch dňoch bez správ (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez správ v stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na každý sken, len dôležité kroky alebo "Delivery only". Nemôže za vás zaplatiť clo, preobjednať doručenie ani kontaktovať Speedaf či obchod.

## Otázky o sledovaní Speedaf

### Je Speedaf Express dôveryhodný?

Áno. Speedaf je logistická spoločnosť založená v roku 2019 so ZTO medzi pôvodnými akcionármi, ktorá prevádzkuje vlastné sledovanie na speedaf.com a kuriérov na poslednej míli v Afrike, na Blízkom východe, v Pakistane a na vybraných európskych trhoch.

### Do ktorých krajín Speedaf doručuje a ako dlho to trvá?

Okrem Číny uvádza Speedaf Egypt, Juhoafrickú republiku, Maroko, SAE, Ghanu, Nigériu, Keňu, Ugandu, Saudskú Arábiu, Pakistan, Kazachstan, Maurícius, Maldivy, Švajčiarsko, Čiernu Horu, Albánsko, Írsko, Srbsko a Zambiu. Služba eParcel uvádza orientačný čas prepravy z Číny 5–10 pracovných dní (bez záruky).

### Čo znamená "pending Tax" vo sledovaní Speedaf?

Pred prepustením balíka colnicou vo vašej krajine treba zaplatiť clo alebo daň (pre Juhoafrickú republiku pridáva speedaf.com odkaz "I want to pay taxes"). Po zaplatení nasledujú `Customs clearance tax paid` a `Customs Clearance Completed`.

### Koľko pokusov o doručenie Speedaf robí?

V SAE uvádzajú podmienky Speedaf 3 bezplatné pokusy o doručenie a v Keni, Ugande a Pakistane sa balík vracia odosielateľovi, ak tretí pokus zlyhá alebo odmietnete doručenie či poplatky.

### Ako kontaktovať zákaznícku podporu Speedaf v Nigérii, Keni, Ghane, Pakistane alebo SAE?

Použite miestnu linku alebo e-mail vašej krajiny z tabuľky vyššie — napr. Nigéria `+234 800 070 7070`, Keňa `+254 741 000 666`, Ghana `+233 30 824 9100`, Pakistan `+92 311 118 7654` alebo SAE `+971 800 178`. Reklamácie sa riešia iba s odosielateľom, preto tiež rýchlo kontaktujte obchod.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – založené 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – krajiny; kontakty Írska a Zambie (vyberte krajinu, potom English); kontakty Číny (čítané 14. novembra 2026)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – balíky z Číny pre online predajcov, 5-10 pracovných dní
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – vlastní kuriéri na poslednej míli, dobierka COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, doručenie k dverám
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – čas prepravy; sledovanie na webe alebo v aplikácii pre zákazníkov, linky podľa krajín (čítané 14. novembra 2026)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – až 20 čísel; odkaz na úhradu cla v Juhoafrickej republike
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – mapa pobočiek
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – kontaktný formulár
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefóny, e-maily, prevádzkový čas, WhatsApp (čítané 14. novembra 2026)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefón, e-mail, prevádzkový čas
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefóny, e-mail, prevádzkový čas, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefón, e-mail, prevádzkový čas
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefóny, e-mail, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefón, e-mail, prevádzkový čas, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefón, e-mail, prevádzkový čas
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-mail
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefóny, e-mail, prevádzkový čas (čítané 8. novembra 2026)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefón, e-mail, prevádzkový čas (čítané 8. novembra 2026)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – pokusy, odmietnutie, príjemca, reklamácie, dodacie lehoty
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – to isté pre Ugandu
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – pokusy, príjemca, reklamácie, sporné doručenie
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – vnútroštátne doručenie: pokusy, nedoručiteľné balíky, reklamačné lehoty, reklamácie s odosielateľom
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – vnútroštátne doručenie: nedoručiteľné balíky, reklamačné lehoty, reklamácie s odosielateľom
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – poškodenie do 48 hodín
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – sieť, tvary čísel (RE, RW a TR overené 8. novembra 2026), znenia a významy skenov, čo zobrazuje stránka Speedaf a Peek
:::
