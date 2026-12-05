---
title: JD Logistics sledování: čísla JD, stavy a kontakty
description: Sledujte zásilku JD Logistics (京东物流): jak vypadají čísla JD a VG, co znamenají kroky JD, kdo doručuje v USA a jak kontaktovat JD.
slug: jd-logistics-sledovani-zasilek
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) je logistická divize JD.com, sama obchodovaná na burze v Hongkongu. V zahraničí působí pod značkami JoyLogistics a JoyExpress: odesílá zboží prodejců ze svých skladů v USA, Spojeném království, Austrálii a dalších zemích a přepravuje zásilky z Číny pro internetové prodejce. Zásilku můžete sledovat na [mezinárodním sledovacím webu JD](https://www.jingdonglogistics.com/Tracking) v angličtině, nebo vložit číslo do pole výše. Číslo získáte od obchodu, který vaši objednávku odeslal.

## Sledovací číslo JD Logistics: jak vypadá

Tvary, které Peek zná jako JD Logistics, a jeden, který k ní nepatří, s vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `JD4829105736491` | JD a 13 číslic: přepravní list JD Logistics. |
| `JDA482910573649` | JD, písmeno a 12 číslic: také JD Logistics. |
| `JDAP48291057364` | JD, dvě písmena a 11 číslic: také JD Logistics. |
| `VG48291057364` | VG a 11 číslic: také JD Logistics, ale takový tvar mohou mít i čísla La Poste, takže Peek nepřiřadí JD okamžitě (níže). |
| `JD482910573649182736` | JD a 18 číslic: není to JD Logistics. Tento tvar používá [DHL Paket](carrier:dhl). |

Na malých písmenech, mezerách a pomlčkách v Peeku nezáleží. Mezinárodní sledování JD přijímá až 100 čísel najednou, oddělených mezerami: stiskněte Enter nebo „Track“.

**Kde ho najít.** Poskytuje ho obchod, který JD objednal, ve svém e-mailu o odeslání nebo na stránce vaší objednávky. Pokud ho nemůžete najít, podívejte se na [jak najít své sledovací číslo](guide:find-tracking-number).

**Zásilka uvnitř Číny.** Zásilka na cestě v rámci Číny, například do skladu přeposílatele, se sleduje na čínském webu JD, [jdl.com](https://www.jdl.com/orderSearch). Zadejte číslo přepravního listu nebo balíku pod `运单查询` (vyhledání přepravního listu) a stiskněte `立即查询` (hledat nyní). Přijímá více čísel oddělených čárkami, mezerami nebo novými řádky.

## Vysvětlení sledovacích stavů JD Logistics

Mezinárodní sledování JD uvádí každý krok v angličtině spolu s místem, kde k němu došlo. Toto jsou kroky, které Peek viděl vlastními slovy JD v pořadí, v jakém jimi projde balík z některého ze zahraničních skladů JD:

| JD uvádí | Stav v Peeku | Co to pro vás znamená |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier“ | Vaše objednávka byla vychystána ve skladu JD, kde již bylo uskladněno zboží prodejce. |
| `Weighed at Warehouse.` | „Received by carrier“ | Zváženo ve stejném skladu před odesláním. |
| `Departed from Warehouse.` | „In transit“ | Zásilka opustila sklad JD. |
| `Handed over to Carrier` | „In transit“ | JD ji předal dopravci, který ji doručuje ve vašem okolí. |
| `Shipping Label Created` | beze změny | Štítek tohoto dopravce, předaný přes JD. Stav zásilky zůstává stejný. |
| `Arrived at GOFO Regional Hub` | „In transit“ | V USA: GOFO Express, dopravce, kterého historie JD ukazuje při tamním doručování, ji naskenoval ve svém uzlu. |

**Zásilka z Číny** prochází jinými kroky v tomto pořadí. Nejprve `Shipment Picked up` (vyzvednuto z obchodu), pak `Arrived at Warehouse`, `Weighed at Warehouse` a `Consolidation Completed` ve skladu JD v Číně, kde zůstává až do odjezdu: vše má stav „Received by carrier“. Konsolidace znamená zabalení s dalšími zásilkami na let, nikoli doručení. Dále, vše se stavem „In transit“: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (vývozní celní odbavení hotovo), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (pravopis JD: celní agentura vyzvedla proclenou zásilku, nikoli vy) a `Handover to local carrier`. V USA následují pod kódy JD kroky GOFO: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (naloženo v uzlu GOFO) a `Arrived at GOFO Delivery Station` („In transit“), poté `Out for Delivery` („Out for delivery“).

**Číslo místního dopravce.** Ve sledování JD končí řádek `Departed from Warehouse.` u zásilky z Číny textem „Tracking no“ a číslem, které zásilce přidělil dopravce doručující u vás (v USA číslo GOFO začínající na GFUS). Peek toto číslo z řádku vynechává, ale dotazuje se s ním u sledování daného dopravce, když tvar čísla dopravce určí, stejně jako GFUS a 14 číslic určují GOFO. Jakmile GOFO ukáže sken alespoň tak čerstvý jako nejnovější od JD, Peek sleduje zásilku tam, ponechá kroky JD v historii a u zásilky zobrazuje „Delivery with GOFO Express“. U čísla, které Peek nedokáže přiřadit dopravci, ho vyhledejte na webu místního dopravce.

Další kroky JD čte Peek podle kódu, který JD každému přiděluje: vytvoření objednávky („Label created“); zahájení celního řízení („At customs“); ukončení celního řízení, vykládka nebo nakládka v třídicím centru, vykládka v cílové stanici a zásilka odeslaná do zahraničního třídicího centra nebo do něj doručená („In transit“); kurýr JD na cestě k vám („Out for delivery“); podepsáno při převzetí („Delivered“). Každý řádek zachovává vlastní slova JD. Řádek JD pro rozvoz uvádí jméno kurýra a jeho telefonní číslo: Peek vynechává obojí.

**Řádky z čínského sledování JD.** U zásilky uvnitř Číny jsou řádky v čínštině. Patří mezi ně `京东快件已取件` (vyzvednuto od odesílatele), `已到达【…】` (dorazilo na místo uvedené v závorkách: třídicí centrum nebo doručovací stanici před rozvozem kurýra), `正在派送中` (na rozvozu) a `已送达` (doručeno).

## Doručování JD Logistics v USA, Spojeném království, Kanadě a Austrálii

**Zásilky z Číny.** Služba JD Cross-Border Parcels pro internetové prodejce odesílající z Číny uvádí USA, Spojené království, Austrálii, Kanadu, Mexiko a Rusko. Prodejci volí standardní, expresní nebo ekonomickou přepravu. JD zásilky vypraví letecky a poté je předá místním partnerům na poslední míli, což podle JD trvá v průměru 3 až 6 pracovních dnů. Tyto partnery nejmenuje. V USA historie JD ukazuje, že doručuje [GOFO Express](carrier:gofo), a kroky GOFO se objevují v samotném sledování JD.

**Zásilky ze skladu JD poblíž vás.** JD provozuje sklady i v zahraničí: mimo jiné v USA (New Jersey, Los Angeles a Atlanta), v Anglii a v Sydney. Prodejce, který tam má zásoby, může vaši objednávku odeslat z vaší země: tehdy historie ukazuje jako první `Picking Completed.` a `Weighed at Warehouse.`. Zásilka z Číny místo toho začíná krokem `Shipment Picked up`.

Stránky JD neuvádějí, kolik pokusů o doručení místní dopravce provede ani kde čeká nedoručená zásilka: záleží na dopravci ve vaší zemi. Viz [zmeškané doručení](guide:missed-delivery).

**Celnice.** Zásilka z Číny prochází ve vaší zemi celnicí. Pravidla JD pro mezinárodní expres z Číny uvádějí, že při proclení mohou vzniknout cla a daně, že je hradí odesílatel nebo příjemce a že je přepravné nezahrnuje. Zeptejte se obchodu, zda je vaše cena zahrnovala. Více v [zásilky zadržené na celnici](guide:customs).

## Zásilka JD Logistics se neaktualizuje, ztratila se nebo vrátila

**Zatím nic.** Pokud sledování JD pod tímto číslem nic nenajde, ověřte ho u prodejce. Peek zobrazuje „Waiting for JD Logistics“ a nadále kontroluje.

**Dny bez aktualizace.** Když zásilka ve stavu „Label created“, „Received by carrier“ nebo „In transit“ nemá nový sken po dobu 4 dnů, Peek poznamená, že zásilky často utichnou při dlouhých letech, na celnici nebo přes víkend (po třech týdnech bez skenu místo toho doporučí zeptat se prodejce), a přidá odkaz „Get help from JD Logistics“ na kontaktní stránku JD (jakmile převzal doručení GOFO, „Get help from GOFO Express“ a stránku zákaznické podpory GOFO). Zásilka, která je stále ve stavu „Label created“, nedostane ani jednu z těchto poznámek: Peek napíše „The sender hasn’t handed it to JD Logistics yet.“ Více v [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování zásilek z Číny](guide:tracking-from-china).

**Zpožděná nebo ztracená.** JD objednal prodejce, takže se nejprve obraťte na něj. Pro mezinárodní expres z Číny označují pravidla JD odhadovanou dobu doručení na přepravním listu jen jako orientační: při zpoždění JD nevrací poštovné ani nevyplácí odškodnění. Viz [ztracené zásilky](guide:lost-parcel).

**Vrácená.** Pravidla JD pro mezinárodní expres z Číny nenabízejí žádnou službu vrácení, jakmile zásilka opustí pevninskou Čínu. Chcete-li objednávku vrátit, zeptejte se obchodu jak. Viz [vráceno odesílateli](guide:returned-to-sender).

**Doručeno, ale není tam.** Zeptejte se obchodu, ověřte u sousedů a na recepci budovy a podívejte se na [doručeno, ale nedorazilo](guide:delivered-not-received).

## Zákaznický servis a kontakty JD Logistics

Mezinárodní [stránka Contact Us společnosti JD](https://www.jingdonglogistics.com/contact) uvádí zákaznický servis podle země včetně provozní doby:

- **Spojené státy**: org.cs.us1@jd.com, pondělí až pátek, 8:00 až 17:00.
- **Spojené království**: org.cs.eu1@jd.com, pondělí až pátek, 9:00 až 18:00, stejný zákaznický servis jako pro Německo, Nizozemsko a Francii.
- **Austrálie**: +61 (02) 87239755 a org.cs.intl1@jd.com, pondělí až pátek, 9:00 až 18:00.

JD u těchto hodin neuvádí časové pásmo, o státních svátcích má zavřeno a neuvádí žádný kontakt pro Kanadu ani Irsko. V Číně je horká linka JD 950616, na anglické stránce International Express zapsaná jako 0086 950616; [stránka Contact Us na jdl.com](https://www.jdl.com/en/contactUs) má také tlačítko „Online Consultation“. Ohledně samotné objednávky se zeptejte obchodu: JD objednal prodejce, ne vy.

## Sledování zásilky JD Logistics pomocí Peeku

[Peek](/) rozpozná JD Logistics okamžitě podle tvarů JD… z tabulky výše. Číslo VG odpovídá také tvaru La Poste: Peek ho ověří u La Poste a dalších sledovacích služeb, a pokud ho nenajdou, klepněte na „Change“ a vyberte JD Logistics. Sledovací odkaz na jingdonglogistics.com s `waybillCodes=` zařadí zásilku pod JD Logistics bez ohledu na to, jaké číslo obsahuje; z odkazu na jdl.com vezme Peek číslo jen tehdy, má-li jeden z tvarů JD…. Pokud vaše číslo JD vypadá jinak, přesto ho vložte: Peek sleduje více než 5 500 dopravců. Pak klepněte na „Change“ a vyberte JD Logistics pod „All carriers“ (vyhledání Jingdong nebo 京东物流 ho také najde), nebo použijte „Change carrier“ u zásilky, kterou jste již přidali.

Peek čte mezinárodní sledování JD: stav, každý krok vlastními slovy JD s městem a zemí (v angličtině, i když JD zapíše zemi čínsky) a čas doručení. Časy se čtou podle hodin místa, které sken provedlo, a zobrazují se v časovém pásmu vašeho zařízení; na peektracker.com i v aplikacích pro iPhone a Android toto pásmo pojmenovává řádek pod historií. Peek u zásilek JD nezobrazuje předpokládané datum doručení. Vynechává údaje o příjemci a fotografie z doručení, které může sledování JD obsahovat, jméno a telefon kurýra i číslo místního dopravce na konci řádku o odjezdu.

Pro čísla JD u zásilek uvnitř Číny (JD a 13 číslic začínajících 0; JDJ, JDK, JDV nebo JDX a 12 číslic; JDVA, JDVB, JDVC nebo JDAZ a 11) otevře Peek čínské sledování JD na jdl.com místo mezinárodního. Pro JDW a 12 číslic, nebo JDAP a 11, čte pouze mezinárodní sledování; pro ostatní čísla JD nejprve mezinárodní a pak čínské, když první nic neobsahuje. Peek zobrazuje čínské řádky v čínštině, bez jména kurýra, telefonního čísla či jména osoby, která zásilku podepsala. Čínské sledování JD často vyžaduje ověření, kterým Peek nemůže projít: Peek ho pak pro dané číslo na 6 hodin či déle, až na den, vynechá, takže pokud zásilka uvnitř Číny v Peeku nic neukazuje, vyhledejte ji na jdl.com. Prázdná odpověď od JD neznamená, že je číslo chybné: Peek kontroluje dál.

Když máte zásilku otevřenou, nebo v den jejího doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut a až každé 2 minuty (každých 5, když musí otevřít čínské sledování JD) od 6:00 místního času v den, kdy JD zásilku naskenuje jako na rozvozu, dokud vlastní sledování JD odpovídá; jinak každou hodinu. Pouze přes sledovací služby je to každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den výjezdu na doručení, zatímco ji máte otevřenou nebo máte zapnutá oznámení. Když doručení převezme jiný dopravce, Peek sleduje tempo dopravce, který zásilku doručuje. Po dvou dnech bez zpráv (12 hodinách, kdy zásilka stále zobrazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez zpráv ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat pro „Every scan“, „Important steps“ nebo „Delivery only“. Nemůže za vás kontaktovat JD ani obchod.

## Otázky o sledování JD Logistics

### Je JD Logistics důvěryhodná?

Ano. Společnost JD.com začala budovat svou celostátní logistickou síť v roce 2007, v roce 2017 vyčlenila JD Logistics jako samostatnou obchodní skupinu a v květnu 2021 ji uvedla na hongkongskou burzu (burzovní kód 2618). Ke dni 30. června 2026 podle svých slov provozovala více než 1 600 vlastních skladů plus 2 000 provozovaných třetími stranami napříč 26 trhy.

### Jak mohu sledovat zásilku JD Logistics?

Na jingdonglogistics.com/Tracking, nebo na jdl.com pro zásilku uvnitř Číny. Nebo vložte číslo do pole výše.

### Kdo doručuje zásilky JD Logistics v USA?

JD své místní partnery nejmenuje. V USA historie JD ukazuje, že doručuje GOFO Express: po `Handed over to Carrier` nebo `Handover to local carrier` přicházejí v samotném sledování JD kroky jako `Arrived at GOFO Regional Hub` a `Arrived at GOFO Delivery Station`. Když řádek odjezdu JD uvede číslo GFUS od GOFO, Peek sleduje zásilku také u sledování GOFO, jakmile ji GOFO naskenuje.

### Proč se moje sledování JD Logistics neaktualizuje?

JD pod tímto číslem ještě nic nemá, zásilka je na letu nebo na celnici, případně místní dopravce nepodal hlášení. Po 4 dnech bez skenu se zeptejte prodejce nebo zákaznického servisu JD pro vaši zemi. U zásilky uvnitř Číny zkontrolujte jdl.com.

### Jak mohu kontaktovat JD Logistics?

Prostřednictvím stránky Contact Us na jingdonglogistics.com, která uvádí zákaznický servis a otevírací dobu pro USA, Spojené království, Austrálii a další země, nikoli Kanadu ani Irsko. V Číně přes stránku Contact Us na jdl.com. Ohledně objednávky se nejprve obraťte na obchod.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – anglické sledování, až 100 čísel oddělených mezerami, Enter nebo „Track“
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – logistický byznys JD.com, HKEX 2618, JoyLogistics a JoyExpress, sklady a trhy k 30. červnu 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – e-maily zákaznického servisu, číslo pro Austrálii, provozní doba a zavírací dny podle země, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – obsluhované země, možnosti přepravy, lety, partneři pro poslední míli, 3 až 6 pracovních dnů
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – sklady v USA
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – sklad v Anglii
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – sklady v Sydney
- [JDL: 运单查询 (vyhledání přepravního listu)](https://www.jdl.com/orderSearch) – čínské sledování, číslo přepravního listu nebo balíku, více čísel
- [JDL: 服务细则 (pravidla služeb)](https://www.jdl.com/serviceDetails) – mezinárodní expres: cla a daně, odhad pouze orientační, žádné vrácení po opuštění země
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – expres z Číny zahraničním příjemcům, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – horká linka 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, vstup na hongkongskou burzu v květnu 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel a odkazy, znění a kódy kroků JD, GOFO v historii JD, co Peek čte a vynechává, čínské sledování JD a která čísla ho otevírají, předání do GOFO
:::
