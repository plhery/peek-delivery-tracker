---
title: Sledování BRT: čísla, stavy a nezastižené doručení
description: Sledujte balík BRT v Itálii či z Itálie: kde najít BRTcode nebo číslo zásilky, anglické stavy BRT, nezastižené doručení, boxy a kontakty.
slug: brt-sledovani-zasilek
published: 2026-10-10
updated: 2026-11-20
---

BRT je italský expresní kurýr patřící do skupiny Geopost stejně jako DPD. Balík sledujte pomocí odkazu v SMS či e-mailu od BRT, přes „Where is my shipment?“ na [brt.it](https://www.brt.it/en/) nebo vložením čísla do pole výše. Toto číslo — BRTcode — posílá BRT v okamžiku převzetí balíku, pokud mu odesílatel předal vaše kontaktní údaje.

## Sledovací číslo BRT a kde jej najít

BRTcode najdete v SMS a e-mailech od BRT, na nákladním listu i na papírovém oznámení zanechaném po neúspěšném pokusu. Žádná zpráva nedorazila? Podívejte se, [kde jinde najít sledovací číslo](guide:find-tracking-number).

Vlastní stránky BRT se v délce čísla rozcházejí, řiďte se proto tvarem:

| Tvar (vymyšlený) | Co to je |
| --- | --- |
| `012345678912` | 12 číslic: číslo zásilky na nákladním listu. |
| `01234567891234` | 14 číslic: BRTcode nebo číslo zásilky. |
| `012345678912345` | 15 číslic: ID balíku, které odesílatel umisťuje na balík. |
| 19 číslic | BRTcode podle sledovacího formuláře BRT. |

3místný bezpečnostní kód BRT, který slouží ke změně doručení, není sledovací číslo.

Nic nenalezeno na brt.it? Číslo může obsahovat překlep nebo balík ještě není v síti BRT. [Pokročilé vyhledávání](https://vas.brt.it/vas/sped_numspe_par.htm) BRT pokrývá 12 měsíců, případně 2 měsíce u ID balíků.

Čtrnáct číslic odpovídá také DPD v Německu, Švýcarsku a Spojeném království a dvanáct Mondial Relay, [Colis Privé](carrier:colis-prive) i dalším, takže si ověřte, jakého dopravce uvádí e-mail obchodu nebo SMS. Více ve [formátech sledovacích čísel](guide:tracking-number-formats).

## Co znamenají stavy sledování BRT

Sledování BRT na vas.brt.it se otevírá v italštině s přepínačem do angličtiny; toto jsou jeho anglická znění. Záhlaví zůstávají italská: Data (datum), Ora (čas), Filiale (pobočka pro dotazy), Evento (událost). myBRT, kam vede pole na brt.it, je může formulovat jinak.

| Stav BRT | Co to znamená pro vás |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT má údaje od odesílatele, balík ještě ne: [stav „štítek vytvořen“](guide:tracking-statuses). |
| `COLLECTED` | BRT jej vyzvedlo u odesílatele. |
| `DEPARTED` | Opustil pobočku nebo uzel BRT. |
| `ARRIVED AT DEPOT` | Nachází se na pobočce uvedené ve sloupci Filiale. |
| `FOR DELIVERY` | Je na cestě s kurýrem. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nedoručeno: nikdo nebyl doma, takže kurýr zanechal oznámení. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nedoručeno: příjemce nebo adresa nebyli nalezeni. |
| `TURMOIL` | Zásilku zatím zdržuje veřejná demonstrace. |
| `PATRONAL HOLIDAY` | Svátek patrona místa určení ji na den pozdrží ještě před příjezdem do doručovacího depa. Doručení se nezkouší. |
| `DELIVERED` | Doručeno. |
| `ARRIVED AT BRT-fermopoint` | Čeká na vás v provozovně BRT-fermopoint. |
| `COLLECTED AT BRT-fermopoint` | Vyzvednuto ve fermopointu. |
| `ARRIVED AT BRT LOCKER` | Čeká v boxu BRT. |
| `COLLECTED AT BRT LOCKER` | Vyjmuto z boxu. |
| `To collect at the parcel shop` | V zahraničí: doručující dopravce jej zanechal na jednom ze svých výdejních míst. |
| `RETURNED TO SENDER` | Vrací se odesílateli. |

Samotné `COLLECTED` znamená vyzvednutí balíku BRT u odesílatele, nikoli vaše vyzvednutí. Ve stavu `UNKNOWN/INCOMPLETE CONSIGNEE` jste příjemcem vy; BRT uvádí neznámého příjemce nebo neúplnou adresu mezi důvody uložení na sklad (níže). Stav `DELIVERED` po `RETURNED TO SENDER` znamená, že je balík zpět u odesílatele.

## Balík BRT nebyl doručen: nezastižené pokusy, fermopointy a boxy

Pokud nejste doma, zanechá BRT zprávu e-mailem, SMS nebo na papíře a nový pokus probíhá obvykle následující pracovní den. Karta služeb BRT přidává druhý pokus a při jeho selhání telefonát z pobočky.

Pomocí odkazu ve zprávě od BRT, nebo v aplikaci myBRT či na mybrt.it se svým BRTcode a PSČ nebo PINem si možná budete moci vybrat jiný den či časové okno, zvolit BRT-fermopoint nebo pobočku, uvolnit uložený balík nebo změnit adresu, pokud to odesílatel povoluje.

**Uloženo na sklad („in giacenza“).** Mezi důvody patří nepřítomný či neznámý příjemce, chybná či neúplná adresa a odmítnuté zboží; detail sledování ukazuje který. Uvolněte balík ze zprávy od BRT nebo ze sledování. BRT požádá odesílatele o pokyny; bez písemných pokynů uvádí karta služeb, že se balík vrací 10 dnů poté, co byl odesílatel vyrozuměn, nestanoví-li smlouva obchodu jiný počet dnů. Jakmile odesílatel předá pokyny, ukáže detail sledování, zda jsou účtovány náklady na skladování odesílateli nebo vám; BRT nezveřejňuje žádnou částku.

**Na pobočce** si jej vyzvedněte osobně nebo pošlete někoho s jeho dokladem totožnosti, kopií vašeho a formulářem plné moci BRT.

Provozovny **BRT-fermopoint** (trafiky, novinové stánky, papírnictví a další, některé otevřené o víkendech) vám dají vědět, když balík dorazí, a uchovají jej 10 dnů.

**Boxy BRT** (v obchodech, nákupních centrech a na čerpacích stanicích; venkovní jsou otevřené 24 hodin) přijímají jednotlivé balíky do 20 kg: naskenujte QR kód ze zprávy BRT nebo zadejte 8místný PIN. Při vadné obrazovce nebo prázdné přihrádce použijte formulář na konci e-mailu BRT k vyzvednutí.

## Balík BRT se zpozdil, ztratil nebo je poškozený

BRT označuje své dodací lhůty za orientační. Pokud se sledování přestane hýbat, obraťte se na obchod, který má smlouvu s BRT, nebo na pobočku uvedenou ve sledování, případně zvolte „The delivery is delayed“ na stránce [Podpora](https://services.brt.it/en/support) BRT; viz [sledování, které se neaktualizuje](guide:tracking-not-updating).

Při ztrátě nebo poškození: pokud jste platili přepravné, použijte formulář škod BRT s fotografiemi; jinak uvědomte odesílatele. U dveří zapište viditelné poškození do nákladního listu konkrétně (BRT uvádí, že obecné poznámky nic neznamenají) a skryté poškození nahlaste písemně do 8 kalendářních dnů od převzetí u balíků v rámci Itálie.

Reklamaci mohou podat i příjemci: připojte reklamační formulář BRT (PDF na stránce [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/)) k formuláři na services.brt.it/it/form-agcom. BRT odpoví do 45 dnů. Bez uspokojivé odpovědi následuje smírčí řízení přes conciliazioni@brt.it s organizací Casa del Consumatore, do níž se musíte přihlásit (50 € ročně, 25 € pro spory do 50 €), a poté regulátor AGCOM. U balíku [označeného jako doručený, ale neobdržený](guide:delivered-not-received) se nejprve zeptejte sousedů a rodiny a pak použijte odpovídající hlášení na stránce podpory BRT; cesta stížnosti následuje až potom.

## Kontaktní číslo a zákaznická podpora BRT

Kanály BRT pro příjemce podle stavu z 5. listopadu 2026:

- **Formuláře** přes stránku [Podpora](https://services.brt.it/en/support) BRT, která nahradila sekci Contact us: vyberte svůj případ (zpoždění, poškození, doručeno ale neobdrženo apod.) a dostanete se k formuláři hlášení. Neuvádí žádné telefonní číslo.
- **Bezplatná linka** 800 278 708, pondělí až pátek 8:30–18:30, podle italské karty služeb BRT. BRT neuvádí, zda funguje ze zahraničí.
- **E-mail** assistenzaclienti@brt.it, rovněž podle karty služeb, s vaším jménem, příjmením, PSČ vyzvednutí i doručení a BRTcode, jinak BRT neodpoví.
- **Chat** na brt.it, případně vaše **pobočka** přes [vyhledávač poboček](https://services.brt.it/en/customer-service/search-for-a-branch).

Číslo v Boloni na dokumentech BRT patří její kanceláři, nikoli zákaznické podpoře.

> Dne 16. dubna 2026 varovalo BRT před falešnými SMS a e-maily zneužívajícími jeho jméno, například o zmeškaných doručeních. Kontrolujte odesílatele a v případě pochybností neklikejte na odkazy ani neotvírejte přílohy.

## Sledování balíků BRT pomocí Peeka

[Peek](/) rozpoznává 12-, 14- a 15místná čísla BRT a její ID balíků začínající na `EOB`. U ID `EOB` a většiny 15místných čísel je BRT jediný dopravce, kterého se ptá, bez ohledu na vaši zemi; u 12 číslic se ptá BRT společně s dalšími dopravci používajícími tento tvar. U 14 číslic se ptá BRT rovnou, vedle sítí DPD, pokud je vaší zemí Itálie (v aplikacích pro iPhone a Android oblast nastavená v telefonu; v prohlížeči země, ze které balík přidáváte); jinde se obvykle nejprve ptá sítí DPD a dalších dopravců a BRT až tehdy, když číslo nezná žádný z nich. Odkazy z vas.brt.it s `brtCode=` fungují také; 19místné kódy BRTcode a odkazy mybrt.it nefungují.

Peek zobrazuje anglické stavy BRT s tím rozdílem, že vyzvednutí v boxu nebo fermopointu se objeví jako „Delivered“. Při nastavení Peeka na italštinu vidíte místo toho italská znění BRT a „Consegnata“ pro doručení; balík se skenem, který Peek zná pouze v angličtině, například z boxu, zůstane v angličtině. Místo každého skenu umisťuje na mapu, zobrazuje hmotnost a může vás upozornit na změnu stavu. Vynechává odesílatele, příjemce, referenci obchodníka, počet balíků a objem. Neukazuje žádné podrobnosti o výdejním místě. BRT neuvádí očekávaný den, avšak u 14místného čísla může Peek zobrazit odhad doručení ze sledování DPD, které čísla BRT také čte, nebo od Chronopostu, pokud balík do Itálie přivezl Chronopost. Odhad zmizí, jakmile jeho den uplyne, nebo dříve, pokud BRT balík doručí či vrátí, uloží na výdejním místě, provede neúspěšný pokus o doručení nebo nahlásí problém. Časy skenů BRT nenesou časové pásmo: Peek je čte v italském čase nebo v místním čase depa v zahraničí a vlastní historii BRT uvádí v pořadí BRT.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a až každé 2 minuty v den, kdy balík vyjede na doručení, od 6:00 místního času, případně když odhad DPD nebo Chronopostu udává časové okno, od půl hodiny před jeho otevřením, dokud odpovídá vlastní sledování BRT nebo DPD (každých 5 minut, když sledování DPD vyžaduje prohlížeč; pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez zpráv (12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu.

## Otázky ke sledování BRT

### Kde je moje zásilka BRT?

Řekne vám to nejnovější řádek sledování BRT: `ARRIVED AT DEPOT` uvádí pobočku, která ji má, `FOR DELIVERY` znamená, že je u kurýra. Zatím nic? Možná ještě nedorazila do BRT.

### Je BRT totéž co DPD?

Ne tak docela: obě jsou značky skupiny Geopost. U balíku opouštějícího Itálii v síti DPD odkazuje detail sledování BRT na sledování DPD.

### Jak dlouho trvá doručení přes BRT?

Obecně 24 až 48 hodin v Itálii, uvádí BRT, plus 12 až 24 hodin pro Kalábrii, Sicílii, Sardinii a místa vzdálená přes 800 km; 48 až 72 hodin do většiny evropských zemí.

### Kde je nejbližší výdejní místo BRT?

[Vyhledávání fermopoint](https://www.brt.it/en/brt-fermopoint/) BRT najde nejbližší provozovny BRT-fermopoint. Balíky nad 20 kg do nich nelze doručit.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, doručení, uložení, časy, škody
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – kde se BRTcode objevuje
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?“
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – délky, okna vyhledávání
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – uložení, poplatky, pobočky, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, vyhledávač fermopoint
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – prodejny, víkendy, 10 dnů
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR kód, PIN, limity
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – zmocněnci
- [BRT: Support](https://services.brt.it/en/support) – formuláře hlášení, zpoždění, doručeno ale neobdrženo
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – pokusy, uložení, škody, kontakty, 45 dnů
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – reklamace, smírčí řízení, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – příjemci mohou podat
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – členský poplatek
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – smluvní dny uložení
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – podvodné zprávy
- [DPD: Home](https://www.dpd.com/en/) – značky Geopost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek čte, časová okna DPD a Chronopostu
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – jak často Peek kontroluje: až každých 10 minut, dokud je balík otevřený nebo v den jeho doručení se zapnutými oznámeními, každé 2 nebo 5 na doručení, půl hodiny před časovým oknem, každou hodinu přes sledovací služby (až každých 15 minut na doručení), jinak každou hodinu
:::
