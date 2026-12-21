---
title: JCEX sledovanie zásielok: čísla JCZ, stavy a kto doručuje
description: Sledujte balík JCEX z Číny: ako vyzerá číslo nákladného listu JCZ, čo znamená každý stav, kto doručuje vo vašej krajine a na koho sa obrátiť.
slug: jcex-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) je logistická spoločnosť v čínskom Chang-čou, ktorá posiela balíky internetových predajcov do zahraničia a na posledný úsek ich odovzdáva dopravcovi vo vašej krajine, napríklad [USPS](carrier:usps) v Spojených štátoch alebo Colissimu vo Francúzsku. Sledujte číslo na sledovaní JCEX, [track.jcex.com](https://track.jcex.com/), alebo v poli vyššie. Obchod ho uvádza v údajoch o odoslaní objednávky.

## Sledovacie číslo JCEX: ako vyzerá

JCEX nezverejňuje žiaden formát čísla. Čísla jeho nákladných listov sa začínajú na JCZ a končia sa na DH alebo IN. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 číslic a DH (alebo IN, ako v `JCZ1234567890IN`): nákladný list JCEX. |
| `JCZ123456789DH` | Iba 9 číslic: preklep, nie tvar JCEX. |

Malé písmená a medzery v Peeku nezavážia. Sledovanie JCEX prijíma až 100 čísel naraz oddelených čiarkami.

**Kde ho nájsť.** Žiadna stránka JCEX nehovorí, ako sa k vám číslo dostane. Predajca balík objedná a číslo uvedie v e-maile o odoslaní alebo na stránke objednávky. Ak ho neviete nájsť, pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Druhé číslo.** Sledovanie JCEX môže vedľa nákladného listu zobraziť druhé číslo, `跟踪单号` (sledovacie číslo), keď ho JCEX vyplní. Peek ho nečíta: keď doručuje USPS alebo Colissimo, ich skeny sa namiesto toho zobrazia v histórii JCEX.

## Vysvetlenie stavov sledovania JCEX

Sledovanie JCEX je iba v čínštine, ale text každého riadka môže byť po anglicky, po čínsky alebo obojím, za posunom UTC, časom a miestom. Riadky, ktoré ľudia vídajú, v poradí, v akom nimi balík zvyčajne prechádza, spolu s tým, čo zobrazuje Peek, kým je daný riadok najnovší:

| JCEX uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipment order info received` | Predajca poslal objednávku JCEX. JCEX balík ešte nemá. | „Label created“ |
| `Arrive at the delivery point` | Sklad JCEX v Číne prijal balík. Nejde o vaše miestne výdajné miesto. | „In transit“ |
| `Item outbound in sorting center` | Opustil triediace centrum JCEX. | „In transit“ |
| `Departed from origin facility to airport` | Na ceste na letisko. | „In transit“ |
| `Flight dispatched（航班已飞）` | Lietadlo odletelo. | „In transit“ |
| `Flight arrived（航班已落地）` | Pristálo v cieľovej krajine. | „In transit“ |
| `Customs held（清关中）` | Dovozná colnica. Čínska časť hovorí „prebieha colné konanie“: nemusí ísť o problém. | „At customs“ |
| `Clearance processing complete（清关完成）` | Prešlo colnicou. | „In transit“ |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Čaká na kamión k doručujúcemu dopravcovi. | „In transit“ |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Odovzdané depu doručujúceho dopravcu, nie vám. | „In transit“ |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Doručujúci dopravca má balík. | „In transit“ |
| `out for delivery` | Na doručení. | „Out for delivery“ |
| `Delivered` | Doručené vám. | „Delivered“ |

`The order information has been sent` a `货物电子信息已经收到` znamenajú to isté ako prvý riadok, `到达收货点(包裹已入库)` znamená, že zberné miesto JCEX zaevidovalo balík. `under clearance` je dovozná colnica a `CUSTOMS CLEARANCE COMPLETE` jej koniec. `InTransit_Arrival` a `InTransit_Departure` označujú uzol v Hongkongu a `turck transferring（卡车运输中）` (pravopis JCEX) balík v kamióne. Po odovzdaní nasledujú vlastné riadky doručujúceho dopravcu: USPS po anglicky, ako `Departed USPS Regional Facility`, `In Transit to Next Facility` a `ARRIVAL AT POST OFFICE` (všetky „In transit“), Colissimo po francúzsky. Riadok Colissima `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (v miestnom rozvozovom stredisku, pripravuje sa na trasu) sa zobrazuje ako „Out for delivery“ a `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` ako „Delivery attempted“. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` je len štítok doručujúceho dopravcu predtým, než balík má: „Label created“.

Nad riadkami zaraďuje sledovanie JCEX každý balík pod súhrnný štítok vysvetlený v poznámke: `收到信息` (čaká na vyzdvihnutie), `运输中` (v preprave), `到达待取` (čaká na výdajnom mieste), `派送途中` (na doručení), `投递失败` (neúspešný pokus o doručenie), `可能异常` (možný problém), `运输过久` (dlho v preprave bez doručenia) alebo `查询不到` (žiadne sledovanie nenájdené).

Dve veci ľudí mätú. JCEX eviduje odovzdanie depu doručujúceho dopravcu ako doručené, takže jeho stránka môže balík označiť ako `已签收` (podpísané), kým ho ten dopravca stále má: čítajte najnovšie riadky. A `Arrive at the delivery point` prichádza na začiatku, v Číne, nie blízko vás.

## Kto doručuje balíky JCEX

JCEX vo vašej krajine samo nedoručuje. Jeho stránky uvádzajú, že malé balíky (do 2 kg, letecky) doručuje pošta a ťažšie expresné balíky pošta alebo komerčný kuriér. V históriách prečítaných na sledovaní JCEX doručovalo USPS v Spojených štátoch a Colissimo, balíková služba [La Poste](carrier:la-poste), vo Francúzsku.

JCEX nezverejňuje žiadne pravidlá pre pokusy o doručenie, oznámenia, výdajné miesta ani dobu uloženia: tie patria doručujúcemu dopravcovi a jeho riadky v histórii JCEX hovoria, čo urobil. V jednej francúzskej histórii Colissimo napísalo, že balík nemohlo doručiť a vezme ho na doručenie znova ďalší deň (okrem nedieľ a sviatkov). Peek vlastné číslo toho dopravcu nezobrazuje, takže ak potrebujete doručenie preplánovať, požiadajte oň predajcu.

## Balík JCEX neprichádza alebo sledovanie stojí

**Kto koná.** Zákazníkmi JCEX sú predajcovia, ktorí s ním posielajú. JCEX nezverejňuje žiadnu reklamačnú cestu pre príjemcov, takže pri meškajúcom, stratenom, poškodenom alebo vrátenom balíku kontaktujte predajcu alebo trhovisko, kde ste nakúpili.

**Zatiaľ žiadne sledovanie.** Sledovanie JCEX zobrazuje `查询不到` bez riadkov pri novom nákladnom liste, ktorý ešte nenaskenovalo, aj pri čísle, ktoré nepozná; Peek medzitým zobrazuje „Waiting for JCEX“. Ak odpoveď JCEX nákladný list uvedie, zostáva to do prvého skenu bez žiadosti o kontrolu čísla. Ak JCEX číslo nepozná ani o dva dni a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. Tak či onak, ak sa nič nemení, overte číslo u predajcu. Ak je `Shipment order info received` jediným riadkom aj o deň neskôr, Peek poznamená, že predajca balík ešte JCEX neodovzdal: spýtajte sa predajcu, kedy tak urobí.

**Žiadna aktualizácia.** JCEX neuvádza, po akom čase sa balík počíta ako `运输过久`. Ak sa nič nehýbe, spýtajte sa predajcu, ktorý zásielku objednal a môže sa opýtať JCEX. Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie balíkov z Číny](guide:tracking-from-china); ohľadom colných zadržaní či dovozných poplatkov, ktoré v EÚ teraz zahŕňajú manipulačný poplatok 2 € za každý druh produktu (splatný od 1. novembra 2026), pozri [zásielky zadržané na colnici](guide:customs).

**Doručené, ale balík tam nie je.** Skontrolujte, či riadok o doručení pochádza od doručujúceho dopravcu, nie z odovzdania JCEX. Ak áno, pozri [doručené, ale neobdržané](guide:delivered-not-received).

## Telefónne číslo a zákaznícky servis JCEX

Ku dňu 21. októbra 2026 uvádza JCEX jedinú sadu kanálov, všetky v Číne:

- **Linka**: 400-887-1083, čínske servisné číslo, 9:00 až 18:00 čínskeho času, pondelok až piatok. Cez víkendy a sviatky zatvorené.
- **E-mail**: cs@jcex.com.cn, ktorý päta webu nazýva adresou pre sťažnosti.
- **WeChat**: účet zákazníckeho servisu uvedený v päte webu s rovnakými hodinami.
- **Sídlo**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Čína.

Kontaktná stránka uvádza aj pobočky po Číne, ktoré slúžia predajcom, a žiaden kontakt pre príjemcov v zahraničí. Kvôli objednávke sa pýtajte predajcu; kvôli konečnému doručeniu doručujúceho dopravcu.

## Sledujte balík JCEX cez Peek

[Peek](/) okamžite určí JCEX podľa čísla `JCZ…DH` alebo `JCZ…IN`, ktoré nezdieľa žiaden iný dopravca v jeho katalógu. Možno vložiť aj odkaz na track.jcex.com s `?nums=` a číslom. Peek sleduje iba čísla nákladných listov JCZ od JCEX: pri čísle objednávky požiadajte predajcu o nákladný list.

Peek číta vlastné sledovanie JCEX a zobrazuje stav, históriu s miestom každého skenu na mape, čas doručenia a cieľovú krajinu. Zobrazuje anglický text riadka tam, kde ho JCEX má, a riadky doručujúceho dopravcu tak, ako ich napísal, okrem presných zhôd ako `Delivered`, ktoré sa zobrazujú vlastnými slovami Peeku. `Arrive at the delivery point` a odovzdanie depu sa počítajú ako v preprave, nie ako pripravené na vyzdvihnutie alebo doručené. Čas každého skenu sa číta podľa času, ktorý mu JCEX priradí, čínskeho alebo vašej krajiny, a zobrazuje sa vo vašom časovom pásme. Riadky s dátumom po vyhľadaní a časová os, ktorú JCEX niekedy dopisuje dopredu až po odovzdanie, nie sú skeny: Peek ich zo skenov vynecháva a riadok, ktorý JCEX opakuje, ukáže len raz. Riadok napísaný JCEX dopredu sa nikdy nepočíta ako sken: nemení stav ani očakávaný dátum a neposiela upozornenie. História potom začína textom „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ kým balík nie je doručený alebo vrátený, a „Show them“ tieto riadky vypíše sivo, každý s „Predicted for“ a jeho dňom, kým ten deň nenastal, alebo s „Written in advance for“, keď už uplynul. Ak je niektorý z týchto riadkov doručenie, ktorého čas už nastal, a žiadny sken neuvádza, že balík bol doručený alebo vrátený, Peek pridá pod stav: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.“

Keďže JCEX nemenuje doručujúceho dopravcu a Peek nečíta druhé číslo, Peek sleduje číslo JCEX až do konca namiesto prepnutia na USPS alebo Colissimo, ktorých skeny prichádzajú cez históriu JCEX. Pre JCEX neukazuje očakávaný dátum doručenia, službu ani potvrdenie o doručení.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, kontroluje až každých 10 minút, alebo každé 2 minúty od 6:00 miestneho času v deň, keď balík vyjde na doručenie, kým odpovedá vlastné sledovanie JCEX (len cez sledovacie služby každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Môže vás upozorňovať na každý sken, len dôležité kroky alebo „Delivery only“. Po dvoch dňoch bez správ (po 12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Nemôže za vás kontaktovať JCEX ani predajcu.

## Otázky o sledovaní JCEX

### Je JCEX spoľahlivé?

Áno. JCEX je značka spoločnosti Jiacheng International Logistics, založenej v roku 2000 v čínskom Chang-čou, v ktorej má od roku 2021 podiel v Šanghaji kótovaná Huamao Logistics. Uvádza, že je určeným poskytovateľom logistiky pre platformy ako Alibaba.com, Cainiao a DHgate.

### Čo znamená „Arrive at the delivery point“ pri JCEX?

Znamená to, že sklad JCEX v Číne prijal balík. Objavuje sa blízko začiatku histórie, pred letom, a nemá nič spoločné s výdajným miestom blízko vás.

### Prečo JCEX hovorí doručené, keď balík nemám?

JCEX eviduje odovzdanie depu doručujúceho dopravcu ako doručené: riadok `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` znamená, že ho teraz má miestny dopravca. Počkajte na vlastné riadky toho dopravcu končiace sa na `Delivered`.

### Kto doručuje balíky JCEX v USA?

V amerických históriách prečítaných na sledovaní JCEX doručovalo USPS. Jeho riadky, ako `ARRIVAL AT POST OFFICE` a `out for delivery`, sa objavujú v histórii JCEX.

### Ako dlho trvá doručenie cez JCEX?

Na svojej linke pre malé balíky JCEX predajcom uvádza 13 až 16 pracovných dní do Spojených štátov, 8 až 11 do Spojeného kráľovstva a 9 až 13 do Európy. Smerodajný je odhad obchodu pre vašu objednávku.

:::sources
- [JCEX: 全球轨迹查询平台 (sledovanie)](https://track.jcex.com/) – sledovanie len v čínštine, až 100 čísel, súhrnné štítky a poznámky, formulácie skenov, zistení doručujúci dopravcovia, prázdne druhé číslo, odovzdanie evidované ako doručené
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linka, e-mail, otváracie hodiny, sídlo, pobočky
- [JCEX: 佳成国际物流 (domovská stránka)](https://www.jcex.com/) – e-mail pre sťažnosti, zákaznícky servis WeChat, otváracie hodiny, podiel Huamao
- [JCEX: 佳成介绍 (o spoločnosti)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – založené 2000, cezhraniční e-commerce predajcovia, Huamao 2021
- [JCEX: Anglický web](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, obsluhované platformy, e-mail pre sťažnosti
- [JCEX: 国际小包 (malé balíky)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – do 2 kg, letecky, doručované poštou, dodacie lehoty
- [JCEX: 国际快递与快运 (expres a nákladná doprava)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – doručované poštou alebo komerčnými kuriérmi
- [Európska komisia: Colná reforma EÚ](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – únijný manipulačný poplatok 2 € od 1. novembra 2026
- [Európska komisia: Usmernenia k clu 3 EUR a únijnému manipulačnému poplatku](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh produktu predávaného na diaľku bez ohľadu na hodnotu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo zobrazuje Peek, tvar čísla, riadky skladu a odovzdania, formulácie skenov, preposielané riadky USPS a Colissima, riadky písané dopredu
:::
