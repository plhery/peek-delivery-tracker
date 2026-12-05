---
title: Shouwu sledovanie: čísla SWECN…YQ, stavy a doručenie
description: Sledujte balík Shouwu International (守务国际) z Číny: ako vyzerá číslo SWECN…YQ, čo znamenajú stavy a kto balík doručuje v Európe a USA.
slug: shouwu-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, aj SWE) je logistická spoločnosť zo Šanghaja, ktorá posiela balíky pre internetových predajcov v Číne do Európy a Spojených štátov, kde ich doručuje miestna pošta alebo kuriér. Ak obchod poslal vašu objednávku cez Shouwu, číslo začína písmenami SWECN a končí YQ: vložte ho do poľa vyššie alebo do sledovania Shouwu na [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Číslo vám dá obchod spolu s údajmi o odoslaní vašej objednávky.

## Sledovacie číslo Shouwu: ako vyzerá

Nákladné listy Shouwu sa skladajú zo SWECN, dvanástich číslic a YQ, spolu 19 znakov. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, dvanásť číslic a YQ: nákladný list Shouwu. |
| `SWECN48291057364YQ` | Len jedenásť číslic: nezodpovedá formátu Shouwu. Skontrolujte, či nechýba číslica. |
| `JSEAA4829105736YQ` | Tiež končí YQ, ale začína JSE: číslo [JS Express](carrier:js-express). |

Aj ďalší čínski špeditéri zakončujú svoje nákladné listy písmenami YQ s vlastnými úvodnými písmenami a v katalógu Peeku väčšinou desiatimi číslicami. SWECN a dvanásť číslic označujú Shouwu. Na medzerách, pomlčkách a malých písmenách v Peeku nezáleží.

**Kde ho nájsť.** Ak nie je v e-maile o odoslaní od obchodu ani na stránke vašej objednávky, pozrite si [ako nájsť svoje sledovacie číslo](guide:find-tracking-number).

**Namiesto neho môžete dostať číslo kuriéra.** Shouwu necháva predajcu vybrať, ktoré číslo odovzdá ďalej: vlastné číslo Shouwu, ktoré sleduje balík od začiatku do konca, alebo číslo kuriéra, ktorý doručuje vo vašej krajine. Balík Shouwu k vám tak môže doraziť pod číslom [Royal Mail](carrier:royal-mail), Yodel alebo [Evri](carrier:evri) v Spojenom kráľovstve, alebo pod číslom [USPS](carrier:usps) v USA. Vložte ho aj tak: Peek sleduje viac než 5 500 dopravcov.

**Odkaz na sledovanie.** Tlačidlo „Copy Link“ pri Shouwu vytvorí odkaz na sledovanie s `?q=` a číslom. Otvorí priamo daný balík a do Peeku môžete vložiť celý odkaz. Sledovanie Shouwu prijíma až 40 čísel naraz, po jednom na riadok.

## Vysvetlenie stavov sledovania Shouwu

Sledovanie Shouwu je v angličtine pod čínskym záhlavím. Pre každý balík zobrazuje stav a cieľovú krajinu a potom čas a text každého skenu, nie však miesto.

| Stav Shouwu | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Not Found` | Shouwu pod týmto číslom zatiaľ nič nemá: „We seem can't identify the number.“ | „Waiting for Shouwu International“ |
| `Preparing` | Shouwu ho vysvetľuje ako balík odovzdaný do skladu v Číne alebo tam vážený a zapečatený. Môže sa objaviť ešte pred prvým skenom. | „Label created“, potom „Received by carrier“ po vyzdvihnutí partnerom alebo skene v sklade |
| `In Transit` | Čokoľvek od odovzdania dopravcovi po colnicu a cestu vnútri vašej krajiny. | „In transit“ alebo fáza najnovšieho skenu, ako „At customs“; „Label created“, kým existujú len údaje objednávky a `Carrier received the shipment` |
| `Undelivered` | Pokus o doručenie zlyhal. | „Delivery attempted“, prípadne „Ready for pickup“ alebo „Returned to sender“, ak to hovorí najnovší sken |
| `Delivered` | Doručené adresátovi. | „Delivered“ |

Shouwu svoje stavy označuje ako „auto-judged by the system“ a „only for information reference use“. Viac povedia samotné skeny:

| Shouwu hovorí | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Predajca zásielku objednal. Shouwu ju ešte nemá. | „Label created“ |
| `Carrier received the shipment` | Shouwu to zapisuje dve hodiny po dátach objednávky, dni pred prvým skenom v sklade: balík ešte nikto nemá. | „Label created“ |
| `Picked up by Shipping Partner` | Prepravný partner Shouwu vyzdvihol balík u predajcu: prvý sken po dátach objednávky. | „Received by carrier“ |
| `Arrival processing center` | Sklad Shouwu v Číne balík prijal. | „Received by carrier“ |
| `Package processing completed` | Sklad s ním pred letom skončil. | „Received by carrier“ |
| `Shipment started the customs clearance process at origin` | V Číne sa začalo vývozné colné konanie, rutinný krok pred letom. Colnica balík nezadržiava. | „In transit“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Odoslané z prekládkového skladu na letisko, kde prebieha čínske vývozné colné konanie: nejde o colnicu vašej krajiny. | „In transit“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Čína zásielku prepustila na vývoz; nič nie je zadržané. | „In transit“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Na odletovom letisku po vývoznom preclení, nakladá sa na let. | „In transit“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Na letisku v Šanghaji, potom odletelo z Číny. | „In transit“ |
| `The ship has already set sail` | Na námornej linke: loď vyplávala z Číny po vývoznom preclení a pred priplávaním do zahraničného prístavu. | „In transit“ |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Pristálo vo vašej krajine. | „In transit“ |
| `NOA received` | Agent vo vašej krajine dostal oznámenie leteckej spoločnosti o prílete; nasleduje colnica. | „In transit“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Colnica vašej krajiny balík preclieva. | „At customs“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Colnica vašej krajiny balík prepustila. | „In transit“ |
| `Scheduled For Delivery` | Riadok Shouwu po dovoznom preclení, dni pred depom a rozvozom kuriéra: doručenie je naplánované, nie v behu. | „In transit“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Odovzdané kuriérovi, ktorý doručuje vo vašej krajine, nie doručené vám („deliverey“ je pravopis Shouwu). | „In transit“ |
| `Your consignment has been picked up` | Kuriér zásielku vyzdvihol zo zahraničného depa Shouwu po colnici: nejde o vyzdvihnutie u predajcu (to je `Picked up by Shipping Partner` na začiatku) ani o vaše vyzdvihnutie. | „In transit“ |
| `Picked up` | V USA FedEx vyzdvihol balík z depa Shouwu po dovoznom preclení (riadok uvádza mesto a PSČ). Nejde o vyzdvihnutie u predajcu (`Picked up by Shipping Partner`) ani o vyzdvihnutie vami. | „In transit“ |
| `Arrived at FedEx location`, `Departed FedEx location` | Vlastné skeny FedEx v jeho zariadeniach v USA po vyzdvihnutí balíka z depa Shouwu. | „In transit“ |
| `The shipment has been processed in the destination parcel center` | DHL ho vytriedilo v balíkovom centre pre vašu adresu pred rozvozovou trasou. | „In transit“ |
| `Mis routed` | Kuriér doručujúci v Nemecku poslal balík do nesprávneho zariadenia a preposiela ho ďalej: ide o meškanie, nie zastavenie. Rozvoz môže prísť ešte v ten istý deň. | „In transit“ |
| `Out for delivery` | Na rozvozovej trase miestneho kuriéra. | „Out for delivery“ |
| `Abnormal delivery` | Rozvoz balík nedoručil. Dôvod kuriéra nasleduje ako samostatný sken v lomených zátvorkách, napríklad `<Incorrect address.>`. | „Delivery attempted“ |
| `The recipient is unknown` | Rozvoz DHL v Nemecku na adrese takého príjemcu nenašiel; balík sa vracia. | „Delivery attempted“ |
| `Shipment will be returned to origin-Bad address` | DHL posiela balík späť, pretože nemohlo nájsť adresu: je na ceste späť, ešte nie u odosielateľa. Spýtajte sa predajcu. | „Needs attention“ |
| `Delivered by post man`, `This parcel has been delivered` | Miestna pošta alebo kuriér balík doručil. | „Delivered“, len čo stav Shouwu hlási `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL balík doručilo priamo z balíkového centra na firemnú adresu. Ak DHL balík poslalo späť, rovnaký riadok znamená, že vratka dorazila k odosielateľovi. | „Delivered“, alebo „Returned to sender“ po vrátení |

Keď v Taliansku doručuje iMile, história Shouwu preberá riadky iMile so strediskom v zátvorkách 【】 (u vás môže byť uvedené iné stredisko než Milan center alebo ROM 10):

| Shouwu hovorí | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `【Milan center】Received.` | Stredisko iMile prijalo balík. | „In transit“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Odoslané na rozvozovú stanicu iMile a potom tam prijaté. | „In transit“ |
| `【ROM 10】Shipment out for delivery.` | Na rozvozovej trase iMile. | „Out for delivery“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Vodič vás nezastihol doma a balík je späť na rozvozovej stanici. | „Delivery attempted“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Po dvoch neúspešných rozvozoch ho stanica posiela späť do strediska iMile. | „In transit“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | Po neúspešných pokusoch posiela iMile balík späť, tu kvôli adrese (za dvojbodkou môže byť iný dôvod): je na ceste späť, ešte nie u odosielateľa. Spýtajte sa predajcu. | „Needs attention“ |
| `【Milan Transit Center】Order Closed.` | iMile uzatvára zákazku doručenia bez doručenia; spýtajte sa predajcu. | „Needs attention“ |

**Keď doručuje DPD.** Na linke doručovanej cez [DPD](carrier:dpd-de) pokračuje história Shouwu formuláciami DPD, z ktorých každá končí bodkou: `In transit.`, potom `At parcel delivery centre.`, teda doručovacie depo DPD pred rozvozom a znova po zmeškanom pokuse („In transit“), a `Out for delivery.` („Out for delivery“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` je rozvoz, ktorý zlyhal kvôli nesprávnej adrese: balík sa vracia do depa DPD, nie k odosielateľovi („Delivery attempted“).

**Riadky v čínštine.** Niektoré balíky dostávajú aj riadky písané Shouwu v čínštine, ktoré Peek zobrazuje tak, ako boli zapísané. `货物电子信息已经收到` (elektronické údaje o tovare prijaté) prichádza s údajmi objednávky: „Label created“. Ďalej všetko ako „In transit“: `申报过港中` za kódom dávky (dávka je colne ohlásená na cestu do Hongkongu), `已到港，安排航班中` (v mieste odletu, čaká na let), `预计23号的航班` (rezervovaný let, tu na 23.; s `二程` vpredu pre druhý úsek), `航班已飞` a `二程航班已飞` (let, alebo let druhého úseku, odletel) a `已落地` (pristálo). `已落地，清关提货中` (pristálo, prebieha preclenie a prevzatie od aerolinky) je „At customs“; `清关完成` (preclené) a `已交仓扫描` (naskenované na depe doručujúceho kuriéra) sú opäť „In transit“.

**Časy posunuté o hodiny.** Systém Shouwu ukladá miestny čas každého skenu, akoby išlo o pekingský čas — vrátane skenov v zahraničí — a jeho sledovanie to prevádza do vášho časového pásma. Sken v Európe alebo USA tak pôsobí o hodiny skôr a let vyzerá o hodiny kratší. Riaďte sa poradím riadkov. Peek odvodí časové pásmo každého skenu z miesta alebo úseku cesty a zobrazí časy v pásme vášho zariadenia; na peektracker.com aj v aplikáciách pre iPhone a Android končí história riadkom „Times are in your time zone:“ a jeho názvom.

## Kto doručuje balíky Shouwu

Shouwu uvádza, že spolupracuje priamo s USPS, Royal Mail, La Poste, DHL, DPD a Hermes. Jeho čínske stránky jednotlivých liniek menujú kuriérov podľa krajín:

- **Spojené kráľovstvo.** Britské linky pokrývajú celé Spojené kráľovstvo. Kuriérmi poslednej míle sú Royal Mail, Yodel a Evri (tam napísané ERVI); linka pre tovar s batériami ide hlavne cez Royal Mail.
- **Spojené štáty.** Americké linky pokrývajú celú krajinu a doručuje hlavne USPS; v históriách, ktoré Peek čítal, tam doručuje aj [FedEx](carrier:fedex).
- **Európska únia.** Shouwu má aj linky do Nemecka, doručované podľa linky hlavne cez [DHL](carrier:dhl), [Hermes](carrier:hermes-de) alebo [DPD](carrier:dpd-de), do Francúzska (hlavne [Colissimo](carrier:la-poste)), Holandska (hlavne DHL), Švédska (hlavne [Early Bird](carrier:early-bird)) a Talianska (ekonomická linka 10 až 12 pracovných dní, doručovaná UniUni a [Poste Italiane](carrier:poste-italiane); v históriách, ktoré Peek čítal, tam doručuje aj [iMile](carrier:imile) s vyššie uvedenými riadkami). Aj tu môže predajca odovzdať číslo kuriéra.
- **Írsko, Kanada a Austrália.** Shouwu pre ne neuvádza žiadnu linku ani kuriéra. Spýtajte sa predajcu, kto doručuje.

Sledovanie Shouwu neposkytuje meno ani číslo kuriéra nad rámec toho, čo môže zaznieť v texte skenu.

**Zmeškané doručenie.** Pokusy, oznámenia a výdajné miesta sa riadia pravidlami kuriéra. Pri stave `Undelivered` vás sledovanie Shouwu vyzýva okamžite kontaktovať dopravcu pre nové doručenie alebo balík vyzdvihnúť pred uplynutím jeho lehoty, inak „might be returned to the sender“. Čínske podmienky britských a amerických liniek Shouwu uvádzajú, že nedoručiteľný balík sa nevracia do Číny a štandardne sa zlikviduje. V každom prípade reagujte na oznámenie rýchlo. Pozrite si [zmeškané doručenie](guide:missed-delivery) a [nevyzdvihnuté balíky](guide:uncollected-parcel).

## Balík Shouwu neprichádza alebo sledovanie stojí

**`Not Found`.** Shouwu uvádza štyri dôvody: balík ešte neprevzalo, ešte ho nenaskenovalo, číslo je nesprávne alebo bol balík podaný tak dávno, že jeho sledovanie zmizlo. Podľa Shouwu spracovanie zvyčajne trvá niekoľko dní. Peek zobrazuje „Waiting for Shouwu International“ a ďalej kontroluje. Ak Shouwu číslo nepozná ani po dvoch dňoch a nič iné naň neodpovedalo, Peek ukáže „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Skontrolujte číslo znak po znaku; ak ani po niekoľkých dňoch nič nepríde, spýtajte sa predajcu.

**Zaseknuté na `Preparing`, `Shipment information received` alebo `Carrier received the shipment`.** Shouwu balík ešte nemá alebo ho ešte neodoslalo zo skladu. Spýtajte sa predajcu, kedy bol odovzdaný.

**Zaseknuté na colnici.** Po `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` alebo `已落地，清关提货中` čaká na colnicu vo vašej krajine. Na linkách do EÚ podlieha tovar kúpený online mimo EÚ clu €3 za druh výrobku pri balíkoch v hodnote do €150 (od 1. júla 2026) a úniovému manipulačnému poplatku €2 za druh výrobku pri akejkoľvek hodnote (od 1. novembra 2026); stránky liniek Shouwu neuvádzajú, kto ich platí. Ak od vás žiadajú dovozné poplatky, pozrite si [balíky zadržané na colnici](guide:customs).

**Nič po `Delivery to local courier`.** Balík má kuriér, ale sledovanie Shouwu neuvádza číslo kuriéra. Požiadajte predajcu o číslo kuriéra a vložte ho do Peeku. Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie balíka z Číny](guide:tracking-from-china).

**Doručené, ale nič neprišlo.** Podmienky liniek Shouwu hovoria, že keď web kuriéra hlási doručenie, ktoré nikdy nedorazilo, Shouwu pomôže s preverením, ale nič nehradí. Najprv sa teda pýtajte kuriéra, potom predajcu. V USA prijíma USPS žiadosť Missing Mail od odosielateľa aj príjemcu po uplynutí 7 dní od podania. Pozrite si [doručené, ale nedorazilo](guide:delivered-not-received).

**Stratený alebo poškodený balík.** Zákazníkom Shouwu je predajca a podľa podmienok liniek Shouwu musí reklamovať do 30 dní od odoslania balíka spoločnosťou Shouwu. Za balík bez skenu doručenia po prevzatí skladom Shouwu hradí Shouwu deklarovanú hodnotu plus poštovné, najviac 200 jüanov za zásielku, a nič za poškodenie pri preprave. Žiadajte preto obchod alebo trhovisko o vrátenie peňazí alebo nový balík a neotáľajte. Pozrite si [stratené balíky](guide:lost-parcel).

## Kontaktné číslo a zákaznícky servis Shouwu

Podľa stavu z 30. októbra 2026 je web Shouwu, www.sedel.com, v čínštine a určený pre predajcov objednávajúcich zásielky. Uvádza mobilné čísla centrály v Šanghaji a piatich pobočiek, odkaz na chat QQ a kódy WeChat. Nie je tam žiadna e-mailová adresa, kontaktný formulár, kontakt v angličtine ani nič pre príjemcov. Sledovanie neuvádza žiadny kontakt.

Ohľadom objednávky sa obráťte na predajcu: ten balík u Shouwu objednal a podáva reklamácie. Ohľadom samotného doručenia kontaktujte kuriéra vo vašej krajine.

## Sledovanie balíka Shouwu s Peekom

[Peek](/) rozpozná číslo Shouwu podľa tvaru: SWECN, dvanásť číslic a YQ, ktorý nepoužíva žiadny iný dopravca v jeho katalógu, a dopytuje sa ním sledovania Shouwu. Nie je potrebný žiadny účet, PSČ ani telefónne číslo.

Peek preberá fázu balíka zo stavu Shouwu ako v tabuľkách vyššie a zobrazuje cieľovú krajinu aj každý sken s jeho miestom, ktoré stránka Shouwu vynecháva. Miesto obsahujúce číslicu, ako je PSČ, sa vynecháva. Shouwu nedáva žiaden odhad doručenia, takže Peek nezobrazuje očakávaný dátum doručenia.

Keďže kuriér nie je uvedený, Peek neukazuje riadok „Delivery with“ a neodovzdáva balík kuriérovi, a to ani keď história preberá riadky iMile. Ak máte číslo kuriéra, pridajte si ho do Peeku ako samostatný balík.

Kým máte balík otvorený alebo v deň doručenia so zapnutými upozorneniami, Peek kontroluje až každých 10 minút a od 6:00 miestneho času v deň, keď ide balík na rozvoz, až každé 2 minúty, pokiaľ odpovedá vlastné sledovanie Shouwu; inak každú hodinu. Cez sledovacie služby kontroluje každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň doručenia za rovnakej podmienky. Po dvoch dňoch bez noviniek (po 12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) Peek kontroluje každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na každý sken, len dôležité kroky (doručenie, výdaj, colnica, neúspešné pokusy a vratky) alebo „Delivery only“. Nemôže za vás kontaktovať Shouwu ani predajcu.

## Otázky k sledovaniu Shouwu

### Čo je Shouwu International (守务国际)?

Logistická spoločnosť v Šanghaji, 上海守务国际物流有限公司, ktorá posiela balíky pre cezhraničných online predajcov. Uvádza, že začala v roku 2018 ako letecký špeditér a v roku 2019 prešla na e-commerce linky do Európy a USA.

### Kde môžem sledovať balík Shouwu?

V poli vyššie alebo na anglickom sledovaní Shouwu na admin.shshouwu.com. Použite celé číslo SWECN…YQ.

### Kto doručuje balíky Shouwu v Spojenom kráľovstve a USA?

Miestna pošta alebo kuriér: stránky liniek Shouwu menujú Royal Mail, Yodel a Evri v Spojenom kráľovstve a hlavne USPS v USA. Pre Írsko, Kanadu a Austráliu nemenuje nikoho, preto sa spýtajte predajcu.

### Ako dlho trvá doručenie so Shouwu?

Záleží na linke, ktorú predajca zvolil. Orientačné lehoty Shouwu sú 5 až 8 pracovných dní na britskej štandardnej linke, 10 až 12 na britskej ekonomickej, 6 až 8 na americkej štandardnej a 8 až 12 na americkej ekonomickej. V EÚ sú to 4 až 7 pracovných dní do Nemecka a Francúzska, 4 až 8 do Holandska a Švédska a 10 až 12 do Talianska.

### Koho mám kontaktovať ohľadom chýbajúceho balíka Shouwu?

Predajcu, u ktorého ste objednali: ten balík u Shouwu objednal a môže reklamovať do 30 dní od odoslania. Shouwu nezverejňuje žiadny kontakt pre príjemcov.

:::sources
- [Shouwu International: 守务国际包裹追踪 (sledovanie balíkov)](https://admin.shshouwu.com/track.html) – anglické sledovanie, 40 čísel, stavy a ich vysvetlenia, skeny bez miest, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (úvodná stránka)](http://www.sedel.com/) – zoznam kontaktov, chat QQ, názov spoločnosti
- [Shouwu International: 关于我们 (o nás)](http://www.sedel.com/about-us.html) – 2018 a 2019, priami partneri
- [Shouwu International: 主营线路 (hlavné linky)](http://www.sedel.com/main-route.html) – linky podľa krajín
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, výber čísla, 5 až 8 pracovných dní, bez vrátenia do Číny, reklamácie
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 až 12 pracovných dní
- [Shouwu International: 英国带电 (UK, batérie)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – hlavne Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – hlavne USPS, 6 až 8 pracovných dní, bez vrátenia do Číny, reklamácie
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 až 12 pracovných dní
- [Shouwu International: 德国标快 (Nemecko standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – hlavne DHL, výber čísla, 4 až 7 pracovných dní, reklamácie
- [Shouwu International: 德国经济 (Nemecko economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – hlavne Hermes, 4 až 7 pracovných dní
- [Shouwu International: 德国带电 (Nemecko, batérie)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – hlavne DPD, 4 až 7 pracovných dní
- [Shouwu International: 法国标快 (Francúzsko standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – hlavne Colissimo, 4 až 7 pracovných dní
- [Shouwu International: 荷兰标快 (Holandsko standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – hlavne DHL, 4 až 8 pracovných dní
- [Shouwu International: 瑞典经济 (Švédsko economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – hlavne EarlyBird, 4 až 8 pracovných dní
- [Shouwu International: 意大利经济 (Taliansko economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni a Poste Italiane, výber čísla, 10 až 12 pracovných dní
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 od 1. júla 2026, manipulačný poplatok €2 od 1. novembra 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – odosielatelia alebo príjemcovia, od 7 dní
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla, sledovanie a odkaz, stavy, formulácie skenov a fázy (riadky vývozného a dovozného preclenia, letiskovej nakládky a odovzdania prečítané od 9. novembra, vyzdvihnutie partnerom u predajcu, vyzdvihnutie FedEx z amerického depa a odplávanie lode z Číny od 14. novembra, vlastné skeny FedEx a doručenie DHL firme od 15. novembra), riadky iMile preberané v Taliansku (vrátane vrátenia odosielateľovi), riadky DPD, časové pásma, miesta, čo Peek zobrazuje
:::
