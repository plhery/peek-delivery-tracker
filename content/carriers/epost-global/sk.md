---
title: ePost Global sledovanie zásielky: čísla EPG a kto doručuje
description: Sledujte balík ePost Global (PPX Track / RRD): formát EPG 10–15 číslic, "Data Received" a odovzdanie partnerom "In transit to", clo v EÚ a kto doručuje.
slug: epost-global-sledovanie-zasielky
published: 2026-12-04
updated: 2026-12-25
---

Sledujte balík od ePost Global (známeho aj ako PPX Track, RR Donnelley alebo RRD International Logistics) vložením jeho čísla `EPG` (`EPG` nasledované 10 až 15 číslicami) do poľa vyššie alebo na epgtrack.com. V históriách, ktoré uchováva kód Peeku, balík naskenuje jedno z jeho amerických spracovateľských centier a potom ho ePost Global odovzdá miestnemu poštovému alebo kuriérskemu partnerovi uvedenému v riadku `In transit to … tracking #: …` — keď Peek tohto partnera pozná, sleduje odovzdanie automaticky.

## Sledovacie číslo ePost Global: ako vyzerá

Peek pozná jeden tvar pre ePost Global: EPG a 10 až 15 číslic. S vymyslenými číslicami:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `EPG482910573649182` | EPG a 15 číslic: číslo ePost Global. |
| `EPG4829105736` | EPG a 10 číslic: tiež ePost Global, najkratšie, aké Peek prijíma. |
| `EPG482910573` | Iba deväť číslic: nie tvar ePost Global. Tri písmená a deväť číslic pasujú na [Purolator](carrier:purolator) a ďalších dopravcov, vrátane TNT Australia, takže sa Peek spýta Purolatoru a TNT Australia, ktorý z nich číslo pozná. Ak preň vyberiete ePost Global, Peek povie, že "doesn’t issue numbers like this one". Skontrolujte, či nechýba číslica. |
| `EPG4829105736491827` | 16 číslic, o jednu navyše: Peek nerozpozná žiadneho dopravcu. Skontrolujte, či nie je číslica navyše. |
| `LZ482910576US` | Dve písmená, deväť číslic a US: americké poštové číslo. Peek určí [USPS](carrier:usps) pre väčšinu čísel začínajúcich na C, E, L alebo R. Ak chcete vidieť aj vlastné riadky ePost Global, pridajte číslo EPG. |

Medzery, pomlčky a malé písmená pri vkladaní čísla do Peeku neprekážajú.

**Kde ho nájsť.** V e-maile obchodu o odoslaní alebo na stránke vašej objednávky. Ak ho neviete nájsť, pozrite si, [ako nájsť svoje sledovacie číslo](guide:find-tracking-number) a [formáty sledovacích čísel](guide:tracking-number-formats).

## Vysvetlenie sledovacích stavov ePost Global

Sledovanie ePost Global uvádza každý riadok s časom, znením a väčšinou aj miestom. Jeho vlastné riadky v poradí, v akom sa pri balíku objavujú:

| ePost Global uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Data Received` | Obchod poslal ePost Global údaje o balíku. ePost Global balík ešte nemá. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Pridáva sa vždy minútu po údajoch: súčasť štítka, nie znak toho, že sa balík hýbe. | "Label created" |
| `Parcel Received and Processing` | Balík má jedno zo spracovateľských centier ePost Global. Riadok udáva mesto a štát centra. | "Received by carrier" |
| `Parcel Shipped` | Balík opustil spracovateľské centrum. | "In transit" |
| `In transit to … tracking #: …` | Odovzdané partnerovi, ktorý ho vezie ďalej, minútu po odoslaní. Riadok menuje službu partnera a uvádza jeho vlastné číslo pre balík. Môže znieť aj `In transit via …` alebo `tracking#:`. | "In transit" |
| `In transit` | To isté odovzdanie bez uvedenia služby alebo čísla. | "In transit" |

**Riadky partnera.** Po odovzdaní sledovanie ePost Global posúva ďalej vlastné riadky partnera. Tie, ktoré pozná kód Peeku:

| Po odovzdaní | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partner OSM Worldwide má údaje o balíku. | bez zmeny |
| `Arrived at OSM facility`, `Departed OSM facility` | V zariadení OSM Worldwide, potom na ceste von. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Balík má vlastný doručovací partner OSM Worldwide. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partner [ECMS Express](carrier:ecms-express) má balík vo svojom exportnom sklade. | "In transit" |
| `Customer Information Manifested` | DAI Post, partner pre Nový Zéland, má údaje o balíku. | bez zmeny |
| `Checked in at origin hub` | V uzle DAI Post v Spojených štátoch. | "In transit" |
| `Airline Delay` | Let mešká: ide o meškanie, nie problém s balíkom. | "In transit" |
| `Collected from the airline for processing` | Prevzaté z letu v cieľovej krajine. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL cez Spring má balík a zaradila ho na prepravu. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL cez Spring ho pridala do leteckej zásielky. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Oznámenia La Poste pre balík, ktorý PostNL vezie do Francúzska: stále je na ceste tam. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Európska sieť GLS: balík opustil svoj uzol a potom dorazil do balíkového centra vo vašej krajine. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Európska sieť GLS: balík je dnes s vodičom v rozvoze. | "Out for delivery" |
| `The parcel has been delivered.` | Európska sieť GLS: doručené. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Pre balík, ktorý doručuje [Royal Mail](carrier:royal-mail), jej partner v Spojenom kráľovstve: na ceste do Spojeného kráľovstva, v depe pred colnicou aj po nej a ďalej na doručovaciu poštu. | "In transit" |
| `Arrived in customs` | Ten istý partner: na britskej colnici, v tej istej minúte, keď depo balík naskenuje. | "At customs" |
| `Ready for Collection` | Ten istý partner: balík vás čaká na výdajnom mieste. | "Ready for pickup" |

Prevzatie partnerom po `Parcel Shipped` sa počíta ako v preprave, nie ako nový začiatok. Ostatné riadky partnera, napríklad doručenie, číta Peek podľa ich znenia pravidlami, ktoré používa pre každého dopravcu. Riadok, ktorý nepozná, zobrazí tak, ako je napísaný, a počíta ho ako "In transit", pokiaľ už balík nie je v rozvoze alebo ďalej: vtedy stav zostane tak, ako bol.

## Kto doručuje balíky ePost Global

ePost Global uvádza, že jeho vzťahy s poštami a dopravcami poslednej míle pokrývajú šesť kontinentov. V históriách, ktoré uchováva kód Peeku, sú medzi partnermi OSM Worldwide, DAI Post pre Nový Zéland, ECMS Express, európska sieť GLS, Royal Mail v Spojenom kráľovstve a [PostNL](carrier:postnl) cez Spring, pričom vo Francúzsku po PostNL preberá doručenie [La Poste](carrier:la-poste). Keď ePost Global nemenuje partnera, ale uvedie poštové číslo (dve písmená, deväť číslic, dve písmená), Peek sa opýta pošty cieľovej krajiny, napríklad [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) alebo [Australia Post](carrier:australia-post): pozri nižšie.

**Pokusy o doručenie a vyzdvihnutie.** Počet pokusov a miesto, kde nezastihnutý balík čaká, sa riadia pravidlami partnera: spýtajte sa partnera s jeho číslom. Pozri [zmeškané doručenie](guide:missed-delivery) a [nevyzdvihnuté balíky](guide:uncollected-parcel).

**Clo v EÚ.** Tovar kúpený online mimo EÚ podlieha od 1. júla 2026 clu €3 za položku pri balíkoch v hodnote do €150 a od 1. novembra 2026 aj únijnému manipulačnému poplatku €2 za položku bez ohľadu na hodnotu. Položkou je tovar s rovnakým colným zatriedením, opisom a prípadne pôvodom. V oblasti DPH EÚ sa platí aj dovozná DPH, pokiaľ nebola vybraná pri nákupe cez IOSS. ePost Global uvádza, že clo aj poplatok sa vzťahujú na zásielky DDP aj DDU: pri DDP uhradí poplatky odosielateľ pred príchodom balíka, takže pri doručení nič neplatíte; pri DDU ich platíte pri doručení. Nemecko už zásielky DDU neprijíma a ePost 26. októbra smerovanie DDU do Nemecka vypol. Inde závisí výška platby od vašej krajiny. Pozri [balíky zadržané na colnici](guide:customs).

## Balík ePost Global sa neaktualizuje, je stratený alebo vrátený

**Zatiaľ nič.** Keď sledovanie ePost Global nemá pre číslo žiadnu aktualizáciu, Peek zobrazuje "Waiting for ePost Global" a ďalej kontroluje. Skontrolujte číslo: EPG a 10 až 15 číslic. Ak ePost Global číslo nepozná ani po dvoch dňoch a nenájde ho žiadna sledovacia služba, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. Ak ani po niekoľkých dňoch nič nepríde, opýtajte sa obchodu, či balík naozaj odoslal.

**Nič nové po odovzdaní.** Balík má partner a jeho vlastné sledovanie môže byť popredu pred ePost Global. Peek tam balík sleduje, keď môže (pozri nižšie). Inak nájdite názov a číslo partnera v riadku o odovzdaní.

**Dni bez aktualizácie.** Po štyroch dňoch bez nového riadku označí Peek balík dňom posledného záznamu ("No tracking update since Mon 12 Oct"), poznamená, že balíky často stíchnu pri dlhých letoch, na colnici alebo cez víkend (po troch týždňoch bez noviniek radšej poradí obrátiť sa na predajcu) a pridá odkaz "Get help from ePost Global" — alebo odkaz partnera, len čo Peek sleduje balík u partnera, ktorého stránku pomoci pozná. Zásielka, ktorá je stále v stave "Label created", nedostane poznámku ani odkaz: Peek píše "The sender hasn’t handed it to ePost Global yet." Pozri [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

**Doručené, ale nič neprišlo.** Opýtajte sa partnera, potom obchodu. Pozri [doručené, ale nedostané](guide:delivered-not-received).

**Stratené alebo vrátené.** Požiadajte obchod alebo trhovisko o vrátenie peňazí alebo nový balík. Pozri [stratené balíky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Zákaznícka podpora a kontakt ePost Global

Na epostglobalshipping.com uvádza ePost Global bezplatné číslo +1 866-784-8444 a miestne číslo +1 310-784-8485, bez otváracích hodín a bez e-mailu podpory. Jeho online asistent ePost Assist je na epostassist.epgtrack.com a stránka podpory má kontaktný formulár. Pre balík, ktorý sa prestal hýbať, Peek odkazuje na stránku podpory ePost Global ako "Get help from ePost Global".

Pri objednávke z obchodu sa najskôr obráťte na obchod: doručenie objednal on. Keď má balík partner, pýtajte sa na samotné doručenie partnera.

## Sledujte balík ePost Global s Peekom

[Peek](/) okamžite určí ePost Global podľa EPG a 10 až 15 číslic ("Detected carrier") a pýta sa sledovania ePost Global iba podľa tohto čísla: netreba PSČ ani účet. Funguje aj sledovací odkaz zo sledovania ePost Global alebo z PPX Track: Peek si z neho vezme číslo, prvé v prípade, že ich odkaz obsahuje viac. Ak máte len číslo partnera, aj tak ho vložte: Peek sleduje viac ako 5 500 dopravcov.

Peek zobrazuje stav, každý riadok s miestom, cieľovú krajinu a partnera s jeho číslom, keď ich ePost Global poskytne. Vynecháva indikátor postupu sledovania, PSČ a čísla leteckých nákladných listov. Sledovanie ePost Global neposkytuje očakávaný dátum doručenia, hmotnosť ani potvrdenie o doručení, takže ich Peek tiež nezobrazuje. Odkaz na stránke balíka "Open the ePost Global website" otvorí číslo v sledovaní ePost Global.

Sledovanie uvádza časy bez časového pásma. Peek číta `Parcel Received and Processing` a `Parcel Shipped` podľa času štátu spracovateľského centra, keď celý štát používa jeden čas, riadky GLS v stredoeurópskom čase a riadky Royal Mail v britskom čase, a ostatné riadky v čase ich miesta alebo úseku cesty, na ktorom sa balík nachádzal. Každý čas sa zobrazuje v časovom pásme vášho zariadenia; na peektracker.com aj v aplikáciách pre iPhone a Android končí história riadkom "Times are in your time zone:" a jeho názvom.

Keď ePost Global pomenuje partnera, ktorého Peek pozná, karta balíka to uvedie (napríklad "Delivery with PostNL", alebo "Announced to PostNL, not received yet", kým má tento partner iba avízo o balíku bez vlastného skenu) a za číslom EPG uvedie číslo partnera, ak ho ePost Global poskytne. Peek sa potom pýta aj tohto partnera: pod jeho číslom, alebo pod číslom EPG, ak ePost Global žiadne nedá. Bez uvedeného partnera sa Peek opýta pošty cieľovej krajiny pre poštové číslo, ako vyššie, a pre iné číslo toho jediného dopravcu, na ktorého ukazuje jeho tvar. Peek sa pýta iba dopravcov, ktorých vlastné sledovanie číta. Len čo tento dopravca ukáže sken aspoň taký čerstvý ako najnovší od ePost Global, Peek sleduje balík tam a zachová históriu ePost Global. Inak zostáva Peek pri sledovaní ePost Global a jeho kópiách riadkov partnera. To platí aj pre balík doručovaný európskou sieťou GLS: ePost Global neuvádza, ktorá národná spoločnosť GLS ho doručuje.

Kým máte balík otvorený, alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď balík ide do rozvozu, kým odpovedá vlastné sledovanie ePost Global (iba cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Keď doručenie prevezme iný dopravca, Peek sa riadi jeho tempom. Po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez noviniek pri stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na "Every scan", "Important steps" alebo "Delivery only". Peek nemôže za vás kontaktovať ePost Global ani obchod.

## Otázky o sledovaní ePost Global

### Čo je PPX Track (RRD) a ako vyzerá číslo EPG?

PPX Track (a RR Donnelley / RRD International Logistics) sú ďalšie názvy, ktoré katalóg Peeku priraďuje k ePost Global. Jeho sledovacie čísla tvoria `EPG` a 10 až 15 číslic a Peek prijíma aj sledovacie odkazy z epgtrack.com alebo PPX Track.

### Čo znamená "In transit to" v sledovaní ePost Global?

`In transit to … tracking #: …` (alebo `In transit via …`) sa zobrazuje hneď po `Parcel Shipped` a označuje odovzdanie z amerického spracovateľského centra ePost Global partnerovi, ktorý vezie váš balík ďalej, spolu s vlastným sledovacím číslom tohto partnera.

### Prečo moje sledovanie ePost Global uviazlo na "Data Received"?

`Data Received` (a `Shipment in Transit to the ePost Global Processing Center` o minútu neskôr) znamená iba to, že obchod poslal údaje objednávky. ePost Global balík fyzicky nemá až do `Parcel Received and Processing` — opýtajte sa obchodu, kedy zásielku odoslal.

### Kto doručuje balíky ePost Global v mojej krajine?

Miestny partner uvedený na riadku o odovzdaní v ePost Global: v históriách, ktoré uchováva kód Peeku, patria medzi partnerov OSM Worldwide, DAI Post (Nový Zéland), ECMS Express, európska sieť GLS, Royal Mail (Spojené kráľovstvo), PostNL cez Spring a La Poste (Francúzsko) plus národné pošty cieľových krajín pre medzinárodné poštové čísla.

### Ako kontaktujem ePost Global?

Opýtajte sa najskôr obchodu: doručenie objednal on. ePost Global uvádza dve telefónne čísla, +1 866-784-8444 a +1 310-784-8485, ale žiadny e-mail podpory, a pri balíku, ktorý sa prestal hýbať, otvorí odkaz "Get help from ePost Global" v Peeku stránku podpory ePost Global.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za položku do €150 od 1. júla 2026, únijný manipulačný poplatok €2 od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za položku bez ohľadu na hodnotu, čo je položka
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – názvy, tvar EPG, sledovacie odkazy, sledovanie, znenia a fázy, riadky partnerov, časové pásma, partner a jeho číslo, cieľová krajina, čo je vynechané, stránka pomoci
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel Purolator a USPS, odovzdanie partnerovi alebo pošte vo vašej krajine
:::
