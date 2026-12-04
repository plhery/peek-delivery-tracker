---
title: Sledování Straightship: čísla STRTD, stavy a doručení
description: Sledujte balík Straightship v Kanadě (STRTD, STRCA, STSH): co znamenají ReadyForShipping a „delivered before 9:00pm“, clo a podpora.
slug: straightship-sledovani-zasilek
published: 2026-10-23
updated: 2026-11-27
---

Sledujte balík Straightship v Kanadě vložením svého sledovacího čísla `STRTD`, `STRCA` nebo `STSH` do pole výše nebo na [straightship.com](https://www.straightship.com/new/). Společnost sídlí v Burnaby v Britské Kolumbii, spolupracuje mimo jiné se SHEIN a doručuje vlastními řidiči (podle vlastních údajů jejích více než 85 doručovacích center pokrývá 95% obyvatel Kanady); ignorujte opožděný souhrn `ReadyForShipping` a sledujte nejnovější řádek historie (všechna časová razítka jsou v UTC), nebo po neúspěšném pokusu kontaktujte +1 (800) 452-3304 / SS@straightship.com.

## Sledovací číslo Straightship: jak vypadá

Straightship nezveřejňuje žádný formát čísel. Čísla, která Peek zná, vypadají takto (s vymyšlenými číslicemi):

| Číslo | Co to je |
| --- | --- |
| `STRTD482910573` | STRTD a 9 číslic. |
| `STRTD4829105736491827` | STRTD a 16 číslic (vyskytuje se i 17). |
| `STRCA4829105736498` | STRCA a 13 číslic. |
| `STSHYW48291057364` | STSH, dvě písmena a 11 číslic. |

Na malých písmenech a mezerách v Peeku nezáleží. Sledování Straightship na číslo, které neeviduje, odpoví `No results found!`: porovnejte číslo s e-mailem z obchodu. Nemůžete číslo vůbec najít? Podívejte se, [jak najít sledovací číslo](guide:find-tracking-number), a u objednávky ze SHEIN na [sledování objednávek SHEIN](guide:shein-orders).

## Vysvětlení stavů sledování Straightship

Sledování Straightship je v angličtině. Nad historií s časem, stavem a městem každého skenu zobrazuje souhrn s polem „Package Status“. Řádky, které lidé vídají, přibližně v pořadí, v jakém jimi balík prochází:

| Straightship uvádí | Co to znamená pro vás |
| --- | --- |
| `Package information is created in the system` | Obchod vytvořil štítek. Straightship balík ještě nemá: stále je u prodejce nebo na cestě z Asie. |
| `Package Received with Origin Scan warehouse` | První sken Straightship v Kanadě s městem a provincií. |
| `Package is received at a Straightship station` | Dorazilo na jedno z dep Straightship. Starší stránky uvádějí `Arrived at Facility`. |
| `Package arrived at transit station` | V tranzitním depu na cestě do vašeho místního depa. |
| `Package is in transit to a Straightship station` | Na cestě mezi depy, před depem, které zásilku doručí. |
| `Loading` | Nakládá se v depu před rozvozovou trasou. Může se objevit dvakrát s odstupem několika sekund. |
| `Package will be delivered before 9:00pm` | Dnes v doručování. Tentýž den následuje doručení nebo pokus o doručení. |
| `Attempted Delivery` | Řidič se pokusil doručit, ale nemohl. |
| `Shipment delayed` | Zpoždění. Straightship ve sledování neuvádí důvod. |
| `Delivered` | Doručeno, s městem a provincií. |
| `Package is being returned to shipper` | Na cestě zpět k prodejci. |

Dva řádky o pokusu o doručení vám řeknou, co dělat. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` znamená, že na doručovací adrese bylo zavřeno; tentýž řádek s `unable to leave package at safe location` místo `consignee closed` znamená, že řidič nenašel bezpečné místo, kde balík nechat. Oba vás žádají napsat e-mail Straightship a domluvit další doručení.

Tři věci lidi matou:

- **Souhrn se opožďuje.** Pole „Package Status“ může zůstávat na `ReadyForShipping` (nebo `Ready For Shipping`), i když se balík přesouvá mezi depy. Čtěte historii: rozhoduje její nejnovější řádek. Pozdější hodnoty jsou `Shipped`, `Delivered` a `ReturnedToSender`.
- **„In progress“ neznamená v doručování.** `Delivery is in progress` a `Your order is in Progress` se objevují po doručení, které neproběhlo, někdy o několik dní později a před vrácením. Pokud je uvidíte, napište Straightship e-mail.
- **Časy jsou v UTC.** Sledování pod historií uvádí, že všechny časy jsou v Coordinated Universal Time. Večerní sken v Kanadě proto ukazuje datum následujícího dne.

Balík vracející se odesílateli může být ještě naskenován v depu a znovu vyslán na doručení: `Package is being returned to shipper` není vždy poslední řádek.

## Doručování Straightship v Kanadě: kdo balík přiveze

Sledování Straightship slouží pro Kanadu: jeho nadpis zní „Canada B2C Shipment Tracking“. Straightship uvádí, že jeho vlastní doručovací síť pokrývá 95% obyvatel Kanady s více než 85 doručovacími centry, a řádek o doručování slibuje doručení před 21:00. Doručuje také pro [JS Express](carrier:js-express), čínskou logistickou společnost: sledování JS Express ukazuje skeny Straightship v Kanadě, a když záznam JS Express obsahuje číslo `STRTD` nebo `STRCA`, dotazuje se Peek i Straightship.

Pro balíky, které přiváží do Kanady z USA, nabízí Straightship různé možnosti dopravců poslední míle: vlastní síť, [Canada Post](carrier:canada-post) nebo [UPS](carrier:ups), a dále [Purolator](carrier:purolator) na své anglické stránce, avšak FedEx na čínské. Který z nich to bude, závisí na zásilce. Straightship uvádí, že tato služba doručuje za 6 až 10 dní a proclívá do 24 hodin. Jeho sledování zobrazuje pouze vlastní depa Straightship a neuvádí žádného jiného dopravce ani druhé číslo.

Straightship nezveřejňuje žádná pravidla o tom, kolik pokusů provádí, zda zanechává oznámení nebo jak dlouho drží nedoručený balík v depu. Uvádí však toto:

- **Po neúspěšném pokusu** napište na SS@straightship.com, jak žádá řádek ve sledování, a uveďte sledovací číslo.
- **Pro změnu adresy nebo telefonního čísla** použijte kontaktní formulář a zvolte „Address and/or contact details update“.
- **Potvrzení o doručení**: sledování zobrazuje nejnovější stav a fotografii z doručení, pokud je k dispozici („and POD image (Where available)“).

## Clo u balíku Straightship z Asie

Straightship proclívá zásilky pro firmy, pro které přepravuje, a jeho čínská stránka služeb uvádí, že může v Kanadě vybírat daně (`DDU`). Pokud vás někdo požádá o platbu za balík Straightship, nejprve si to ověřte u prodejce. SHEIN uvádí, že všechny jeho objednávky do Kanady jsou doručovány se zaplaceným clem, bez celních poplatků pro vás. Jiné sledovací služby mohou před prvním skenem v Kanadě ukazovat `Customs Released`; vlastní sledování Straightship nikoli. Před tímto prvním skenem se v historii může objevit také `Customs Held For Examination`, zatímco celnice balík kontroluje, nebo `Customs Rejected`, což není vždy konec: u jednoho balíku, který Peek sledoval, jej celnice zkontrolovala a o dva dny později propustila. Peek zobrazuje oba řádky jako „At customs“; pokud některý zůstává celé dny, obraťte se na prodejce.

Výše poplatků závisí na hodnotě a původu zboží. Při kurýrní přepravě se neplatí nic do 20 CAD z Číny nebo jakékoli země kromě USA a Mexika a nad tuto částku clo a daně. Z USA nebo Mexika se neplatí nic do 40 CAD, pouze daně do 150 CAD a nad tuto hranici clo a daně.

U balíku přepravovaného kurýrem umožňuje Canada Border Services Agency (CBSA) kurýrovi vyúčtovat clo a daně vaším jménem. CBSA uvádí, že vás kurýr kontaktuje za účelem úhrady cla a daní před doručením a balík zadrží, dokud nezaplatíte, a že poplatky kurýra za proclení jsou oddělené od cla a daní a mimo kontrolu CBSA. CBSA vás nikdy nekontaktuje telefonem, SMS ani e-mailem se žádostí o vaše číslo Social Insurance Number nebo číslo karty: taková zpráva je podvod. Co můžete dlužit, výjimky a vrácení poplatků najdete v průvodci [balíky zadržené na celnici](guide:customs).

## Balík Straightship nedorazil, ztratil se nebo se vrátil

**Kdo jedná.** Zákazníky Straightship jsou prodejci a platformy, které s ním posílají, a dopravce nezveřejňuje žádnou reklamační cestu pro příjemce. Pro vrácení peněz nebo nový balík se obraťte na obchod; u SHEIN viz [sledování objednávek SHEIN](guide:shein-orders).

**Zaseknuté před Kanadou.** `Package information is created in the system` bez dalších záznamů znamená, že balík ještě nedorazil do Straightship v Kanadě. Může být stále na cestě z Asie. Zeptejte se prodejce, kdy byl odeslán; viz [sledování balíku z Číny](guide:tracking-from-china).

**Bez aktualizace v Kanadě.** Pokud se po skenu v depu několik dní nic nehýbe nebo se zobrazuje `Shipment delayed`, použijte kontaktní formulář Straightship s volbou „Delivery Status Enquiry“. Více v [proč se sledování přestává aktualizovat](guide:tracking-not-updating).

**Označeno jako doručené, ale balík nikde.** Hledejte fotografii doručení ve sledování Straightship (není vždy k dispozici), pak se zeptejte sousedů, podívejte se do podatelny budovy a na bezpečná místa u dveří. SHEIN dodává, že ve vzácných případech se balík zobrazí jako doručený až 48 hodin před příchodem. Poté ve formuláři použijte „Delivered Order Not Received“ a dejte vědět prodejci; u objednávky SHEIN hledejte tlačítko „Parcel Delivered, Not Received“ v Moje objednávky, které spustí žádost o vrácení peněz. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Vráceno.** `Package is being returned to shipper` znamená, že zásilka putuje zpět k prodejci. Požádejte prodejce o vrácení peněz nebo nové odeslání; viz [vráceno odesílateli](guide:returned-to-sender).

## Kontakt a zákaznická podpora Straightship

Podle stavu z 14. listopadu 2026 Straightship uvádí:

- **Telefon**: +1 (800) 452-3304, pondělí až pátek 08:00 až 21:00 a sobota 08:00 až 16:00, Eastern time.
- **E-mail**: SS@straightship.com, adresa uváděná v řádcích o neúspěšných pokusech o doručení.
- **Kontaktní formulář**: na [kontaktní stránce](https://www.straightship.com/new/contact.html), sledovací číslo je povinné. Straightship žádá o 2 pracovní dny na odpověď.

Ohledně samotné objednávky, vrácení peněz nebo vrácení zboží kontaktujte prodejce.

## Sledování balíku Straightship pomocí Peeku

[Peek](/) okamžitě rozpozná Straightship z čísla `STRTD` nebo `STRCA` ve výše uvedených tvarech, které nesdílí žádný jiný dopravce v jeho katalogu. Z čísla `STSH` to nedokáže hned, protože některá odpovídají i číslům Colis Privé: Peek se zeptá Straightship, zda balík má, a vybere jej, pokud ano. Pokud se Straightship neobjeví, klepněte na „Change“ a vyberte ho v části „Fits this number“. Vložit lze také sledovací odkaz straightship.com (`/track-your-shipment/tracking-id/` a číslo). Peek u Straightship sleduje pouze tyto tvary: pokud přes „Change“ vyberete Straightship pro jiné číslo, Peek napíše, že „doesn’t issue numbers like this one“. Pro číslo Straightship jiného tvaru použijte vlastní sledování Straightship.

Peek čte vlastní sledování Straightship a zobrazuje stav, historii s městem a provincií každého skenu a čas doručení. Časy ze sledování čte jako UTC, jak sledování uvádí, a zobrazuje je v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie řádkem „Times are in your time zone:“ a jeho názvem. `Package will be delivered before 9:00pm` se počítá jako v doručování, řádky o pokusech jako neúspěšné pokusy a `Delivery is in progress` jako na cestě. Peek nezobrazuje očekávané datum doručení a vynechává referenci zákazníka i fotografii z doručení: ty si prohlédněte ve sledování Straightship. Protože Straightship nejmenuje žádného jiného dopravce, Peek sleduje číslo Straightship až do konce.

Zatímco máte balík otevřený, nebo v den jeho doručení se zapnutými upozorněními, kontroluje Peek až každých 10 minut, nebo každé 2 minuty od 6:00 pacifického času v den, kdy Straightship naskenuje balík jako v doručování, včetně večerních doručení, dokud vlastní sledování Straightship odpovídá (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez zpráv (12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat volbou „Every scan“, „Important steps“ nebo „Delivery only“. Nemůže za vás kontaktovat Straightship ani prodejce.

## Otázky ke sledování Straightship

### Proč Straightship stále ukazuje ReadyForShipping?

Souhrn „Package Status“ u Straightship může zůstávat na `ReadyForShipping` (nebo `Ready For Shipping`), i když se balík pohybuje mezi depy v Kanadě. Vždy čtěte nejnovější sken s časovým razítkem v historii pod ním (časy jsou v UTC).

### Co znamená „Package will be delivered before 9:00pm“?

Váš balík je dnes na rozvozu s řidičem Straightship a tentýž den proběhne doručení nebo pokus o doručení. Po neúspěšném pokusu (`consignee closed` nebo `unable to leave package at safe location`) napište na SS@straightship.com se svým sledovacím číslem a domluvte nové doručení.

### Je Straightship důvěryhodný?

Ano. Straightship Solutions Limited sídlí v Burnaby v Britské Kolumbii, uvádí více než 85 doručovacích center pokrývajících 95% obyvatel Kanady, spolupracuje se SHEIN, Canada Post, FedEx, COSCO a YTO a nabízí podporu na čísle +1 (800) 452-3304 (po–pá 08:00–21:00, so 08:00–16:00 ET).

### Jak dlouho trvá doručení se Straightship?

Straightship uvádí 6 až 10 dní (s proclením do 24 hodin) pro svou službu z USA do Kanady a nezveřejňuje žádnou pevnou dobu přepravy z Asie — řiďte se odhadem objednávky z obchodu, dokud se neobjeví `Package will be delivered before 9:00pm`.

### Kdo doručuje balíky Straightship?

Vlastní řidiči Straightship po celé Kanadě, jak ukazuje jeho sledování; pro zásilky z USA do Kanady uvádí Straightship jako možnosti poslední míle také Canada Post, UPS a Purolator (nebo FedEx na své čínské stránce služeb).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Asie do Severní Ameriky, vlastní vozový park, sledovací pole, foto POD, partneři, telefon, e-mail, provozní doba (ověřeno 14. listopadu 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – ode dveří ke dveřím z Asie do Severní Ameriky
- [Straightship: Services](https://www.straightship.com/new/services.html) – vlastní síť pokrývající 95% obyvatel Kanady; služba USA–Kanada za 6 až 10 dní, clo do 24 hodin, možnosti poslední míle vlastní síť, Canada Post, Purolator nebo UPS; celní odbavení
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – stejná služba USA–Kanada s vlastní sítí, Canada Post, FedEx nebo UPS pro poslední míli
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – přes 85 doručovacích center, přes 500 000 balíků Amazon denně, Walmart a Costco (ověřeno 14. listopadu 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – důvody kontaktu, sledovací číslo povinné, 2 pracovní dny (ověřeno 14. listopadu 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kurýři vyúčtovávají clo a daně, poplatky za proclení mimo kontrolu CBSA
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kurýr domluví platbu před doručením a balík zadrží, žádné žádosti o SIN ani kartu
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kurýrem: 20 CAD z ostatních zemí, 40 CAD a 150 CAD z USA a Mexika
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – objednávky do Kanady doručované se zaplaceným clem
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – označeno jako doručené až 48 hodin předem, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek zobrazuje, tvary čísel, znění skenů, poznámka o UTC, hodnoty souhrnu, `Customs Released` v jiných sledováních, celní zadržení uvolněná o dva dny později, předání od JS Express
:::
