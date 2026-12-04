---
title: Sledovanie zásielky GZYL z Číny: číslo YL…YQ a stavy
description: Ako sledovať balík z Číny poslaný cez GZYL (广州云链): ako vyzerá číslo YL…YQ, čo znamenajú stavy a prečo sledovanie môže ukázať Delivered, hoci balík neprišiel.
slug: gzyl-sledovanie-zasielky
published: 2026-11-03
updated: 2026-11-21
---

GZYL (广州云链, Guangzhou Yunlian) je 广州云链货运代理有限公司, špedičná firma z mesta Guangzhou (Kanton) v Číne. Ak vám čínsky e-shop poslal objednávku cez GZYL, číslo zásielky má tvar YL, desať číslic a YQ: vložte ho do poľa vyššie. Webová stránka GZYL, yunlianhouyun.com, je po čínsky a jej vyhľadávanie zásielok (小包查询) otvára sledovanie, ktoré beží na IP adrese bez doménového mena. Údaje v ňom berte s rezervou: GZYL zapisuje veľkú časť cesty balíka vopred, takže krok, ktorý tam uvidíte, nemusí byť skutočný sken, a to ani `Delivered`.

## Číslo zásielky GZYL: ako vyzerá

Čísla zásielok GZYL majú tvar YL, desať číslic a YQ, spolu 14 znakov. Príklady s vymyslenými číslicami:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `YL0000000000YQ` | YL, desať číslic a YQ: tvar čísel GZYL. Peek ho overí v sledovaní GZYL. |
| `YL7380000000YQ` | YL738, sedem číslic a YQ: podľa tohto tvaru Peek hneď rozpozná GZYL. |
| `YL000000000YQ` | Len deväť číslic: to nie je tvar GZYL. Skontrolujte, či nechýba číslica. |
| `GZXH0000000000YQ` | GZXH, desať číslic a YQ: Xinghe Freight (星和货运), iná špedičná firma. Jej zásielky ukazuje sledovanie GZYL, s rovnakým znením krokov. |
| `JXCAA0000000000YQ` | Aj toto číslo končí na YQ, ako čísla mnohých čínskych špeditérov, ale začína sa na JXC: je to číslo Juxi Express. |

Medzery ani malé písmená pri vkladaní čísla do Peeku nevadia.

**Kde ho nájdete.** Predajca si u GZYL objedná prepravu a číslo vám pošle. Ak ho nemáte, vypýtajte si ho od predajcu.

## Čo znamenajú stavy zásielky GZYL

GZYL píše svoje kroky po anglicky, aj s preklepmi. Peek ich ukáže v pôvodnom znení a zásielke navyše priradí vlastný stav. Aplikácia Peek nie je v slovenčine, takže aj tento stav uvidíte po anglicky: „Label created“ (štítok vytvorený), „Received by carrier“ (prevzatá prepravcom), „In transit“ (na ceste), „At customs“ (na colnici) alebo „Delivered“ (doručená). Kroky GZYL v poradí, v akom sa zvyčajne objavujú:

| GZYL píše | Čo to znamená pre vás | Peek ukáže |
| --- | --- | --- |
| `Order information received` | Predajca poslal GZYL údaje o objednávke. GZYL balík ešte nemá. | „Label created“ |
| `Arrive at the cross border receiving point` | GZYL už balík má: je to prvý sken u GZYL. | „Received by carrier“ |
| `Goods leave the operation center` | Balík opustil prevádzkové centrum GZYL. | „In transit“ |
| `Arrive at the international airport` | Balík je na letisku a čaká na let. | „In transit“ |
| `Departing from the airport` | Lietadlo odletelo. | „In transit“ |
| `Item arrives at destination airport` | Balík priletel do vašej krajiny. | „In transit“ |
| `local carrier Agent Import customs clearance` | Colný zástupca vo vašej krajine vybavuje dovozné colné konanie. | „At customs“ |
| `The import customs keep it for inspection` | Colníci vo vašej krajine balík kontrolujú. | „At customs“ |
| `Customs clearance completed` | Balík je preclený a pokračuje ďalej. | „In transit“ |
| `Internationaliy Package received at processing center` | Spracovateľské centrum vo vašej krajine prevzalo preclený balík. Nejde o nové prevzatie: GZYL mal balík už oveľa skôr. | „In transit“ |
| `Leave the email processing center` | Balík odišiel z tohto spracovateľského centra. | „In transit“ |
| `Arrival sorting, distribution center` | Balík je v distribučnom centre vo vašej krajine; GZYL za text dopíše názov mesta. | „In transit“ |
| `Leaving the sorting center` | Balík odchádza z triediaceho centra; aj tu je za textom mesto. | „In transit“ |
| `Package is on the way` | Balík putuje ďalej po vašej krajine, za textom je mesto. Neznamená to, že ho kuriér už vezie k vám. | „In transit“ |
| `Delivered` | Doručenie, za textom je mesto. Môže to byť len plán, nie sken (pozrite nižšie). | „Delivered“ s poznámkou o pevnom harmonograme, ak tento krok Peek nezadrží (pozrite nižšie) |

Mesto, ktoré GZYL dopíše za tieto texty, ukáže Peek ako miesto kroku.

**Cez Spojené štáty.** V sledovaní sa môže objaviť aj `Los Angeles Processing Center has received it` s mestom v hranatých zátvorkách za textom: spracovateľské centrum v USA prevzalo balík na ceste do cieľovej krajiny. Peek ukáže „In transit“.

**Riadok po čínsky.** Pri objednávke, ktorá ešte nemá žiadny sken, zapíše platforma, na ktorej beží sledovanie GZYL, sama riadok `货物电子信息已经收到`, teda že elektronické údaje o tovare boli prijaté. Predajca objednávku vytvoril, ale balík ešte nikto nenaskenoval. Peek tento riadok ukáže po čínsky, so stavom „Label created“.

**Cez China Post.** Objaviť sa môže aj `广州处理中心已收寄` s mestom v zátvorkách za textom: China Post, čínska pošta, prevzala balík vo svojom spracovateľskom centre v Guangzhou a GZYL tento riadok preberá po čínsky. Pri číslach Xinghe Freight znamená `香港处理中心已收寄` to isté prevzatie, v spracovateľskom centre v Hongkongu. Aj Peek ukáže oba riadky po čínsky, so stavom „Received by carrier“.

**Časy.** Všetky časy v sledovaní GZYL sú v pekinskom čase, aj pri krokoch vo vašej krajine, a časové pásmo sa pri nich neuvádza. Krok o 20:00 pekinského času je v zime 13:00 slovenského času, v lete 14:00.

**Kroky zapísané vopred.** GZYL vie zapísať celú cestu balíka vopred, od prevzatia až po posledný krok vo vašej krajine, dávno predtým, než nastane čas uvedený pri krokoch. Sledovanie potom ukáže každý krok, až keď jeho čas príde. Takto zapísaný krok je plán, nie sken vášho balíka. Rovnako to robí aj Meiteshun, špeditér, ktorý používa tú istú platformu sledovania. Plán GZYL sa potom končí krokom `Delivered`, ktorý platforma pridáva hromadne večer toho dňa, ktorý je pri ňom uvedený: s dátumom dňa po poslednom kroku plánu a s časom v pracovnej dobe v Pekingu, bez ohľadu na to, v ktorej krajine bývate. Služby sledovania zásielok, ktoré údaje GZYL preberajú, môžu tieto kroky ukazovať tiež. `Delivered` v sledovaní GZYL alebo v takej službe preto nedokazuje, že balík dorazil.

## Kto doručuje zásielky GZYL na Slovensku

Peek nevie, kto zásielky GZYL na Slovensku doručuje: kroky GZYL vo vašej krajine neuvádzajú žiadnu firmu a Peek nemôže sledovanie zásielky GZYL odovzdať pošte ani kuriérovi na Slovensku. Jediný doručovateľ, ktorému Peek dokáže zásielku GZYL odovzdať, je Swiss Post (švajčiarska pošta), a to vo Švajčiarsku a v Lichtenštajnsku.

Peek u GZYL nenašiel lehoty doručenia ani pravidlá pre pokusy o doručenie, výdajné miesta či úložnú dobu: to všetko určuje firma, ktorá zásielku doručuje. Opýtajte sa predajcu, ktorá firma vám objednávku doručí a pod akým číslom ju môžete sledovať.

## Zásielka GZYL neprichádza alebo sa sledovanie nehýbe

**Len `Order information received` alebo `货物电子信息已经收到`.** Predajca objednávku vytvoril, ale GZYL balík ešte nenaskenoval. Ak ani deň po takom kroku nepribudne nič ďalšie, Peek pod „Label created“ doplní: „The sender hasn’t handed it to GZYL yet.“ Teda: odosielateľ balík GZYL ešte neodovzdal a sledovanie sa začne, až keď to urobí. Ak ani po niekoľkých dňoch nič nepribudne, opýtajte sa predajcu, či balík naozaj odoslal.

**Zásielka uviazla na colnici.** Ak od vás žiadajú dovozné poplatky, pozrite si návod [o zásielkach na colnici](guide:customs) (v angličtine). Od 1. novembra 2026 sa okrem cla platí aj manipulačný poplatok Únie: 2 eurá za každú položku colného vyhlásenia, rovnako ako pri 3-eurovom cle, ale bez ohľadu na hodnotu tovaru. Ak ho e-shop nezahrnul do ceny, platí ho ten, kto zásielku colne deklaruje, zvyčajne prepravca, a ten ho môže pred doručením žiadať od vás. Finančná správa upozorňuje, že ak platforma pri objednávke účtuje poplatok nazvaný „clo“ alebo „colný poplatok“, jeho zaplatenie ešte neznamená, že clo či manipulačný poplatok dostal colný orgán: ak ich predajca neodvedie, budete ich musieť zaplatiť znova. Ak tam zásielka leží niekoľko dní, dajte vedieť predajcovi.

**Sledovanie GZYL alebo služba sledovania zásielok ukazuje viac ako Peek.** Peek nepočíta ako skeny tri druhy krokov: kroky zapísané vopred, pred časom, ktorý uvádzajú, `Delivered`, ktorým sa končí plán GZYL, a kroky s časom neskorším než posledná kontrola Peeku (pozrite nižšie). Kroky navyše teda môžu byť plán GZYL, nie skeny. Krok zapísaný vopred sa nikdy nepočíta ako sken: nemení stav ani očakávaný dátum a neposiela upozornenia. Keď Peek zadrží kroky, ktoré GZYL zapísal vopred, história sledovania v Peeku sa začína jedným riadkom, kým zásielka nie je doručená či vrátená: „GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ Teda: stránka GZYL uvádza celú trasu vopred, vrátane doručenia, a tieto kroky nie sú skutočné skeny. Cez „Show them“ (ukázať ich) za ním uvidíte tieto kroky sivou farbou, od najnovšieho, každý s dňom, ktorý mu dal GZYL: „Predicted for Mon 12 Oct“ (predpoveď na pondelok 12. októbra), kým ten deň nenastal, a „Written in advance for Mon 12 Oct“ (zapísané vopred na pondelok 12. októbra), keď už uplynul. Ak je niektorý z nich doručenie, ktorého čas už nastal, a žiadny sken neuvádza, že zásielka bola doručená alebo vrátená, Peek pridá pod stav: „GZYL’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Teda: toto doručenie GZYL zapísal vopred, nie je to skutočný sken; ak nič neprišlo, opýtajte sa predajcu. Riaďte sa termínom doručenia, ktorý vám dal e-shop, a keď uplynie, napíšte predajcovi. Viac v návode [o sledovaní zásielok z Číny](guide:tracking-from-china) (v angličtine).

**`Delivered`, ale nič neprišlo.** Tento krok môže byť súčasťou plánu GZYL, nie sken. Ak zásielku nedoručuje Swiss Post, Peek pod „Delivered“ napíše: „GZYL updates on a fixed schedule, with no signature. If nothing came, ask the seller.“ Teda: sledovanie GZYL ide podľa pevného harmonogramu a neukazuje podpis; ak nič neprišlo, opýtajte sa predajcu. Napíšte mu, že balík neprišiel, a zistite, ktorá firma ho doručuje a pod akým číslom. Viac v návode [keď sledovanie ukazuje doručenie, ale zásielku nemáte](guide:delivered-not-received) (v angličtine).

**Nič sa nenašlo.** Ak GZYL číslo nepozná, jej sledovanie ukáže jeden výsledok: vaše číslo pod 参考号 (referenčné číslo) a všetky ostatné polia prázdne. Peek berie takú odpoveď ako znak, že číslo sa nenašlo: na peektracker.com ukazuje „Waiting for GZYL“ (čaká sa na GZYL) a o dva dni neskôr „Check the tracking number“ (skontrolujte číslo zásielky). Číslo porovnajte znak po znaku so správou od predajcu.

**Stratená alebo vrátená zásielka.** Prepravu u GZYL objednal predajca, preto o vrátenie peňazí alebo nový balík žiadajte jeho, prípadne platformu, na ktorej ste nakupovali. Viac v návode [o stratených zásielkach](guide:lost-parcel) (v angličtine).

## Kontakt na GZYL

K 4. novembru 2026 uvádza kontaktná stránka (联系我们) webu GZYL, po čínsky, nonstop linku, účet WeChat a účet QQ popredajného servisu, no nič pre príjemcov: tieto kanály slúžia zákazníkom GZYL, teda predajcom. Prepravu objednal predajca, preto sa s otázkami o objednávke obráťte naňho, a ak neodpovedá, na platformu, kde ste nakupovali.

## Sledovanie zásielok GZYL v Peeku

Číslo, ktoré sa začína na YL738 a pokračuje siedmimi číslicami a YQ, [Peek](/) podľa tvaru hneď priradí GZYL a ukáže „Detected carrier“ (rozpoznaný prepravca). Pri iných číslach s YL, desiatimi číslicami a YQ je tvar len slabý náznak. Vložte ho aj tak: Peek sleduje viac ako 4 500 prepravcov. Kým číslo pridávate, Peek sa opýta sledovania GZYL a zobrazí „Checking tracking services…“ (overujú sa služby sledovania). Ak sledovanie GZYL k číslu vráti výsledok, hoci aj ten prázdny, ktorý ukazuje pre neznáme číslo, Peek ukáže „GZYL has this parcel.“ (GZYL túto zásielku eviduje). Ak nie, kliknite na „Change“ (zmeniť) a vyberte GZYL v časti „Fits this number“ (zodpovedá tomuto číslu); GZYL nájdete aj vtedy, keď napíšete 广州云链. Pri zásielke, ktorú už máte pridanú, použite „Change carrier“ (zmeniť prepravcu). Funguje aj referenčné číslo od predajcu, ale len keď GZYL vyberiete sami: kliknite na „Change“ (alebo „Change carrier“) a vyhľadajte GZYL. Peek potom ukáže aj číslo, pod ktorým GZYL objednávku vedie, s označením „GZYL tracks this as“ (GZYL ju sleduje pod číslom). Peek však z čísla odstraňuje pomlčky, takže referenčné číslo s pomlčkami sa nenájde: vtedy si od predajcu vypýtajte číslo YL…YQ.

Peek číta priamo sledovanie GZYL a ukazuje stav, každý krok aj s miestom a cieľovú krajinu, ak ju záznam GZYL uvádza. Časy číta podľa pekinského času a ukazuje ich v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android sa história sledovania končí riadkom „Times are in your time zone:“ (časy sú vo vašom časovom pásme) a názvom pásma. Mená, adresu, PSČ, hmotnosť, platobné údaje, podpis a doklad o doručení, ktoré záznam GZYL môže obsahovať, Peek vynechá. Predpokladaný dátum doručenia neukazuje: GZYL ho neuvádza.

Peek zadrží každý krok zapísaný viac ako 12 hodín pred časom, ktorý uvádza, každý krok zapísaný v tej istej sekunde ako krok zapísaný viac ako pol hodiny pred svojím časom (okrem registrácie objednávky), aj každý krok s časom neskorším, než je okamih kontroly podľa pekinského času. Ak má objednávka kroky zapísané vopred, zadrží aj `Delivered`, a to aj vtedy, keď bol zapísaný v deň, ktorý uvádza. Keď dátové rozhranie sledovania nemá k číslu žiadny krok, Peek namiesto neho číta webovú stránku sledovania GZYL; tá neukazuje, kedy bol krok zapísaný, preto tam Peek zadrží každý `Delivered`. Riadi sa krokmi, ktoré ukáže, nie súhrnným stavom v zázname GZYL. Ak Peek zadrží všetky kroky objednávky, nemá k nej zatiaľ históriu sledovania. Na peektracker.com vtedy ukazuje „Waiting for GZYL“ (čaká sa na GZYL) bez toho, aby vás žiadal o kontrolu čísla: kroky zapísané vopred berie Peek ako znak, že GZYL objednávku má, rovnako ako pri zásielke, ktorú GZYL už eviduje, len ju ešte nenaskenoval. Peek sa ďalej pýta sledovania GZYL. Keď služby sledovania zásielok ukazujú kópie krokov, ktoré Peek zadržal ako plán GZYL, `Delivered` vrátane, Peek ich tiež vynechá, aj keď iné kroky objednávky ukazuje. Ak je však sledovanie GZYL nedostupné, Peek sa opýta služieb sledovania zásielok a ich kópie môžu obsahovať aj kroky, ktoré GZYL zapísal vopred.

Peek zostáva pri GZYL; inej firme odovzdá zásielku jedine Swiss Post. Ak vám predajca dá číslo od firmy, ktorá zásielku doručuje, pridajte ho do Peeku ako samostatnú zásielku. Kým máte zásielku otvorenú v Peeku alebo v deň doručenia so zapnutými upozorneniami, Peek ju kontroluje najviac každých 10 minút, inak raz za hodinu. Keď má zásielka stav „Out for delivery“ (doručovateľ ju vezie k vám), kontroluje ju v ten deň od 6:00 miestneho času (alebo, ak firma uvedie časové okno, od pol hodiny pred jeho začiatkom) najviac každé 2 minúty, kým odpovedá vlastné sledovanie GZYL alebo Swiss Post. Cez sledovacie služby ju kontroluje raz za hodinu, po dni bez nového skenu každé 3 hodiny a v deň doručenia najviac každých 15 minút, za rovnakej podmienky. Žiadny krok GZYL, ktorý Peek pozná, však tento stav nemá. Ak dva dni nepribudne nový sken (alebo 12 hodín, kým má zásielka stav „Label created“ alebo „Received by carrier“), kontroluje ju už len raz za hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Upozornenia si vyberiete sami: „Every scan“ (každý sken), „Important steps“ (dôležité kroky) alebo „Delivery only“ (len doručenie). Pri „Important steps“ vás Peek upozorní na dva colné kroky GZYL a na `Delivered`, nie na lety ani triedenie. Kontaktovať GZYL ani predajcu za vás Peek nemôže.

## Časté otázky o sledovaní zásielok GZYL

### Čo je GZYL (广州云链)?

GZYL je 广州云链货运代理有限公司 (Guangzhou Yunlian), špedičná firma z mesta Guangzhou v Číne. Jej čísla zásielok majú tvar YL, desať číslic a YQ.

### Je každé číslo YL…YQ od GZYL?

Nie s úplnou istotou. YL, desať číslic a YQ je tvar čísel GZYL a žiadny iný prepravca v katalógu Peeku ho nepoužíva. Číslo, ktoré sa začína na YL738, priradí Peek GZYL už podľa tvaru; pri každom inom sa najprv opýta sledovania GZYL. S deviatimi alebo jedenástimi číslicami to nie je tvar GZYL.

### Prečo GZYL ukazuje zásielku ako doručenú, hoci neprišla?

Môže to byť súčasť plánu GZYL. GZYL zapisuje veľkú časť cesty balíka vopred a končí ju krokom `Delivered`, a takéto kroky sú plán, nie skeny. Peek ich zo sledovania GZYL nepočíta ako skeny, `Delivered` vrátane, a ak „Delivered“ predsa ukáže, pripíše pod neho, že sledovanie GZYL ide podľa pevného harmonogramu. Napíšte predajcovi, že balík neprišiel, a opýtajte sa, ktorá firma ho doručuje.

### Kto doručuje zásielky GZYL na Slovensku?

Peek to nevie: kroky GZYL vo vašej krajine neuvádzajú žiadnu firmu. Opýtajte sa predajcu, ktorá firma vám objednávku doručí a pod akým číslom, a toto číslo pridajte do Peeku ako samostatnú zásielku. Sám odovzdať zásielku GZYL inej firme vie Peek len vo Švajčiarsku a v Lichtenštajnsku, a to Swiss Post.

:::sources
- [广州云链货运代理有限公司 (GZYL): úvodná stránka (po čínsky)](http://yunlianhouyun.com/) – názov firmy, web po čínsky, vyhľadávanie zásielok (小包查询) v sledovaní GZYL
- [广州云链货运代理有限公司 (GZYL): 联系我们 (kontakt, po čínsky)](http://yunlianhouyun.com/contact.html) – nonstop linka, WeChat a QQ popredajného servisu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názov firmy a ďalšie mená, sledovanie na IP adrese, tvary YL…YQ: YL738 rozpoznaný hneď, ostatné ako slabý náznak, Xinghe Freight v sledovaní GZYL a prevzatie v Hongkongu, vyhľadávanie podľa čísla alebo referenčného čísla s pomlčkami, texty krokov a ich stavy, riadky po čínsky, mestá za textami, pekinský čas, plán zapísaný vopred a `Delivered`, ktorým sa končí, odpoveď pri neznámom čísle, webová stránka namiesto dátového rozhrania, Swiss Post ako jediné odovzdanie, čo Peek ukazuje, zadrží a vynechá
- [Finančná správa: Pri zásielkach z krajín mimo EÚ pribudne od 1. novembra poplatok 2 eurá](https://www.financnasprava.sk/sk/pre-media/novinky/archiv-noviniek/detail-novinky/_col-manip-popl-zasiel-eu-ts) – manipulačný poplatok Únie 2 eurá za položku colného vyhlásenia od 1. novembra 2026, vyberá ho colný orgán, nezávisí od hodnoty tovaru; „clo“ zaplatené platforme pri objednávke sa k colnému orgánu nemusí dostať a vtedy sa platí znova
- [Európska komisia: The temporary EUR 3 customs duty and the Union handling fee (PDF, v angličtine)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – poplatok platí ten, kto podáva colné vyhlásenie: platforma, predajca alebo prepravca
:::
