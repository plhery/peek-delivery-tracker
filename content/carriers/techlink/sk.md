---
title: Techlink sledovanie: čísla ZHPHD, stavy a pomoc
description: Sledujte zásielku Techlink (智禾) z Číny: ako vyzerá číslo ZHPHD, čo znamenajú skeny, kto balík doručuje a čo robiť, keď sledovanie stojí.
slug: techlink-sledovanie-zasielok
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) je logistická spoločnosť zo Šen-čenu, ktorá posiela balíky z Číny do Európy a Ameriky pre online predajcov. Jej čísla sa začínajú na ZHPHD a končia na ML: zadajte svoje na sledovacej stránke Techlink, www.techlinksz.cn/trajectory, alebo do poľa vyššie. Číslo vám dá obchod, ktorý odoslal vašu objednávku, spolu s údajmi o preprave.

## Sledovacie číslo Techlink: ako vyzerá

Techlink nezverejňuje žiaden formát čísel. Jej prepravné listy majú 19 znakov: ZHPHD, šesť číslic čítaných ako dátum (rok, mesiac, deň), ďalších šesť číslic a ML. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, dátum, šesť číslic, ML: prepravný list Techlink. |
| `ZHPHD261301000000ML` | Mesiac 13 nie je dátum: nejde o tvar Techlink. Skontrolujte preklep. |
| `RR482910576CN` | Dve písmená, deväť číslic a CN: číslo [China Post](carrier:china-post), nie Techlink. |

Na malých písmenách ani medzerách pri vložení čísla do Peeku nezáleží. Ak máte číslo iného tvaru, pozrite [formáty sledovacích čísel](guide:tracking-number-formats).

**Kde ho nájsť.** Zákazníkmi Techlink sú predajcovia. Jej domovská stránka uvádza, že jej linky pre malé balíky do Európy a Ameriky obsluhujú predajcov na Amazone, Walmarte a „TK“ aj samostatné e-shopy. AliExpress, Temu ani Shein nespomína. Predajca zásielku objedná a číslo vám pošle, zvyčajne v e-maile o odoslaní alebo na stránke objednávky. Ak ho neviete nájsť, pozrite si, [ako nájsť svoje sledovacie číslo](guide:find-tracking-number).

## Vysvetlenie stavov sledovania Techlink

Sledovacia stránka Techlink prijme až 40 čísel naraz, po jednom na riadok alebo oddelených čiarkami. Stránka je v čínštine, aj keď prepnete ponuku do angličtiny. Pri každom čísle ukazuje najnovší sken, počet skenov (`条轨迹`, „skeny“) a krajiny pôvodu a určenia v čínštine. Kliknutím na riadok alebo na `展开全部` („rozbaliť všetko“) zobrazíte každý sken s časom a miestom.

Farebný znak pred každým číslom zhŕňa posledný sken: ▤ v sklade Techlink, ➤ na ceste alebo na rozvoze, zelená ✓ doručené, červený ! problém, napríklad neúspešné doručenie, a ? nič sa nenašlo.

Techlink nezverejňuje zoznam svojich skenov. Každý zaznamenáva v angličtine a čínštine s časom a pri väčšine s krajinou. Riadky doteraz videné v jej sledovaní:

| Techlink uvádza | Čo to znamená pre vás |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Predajca poslal Techlink údaje o objednávke. Balík ešte Techlink nemá. |
| `Parcel has been received and processed at original facility` (仓库入库) | Zásielka bola prijatá a spracovaná v sklade Techlink v Číne. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Je zabalená pre medzinárodnú linku a chystá sa opustiť Čínu. |
| `Departed from the original facility` | Opustila sklad Techlink v Číne. |
| `Export customs declaration completed` | Vývozné colné vyhlásenie pevninskej Číny, zapísané po tom, čo balík opustil sklad. Zásielka nie je zadržaná na colnici. |
| `Parcel is in transit to origin airport` | Na ceste po Číne, zo skladu na odletové letisko. |
| `Depart from the original airport` | Lietadlo odletelo z letiska v Číne. |
| `Arrive at the destination airport` | Lietadlo pristálo v cieľovej krajine. Nasleduje dovozné colné konanie. |
| `Shipment Received at Facility` | Po lete zásielka dorazila do prekladiska v cieľovej krajine. |
| `Your shipment has arrived at sorting center` | Po lete je v triediacom centre v cieľovej krajine. |
| `Your shipment has been processed at sorting center and ready for shipping` | Triediace centrum ju roztriedilo pre ďalší úsek. |
| `Your shipment has departed from the transit origin` | Opustila toto triediace centrum pre ďalší úsek. |
| `In transit, it is currently in transit to the next facility` | Je na ceste medzi dvoma pracoviskami v cieľovej krajine. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Pri zásielke do Austrálie: po lete ju od Techlink prevzala spoločnosť J&T Express Australia. Nasledovať môže číslo zákazníckej linky J&T. |
| `The parcel is dispatched from the transit center to the next destination` | Sken J&T Express Australia: zásielka opustila tranzitné centrum na ďalší úsek. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Sken J&T Express Australia: je v distribučnom centre a pripravuje sa na ďalší úsek. |

V Peeku je stav zásielky „Label created“ po prvom riadku, „Received by carrier“ po druhom a „In transit“ po ktoromkoľvek z ostatných.

Pri čísle, ktoré nepozná, stránka zobrazuje `查询不到轨迹` („sledovanie sa nenašlo“), `未知 → 未知` (neznáme krajiny) a `暂无最新轨迹` („zatiaľ žiadny posledný sken“).

## Kto doručuje zásielky Techlink

Techlink to neuvádza. Jej domovská stránka opisuje linky od dverí k dverám: leteckú prepravu z Číny, colné vybavenie vlastnou zahraničnou spoločnosťou založenou v roku 2023 a doručenie cez vlastné účty u dopravcov v cieľovej krajine. Žiadneho z týchto dopravcov na svojom webe nemenuje a ani sledovanie neuvádza meno dopravcu. V Taliansku však histórie prečítané Peekom ukazujú zásielky smerujúce k [iMile](carrier:imile): sledovanie Techlink odovzdáva riadky iMile začínajúce názvom centra v zátvorkách, napríklad `【Milan center】Parcel shipped to【VEN 07】.` V Austrálii preberá zásielky od Techlink po lete [J&T Express Australia](carrier:j-and-t-au): jej skeny sa v histórii Techlink zobrazujú od `The parcel has been successfully picked up and is being prepared for transportation.` (pozrite tabuľku vyššie). V Spojených štátoch Techlink odovzdáva skeny spoločnosti [YWE](carrier:ywe), ktorá tam časť zásielok doručuje, napríklad `Parcel departed from Facility.` a `Parcel received by local Facility.` (jej doručovacia stanica), až po `Parcel is out for delivery.` alebo neúspešné doručenie.

Záznamy jej sledovania môžu obsahovať vlastné číslo doručujúceho dopravcu, ale bez jeho názvu, a stránka Techlink preň nemá pole. Len čo viete, ktorý dopravca doručuje, zvyšok nájdete v jeho sledovaní a platia jeho pravidlá pre pokusy o doručenie, oznámenia, výdajné miesta a dobu uloženia. Techlink žiadne z nich nezverejňuje.

Expresná služba Techlink od dverí k dverám existuje so zaplateným clom (DDP) alebo bez zaplatenia cla (DDU). To, ktorý variant predajca objednal, rozhoduje o tom, či na vás môžu pripadnúť dovozné poplatky: pozrite [zásielky zadržané na colnici](guide:customs).

## Zásielka Techlink neprichádza alebo sledovanie stojí

**Iba `Parcel electronic information received`.** Predajca zásielku objednal, ale ešte nedorazila do skladu Techlink. Ak niekoľko dní nič nepribudne, opýtajte sa predajcu, či bola odoslaná.

**Zaseknuté po `Arrive at the destination airport`.** Lietadlo pristálo vo vašej krajine. Nasleduje dovozné colné konanie a odovzdanie miestnemu dopravcovi, čo môže priniesť dni bez skenu. Po tomto riadku sledovanie Techlink doteraz ukazovalo len kroky vnútri cieľovej krajiny: prekladisko, triediace centrum a cestu ďalej z neho — päť riadkov začínajúcich na `Shipment Received at Facility` v tabuľke vyššie — a pri niektorých zásielkach vlastné skeny doručujúceho dopravcu v jeho slovách, až po `Parcel is out for delivery.`, doručenie alebo neúspešné doručenie. Ak zostáva ticho, opýtajte sa predajcu, ktorý dopravca doručuje vo vašej krajine, a vypýtajte si jeho číslo. Viac nájdete v článkoch [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie zásielky z Číny](guide:tracking-from-china).

**Nič sa nenašlo.** Overte číslo u predajcu: číslo ZHPHD má presne 19 znakov. Zásielka, ktorú predajca iba práve objednal, nemusí tiež ešte nič ukazovať.

**Strata, poškodenie alebo doručené, ale balík chýba.** Techlink nezverejňuje žiaden reklamačný postup pre príjemcov. Zmluvu s Techlink má predajca, preto požiadajte predajcu alebo trhovisko o vrátenie peňazí alebo nový balík. Pozrite [stratené zásielky](guide:lost-parcel) a [doručené, ale nedostané](guide:delivered-not-received); pri objednávke z Amazonu [sledovanie objednávok Amazon](guide:amazon-orders).

## Kontaktné číslo a zákaznícky servis Techlink

Web Techlink, www.techlinksz.cn, neuvádza žiadne telefónne číslo, e-mail ani adresu kancelárie. Odkaz 联系我们 (kontaktujte nás) nikam nevedie a web nemá chat ani kontaktný formulár.

S čímkoľvek ohľadom objednávky sa obráťte na predajcu. Pri probléme s doručením vo vašej krajine sa pýtajte miestneho dopravcu, len čo viete, ktorý to je.

## Sledovanie zásielky Techlink cez Peek

[Peek](/) pri zadaní čísla ZHPHD ihneď určí Techlink: žiadny iný dopravca v jeho katalógu tento tvar nepoužíva. Odkaz Techlink sa vložiť nedá, pretože jej sledovacia stránka nevkladá číslo do adresy.

Peek číta vlastné sledovanie Techlink, to isté, ktoré používa jej sledovacia stránka, a zobrazuje stav, každý sken s jeho krajinou aj cieľovú krajinu. Anglické riadky Techlink sa zobrazujú presne tak, ako ich píše. Jej vlastné skeny v Číne a každý sken v zahraničí začínajúci názvom centra v zátvorkách (`【…】`) sa čítajú podľa čínskeho času; skeny J&T Express Australia pri zásielke do Austrálie podľa času v Sydney bez ohľadu na to, v ktorom štáte depo leží; každý iný sken podľa času svojej krajiny. Peek zobrazuje každý čas v časovom pásme vášho zariadenia. Techlink neposkytuje očakávaný dátum doručenia, hmotnosť ani názov služby, takže Peek nič z toho neukazuje.

Keď záznam Techlink obsahuje číslo doručujúceho dopravcu, Peek posúdi jeho tvar. Medzinárodné číslo poštovej zásielky (dve písmená, deväť číslic, dve písmená) ukazuje na poštu cieľovej krajiny; číslo, ktoré v katalógu Peek používa len jediný dopravca, ukazuje na tohto dopravcu. Ak Peek číta vlastné sledovanie toho dopravcu, spýta sa ho a prepne naňho, len čo ukáže posun aspoň taký čerstvý ako Techlink. Zásielka si ponechá číslo ZHPHD a zobrazí druhé číslo popri ňom. Inak Peek zostáva na sledovaní Techlink, ktorého doteraz videné riadky končia pri `Arrive at the destination airport` alebo o niekoľko krokov neskôr v cieľovej krajine: očakávajte, že história skončí tam.

Kým máte zásielku otvorenú, alebo v deň jej doručenia so zapnutými upozorneniami, kontroluje Peek stav až každých 10 minút, a v deň výjazdu na rozvoz od 6:00 miestneho času až každé 2 minúty, kým odpovedá vlastné sledovanie Techlink (len cez sledovacie služby každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Po dvoch dňoch bez správ (po 12 hodinách, kým zásielka stále zobrazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Pre upozornenia vyberte „Every scan“, „Important steps“ alebo „Delivery only“. Peek za vás nemôže kontaktovať Techlink ani predajcu.

## Otázky o sledovaní Techlink

### Čo je Techlink?

Techlink je 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), spoločnosť posielajúca balíky z Číny pre online predajcov s linkami pre malé zásielky do Európy a Ameriky. Jej web je www.techlinksz.cn.

### Čo je sledovacie číslo ZHPHD?

Prepravný list Techlink: ZHPHD, šesť číslic čítaných ako dátum, ďalších šesť číslic a ML. Sledujte ho na sledovacej stránke Techlink alebo v Peeku, ktorý ho ihneď rozpozná.

### Kto doručuje zásielky Techlink?

Dopravca vo vašej krajine, ktorého Techlink nemenuje; v Taliansku jej sledovanie odovzdávalo skeny iMile, v USA skeny YWE a v Austrálii skeny J&T Express Australia, ktorá zásielky preberá po lete. Jej sledovanie môže obsahovať číslo tohto dopravcu bez názvu, takže sa opýtajte predajcu, o ktorého dopravcu ide, alebo nechajte Peek číslo sledovať, keď dopravcu prezradí jeho tvar.

### Prečo sa moje sledovanie Techlink zastavilo?

Skeny doteraz videné v sledovaní Techlink končia pristátím lietadla vo vašej krajine (`Arrive at the destination airport`) alebo o niekoľko krokov neskôr, v tamojšom prekladisku či triediacom centre alebo na ceste medzi dvoma pracoviskami (`In transit, it is currently in transit to the next facility`); pri niektorých zásielkach Techlink odovzdáva aj skeny doručujúceho dopravcu až po `Parcel is out for delivery.`, doručenie alebo neúspešné doručenie. Čo sa deje po odovzdaní, ukazuje sledovanie miestneho dopravcu, preto sa predajcu opýtajte na tohto dopravcu a jeho číslo a kontaktujte predajcu, ak zásielka mešká.

:::sources
- [Techlink: 智禾官网 (domovská stránka)](http://www.techlinksz.cn/) – názov spoločnosti, linky malých zásielok do Európy a Ameriky, Amazon, Walmart, TK a samostatné obchody, DDU a DDP od dverí k dverám, colné vybavenie v zahraničí a spoločnosť z roku 2023, doručovacie účty v cieli, odkaz kontaktu bez cieľa
- [Techlink: 轨迹跟踪 (sledovanie)](http://www.techlinksz.cn/trajectory) – až 40 čísel, čínska stránka, krajiny, stavové znaky, odpoveď pre neznáme číslo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla ZHPHD, znenia skenov v angličtine a čínštine, riadky iMile v Taliansku, prevzatie J&T Express Australia v Austrálii, skeny YWE v USA, odpovede sledovania a číslo doručujúceho dopravcu, čo Peek zobrazuje
:::
