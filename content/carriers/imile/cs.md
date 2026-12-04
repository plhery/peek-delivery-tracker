---
title: iMile sledování: čísla, stavy a kdo doručuje
description: Sledujte balík iMile: jak vypadají čísla iMile, co znamenají anglické skeny, kdo doručuje ve vaší zemi a jak kontaktovat iMile při zdržení.
slug: imile-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

iMile je doručovací společnost pro e-commerce založená v Dubaji v roce 2017. Přepravuje balíky přes hranice, mimo jiné z Číny, odbavuje je na celnici a v některých zemích doručuje poslední míli vlastními kurýry. Sledujte číslo na vlastní stránce iMile, [imile.com/track](https://www.imile.com/en/track), nebo v poli výše. Číslo pochází z obchodu, z údajů o odeslání vaší objednávky.

## Sledovací číslo iMile: jak vypadá

iMile neuvádí žádné vzorové číslo. Tvary, které balíky iMile nesou, se smyšlenými číslicemi:

| Číslo | Komu patří |
| --- | --- |
| `IM06010000000000` | IM, 0601 a deset číslic: iMile. |
| `IM00000000000000` | IM a 14 číslic: také iMile. |
| `6010125000000` | 13 číslic začínajících číslicí 6, přičemž dalších šest tvoří datum (měsíc, den, rok): vlastní číslo nákladního listu iMile. |
| `49000000000000` | 14 číslic začínajících na 49: vídané u balíků iMile v Itálii. 14 číslic používají také DPD, BRT a Chronopost, takže samotný tvar nestačí, ale Peek se iMile ptá mezi prvními. |
| `3000000000000` | 13 číslic začínajících číslicí 3: často iMile, ale číslicí 3 začínají 13místná čísla i FAN Courier a další dopravci. Samotný tvar nestačí: Peek se ptá iMile spolu s nimi. |
| `2000000000000` | Jiná 13místná čísla: nejde o tvar iMile. 13 číslic používají Delhivery, Yunda a Korea Post. |
| `LP00000000000000` | Nejde o iMile, ale o [Cainiao](carrier:cainiao), logistické referenční číslo AliExpressu. |

Na sledovací stránce iMile ho zadejte pod „TYPE YOUR ORDER NUMBER“; historie se zobrazí pod „ORDER STATUS“. Číslo, které iMile nezná, nechá toto pole prázdné bez chyby. Pokud žádné číslo nenajdete, viz [kde najít sledovací číslo](guide:find-tracking-number), pak se zeptejte obchodu.

## Vysvětlení sledovacích stavů iMile

Níže uvedené skeny iMile jsou v jeho anglickém znění, jak je čte Peek. Názvy v závorkách 【】 jsou jeho centra nebo kódy letišť, takže u vás se zobrazí jiná místa. Řádky, které lidé vídají, v pořadí, v jakém jimi balík prochází:

| iMile uvádí | Co to znamená pro vás |
| --- | --- |
| `Order submitted, pending to receive.` | Prodejce objednal doručení. iMile balík ještě nemá. |
| `Your order has been picked up.` | iMile ho převzalo od odesílatele. |
| `【IST】The flight has taken off.` | Odletělo; kód označuje odletové letiště. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Přistálo ve vaší zemi nebo poblíž a čeká na celní odbavení. |
| `Clearance Processing` | Celnice balík kontroluje. |
| `【Milan center】Your order has been received.` | V prvním centru iMile v cílové zemi. |
| `Your order has been shipped from 【Milan center】.` | Na cestě do dalšího centra nebo doručovací stanice. |
| `Parcel is currently being processed.` | Na stanici, která doručuje do vaší oblasti. |
| `Our delivery associate is out for delivery.` | Dnes v dodávce na rozvozu. |
| `User not at home` | Pokus se nezdařil: toto je důvod řidiče. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Po neúspěšném pokusu je balík zpět na stanici. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Po neúspěšném pokusu jste se dohodli, že si balík vyzvednete sami. Zatím se neposunul. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Čeká na výdejním místě uvedeném v řádku na uvedené adrese: vyzvedněte si ho pomocí svého vyzvedávacího kódu. „Delivered“ znamená na to místo, nikoli vám; Peek zobrazuje „Ready for pickup“. |
| `【Contact Error】need to return.` | Řidič se s vámi nemohl spojit a začíná vrácení. |
| `Your order has been delivered successfully.` | Doručeno. |
| `Order delivery failed, returning to sender.` | Vrací se zpět odesílateli. |
| `【Milan Transit Center】Shipment returned to origin.` | Vráceno zpět odesílateli. |

`Order Submited.` znamená totéž co první řádek u evropského balíku; překlep pochází od iMile, stejně jako v `Your order has assigned delivery drvier.`, které uvádí řidiče ještě před odjezdem dodávky. `Shipment is scheduled to` s datem v hranatých závorkách rezervuje den doručení. `Scheduled Delivery`, mezi rozvozem a koncem pokusu nebo dalším rozvozem, znovu plánuje doručení bez data: nic se neposouvá, takže Peek ponechává stav, jaký měl.

Důvody řidiče pro neúspěšný pokus kromě `User not at home`: `wrong address` (nebo s upřesněním iMile v závorce `Wrong Address(Insufficient address details)`: v adrese chybí údaje), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, řádek začínající „failed to schedule due to“ s důvodem v hranatých závorkách, například „noanswer“ (řidič se s vámi nemohl domluvit na doručení), a `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Jako důvod řidiče na rozvozu se může objevit také `Lost order`. Samo o sobě to neznamená, že balík zmizel: sledujte další skeny. Pro celní zdržení viz [clo a dovozní poplatky](guide:customs).

## Doručování iMile ve Spojeném království, USA, Irsku, Kanadě a Austrálii

Služba International Dropship Delivery společnosti iMile uvádí „Self-owned last-mile delivery team“. Její linky z Číny míří do Spojených arabských emirátů, Saúdské Arábie, Mexika, Ománu, Kuvajtu, Kataru, Bahrajnu, Libanonu, Austrálie, Jordánska, Jižní Afriky a Malajsie. Ze zemí, které tato stránka pokrývá, je na tomto seznamu pouze Austrálie.

**Austrálie.** iMile má australský web a společnost iMile Delivery & Logistic Pty Ltd v South Granville v Novém Jižním Walesu. Uvádí, že doručuje objednávky pro australský e-shop The Nile ve velkých australských městech. Kontakty jsou níže.

**Spojené království.** iMile má britský web a společnost se sídlem v Londýně, iMile Logistics Co., Ltd. Nezveřejňuje žádný britský telefon, e-mail, pravidla doručení ani partnerského dopravce.

**USA, Kanada a Irsko.** Žádná z těchto tří zemí není na seznamu poboček iMile a stránky iMile neuvádějí, kdo tam jeho balíky doručuje. Zeptejte se obchodu, který dopravce doručuje, a dál sledujte stránku iMile.

**Neúspěšné pokusy a vyzvednutí.** iMile pro tyto země nezveřejňuje pravidla pro počet pokusů, oznámení ani dobu uložení balíku. Jeho vlastní skeny ukážou, co se stalo: důvod řidiče, pak návrat balíku na stanici, pak nový rozvoz, `【Contact Error】need to return.` nebo — pokud jste souhlasili s vyzvednutím — řádek s názvem výdejního místa, kde čeká (viz výše). iMile mezi svými službami uvádí PUDO (výdejní a podací místa), ale v těchto zemích žádné nejmenuje. Jeho obecná FAQ, psaná převážně pro SAE, uvádí:

- zákaznická linka přijímá „rescheduling requests“;
- pro změnu adresy kontaktujte zákaznickou podporu „before the shipment reaches the final delivery stage“ nebo použijte iMile Online Bot;
- dokladem o doručení je „A photo of the delivered parcel at the drop-off location“ a „A digital signature from the recipient (If applicable)“.

Sledovací stránka iMile má náhled dokladu o doručení, který žádá potvrzení, že jste oprávněný uživatel. Na vlastní stránce iMile některé skeny při rozvozu doplňují telefonní číslo řidiče nebo zákaznickou linku iMile. Více v průvodci [zmeškané doručení](guide:missed-delivery).

## Balík iMile se neaktualizuje, je ztracený nebo vrácený

**Zatím žádné sledování.** Dokud je jediným řádkem `Order submitted, pending to receive.`, prodejce objednal doručení, ale balík možná ještě nepředal. Zeptejte se obchodu, kdy byl odeslán.

**Celé dny beze změny.** Balíky z Číny často mlčí mezi letem, celnicí a prvním centrem ve vaší zemi. Více v průvodcích [sledování balíku z Číny](guide:tracking-from-china) a [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Celnice a poplatky.** V Irsku, stejně jako v celé EU, podléhá online objednávka poslaná ze zemí mimo EU, například z Číny, clu 3 € za druh zboží při hodnotě do 150 € (od 1. července 2026) a od 1. listopadu 2026 manipulačnímu poplatku EU 2 € za druh zboží bez ohledu na hodnotu. iMile neuvádí, jak se u jeho balíků platí clo, DPH a poplatek: obchod ví, zda byly v ceně. Co a kdy platíte: [clo a dovozní poplatky](guide:customs).

**Sledovací odkaz nefunguje.** FAQ iMile radí obnovit stránku nebo ji otevřít v jiném prohlížeči, smazat cookies a poté kontaktovat zákaznickou podporu s číslem objednávky pro nový odkaz.

**Doručeno, ale balík tu není.** Podívejte se po fotce dokladu o doručení na stránce iMile, zkontrolujte okolí dveří a u sousedů, pak kontaktujte iMile a obchod. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno, poškozeno nebo vráceno.** iMile nezveřejňuje žádný reklamační postup pro příjemce v těchto zemích. Smlouvu s iMile má obchod, takže ho požádejte o vrácení peněz nebo nový balík. Viz [ztracený balík](guide:lost-parcel) a po řádku `Order delivery failed, returning to sender.` také [vráceno odesílateli](guide:returned-to-sender).

## Kontaktní číslo iMile a zákaznický servis

Podle údajů ze dne 22. října 2026 uvádí iMile tyto kanály:

- **iMile Chat**: tlačítko chatu vpravo dole na imile.com otevře virtuálního asistenta, který odpovídá anglicky, arabsky, španělsky, italsky, portugalsky, maďarsky nebo německy.
- **Austrálie**: linka +61 272 557 988, e-mail customerservice-aus@imile.me a +61 423796724 pouze pro zprávy WhatsApp.
- **Spojené království**: žádný telefon ani e-mail. Britské právní upozornění uvádí pouze společnost a její registrovanou adresu.
- **USA, Kanada, Irsko**: žádný zveřejněný kontakt.
- **Formulář Customer Support**: na imile.com, pro „a query or need assistance regarding your shipment“, vyžaduje však také název firmy a počet denních objednávek.

Pro samotnou objednávku je rychlejší obchod. Objednal iMile a může u něj otevřít případ.

## Sledování balíku iMile v Peeku

[Peek](/) rozpozná čísla `IM0601…` jako iMile okamžitě. U jiných 14místných čísel IM, 14místných čísel začínajících na 49 a 13místných čísel začínajících na 6 nebo 3, která používají i jiní dopravci, samotný tvar nestačí: přesto číslo vložte, Peek sleduje více než 4 500 dopravců. Když takové přidáte, Peek osloví dopravce, jejichž čísla takto vypadají — u čísel začínajících na 49 a u datumových čísel začínajících na 6 je iMile mezi prvními — a zobrazí „iMile has this parcel.“, jakmile ho iMile zná. Pokud ještě nikdo neodpověděl nebo se vybral jiný dopravce, zvolte iMile tlačítkem „Change“. Odkazy ze sledovací stránky imile.com (`/track?waybillNo=`) se čtou jako iMile.

Peek čte sledování iMile v angličtině. Zobrazuje stav, historii s centrem nebo městem každého skenu na mapě a cílovou zemi, přičemž časy skenů se čtou podle času té země a zobrazují v časovém pásmu vašeho zařízení. U balíku, který pro iMile přepravuje z Číny Cainiao, Peek přidá dřívější skeny Cainiao (vyzvednutí, třídění, vývoz, let, dovoz) před historii iMile.

Peek zobrazuje den rezervovaný nejnovějším řádkem `Shipment is scheduled to` jako očekávané doručení až do neúspěšného pokusu, problému, příchodu na výdejní místo, doručení, vrácení nebo skenu s datem po tomto dni. Vynechává plánovaný let iMile, doklad o doručení, kdo podepsal, kontakty a platební údaje a odstraňuje ze skenů telefon řidiče i linku iMile. Štítky jako „Out for delivery“ a „Delivery attempted“ jsou vlastní popisky Peeku; řádky skenů se zobrazují tak, jak je iMile napsalo. Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a od 6:00 místního času v den, kdy iMile naskenuje balík na rozvoz, až každé 2 minuty, dokud odpovídá vlastní sledování iMile (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) Peek kontroluje každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat v režimu „Every scan“, „Important steps“ nebo „Delivery only“. Nemůže za vás kontaktovat iMile ani obchod.

## Otázky ke sledování iMile

### Kde je můj balík iMile?

Nejnovější sken udává jeho fázi a centrum nebo letiště v závorkách 【】 říká kde. `Our delivery associate is out for delivery.` znamená, že by měl dorazit dnes; důvod řidiče za ním znamená, že pokus selhal.

### Kdo doručuje balíky iMile v USA nebo ve Spojeném království?

Stránky iMile to neříkají. V USA neuvádí žádnou pobočku ani kontakt a britský web uvádí jen adresu společnosti. Zeptejte se obchodu, který dopravce doručuje, a sledujte skeny doručení u iMile.

### Co znamená Order Submited u iMile?

Prodejce vytvořil objednávku doručení, ale iMile balík ještě nemá. Překlep je přímo od iMile. Jakmile ho iMile vyzvedne, následuje `Your order has been picked up.`.

### Je iMile důvěryhodný dopravce?

Ano. iMile je doručovací společnost založená v Dubaji v roce 2017 s vlastní sledovací stránkou a pobočkami mimo jiné v Austrálii, Spojeném království, Německu a Itálii. V Austrálii uvádí, že doručuje pro internetový obchod The Nile.

:::sources
- [iMile: Home page](https://www.imile.com/en) – založeno v Dubaji v roce 2017, přeshraniční doručování a celnice, PUDO, The Nile v Austrálii
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – sledovací stránka, „ORDER STATUS“, prázdný výsledek, náhled dokladu o doručení
- [iMile: FAQs](https://www.imile.com/en/CustomerService/FAQ) – sledování, linka pro přeplánování, změna adresy, Online Bot, doklad o doručení, nefunkční odkaz
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – vlastní tým pro poslední míli, linky z Číny
- [iMile: Office Locations](https://www.imile.com/en/CustomerService/OfficeLocations) – uvedené země, společnosti v Německu a Itálii, australská linka, e-mail a WhatsApp, žádný britský kontakt
- [iMile: Legal Notice (Australia)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefon, e-mail
- [iMile: Legal Notice (United Kingdom)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., pouze registrovaná adresa
- [iMile: Customer Support](https://www.imile.com/en/CustomerService/CustomerSupport) – kontaktní formulář a jeho pole
- [iMile: iMile Chat](https://help.imile.com/) – virtuální asistent a jeho jazyky
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € za druh zboží do 150 € od 1. července 2026, manipulační poplatek EU 2 € od 1. listopadu 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh zboží stejně jako 3 €, bez ohledu na hodnotu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, znění stavů, co zobrazuje Peek
:::
