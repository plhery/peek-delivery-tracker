---
title: Sledování GlobalPost: čísla GP a kdo doručuje
description: Sledujte balík GlobalPost (GP…US/GB nebo SDC): proč Economy končí po celnici, místní doručovací partneři, dodací lhůty, ztracené balíky a podpora.
slug: globalpost-sledovani-zasilky
published: 2026-12-05
updated: 2026-12-05
---

Sledujte balík GlobalPost (součást Auctane, využívaná prodejci přes ShipStation a Stamps.com) vložením jeho čísla `GP` (`GP`, čtyři písmena služby, deset číslic a `US` nebo `GB` — nebo staršího štítku `SDC` + 15 číslic) do pole výše nebo na goglobalpost.com/tracking. GlobalPost zpracovává balíky ve svých odesílacích centrech a předává konečné doručení místní poště nebo kurýrovi (uvedenému v sledování pod "Final Mile Tracking By"); u služby GlobalPost Economy sledování obvykle končí po dovozním celním řízení. Pokud balík nedorazil do 30 dnů od odeslání, kontaktujte nejprve prodejce.

## Sledovací číslo GlobalPost: jak vypadá

Peek rozpozná současná čísla GlobalPost podle jejich tvaru: GP, čtyři písmena pro službu, deset číslic, pak US nebo GB pro zemi, ze které byl balík odeslán. Se smyšlenými písmeny a číslicemi:

| Číslo (smyšlené) | Co to je |
| --- | --- |
| `GPECON4829105736US` | GP, čtyři písmena, deset číslic a US: balík GlobalPost odeslaný ze Spojených států. |
| `GPSTND4829105736GB` | Totéž, končící na GB: odeslaný ze Spojeného království. |
| `SDC482910573649182` | SDC a 15 číslic: starší štítek GlobalPost. Peek neurčí dopravce ze samotného čísla: vyberte GlobalPost pomocí "Change". |
| `GPECON482910573US` | Pouze devět číslic: Peek nerozpozná žádného dopravce. Zkontrolujte, zda nechybí číslice. |
| `LZ482910576US` | Americké poštovní číslo zásilky, ne tvar GlobalPost: Peek určí [USPS](carrier:usps). Pokud pro něj zvolíte GlobalPost, Peek uvede, že "doesn’t issue numbers like this one". |

Peek ignoruje mezery, pomlčky a malá písmena.

**Kde ho najít.** V e-mailu prodejce o odeslání nebo na stránce vaší objednávky. Pokud ho nemůžete najít, viz [jak najít sledovací číslo](guide:find-tracking-number) a [formáty sledovacích čísel](guide:tracking-number-formats).

**Druhé číslo.** Pod "Final Mile Tracking By" může sledování GlobalPost uvést vlastní číslo doručující společnosti pro daný balík a může balík otevřít i podle tohoto čísla.

## Vysvětlení stavů sledování GlobalPost

Sledování GlobalPost uvádí skeny od nejnovějšího, každý s časem, textem a většinou i místem, a skeny svých partnerů převypráví vlastními slovy. V pořadí, v jakém je balík potkává:

| GlobalPost uvádí | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Label Created` | Prodejce vytvořil štítek. Zatím se nic nepohnulo. | "Label created" |
| `Data Received` | GlobalPost má údaje balíku od prodejce, ne samotný balík. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partner ho naskenoval: USPS cestou do GlobalPost, nebo pošta ve vaší zemi. | "In transit" |
| `Arrived at GlobalPost Facility` | Balík má odesílací centrum GlobalPost. Skeny USPS cestou tam mohou přijít dříve. | "Received by carrier", nebo "In transit" po dřívějším skenu na cestě |
| `Departed GlobalPost Facility` | Opustil toto centrum. | "In transit" |
| `Departed from Origin Country` | Opustil Spojené státy nebo Spojené království. | "In transit" |
| `In Transit`, `In-Transit` | Na cestě. | "In transit" |
| `Arrived in Destination Country` | Dorazil do vaší země. | "In transit" |
| `In Customs` | Má ho celnice ve vaší zemi. | "At customs" |
| `Cleared Customs` | Celnice ho pustila dál. | "In transit" |
| `Out for Delivery` | Na dnešní doručovací trase. | "Out for delivery" |
| `Attempted Delivery` | Doručující společnost se pokusila doručit; nikdo ho nemohl převzít. | "Delivery attempted" |
| `Exception, No Action Required` | Problém s doručením ve vaší zemi, u kterého nemusíte nic dělat. | "Needs attention" |
| `Delayed, No Action Required` | Zpoždění; z vaší strany není potřeba nic dělat. | "Needs attention" |
| `Delivered` | Doručeno. | "Delivered" |

Řádek může končit poznámkou GlobalPost, že aktualizace sledování mohou nějakou dobu trvat: text před ní je stav. Jakýkoli jiný řádek čte Peek podle jeho textu s pravidly, která používá pro každého dopravce; řádek, který nezná, se zobrazí tak, jak je napsán.

**Vrácení.** Sledování GlobalPost ukazuje vrácení jako doručení: balík poslaný zpět rovněž končí stavem `Delivered` ve městě odesílatele. Když je toto město v jiné zemi než vaše, Peek zobrazí "Returned to sender".

## Kdo doručuje balíky GlobalPost ve vaší zemi

Balíky Economy a Standard předává GlobalPost poštovnímu dopravci, například USPS, pro cestu do zahraničí. Jeho stránky neuvádějí doručovací partnery podle zemí, ale jeho sledování to dokáže spolu s číslem partnera.

**Co sledování ukazuje, závisí na službě**, kterou zvolil prodejce:

| Služba | Sledování | Cla a daně | Doba, kterou GlobalPost uvádí prodejci |
| --- | --- | --- | --- |
| Economy | do vaší země, dokud neprojde celnicí | platíte vy | 10 až 14 pracovních dnů |
| Standard | až ke dveřím | platíte vy | 6 až 10 pracovních dnů |
| Plus, Plus – Duties & Taxes Included | až ke dveřím | platí prodejce | 5 až 8 pracovních dnů |
| Flat Rate (dříve Go) | až ke dveřím | v ceně prodejce | 6 až 10 pracovních dnů |

Ze Spojených států dosahuje Plus do více než 30 zemí, mimo jiné do Spojeného království, Irska, Kanady a Austrálie; Flat Rate pokrývá Kanadu, Austrálii, Nový Zéland, Hongkong a Mexiko. Nejste si jisti, kterou máte? Zeptejte se prodejce.

**Nezdařené doručení a vyzvednutí.** Společnost, která doručuje ve vaší zemi, provádí pokusy o doručení a uchovává nedoručený balík: zeptejte se jí s jejím číslem. Viz [nezdařené doručení](guide:missed-delivery), [nevyzvednuté balíky](guide:uncollected-parcel) a stránky pošt: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Clo.** U služeb Economy a Standard hradíte cla a daně vy ("Delivered Duties Unpaid"). V Irsku a zbytku EU podléhá zboží koupené online mimo EU od 1. července 2026 clu €3 za druh výrobku u balíků v hodnotě do €150 a od 1. listopadu 2026 unijnímu manipulačnímu poplatku €2 za druh výrobku bez ohledu na hodnotu. V oblasti DPH EU se platí také dovozní DPH, pokud nebyla vybrána při nákupu přes IOSS. Severní Irsko se z hlediska cla a DPH na zboží počítá jako území EU, uvádí Evropská komise. Stránky služeb GlobalPost neuvádějí, jak se poplatek €2 účtuje: zeptejte se prodejce, zda ho vaše cena zahrnovala. Jinak viz [balíky zadržené na celnici](guide:customs).

## Balík GlobalPost se neaktualizuje, ztratil se nebo se vrátil

**Zatím nic.** Dokud sledování GlobalPost nemá pro číslo žádný řádek, Peek zobrazuje "Waiting for GlobalPost" a pokračuje v kontrole. Pokud GlobalPost číslo stále nezná po dvou dnech a nenajde ho ani žádná sledovací služba, Peek řekne: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Při samotném `Label Created` balík možná ještě nedorazil do GlobalPost. Pokud po několika dnech nic nepřijde, zeptejte se prodejce, zda byl odeslán.

**Žádná aktualizace celé dny.** GlobalPost uvádí, že aktualizace mohou u mezinárodních zásilek trvat, a že počasí, svátky, stávky a celnice je mohou zdržet. U Economy sledování končí po celnici ve vaší zemi. Když balík stále na cestě nemá čtyři dny žádný nový sken, Peek ho označí dnem posledního skenu ("No tracking update since Mon 12 Oct") a poznámkou, že balíky bývají často v klidu na dlouhých letech, na celnici nebo přes víkend; po třech týdnech bez novinek poznámka radí zeptat se místo toho prodejce. Poznámka odkazuje na stránku podpory GlobalPost ("Get help from GlobalPost"), nebo na stránku nápovědy doručující společnosti, jakmile Peek sleduje balík u ní a tu stránku zná. Balík, který stále ukazuje "Label created", nedostane poznámku ani odkaz: Peek uvede "The sender hasn’t handed it to GlobalPost yet." Viz [proč se sledování přestává aktualizovat](guide:tracking-not-updating).

**Nedoručen po 30 dnech.** GlobalPost vás žádá, abyste kontaktovali prodejce, pokud balík nedorazil do 30 dnů od data odeslání: prodejce to může prověřit a podat reklamaci u GlobalPost do 90 dnů od odeslání. Reklamace trvá až tři týdny. Viz [ztracené balíky](guide:lost-parcel).

**Doručeno, ale nic nepřišlo.** Zeptejte se doručující společnosti uvedené ve sledování, poté prodejce. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Nedoručitelné nebo vrácené.** GlobalPost uvádí obvyklé příčiny: špatná nebo neúplná adresa, nezaplacená cla či daně, zmeškaná celní oznámení, zakázané položky nebo balík, který nelze v zemi proclít. Pak se o něj stará pošta cílové země: ve většině případů se vrací prodejci nebo čeká na místní poště. GlobalPost nemůže uvést datum vrácení a nedostane pro něj od pošty nové sledovací číslo. Jeho podmínky vylučují nedoručitelné balíky z reklamací, takže se zeptejte prodejce na vrácení peněz nebo nový balík. Viz [vráceno odesílateli](guide:returned-to-sender).

## Zákaznická podpora a kontakt GlobalPost

Zákaznická podpora GlobalPost odpovídá na info@goglobalpost.com a na (888) 899-1255, od pondělí do pátku od 6:00 do 18:00 tichomořského času (Pacific time). Jeho [kontaktní formulář](https://www.goglobalpost.com/contact-support/) přijímá i příjemce: vyberte "Recipient" a zadejte sledovací číslo. GlobalPost uvádí, že jeho tým podpory vidí stejné informace jako jeho sledovací stránka.

U balíku, který nedorazil, vás GlobalPost nejprve posílá za prodejcem: prodejce doručení objednal a podává případnou reklamaci. Balík z Číny poslaný přes China Post není zásilkou GlobalPost, uvádí GlobalPost: zeptejte se odesílatele.

## Sledujte balík GlobalPost s Peekem

[Peek](/) okamžitě určí GlobalPost z čísla GP ("Detected carrier") a zeptá se sledování GlobalPost pouze podle tohoto čísla: není potřeba PSČ ani účet. Funguje také odkaz ze sledování GlobalPost. Pro starší číslo SDC zvolte GlobalPost pomocí "Change". Pokud máte jen číslo doručující společnosti, vložte ho přesto: Peek sleduje více než 5 500 dopravců.

Peek zobrazuje stav, každý sken s jeho místem, cílovou zemi a doručující společnost s jejím číslem, když je GlobalPost uvede. Vynechává ukazatel průběhu, města odesílatele i vaše a PSČ. GlobalPost neposkytuje očekávané datum doručení, hmotnost ani doklad o doručení, takže Peek nezobrazuje nic z toho. "Open the GlobalPost website" otevře číslo ve sledování GlobalPost.

Časy GlobalPost nenesou časové pásmo: Peek čte každý sken podle hodin jeho místa nebo úseku, na kterém balík byl, a zobrazí ho v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie textem "Times are in your time zone:" a jeho názvem.

Když GlobalPost uvede doručující společnost, kterou Peek pod tímto názvem zná, karta balíku zobrazí "Delivery with" s touto společností a vypíše její číslo za číslem GP, a Peek se zeptá i této společnosti. Dokud má tato společnost pouze oznámení o balíku bez vlastního skenu, karta místo toho zobrazuje "Announced to …, not received yet". S číslem, ale bez společnosti, kterou Peek zná, se Peek zeptá pošty vaší země pro poštovní číslo zásilky, nebo toho jednoho dopravce, na kterého ukazuje tvar čísla. Jakmile má tato společnost sken alespoň tak čerstvý jako nejnovější od GlobalPost, Peek balík sleduje tam a zachová historii GlobalPost.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a až každé 2 minuty (každých 5, když musí otevřít sledování GlobalPost v prohlížeči) od 6:00 místního času v den, kdy balík jde do rozvozu, dokud odpovídá vlastní sledování GlobalPost (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak, a po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier"), kontroluje každou hodinu a každých 6 hodin po sedmi dnech bez novinek u "Label created". Když Peek sleduje balík u doručující společnosti, řídí se tempem této společnosti. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat pro "Every scan", "Important steps" nebo "Delivery only". Peek nemůže za vás kontaktovat GlobalPost ani prodejce.

## Otázky ke sledování GlobalPost

### Je GlobalPost důvěryhodný a jak vypadá sledovací číslo GP?

Ano: GlobalPost je součástí Auctane, posílá do více než 220 zemí přes platformy jako ShipStation a Stamps.com a uvádí, že doručil více než 60 milionů zásilek. Současná čísla mají 18 znaků — `GP`, čtyři písmena pro službu, deset číslic a `US` nebo `GB` — zatímco starší štítky začínají na `SDC` plus 15 číslic.

### Proč moje sledování GlobalPost Economy skončilo po celnici?

U GlobalPost Economy sledování končí, jakmile balík dorazí do vaší země a projde celnicí, takže balík může stále dorazit bez dalších aktualizací. Standard, Plus a Flat Rate zahrnují sledování ode dveří ke dveřím; zkontrolujte ve sledování GlobalPost část "Final Mile Tracking By", zda tam není číslo místního dopravce.

### Kdo doručuje balíky GlobalPost v mé zemi?

Místní poštovní nebo komerční dopravce ve vaší cílové zemi. Sledování GlobalPost může ukázat dopravce a jeho vlastní sledovací číslo pod "Final Mile Tracking By" a Peek se ptá i tohoto dopravce, pokud ho zná, nebo pošty vaší země pro poštovní číslo zásilky.

### Jak dlouho trvá doručení s GlobalPost?

GlobalPost uvádí 5 až 6 dnů do blízkých zemí a až 20 dnů dál; prodejcům uvádí 10 až 14 pracovních dnů pro Economy, 6 až 10 pro Standard a Flat Rate a 5 až 8 pro Plus (včetně cel a daní) od okamžiku, kdy odesílací centrum balík zpracuje.

### Jak kontaktuji GlobalPost nebo nahlásím ztracený balík?

Napište na `info@goglobalpost.com`, zavolejte na `(888) 899-1255` (pondělí až pátek, 6:00 až 18:00 Pacific time) nebo použijte možnost "Recipient" na [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Pokud váš balík nedorazil do 30 dnů od odeslání, GlobalPost radí příjemcům kontaktovat nejprve prodejce, protože případnou reklamaci do 90 dnů podává prodejce.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, jak to funguje, sledování, zpoždění, dodací lhůty, vrácení, reklamace, bez reklamací u nedoručitelných balíků
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – srovnání služeb: sledování, cla, přepravní doby
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-mail, telefon, provozní doba, formulář, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – země, doručené zásilky
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sledování
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – odesílací centra, přepravní doba jako odhad
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za druh výrobku do €150, unijní manipulační poplatek €2, data
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za druh výrobku bez ohledu na hodnotu
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – tvary čísel, formulace, doručovací partner, vrácení, hodiny
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla USPS, předání doručující společnosti
:::
