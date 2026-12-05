---
title: Sledovanie DHLink: čísla, stavy a kto doručuje
description: Sledujte balík DHLink z objednávky DHgate: aké čísla prijíma sledovanie DHLink, význam anglických skenov, kto doručuje vo vašej krajine a koho sa opýtať.
slug: dhlink-sledovanie-zasielok
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) je cezhraničná logistická platforma spoločnosti DHgate (敦煌网). Bola založená v roku 2014, odosiela objednávky pre predajcov na DHgate aj ďalších zákazníkov z Číny alebo zo svojich zahraničných skladov a na posledný úsek ich odovzdáva dopravcovi vo vašej krajine. Číslo sledujte na [sledovacej stránke DHLink](https://www.dhlink.com/trackQuery?lang=en) alebo v poli vyššie. Číslo nájdete vo svojej objednávke na DHgate alebo si ho vypýtajte od predajcu.

## Sledovacie číslo DHLink: ako vyzerá

DHLink nezverejňuje formát čísel. Jeho sledovanie prijíma až 40 čísel naraz a akceptuje to, čo nazýva Global Tracking No., Logistics Delivery No. a číslo vyzdvihnutia DHLink. Tvary vídané na balíkoch DHLink s vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `FC0000000000000` | FC a 13 číslic: vlastné číslo DHLink, „DHLink No.“. Na niektorých linkách je to aj sledovacie číslo. |
| `XZG000000000WL` | XZG, 9 číslic, WL: číslo partnera linky, ktoré DHLink vyhľadá ako sledovacie číslo. |
| `YLUS0000000000` | YLUS a 10 číslic: americká linka, ktorú doručuje GOFO. |
| `QH000000000000FS` | QH, 12 číslic, FS: ďalšia americká linka, ktorú doručuje GOFO. |
| `EYT0000000000HZ` | EYT, 10 číslic, HZ: americká linka, ktorú doručuje SwiftX. |
| `CYS00000000000` | CYS a 11 číslic: americká linka, ktorú doručuje [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, potom YI, ZO, US alebo ZI, 10 číslic a YQ: tvar prepravných listov [Juxi Express](carrier:juxi-express), na ktorý sledovanie DHLink tiež odpovedá pri časti balíkov na americkej linke. Peek rozpozná každé číslo JXC ako Juxi Express a opýta sa naň aj DHLink. |
| `RR000000005CN` | Dve písmená, 9 číslic a CN: číslo [China Post](carrier:china-post). Niektoré balíky DHLink cestujú s China Post pod takýmto číslom. |
| `GFUS00000000000000` | Nejde o DHLink: číslo [GOFO Express](carrier:gofo), posledný úsek niektorých amerických liniek. |

Vo výsledku DHLink uvádza „DHLink No.“ a „Tracking No.“ a v prípade, že doručuje iný dopravca, aj „Last Leg No.“ pre tohto dopravcu. Ak sa sledovacie číslo líši od čísla DHLink, použite sledovacie číslo: pri hľadaní len podľa čísla DHLink sa takýto balík nemusí zobraziť. Bez `lang=en` v adrese sa stránka otvorí v čínštine.

## Vysvetlenie stavov sledovania DHLink

Výsledok ukazuje stav (`In transit`, `Delivered`), kódy krajiny pôvodu a cieľovej krajiny, kód linky, lištu priebehu s `Original Leaving`, `Destination Arrived`, `Pending delivery` a `Delivered` a každý sken s časom. Doručený balík ukazuje aj „Signed for - Signed for time“. Riadky pochádzajú z viacerých zdrojov, takže ten istý sken sa často objaví viac ako raz. Anglické riadky DHLink v poradí, v akom nimi balík prechádza:

| DHLink uvádza | Čo to znamená pre vás |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Na linke do juhovýchodnej Európy: Pactic, platforma v Maďarsku, cez ktorú táto linka vedie, má údaje o balíku. Pred skenom v sklade DHLink ukazuje Peek „Label created“; keď sa riadok objaví znova po lete, balík zostáva v „In transit“. |
| `Arrive at the collection warehouse` | Zberný sklad DHLink v Číne má balík. |
| `The collection warehouse has completed sorting` | Tam vytriedené. |
| `Package received & scanned at warehouse` | Prijaté v sklade DHLink. |
| `Parcel handed over to carrier,waiting for transportation` | Zberné miesto ho má a čaká na prepravu. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Balík opustil sklad. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Na niektorých linkách: sklad linky v Číne zabalil balík do vreca na let, dorazil hlavný letecký nákladný list a balík opustil sklad. Peek ukazuje „In transit“. |
| `Customs export clearance completed`, `Package handed over to airline` | Čínska vývozná colnica ho prepustila, potom ho prevzala letecká spoločnosť. |
| `Flight departure`, `The flight has taken off` | Odletel z Číny. |
| `Shipment Departed From Original Country at …` | To isté: opustil Čínu. |
| `Departed from airport of origin` | Let opustil Čínu („In transit“ v Peeku). |
| `The flight has arrived and the board is being dismantled` | Pristál; palety sa rozoberajú. |
| `Dismantling the board` | To isté: paleta sa rozoberá na príletovom letisku („In transit“ v Peeku). |
| `Shipment has arriveved at destination Country at …` | Vo vašej krajine. Pravopis pochádza od DHLink. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Po lete uzol partnera v Európe označený kódom na mieste bodiek a potom jeho diaľková preprava. Na linke do juhovýchodnej Európy sú to riadky Pacticu z jeho uzla v Maďarsku (kód HU). Peek ukazuje „In transit“. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Dovozná colnica ho prepustila; ako ďalší ho vyzdvihne dopravca vo vašej krajine. |
| `UPS/USPS/Fedex` | Blíži sa odovzdanie americkému dopravcovi. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Odovzdané americkému dopravcovi. Ešte nedoručené vám. |
| `Package picked up by last-mile carrier` | Dopravca vo vašej krajine ho prevzal. |
| `Scheduled for Delivery` | Na doručení. |
| `Shipment has delivered at …` | Doručené. |

Americké linky pridávajú skeny uzlov ako `Arrived at Origin Hub` a `Departed Destination Hub`; na jednej je `Shipping Order Created.` objednávka linky hodinu predtým, než jej sklad balík dostane („Label created“ v Peeku). Stredisko dopravcu poslednej míle môže po vyzdvihnutí balíka zo skladu DHLink zapísať `Parcel received by ABC01.`, s vlastným kódom na mieste ABC01, a o minúty neskôr `Parcel departed from Facility.`, oboje „In transit“. Po odovzdaní nasledujú riadky doručujúceho dopravcu, ako `Arrived at GOFO Delivery Station` od GOFO alebo `No Access to Delivery Location` od USPS (neúspešný pokus). Riadky UniUni sú `Parcel received at UniUni sorting hub.`, `Parcel processed.` (v tomto uzle minúty pred rozvozovou trasou) a `Parcel scanned and in transit.`, niekedy za mestom a štátom uzla, všetko „In transit“ v Peeku. Na linkách China Post sa zobrazujú aj riadky China Post, niektoré iba v čínštine: `中国邮政 已收取邮件` (China Post prevzala zásielku), `送交出口海关` (predložené vývoznej colnici), `已妥投` za kódom krajiny (doručené). Pri čísle, ktoré nepozná, stránka uvádza `There is no track for this waybill number`.

## Kto doručuje balíky DHLink

Web DHLink je písaný pre predajcov a nemenuje partnerov poslednej míle podľa krajín. Kto doručuje, ukazuje jeho sledovanie. Na amerických linkách jeden sken hovorí, že balík šiel k „UPS/USPS/Fedex“ bez toho, aby uviedol ku ktorému; nasledujúce riadky patria tomuto dopravcovi, napríklad [USPS](carrier:usps). Niektoré americké linky končia pri [GOFO Express](carrier:gofo) alebo SwiftX, ktorých číslo sa zobrazí ako „Last Leg No.“ (vlastné sledovanie GOFO nájde ním doručované balíky DHgate aj podľa ich čísla DHLink, FC a 13 číslic); vo Švajčiarsku môže toto číslo patriť [DPD Switzerland](carrier:dpd-ch). Balíky prepravované China Post si ponechávajú číslo CN až do konca: pozrite [China Post](carrier:china-post) o tom, kto ich doručuje vo vašej krajine.

Len čo poznáte dopravcu a jeho číslo, podrobnosti v cieľovej krajine nájdete v jeho vlastnom sledovaní a platia jeho pravidlá pre pokusy o doručenie, oznámenia a vyzdvihnutie: pozrite [zmeškané doručenie](guide:missed-delivery). Od 1. novembra 2026 vyberá EÚ manipulačný poplatok 2 € za druh tovaru pri online objednávkach z krajín mimo EÚ; hradí ho predajca alebo doručujúci dopravca a môže ho preniesť na vás pri pokladni alebo pred doručením. O clách a ďalších poplatkoch za tovar z Číny pozrite [balíky zadržané na colnici](guide:customs).

## Balík DHLink sa neaktualizuje, stratil sa alebo je označený ako doručený, ale chýba

**Nenájdené.** Skontrolujte číslo vo svojej objednávke DHgate a skúste sledovacie číslo namiesto čísla DHLink. Číslo poslednej míle na stránke DHLink nič nenájde: overte ho u daného dopravcu. Ak ste vybrali DHLink cez „Change“ pri čísle, ktoré DHLink nepozná, Peek ukazuje „Waiting for DHLink“ a ďalej kontroluje. Ak DHLink číslo nepozná ani o dva dni neskôr a neodpovedal nikto iný, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Zaseknuté po lete alebo colnici.** Hľadajte „Last Leg No.“ a overte ho u tohto dopravcu, ktorého skeny môžu byť novšie než u DHLink. Viac v [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating) a [sledovanie balíka z Číny](guide:tracking-from-china).

**Doručené, ale nie je tam, stratené alebo meškajúce.** Pravidlá DHLink pre vrátenie peňazí a odškodnenie pri problémových balíkoch sú písané pre predajcov: reklamáciu u DHLink podáva predajca a vy jednáte s predajcom alebo DHgate. Vylučujú to, čo zavinil kupujúci: oneskorené doručenie, pretože balík nebol vyzdvihnutý alebo podpísaný, alebo neúspešné preclenie, pretože kupujúci včas nepomohol. Preto balík vyzdvihnite, rýchlo reagujte na colné výzvy a dajte predajcovi vedieť včas: reklamovať môže len do 90 dní od objednania prepravy. Pozrite [doručené, ale nedostané](guide:delivered-not-received) a [stratené balíky](guide:lost-parcel).

## Kontakt a zákaznícky servis DHLink

Podľa stavu zo 4. novembra 2026 uvádza kontaktná stránka DHLink jednu adresu zákazníckej podpory, dhlinkservice@dhlink.com, a dopytový formulár platformy. Web má aj chatovacieho asistenta „AI 小飞“. Kontaktná stránka je v čínštine a neuvádza žiadne telefónne číslo. Ohľadom vašej objednávky kontaktujte najprv predajcu cez DHgate; pri ťažkostiach s doručením vo vašej krajine doručujúceho dopravcu.

## Sledovanie balíka DHLink cez Peek

[Peek](/) okamžite rozpozná číslo `YLUS` s 10 číslicami ako DHLink. Jeho čísla FC, XZG, QH, EYT a CYS sú podľa samotného tvaru len slabé zhody: napriek tomu ich vložte — Peek sleduje viac ako 5 500 dopravcov. Zobrazí „Checking tracking services…“ a potom „DHLink has this parcel.“, keď DHLink číslo pozná; inak vyberte DHLink cez „Change“. Peek okamžite rozpozná číslo `JXC` (JXC, dve písmená, 10 číslic a `YQ`) ako [Juxi Express](carrier:juxi-express), a keďže sledovanie DHLink odpovedá pri časti balíkov `JXCYI`, `JXCZO`, `JXCUS` a `JXCZI`, opýta sa Peek po pridaní na každé číslo `JXC` aj DHLink: keď DHLink číslo pozná, Peek ho sleduje pod DHLink; inak ho sleduje ako Juxi Express. Číslo China Post (dve písmená, 9 číslic, CN) prechádza na China Post.

Peek číta sledovanie DHLink. Zobrazuje stav, históriu s miestom každého skenu a cieľovú krajinu, pričom každý sken uvádza raz. Skeny v Číne sa čítajú v pekingskom čase, skeny USPS v čase ich amerického štátu a riadky Pacticu na linke cez Maďarsko v budapeštianskom čase; ostatné si ponechávajú čas, ktorý uvádza DHLink. DHLink neuvádza čas doručenia, hmotnosť ani názov služby a Peek zahadzuje PSČ a referencie objednávok. Jediným odhadom doručenia je prenesený sken USPS „Out for Delivery, Expected Delivery …“ čítaný v čase jeho amerického štátu: kým je tento sken najnovší, ukazuje Peek časové okno daného dňa, ak ho sken uvádza; sken iba s najneskorším časom žiaden odhad nepridáva, pretože „Out for delivery“ už znamená dnes. Keď je „Last Leg No.“ číslo GOFO (GFUS a 14 číslic), SwiftX (SWX a 18 číslic) alebo DPD Switzerland (14 číslic začínajúcich 060 alebo 061), ukáže Peek tohto dopravcu a jeho číslo, opýta sa ho a prepne naňho, len čo vykáže novší pokrok. Ostatné čísla posledného úseku zostávajú na histórii DHLink.

Kým odpovedá sledovanie DHLink, kontroluje Peek až každých 10 minút s balíkom na obrazovke, alebo so zapnutými upozorneniami, ak sa doručenie očakáva dnes. Od 6:00 podľa času dopravcu v deň, keď balík vyjde na doručenie, môžu kontroly bežať každé 2 minúty s balíkom na obrazovke alebo zapnutými upozorneniami. Ak dopravca uvádza doručovacie okno, začínajú častejšie kontroly najskôr pol hodiny pred jeho otvorením. Inak prebiehajú kontroly každú hodinu. Keď odpovedá len sledovacia služba, kontroluje Peek každú hodinu, každé 3 hodiny, len čo je posledný sken deň starý, a až každých 15 minút v deň výjazdu na doručenie, kým máte balík otvorený alebo zapnuté upozornenia. Len čo sleduje balík u dopravcu, ktorý ho doručuje, kontroluje Peek tempom tohto dopravcu. Môže vás upozorňovať pri každom skene, pri dôležitých krokoch alebo len v deň doručenia. Pri kontrolách u samotného dopravcu po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Nemôže za vás kontaktovať DHLink, DHgate ani predajcu.

## Otázky o sledovaní DHLink

### Čo je DHLink?

Cezhraničná logistická platforma DHgate prevádzkovaná spoločnosťou 驼飞侠科技（北京）有限公司 v Pekingu. Založená v roku 2014, odosiela objednávky z Číny a zahraničných skladov prostredníctvom vlastných liniek aj partnerských dopravcov.

### Kto doručuje môj balík DHLink?

Dopravca vo vašej krajine. Na amerických linkách odovzdáva DHLink balíky UPS, USPS alebo FedEx, prípadne GOFO, SwiftX alebo UniUni; vo Švajčiarsku niekedy DPD. Hľadajte „Last Leg No.“ vo výsledku DHLink.

### Čo znamená „The goods have been delivered to UPS/USPS/Fedex“?

DHLink odovzdal balík americkému dopravcovi. Ešte vám nebol doručený: nasledujú skeny tohto dopravcu.

:::sources
- [DHLink: About us (关于我们)](https://www.dhlink.com/about/introduce) – založené 2014, cezhraničná logistická platforma DHgate, pre DHgate a ďalších zákazníkov
- [DHLink: Home page (首页)](https://www.dhlink.com/) – priama preprava z Číny, zahraničné sklady, odkaz na sledovanie objednávok DHgate
- [DHLink: Tracking (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 čísel, prijímané čísla, polia výsledku, DHLink No., Tracking No., Last Leg No., lišta priebehu, „There is no track for this waybill number“
- [DHLink: Contact us (联系我们)](https://www.dhlink.com/about/connect) – e-mail zákazníckej podpory, dopytový formulár, chat
- [DHLink: Service agreement (服务协议)](https://www.dhlink.com/agreementPage/service) – prevádzkovateľ 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink compensation rules)](https://seller.dhgate.com/help/c7502/516002.html) – odškodnenie pre predajcov, typy logistiky, výluky pre oneskorené doručenie a neúspešné preclenie zavinené kupujúcim, reklamácie do 90 dní od logistickej objednávky
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € za druh tovaru od 1. novembra 2026 pre tovar kúpený mimo EÚ, hradí predajca alebo doručujúca spoločnosť, ktorá ho môže preniesť pri pokladni alebo pred doručením
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel (YLUS rozpoznané ihneď; CYS na americkej linke UniUni; JXC rozpoznané ako Juxi Express a dopytovaný aj DHLink), znenie skenov (dátové, uzlové a diaľkové riadky Pacticu; vrecovanie, letecký nákladný list a letové riadky linky; uzlové a tranzitné skeny UniUni; objednávka americkej linky; príjem a odjazd v zariadení poslednej míle), partneri posledného úseku, sledovanie GOFO prijímajúce FC čísla DHLink, čo Peek číta a zobrazuje
:::
