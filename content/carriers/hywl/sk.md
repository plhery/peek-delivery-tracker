---
title: Sledovanie HYWL: TRK čísla a skeny Huiyi Logistics
description: Sledujte balík HYWL (Huiyi Logistics, 汇一物流) z Číny: ako vyzerajú čísla TRK, čo znamenajú anglické a čínske skeny a na koho sa obrátiť.
slug: hywl-sledovanie-zasielok
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) je 深圳市汇一物流有限公司, logistická spoločnosť v Šen-čene v Číne, ktorá posiela balíky do zahraničia pre internetových predajcov. Ak obchod poslal vašu objednávku cez HYWL, vaše číslo tvorí TRK a dvanásť ďalších znakov, alebo štyri písmená, dve číslice, D, štyri číslice a štyri písmená: vložte ho do poľa vyššie. Vlastné sledovanie HYWL je na jej webe v čínštine a jednotlivé kroky sa zobrazujú v angličtine, čínštine alebo oboch jazykoch. HYWL neuvádza spoločnosť, ktorá doručuje vo vašej krajine.

## Sledovacie číslo HYWL: ako vyzerá

Čísla HYWL majú dva tvary, oba s dĺžkou 15 znakov. S vymyslenými znakmi:

| Číslo | Čo to je |
| --- | --- |
| `TRK000000000000` | TRK a dvanásť znakov, vždy číslica alebo písmeno od A do F: tvar, ktorý web HYWL uvádza ako príklad. |
| `AAAA00D0000AAAA` | Štyri písmená, dve číslice, D, štyri číslice a štyri písmená: druhý tvar HYWL. |
| `TRK00000000000` | Len jedenásť znakov za TRK: nie je to formát HYWL. Skontrolujte chýbajúci znak. |

Žiadny iný dopravca v katalógu Peeku ani jeden z týchto tvarov nepoužíva, ale oba sú iba slabou zhodou, takže Peek najprv overí číslo na sledovaní HYWL, než ho zaradí pod HYWL (viac nižšie). Medzery, pomlčky a malé písmená v Peeku nezavážia. Vlastné sledovanie HYWL číta číslo presne tak, ako ho napíšete, takže ho tam zadávajte veľkými písmenami.

**Kde ho nájsť.** Predajca objedná prepravu balíka u HYWL a číslo odovzdá v e-maile o odoslaní alebo na stránke vašej objednávky. Neviete ho nájsť? Pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledovanie HYWL končiaci na `?number=` alebo `?trackingNumber=` a číslom otvára tento jeden balík. Vložte celý odkaz do Peeku: prečíta číslo a hneď zaradí balík pod Huiyi Logistics.

## Vysvetlenie statusov sledovania HYWL

Záznam HYWL dáva každému kroku status aj text. Jej sledovanie zobrazuje navrchu status balíka a potom čas, text a miesto každého kroku, od najstaršieho. Statusy:

| Status HYWL | Čo to znamená pre vás | Peek zobrazí |
| --- | --- | --- |
| `Picked Up` | Balík má HYWL. | „Received by carrier“ |
| `In Transit` | Čokoľvek od odchodu z miesta prevzatia HYWL v Číne až po cestu vnútri vašej krajiny. | „In transit“ |
| `Customs` | Colný krok. Tie v kóde Peeku znamenajú dokončenie čínskeho vývozného colného konania. | „In transit“ pre tieto, „At customs“ pre všetky ostatné |
| `Out for Delivery` | Na ceste k doručeniu. | „Out for delivery“ |
| `Delivered` | Doručené. | „Delivered“ |

Texty hovoria viac. V poradí, v akom ich balík dostáva:

| Čo píše HYWL | Čo to znamená pre vás | Peek zobrazí |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) prevzala balík. Je to prvý krok s mestom a kódom pobočky. | „Received by carrier“ |
| `Departed Pickup Point`, `离开收寄点` | Opustil miesto, kde ho HYWL prevzala. | „In transit“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | V spracovateľskom centre v Číne a potom jeho opustenie. | „In transit“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Prišiel do spracovateľského centra a potom z neho odišiel. | „In transit“ |
| `Received by Carrier`, `承运商接收` | Dopravca na linke HYWL prevzal balík od HYWL. Nejde o novú zásielku. | „In transit“ |
| `Departure from`, `启运` | Odišiel z miesta uvedeného v zátvorke. | „In transit“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | Na ceste. Čínština hovorí, že sa pohybuje vnútri Číny po hlavnej linke. | „In transit“ |
| `Customs Clearance Completed`, `出口清关完成` | Čínske vývozné colné konanie je hotové. Nie je to colnica vašej krajiny. | „In transit“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Opustil medzinárodný uzol a potom dorazil do tranzitného uzla cestou. | „In transit“ |
| `Arrival at` | Dorazil do cieľovej krajiny, uvedenej jej kódom v zátvorke. | „In transit“ |
| `邮件在该国内转运中` | Pohybuje sa vnútri cieľovej krajiny. | „In transit“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | V spracovateľskom centre vo vašej krajine a potom odchod z neho, s vaším mestom v zátvorke. | „In transit“ |
| `Dispatching`, `出门投递` | Na ceste k doručeniu. | „Out for delivery“ |
| `Delivered`, `已妥投` | Doručené. | „Delivered“ |

**Miesta.** Kroky HYWL vo vašej krajine uvádzajú vaše mesto a PSČ, a prvý krok mesto a kód pobočky. Ako miesto každého kroku uvádza Peek iba mesto, text kroku si však ponecháva PSČ aj meno za „signed by“ alebo 签收人 tak, ako ich píše HYWL. Zdieľaný odkaz ukáže doručenie ako „Delivered“ a vynechá ostatné kroky, ktoré uvádzajú vaše mesto a PSČ.

**Kroky v dvoch jazykoch.** Keď HYWL zapíše krok po anglicky a potom po čínsky s rovnakým miestom (napríklad `Dispatching`, potom `出门投递`), Peek ponechá iba anglickú polovicu s miestom v hranatých zátvorkách.

**Časy.** Sledovanie HYWL vypisuje každý čas bez časového pásma. Kroky, ktorých miesto je napísané po čínsky alebo leží v Šen-čene, Kantone, Tung-kuane, Chuej-čou či Hongkongu, sú v pekinskom čase: v zime je 20:00 tam poludnie v Londýne a 7:00 ráno v New Yorku.

**Kroky datované dopredu.** Sledovacia stránka HYWL uvádza, že jej pracovníci zakladajú objednávky a udržiavajú sledovanie v internom systéme. Záznam môže obsahovať kroky s dátumom neskorším než okamih, keď sa pozeráte, a sledovanie HYWL ich aj tak zobrazuje, pod statusom, ktorý môže byť tiež popredu. Peek každý takýto krok zo sledovania HYWL zadrží, kým jeho čas neuplynie: krok v Číne podľa pekinského času, akýkoľvek iný čítaný ako UTC. Peek sa riadi krokmi, ktoré ponechá, nie statusom HYWL. Krok datovaný dopredu sa ešte nestal, ani `Delivered`.

## Kto doručuje balíky HYWL

Web HYWL uvádza, že ponúka linky s doručením do zahraničia, ale nemenuje žiadnu spoločnosť, ktorá ich doručuje, a sledovanie HYWL nedáva ani názov spoločnosti, ani jej číslo pre balík. Kód Peeku tiež žiadnu neuvádza pre žiadnu krajinu. Peek preto nevie, kto doručuje balíky HYWL v USA, Veľkej Británii, Írsku, Kanade ani Austrálii, a nemôže im balík odovzdať.

Vlastné kroky HYWL vedú až k doručeniu: `Dispatching`, potom `Delivered`. Peek nenašiel žiadne dodacie lehoty HYWL ani pravidlá pre pokusy o doručenie, oznámenia, výdajné miesta či úložnú lehotu: tie patria doručujúcej spoločnosti. Ak sa doručenie pokazí, spýtajte sa predajcu, ktorá spoločnosť vašu objednávku doručuje a aké je jej sledovacie číslo, a potom si pozrite [nezastihnutý príjemca](guide:missed-delivery).

## Balík HYWL neprišiel alebo sledovanie stojí

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** Sledovanie HYWL to píše, keď nemôže číslo nájsť alebo neodpovedá: „momentálne nemožno získať sledovanie, skontrolujte, či je číslo správne, alebo to skúste neskôr“. Skontrolujte číslo znak po znaku veľkými písmenami. Ak sa ani po niekoľkých dňoch nič neobjaví, spýtajte sa predajcu, či bol balík naozaj odoslaný.

**„已查到单号，暂无更多轨迹节点。“** „Číslo nájdené, zatiaľ žiadne ďalšie kroky sledovania“: objednávka existuje, ale HYWL k nej ešte nepridala žiadne kroky. Spýtajte sa predajcu, kedy bol balík odovzdaný.

**Sledovanie HYWL ukazuje viac než Peek.** Peek zadržiava kroky zo sledovania HYWL datované po okamihu kontroly, takže stránka HYWL môže ukazovať kroky, ktoré Peek neukazuje. Skontrolujte ich časy: krok datovaný dopredu sa ešte nestal. Riaďte sa odhadom doručenia z obchodu a kontaktujte predajcu, len čo lehota uplynie. Viac v sprievodcoch [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie balíka z Číny](guide:tracking-from-china).

**Nič po `Arrival at`.** Balík dorazil do vašej krajiny. V Írsku a zvyšku EÚ podlieha online objednávka z krajín mimo EÚ clu €3 za druh produktu pri hodnote €150 alebo menej (od 1. júla 2026) a od 1. novembra 2026 aj únijnému manipulačnému poplatku €2 za druh produktu bez ohľadu na hodnotu. HYWL neuvádza, kto ich platí. Ak ste vyzvaní na úhradu dovozných poplatkov, pozrite si [balíky zadržané na colnici](guide:customs). Ak stojí celé dni, spýtajte sa predajcu, ktorá spoločnosť ho doručuje a pod akým číslom.

**`Delivered`, ale nič neprišlo.** Najprv skontrolujte čas kroku: ak je ešte v budúcnosti, krok sa nestal. Ak už uplynul, ozvite sa predajcovi a spýtajte sa, ktorá spoločnosť doručovala. Pozrite si [doručené, ale nedostané](guide:delivered-not-received).

**Stratené alebo vrátené.** Balík u HYWL objednal predajca, takže práve predajcu alebo trhovisko žiadajte o vrátenie peňazí či nový balík. Pozrite si [stratené balíky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontaktné číslo a zákaznícky servis HYWL

Podľa stavu z 30. októbra 2026 je web HYWL v čínštine a určený pre predajcov objednávajúcich zásielky. Uvádza adresu vo štvrti Yantian v Šen-čene a nápis 待补充 („bude doplnené“) tam, kde má byť telefónne číslo a e-mail.

Balík u HYWL objednal predajca, takže je tým správnym kontaktom k vašej objednávke; ak neodpovedá, obráťte sa na trhovisko.

## Sledovanie balíka HYWL cez Peek

[Peek](/) si nemôže byť číslom HYWL istý len podľa jeho tvaru. Napriek tomu ho vložte: Peek sleduje viac než 5 500 dopravcov. Pri pridávaní sa Peek spýta sledovania HYWL („Checking tracking services…“) a zobrazí „Huiyi Logistics has this parcel.“, keď sledovanie číslo pozná. Inak stlačte „Change“ a vyberte Huiyi Logistics v sekcii „Fits this number“ (nájde ho aj zadanie HYWL alebo 汇一物流), prípadne pri už pridanom balíku použite „Change carrier“.

Ak pridáte číslo TRK bez výberu dopravcu a HYWL ho ešte neeviduje, Peek zobrazí „Probably Huiyi Logistics“ a „Waiting for Huiyi Logistics’s first scan“ a naďalej sa pýta. Po týždni vás požiada o kontrolu čísla alebo výber iného dopravcu.

Peek ukazuje status, každý krok s jeho miestom a cieľovú krajinu, keď ju záznam HYWL obsahuje. Kroky v Číne číta v pekinskom čase, pri ostatných určí čas podľa miesta alebo úseku cesty a každý čas zobrazuje v časovom pásme vášho zariadenia, od najnovších; na peektracker.com a v aplikáciách pre iPhone a Android končí história riadkom „Times are in your time zone:“ a názvom pásma. Vynecháva krajinu pôvodu. Kým je balík na ceste, trasa na vašej vlastnej mape môže končiť vo vašom meste; zdieľané odkazy ju neukazujú. HYWL neposkytuje očakávaný dátum doručenia, hmotnosť, doručujúcu spoločnosť ani jej číslo, meno odosielateľa či príjemcu ani potvrdenie o doručení, takže Peek nič z toho neukazuje.

Keď nie je sledovanie HYWL dostupné, spýta sa Peek namiesto toho sledovacích služieb a zobrazí históriu, ktorú majú uloženú, ich slovami. Ich kópie môžu obsahovať kroky datované dopredu, ale krok datovaný viac než hodinu po kontrole Peeku sa nikdy nestane statusom balíka. Skontrolujte preto čas každého kroku.

Peek zostáva pri sledovaní HYWL: ak vám predajca dá číslo doručujúcej spoločnosti, pridajte ho ako samostatný balík. Kým máte balík otvorený alebo v deň doručenia so zapnutými notifikáciami, kontroluje Peek až každých 10 minút. So záznamom `Dispatching` alebo `出门投递` ukazuje balík „Out for delivery“ a za rovnakých podmienok kontroluje Peek až každé 2 minúty, ale len kým odpovedá vlastné sledovanie HYWL, v deň tohto kroku a od 6:00 miestneho času; kým odpovedajú sledovacie služby, je to každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút len vtedy, keď máte balík otvorený alebo zapnuté notifikácie. Inak, a po dvoch dňoch bez správ (po 12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“), kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže upozorňovať na každý sken, len na dôležité kroky alebo len na doručenie: „Important steps“ zahŕňa `Dispatching` a `Delivered`, nie vývozné colné konanie či triedenie HYWL. Peek nemôže za vás kontaktovať HYWL ani predajcu.

## Otázky o sledovaní HYWL

### Čo je HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), logistická spoločnosť v Šen-čene v Číne. Uvádza, že bola založená v roku 2013 a posiela balíky do zahraničia pre cezhraničných online predajcov a obchodné firmy. Jej čísla začínajú na TRK alebo majú D medzi číslicami.

### Kde môžem sledovať balík HYWL?

V poli vyššie, alebo na sledovaní HYWL na szhywl.it.com v čínštine: zadajte číslo veľkými písmenami a stlačte 官网查询. Druhé tlačidlo, 17TRACK 查询, otvorí rovnaké číslo v sledovacej službe 17TRACK.

### Čo znamenajú 出门投递 a 已妥投 v sledovaní HYWL?

出门投递 znamená na ceste k doručeniu, v anglickom znení HYWL `Dispatching`. 已妥投 znamená doručené: `Delivered`. Skontrolujte čas kroku: sledovanie HYWL zobrazuje aj kroky datované dopredu, a tie sa ešte nestali.

### Kto doručuje balíky HYWL v mojej krajine?

HYWL to neuvádza a jej sledovanie neposkytuje žiadnu doručujúcu spoločnosť ani číslo; kód Peeku tiež žiadnu neuvádza. Spýtajte sa predajcu, ktorá spoločnosť doručuje vašu objednávku.

### Koho kontaktovať kvôli chýbajúcemu balíku HYWL?

Predajcu, u ktorého ste objednali: ten balík u HYWL objednal. Web HYWL neuvádza telefónne číslo ani e-mail, len 待补充 („bude doplnené“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – názov spoločnosti, Šen-čen, 2013, zákazníci a služby, doručovanie do zahraničia, dve tlačidlá sledovania, adresa v Yantiane, telefón a e-mail „bude doplnené“
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – verejné sledovanie, objednávky a sledovanie vedené v back office, jeho správy, časy vypisované ako boli uložené, odkaz otvárajúci jeden balík
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za druh produktu do €150 od 1. júla 2026, manipulačný poplatok €2 od 1. novembra 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvary čísel a ich slabá zhoda, odkazy, kódy, formulácie a fázy, anglická časť dvojjazyčných krokov, miesta a PSČ, pekinský čas, zadržiavanie krokov datovaných dopredu, žiadna doručujúca spoločnosť, čo Peek zobrazuje a vynecháva
:::
