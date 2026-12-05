---
title: Meiteshun sledovanie: čísla AMTS, skeny a kontakty
description: Sledujte balík Meiteshun Logistics (MTSCN / 美特顺) zo Šen-čenu: čísla AMTS…FS, vopred zapísané kroky, miestne doručenie a na koho sa obrátiť.
slug: meiteshun-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) je cezhraničný špeditér v čínskom Šen-čene, ktorého nákladné listy majú tvar `AMTS`, deväť číslic a `FS`. Vložte svoje číslo `AMTS…FS` do poľa vyššie, aby ste mohli sledovať objednávku a odfiltrovať vopred zapísané kroky: sledovanie Meiteshun zapíše celú časovú os balíka — vrátane `Delivered` — už pri vytvorení objednávky, takže riadok `Delivered` na jeho stránke sám osebe nedokazuje, že váš balík dorazil.

## Sledovacie číslo Meiteshun: ako vyzerá

Nákladné listy Meiteshun majú tvar AMTS, deväť číslic a FS. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `AMTS000000017FS` | AMTS, deväť číslic a FS: nákladný list Meiteshun. |
| `AMTS00000001FS` | Len osem číslic: nezodpovedá formátu Meiteshun. Skontrolujte, či nechýba číslica. |
| `RR482910576CN` | Dve písmená, deväť číslic a CN: číslo [China Post](carrier:china-post), nie Meiteshun. |

Na malých písmenách a medzerách pri vložení do Peeku nezáleží.

**Kde ho nájsť.** Predajca balík u Meiteshun objedná a číslo vám odovzdá. Ak ho neviete nájsť, pozrite si [ako nájsť svoje sledovacie číslo](guide:find-tracking-number).

**Referencia obchodu.** Sledovanie Meiteshun nájde objednávku aj podľa vlastnej referencie predajcu, zadanej presne tak, ako bola uvedená vrátane pomlčiek, a potom zobrazí číslo AMTS.

**Odkaz s číslami namiesto názvu.** Sledovanie Meiteshun beží na samotnej číselnej adrese servera cez obyčajné HTTP, nie na webovej doméne. Odkaz naň má túto číselnú adresu tam, kde býva názov webu, a obsahuje `trackIndex.htm`, `documentCode=` a vaše číslo alebo referenciu: môžete ho do Peeku vložiť tak, ako je.

## Vysvetlenie stavov sledovania Meiteshun

Každá objednávka Meiteshun postupuje podľa rovnakého scenára a väčšina jej krokov je zapísaná vopred (pozri nižšie). Formulácie v poradí, v akom scenár beží, spolu s tým, čo Peek zobrazuje, kým je každá z nich najnovšia:

| Meiteshun hovorí | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Prvý krok: prevzatie Meiteshun v Šen-čene. | „Received by carrier“ |
| `item inbound in sorting center` | V triediacom centre s miestom `ShenZhen`. | „In transit“ |
| `item outbound in sorting center` | Opúšťa toto triediace centrum. | „In transit“ |
| `Arriving at the terminal` | Na letiskovom termináli s miestom `Hong Kong`. | „In transit“ |
| `Leaving the terminal, the airline will take off` | Let odlieta z Hongkongu. | „In transit“ |
| `Arriving at the destination country` | Pristálo vo vašej krajine, uvedenej dvojpísmenovým kódom (`US` pre Spojené štáty). | „In transit“ |
| `Customs clearanceisin progress` | Dovozné colné konanie vo vašej krajine. Chýbajúce medzery sú od Meiteshun. | „At customs“ |
| `Customs clearance completed` | Cez colnicu a opäť na ceste. | „In transit“ |
| `Arriving at the mail processing center` | V spracovateľskom centre vo vašej krajine. | „In transit“ |
| `Arrive at the sorting and distribution center` | V triediacom centre blízko vás s vaším mestom alebo regiónom. | „In transit“ |
| `package is on the way` | Krok pred doručením. Neznamená, že je balík na rozvoze. | „In transit“ |
| `Delivered` | Posledný krok scenára (pozri nižšie). | „Delivered“, pokiaľ Peek krok nezadrží (pozri nižšie) |

Pri objednávke zatiaľ bez krokov napíše platforma samotné `货物电子信息已经收到`: „elektronické informácie o tovare boli prijaté“. Predajca objednávku vytvoril, ale nikto balík nenaskenoval; Peek riadok zobrazí v čínštine pod „Label created“.

Miesto kroku stojí pred čiarkou na jeho začiatku a kroky vo vašej krajine za text pridávajú vaše mesto alebo región a PSČ. Každý čas sa riadi pekingským časom, aj pri krokoch vo vašej krajine: krok o 21:00 na sledovaní Meiteshun je popoludnie v Londýne a ráno v New Yorku.

**Kroky zapísané vopred.** Meiteshun prevádzkuje svoje sledovanie na vlastnom sledovacom systéme platformy Hualei (华磊), ktorú používajú aj iní čínski špeditéri ako [Pengyou](carrier:pengyou). Pri Meiteshun sa všetky kroky objednávky zapíšu už pri jej vytvorení, každý s plánovaným časom, od vyzdvihnutia až po `Delivered`. Ide o predpoveď, nie o skeny vášho balíka: ukazujú, kde mal balík k určitému dátumu byť podľa plánu. Sledovacie služby, ktoré kopírujú záznam Meiteshun, zobrazujú rovnaké kroky.

## Kto doručuje balíky Meiteshun

Kroky Meiteshun vo vašej krajine nemenujú spoločnosť, ktorá v nej doručuje. Názov služby v záznamoch je MTS全球小包, teda globálny malý balík MTS. Na sledovacej stránke Meiteshun môže číslo pod 渠道转单号 (odovzdávacie číslo) alebo pod 跟踪号码 (sledovacie číslo), ak to nie je vaše číslo AMTS, patriť doručujúcej spoločnosti: pridajte si ho do Peeku ako samostatný balík.

Peek nenašiel od Meiteshun žiadne dodacie lehoty ani pravidlá pre pokusy o doručenie, výdajné miesta či dobu uloženia. Spýtajte sa predajcu, ktorá spoločnosť vašu objednávku doručuje, a požiadajte o jej číslo: rozhodujúce je sledovanie a pravidlá tejto spoločnosti. Ak od vás žiadajú dovozné poplatky, ktoré v EÚ teraz zahŕňajú manipulačný poplatok €2 za každý druh tovaru bez ohľadu na hodnotu balíka (platný od 1. novembra 2026), pozrite si [balíky zadržané na colnici](guide:customs).

## Balík Meiteshun neprichádza alebo sledovanie stojí

**„Delivered“, ale nič neprišlo.** Tento krok môže byť predpoveďou zo scenára, nie skenom. Oznámte predajcovi, že balík nedorazil, a požiadajte o číslo doručujúcej spoločnosti. Viac v [doručené, ale nedorazilo](guide:delivered-not-received).

**Každý krok načas, ale žiadny balík.** Kroky boli zapísané pri vytvorení objednávky, takže ukazujú plán, nie skutočnú polohu balíka. Riaďte sa odhadom doručenia od obchodu a spýtajte sa predajcu, hneď ako uplynie.

**V Peeku zaseknuté v Šen-čene.** Ak Peek zobrazuje len prvé kroky v Šen-čene, zatiaľ čo sledovací odkaz od predajcu ukazuje ďalšie, boli chýbajúce kroky zapísané vopred alebo sú datované po kontrole Peeku (pozri nižšie). Vopred zapísaný krok sa nikdy nepočíta ako sken: nemení stav ani očakávaný dátum a neposiela upozornenie. Kým balík nie je doručený alebo vrátený, Peek otvára históriu sledovania textom „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ a zadržané kroky uvádza sivo pod „Show them“, každý s „Predicted for“ a jeho dňom, kým ten deň nenastal, alebo s „Written in advance for“, keď už uplynul. Ak je niektorý z týchto krokov doručenie, ktorého čas už nastal, a žiadny sken neuvádza, že balík bol doručený alebo vrátený, Peek pridá pod stav: „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Pozrite si na sledovacej stránke Meiteshun, či neuvádza miestnu doručovaciu spoločnosť a jej číslo; ak nie, spýtajte sa predajcu. Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie balíka z Číny](guide:tracking-from-china).

**Nič sa nenašlo.** Pri čísle, ktoré nepozná, zobrazí sledovanie Meiteshun toto číslo ako referenciu a všetky ostatné polia nechá prázdne. Peek berie takúto odpoveď ako nenájdené: zobrazí „Waiting for Meiteshun Logistics“ a po dvoch dňoch „Check the tracking number“. Overte číslo u predajcu.

**Stratený, poškodený alebo vrátený balík.** Balík u Meiteshun objednal predajca, takže o vrátenie peňazí alebo nový balík požiadajte predajcu alebo trhovisko. Pozrite si [stratené balíky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontaktné číslo a zákaznícky servis Meiteshun

So všetkým okolo vašej objednávky sa najprv obráťte na predajcu, pretože balík u Meiteshun objednal on. Ak predajca neodpovedá, obráťte sa na trhovisko. Ak nepomôže ani jeden z nich, stránka 17TRACK o Meiteshun uvádza e-mailovú adresu szmeiteshun@163.com, web mtswl.com.cn a kanceláriu v šen-čenskom obvode Longgang, ale žiadne telefónne číslo (podľa zistenia z 10. novembra 2026): do správy uveďte svoje číslo AMTS a meno predajcu.

## Sledovanie balíka Meiteshun s Peekom

[Peek](/) rozpozná číslo Meiteshun podľa tvaru: AMTS, deväť číslic a FS, ktorý nepoužíva žiadny iný dopravca v jeho katalógu. Možno vložiť aj odkaz na sledovanie Meiteshun obsahujúci `documentCode=` a číslo alebo referenciu predajcu. Pri 22-znakovej referencii začínajúcej na `N20` (dátum, čas a sedem číslic) sa Peek opýta priamo Meiteshun a vyberie ho, keď ju Meiteshun pozná. Žiadnu inú referenciu predajcu Peek podľa tvaru nepozná: vložte ju aj tak, pretože Peek sleduje viac než 5 500 dopravcov, potom stlačte „Change“ a vyberte Meiteshun Logistics (nájde ho aj zadanie 美特顺 alebo MTSCN), alebo použite „Change carrier“ pri balíku, ktorý ste už pridali. Peek potom zobrazí aj číslo AMTS objednávky. Peek však odstraňuje pomlčky, či už napísané alebo v odkaze, takže referenciu s pomlčkami vyhľadajte na vlastnom sledovaní Meiteshun.

Peek číta vlastné sledovanie Meiteshun a zobrazuje stav, každý sken s miestom a cieľovú krajinu. Skeny sa zobrazujú tak, ako ich Meiteshun píše: `Customs clearanceisin progress` sa počíta ako colnica a `package is on the way` ako v preprave, nie na rozvoze. Z krokov vo vašej krajine Peek ponecháva vaše mesto a vynecháva PSČ. Časy skenov sa čítajú v pekingskom čase a zobrazujú v časovom pásme vášho zariadenia. Peek vynecháva mená, adresu, hmotnosť, poplatky, podpis aj potvrdenie o doručení, ktoré môže záznam Meiteshun obsahovať, a nezobrazuje žiaden očakávaný dátum doručenia, pretože Meiteshun žiadny neuvádza.

Peek zadrží každý krok zapísaný viac než dvanásť hodín pred časom, ktorý nesie, a každý krok datovaný po okamihu kontroly v pekingskom čase. Riadi sa krokmi, ktoré si ponechá, nie súhrnným stavom záznamu. Keď bol celý scenár objednávky zapísaný pri jej vytvorení, Peek si ponechá len kroky datované pred týmto okamihom alebo najviac šesť hodín po ňom, takže vtedy zapísané `Delivered` zostane zadržané. Keď musí Peek čítať stránku `trackIndex.htm`, pretože dotaz do sledovania nevráti pre číslo žiadne kroky, zadrží tam každé `Delivered`: táto stránka neukazuje, kedy bol krok zapísaný. Objednávka, ktorej všetky kroky sú zadržané, nemá zatiaľ v Peeku žiadnu históriu sledovania a zobrazuje „Waiting for Meiteshun Logistics“ bez výzvy na kontrolu čísla: Peek berie vopred zapísané kroky tak, že Meiteshun objednávku eviduje, rovnako ako zásielku uvedenú bez skenu, a pokračuje v dopytoch na sledovanie Meiteshun. Či Peek zadrží niektoré kroky alebo všetky, dá bokom aj kópie týchto krokov zo sledovacích služieb.

Peek sleduje balík na sledovaní Meiteshun. Záznamy Meiteshun nikdy neuvádzajú dopravcu doručujúceho v zahraničí, takže Peek nepreberá žiadne odovzdanie: číslo doručujúceho dopravcu od predajcu pridajte ako samostatný balík.

Kým máte balík otvorený alebo v deň doručenia so zapnutými upozorneniami, Peek kontroluje až každých 10 minút a až každé 2 minúty v deň, keď balík prejde na rozvoz (od 6:00 miestneho času alebo, ak dopravca uvedie časové okno, pol hodiny pred jeho začiatkom), pokiaľ odpovedá vlastné sledovanie Meiteshun — aj keď žiadny známy krok Meiteshun tento stav nedáva. Inak kontroluje každú hodinu. Cez sledovacie služby kontroluje každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň doručenia za rovnakej podmienky. Po dvoch dňoch bez noviniek (alebo po 12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje každú hodinu, čo objednávka so scenárom zapísaným pri vytvorení čoskoro dosiahne, a po siedmich dňoch bez noviniek v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na každý sken, len dôležité kroky alebo „Delivery only“ a nemôže za vás kontaktovať Meiteshun ani predajcu.

## Otázky k sledovaniu Meiteshun

### Čo je Meiteshun Logistics (MTSCN / 美特顺)?

Je to 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), špedičná spoločnosť v čínskom Šen-čene. Jej nákladné listy majú tvar `AMTS`, deväť číslic a `FS`, a jej záznamy zobrazujú názov služby MTS全球小包.

### Patrí sledovacie číslo AMTS…FS spoločnosti China Post?

Nie. `AMTS`, deväť číslic a `FS` je formát Meiteshun (osem číslic znamená chýbajúcu číslicu). Medzinárodné čísla China Post tvoria dve písmená, deväť číslic a `CN`.

### Prečo Meiteshun píše „Delivered“, keď môj balík nedorazil?

Sledovanie Hualei spoločnosti Meiteshun zapíše celú plánovanú časovú os — vrátane doručenia — pri vytvorení objednávky. Peek tieto predpovedané kroky zadrží, aby nespúšťali falošné upozornenia; oznámte predajcovi, že balík neprišiel, a vyžiadajte si číslo miestneho dopravcu.

### Kto v mojej krajine doručuje balíky Meiteshun (MTSCN)?

Kroky Meiteshun nikdy neuvádzajú miestnu doručovaciu spoločnosť. Skontrolujte na sledovacej stránke Meiteshun stĺpce 渠道转单号 (odovzdávacie číslo) alebo 跟踪号码, či tam nie je druhé sledovacie číslo, alebo sa spýtajte predajcu, kto doručuje lokálne, a toto číslo pridajte do Peeku.

### Ako kontaktovať Meiteshun Logistics kvôli chýbajúcemu balíku?

Začnite u predajcu (alebo trhoviska), pretože zásielku objednal predajca. Ak nikto z nich neodpovie, 17TRACK uvádza szmeiteshun@163.com a web mtswl.com.cn (kancelária Šen-čen Longgang, bez telefónneho čísla); uveďte svoje číslo `AMTS` a meno predajcu.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-mailová adresa, web a kancelária v Šen-čene uvedené pre Meiteshun, bez telefónu
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – úniový manipulačný poplatok €2 od 1. novembra 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za druh tovaru predaného na diaľku bez ohľadu na hodnotu, počítané za riadok vyhlásenia (jeden za druh tovaru) rovnako ako clo €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názov spoločnosti, platforma Hualei, tvar čísla AMTS, sledovanie a jeho odkazy, vyhľadávanie podľa referencie, scenár a jeho formulácie, miesta a pekingský čas, vopred zapísané kroky, odpoveď pre neznáme číslo, čínsky riadok platformy, názov služby, žiadna doručovacia spoločnosť v krokoch, stĺpce odovzdávacieho a sledovacieho čísla na stránke sledovania, čo Peek zobrazuje, zadržiava a vynecháva
:::
