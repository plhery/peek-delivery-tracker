---
title: Sledovanie HuaHan Logistics: čísla HHW…YQ a kto doručuje
description: Sleduj zásielku HuaHan Logistics (华翰物流) z Číny: ako vyzerá číslo HHW…YQ, čo znamenajú skeny a ako zistiť, kto ju doručuje v tvojej krajine.
slug: huahan-sledovanie-zasielok
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, aj HuaHan Express alebo 华翰速递) je čínsky dopravca, ktorý posiela zásielky letecky z Číny a v cieľovej krajine ich odovzdáva miestnemu dopravcovi, ktorý ich doručí. Ak obchod poslal tvoju objednávku cez HuaHan, hľadaj číslo začínajúce na HHW a končiace na YQ a vlož ho do poľa vyššie. Vlastný sledovač HuaHan je na jeho webe hh-exp.cn a dokáže pomenovať dopravcu, ktorý doručuje pri tebe, spolu s číslom tohto dopravcu pre tvoju zásielku.

## Sledovacie číslo HuaHan: ako vyzerá

Peek pozná nákladné listy HuaHan ako HHW, dve písmená, desať číslic a YQ, spolu 17 znakov. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, dve písmená, desať číslic a YQ: nákladný list HuaHan. |
| `HHWCN482910573YQ` | Iba deväť číslic: nie je to rozloženie HuaHan. Skontroluj, či nechýba číslica. |
| `WNBAA4829105736YQ` | Tiež končí na YQ, ale začína na WNB: číslo [WanbExpress](carrier:wanbexpress). |
| `JXCAA4829105736YQ` | JXC na začiatku: číslo [Juxi Express](carrier:juxi-express). |

Mnohí čínski špeditéri zakončujú svoje nákladné listy písmenami YQ, každý s vlastnými písmenami na začiatku: práve HHW označuje HuaHan a žiadny iný dopravca v katalógu Peek ho nepoužíva. Na medzerách, pomlčkách a malých písmenách pri vkladaní čísla do Peek nezáleží.

**Kde ho nájsť.** Obchod uvedie číslo v e-maile o odoslaní alebo na stránke tvojej objednávky. Ak ho nevieš nájsť, pozri si [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Druhé číslo.** Sledovač HuaHan môže ukázať aj vlastné číslo miestneho dopravcu pre zásielku. HuaHan občas pridáva príponu za podčiarkovníkom, ktorú číslo dopravcu nemá: vynechaj ju, keď číslo hľadáš na stránke toho dopravcu.

## Vysvetlenie stavov sledovania HuaHan

Sledovač HuaHan uvádza každý sken s časom, textom a miestom, najnovšie ako prvé. Jeho vlastné skeny sú po anglicky, niektoré s čínštinou na začiatku. Tu sú v poradí, v akom ich uvádza kód Peek:

| HuaHan píše | Čo to znamená pre teba | Peek zobrazuje |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Obchod poslal HuaHan údaje o zásielke. HuaHan ešte zásielku nemá. | „Label created“ |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | Zásielku má stredisko HuaHan v Číne: v históriách v kóde Peek v Šen-čene. | „Received by carrier“ |
| `快件操作完成 Shipment departed from facility` | Spracované a na ceste z tohto strediska. | „In transit“ |
| `Transfer to Origin airport` | Na ceste na letisko. | „In transit“ |
| `Export customs clearance completed` | Vývozné colné konanie pri odchode je hotové. Nie je to colnica tvojej krajiny. | „In transit“ |
| `Departed from airport of Origin` | Let odletel. | „In transit“ |
| `Import Customs clearance started` | Zásielku má colnica v cieľovej krajine. | „At customs“ |
| `Arrived at destination airport` | Let pristál v cieľovej krajine. | „In transit“ |
| `Import Customs clearance completed` | Dovozná colnica ju prepustila. | „In transit“ |
| `Has been given to local carrier` | HuaHan ju odovzdal dopravcovi, ktorý ju doručí. Nasledujú vlastné riadky toho dopravcu. | „In transit“ |

**Riadky miestneho dopravcu.** Po odovzdaní sledovač HuaHan posúva skeny miestneho dopravcu. Peek ich číta podľa kódu HuaHan pre daný krok, ak existuje, alebo podľa ich znenia. Znenia, s ktorými sa kód Peek stretol a pripisuje ich tomu dopravcovi:

| Po odovzdaní | Čo to znamená pre teba | Peek zobrazuje |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Miestny dopravca má zásielku. | „In transit“ |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | V sklade alebo triediacom centre miestneho dopravcu, prípadne tam stále je. | „In transit“ |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | V uzle miestneho dopravcu v Maďarsku, potom v pohybe medzi jeho uzlami. | „In transit“ |
| `In Transit, Picked Up` (nasledované nemeckým `Einrollung` od DPD), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | V doručovacom depe DPD: jeho sken príchodu tam, nie vyzdvihnutie od teba, potom sken za každý deň čakania tam. | „In transit“ |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Na doručovacej trase. | „Out for delivery“ |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Na doručovacej trase, slovami kuriéra [Sameday](carrier:sameday) v Rumunsku a Bulharsku. | „Out for delivery“ |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD sa ju pokúsilo doručiť a nepodarilo sa. S dlhším riadkom putuje zásielka na výdajné miesto. | „Delivery attempted“ |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Po tom pokuse DPD uložilo zásielku na výdajnom mieste na vyzdvihnutie. | „Ready for pickup“ |
| `The parcel has been successfully delivered.` | Doručené. | „Delivered“ |

HuaHan zaraďuje skeny miestneho dopravcu pre doručovanie, výdajné miesto a doručenie pod vlastné kódy a Peek ich zobrazuje ako „Out for delivery“, „Ready for pickup“ alebo „Delivered“, pokiaľ slová nepomenúvajú iný krok: HuaHan dáva pod svoj kód pre doručovanie aj odchod USPS z distribučného centra.

**Dva riadky, ktoré mätú ľudí.** `We will pick up your parcel from the sender soon.` sa môže objaviť na začiatku, ešte skôr než HuaHan zásielku prijme v Číne: je to oznámenie miestneho dopravcu, že bol o zásielke informovaný, nie vyzdvihnutie od teba. Peek zobrazuje „Label created“. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` je záznam toho dopravcu o presmerovaní, o ktoré si požiadal, tiež zapísaný, kým je zásielka ešte v Číne. Ničím nepohne a Peek mu nedáva vlastný stav.

**Údaje, nie skeny.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, niekedy bez bodky na konci, je záznam DHL o údajoch zásielky pre posledný úsek, posunutý predtým, než HuaHan má zásielku v Číne, alebo po jej odchode odtiaľ. `货物电子信息已经收到` (prijaté elektronické údaje o tovare) po čínsky sú údaje objednávky a môžu prísť až po tom, čo HuaHan zásielku má. Ani jedno nie je pohyb: Peek zobrazí „Label created“ alebo ponechá stav, ktorý zásielka už mala.

**Jeden sken, dva riadky.** Sledovač HuaHan môže vypísať jeden zo skenov miestneho dopravcu dvakrát v rovnakom čase: slovami toho dopravcu s miestom, a bez miesta všeobecnými slovami HuaHan, ako napríklad `Delivered, Parcel was delivered successfully`. Peek necháva riadok s miestom.

**Poštou.** HuaHan môže poslať zásielku aj cez China Post. Jeho sledovač potom posúva skeny China Post po čínsky s úradom v 【】 a neskôr skeny cieľovej pošty tak, ako ich China Post kopíruje. Peek ich zobrazuje po čínsky tak, ako ich HuaHan posúva:

| HuaHan posúva | Čo to znamená pre teba | Peek zobrazuje |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post má zásielku od HuaHan: odtiaľto ide poštou. | „In transit“ |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Roztriedené, príchod alebo odchod z úradu China Post v Číne, uvedeného v 【】. | „In transit“ |
| `送交出口海关` | Odovzdané vývoznej colnici v Číne. Nie je to colnica tvojej krajiny. | „At customs“ |
| `出口海关/放行` | Vývozná colnica ju uvoľnila. | „In transit“ |
| `已交承运商运输` | Odovzdané leteckej spoločnosti, ktorá ju letecky prepraví do zahraničia. | „In transit“ |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Príchod do cieľovej krajiny, do spracovateľského centra jej pošty alebo na tranzitný úrad po ceste. | „In transit“ |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Zadržané pre dovoznú colnicu tvojej krajiny; v zátvorke je uvedené, že čaká na predloženie pohraničným alebo bezpečnostným orgánom. | „At customs“ |
| `境外进口互换局留存`, `送交境外进口海关` | Podržané na výmennom úrade cieľovej pošty, potom odovzdané dovoznej colnici. | „At customs“ |
| `寄达地海关允许进口（无需缴税）` | Dovozná colnica povolila dovoz bez platby cla. | „In transit“ |
| `离开【…】处理中心`, `已到达【…】投递局` | Odchod zo spracovateľského centra v krajine uvedenej v 【】, potom príchod na doručovací úrad. | „In transit“ |

**Cez Landmark Global.** Pri niektorých zásielkach sledovač HuaHan prenáša riadky [Landmark Global](carrier:landmark-global) v angličtine. Prvé dva prídu skôr, než HuaHan má zásielku v Číne; ostatné nasledujú po odovzdaní Landmark Global do siete [bpost](carrier:bpost), ktorá doručuje:

| HuaHan prenáša | Čo to znamená pre teba | Peek zobrazuje |
| --- | --- | --- |
| `Shipment Data Uploaded` | Záznam Landmark Global o údajoch odosielateľa. Nie je to pohyb. | „Label created“ |
| `Processed` | Spracovanie Landmark Global v tej istej minúte ako tento záznam. Nie je to prijatie zásielky: len oznámenie a Peek ponecháva predchádzajúcu fázu. | Predchádzajúca fáza |
| `Incoming scan at facility` | Depo má zásielku po odovzdaní do siete bpost. | „In transit“ |
| `Outgoing scan at facility` | Opustila to depo. Doručovacia trasa môže byť ešte niekoľko dní ďaleko. | „In transit“ |
| `Out for delivery (On the way)` | Na doručovacej trase. | „Out for delivery“ |
| `Delivery attempt (Delivery not possible)` | Doručovacia trasa, ktorá ju nedoručila. | „Delivery attempted“ |

HuaHan zaraďuje `Outgoing scan at facility` pod svoj kód pre doručovanie, ale slová označujú odchod z depa, takže Peek zobrazuje „In transit“.

## Kto doručuje zásielky HuaHan

Po `Has been given to local carrier` doručuje zásielku dopravca v cieľovej krajine a sledovač HuaHan ho dokáže pomenovať a uviesť jeho číslo.

**Čo ukazuje kód Peek.** Jedna história HuaHan ukazuje doručovanie cez Sameday: jej riadok pre doručovanie odkazuje na aplikáciu SAMEDAY. Kód Peek tiež očakáva od HuaHan čísla [USPS](carrier:usps): keď HuaHan dá dlhý čiarový kód štítku USPS, Peek z neho ponechá vlastné sledovacie číslo USPS. Pre posledný úsek niektorých zásielok je objednané [DHL](carrier:dhl): dátový riadok citovaný vyššie je jeho záznamom údajov odosielateľa. Časť doručuje DPD: jeho skeny depa, ako `In Transit, Scanned By DPD At parcel delivery centre.`, sú v tabuľke vyššie. Pre posledný úsek iných je ohlásený [CTT Express](carrier:ctt-express): sledovač HuaHan posúva jeho oznámenie `Pendiente de recepción en CTT Express` („čaká na prijatie v CTT Express“) minúty po skene príchodu HuaHan v Číne podľa madridského času a Peek zobrazuje „Label created“. Iné idú cez [Landmark Global](carrier:landmark-global): sledovač HuaHan prenáša jeho riadky od záznamu údajov odosielateľa po doručovaciu trasu a po odovzdaní Landmark Global doručuje sieť bpost (pozri „Cez Landmark Global“ vyššie). Okrem týchto kód neviaže žiadneho dopravcu na žiadnu krajinu: Peek sa riadi tým, ktorého HuaHan uvádza pre tvoju zásielku.

**Pokusy o doručenie a vyzdvihnutie.** Pokusy, oznámenia aj to, kde a ako dlho zmeškaná zásielka čaká, sa riadia pravidlami miestneho dopravcu: požiadaj tohto dopravcu s jeho číslom o zmenu doručenia. Pozri [zmeškané doručenie](guide:missed-delivery) a [nevyzdvihnuté zásielky](guide:uncollected-parcel).

**Clo v EÚ.** Na tovar kúpený online mimo EÚ sa vzťahuje clo €3 za položku pri zásielkach v hodnote do €150 od 1. júla 2026 a manipulačný poplatok EÚ €2 za položku bez ohľadu na hodnotu od 1. novembra 2026. Položkou je tovar zdieľajúci colné zatriedenie, popis a tam, kde sa vyžaduje, pôvod. Peek nemohol overiť, či ich HuaHan účtuje predajcovi vopred: opýtaj sa obchodu, či ich tvoja cena zahŕňala. Inde závisí to, čo dlhuješ, od tvojej krajiny. Pozri [zásielky zadržané na colnici](guide:customs).

## Zásielka HuaHan neprichádza alebo sledovanie stojí

**Číslo sa nenašlo.** Keď HuaHan nemá o čísle žiadny záznam, jeho sledovač odpovie 没有找到记录 („žiadny záznam sa nenašiel“) a Peek zobrazí „Waiting for HuaHan Logistics“ a kontroluje ďalej. Ak HuaHan číslo nepozná ani o dva dni neskôr a nič iné naň neodpovedalo, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“. Skontroluj číslo podľa správy predajcu znak po znaku: HHW, dve písmená, desať číslic, YQ. Ak po niekoľkých dňoch nič nepríde, opýtaj sa predajcu, či bola zásielka naozaj odoslaná.

**Zaseknuté na `Shipment information received`.** Obchod objednal prepravu, ale HuaHan zásielku ešte nenaskenoval. Opýtaj sa obchodu, kedy zásielku odovzdal.

**Zaseknuté na `Import Customs clearance started`.** Zásielku má colnica v tvojej krajine. Ak ťa požiadajú zaplatiť dovozné poplatky, pozri [zásielky zadržané na colnici](guide:customs); ak tam zostáva dlho, povedz to predajcovi.

**Nič po `Has been given to local carrier`.** Miestny dopravca má zásielku a jeho vlastné sledovanie môže byť pred HuaHan. Nájdi jeho názov a číslo na sledovači HuaHan alebo na karte zásielky v Peek, keď Peek tohto dopravcu pozná, prípadne sa opýtaj predajcu, ktorý dopravca doručuje.

**Žiadna aktualizácia celé dni.** Keď zásielka stále na ceste nemá štyri dni nový sken, Peek ju označí dňom jej posledného skenu („No tracking update since Mon 12 Oct“) a poznamená, že zásielky pri dlhých letoch, na colnici či cez víkend často stíchnu; po troch týždňoch bez noviniek odporúča opýtať sa radšej predajcu. Pozri [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating) a [sledovanie zásielok z Číny](guide:tracking-from-china).

**Doručené, ale nič neprišlo.** Skontroluj, kde ju zanechali, a opýtaj sa susedov, potom miestneho dopravcu a predajcu. Pozri [doručené, ale neobdržané](guide:delivered-not-received).

**Stratené alebo vrátené.** Zásielku u HuaHan objednal predajca, takže o vrátenie peňazí alebo novú zásielku treba požiadať predajcu alebo trhovisko. Pozri [stratené zásielky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontaktné číslo a zákaznícky servis HuaHan

Na svojom webe ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) uvádza HuaHan horúcu linku v **Číne**, `400-015-6080`, bez zverejnených prevádzkových hodín, a svoje sídlo v Šen-čene; neuvádza žiadny podporný e-mail pre príjemcov. Zásielku u HuaHan objednal predajca a jeho sa treba pýtať na objednávku, prípadne trhovisko, ak predajca neodpovedá. Ohľadom samotného doručenia sa pýtaj miestneho dopravcu.

## Sleduj zásielku HuaHan s Peek

[Peek](/) okamžite rozpozná HuaHan Logistics podľa čísla HHW…YQ („Detected carrier“) a pýta sa sledovača HuaHan iba týmto celým číslom: netreba účet, PSČ ani telefónne číslo. Pre číslo objednávky požiadaj predajcu o nákladný list HHW…YQ. Ak máš len číslo miestneho dopravcu, vlož namiesto neho to: Peek sleduje viac ako 4 500 dopravcov.

Peek zobrazuje stav, každý sken s jeho miestom a cieľovú krajinu zo záznamu HuaHan. Sledovač HuaHan vypisuje časy bez časového pásma. Vlastné skeny HuaHan číta Peek podľa hodín ich miesta alebo úseku, na ktorom zásielka bola: pekingský čas v Číne. Skeny miestneho dopravcu po `Has been given to local carrier` sa čítajú podľa hodín tvojej krajiny, keď má jedno časové pásmo. Každý čas sa zobrazuje v časovom pásme tvojho zariadenia. HuaHan neuvádza očakávaný dátum doručenia ani hmotnosť, takže Peek nezobrazuje ani jedno.

Keď HuaHan uvedie miestneho dopravcu, ktorého Peek pozná, s číslom v tvare tohto dopravcu, karta zásielky to uvedie (napríklad „Delivery with USPS“ alebo „Announced to USPS, not received yet“, kým má tento dopravca iba avízo zásielky bez vlastného skenu) a vypíše číslo toho dopravcu za číslom HuaHan. Peek sa potom spýta aj toho dopravcu. Ak HuaHan uvedie poštové podacie číslo (dve písmená, deväť číslic, dve písmená) a žiadneho dopravcu, ktorého Peek pozná, Peek sa spýta pošty cieľovej krajiny; pri inom čísle jedného dopravcu, na ktorého ukazuje jeho tvar. Akonáhle tento dopravca zobrazí sken aspoň taký čerstvý ako najnovší od HuaHan, Peek sleduje zásielku tam a ponechá históriu HuaHan. Ak HuaHan neuvedie žiadne číslo miestneho dopravcu, Peek zostáva pri sledovači HuaHan, ktorý ďalej posúva skeny tohto dopravcu.

Keď sledovač HuaHan nie je dostupný, Peek sa namiesto neho pýta sledovacích služieb a zobrazuje históriu, ktorú majú, ich slovami.

Kým máš zásielku otvorenú alebo v deň jej doručenia so zapnutými upozorneniami, Peek kontroluje až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď zásielka vychádza na doručenie (každých 5, keď kontrola otvára prehliadač), kým vlastný sledovač HuaHan odpovedá; inak každú hodinu. Cez sledovacie služby je to každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň doručenia za rovnakej podmienky. Keď doručenie prevezme iný dopravca, Peek sleduje tempo toho dopravcu. Po dvoch dňoch bez správ (12 hodinách, kým zásielka stále zobrazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže ťa upozorňovať na „Every scan“, „Important steps“ alebo „Delivery only“. „Important steps“ pokrýva `Import Customs clearance started`, colné skeny China Post, ktoré HuaHan posúva po čínsky pre zásielku poslanú poštou (ako `送交出口海关` a `送交境外进口海关`), doručovaciu trasu, výdajné miesto a doručenie, nie lety ani vlastné vývozné colné skeny HuaHan: vývozné colné konanie cestou na letisko, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, je rutinný krok pred letom a Peek ho zobrazuje ako „In transit“. Peek nemôže za teba kontaktovať HuaHan ani predajcu.

## Otázky k sledovaniu HuaHan

### Čo je HuaHan Logistics (华翰物流)?

Čínsky dopravca, nazývaný aj HuaHan Express alebo 华翰速递, ktorý posiela zásielky do zahraničia. V históriách, ktoré uchováva kód Peek, začínajú jeho skeny v stredisku v Šen-čene, sledujú let a colnicu a končia skenmi miestneho dopravcu, ktorý doručuje v cieľovej krajine.

### Kde môžem sledovať zásielku HuaHan?

V poli vyššie alebo na vlastnom sledovači HuaHan na hh-exp.cn. Tento sledovač ťa najprv požiada prejsť overením: klikaním v poradí alebo jednoduchým súčtom. Použi celé číslo HHW…YQ.

### Čo znamená „Has been given to local carrier“ pri sledovaní HuaHan?

Dovozná colnica prepustila zásielku a HuaHan ju odovzdal dopravcovi, ktorý ju doručuje v tvojej krajine. Skeny tohto dopravcu nasledujú v histórii HuaHan.

### Kto doručuje zásielky HuaHan v mojej krajine?

Miestny dopravca, ktorého sledovač HuaHan dokáže pomenovať spolu s jeho číslom pre zásielku. Kód Peek ukazuje Sameday v jednej histórii a skeny depa DPD, číta čísla USPS, obsahuje údaje DHL a oznámenie CTT Express pre posledný úsek niektorých zásielok a pre iné číta riadky Landmark Global s doručením sieťou bpost po odovzdaní: skontroluj sledovač HuaHan alebo sa opýtaj predajcu.

### Koho kontaktovať ohľadom chýbajúcej zásielky HuaHan?

Predajcu, u ktorého si objednal: ten zásielku objednal u HuaHan. Vlastná horúca linka HuaHan je v Číne (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 clo za položku do €150 od 1. júla 2026, €2 manipulačný poplatok EÚ od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za položku bez ohľadu na hodnotu, čo je položka
- [HuaHan Express: 联系我们 (kontakt, po čínsky)](https://www.hh-exp.com/lxwm) – sídlo v Šen-čene a oficiálna horúca linka 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla HHW, sledovač a jeho kontrola súčtom, znenia skenov, kódy a ich fázy, preposielané skeny miestneho dopravcu a duplicitné riadky, znenie Sameday, skeny depa DPD, pokusy a výdajné miesto, oznámenie CTT Express, skeny China Post a cieľovej pošty po čínsky na poštovej linke a ich fázy, prenášané riadky Landmark Global, odovzdanie do siete bpost a ich fázy, názov a číslo miestneho dopravcu s príponou za podčiarkovníkom a čiarové kódy USPS, hodiny, cieľová krajina, žiadny dátum doručenia ani hmotnosť, odovzdanie
:::
