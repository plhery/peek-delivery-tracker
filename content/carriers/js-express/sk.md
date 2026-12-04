---
title: JS Express sledovanie: čísla JSE…YQ, skeny a doručenie
description: Sledujte zásielku JS Express (急速国际) z Číny: ako vyzerá číslo JSE…YQ, čo znamenajú jednotlivé skeny a kto doručuje v USA, Kanade aj Európe.
slug: js-express-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, aj JS EXP) je čínska logistická spoločnosť pre cezhraničné e-shopy, ktorú v Su-čou prevádzkuje 急创速供应链管理（苏州）有限公司. Ak obchod poslal vašu objednávku cez JS Express, číslo sa začína na JSE a končí na YQ: vložte ho do poľa vyššie. JS Express vyvezie zásielku z Číny a kuriér vo vašej krajine ju doručí: história ukazuje USPS, GOFO alebo SpeedX v USA, Straightship v Kanade, Yodel v Spojenom kráľovstve, DHL, iMile alebo J&T Express v Nemecku, Colissimo vo Francúzsku a CTT Express v Španielsku, a na niektorých linkách FedEx.

## Sledovacie číslo JS Express: ako vyzerá

Nákladné listy JS Express tvoria znaky JSE, dve písmená, desať číslic a YQ — spolu 17 znakov. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, dve písmená, desať číslic a YQ: nákladný list JS Express. |
| `JSEAA000000000YQ` | Len deväť číslic: nie je to tvar JS Express. Skontrolujte, či nechýba číslica. |
| `JXCAA0000000000YQ` | Tiež sa končí na YQ, ale začína sa na JXC: číslo [Juxi Express](carrier:juxi-express). |

Iní čínski zasielatelia používajú rovnakú štruktúru s vlastnými začiatočnými písmenami: FEI pre 17FEIA, WNB pre WanbExpress, SFC pre SFC, CJP pre CJ Packet. JSE označuje JS Express. Medzery a malé písmená v Peeku nezavážia. Nulu zadanú na mieste druhého z dvoch písmen číta ako O a písmeno O medzi desiatimi číslicami ako nulu. Sledovač JS Express potrebuje celé číslo: jeho časť nič nenájde.

**Kde ho nájsť.** Obchod číslo posiela v e-maile o odoslaní alebo ho uvádza na stránke objednávky. JS Express uvádza, že úzko spolupracuje s Amazon, Walmart, Shopify, eBay, AliExpress, Wish a Shopee. Ak ho neviete nájsť, pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Žiadny odkaz na zdieľanie.** Sledovacie stránky JS Express prijímajú číslo cez formulár, takže žiadny odkaz neotvorí jednu zásielku: skopírujte číslo. Anglická stránka „Express Query“ odpovedá okamžite; čínska najprv žiada obrázkový kód (验证码).

## Vysvetlenie stavov sledovania JS Express

Stránka JS Express uvádza každý sken ako čas, miesto v 【zátvorkách】 a text, od najnovších s „Latest“ navrchu. Texty sú väčšinou v angličtine. V poradí, v akom ich zásielka dostáva:

| JS Express píše | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Obchod poslal JS Express údaje objednávky. JS Express ešte zásielku nemá. | „Label created“ |
| `PRE-ADVICE` | Partner má údaje o zásielke skôr, než ju má sklad JS Express. | Štádium, ktoré zásielka už mala |
| `Item has been collected` | Sklad JS Express v Číne má zásielku: prvý skutočný sken. | „Received by carrier“ |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Vytriedené v JS Express v Číne. | „In transit“ |
| `Domestic allocation has begun`, `Under domestic allocation` | Stále v sklade JS Express v Číne po triedení a pred odchodom. | „In transit“ |
| `Waybill Generated for` | Kuriér vo vašej krajine vytvoril svoj nákladný list, kým zásielka je ešte v sklade JS Express v Číne. | „Label created“ alebo štádium, ktoré zásielka už mala, zvyčajne „In transit“ |
| `Arrive at transit center` | V tranzitnom centre JS Express v Číne medzi triedením a odchodom. | „In transit“ |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Na ceste von, potom na letisku v Číne. | „In transit“ |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Na niektorých linkách medzi predchádzajúcimi dvoma: exportné centrum v Číne vytriedi a zabalí zásielku, potom dorazí do prístavu odchodu z Číny. | „In transit“ |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Zariadenie v Číne zásielku odváži a zmeria a pošle ďalej na linku, ktorá ju prepraví lietadlom. | „In transit“ |
| `Start on-site transportation and shipment` | Na letisku v Číne po príjazde: začala sa manipulácia na mieste pred prepustením čínskou vývoznou colnicou. | „In transit“ |
| `Released From Export Customs` | Čínska vývozná colnica je hotová. Nie colnica vašej krajiny. | „In transit“ |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Let odletel, niekedy s medzipristátím a nadväzujúcim letom. | „In transit“ |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Pristálo vo vašej krajine. NOA je hlásenie pozemnej obsluhy letiska o prílete. | „In transit“ |
| `The customs clearance agent is queuing up to pick up the goods` | Colný zástupca vo vašej krajine čaká v rade na nákladnom termináli letiska na vyzdvihnutie zásielky: zatiaľ ju nemá ani zástupca, ani colnica. | „In transit“ |
| `The customs clearance agent has picked up the goods` | Zástupca vyzdvihol zásielku z nákladného terminálu na dovozné colné konanie. | „At customs“ |
| `The goods have been picked up abroad` | Zástupca vo vašej krajine prevzal zásielku z letiska. Nie je to nový zber od predajcu. | „In transit“ |
| `Customs clearance agent received the shipment in destnation country.` | Colný zástupca vo vašej krajine prevzal zásielku po lete na dovozné colné konanie. „destnation“ je vlastný pravopis JS Express. | „At customs“ |
| `Inbound to customs temporary warehouse` | V colnom sklade, čaká na dovozné colné konanie. | „At customs“ |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Colnica vašej krajiny zásielku prepustila. | „In transit“ |
| `Depart from the destination distribution center.` | Distribučné centrum vo vašej krajine posiela zásielku ďalej po colnici. | „In transit“ |
| `In transit, it's progressing through post network` | Pošta vo vašej krajine prepravuje zásielku svojou sieťou ďalej pred rozvozom. | „In transit“ |
| `collection by overseas warehouse` | Sklad JS Express vo vašej krajine prevzal zásielku po colnici. | „In transit“ |
| `Load cargo overseas`, `Vehicles depart from` | Tento sklad naloží zásielku pre kuriéra, potom vozidlo odchádza z miesta uvedeného pri skene. | „In transit“ |
| `Delivery to local courier`, `Last Mile Delivery` | Odovzdané kuriérovi, ktorý doručuje vo vašej krajine, pred jeho prvým skenom. Ešte vám nebola doručená. | „In transit“ |
| `Delivery in progress` | Na niektorých trasách: dopravca vo vašej krajine má zásielku po príchode na svoju stanicu a pred rozvozom. Napriek slovám ešte nie je na rozvoze. | „In transit“ |
| `到达待取` | Vlastný stav JS Express v čínštine: dorazilo, čaká na vyzdvihnutie. Miestom je len krajina. | „Ready for pickup“ |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | Vlastné hlásenie JS Express po neúspešnom doručení kuriérom: adresa je nejasná alebo nesprávna. Žiada vás kontaktovať miestnu pobočku, ktorej telefónne číslo uvádza stránka JS Express; Peek telefónne čísla vynecháva. | „Needs attention“ |

**Skeny kuriéra.** Po `Delivery to local courier` pokračuje história slovami kuriéra. V USA od USPS: `Accepted at USPS Origin Facility` alebo `Accepted at USPS Facility` (prvý sken, nie nová zásielka), `Out for Delivery`, `Delivered, Front Door/Porch`. Skeny SpeedX prichádzajú bez jeho názvu: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` a `Processing at Designated Facility`, všetky „In transit“. Bez mena prichádzajú aj skeny ďalšieho amerického partnera: `Arrived at Origin Hub` (prvý uzol pri letisku príletu), `Departed Destination Hub` a `Arrived At Warehouse` (sklad poslednej míle pred rozvozom), všetky „In transit“. V Kanade od Straightship `Package is received at a Straightship station`, potom `Package will be delivered before 9:00pm`, rozvoz vodiča v daný deň („Out for delivery“: nasleduje doručenie alebo pokus), a `Delivered` s mestom v zátvorkách. V Nemecku od DHL po anglicky a niekedy s bodkou na konci: `The instruction data for this shipment have been provided by the sender to DHL electronically`, záznam údajov zásielky („Label created“, alebo „In transit“, ak predtým už prišiel sken), potom `The shipment is in transit to DHL` („In transit“); malá zásielka môže dostať aj nemecké `Die Sendung wurde im Briefzentrum bearbeitet.` z listového centra DHL („In transit“). Vodič iMile môže ukončiť trasu hlásením `Route not completed` („Delivery attempted“). Skeny J&T Express Germany chodia po nemecky s miestami v zátvorkách 【】: `【】【】Ihr Sendung wurde abgeholt.` je prvý sken pri prevzatí po lete a colnici; nasledujú `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (opustila jedno miesto smerom k ďalšiemu) a `【】Die Sendung ist bei【】 angekommen.` (v uzle alebo doručovacom depe pred rozvozom), všetky „In transit“. Kde doručuje FedEx, `Shipment information sent to FedEx` je jeho štítok zapísaný ešte pred prijatím zásielky v sklade JS Express („Label created“); nasledujú `Arrived at FedEx location`, `Left FedEx origin facility` a `On the way` („In transit“). V Maďarsku nasledujú skeny kuriéra `Arrived to HU HUB`, `Linehaul Transit` (preprava z uzla do triediaceho centra) a `Shipment arrived to sorting centre / Shipment in the sorting centre`, všetky „In transit“. V Španielsku znamená španielske `Enviado` od CTT Express, že zásielku po prijatí poslal ďalej pred rozvozom („In transit“).

**Kuriér bez mena.** Na niektorých linkách JS Express preposiela skeny doručujúceho kuriéra veľkými písmenami bez uvedenia kuriéra či jeho krajiny. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` a `SHIPMENT PROCESSED` znamenajú prijatie zásielky v uzle kuriéra a `DEPARTED FROM DEPOT` jej odchod smerom k doručovaciemu depu, všetky „In transit“. `RECEIVED AT LOCAL DEPOT` je toto depo pred každým rozvozom a opäť po neúspešnom pokuse: vlastné depo kuriéra, nie výdajné miesto, takže Peek ponecháva stav predchádzajúceho riadku. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` a `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` sú neúspešné pokusy o doručenie („Delivery attempted“). Pri treťom vás kuriér žiada objednať si doručenie; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` potom znamená, že zásielka smeruje na doručenie, ktoré ste dohodli („In transit“). `DELIVERY EXCEPTION` je problém v uzle kuriéra pred rozvozom a `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION` po `ARRIVE AT THE WAREHOUSE` („In transit“) znamená, že kuriér zásielku drží do potvrdenia údajov: Peek zobrazuje oboje ako „Needs attention“. Ak Peek neukazuje číslo kuriéra, opýtajte sa predajcu, kto doručuje a čo kuriér potrebuje.

**Riadky, ktoré nie sú skenmi.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, `Shipping Label Created, USPS Awaiting Item` od USPS, `Package information is created in the system` a v európskom uzle `Shipment Data Uploaded` a potom `Processed` sú záznamom údajov zásielky u partnera, niekedy celé dni pred jej fyzickým prevzatím. `Consignee Contacted`, zapísané v okamihu, keď doručujúci kuriér zaznamená neúspešný pokus, je jeho hovor alebo správa pre vás: takisto nemení stav.

**Časy mimo poradia.** Časy neobsahujú časové pásmo a miešajú hodiny: pekinský čas v Číne, miestny čas na letiskách a u väčšiny kuriérov a UTC pri Straightship, o hodiny pred kanadskými hodinami. Riaďte sa poradím riadkov, nie časmi. V Peeku zobrazujú nemecké riadky J&T Express Germany časy, ktoré udáva vlastný sledovač J&T Express Germany.

## Kto doručuje zásielky JS Express

**Spojené štáty.** História JS Express ukazuje doručovanie cez [USPS](carrier:usps) so skenmi USPS až po doručenie, alebo [GOFO](carrier:gofo) so skenmi GOFO od triediaceho centra po rozvoz, alebo [SpeedX](carrier:speedx), ktorého skeny ho nemenujú. Keď má zásielku USPS, prijíma USPS žiadosť o pátranie Missing Mail od odosielateľa alebo príjemcu od 7 dní po podaní.

**Kanada.** Časť zásielok JS Express doručuje kanadský kuriér [Straightship](carrier:straightship); jeho skeny sa zobrazujú v histórii JS Express.

**Nemecko, Francúzsko a Španielsko.** Európska linka JS Express obsluhuje krajiny ako Spojené kráľovstvo, Francúzsko, Nemecko, Taliansko, Španielsko, Švajčiarsko a Dánsko, nie však niektoré odľahlé poštové smerovacie čísla. Pre Nemecko uvádza JS Express pre poslednú míľu DPD a ďalších kuriérov a tvrdí, že vyše 98 % zásielok sa doručí do 8 pracovných dní; história tam ukázala skeny [DHL Paket](carrier:dhl), [iMile](carrier:imile) z nemeckého centra a [J&T Express Germany](carrier:j-and-t-de) v nemčine. Vo Francúzsku ukázala skeny [Colissimo](carrier:la-poste) vo francúzštine a v Španielsku [CTT Express](carrier:ctt-express).

**Spojené kráľovstvo, Írsko, Austrália a inde.** Na niektorých linkách história ukazuje skeny [FedEx](carrier:fedex). V Spojenom kráľovstve ukazuje história JS Express skeny Yodel; dva z nich, `DESPATCHED AND ON ROUTE TO YODEL` a `PARCEL PICKED UP`, prichádzajú kým je zásielka ešte v sklade JS Express v Číne. Pre Austráliu JS Express uvádza Australia Post a Fastway, dnes [Aramex Australia](carrier:aramex-au), pod 4 kg, a DPEX nad 4 kg. Záznam JS Express môže obsahovať číslo miestneho kuriéra, nie však jeho meno, a stránka JS Express nezobrazuje ani jedno. Peek pomenuje kuriéra, keď toto číslo pasuje na jedného dopravcu vo vašej krajine, a pri [podacom čísle](guide:tracking-number-formats) (dve písmená, deväť číslic, dve písmená) sa opýta pošty vašej krajiny; viac nižšie. Ak Peek žiadneho kuriéra nepomenuje, opýtajte sa predajcu, kto doručuje.

Pokusy o doručenie, oznámenia a výdajné miesta sa riadia pravidlami miestneho kuriéra: JS Express žiadne nezverejňuje. Riadok `到达待取` uvádza iba krajinu, takže skontrolujte sledovanie kuriéra alebo sa opýtajte predajcu, kde zásielka čaká.

## Zásielka JS Express nedorazila alebo sledovanie uviazlo

**„未获取到任何数据,请提供有效单号!“** Anglická stránka JS Express týmto po čínsky odpovedá na neznáme číslo: „nenašli sa žiadne údaje, zadajte platné číslo nákladného listu“. `No track data for now!` znamená zatiaľ žiadne skeny. Peek pri oboch zobrazí „Waiting for JS Express“ a pokračuje v kontrole. Ak JS Express číslo stále nepozná ani po dvoch dňoch a nič iné naň neodpovedalo, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Skontrolujte číslo znak po znaku; ak po niekoľkých dňoch nič nepríde, opýtajte sa predajcu, či bola zásielka odoslaná.

**Uviaznuté na `Electronic notification of order creation received.`** JS Express ešte zásielku nevyzdvihlo. Opýtajte sa obchodu, kedy bola odovzdaná.

**Uviaznuté na `Inbound to customs temporary warehouse`.** Čaká na colnicu vašej krajiny. Na niektorých trasách riadky znejú `Start Custom clearance Process` a potom `customs clearance completed`; skoršie `Under customs clearance, please wait patiently.` je čínska vývozná colnica na odletovom letisku, takže Peek pri ňom zobrazuje „In transit“. JS Express predáva svoju európsku linku a štandardnú americkú linku s uhradeným clom (DDP): dovozné dane vyberá od obchodu vopred, takže na týchto linkách by ste o ne nemali byť žiadaní. Ak kuriér platbu žiada, pred zaplatením si to overte u predajcu. V EÚ platí od 1. novembra 2026 manipulačný poplatok €2 za druh produktu; platí ho predajca alebo doručujúca spoločnosť a môže ho preniesť na vás. Pozrite si [zásielky zadržané na colnici](guide:customs); ak zásielka ostane tam celé dni, informujte predajcu. Viac v článkoch [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie zásielky z Číny](guide:tracking-from-china).

**Nič po `Delivery to local courier`.** Má ju miestny kuriér. Ak Peek zobrazuje číslo kuriéra, overte ho na jeho sledovaní; ak nie, spýtajte sa predajcu, kto doručuje.

**Doručené, ale nič neprišlo.** Najprv sa spýtajte miestneho kuriéra (USPS v USA), potom predajcu. Na americkej linke JS Express pomáha preveriť doručenie, ktoré kuriér ukazuje, no vy ste ho nedostali, ale nevypláca zaň kompenzáciu, takže rozhodujú pravidlá predajcu. Pozrite si [doručené, ale neprijaté](guide:delivered-not-received).

**Stratené, poškodené alebo vrátené.** Zákazníkom JS Express je predajca. Podľa podmienok JS Express uplatňuje zákazník reklamáciu písomne do 30 dní od prijatia zásielky v JS Express a nároky za poistené zásielky podáva cez vlastný účet. Požiadajte teda obchod alebo trhovisko o vrátenie peňazí alebo novú zásielku a nečakajte. Zásielka, ktorú nemožno doručiť (nikto doma, odmietnutá, zlá adresa, colnica), sa na žiadosť odosielateľa za poplatok vráti alebo sa zničí; na americkej linke JS Express vrátenú zásielku nevracia do Číny ani ju znovu neposiela. Na niektorých trasách `Refused` a potom `Returned` znamenajú, že zásielku pri rozvoze odmietli a je späť v triediacom centre kuriéra, ešte nie u predajcu: Peek zobrazuje „Needs attention“. Pozrite si [stratené zásielky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt a zákaznícka podpora JS Express

Podľa čínskej kontaktnej stránky JS Express z 30. októbra 2026 spoločnosť uvádza nasledovné. Anglická kontaktná stránka je staršia a stále uvádza iné čísla a adresy.

- **Horúca linka**: 400-0353-518, čínske servisné číslo uvedené aj pre medzinárodné otázky. JS Express nezverejňuje otváracie hodiny a neuvádza, či funguje zo zahraničia.
- **QQ a WeChat**: firemný QQ 4000353518 a oficiálny účet WeChat js-express.
- **Sťažnosti**: formulár na anglickej stránke pre sťažnosti a rovnaká horúca linka.
- **Pobočky**: sídlo a sklad v Su-čou, ďalšie sklady po Číne a kancelárie jej siete v Hongkongu a vo Walnute v Kalifornii. Jediným telefónom americkej kancelárie je čínska horúca linka.

Reklamácie JS Express idú cez predajcu, ktorý zásielku objednal. Ohľadom objednávky sa pýtajte predajcu; ohľadom doručenia miestneho kuriéra.

## Sledovanie zásielky JS Express pomocou aplikácie Peek

[Peek](/) rozpozná číslo JS Express podľa tvaru — JSE, dve písmená, desať číslic a YQ, ktorý nepoužíva žiadny iný dopravca v jeho katalógu — a podľa neho sa pýta sledovača JS Express. Ak máte iba číslo miestneho kuriéra, vložte namiesto neho to: Peek sleduje vyše 4 500 dopravcov.

Peek zobrazuje históriu anglickej stránky JS Express, každý sken s jeho miestom a cieľovú krajinu, ktorú táto stránka vynecháva. `到达待取` sa zobrazuje ako „Arrived, awaiting collection“. Telefónne čísla sa odstraňujú; meno osoby, ktorá podpísala, zostáva. Peek vynecháva fotografie z doručenia a číslo objednávky obchodu, ktoré záznam JS Express môže obsahovať. Ako očakávané doručenie zobrazuje deň odhadu JS Express; keď je zásielka na rozvoze vrátane `Package will be delivered before 9:00pm` od Straightship, deň nezobrazuje, keďže „Out for delivery“ už znamená dnes. Riadky, ktoré nie sú skenmi, stav nemenia.

Peek číta riadky v Číne v pekinskom čase, riadky Straightship v UTC a nemecké riadky J&T Express Germany s posunom, ktorý každý riadok uvádza, ostatným určí hodiny podľa miesta alebo cieľa a všetky zobrazí v časovom pásme vášho zariadenia od najnovších.

Keď číslo kuriéra pasuje na jedného dopravcu pôsobiaceho vo vašej krajine, napríklad čiarový kód USPS v USA alebo číslo Straightship v Kanade, Peek zobrazí „Delivery with“ s týmto dopravcom a jeho číslom a pýta sa aj jeho; medzinárodné podacie číslo ide pošte vašej krajiny. Kým má tento dopravca iba ohlásenie bez vlastného skenu, zobrazuje sa namiesto toho „Announced to …, not received yet“. Len čo dopravca ukáže sken aspoň taký nový ako posledný z JS Express, Peek zásielku sleduje tam, zobrazí obe čísla a ponechá skeny JS Express. Dovtedy ostáva pri JS Express, ktorého história často prenáša aj skeny kuriéra.

Kým máte zásielku otvorenú alebo v deň doručenia so zapnutými upozorneniami, Peek kontroluje stav najviac každých 10 minút a najviac každé 2 minúty (každých 5 minút, keď musí sledovač JS Express otvoriť v prehliadači) od 6:00 miestneho času v deň rozvozu, kým odpovedá vlastný sledovač JS Express; inak každú hodinu. Cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a najviac každých 15 minút v deň doručenia za rovnakých podmienok. Keď doručenie prevezme iný dopravca, Peek prechádza na tempo doručujúceho dopravcu. S číslom SpeedX pre zásielku do USA ju Peek dokáže sledovať u [SpeedX](carrier:speedx). Po dvoch dňoch bez noviniek (12 hodín, kým zásielka stále ukazuje „Label created“ alebo „Received by carrier“) Peek kontroluje každú hodinu a po siedmich dňoch bez noviniek v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorniť na každý sken, len na dôležité kroky (colnica, problémy, „Ready for pickup“, rozvoz, doručenie a vrátenie) alebo „Delivery only“. Peek nevie kontaktovať JS Express ani predajcu za vás.

## Otázky o sledovaní zásielok JS Express

### Čo je JS Express (急速国际)?

Čínska logistická spoločnosť pre cezhraničných online predajcov, prevádzkovaná 急创速供应链管理（苏州）有限公司. Uvádza, že začala v Hongkongu v roku 2010 a základňu v Su-čou otvorila v roku 2011.

### Kde môžem sledovať zásielku JS Express?

V poli vyššie alebo na anglickej stránke JS Express „Express Query“ na js-exp.com. Čínska stránka si najprv vyžiada obrázkový kód.

### Čo znamená 未获取到任何数据 v sledovaní JS Express?

„Nenašli sa žiadne údaje“: sledovač JS Express číslo nepozná buď pre preklep, alebo preto, že ho JS Express ešte neprijalo. Overte si ho u predajcu.

### Kto doručuje zásielky JS Express v mojej krajine?

Kuriér vo vašej krajine. História JS Express ukazuje doručovanie cez USPS, GOFO alebo SpeedX v USA, Straightship v Kanade, Yodel v Spojenom kráľovstve, DHL, iMile alebo J&T Express v Nemecku, Colissimo vo Francúzsku a CTT Express v Španielsku, a na niektorých linkách FedEx. Inde sa spýtajte predajcu, ktorá spoločnosť doručuje.

### Koho kontaktovať v prípade stratenej zásielky JS Express?

Predajcu, u ktorého ste objednali: zásielku u JS Express objednal on a podáva reklamácie. Horúca linka JS Express 400-0353-518 je čínske číslo.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – prevádzkujúca spoločnosť
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Su-čou 2011, cezhraničný e-commerce
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Su-čou 2011, pobočky, platformy
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – anglický sledovač, čo zobrazuje, odpovede
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – obrázkový kód
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – reklamácie zákazníka, 30 dní, nedoručiteľné zásielky
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dní od prijatia v JS Express, reklamácie z účtu zákazníka
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – formulár, horúca linka
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – horúca linka, QQ, WeChat, staršie čísla a adresy
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – horúca linka pre medzinárodné otázky, QQ, WeChat, pobočky
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – nemecká linka: DPD a iní, vyše 98 % do 8 pracovných dní; austrálska linka: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – clo uhradené (DDP), vrátené zásielky sa nevracajú do Číny ani znovu neposielajú, doručené ale neprijaté
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – krajiny, clo uhradené (DDP), odľahlé poštové smerovacie čísla
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway sa stal Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 za druh produktu od 1. novembra 2026, platí predajca alebo doručujúca firma, môže byť prenesený
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – odosielatelia alebo príjemcovia, od 7 dní
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, znenia skenov a štádiá, hodiny (nemecké riadky J&T Express Germany s uvedeným posunom od 9. novembra), skeny USPS, GOFO, SpeedX, Straightship, Yodel, DHL, iMile, J&T Express Germany, FedEx, Colissimo a CTT Express, skeny bezmenného kuriéra z uzla, depa, neúspešného doručenia, presmerovania a výnimiek, uzlové skeny bezmenného partnera v USA, nemecké centrá iMile, záložné čítanie cez prehliadač, colnica, odmietnutia a vrátenia, číslo kuriéra, čo Peek zobrazuje a ako odovzdáva zásielku
:::
