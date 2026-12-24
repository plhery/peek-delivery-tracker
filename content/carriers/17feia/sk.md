---
title: Sledovanie 17FEIA: čísla FEI…YQ, stavy a doručenie
description: Sledujte balík 17FEIA (一起飞) z Číny: 17-znakový formát FEI…YQ, stavy "Awaiting carrie scan" a colnice, odovzdanie DPD/DHL/FedEx a podpora.
slug: 17feia-sledovanie-zasielky
published: 2026-12-05
updated: 2026-12-25
---

Sledujte balík 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) z Číny vložením jeho 17-znakového čísla `FEI…YQ` (`FEI`, dve písmená ako `SZ`, desať číslic a `YQ`) do poľa vyššie alebo na www.17feia.com. 17FEIA odosiela balíky zo svojich skladov v Šen-čene alebo Šanghaji, vybavuje dovozné colné konanie a odovzdáva doručenie miestnemu partnerovi — keď jej záznam uvedie DPD Germany, DHL alebo FedEx s číslom partnera, Peek odovzdanie sleduje automaticky.

## Sledovacie číslo 17FEIA: ako vyzerá

Peek pozná čísla 17FEIA ako FEI, dve písmená, desať číslic a YQ: spolu 17 znakov. Pri odletoch zo Šen-čenu sú dve písmená za FEI vždy SZ. Každý príklad nižšie je vymyslený:

| Číslo | Čo to je |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, dve písmená, desať číslic a YQ: číslo 17FEIA. Peek určí 17FEIA zo samotného čísla. |
| `FEISZ482910573YQ` | Len deväť číslic: nie je to tvar 17FEIA. Skontrolujte, či nechýba číslica. |
| `FEISZ4829105736AB` | Dve iné písmená ako YQ na konci. Peek neurčí 17FEIA zo samotného čísla, ale spýta sa sledovania 17FEIA, či balík má. |
| `HHWKG4829105736YQ` | YQ, ale HHW na začiatku: číslo [HuaHan Logistics](carrier:huahan). |

V Peeku na malých písmenách, medzerách a pomlčkách nezáleží.

**Kde ho nájsť.** V e-maile o odoslaní, na stránke objednávky alebo vo vašom účte u preposielacej služby, ak ste ju použili. Inak si pozrite, [ako nájsť sledovacie číslo](guide:find-tracking-number). Neskôr môže záznam 17FEIA poskytnúť Peeku aj vlastné číslo doručujúceho dopravcu.

## Vysvetlenie stavov sledovania 17FEIA

Záznam 17FEIA dáva väčšine riadkov krátky čínsky štítok a riadok textu, najnovšie ako prvé. Peek zobrazuje anglický text a číta krok zo štítku. Vlastné riadky 17FEIA v poradí, v akom ich balík zvyčajne prechádza:

| 17FEIA uvádza | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Item information received.` | 17FEIA má údaje balíka, ešte nie samotný balík. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Na ceste do skladu 17FEIA, ktorý ho ešte nemá. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Sklad 17FEIA v Šen-čene alebo Šanghaji má balík. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Sklad čaká, kým zákazník 17FEIA, ktorý zásielku objednal, potvrdí objednávku. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Objednávka je potvrdená. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Balík opustil sklad. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Balík prechádza vývozným colným vyhlásením v Číne, čo je bežný krok pred letom. Colnica ho nezadržiava a nejde o colnicu vašej krajiny. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Let opustil Čínu. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Medzipristátie cestou, potom ďalší let. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Pristálo tam, kde balík prechádza dovozným colným konaním. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Colný deklarant vyzdvihol zásielku do svojho skladu na preclenie. Nejde o doručenie vám. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Dovozná colnica ho kontroluje. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Po pristátí letu v prístave preclenia dovozná colnica zásielku kontroluje a ešte ju neuvoľnila. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Dovozná colnica ho prepustila. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Odovzdané v depe doručujúceho dopravcu. Nasledovať bude jeho prvý sken ("carrie" je pravopis sledovania). | "In transit" |

**Dva riadky, ktoré nič nemenia.** `Estimated departure date:` s dátumom je plán zapísaný pred letom, nie sken: Peek ho vynecháva. `Flight delayed.` (`航班延误`) znamená meškanie letu: Peek ponechá stav predchádzajúceho riadku.

**Ukazovateľ priebehu.** Sledovacia stránka 17FEIA zobrazuje aj ukazovateľ od 仓库收货 (príjem na sklad) cez 飞机起飞 (lietadlo vzlietlo) a 飞机落地 (lietadlo pristálo) až po 成功签收 (podpísané). Peek ukazovateľ nekopíruje, ale riadok označený 成功签收 zobrazuje ako "Delivered".

**Riadky doručujúceho dopravcu.** Po odovzdaní môže sledovanie 17FEIA posielať ďalej skeny doručujúceho dopravcu označené 运输途中 (na ceste), jeho slovami a s jeho miestom, napríklad `The international shipment has been processed in the export parcel center` od DHL. Peek ich číta podľa slov: príjem zostáva "In transit", kým výjazd na doručenie alebo doručenie posunie stav ďalej.

**Prečo časy vyzerajú poprehadzane.** Skladové kroky v Číne sú v pekingskom čase (UTC+8), v zime o 8 hodín pred Londýnom a o 13 hodín pred New Yorkom. Skeny doručujúceho dopravcu sú v miestnom čase. Riadky letu a colnice neuvádzajú miesto a časové pásmo, ktoré im 17FEIA priraďuje, nie je vždy ich skutočné. Riaďte sa poradím riadkov.

## Kto doručuje balíky 17FEIA

Po dovoznom colnom konaní odovzdá 17FEIA balík dopravcovi, ktorý ho doručí k vám. Na webe [17feia.com](https://www.17feia.com/) inzeruje 17FEIA doručenie už od 7 dní v Európe, 6 dní v Spojenom kráľovstve a 12 dní v USA.

**Čo ukazuje kód Peeku.** Peek pozná tri názvy, ktoré 17FEIA dáva svojim partnerom: DPD-DE pre [DPD Germany](carrier:dpd-de), DE-DHL pre [DHL](carrier:dhl) v Nemecku a FEDEX-GROUND pre [FedEx](carrier:fedex). Zo záznamu 17FEIA číta päť destinácií: Nemecko, Francúzsko, Holandsko, Poľsko a Spojené štáty. Jedna história v kóde Peeku ukazuje, ako DHL v Nemecku preberá balík smerujúci do Francúzska, aby ho odovzdalo spoločnosti, ktorá tam doručuje.

**Neúspešné doručenie.** Pokusy a vyzdvihnutie sa riadia pravidlami doručujúceho dopravcu: spýtajte sa ho s jeho vlastným číslom. Pozrite si [neúspešné doručenie](guide:missed-delivery).

**Clo v EÚ.** Tovar kúpený online mimo EÚ podlieha od 1. júla 2026 clu €3 za položku pri balíkoch v hodnote do €150 a od 1. novembra 2026 únijnému manipulačnému poplatku €2 za položku bez ohľadu na hodnotu. Položkou je tovar s rovnakým colným zaradením, opisom a tam, kde sa vyžaduje, pôvodom. Peek nemohol overiť, ako sa tieto poplatky účtujú pri balíku 17FEIA: spýtajte sa predajcu alebo svojej preposielacej služby, či ich vaša cena zahŕňala. Inde záleží na vašej krajine. Kým dovozná colnica zásielku kontroluje a neuvoľnila ju, v zázname 17FEIA stojí `Customs inspection in Progress, Release Pending.` Pozrite si [balíky zadržané na colnici](guide:customs) a pred platbou po SMS alebo e-maile [podvodné SMS o doručení](guide:delivery-scam-texts).

## Balík 17FEIA sa neaktualizuje, stratil sa alebo sa vrátil

17FEIA pracuje pre toho, kto zásielku objednal: predajcu alebo preposielaciu službu, ktorú ste použili. Pri oneskorenom, stratenom, poškodenom alebo vrátenom balíku kontaktujte najprv ich.

**Číslo sa nenašlo.** Pri čísle, ktoré nepozná, sledovanie 17FEIA neukazuje žiadny postup. Balík ukazuje "Waiting for 17FEIA" a Peek pokračuje v kontrole. Ak 17FEIA číslo stále nepozná ani o dva dni neskôr a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. Skontrolujte číslo podľa správy o odoslaní: FEI, dve písmená, desať číslic, YQ.

**Zaseknuté na `The order has information pending customer confirmation.`** Ak ste použili preposielaciu službu, skontrolujte tam svoj účet alebo správy. Inak sa spýtajte predajcu.

**Ticho po odlete.** Po `Flight has departed.` nemusí byť niekoľko dní nič nové. Po štyroch dňoch bez nového riadku Peek balík označí dňom tohto riadku ("No tracking update since Mon 12 Oct"). Pozrite si [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating) a [sledovanie balíkov z Číny](guide:tracking-from-china).

**Doručené, ale nič neprišlo.** Skontrolujte okolie svojho domova a spýtajte sa susedov, potom doručujúceho dopravcu a predajcu. Pozrite si [doručené, ale nedostané](guide:delivered-not-received).

**Stratené alebo vrátené.** Požiadajte predajcu alebo preposielaciu službu o vrátenie peňazí alebo nový balík. Pozrite si [stratené balíky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt a zákaznícka podpora 17FEIA

Na webe [17feia.com](https://www.17feia.com/) uvádza 17FEIA (k 23. decembru 2026) telefón `400-880-9976`, čínske servisné číslo, e-mail `info@17feia.com` a adresu kancelárie v Šanghaji: `上海市闵行区中春路7001号明谷科技园G栋7层`. Ohľadom objednávky sa obráťte na predajcu alebo preposielaciu službu, ktorá zásielku objednala: oni sú zákazníkmi 17FEIA. Ohľadom doručenia sa obráťte na doručujúceho dopravcu.

## Sledujte balík 17FEIA s Peekom

[Peek](/) okamžite určí 17FEIA podľa čísla FEI…YQ ("Detected carrier"): žiadny iný dopravca, ktorého Peek sleduje, tento tvar nepoužíva. Funguje aj odkaz na sledovaciu stránku 17FEIA s číslom za `orderNumber=`. Nie je potrebné PSČ ani účet.

Akékoľvek iné číslo, napríklad od doručujúceho dopravcu, aj tak vložte: Peek sleduje viac ako 5 500 dopravcov. Keď tvar zodpovedá viacerým dopravcom, no žiadnemu s istotou, Peek zobrazí "Checking tracking services…", kým sa pýta okolo; keď nezodpovedá žiadnemu, Peek ho dohľadá, len čo ho pridáte. Ak chcete dopravcu nastaviť sami, ťuknite na "Change" a vyhľadajte 17FEIA, Feia alebo 一起飞, alebo použite "Change carrier" na balíku, ktorý ste už pridali. Peek sa 17FEIA pýta len na čísla zložené z FEI, dvoch písmen, desiatich číslic a dvoch písmen: pri inom čísle riadok hovorí, že 17FEIA "doesn’t issue numbers like this one".

Peek zobrazuje stav, každý riadok v angličtine 17FEIA s jeho miestom, kde ho uvádza, a cieľovú krajinu. Skladové kroky číta v pekingskom čase a skeny doručujúceho dopravcu v miestnom čase ich miesta a zobrazuje časy v časovom pásme vášho zariadenia. Riadky letu a colnice neuvádzajú miesto, takže Peek preberá hodiny okolitých riadkov: pekingský čas, kým riadok neuvedie, že let priletel, potom hodiny doručujúceho dopravcu, ak 17FEIA posiela ďalej jeho skeny, inak hodiny vašej krajiny. Tieto časy sa môžu o niekoľko hodín líšiť. Peek vynecháva ukazovateľ priebehu, krajinu pôvodu, PSČ a hmotnosť. 17FEIA neposkytuje očakávaný dátum doručenia, názov služby, údaje odosielateľa či príjemcu ani doklad o doručení.

Keď 17FEIA uvedie DPD Germany, DHL alebo FedEx s číslom v tvare tohto dopravcu, karta balíka to oznámi (napríklad "Delivery with DPD Germany") a uvedie toto číslo za číslom 17FEIA. Kým má tento dopravca iba ohlásenie balíka bez vlastného skenu, karta namiesto toho zobrazuje "Announced to …, not received yet". Len čo tento dopravca ukáže sken aspoň taký čerstvý ako najnovší od 17FEIA, Peek balík sleduje tam a zachová históriu 17FEIA. Keď sledovanie 17FEIA nie je dostupné, Peek sa namiesto toho pýta sledovacích služieb a zobrazuje ich históriu ich slovami.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď balík ide do rozvozu, kým odpovedá vlastné sledovanie 17FEIA (len cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez noviniek pri "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať pri "Every scan", "Important steps" alebo "Delivery only"; "Important steps" zahŕňa colnicu v prístave preclenia, nie vývozné colné vyhlásenie v Číne. Peek nemôže za vás kontaktovať 17FEIA, predajcu ani vašu preposielaciu službu.

## Otázky k sledovaniu 17FEIA

### Čo je 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) je čínska cezhraničná logistická spoločnosť, ktorá prijíma balíky vo svojich skladoch v Šen-čene alebo Šanghaji, ich posiela do zahraničia letecky alebo kamiónom a po dovoznom colnom konaní ich odovzdáva miestnemu dopravcovi. Jej nákladné listy majú 17 znakov: `FEI`, dve písmená, desať číslic a `YQ`.

### Kde môžem sledovať číslo FEI…YQ?

Vložte celé 17-znakové číslo `FEI…YQ` (alebo odkaz na `17feia.com` s `orderNumber=`) do poľa vyššie v Peeku, ktorý 17FEIA okamžite rozpozná, alebo ho vyhľadajte priamo na www.17feia.com.

### Čo znamená "Arrived at delivery hub，Awaiting carrie scan." v sledovaní 17FEIA?

Dovozné colné konanie je hotové a 17FEIA odovzdala balík v depe miestneho doručujúceho dopravcu ("carrie" je pravopis 17FEIA), kde čaká na prvý sken tohto dopravcu. Len čo ho miestny dopravca naskenuje, jeho sledovanie sa môže aktualizovať skôr než u 17FEIA.

### Kto doručuje balíky 17FEIA po colnici?

Miestny dopravca, ktorému 17FEIA odovzdá balík po dovoznom preclení. Kód Peeku rozpozná odovzdania dopravcom DPD Germany (`DPD-DE`), DHL v Nemecku (`DE-DHL`) a FedEx (`FEDEX-GROUND`), ak záznam 17FEIA obsahuje tohto dopravcu a číslo; inak sa spýtajte predajcu alebo preposielacej služby.

### Koho kontaktovať, ak môj balík 17FEIA uviazol alebo chýba?

Kontaktujte predajcu alebo preposielaciu službu, ktorá zásielku objednala: oni sú zákazníkom 17FEIA (na svojom webe uvádza telefón `400-880-9976` a e-mail `info@17feia.com`). Len čo balík naskenoval miestny dopravca, obráťte sa ohľadom doručenia na neho.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za položku do €150 od 1. júla 2026, únijný manipulačný poplatok €2 od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za položku bez ohľadu na hodnotu, čo je položka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla a odlety zo Šen-čenu, sledovanie a odkaz, štítky, riadky a kroky (vrátane colnej kontroly), ukazovateľ priebehu, sklady, hodiny, partneri, destinácie, čo Peek číta, odovzdanie
:::
