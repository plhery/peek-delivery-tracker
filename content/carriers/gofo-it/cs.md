---
title: Sledování GOFO Italy: čísla GFIT, stavy a reklamace
description: Sledujte balík GOFO Italy (CIRRO Parcel Italy): čísla GFIT a CIIT, překlady italských stavů, zmeškaná doručení, 30denní pravidlo EU a stížnosti u AGCOM.
slug: gofo-italy-sledovani-zasilek
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (uváděno také jako CIRRO Parcel Italy, provozováno společností GOFO Italia s.r.l.) je vnitrostátní doručovací síť GOFO po celé Itálii. Sledujte balík `GFIT` nebo `CIIT` v italském sledování GOFO Express na gofo.com, nebo vložte sledovací číslo do pole výše. Pokud číslo ještě nemáte, podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

## Sledovací číslo GOFO: jak vypadá

Toto jsou tvary, které Peek zařazuje pod GOFO Italy, velkými i malými písmeny:

| Tvar | Smyšlený příklad |
| --- | --- |
| GFIT a 13 číslic | `GFIT4829105736284` |
| GFIT a 14 číslic | `GFIT48291057362848` |
| CIIT a 13 číslic | `CIIT4829105736284` |
| CIIT a 14 číslic | `CIIT48291057362841` |

Další sítě GOFO používají stejný vzor s vlastním kódem země po `GF` nebo `CI`. Čísla `GFFR` a `CIFR` patří [GOFO France](carrier:gofo-fr), `GFNL` patří GOFO Netherlands a `GFES` patří GOFO Spain. `GFUS` se 14 číslicemi, `GF` jen se 13 nebo `CR` s 12 patří [GOFO Express](carrier:gofo) ve Spojených státech, což je samostatná síť, a `GFCA` se 14 číslicemi patří [GOFO Canada](carrier:gofo-ca). Číslo začínající na `GFIT`, které má 12 nebo 15 číslic, Peek pod GOFO Italy nezařazuje: zkontrolujte ho, zda neobsahuje překlep. Více o rozlišování tvarů: [formáty sledovacích čísel](guide:tracking-number-formats).

## Stavy sledování GOFO: co znamenají italské výrazy

Peek čte italské sledování GOFO, takže skeny se zobrazují v italských slovech GOFO bez ohledu na váš jazyk. Obvyklé stavy v pořadí, v jakém se u balíku objevují:

| Slova GOFO | Co to znamená pro vás |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Odesílatel balík připravuje a brzy ho předá GOFO. |
| `Registrato presso il centro di trasferimento` | Naskenováno v překládacím centru GOFO. |
| `Il pacco ha lasciato il centro di smistamento` | Balík opustil třídicí centrum GOFO. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Dorazil do regionálního střediska GOFO pro vaši oblast. |
| `Preparazione alla consegna` | Připravuje se na depu před odjezdem kurýra. |
| `Il corriere è fuori per la consegna` | Na rozvozu s kurýrem. |
| `Consegna fallita, tipo:Destinatario assente` | Nedoručeno: nikdo nebyl doma. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nedoručeno: adresa je chybná. |
| `Il pacco è stato restituito al centro di smistamento` | Zpět v třídicím centru GOFO po doručení, které nevyšlo. |
| `Consegnato` | Doručeno. |

Dva řádky lidi často matou. Dokud po prvním řádku nenásleduje další sken, GOFO balík nemá a Peek ho zobrazuje jako „Label created“. A `Il pacco è stato restituito al centro di smistamento` neznamená, že se balík vrací do obchodu: je zpět v třídicím centru GOFO a Peek ho zobrazuje jako „Needs attention“. Doručení se v každém jazyce zobrazuje samotné jako `Consegnato`: vlastní doručovací řádek GOFO může obsahovat více informací včetně údajů o příjemci, které Peek vynechává.

Sledování GOFO také řadí balíky do širších kategorií. `Avviso` je problém označený GOFO, který Peek zobrazuje jako „Needs attention“; samo o sobě to neznamená, že proběhl pokus o doručení. `Restituito` označuje balík vracející se odesílateli, zobrazený jako „Returned to sender“.

Pokud váš balík předal GOFO Italy dopravce [YunExpress](carrier:yunexpress), vlastní sledování YunExpress může přeposílat skeny GOFO v angličtině: `Preparing for delivery` na depu před odjezdem kurýra a `Package departed from sorting center` vedle italského `Il pacco ha lasciato il centro di smistamento`.

## Balík GOFO opožděný, zmeškaný, ztracený nebo poškozený

**Nehýbe se.** Peek se nadále ptá GOFO. Pokud uplynou čtyři dny bez nového skenu předtím, než je balík na rozvozu, stránka balíku v Peek na to upozorní a odkáže na stránku nápovědy GOFO Italy („Get help from GOFO Italy“). Pokud se zobrazuje jen řádek o přípravě odesílatelem, stránka místo toho od dalšího dne uvádí „The sender hasn’t handed it to GOFO Italy yet.“. Viz také [proč se sledování přestává aktualizovat](guide:tracking-not-updating).

**Zmeškané doručení.** Po `Consegna fallita, tipo:Destinatario assente` nebo `Consegna fallita, tipo:L'indirizzo è errato` zobrazí Peek „Delivery attempted“, stejně jako po neúspěšném pokusu s jakýmkoli jiným důvodem za `tipo:`. Co bude následovat, záleží na GOFO: podívejte se na [zmeškaná doručení](guide:missed-delivery), co zkontrolovat.

**Opožděný.** Podle spotřebitelských pravidel EU musí obchod dodat zboží do 30 dnů, pokud jste se nedohodli na jiné lhůtě. Pokud tak neučiní, dejte mu dodatečnou přiměřenou lhůtu; pokud uplyne i ta, můžete objednávku zrušit a dostat peníze zpět.

**Označeno `Consegnato`, ale balík nikde není.** Za doručení objednávky odpovídá obchod: je na obchodě, aby kontaktoval dopravce a prokázal, že balík byl doručen, a pokud to nedokáže, poslal zboží znovu nebo vám vrátil peníze. Co zkontrolovat kolem domu jako první, viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Poškozený.** Obchod odpovídá za jakékoli poškození od odeslání až do okamžiku, kdy balík převezmete, proto ho pokud možno zkontrolujte před kurýrem. Pokud je krabice viditelně poškozená, italský poštovní regulátor AGCOM uvádí, že ji můžete odmítnout nebo převzít s výhradou. Více v [poškozené balíky](guide:damaged-parcel).

## Jak podat stížnost na doručení GOFO Italy

Začněte u obchodu, který balík poslal, protože odpovídá za doručení. Pro stížnost přímo proti dopravci stanovuje AGCOM, italský telekomunikační regulátor, jediný postup pro poštovní provozovatele, přičemž balíky do 31,5 kg se počítají jako poštovní:

1. Pošlete provozovateli písemnou stížnost na formuláři z jeho webu nebo na formuláři, který si vyžádáte e-mailem. Musí odpovědět do 45 dnů.
2. Pokud vás odpověď neuspokojí nebo žádná nepřijde do 45 dnů, požádejte provozovatele o smírčí řízení (conciliation). To končí do 60 dnů.
3. Pokud selže i to, máte 90 dnů na to, abyste požádali AGCOM o vyřešení sporu pomocí Formulario CP. AGCOM rozhodne do 150 dnů a jeho rozhodnutí je závazné pro obě strany.

AGCOM může nařídit vrácení peněz nebo náhrady stanovené pravidly, nikoli náhradu škody; o tu, stejně jako kdykoli v průběhu, se můžete místo toho obrátit na soud. Pokud provozovatel na vaši stížnost nebo žádost o smír neodpoví, nahlaste to na Portale delle segnalazioni úřadu AGCOM. Kontaktní centrum AGCOM odpovídá od pondělí do pátku od 10:00 do 14:00 na čísle 800.185060 z pevné linky nebo 081.750750 z mobilu či ze zahraničí.

## Zákaznický servis GOFO Italy

Stránka nápovědy GOFO Italy je na jejím italském webu gofo.com a Peek na ni odkazuje jako „Get help from GOFO Italy“, když uplynou čtyři dny bez nového skenu poté, co GOFO balík obdržela, a předtím, než je na rozvozu. Společnost za ní stojící, GOFO Italia s.r.l., má sídlo na adrese Via Juan Manuel Fangio 11, 20045 Lainate (MI). Mějte po ruce číslo `GFIT` nebo `CIIT` a číslo objednávky.

## Sledování balíku GOFO Italy v Peek

[Peek](/) rozpozná čísla `GFIT` a `CIIT` sám. Můžete také vložit odkaz z italské sledovací stránky GOFO (na gofo.com nebo gofoexpress.it s `id=` a číslem).

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, čte Peek italské sledování GOFO až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy GOFO naskenuje balík do rozvozu, dokud odpovídá vlastní sledování GOFO (pouze přes sledovací služby každou hodinu, po dni bez novinek každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez zpráv (12 hodin, dokud balík stále zobrazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík na rozvozu. Zobrazuje stav, historii s místem, které GOFO uvádí u každého skenu, čas doručení a tato místa na mapě, a může vás upozorňovat na každý sken, jen na důležité kroky nebo jen v den doručení. Tam, kde GOFO uvede jen kód depa nebo zemi, sken žádné místo neukazuje. Dokud GOFO neuvede první sken, zobrazuje Peek „Waiting for GOFO Italy“ a dál se ptá, místo aby číslo hned označil za neznámé. Pokud GOFO číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. Pokud GOFO zásilku uvádí, ale ještě ji nenaskenovala, číslo zná: Peek kontroluje dál a zobrazuje „Waiting for GOFO Italy“ bez výzvy ke kontrole čísla. Peek zobrazuje očekávané datum doručení GOFO, dokud balík není na rozvozu, doručen, vrácen nebo na výdejním místě; neukazuje hmotnost a vynechává fotografie z doručení i oznámení GOFO. Nemůže za vás kontaktovat GOFO ani obchod.

## Otázky ke sledování GOFO

### Jak sledovat balík GOFO Italy pomocí čísla GFIT nebo CIIT?

Vložte své číslo `GFIT` nebo `CIIT` (13 nebo 14 číslic) do pole výše nebo ho zadejte na gofo.com. Peek zobrazuje fázi doručení a zároveň zachovává italské skenovací řádky GOFO — například `Il corriere è fuori per la consegna` znamená na rozvozu s kurýrem.

### Je GOFO Express Italy totéž co CIRRO Parcel Italy?

Ano, pro sledování v Itálii: seznam dopravců Peek indexuje GOFO Italy pod alternativním názvem CIRRO Parcel Italy. Štítek zmiňující jen „Cirro“ může patřit také francouzské nebo nizozemské síti GOFO.

### Co znamená „Il pacco è stato restituito al centro di smistamento“?

Znamená to, že se balík vrátil do třídicího centra GOFO po neúspěšném pokusu o doručení (například `Destinatario assente`), nikoli že se už vrací do obchodu. Peek ho označuje jako „Needs attention“, zatímco `Restituito` znamená návrat odesílateli.

### Je GOFO Italy seriózní dopravce?

Italská společnost GOFO je GOFO Italia s.r.l., registrovaná v Lainate (Milán). V rozhodnutí Determina n. 12/26/DSP (2. září 2026) poštovní regulátor AGCOM zaznamenal tři údajná porušení oznámená 17. června 2026; GOFO uznala a zaplatila snížené pokuty za pochybení ohledně charty služeb a postupu řešení sporů, zatímco obvinění ohledně oprávnění napadla.

### Co mohu dělat, když můj balík GOFO Italy mešká, je poškozený nebo se ztratil?

Začněte u obchodu: podle pravidel EU musí doručit do 30 dnů, není-li dohodnuto jinak, a prokázat doručení, pokud balík označený `Consegnato` nikdy nedorazil. Proti samotnému dopravci (u balíků do 31,5 kg) pošlete písemnou stížnost (45denní lhůta na odpověď), poté smírčí řízení (60 dnů) a Formulario CP úřadu AGCOM (90 dnů), nebo zavolejte na AGCOM na číslo 800.185060 / 081.750750. Více v [ztracené balíky](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sídlo v Lainate, řízení AGCOM z roku 2026 a pokuta zaplacená ve snížené výši (2. září 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – stížnost do 45 dnů, smír do 60, Formulario CP do 90, balíky do 31,5 kg, poškozené balíky, kontaktní centrum
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – doručení do 30 dnů, dodatečná lhůta, poškození do převzetí
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – obchod prokazuje doručení, kontrola balíku při převzetí
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, odkazy, italské texty a kategorie skenů, anglické přenosy YunExpress, CIRRO Parcel Italy, co Peek zobrazuje a vynechává
:::
