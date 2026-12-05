---
title: Sledování GEODIS Poland: číslo PL, stavy a doručení
description: Sledujte zásilku GEODIS Poland (dříve PEKAES) na Strefa Klienta: čísla PL + 16 číslic, významy stavů, doručení palet, reklamace a +48 22 460 26 26.
slug: geodis-poland-sledovani-zasilek
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network se sídlem v Błonie, dříve PEKAES až do převzetí skupinou GEODIS v roce 2021) je polská paletová a balíková síť společnosti GEODIS vlastněné SNCF, která v rámci Polska standardně uvádí 24 až 48 hodin (palety na soukromé adresy dorazí od pondělí do pátku mezi 8:00 a 16:00). Další postup závisí na tom, co vám předal odesílatel:

- **Číslo s PL a 16 číslicemi, nebo odkaz na Strefa Klienta:** zásilka GEODIS Poland, ať už balík nebo paleta. Vložte číslo či odkaz do pole výše, nebo číslo vyhledejte na vlastním sledovacím webu GEODIS Poland, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Jiné číslo GEODIS:** Peek čte ještě jeden sledovací systém GEODIS, a to GEODIS France, jehož čísla začínají na 1G (níže). Vyhledávání na geodis.com najde letecké, námořní a last-mile zásilky a silniční přepravu přesměruje na Strefa Klienta.
- **Žádné číslo:** dává ho obchod nebo odesílatel, nejčastěji v potvrzení objednávky nebo v e-mailu o odeslání.

## Sledovací číslo GEODIS Poland: formát a kde ho najít

GEODIS pracuje pouze pro firmy, takže číslo má ten, kdo vám přes GEODIS zboží poslal — obvykle obchod nebo výrobce: pokud ho nemáte, zeptejte se odesílatele. Stále nic? Podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

| Číslo (smyšlené) | Co to je |
| --- | --- |
| `PL4829105736491827` | PL a 16 číslic: číslo zásilky GEODIS Poland, které jeho sledování označuje jako „Shipment No.“. |
| `1G0000000000` | 1G a 10 velkých písmen nebo číslic: číslo od [GEODIS](carrier:geodis) ve Francii, sledované ve francouzském portálu pro příjemce, nikoli na Strefa Klienta. |

Na Strefa Klienta zadejte číslo do pole „Enter Shipment No.“ a stiskněte „Search“. Pokud sledování odpoví `Shipment with such number does not exist`, číslo nezná: kontaktujte obchod nebo odesílatele, jak GEODIS doporučuje, když číslo nefunguje. Odpověď v polštině `Proszę wprowadzić właściwy numer przesyłki.` žádá platné číslo zásilky: zkontrolujte případný překlep.

## Co znamenají stavy sledování GEODIS Poland

Strefa Klienta funguje v polštině a angličtině. Vyhledání nejprve zobrazí souhrn: stav, zemi doručení, terminály, data, počet kusů a doručovací PSČ s městem. Odkaz „Details“ otevře jednotlivé skeny s časem a místem terminálu. Anglické texty v pořadí, v jakém jimi zásilka obvykle prochází:

| GEODIS uvádí | Co to znamená pro vás |
| --- | --- |
| `Received from the sender` | GEODIS vyzvedl zásilku u odesílatele. |
| `Inbound Scan From Driver to Terminal` | Řidič ji přivezl na terminál: sběrný po vyzvednutí, nebo po `Outbound for Delivery` doručovací na konci rozvozu. Pokud před ním nestojí `Consignee Absent` ani `Failed delivery (SMS)`, během toho rozvozu k pokusu o doručení nedošlo: zásilka čeká na další kolo. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Odjela z tohoto terminálu kamionem směrem k terminálu, který obsluhuje vaši adresu. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Dorazila na terminál, odkud se bude doručovat. |
| `Awaiting Delivery` | Čeká na tomto terminálu na rozvozovou trasu. |
| `Outbound for Delivery` | Je v rozvozovém voze. |
| `Consignee Absent` | Řidič vás nezastihl na adrese. |
| `Failed delivery (SMS)` | Pokus o doručení selhal, potvrzeno SMS zprávou. |
| `Awaiting designation of new delivery date` | GEODIS čeká na určení nového termínu doručení. |
| `Awaiting Decision` | GEODIS čeká na pokyny od odesílatele. |
| `Delivery Refusal` | Příjemce zásilku odmítl. |
| `Request for Return` | GEODIS dostal pokyn k vrácení: zásilka je na cestě zpět k odesílateli, zatím tam ale není. |
| `Delivered` | Doručeno. `Delivered (SMS)` znamená totéž, potvrzeno SMS zprávou. |
| `Claim Received` | Byla podána reklamace. Jde jen o záznam; zásilka se nepohybuje. |

Několik skenů signalizuje zdržení: `Stopped at Hub` a `Stopped at Collection Terminal` (zásilka je pozdržena v třídicím uzlu nebo na výchozím terminálu), `Not Dispatched` (zmeškala plánovaný kamion nebo rozvoz, ale zůstává v síti) a `Failure`. Řádek začínající slovem `Pseudoscan` ruší předchozí záznamy o doručení, vrácení a reklamaci. Polská stránka zobrazuje stejné kroky v polštině, například `wydanie do dostawy` pro výdej na rozvoz a `doręczone` pro doručeno. Více o fázích najdete v přehledu [stavy sledování](guide:tracking-statuses).

## Doručování GEODIS v Polsku: doručení domů, avízo a osobní odběr

Všeobecné podmínky GEODIS platné od 4. listopadu 2024 určují pravidla doručování. Zavazují klienta — firmu, která přepravu objednala (zpravidla obchod) — a většinu doručovacích pravidel stanovují pro paletové (kusové) zásilky:

- **Nezastižený příjemce.** Pokud nejste doma, řidič zanechá zprávu o pokusu. Po druhém neúspěšném pokusu se zásilka vrací odesílateli; vrací se také při odmítnutí nebo při chybné adrese zadané odesílatelem. Viz [nezastižený příjemce](guide:missed-delivery) a [vráceno odesílateli](guide:returned-to-sender).
- **Palety na soukromou adresu.** GEODIS je doručuje jen v pracovní dny, od pondělí do pátku mezi 8:00 a 16:00. Klient musí uvést vaše mobilní číslo: GEODIS na něj posílá oznámení a předem domlouvá doručení telefonicky, SMS nebo e-mailem, přičemž volá nejpozději v den možného doručení. Pokud vás nezastihne do dvou pracovních dnů, kontaktuje klienta a pošle zásilku zpět odesílateli.
- **Vykládka.** Řidič vyloží paletovou zásilku na soukromé adrese na úroveň terénu, nebo, pokud tam nákladní vůz nemůže bezpečně zastavit, na nejbližším bezpečném zpevněném místě. Výnos („wniesienie“), přesná hodina a doručení do 10:00 nebo 12:00 (pouze vybraná PSČ) jsou samostatné služby, které může objednat klient.
- **Vyzvednutí na terminálu.** Když klient požádá o vaše vyzvednutí na terminálu GEODIS, zásilka čeká 48 hodin počítaných v pracovních dnech od tohoto pokynu. Vyzvedává se od pondělí do pátku mezi 11:00 a 16:00; poté se vrací odesílateli.
- **Dobírka.** Zaplatit můžete v hotovosti, nebo kartou, přes BLIK či jinou bezhotovostní metodou přijímanou GEODIS až do 10 000 PLN.
- **Podpis.** Podepisujete se do zařízení řidiče nebo na přepravní doklady. Podmínky GEODIS říkají, že před podpisem nelze kontrolovat obsah, proto zkontrolujte obal a případné poškození či chybějící kusy ihned zapište do dokladů.

## Zásilka GEODIS Poland má zpoždění, je poškozená nebo nedorazila

**Neaktualizuje se.** Pokud se skeny několik dní nemění, podívejte se na [sledování se neaktualizuje](guide:tracking-not-updating) a zeptejte se v obchodě.

**Zpoždění.** Polský úřad na ochranu spotřebitelů UOKiK uvádí, že prodejce musí dodat zboží bezodkladně a nejpozději do 30 dnů od nákupu, pokud nebylo dohodnuto jinak. Poté můžete prodejci poskytnout dodatečnou lhůtu a pokud zboží stále nedorazí, odstoupit od smlouvy.

**Poškozené nebo chybějící položky.** Sepište s řidičem při převzetí zápis o škodě („protokół szkody“) na formuláři GEODIS s podpisy obou stran. Skryté poškození nebo úbytek nahlaste GEODIS do 7 dnů od převzetí; kdo reklamuje, musí prokázat, že škoda vznikla před doručením. Zboží uchovejte pro prohlídku GEODIS a pořiďte fotografie s datem a časem. Reklamační formulář GEODIS upozorňuje, že samotný zápis o škodě není reklamací. Viz [poškozený balík](guide:damaged-parcel).

**Kdo reklamuje.** Podle podmínek GEODIS podává reklamaci klient nebo jím písemně zmocněná osoba. Posílá se písemně na reklamační oddělení v Błonie bez odkladu: do 14 dnů od převzetí při poškození či neúplnosti a do 21 dnů od plánovaného dne doručení při zpoždění nebo ztrátě. Jako kupující řešíte věc s obchodem: UOKiK uvádí, že prodejce odpovídá za zásilku až do jejího převzetí vámi, i když škodu způsobil dopravce, takže reklamujete u prodejce a ten uplatní nárok u dopravce.

## Kontakt a zákaznický servis GEODIS Poland

Kontaktní kanály GEODIS v Polsku podle stavu ze 14. listopadu 2026:

- **Zákaznický servis (Dział Obsługi Klienta):** +48 22 460 26 26, jak uvádí polská stránka Strefa Klienta. Provozní doba není uvedena.
- **Reklamace poštou:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Formuláře reklamace a zápisu o škodě jsou dostupné na Strefa Klienta.
- **Pobočky:** [polská kontaktní stránka GEODIS](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) uvádí 42 lokalit v Polsku s adresami, mezi nimi i pobočky GEODIS Road Network.
- **Online formulář:** formulář na geodis.com slouží pro cenové nabídky a vyžaduje název firmy: je určen pro podniky.

## Sledování zásilky GEODIS Poland přes Peek

Formát PL a 16 číslic nepatří výhradně GEODIS (PL označuje Polsko), takže Peek nedokáže poznat GEODIS Poland jen podle samotného čísla. Přesto ho vložte: Peek sleduje více než 5 500 dopravců. Zeptá se GEODIS Poland, zda číslo zná, a zobrazí „GEODIS Poland has this parcel.“, jakmile ho najde. Pokud ho GEODIS zatím neeviduje, zobrazí se „Probably GEODIS Poland“ a „Waiting for GEODIS Poland’s first scan“, zatímco Peek pravidelně dotazuje; pokud GEODIS číslo nezná ani po týdnu, Peek navrhne ověřit číslo u odesílatele nebo zvolit jiného dopravce. Dopravce můžete nastavit sami kliknutím na „Change“ na řádku dopravce a výběrem „GEODIS Poland“ v sekci „Fits this number“, případně vyhledáním — najde ho i zadání Pekaes. Samotné „GEODIS“ znamená GEODIS France. U již přidané zásilky použijte „Change carrier“. Odkaz na Strefa Klienta obsahující číslo nic z toho nepotřebuje: Peek ho automaticky přiřadí k GEODIS Poland.

Peek čte Strefa Klienta v angličtině a zobrazuje stav, každý sken v anglickém znění GEODIS s místem terminálu, čas doručení a cílovou zemi. Skeny na polských terminálech se čtou ve varšavském čase; zahraniční terminál používá vlastní čas. Peek převádí všechny časy do časového pásma vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie řádkem „Times are in your time zone:“ a názvem pásma. Když řádek `Pseudoscan` zruší dřívější skeny, Peek je rovněž odstraní, a `Claim Received` ponechá dosavadní stav beze změny. Sledování GEODIS neposkytuje očekávané datum doručení, hmotnost, název služby, jméno příjemce ani potvrzení o doručení. Peek vynechává doručovací PSČ, počet kusů, kódy terminálů a poznámky, které mohou obsahovat jméno osoby, jež zásilku podepsala. Dokud je zásilka na cestě, může Peek ukončit trasu na vaší mapě ve městě doručení; sdílené odkazy ho neukazují.

Dokud máte zásilku otevřenou, nebo v den doručení se zapnutými oznámeními, kontroluje Peek stav až každých 10 minut, a v den, kdy GEODIS naskenuje zásilku na rozvoz, od 6:00 místního času až každé 2 minuty, dokud vlastní systém GEODIS odpovídá (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez zpráv (po 12 hodinách, dokud zásilka stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, důležité kroky nebo jen na den doručení. Nemůže ale nastavit datum doručení, zařídit osobní odběr ani podat reklamaci: zavolejte GEODIS nebo se obraťte na obchod.

## Otázky ke sledování GEODIS Poland

### Je GEODIS Poland totéž co PEKAES?

Ano. GEODIS koupil PEKAES v roce 2021 a síť dnes provozuje GEODIS Road Network. Její sledování stále běží na adrese strefaklienta.pekaes.geodis.pl.

### Jak dlouho trvá GEODIS doručení balíků a palet v Polsku?

GEODIS uvádí standardně 24 až 48 hodin v rámci Polska, případně následující den do poledne expresně. Podmínky stanovují pro balíky do 30 kg 48 hodin od vyzvednutí (bez víkendů a svátků) a pro palety 2 pracovní dny, v obou případech „zpravidla“.

### Doručuje GEODIS v Polsku v sobotu a vynese řidič objednávku dovnitř?

Podmínky GEODIS sobotní doručování nezmiňují: palety na soukromé adresy doručuje od pondělí do pátku mezi 8:00 a 16:00 na úroveň terénu. Výnos („wniesienie“) je dostupný jen u paletových zásilek, pokud ho objednal odesílatel (do 300 kg, 150 m od místa vykládky, nejvýše do druhého podlaží bez výtahu).

### Kolik pokusů o doručení dělá GEODIS Poland a jak dlouho čeká zásilka na terminálu?

Po druhém neúspěšném pokusu se zásilka vrací odesílateli. Když odesílatel požádá o vyzvednutí na terminálu, zásilka čeká 48 hodin (v pracovních dnech) a lze ji vyzvednout od pondělí do pátku mezi 11:00 a 16:00.

### Jaké je telefonní číslo zákaznického servisu GEODIS Poland a jak nahlásím škodu?

Zavolejte na Dział Obsługi Klienta na číslo +48 22 460 26 26. Při viditelném poškození sepište a podepište s řidičem zápis o škodě („protokół szkody“); skryté poškození nahlaste do 7 dnů od převzetí a u online objednávek kontaktujte obchod (klient podává písemnou reklamaci do 14 dnů od převzetí u škody, nebo do 21 dnů od plánovaného dne doručení u zpoždění či ztráty).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – vyhledávací pole a tlačítko (ověřeno 14. listopadu 2026), odpověď při neznámém čísle, formuláře reklamace a zápisu o škodě
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – číslo zákaznického servisu, všeobecné podmínky
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – klient, pokusy o doručení, palety na soukromé adresy, avízo, vykládka, výnos, vyzvednutí na terminálu, dobírka, podpis, dodací lhůty, reklamace
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – adresa pro reklamace, zápis o škodě není reklamací
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – kde najít číslo, letecké, námořní a last-mile zásilky na geodis.com, silniční přeprava ve vlastním sledování, nefunkční číslo
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta jako sledovací systém GEODIS
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – pouze pro firmy, přepravní časy
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktní formulář, 42 lokalit
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – převzetí PEKAES v roce 2021, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – odpovědnost prodejce do doručení
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dnů, dodatečná lhůta, odstoupení
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formát čísla, odkazy na Strefa Klienta, formulace stavů, návrat z rozvozu na terminál, čísla GEODIS France, co Peek čte
:::
