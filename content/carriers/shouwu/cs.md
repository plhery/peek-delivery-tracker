---
title: Shouwu sledování: čísla SWECN…YQ, stavy a doručení
description: Sledujte balík Shouwu International (守务国际) z Číny: jak vypadá číslo SWECN…YQ, co znamenají stavy a kdo balík doručuje v Evropě a USA.
slug: shouwu-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, také SWE) je logistická společnost ze Šanghaje, která posílá balíky pro internetové prodejce v Číně do Evropy a Spojených států, kde je doručuje místní pošta nebo kurýr. Pokud obchod poslal vaši objednávku přes Shouwu, číslo začíná písmeny SWECN a končí YQ: vložte ho do pole výše nebo do sledování Shouwu na [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Číslo vám dá obchod společně s údaji o odeslání vaší objednávky.

## Sledovací číslo Shouwu: jak vypadá

Nákladní listy Shouwu se skládají ze SWECN, dvanácti číslic a YQ, celkem 19 znaků. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, dvanáct číslic a YQ: nákladní list Shouwu. |
| `SWECN48291057364YQ` | Jen jedenáct číslic: neodpovídá formátu Shouwu. Zkontrolujte, zda nechybí číslice. |
| `JSEAA4829105736YQ` | Také končí YQ, ale začíná JSE: číslo [JS Express](carrier:js-express). |

Také další čínští speditéři zakončují své nákladní listy písmeny YQ s vlastními úvodními písmeny a v katalogu Peeku většinou deseti číslicemi. SWECN a dvanáct číslic označují Shouwu. Na mezerách, pomlčkách a malých písmenech v Peeku nezáleží.

**Kde ho najít.** Pokud není v e-mailu o odeslání od obchodu ani na stránce vaší objednávky, podívejte se na [jak najít své sledovací číslo](guide:find-tracking-number).

**Místo něj můžete dostat číslo kurýra.** Shouwu nechává prodejce vybrat, které číslo předá dál: vlastní číslo Shouwu, jež sleduje balík od začátku do konce, nebo číslo kurýra, který doručuje ve vaší zemi. Balík Shouwu k vám tak může dorazit pod číslem [Royal Mail](carrier:royal-mail), Yodel nebo [Evri](carrier:evri) ve Spojeném království, anebo pod číslem [USPS](carrier:usps) v USA. Vložte ho i tak: Peek sleduje více než 5 500 dopravců.

**Odkaz na sledování.** Tlačítko „Copy Link“ u Shouwu vytvoří odkaz na sledování s `?q=` a číslem. Otevře přímo daný balík a do Peeku můžete vložit celý odkaz. Sledování Shouwu přijímá až 40 čísel najednou, po jednom na řádek.

## Vysvětlení stavů sledování Shouwu

Sledování Shouwu je v angličtině pod čínským záhlavím. Pro každý balík zobrazuje stav a cílovou zemi a poté čas a text každého skenu, nikoli však místo.

| Stav Shouwu | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `Not Found` | Shouwu pod tímto číslem zatím nic nemá: „We seem can't identify the number.“ | „Waiting for Shouwu International“ |
| `Preparing` | Shouwu ho vysvětluje jako balík předaný do skladu v Číně nebo tam vážený a zapečetěný. Může se objevit ještě před prvním skenem. | „Label created“, poté „Received by carrier“ po vyzvednutí partnerem nebo skenu ve skladu |
| `In Transit` | Cokoli od předání dopravci po celnici a cestu uvnitř vaší země. | „In transit“ nebo fáze nejnovějšího skenu, jako „At customs“; „Label created“, dokud existují jen údaje o objednávce a `Carrier received the shipment` |
| `Undelivered` | Pokus o doručení se nezdařil. | „Delivery attempted“, případně „Ready for pickup“ nebo „Returned to sender“, pokud to říká nejnovější sken |
| `Delivered` | Doručeno adresátovi. | „Delivered“ |

Shouwu své stavy označuje jako „auto-judged by the system“ a „only for information reference use“. Více napoví samotné skeny:

| Shouwu říká | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Prodejce zásilku objednal. Shouwu ji ještě nemá. | „Label created“ |
| `Carrier received the shipment` | Shouwu to zapisuje dvě hodiny po datech objednávky, dny před prvním skenem ve skladu: balík ještě nikdo nemá. | „Label created“ |
| `Picked up by Shipping Partner` | Přepravní partner Shouwu vyzvedl balík u prodejce: první sken po datech objednávky. | „Received by carrier“ |
| `Arrival processing center` | Sklad Shouwu v Číně balík přijal. | „Received by carrier“ |
| `Package processing completed` | Sklad s ním před letem skončil. | „Received by carrier“ |
| `Shipment started the customs clearance process at origin` | V Číně začalo vývozní celní řízení, rutinní krok před letem. Celnice balík nezadržuje. | „In transit“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Odesláno z překládkového skladu na letiště, kde probíhá čínské vývozní celní řízení: nejde o celnici vaší země. | „In transit“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Čína zásilku propustila k vývozu; nic není zadrženo. | „In transit“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Na odletovém letišti po vývozním proclení, nakládá se na let. | „In transit“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Na letišti v Šanghaji, pak odletělo z Číny. | „In transit“ |
| `The ship has already set sail` | Na námořní lince: loď vyplula z Číny po vývozním proclení a před připlutím do zahraničního přístavu. | „In transit“ |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Přistálo ve vaší zemi. | „In transit“ |
| `NOA received` | Agent ve vaší zemi obdržel oznámení letecké společnosti o příletu; následuje celnice. | „In transit“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Celnice vaší země balík proclívá. | „At customs“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Celnice vaší země balík propustila. | „In transit“ |
| `Scheduled For Delivery` | Řádek Shouwu po dovozním proclení, dny před depem a rozvozem kurýra: doručení je naplánováno, nikoli v běhu. | „In transit“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Předáno kurýrovi, který doručuje ve vaší zemi, nikoli doručeno vám („deliverey“ je pravopis Shouwu). | „In transit“ |
| `Your consignment has been picked up` | Kurýr zásilku vyzvedl ze zahraničního depa Shouwu po celnici: nejde o vyzvednutí u prodejce (to je `Picked up by Shipping Partner` na začátku) ani o vaše vyzvednutí. | „In transit“ |
| `Picked up` | V USA FedEx vyzvedl balík z depa Shouwu po dovozním proclení (řádek uvádí město a PSČ). Nejde o vyzvednutí u prodejce (`Picked up by Shipping Partner`) ani o vyzvednutí vámi. | „In transit“ |
| `Arrived at FedEx location`, `Departed FedEx location` | Vlastní skeny FedEx v jeho zařízeních v USA po vyzvednutí balíku z depa Shouwu. | „In transit“ |
| `The shipment has been processed in the destination parcel center` | DHL ho vytřídilo v balíkovém centru pro vaši adresu před rozvozovou trasou. | „In transit“ |
| `Mis routed` | Kurýr doručující v Německu poslal balík do špatného zařízení a přeposílá ho dál: jde o zpoždění, nikoli zastavení. Rozvoz může přijít ještě týž den. | „In transit“ |
| `Out for delivery` | Na rozvozové trase místního kurýra. | „Out for delivery“ |
| `Abnormal delivery` | Rozvoz balík nedoručil. Důvod kurýra následuje jako samostatný sken v lomených závorkách, například `<Incorrect address.>`. | „Delivery attempted“ |
| `The recipient is unknown` | Rozvoz DHL v Německu na adrese takového příjemce nenašel; balík se vrací. | „Delivery attempted“ |
| `Shipment will be returned to origin-Bad address` | DHL posílá balík zpět, protože nemohlo najít adresu: je na cestě zpět, ještě ne u odesílatele. Zeptejte se prodejce. | „Needs attention“ |
| `Delivered by post man`, `This parcel has been delivered` | Místní pošta nebo kurýr balík doručil. | „Delivered“, jakmile stav Shouwu hlásí `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL balík doručilo přímo z balíkového centra na firemní adresu. Pokud DHL balík poslalo zpět, stejný řádek znamená, že vratka dorazila k odesílateli. | „Delivered“, nebo „Returned to sender“ po vrácení |

Když v Itálii doručuje iMile, historie Shouwu přebírá řádky iMile se střediskem v závorkách 【】 (u vás může být uvedeno jiné středisko než Milan center nebo ROM 10):

| Shouwu říká | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `【Milan center】Received.` | Středisko iMile přijalo balík. | „In transit“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Odesláno na rozvozovou stanici iMile a poté tam přijato. | „In transit“ |
| `【ROM 10】Shipment out for delivery.` | Na rozvozové trase iMile. | „Out for delivery“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Řidič vás nezastihl doma a balík je zpět na rozvozové stanici. | „Delivery attempted“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Po dvou neúspěšných rozvozech ho stanice posílá zpět do střediska iMile. | „In transit“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | Po neúspěšných pokusech posílá iMile balík zpět, zde kvůli adrese (za dvojtečkou může být jiný důvod): je na cestě zpět, ještě ne u odesílatele. Zeptejte se prodejce. | „Needs attention“ |
| `【Milan Transit Center】Order Closed.` | iMile uzavírá zakázku doručení bez doručení; zeptejte se prodejce. | „Needs attention“ |

**Když doručuje DPD.** Na lince doručované přes [DPD](carrier:dpd-de) pokračuje historie Shouwu formulacemi DPD, z nichž každá končí tečkou: `In transit.`, poté `At parcel delivery centre.`, tedy doručovací depo DPD před rozvozem a znovu po zmeškaném pokusu („In transit“), a `Out for delivery.` („Out for delivery“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` je rozvoz, který selhal kvůli chybné adrese: balík se vrací do depa DPD, nikoli k odesílateli („Delivery attempted“).

**Řádky v čínštině.** Některé balíky dostávají také řádky psané Shouwu v čínštině, které Peek zobrazuje tak, jak byly zapsány. `货物电子信息已经收到` (elektronické údaje o zboží přijaty) přichází s údaji objednávky: „Label created“. Dále vše jako „In transit“: `申报过港中` za kódem dávky (dávka je celně ohlášena na cestu do Hongkongu), `已到港，安排航班中` (v místě odletu, čeká na let), `预计23号的航班` (rezervovaný let, zde na 23.; s `二程` vpředu pro druhý úsek), `航班已飞` a `二程航班已飞` (let, nebo let druhého úseku, odletěl) a `已落地` (přistálo). `已落地，清关提货中` (přistálo, probíhá proclení a převzetí od aerolinky) je „At customs“; `清关完成` (procleno) a `已交仓扫描` (naskenováno na depu doručujícího kurýra) jsou opět „In transit“.

**Časy posunuté o hodiny.** Systém Shouwu ukládá místní čas každého skenu, jako by šlo o pekingský čas — včetně skenů v zahraničí — a jeho sledování to převádí do vašeho časového pásma. Sken v Evropě nebo USA tak působí o hodiny dříve a let vypadá o hodiny kratší. Řiďte se pořadím řádků. Peek odvodí časové pásmo každého skenu z místa nebo úseku cesty a zobrazí časy v pásmu vašeho zařízení; na peektracker.com i v aplikacích pro iPhone a Android končí historie řádkem „Times are in your time zone:“ a jeho názvem.

## Kdo doručuje balíky Shouwu

Shouwu uvádí, že spolupracuje přímo s USPS, Royal Mail, La Poste, DHL, DPD a Hermes. Jeho čínské stránky jednotlivých linek jmenují kurýry podle zemí:

- **Spojené království.** Britské linky pokrývají celé Spojené království. Kurýry poslední míle jsou Royal Mail, Yodel a Evri (tam napsáno ERVI); linka pro zboží s bateriemi jde hlavně přes Royal Mail.
- **Spojené státy.** Americké linky pokrývají celou zemi a doručuje hlavně USPS; v historiích, které Peek četl, tam doručuje i [FedEx](carrier:fedex).
- **Evropská unie.** Shouwu má také linky do Německa, doručované podle linky hlavně přes [DHL](carrier:dhl), [Hermes](carrier:hermes-de) nebo [DPD](carrier:dpd-de), do Francie (hlavně [Colissimo](carrier:la-poste)), Nizozemska (hlavně DHL), Švédska (hlavně [Early Bird](carrier:early-bird)) a Itálie (ekonomická linka 10 až 12 pracovních dnů, doručovaná UniUni a [Poste Italiane](carrier:poste-italiane); v historiích, které Peek četl, tam doručuje i [iMile](carrier:imile) s výše uvedenými řádky). I zde může prodejce předat číslo kurýra.
- **Irsko, Kanada a Austrálie.** Shouwu pro ně neuvádí žádnou linku ani kurýra. Zeptejte se prodejce, kdo doručuje.

Sledování Shouwu neposkytuje jméno ani číslo kurýra nad rámec toho, co může zaznít v textu skenu.

**Zmeškané doručení.** Pokusy, oznámení a výdejní místa se řídí pravidly kurýra. U stavu `Undelivered` vás sledování Shouwu vyzývá okamžitě kontaktovat dopravce pro nové doručení nebo balík vyzvednout před uplynutím jeho lhůty, jinak „might be returned to the sender“. Čínské podmínky britských a amerických linek Shouwu uvádějí, že nedoručitelný balík se nevrací do Číny a ve výchozím nastavení se zlikviduje. V každém případě reagujte na oznámení rychle. Viz [zmeškané doručení](guide:missed-delivery) a [nevyzvednuté balíky](guide:uncollected-parcel).

## Balík Shouwu nepřichází nebo sledování stojí

**`Not Found`.** Shouwu uvádí čtyři důvody: balík ještě nepřevzalo, ještě ho nenaskenovalo, číslo je chybné nebo byl balík podán tak dávno, že jeho sledování zmizelo. Podle Shouwu zpracování obvykle trvá několik dní. Peek zobrazuje „Waiting for Shouwu International“ a dál kontroluje. Pokud Shouwu číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek ukáže „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Zkontrolujte číslo znak po znaku; pokud ani po několika dnech nic nepřijde, zeptejte se prodejce.

**Zaseknuto na `Preparing`, `Shipment information received` nebo `Carrier received the shipment`.** Shouwu balík ještě nemá nebo ho ještě neodeslalo ze skladu. Zeptejte se prodejce, kdy byl předán.

**Zaseknuto na celnici.** Po `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` nebo `已落地，清关提货中` čeká na celnici ve vaší zemi. Na linkách do EU podléhá zboží nakoupené online mimo EU clu €3 za druh výrobku u balíků v hodnotě do €150 (od 1. července 2026) a unijnímu manipulačnímu poplatku €2 za druh výrobku v jakékoli hodnotě (od 1. listopadu 2026); stránky linek Shouwu neuvádějí, kdo je platí. Pokud po vás žádají dovozní poplatky, viz [balíky zadržené na celnici](guide:customs).

**Nic po `Delivery to local courier`.** Balík má kurýr, ale sledování Shouwu neuvádí číslo kurýra. Požádejte prodejce o číslo kurýra a vložte ho do Peeku. Více v [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování balíku z Číny](guide:tracking-from-china).

**Doručeno, ale nic nepřišlo.** Podmínky linek Shouwu říkají, že když web kurýra hlásí doručení, které nikdy nedorazilo, Shouwu pomůže s prověřením, ale nic nehradí. Nejprve se tedy ptejte kurýra, pak prodejce. V USA přijímá USPS žádost Missing Mail od odesílatele i příjemce po uplynutí 7 dnů od podání. Viz [doručeno, ale nedorazilo](guide:delivered-not-received).

**Ztracený nebo poškozený balík.** Zákazníkem Shouwu je prodejce a podle podmínek linek Shouwu musí reklamovat do 30 dnů od odeslání balíku společností Shouwu. Za balík bez skenu doručení po převzetí skladem Shouwu hradí Shouwu deklarovanou hodnotu plus poštovné, nejvýše 200 jüanů za zásilku, a nic za poškození při přepravě. Žádejte proto obchod nebo tržiště o vrácení peněz nebo nový balík a neotálejte. Viz [ztracené balíky](guide:lost-parcel).

## Kontaktní číslo a zákaznický servis Shouwu

Podle stavu z 30. října 2026 je web Shouwu, www.sedel.com, v čínštině a určen pro prodejce objednávající zásilky. Uvádí mobilní čísla centrály v Šanghaji a pěti poboček, odkaz na chat QQ a kódy WeChat. Není tam žádná e-mailová adresa, kontaktní formulář, kontakt v angličtině ani nic pro příjemce. Sledování neuvádí žádný kontakt.

Ohledně objednávky se obraťte na prodejce: ten balík u Shouwu objednal a podává reklamace. Ohledně samotného doručení kontaktujte kurýra ve vaší zemi.

## Sledování balíku Shouwu v Peeku

[Peek](/) rozpozná číslo Shouwu podle tvaru: SWECN, dvanáct číslic a YQ, který nepoužívá žádný jiný dopravce v jeho katalogu, a dotazuje se jím sledování Shouwu. Není potřeba žádný účet, PSČ ani telefonní číslo.

Peek přebírá fázi balíku ze stavu Shouwu jako v tabulkách výše a zobrazuje cílovou zemi i každý sken s jeho místem, které stránka Shouwu vynechává. Místo obsahující číslici, jako je PSČ, se vynechává. Shouwu nedává žádný odhad doručení, takže Peek nezobrazuje očekávané datum doručení.

Protože kurýr není uveden, Peek neukazuje řádek „Delivery with“ a nepředává balík kurýrovi, a to ani když historie přebírá řádky iMile. Pokud máte číslo kurýra, přidejte si ho do Peeku jako samostatný balík.

Když máte balík otevřený nebo v den doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a od 6:00 místního času v den, kdy jde balík na rozvoz, až každé 2 minuty, dokud odpovídá vlastní sledování Shouwu; jinak každou hodinu. Přes sledovací služby kontroluje každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den doručení za stejné podmínky. Po dvou dnech bez novinek (po 12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) Peek kontroluje každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen důležité kroky (doručení, výdej, celnice, neúspěšné pokusy a vratky) nebo „Delivery only“. Nemůže za vás kontaktovat Shouwu ani prodejce.

## Otázky ke sledování Shouwu

### Co je Shouwu International (守务国际)?

Logistická společnost v Šanghaji, 上海守务国际物流有限公司, která posílá balíky pro přeshraniční online prodejce. Uvádí, že začala v roce 2018 jako letecký speditér a v roce 2019 přešla na e-commerce linky do Evropy a USA.

### Kde mohu sledovat balík Shouwu?

V poli výše nebo na anglickém sledování Shouwu na admin.shshouwu.com. Použijte celé číslo SWECN…YQ.

### Kdo doručuje balíky Shouwu ve Spojeném království a USA?

Místní pošta nebo kurýr: stránky linek Shouwu jmenují Royal Mail, Yodel a Evri ve Spojeném království a hlavně USPS v USA. Pro Irsko, Kanadu a Austrálii nejmenují nikoho, proto se zeptejte prodejce.

### Jak dlouho trvá doručení se Shouwu?

Záleží na lince, kterou prodejce zvolil. Orientační lhůty Shouwu jsou 5 až 8 pracovních dnů na britské standardní lince, 10 až 12 na britské ekonomické, 6 až 8 na americké standardní a 8 až 12 na americké ekonomické. V EU jsou to 4 až 7 pracovních dnů do Německa a Francie, 4 až 8 do Nizozemska a Švédska a 10 až 12 do Itálie.

### Koho mám kontaktovat ohledně chybějícího balíku Shouwu?

Prodejce, u kterého jste objednali: ten balík u Shouwu objednal a může reklamovat do 30 dnů od odeslání. Shouwu nezveřejňuje žádný kontakt pro příjemce.

:::sources
- [Shouwu International: 守务国际包裹追踪 (sledování balíků)](https://admin.shshouwu.com/track.html) – anglické sledování, 40 čísel, stavy a jejich vysvětlení, skeny bez míst, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (úvodní stránka)](http://www.sedel.com/) – seznam kontaktů, chat QQ, název společnosti
- [Shouwu International: 关于我们 (o nás)](http://www.sedel.com/about-us.html) – 2018 a 2019, přímí partneři
- [Shouwu International: 主营线路 (hlavní linky)](http://www.sedel.com/main-route.html) – linky podle zemí
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, výběr čísla, 5 až 8 pracovních dnů, bez vrácení do Číny, reklamace
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 až 12 pracovních dnů
- [Shouwu International: 英国带电 (UK, baterie)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – hlavně Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – hlavně USPS, 6 až 8 pracovních dnů, bez vrácení do Číny, reklamace
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 až 12 pracovních dnů
- [Shouwu International: 德国标快 (Německo standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – hlavně DHL, výběr čísla, 4 až 7 pracovních dnů, reklamace
- [Shouwu International: 德国经济 (Německo economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – hlavně Hermes, 4 až 7 pracovních dnů
- [Shouwu International: 德国带电 (Německo, baterie)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – hlavně DPD, 4 až 7 pracovních dnů
- [Shouwu International: 法国标快 (Francie standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – hlavně Colissimo, 4 až 7 pracovních dnů
- [Shouwu International: 荷兰标快 (Nizozemsko standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – hlavně DHL, 4 až 8 pracovních dnů
- [Shouwu International: 瑞典经济 (Švédsko economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – hlavně EarlyBird, 4 až 8 pracovních dnů
- [Shouwu International: 意大利经济 (Itálie economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni a Poste Italiane, výběr čísla, 10 až 12 pracovních dnů
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 od 1. července 2026, manipulační poplatek €2 od 1. listopadu 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – odesílatelé nebo příjemci, od 7 dnů
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla, sledování a odkaz, stavy, formulace skenů a fáze (řádky vývozního a dovozního proclení, letištní nakládky a předání přečtené od 9. listopadu, vyzvednutí partnerem u prodejce, vyzvednutí FedEx z amerického depa a odplutí lodi z Číny od 14. listopadu, vlastní skeny FedEx a doručení DHL firmě od 15. listopadu), řádky iMile přebírané v Itálii (včetně vrácení odesílateli), řádky DPD, časová pásma, místa, co Peek ukazuje
:::
