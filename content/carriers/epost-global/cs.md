---
title: ePost Global sledování zásilky: čísla EPG a kdo doručuje
description: Sledujte balík ePost Global (PPX Track / RRD): formát EPG 10–15 číslic, "Data Received" a předání partnerům "In transit to", clo v EU a kdo doručuje.
slug: epost-global-sledovani-zasilky
published: 2026-12-04
updated: 2026-12-25
---

Sledujte balík od ePost Global (známého také jako PPX Track, RR Donnelley nebo RRD International Logistics) vložením jeho čísla `EPG` (`EPG` následované 10 až 15 číslicemi) do pole výše nebo na epgtrack.com. V historiích, které obsahuje kód Peeku, balík naskenuje jedno z amerických zpracovatelských center a poté ho ePost Global předá místnímu poštovnímu nebo kurýrnímu partnerovi uvedenému na řádku `In transit to … tracking #: …` — pokud Peek tohoto partnera zná, sleduje předání automaticky.

## Sledovací číslo ePost Global: jak vypadá

Peek zná pro ePost Global jeden tvar: EPG a 10 až 15 číslic. S vymyšlenými číslicemi:

| Číslo (vymyšlené) | Co to je |
| --- | --- |
| `EPG482910573649182` | EPG a 15 číslic: číslo ePost Global. |
| `EPG4829105736` | EPG a 10 číslic: také ePost Global, nejkratší, které Peek přijímá. |
| `EPG482910573` | Jen devět číslic: neodpovídá tvaru ePost Global. Tři písmena a devět číslic sedí na [Purolator](carrier:purolator) a další dopravce, mezi nimi TNT Australia, takže se Peek zeptá Purolatoru a TNT Australia, který z nich číslo zná. Pokud pro něj vyberete ePost Global, Peek uvede, že "doesn’t issue numbers like this one". Zkontrolujte, zda nechybí číslice. |
| `EPG4829105736491827` | 16 číslic, o jednu víc: Peek nerozpozná žádného dopravce. Zkontrolujte, zda není číslice navíc. |
| `LZ482910576US` | Dvě písmena, devět číslic a US: americké poštovní číslo. Peek přiřadí [USPS](carrier:usps) většině čísel začínajících na C, E, L nebo R. Chcete-li vidět i vlastní řádky ePost Global, přidejte číslo EPG. |

Mezery, pomlčky a malá písmena při vkládání čísla do Peeku nevadí.

**Kde ho najít.** V e-mailu obchodu o odeslání nebo na stránce vaší objednávky. Pokud ho nemůžete najít, podívejte se, [jak najít sledovací číslo](guide:find-tracking-number) a na [formáty sledovacích čísel](guide:tracking-number-formats).

## Vysvětlení sledovacích stavů ePost Global

Sledování ePost Global uvádí každý řádek s časem, zněním a většinou i místem. Jeho vlastní řádky v pořadí, v jakém se u balíku objevují:

| ePost Global uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Data Received` | Obchod poslal ePost Global údaje o balíku. ePost Global balík zatím nemá. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Přidává se pokaždé minutu po údajích: součást štítku, nikoli známka toho, že se balík pohybuje. | "Label created" |
| `Parcel Received and Processing` | Balík má jedno ze zpracovatelských center ePost Global. Řádek uvádí město a stát centra. | "Received by carrier" |
| `Parcel Shipped` | Balík opustil zpracovatelské centrum. | "In transit" |
| `In transit to … tracking #: …` | Předáno partnerovi, který ho veze dál, minutu po odeslání. Řádek jmenuje službu partnera a uvádí jeho vlastní číslo pro balík. Může také znít `In transit via …` nebo `tracking#:`. | "In transit" |
| `In transit` | Stejné předání bez uvedení služby nebo čísla. | "In transit" |

**Řádky partnera.** Po předání předává sledování ePost Global vlastní řádky partnera. Ty, které zná kód Peeku:

| Po předání | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partner OSM Worldwide má údaje o balíku. | bez změny |
| `Arrived at OSM facility`, `Departed OSM facility` | V zařízení OSM Worldwide, poté na cestě ven. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Balík má vlastní doručovací partner OSM Worldwide. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partner [ECMS Express](carrier:ecms-express) má balík ve svém exportním skladu. | "In transit" |
| `Customer Information Manifested` | DAI Post, partner pro Nový Zéland, má údaje o balíku. | bez změny |
| `Checked in at origin hub` | V uzlu DAI Post ve Spojených státech. | "In transit" |
| `Airline Delay` | Let má zpoždění: jde o zpoždění, nikoli problém s balíkem. | "In transit" |
| `Collected from the airline for processing` | Převzato z letu v cílové zemi. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL přes Spring má balík a zařadila ho k přepravě. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL přes Spring ho zařadila do letecké zásilky. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Oznámení La Poste pro balík, který PostNL veze do Francie: je stále na cestě tam. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Evropská síť GLS: balík opustil svůj uzel a poté dorazil do balíkového centra ve vaší zemi. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Evropská síť GLS: balík je dnes v rozvozu s řidičem. | "Out for delivery" |
| `The parcel has been delivered.` | Evropská síť GLS: doručeno. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Pro balík doručovaný [Royal Mail](carrier:royal-mail) jeho partner ve Velké Británii: na cestě do Spojeného království, v depu před celnicí i po ní a dále na doručovací poštu. | "In transit" |
| `Arrived in customs` | Tentýž partner: na britské celnici, ve stejné minutě, kdy depo balík naskenuje. | "At customs" |
| `Ready for Collection` | Tentýž partner: balík na vás čeká na výdejním místě. | "Ready for pickup" |

Převzetí partnerem po `Parcel Shipped` se počítá jako přeprava, nikoli jako nový začátek. Ostatní řádky partnera, například doručení, čte Peek podle jejich znění pravidly, která používá pro každého dopravce. Řádek, který nezná, zobrazí tak, jak je zapsán, a počítá ho jako "In transit", ledaže už je balík v rozvozu nebo dál: pak zůstane stav beze změny.

## Kdo doručuje balíky ePost Global

ePost Global uvádí, že jeho vztahy s poštami a dopravci poslední míle pokrývají šest kontinentů. V historiích, které obsahuje kód Peeku, patří mezi partnery OSM Worldwide, DAI Post pro Nový Zéland, ECMS Express, evropská síť GLS, Royal Mail ve Velké Británii a [PostNL](carrier:postnl) přes Spring, přičemž ve Francii po PostNL přebírá zásilku [La Poste](carrier:la-poste). Když ePost Global partnera nejmenuje, ale uvede poštovní číslo (dvě písmena, devět číslic, dvě písmena), Peek se zeptá pošty cílové země, například [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) nebo [Australia Post](carrier:australia-post): viz níže.

**Pokusy o doručení a vyzvednutí.** Počet pokusů a místo, kde nezastižený balík čeká, se řídí pravidly partnera: zeptejte se partnera s jeho číslem. Viz [nezdařené doručení](guide:missed-delivery) a [nevyzvednuté balíky](guide:uncollected-parcel).

**Clo v EU.** Zboží zakoupené online mimo EU podléhá od 1. července 2026 clu €3 za položku u balíků v hodnotě do €150 a od 1. listopadu 2026 také unijnímu manipulačnímu poplatku €2 za položku bez ohledu na hodnotu. Položkou je zboží se stejným sazebním zařazením, popisem a případně původem. V oblasti DPH EU se platí také dovozní DPH, pokud nebyla vybrána při nákupu přes IOSS. ePost Global uvádí, že clo i poplatek se týkají zásilek DDP i DDU: u DDP poplatky uhradí odesílatel před příjezdem balíku, takže při doručení nic neplatíte; u DDU je platíte při doručení. Německo už zásilky DDU nepřijímá a ePost 26. října směrování DDU do Německa vypnul. Jinde závisí výše platby na vaší zemi. Viz [balíky zadržené na celnici](guide:customs).

## Balík ePost Global se neaktualizuje, je ztracený nebo vrácený

**Zatím nic.** Když sledování ePost Global k číslu nemá žádnou aktualizaci, Peek zobrazuje "Waiting for ePost Global" a dál kontroluje. Zkontrolujte číslo: EPG a 10 až 15 číslic. Pokud ePost Global číslo nezná ani po dvou dnech a nenajde ho žádná sledovací služba, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. Pokud ani po několika dnech nic nepřijde, zeptejte se obchodu, zda byl balík skutečně odeslán.

**Nic nového po předání.** Balík má partner a jeho vlastní sledování může být před ePost Global napřed. Peek tam balík sleduje, kdykoli může (viz níže). Jinak najděte název a číslo partnera na řádku o předání.

**Dny bez aktualizace.** Po čtyřech dnech bez nového řádku označí Peek balík dnem posledního záznamu ("No tracking update since Mon 12 Oct"), poznamená, že balíky bývají potichu při dlouhých letech, na celnici nebo o víkendu (po třech týdnech bez novinek raději doporučí obrátit se na prodejce) a přidá odkaz "Get help from ePost Global" — nebo odkaz partnera, jakmile Peek sleduje balík u partnera, jehož stránku podpory zná. Zásilka, která je stále ve stavu "Label created", nedostane poznámku ani odkaz: Peek píše "The sender hasn’t handed it to ePost Global yet." Viz [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Doručeno, ale nic nepřišlo.** Zeptejte se partnera, pak obchodu. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno nebo vráceno.** Požádejte obchod nebo tržiště o vrácení peněz či nový balík. Viz [ztracené balíky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Zákaznická podpora a kontakt ePost Global

Na epostglobalshipping.com uvádí ePost Global bezplatné číslo +1 866-784-8444 a místní číslo +1 310-784-8485, bez otevírací doby a bez e-mailu podpory. Jeho online asistent ePost Assist je na epostassist.epgtrack.com a stránka podpory obsahuje kontaktní formulář. U balíku, který se přestal pohybovat, Peek odkazuje na stránku podpory ePost Global jako "Get help from ePost Global".

U objednávky z obchodu se nejprve obraťte na obchod: doručení objednal on. Jakmile má balík partner, ptejte se na samotné doručení partnera.

## Sledujte balík ePost Global s Peekem

[Peek](/) okamžitě určí ePost Global podle EPG a 10 až 15 číslic ("Detected carrier") a ptá se sledování ePost Global jen podle tohoto čísla: není potřeba PSČ ani účet. Funguje i sledovací odkaz ze sledování ePost Global nebo z PPX Track: Peek si z něj číslo vezme, první v případě, že odkaz obsahuje více čísel. Pokud máte jen číslo partnera, přesto ho vložte: Peek sleduje více než 5 500 dopravců.

Peek zobrazuje stav, každý řádek s místem, cílovou zemi a partnera s jeho číslem, pokud je ePost Global poskytne. Vynechává ukazatel průběhu sledování, PSČ a čísla leteckých nákladních listů. Sledování ePost Global neuvádí předpokládané datum doručení, hmotnost ani potvrzení o doručení, takže je Peek také nezobrazuje. Odkaz na stránce balíku "Open the ePost Global website" otevře číslo ve sledování ePost Global.

Sledování vypisuje časy bez časového pásma. Peek čte `Parcel Received and Processing` a `Parcel Shipped` v čase státu zpracovatelského centra, pokud má celý stát jeden čas, řádky GLS ve středoevropském čase a řádky Royal Mail v britském čase, a ostatní řádky v čase jejich místa nebo úseku cesty, na kterém balík byl. Každý čas se zobrazuje v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie řádkem "Times are in your time zone:" a jeho názvem.

Když ePost Global jmenuje partnera, kterého Peek zná, karta balíku to uvede (například "Delivery with PostNL", nebo "Announced to PostNL, not received yet", dokud má ten partner jen avízo balíku bez vlastního skenu) a za číslem EPG uvede číslo partnera, pokud ho ePost Global poskytne. Peek se pak ptá i toho partnera: pod jeho číslem, nebo pod číslem EPG, pokud ePost Global žádné neuvádí. Bez uvedeného partnera se Peek ptá pošty cílové země u poštovního čísla, jak je uvedeno výše, a u jiného čísla toho jediného dopravce, na kterého ukazuje jeho tvar. Peek se ptá jen dopravců, jejichž vlastní sledování čte. Jakmile tento dopravce ukáže sken alespoň tak čerstvý jako nejnovější od ePost Global, Peek sleduje balík tam a zachová historii ePost Global. Jinak zůstává Peek u sledování ePost Global a jeho kopií řádků partnera. To platí i pro balík doručovaný evropskou sítí GLS: ePost Global neuvádí, která národní společnost GLS ho doručuje.

Dokud máte balík otevřený, nebo v den jeho doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy balík vyrazí do rozvozu, dokud odpovídá vlastní sledování ePost Global (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Když doručení převezme jiný dopravce, Peek přejde na jeho tempo. Po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier") kontroluje Peek každou hodinu a každých 6 hodin po sedmi dnech bez novinek ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na "Every scan", "Important steps" nebo "Delivery only". Peek nemůže za vás kontaktovat ePost Global ani obchod.

## Otázky o sledování ePost Global

### Co je PPX Track (RRD) a jak vypadá číslo EPG?

PPX Track (a RR Donnelley / RRD International Logistics) jsou další názvy, které katalog Peeku přiřazuje k ePost Global. Jeho sledovací čísla tvoří `EPG` následované 10 až 15 číslicemi a Peek přijímá také sledovací odkazy z epgtrack.com nebo PPX Track.

### Co znamená "In transit to" u sledování ePost Global?

`In transit to … tracking #: …` (nebo `In transit via …`) se objevuje hned po `Parcel Shipped` a označuje předání z amerického zpracovatelského centra ePost Global partnerovi, který veze váš balík dál, spolu s vlastním sledovacím číslem tohoto partnera.

### Proč moje sledování ePost Global uvízlo na "Data Received"?

`Data Received` (a `Shipment in Transit to the ePost Global Processing Center` o minutu později) znamená pouze to, že obchod odeslal údaje objednávky. ePost Global balík fyzicky nemá až do `Parcel Received and Processing` — zeptejte se obchodu, kdy zásilku odeslal.

### Kdo doručuje balíky ePost Global v mé zemi?

Místní partner uvedený na řádku o předání u ePost Global: v historiích, které obsahuje kód Peeku, patří mezi partnery OSM Worldwide, DAI Post (Nový Zéland), ECMS Express, evropská síť GLS, Royal Mail (Velká Británie), PostNL přes Spring a La Poste (Francie) plus národní pošty cílových zemí u mezinárodních poštovních čísel.

### Jak kontaktuji ePost Global?

Zeptejte se nejprve obchodu: doručení objednal on. ePost Global uvádí dvě telefonní čísla, +1 866-784-8444 a +1 310-784-8485, ale žádný e-mail podpory, a u balíku, který se přestal pohybovat, otevře odkaz "Get help from ePost Global" v Peeku stránku podpory ePost Global.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za položku do €150 od 1. července 2026, unijní manipulační poplatek €2 od 1. listopadu 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za položku bez ohledu na hodnotu, co je položka
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – názvy, tvar EPG, sledovací odkazy, sledování, znění a fáze, řádky partnerů, časová pásma, partner a jeho číslo, cílová země, co je vynecháno, stránka podpory
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel Purolator a USPS, předání partnerovi nebo poště ve vaší zemi
:::
