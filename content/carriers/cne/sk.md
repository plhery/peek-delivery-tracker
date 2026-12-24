---
title: Sledovanie CNE Express: čísla 3A5V, stavy a kontakt
description: Sledujte zásielku CNE Express (递一物流) z Číny: formát 3A5V…, stavy Arrived at destination a colnica, miestni partneri, dodacia lehota a kontakt.
slug: cne-express-sledovanie-zasielky
published: 2026-12-05
updated: 2026-12-25
---

Sledujte zásielku CNE Express (递一物流, CNE EXPRESS CO LTD, spoločnosť založená v Šanghaji v roku 2003) z Číny vložením jej čísla v tvare `3A5V` + 9 číslic do poľa vyššie alebo do [anglického sledovania CNE](https://www.cne.com/en/track). CNE posiela cezhraničné objednávky pre predajcov na eBay, Walmart, TikTok, Temu a SHEIN a záverečné doručenie odovzdáva miestnym partnerom, ako sú USPS, Royal Mail, DHL, La Poste, Evri, GLS alebo DPD — pozrite si `Last mile number` v časti `Shipment Information` na webe CNE alebo nechajte Peek rozpoznané odovzdania sledovať automaticky.

## Sledovacie číslo CNE Express: ako vyzerá

CNE nezverejňuje oficiálny formát čísel. Tvar, ktorý Peek rozpozná ako CNE, s vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `3A5V482910573` | 3A5V a 9 číslic: číslo CNE Express. |
| `3A5V48291057` | Iba 8 číslic: nezodpovedá tvaru CNE. Peek CNE neuvedie a tvar nesedí žiadnemu dopravcovi, takže po pridaní Peek číslo vyhľadá cez sledovacie služby. Skontrolujte, či nechýba číslica. |

Malé písmená, medzery ani pomlčky v Peeku nevadia. Sledovanie CNE prijme naraz niekoľko čísel oddelených medzerami alebo čiarkami.

**Kde ho nájdete.** V e-maile o odoslaní od predajcu alebo na stránke objednávky. Ak ho neviete nájsť, pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number), prípadne návody pre [objednávky Temu](guide:temu-orders) a [objednávky SHEIN](guide:shein-orders).

**Ďalšie čísla.** V časti `Shipment Information` môže sledovanie CNE zobraziť aj `Order number` predajcu a `Last mile number`: číslo doručujúceho dopravcu pre vašu zásielku spolu s jeho webom a telefónom.

**Poštové zásielky CNE.** CNE predáva aj vlastné služby China Post, ako sú International E-packet a China Post Packet. Pri čísle v tvare China Post pozrite [China Post](carrier:china-post).

## Vysvetlenie stavov sledovania CNE Express

Sledovanie CNE zobrazuje nad riadkami každej zásielky súhrnný stav. V angličtine, ako ich označuje CNE:

| Stav CNE | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipping` | Na ceste. | stav najnovšieho riadku |
| `Customs inspection` | Zadržané colnicou (扣关 na čínskej stránke CNE). | "At customs" |
| `Delivered` | Doručené. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Nesprávna adresa, stratená či zničená zásielka alebo iný problém. | "Needs attention" |
| `Returned` | Odoslané späť predajcovi. | "Returned to sender" |
| `Not delivered` | Čínska stránka CNE uvádza 未发送, „neodoslané“: zásielka ešte nevyrazila. | stav najnovšieho riadku |

Objaviť sa môže aj `Time out` a `Unknown`: pri nich sa Peek riadi riadkami histórie. Každý riadok uvádza čas, formuláciu CNE a miesto. Riadky, ktoré ľudia vidia, v poradí, v akom nimi zásielka zvyčajne prechádza:

| CNE uvádza | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Parcel Infomation Received` | Predajca poslal CNE údaje o zásielke (preklep je zo strany CNE). CNE zásielku ešte nemá. | "Label created" |
| `Picked Up by Courier` | CNE prevzala zásielku od predajcu v Číne. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | V prevádzke CNE: naskenované, vytriedené, naložené. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Opustilo prevádzku. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Na letisku v Číne, potom cez vývoznú colnicu pevninskej Číny. Nie je to colnica vašej krajiny. | "In transit" |
| `Shipment Departed From Original Country` | Let opustil Čínu. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Medzipristátie na ceste. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Zásielka pristála vo vašej krajine. Triedenie a colnica ešte len prídu: nie je na vašom miestnom doručovacom depe. | "In transit" |
| `The shipment is picked up by customs broker` | Colný zástupca zásielku prevzal na dovozné odbavenie. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Prešla dovoznou colnicou a potom bola vyzdvihnutá z letiska. | "In transit" |
| `Handled by local carrier` | CNE zásielku odovzdala dopravcovi, ktorý doručuje vo vašej krajine. Nasleduje vlastný príjem tohto dopravcu. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | U doručujúceho dopravcu alebo v triediacom centre pred ním. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Vytriedené vo vašej krajine a poslané na miestnu stanicu doručujúceho dopravcu, kam dorazí pred rozvozom. Tento „transit“ je posledný úsek, nie zastávka v zahraničí. | "In transit" |
| `On Board with Courier` | V dodávke kuriéra: na ceste na doručenie. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kuriér nikoho nezastihol doma. Doručenie sa skúsi znova. | "Delivery attempted", alebo "Needs attention", kým stav CNE uvádza `Exception` |
| `Sorting failed []` | Pri triedení nastala chyba. Prázdne zátvorky pochádzajú od CNE. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE zásielku vrátila predajcovi, svojmu zákazníkovi. | "Returned to sender" |

Po odovzdaní sa v histórii CNE objavujú vlastné riadky doručujúceho dopravcu, často ako krátky štítok s následným vysvetlením. Peek číta štítok a pri zneniach, ktoré nepozná, stav priradený CNE tomuto riadku. Sledovanie CNE vypisuje časy bez časového pásma a nie všetky sú podľa jedných hodín (pozrite otázky nižšie).

## Kto doručuje zásielky CNE Express

CNE prevádzkuje vlastné linky do Európy, USA, Kanady, Austrálie, Brazílie a ďalších krajín a na doručenie v zahraničí vyberá miestnych partnerov. Jej stránka partnerov uvádza USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD a POST Luxembourg medzi globálnymi logistickými partnermi.

Peek číta tri kódy, ktoré CNE priraďuje dodávateľom poslednej míle: DHL v Nemecku ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) v Spojenom kráľovstve a [USPS](carrier:usps) v USA. Keď CNE jedného z nich uvedie a pridá jeho vlastné číslo zásielky, karta zásielky v Peeku to oznámi (napríklad "Delivery with USPS") a zobrazí číslo. Kým má daný dopravca len avízo bez vlastného skenu, karta namiesto toho uvádza "Announced to …, not received yet". Bez tohto čísla Peek doručujúceho dopravcu neuvádza: dopravca sleduje zásielku pod vlastným číslom, nie pod číslom CNE. Iné kódy, ako US SPX, v Peeku dopravcu nepriradia.

CNE nezverejňuje pravidlá pre pokusy o doručenie, oznámenia ani výdajné miesta: tie určuje doručujúci dopravca. Pozrite jeho stránku, napríklad [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) alebo [POST Luxembourg](carrier:post-luxembourg), a [zmeškané doručenie](guide:missed-delivery).

**Colnica v EÚ.** Na tovar kúpený online mimo EÚ sa od 1. júla 2026 vzťahuje clo 3 € za položku pri zásielkach v hodnote do 150 € a od 1. novembra 2026 únijný manipulačný poplatok 2 € za položku bez ohľadu na hodnotu. Položkou je tovar s rovnakým sadzobným zaradením, opisom a tam, kde sa vyžaduje, pôvodom. V oblasti DPH EÚ je splatná aj dovozná DPH, ak nebola vybratá pri nákupe cez IOSS. CNE 22. októbra 2026 oznámila predajcom, že na trasách do EÚ od 26. októbra vyberá poplatok 2 € od nich vopred za každý colný kód v každej zásielke nad rámec cla 3 €, ktoré rovnakým spôsobom účtuje od júla, a colné konanie zabezpečuje podľa údajov deklarovaných predajcom. Oznámenie nespomína DPH ani prípadné poplatky, ktoré od vás môže žiadať doručujúci dopravca. Inde závisia poplatky od vašej krajiny: pozrite [zásielky na colnici](guide:customs).

**Meškania.** Oznámenia o meškaniach na trasách, napríklad pre štrajky alebo zlé počasie v zahraničí, CNE zverejňuje na svojej čínskej stránke noviniek (新闻公告).

## Zásielka CNE Express sa neaktualizuje, stratila alebo vrátila

Zákazníkmi CNE sú predajcovia, ktorí prepravu objednali: pri meškajúcej, stratenej, poškodenej alebo vrátenej zásielke kontaktujte najskôr predajcu alebo trhovisko.

**Zatiaľ nič.** Ak sledovanie CNE nič nenájde, CNE ešte nemá o čísle záznam: Peek zobrazí "Waiting for CNE Express" a ďalej kontroluje. Ak CNE číslo nepozná ani po dvoch dňoch a nenájde ho žiadna sledovacia služba, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. `Not delivered` znamená, že zásielka ešte nebola odoslaná (未发送 na čínskej stránke CNE); Peek potom zobrazí stav najnovšieho riadku, napríklad "Label created" pre `Parcel Infomation Received`. Ak sa po pár dňoch nič nezmení, overte číslo u predajcu.

**Dni bez aktualizácie.** Keď zásielka stále na ceste nemá štyri dni nový riadok, Peek ju označí dňom posledného riadku ("No tracking update since Mon 12 Oct") a pripomenie, že zásielky bývajú tiché pri dlhých letoch, na colnici alebo cez víkend; po troch týždňoch bez noviniek odporučí opýtať sa predajcu. Kým Peek sleduje zásielku na webe CNE, poznámka pridá odkaz "Get help from CNE Express" na kontaktnú stránku CNE. Zásielka, ktorá stále ukazuje "Label created", nedostane poznámku ani odkaz: Peek povie "The sender hasn’t handed it to CNE Express yet." Pozrite [prečo sa sledovanie prestalo aktualizovať](guide:tracking-not-updating) a [sledovanie zásielok z Číny](guide:tracking-from-china).

**Na colnici.** `Customs inspection` (扣关, zadržané colnicou) alebo `The shipment is picked up by customs broker` znamená, že zásielku má colnica. CNE ju preclieva podľa údajov deklarovaných predajcom, takže pri zdržaní sa najprv opýtajte predajcu.

**Stratená, zničená, nesprávna adresa alebo vrátená.** Pri `Lost`, `Destroyed` alebo `Invalid address` okamžite informujte predajcu a požiadajte o vrátenie peňazí alebo novú zásielku: predajca si CNE objednal a CNE komunikuje s ním. `Returned` alebo `It was returned to customer's address by CNE` znamená, že sa zásielka vrátila predajcovi: požiadajte obchod o opätovné odoslanie alebo vrátenie peňazí. Pozrite [stratené zásielky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

**Doručené, ale nič neprišlo.** Na sledovaní CNE obsahuje riadok s `View POD` doklad o doručení, napríklad fotografiu: na jeho zobrazenie CNE žiada meno príjemcu alebo PSČ. Skontrolujte, kde mohla byť nechaná, opýtajte sa susedov a potom dajte vedieť predajcovi. Pozrite [doručené, ale nedostané](guide:delivered-not-received).

## Zákaznícky servis a kontakt CNE Express

Na [kontaktnej stránke CNE](https://www.cne.com/en/about/contact):

- **Infolinka**: 400-021-5600, čínske servisné číslo, ktoré CNE nazýva National Service Hotline.
- **Hlavná kancelária v Šanghaji**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Prevádzkové hodiny**: 08:30 až 18:00, pondelok až nedeľa. CNE neuvádza časové pásmo; jej triediace centrá pracujú nepretržite.
- **Online formulár**: konzultačný formulár na tej istej stránke. Ako typ zvoľte `Complaint` a uveďte telefón, e-mail, meno, sledovacie číslo a správu.

CNE neuvádza e-mail zákazníckej podpory; jej ďalšie pobočky po Číne slúžia predajcom. Pri otázkach k objednávke sa najprv obráťte na predajcu: CNE si objednal on, nie vy.

## Sledujte zásielku CNE Express v Peeku

[Peek](/) rozpozná CNE Express ihneď z čísla 3A5V ("Detected carrier"). Sledovací odkaz cne.com s `?no=` zaradí zásielku pod CNE Express bez ohľadu na tvar čísla; ak odkaz obsahuje viac čísel, Peek vezme prvé. Vložte aj akékoľvek iné číslo CNE: Peek sleduje viac ako 5 500 dopravcov. Keď tvar čísla sedí viacerým dopravcom, Peek zobrazí "Checking tracking services…", kým sa pýta; keď nesedí žiadnemu, vyhľadá ho po pridaní. Ak Peek CNE neuvedie, ťuknite na "Change" a vyberte CNE Express v časti "All carriers" (vyhľadávanie CNE alebo 递一物流 ju nájde tiež) alebo použite "Change carrier" pri už pridanej zásielke.

Peek číta vlastné sledovanie CNE: stav, každý riadok s miestom, cieľovú krajinu a doručujúceho dopravcu, keď CNE uvedie jedného z troch vyššie s jeho číslom. Riadok `Arrived at destination` a riadok CNE o odovzdaní miestnemu dopravcovi číta v pekinskom čase, pri ostatných riadkoch určí čas podľa miesta alebo úseku prepravy a všetky časy zobrazuje v časovom pásme vášho zariadenia. Číslo objednávky predajcu, web a telefón doručujúceho dopravcu ani doklad o doručení od CNE nezahrnie. CNE neposkytuje predpokladaný dátum doručenia ani hmotnosť.

Keď CNE vymenuje doručujúceho dopravcu a poskytne jeho číslo, Peek sa opýta aj toho dopravcu: jedného z troch vyššie, pošty vašej krajiny pri poštovom čísle zásielky (dve písmená, deväť číslic, dve písmená), alebo jediného dopravcu, na ktorého tvar čísla ukazuje. Len čo tento dopravca zobrazí sken aspoň taký čerstvý ako najnovší od CNE, Peek sleduje zásielku tam a históriu CNE zachová.

Kým máte zásielku otvorenú alebo v deň doručenia so zapnutými upozorneniami, kontroluje ju Peek až každých 10 minút a od 6:00 podľa hodín najnovšieho skenu (UTC, ak sken neuvádza časové pásmo) v deň, keď CNE naskenuje zásielku ako odovzdanú na doručenie, až každé 2 minúty, kým vlastné sledovanie CNE odpovedá (len cez sledovacie služby každú hodinu, každé 3 hodiny po dni bez noviniek a v ten deň až každých 15 minút); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Keď doručenie prevezme iný dopravca, Peek sa riadi jeho tempom. Po dvoch dňoch bez správ (12 hodinách, kým zásielka stále zobrazuje "Label created" alebo "Received by carrier") kontroluje Peek každú hodinu a každých 6 hodín po siedmich dňoch bez správ v stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na "Every scan", "Important steps" alebo "Delivery only". Nemôže za vás kontaktovať CNE ani predajcu.

## Otázky k sledovaniu CNE Express

### Je CNE Express (递一物流) spoľahlivá?

Áno. CNE EXPRESS CO LTD (递一国际物流有限公司), založená v roku 2003 so sídlom v Šanghaji, prevádzkuje triediace centrá v Ťia-singu a Tung-kuane, ktoré podľa jej údajov od roku 2020 dokážu spracovať viac ako 2 milióny zásielok denne, a posiela zásielky pre predajcov na Amazon, eBay, Walmart, TikTok, Temu a SHEIN.

### Kto doručuje zásielky CNE Express a kde nájdem číslo poslednej míle?

CNE odovzdáva konečné doručenie miestnemu poštovému alebo kuriérskemu partnerovi — jej stránka partnerov uvádza USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri a POST Luxembourg. Pozrite sa v časti `Shipment Information` na sledovaní CNE na `Last mile number` (Peek automaticky sleduje odovzdania dopravcom DHL Nemecko, Royal Mail, USPS a platnej cieľovej pošte).

### Čo znamená „Arrived at destination“ pri sledovaní CNE Express?

Vaša zásielka pristála vo vašej krajine, nie na miestnom doručovacom depe — pred odovzdaním miestnemu dopravcovi ešte nasleduje triedenie a dovozná colnica. CNE zapisuje tento sken v pekinskom čase, zatiaľ čo miestny dopravca môže používať miestny čas, takže časové pečiatky môžu vyzerať poprehadzane.

### Ako dlho trvá doručenie s CNE Express?

Stránky služieb CNE uvádzajú orientačné časy 3 až 8 pracovných dní pre CNE Priority Express (do USA, Spojeného kráľovstva, Francúzska a Nemecka) a 5 až 20 pracovných dní pre CNE Standard Express; riaďte sa odhadom doručenia uvedeným v obchode.

### Ako kontaktujem CNE Express pre zaseknutú alebo chýbajúcu zásielku?

Opýtajte sa najskôr predajcu, pretože zmluvu s CNE má on. Ak chcete kontaktovať CNE priamo, zavolajte na čínsku infolinku `400-021-5600` alebo do šanghajskej kancelárie `+86 21-5109 6677` (08:30 až 18:00, pondelok až nedeľa, bez uvedeného časového pásma), alebo odošlite konzultačný formulár na [cne.com/en/about/contact](https://www.cne.com/en/about/contact) v kategórii `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – sledovanie, štítky stavov, riadky, Shipment Information, View POD
- [CNE: 运单追踪 (sledovanie, po čínsky)](https://www.cne.com/track) – 未发送 a 扣关 za anglickými štítkami
- [CNE: Home](https://www.cne.com/en) – 2003, Šanghaj, miestni partneri v zahraničí, destinácie, platformy, infolinka
- [CNE: 首页 (domovská stránka, po čínsky)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – triediace centrá, kapacita vyše 2 milióny zásielok denne od roku 2020, platformy
- [CNE: Partner](https://www.cne.com/en/about/partner) – globálni logistickí partneri
- [CNE: Contact us](https://www.cne.com/en/about/contact) – infolinka, šanghajská kancelária, prevádzkové hodiny, konzultačný formulár
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – služby China Post predávané cez CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 až 8 pracovných dní, trasy
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 až 20 pracovných dní
- [CNE: 新闻公告 (novinky a oznámenia)](https://www.cne.com/news/notice) – oznámenia o meškaniach podľa destinácií
- [CNE: 关于欧盟国家2026年11月税改通知 (oznámenie o daňovej zmene EÚ)](https://www.cne.com/news/article/rDe4ANa6KYOW) – 2 € vyberané od predajcov vopred od 26. októbra nad rámec 3 €, za zásielku a colný kód; preclenie podľa deklarácie predajcu
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € od 1. júla 2026, únijný manipulačný poplatok 2 € od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za položku bez ohľadu na hodnotu, definícia položky
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla a odkazy, znenia a kódy (triedenie poslednej míle, miestna stanica a neúspešné doručenie), dodávatelia poslednej míle, časové pásma, odovzdanie, čo Peek číta
:::
