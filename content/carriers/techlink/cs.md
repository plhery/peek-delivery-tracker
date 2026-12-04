---
title: Techlink sledování: čísla ZHPHD, stavy a pomoc
description: Sledujte zásilku Techlink (智禾) z Číny: jak vypadá číslo ZHPHD, co znamenají skeny, kdo balík doručuje a co dělat, když sledování stojí.
slug: techlink-sledovani-zasilek
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) je logistická společnost ze Šen-čenu, která přepravuje zásilky z Číny do Evropy a Ameriky pro online prodejce. Její čísla začínají na ZHPHD a končí na ML: zadejte to své na sledovací stránce Techlink, www.techlinksz.cn/trajectory, nebo do pole výše. Číslo vám předá obchod, který objednávku odeslal, spolu s údaji o přepravě.

## Sledovací číslo Techlink: jak vypadá

Techlink žádný formát čísel nezveřejňuje. Její přepravní listy mají 19 znaků: ZHPHD, šest číslic čtených jako datum (rok, měsíc, den), dalších šest číslic a ML. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, datum, šest číslic, ML: přepravní list Techlink. |
| `ZHPHD261301000000ML` | Měsíc 13 není datum: nejde o tvar Techlink. Zkontrolujte překlep. |
| `RR482910576CN` | Dvě písmena, devět číslic a CN: číslo [China Post](carrier:china-post), nikoli Techlink. |

Na malých písmenech ani mezerách při vložení čísla do Peeku nezáleží. Pokud máte číslo jiného tvaru, viz [formáty sledovacích čísel](guide:tracking-number-formats).

**Kde ho najít.** Zákazníky Techlink jsou prodejci. Její domovská stránka uvádí, že její linky pro malé zásilky do Evropy a Ameriky slouží prodejcům na Amazonu, Walmartu a „TK“ i samostatným e-shopům. AliExpress, Temu ani Shein nezmiňuje. Prodejce zásilku objedná a číslo vám předá, obvykle v e-mailu o odeslání nebo na stránce objednávky. Pokud ho nemůžete najít, podívejte se, [jak najít své sledovací číslo](guide:find-tracking-number).

## Vysvětlení stavů sledování Techlink

Sledovací stránka Techlink přijme až 40 čísel najednou, po jednom na řádek nebo oddělených čárkami. Stránka zůstává v čínštině i po přepnutí nabídky do angličtiny. U každého čísla zobrazí nejnovější sken, počet skenů (`条轨迹`, „skeny“) a země původu a určení v čínštině. Kliknutím na řádek nebo na `展开全部` („rozbalit vše“) zobrazíte každý sken s časem a místem.

Barevný znak před každým číslem shrnuje poslední sken: ▤ ve skladu Techlink, ➤ na cestě nebo v rozvozu, zelená ✓ doručeno, červený ! problém, například neúspěšné doručení, a ? nic nenalezeno.

Techlink žádný seznam svých skenů nezveřejňuje. Každý zaznamenává v angličtině a čínštině s časem a u většiny se zemí. Řádky dosud zaznamenané v jejím sledování:

| Techlink uvádí | Co to znamená pro vás |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Prodejce poslal Techlink údaje o objednávce. Balík ještě Techlink nemá. |
| `Parcel has been received and processed at original facility` (仓库入库) | Zásilka byla přijata a zpracována ve skladu Techlink v Číně. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Je zabalena pro mezinárodní linku a chystá se opustit Čínu. |
| `Departed from the original facility` | Opustila sklad Techlink v Číně. |
| `Export customs declaration completed` | Vývozní celní prohlášení pevninské Číny, zapsané poté, co balík opustil sklad. Zásilka není zadržena na celnici. |
| `Parcel is in transit to origin airport` | Na cestě po Číně, ze skladu na odletové letiště. |
| `Depart from the original airport` | Letadlo odletělo z letiště v Číně. |
| `Arrive at the destination airport` | Letadlo přistálo v cílové zemi. Následuje dovozní celní řízení. |
| `Shipment Received at Facility` | Po letu zásilka dorazila do překladiště v cílové zemi. |
| `Your shipment has arrived at sorting center` | Po letu je v třídicím centru v cílové zemi. |
| `Your shipment has been processed at sorting center and ready for shipping` | Třídicí centrum ji roztřídilo pro další úsek. |
| `Your shipment has departed from the transit origin` | Opustila toto třídicí centrum pro další úsek. |
| `In transit, it is currently in transit to the next facility` | Je na cestě mezi dvěma pracovišti v cílové zemi. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | U zásilky do Austrálie: po letu ji od Techlink převzala společnost J&T Express Australia. Následovat může číslo zákaznického servisu J&T. |
| `The parcel is dispatched from the transit center to the next destination` | Sken J&T Express Australia: zásilka opustila tranzitní centrum na další úsek. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Sken J&T Express Australia: je v distribučním centru a připravuje se na další úsek. |

V Peeku je stav zásilky „Label created“ po prvním řádku, „Received by carrier“ po druhém a „In transit“ po kterémkoli z dalších.

U čísla, které nezná, stránka zobrazuje `查询不到轨迹` („sledování nenalezeno“), `未知 → 未知` (neznámé země) a `暂无最新轨迹` („zatím žádný poslední sken“).

## Kdo doručuje zásilky Techlink

Techlink to neuvádí. Její domovská stránka popisuje linky ode dveří ke dveřím: leteckou přepravu z Číny, celní odbavení vlastní zahraniční společností založenou v roce 2023 a doručení přes vlastní účty u dopravců v cílové zemi. Žádného z těchto dopravců na svém webu nejmenuje a ani sledování jméno dopravce neuvádí. V Itálii však historie přečtené Peekem ukazují zásilky přecházející k [iMile](carrier:imile): sledování Techlink předává řádky iMile začínající názvem centra v závorkách, například `【Milan center】Parcel shipped to【VEN 07】.` V Austrálii přebírá zásilky od Techlink po letu [J&T Express Australia](carrier:j-and-t-au): její skeny se v historii Techlink zobrazují od `The parcel has been successfully picked up and is being prepared for transportation.` (viz tabulka výše). Ve Spojených státech Techlink předává skeny společnosti [YWE](carrier:ywe), která tam část zásilek doručuje, například `Parcel departed from Facility.` a `Parcel received by local Facility.` (její doručovací stanice), až po `Parcel is out for delivery.` nebo neúspěšné doručení.

Záznamy jejího sledování mohou obsahovat vlastní číslo doručujícího dopravce, ale bez jeho názvu, a stránka Techlink pro něj nemá pole. Jakmile víte, který dopravce doručuje, zbytek najdete v jeho sledování a platí jeho pravidla pro pokusy o doručení, oznámení, výdejní místa a dobu uložení. Techlink žádné z nich nezveřejňuje.

Expresní služba Techlink ode dveří ke dveřím existuje se zaplaceným clem (DDP) nebo bez zaplacení cla (DDU). To, kterou variantu prodejce objednal, rozhoduje o tom, zda na vás mohou dopadnout dovozní poplatky: viz [zásilky zadržené na celnici](guide:customs).

## Zásilka Techlink nedorazila nebo sledování stojí

**Pouze `Parcel electronic information received`.** Prodejce zásilku objednal, ale ještě nedorazila do skladu Techlink. Pokud po několika dnech nic dalšího nepřibyde, zeptejte se prodejce, zda byla odeslána.

**Zaseknuto po `Arrive at the destination airport`.** Letadlo přistálo ve vaší zemi. Následuje dovozní celní řízení a předání místnímu dopravci, což může přinést několik dní bez skenu. Po tomto řádku sledování Techlink dosud zobrazovalo jen kroky uvnitř cílové země: překladiště, třídicí centrum a cestu dál z něj — pět řádků začínajících na `Shipment Received at Facility` v tabulce výše — a u některých zásilek vlastní skeny doručujícího dopravce v jeho znění, až po `Parcel is out for delivery.`, doručení nebo neúspěšné doručení. Pokud zůstává ticho, zeptejte se prodejce, který dopravce doručuje ve vaší zemi, a požádejte o jeho číslo. Více v článcích [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování zásilky z Číny](guide:tracking-from-china).

**Nic nenalezeno.** Ověřte číslo u prodejce: číslo ZHPHD má přesně 19 znaků. Zásilka, kterou prodejce teprve objednal, nemusí také ještě nic ukazovat.

**Ztráta, poškození nebo doručeno, ale balík nikde.** Techlink nezveřejňuje žádný reklamační postup pro příjemce. Smlouvu s Techlink má prodejce, takže požádejte prodejce nebo tržiště o vrácení peněz či nový balík. Viz [ztracené zásilky](guide:lost-parcel) a [doručeno, ale neobdrženo](guide:delivered-not-received); u objednávky z Amazonu [sledování objednávek Amazon](guide:amazon-orders).

## Kontaktní číslo a zákaznický servis Techlink

Web Techlink, www.techlinksz.cn, neuvádí žádné telefonní číslo, e-mail ani adresu kanceláře. Odkaz 联系我们 (kontaktujte nás) nikam nevede a web nemá chat ani kontaktní formulář.

S čímkoli ohledně objednávky se obraťte na prodejce. Při potížích s doručením ve vaší zemi se ptejte místního dopravce, jakmile víte, který to je.

## Sledování zásilky Techlink v aplikaci Peek

[Peek](/) při zadání čísla ZHPHD ihned označí Techlink: žádný jiný dopravce v jeho katalogu tento tvar nepoužívá. Odkaz Techlink nelze vložit, protože její sledovací stránka nevkládá číslo do adresy.

Peek čte vlastní sledování Techlink, totéž, které používá její sledovací stránka, a ukazuje stav, každý sken s jeho zemí i cílovou zemi. Anglické řádky Techlink se zobrazují přesně tak, jak je píše. Její vlastní skeny v Číně a každý sken v zahraničí začínající názvem centra v závorkách (`【…】`) se čtou podle čínského času; skeny J&T Express Australia u zásilky do Austrálie podle času v Sydney bez ohledu na to, v jakém státě depo leží; každý jiný sken podle času své země. Peek zobrazuje každý čas v časovém pásmu vašeho zařízení. Techlink neposkytuje očekávané datum doručení, hmotnost ani název služby, takže Peek nic z toho neukazuje.

Když záznam Techlink obsahuje číslo doručujícího dopravce, Peek posoudí jeho tvar. Mezinárodní číslo poštovní zásilky (dvě písmena, devět číslic, dvě písmena) ukazuje na poštu cílové země; číslo, které v katalogu Peek používá jen jediný dopravce, ukazuje na tohoto dopravce. Pokud Peek čte vlastní sledování toho dopravce, zeptá se ho a přepne na něj, jakmile ukáže posun alespoň tak čerstvý jako Techlink. Zásilka si ponechá číslo ZHPHD a zobrazí druhé číslo vedle něj. Jinak Peek zůstává na sledování Techlink, jehož dosud viděné řádky končí u `Arrive at the destination airport` nebo o několik kroků později v cílové zemi: počítejte s tím, že historie skončí tam.

Dokud máte zásilku otevřenou, nebo v den jejího doručení se zapnutými oznámeními, kontroluje Peek stav až každých 10 minut, a v den výjezdu na rozvoz od 6:00 místního času až každé 2 minuty, dokud odpovídá vlastní sledování Techlink (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez novinek (po 12 hodinách, dokud zásilka stále zobrazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Pro oznámení vyberte „Every scan“, „Important steps“ nebo „Delivery only“. Peek za vás nemůže kontaktovat Techlink ani prodejce.

## Otázky ke sledování Techlink

### Co je Techlink?

Techlink je 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), společnost přepravující balíky z Číny pro online prodejce s linkami pro malé zásilky do Evropy a Ameriky. Její web je www.techlinksz.cn.

### Co je sledovací číslo ZHPHD?

Přepravní list Techlink: ZHPHD, šest číslic čtených jako datum, dalších šest číslic a ML. Sledujte ho na sledovací stránce Techlink nebo v Peeku, který ho okamžitě rozpozná.

### Kdo doručuje zásilky Techlink?

Dopravce ve vaší zemi, kterého Techlink nejmenuje; v Itálii její sledování předávalo skeny iMile, v USA skeny YWE a v Austrálii skeny J&T Express Australia, která zásilky přebírá po letu. Její sledování může obsahovat číslo tohoto dopravce bez názvu, takže se zeptejte prodejce, o kterého dopravce jde, nebo nechte Peek číslo sledovat, když jeho tvar prozradí dopravce.

### Proč se moje sledování Techlink zastavilo?

Skeny dosud zaznamenané na sledování Techlink končí přistáním letadla ve vaší zemi (`Arrive at the destination airport`) nebo o několik kroků později, v tamním překladišti či třídicím centru nebo na cestě mezi dvěma pracovišti (`In transit, it is currently in transit to the next facility`); u některých zásilek Techlink předává i skeny doručujícího dopravce až po `Parcel is out for delivery.`, doručení nebo neúspěšné doručení. Co se děje po předání, ukazuje sledování místního dopravce, proto se prodejce zeptejte na tohoto dopravce a jeho číslo a obraťte se na prodejce, pokud má zásilka zpoždění.

:::sources
- [Techlink: 智禾官网 (domovská stránka)](http://www.techlinksz.cn/) – název společnosti, linky malých zásilek do Evropy a Ameriky, Amazon, Walmart, TK a samostatné obchody, DDU a DDP ode dveří ke dveřím, celní odbavení v zahraničí a společnost z roku 2023, doručovací účty v cíli, odkaz kontaktu bez cíle
- [Techlink: 轨迹跟踪 (sledování)](http://www.techlinksz.cn/trajectory) – až 40 čísel, čínská stránka, země, stavové znaky, odpověď pro neznámé číslo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla ZHPHD, znění skenů v angličtině a čínštině, řádky iMile v Itálii, převzetí J&T Express Australia v Austrálii, skeny YWE v USA, odpovědi sledování a číslo doručujícího dopravce, co Peek zobrazuje
:::
