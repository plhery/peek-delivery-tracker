---
title: Sledovanie Jifan: čísla JFGJ, skeny a pekinský čas
description: Sledujte balík Jifan (吉凡国际物流) z Číny do USA: formát JFGJ…CN, význam stavov, doručenie cez UPS, pekinský čas a kedy kontaktovať predajcu.
slug: jifan-sledovanie-zasielky
published: 2026-12-05
updated: 2026-12-05
---

Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, alebo 吉凡国际物流) — je logistická spoločnosť zo Šen-čenu založená v roku 2017, ktorá posiela balíky z Číny do Spojených štátov letecky a po mori, pričom podľa jej slov v USA doručuje balíky do 68 kg UPS. Jej sledovacie čísla majú formát `JFGJ` + deväť číslic + `CN`. Vložte svoje do poľa vyššie alebo ho vyhľadajte veľkými písmenami v [sledovaní Jifan](https://www.szjf56.cn/index/tracknumber/track).

## Sledovacie číslo Jifan: ako vyzerá

Web Jifan svoje čísla neopisuje, ale majú jeden pevný tvar. JFGJ sú iniciály spoločnosti: 吉凡国际, Jifan Guoji, „Jifan International“. Všetky príklady nižšie sú vymyslené:

| Číslo | Čo to je |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, deväť číslic a CN: číslo Jifan. |
| `JFGJ48291057CN` | Len osem číslic: nie je to tvar Jifan a Peek neoznačí Jifan. Skontrolujte, či nechýba číslica. |
| `RR482910576CN` | Dve písmená, deväť číslic a CN: číslo [China Post](carrier:china-post), nie Jifan, napriek rovnakému zakončeniu CN. |

Na peektracker.com dostane číslo JFGJ…CN o jednu číslicu kratšie poznámku: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." V Peeku na malých písmenách, medzerách ani pomlčkách nezáleží. V sledovaní Jifan píšte číslo veľkými písmenami bez medzier.

**Kde ho nájsť.** V e-maile o odoslaní od predajcu alebo na stránke objednávky. Ak ho neviete nájsť, pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Na webe Jifan.** Sledovanie, 快件跟踪 (sledovanie balíkov), má tlačidlo 跟踪(Track). Prijme až 20 čísel naraz a nájde len balíky za posledné dva mesiace.

## Vysvetlenie stavov sledovania Jifan

Sledovanie Jifan je v čínštine, ale riadky sledovania (轨迹) sú v angličtine, najnovšie hore, každý so svojím časom (时间). Nad nimi súhrnný riadok uvádza cieľ (目的地), stav (状态) a najnovší riadok. Dva stavy, ktoré tam môžete vidieť:

| Sledovanie píše | Čo to znamená pre vás |
| --- | --- |
| `运输途中` | Čínsky „na ceste“. Prečítajte si riadky nižšie, aby ste videli, kde balík skutočne je. |
| `查询不到` | Čínsky „nedá sa nájsť“. Sledovanie pod týmto číslom nemá žiadny balík a nezobrazuje žiadne riadky. |

Potom nasledujú vlastné kroky Jifan v Číne, od údajov objednávky po odlet. Žiadny z nich neuvádza miesto. V poradí, v akom ich balík zvyčajne prechádza:

| Jifan píše | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Order information received` | Predajca poslal Jifan údaje o balíku. Jifan balík ešte nemá. | "Label created" |
| `Arrive at the cross border receiving point` | Jifan už balík má na mieste v Číne, kde prijíma balíky smerujúce do zahraničia. | "Received by carrier" |
| `Goods leave the operation center` | Balík opustil prevádzkové stredisko Jifan v Číne. | "In transit" |
| `Arrival at domestic internationality airport` | Na letisku v Číne pred odletom. `internationality` je vlastný pravopis sledovania. | "In transit" |

Po lete prichádzajú riadky od agenta Jifan v Spojených štátoch a od spoločnosti, ktorá doručuje: pristátie, dovozná colnica, potom triediace centrá. V USA sa niektoré z týchto riadkov začínajú mestom, štátom a kódom ZIP. Sledovanie Jifan beží na rovnakom systéme ako sledovanie [CTTYEX](carrier:cttyex) a zapisuje riadky rovnako, takže stránka CTTYEX uvádza znenia, s ktorými sa môžete stretnúť.

Riadok o dovoznom colnom konaní Peek číta ako "At customs". Prvý riadok doručujúcej spoločnosti vo vašom regióne zostáva "In transit", nie nový začiatok: Jifan má balík už z Číny. Riadok hovoriaci o doručení balíka sa zobrazí ako "Delivered".

**Každý čas je pekinský čas.** Sledovanie Jifan vypisuje časy bez časového pásma. Každý z nich je pekinský čas (UTC+8), aj pre riadky zo Spojených štátov. Dátum v Pekingu sa mení o 16:00 UTC. Sken v New Yorku po 11:00 v zime (na poludnie v lete) alebo v Los Angeles po 08:00 v zime (09:00 v lete) preto ukazuje dátum nasledujúceho dňa.

## Kto doručuje balíky Jifan

Web Jifan uvádza štyri linky, všetky do Spojených štátov:

- **US economy small parcel** (美国经济小包-轻小件) pre ľahké ploché položky: pod 360 g a pod 1,8 cm hrúbky, priamymi nákladnými letmi, doručuje UPS kamkoľvek v USA vrátane zámorských ostrovov a vojenských adries. Jifan hovorí, že sa dá sledovať po celej trase. Približne 10 až 12 kalendárnych dní.
- **US air small parcel** (美国空运小包标快): 0 až 4,5 kg, priamymi nákladnými letmi, doručuje UPS („UPS MI“, píše Jifan) kamkoľvek v USA vrátane zámorských ostrovov a vojenských adries. Približne 8 až 10 kalendárnych dní, uvádza spoločnosť.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): malé balíky do 4,5 kg sa doručujú rovnako ako letecká linka. Veľké, od 4,5 do 68 kg, idú cez UPS Ground, len na pevninské územie USA. Približne 20 až 25 kalendárnych dní.
- **Oversize by sea** (美国海运超大件专线): 100 až 2 000 kg na kus, na lodiach Matson a COSCO, potom kamiónom ku dverám, len pevninské USA. Približne 25 až 40 kalendárnych dní.

Pre svoje ekonomické balíky a malé balíky do 4,5 kg letecky alebo po mori Jifan hovorí, že celú cestu pokrýva jeden nákladný list (一单到底). Jeho sledovanie nemenuje doručujúcu spoločnosť a nedáva druhé číslo. Ak vám predajca dal aj číslo UPS, môžete ho sledovať cez [UPS](carrier:ups).

Jifan nezverejňuje pre príjemcov pravidlá o pokusoch o doručenie, oznámeniach ani výdajných miestach: tie má doručujúca spoločnosť. Pozrite si [zmeškané doručenia](guide:missed-delivery).

**Colnica.** Web Jifan príjemcom nič nehovorí o cle ani daniach. Čo môžete dlhovať, závisí od vašej krajiny: pozrite si [balíky zadržané na colnici](guide:customs).

## Balík Jifan sa neaktualizuje, je stratený alebo vrátený

Zákazníkmi Jifan sú firmy, ktoré s ním posielajú balíky, nie vy. Pri meškajúcom, stratenom, poškodenom alebo vrátenom balíku kontaktujte najprv predajcu alebo trhovisko.

**`查询不到` (nedá sa nájsť).** Skontrolujte číslo kvôli preklepu, napíšte ho veľkými písmenami a ak stále nefunguje, spýtajte sa predajcu. Balík zobrazuje "Waiting for Jifan" a Peek pokračuje v kontrolách. Ak Jifan číslo nepozná ani o dva dni neskôr a neodpovedal naň nikto iný, Peek zobrazí: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Len `Order information received`.** Jifan má údaje objednávky, nie balík. Ak niekoľko dní nepríde nič nové, spýtajte sa predajcu, či bol balík odovzdaný.

**Ticho po letisku.** Po `Arrival at domestic internationality airport` nemusí prísť nič nové, kým balík nepristane alebo nedorazí na colnicu v USA. Námorné balíky trvajú týždne, takže dlhé prestávky sú u nich bežné. Keď balík na ceste nemá nový riadok štyri dni, Peek ho označí dňom najnovšieho riadku ("No tracking update since Mon 12 Oct") a poznamená, že balíky často stíchnu na dlhých letoch, na colnici alebo cez víkend; po troch týždňoch bez noviniek radí spýtať sa predajcu. Pozrite si [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie balíkov z Číny](guide:tracking-from-china).

**Na colnici.** Sledovanie Jifan nezobrazuje žiadne clo ani poplatok na úhradu. Nemôže teda potvrdiť SMS ani e-mail s výzvou na platbu za balík Jifan. Skôr než čokoľvek zaplatíte, prečítajte si [podvodné SMS o doručení](guide:delivery-scam-texts).

**Stratený, poškodený alebo vrátený.** Web Jifan nemá pre príjemcov nič o reklamáciách ani vratkách. Svojim zákazníkom, odosielateľom, oznamuje, že platí za meškania a za stratený balík vráti poštovné a vyplatí rovnakú sumu ešte raz. To prebieha medzi Jifan a predajcom: požiadajte predajcu o vrátenie peňazí alebo nový balík. Pozrite si [stratené balíky](guide:lost-parcel), [poškodené balíky](guide:damaged-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

**Doručené, ale balík tam nie je.** Pozrite sa okolo domu a opýtajte sa susedov, potom to oznámte predajcovi: pozrite si [doručené, ale nedostané](guide:delivered-not-received).

## Kontakt na Jifan

Na [domovskej stránke](https://www.szjf56.cn/) Jifan v časti 联系我们 (kontaktujte nás):

- **Horúca linka**: 400-186-0001, na otázky (咨询电话), čínske servisné číslo. Jifan neuvádza otváracie hodiny a nehovorí, či odpovedá zo zahraničia alebo v angličtine.
- **E-mail**: 925930140@qq.com, adresa QQ Mail. Jifan nehovorí, kto ju číta ani v akom jazyku.
- **Kancelária**: Nanwan, Longgang District, Shenzhen.

Stránka je len v čínštine, bez kontaktného formulára, chatu či pomoci pre príjemcov. Ohľadom objednávky sa najprv obráťte na predajcu.

## Sledovanie balíka Jifan cez Peek

[Peek](/) okamžite rozpozná Jifan podľa čísla JFGJ…CN ("Detected carrier"): žiadny iný dopravca, ktorého Peek sleduje, tento tvar nepoužíva. Funguje aj odkaz na sledovanie Jifan s číslom JFGJ za `nos=`; ak odkaz obsahuje viacero čísel, Peek vezme prvé.

Akékoľvek iné číslo, ktoré vám dal predajca, vložte tak či tak: Peek sleduje viac než 4 500 dopravcov. Ak tvar čísla neurčí jedného, Peek sa spýta sledovacích služieb pri pridávaní alebo hneď po ňom. Ak dopravcu nemenuje, ťuknite na "Change" a vyberte toho, ktorého spomína predajca, alebo použite "Change carrier" pri už pridanom balíku. Peek číta sledovanie Jifan len pre čísla JFGJ: ak zvolíte Jifan pre iné číslo, riadok dopravcu ukáže, že Jifan "doesn’t issue numbers like this one".

Peek číta balík zo sledovania Jifan: jeho stav, každý riadok v angličtine sledovania a cieľovú krajinu. Keď riadok v USA začína mestom a štátom, Peek ich nastaví ako miesto skenu a kód ZIP vynechá. Každý čas sa číta ako pekinský a zobrazuje v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android história končí riadkom "Times are in your time zone:" a jeho názvom.

Stav v Peeku nasleduje najnovší riadok, ktorému rozumie, a súhrnný stav (`运输途中`) len vtedy, keď nerozumie žiadnemu. Riadok, ktorý Peek nepozná, číta podľa jeho slov.

Sledovanie Jifan nezobrazuje dátum doručenia, hmotnosť, názov služby, doručujúcu spoločnosť ani druhé číslo, takže ich nemá ani Peek. Pokračuje v sledovaní čísla JFGJ v sledovaní Jifan až do konca.

Kým sledovanie Jifan odpovedá, Peek kontroluje až každých 10 minút s balíkom na obrazovke alebo so zapnutými oznámeniami, ak sa doručenie očakáva dnes. Mimo obrazovky s vypnutými oznámeniami prebiehajú kontroly bežne každú hodinu. Keď odpovedá len sledovacia služba, Peek kontroluje každú hodinu, každé 3 hodiny, keď je najnovší sken deň starý, a až každých 15 minút v deň, keď balík vyrazí na doručenie — len kým ho máte otvorený alebo sú zapnuté oznámenia. Pri kontrolách priamo u samotného dopravcu po dvoch dňoch bez noviniek (12 hodinách, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu; rovnako cez dopravcu aj cez sledovaciu službu kontroluje každých 6 hodín po siedmich dňoch bez noviniek v stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na "Every scan", "Important steps" alebo "Delivery only". Nemôže za vás kontaktovať Jifan ani predajcu.

## Otázky o sledovaní Jifan

### Čo je Jifan International Logistics (吉凡国际物流)?

Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司), spoločnosť zo Šen-čenu podľa vlastných slov založená v roku 2017. Posiela balíky pre firmy z Číny kupujúcim v Spojených štátoch letecky a po mori. Jej čísla sa začínajú na `JFGJ` a končia na `CN`.

### Ako sledovať číslo JFGJ…CN?

Vložte ho do poľa vyššie alebo ho napíšte veľkými písmenami bez medzier do sledovania Jifan, [快件跟踪 na szjf56.cn](https://www.szjf56.cn/index/tracknumber/track) (prijíma až 20 čísel naraz a nájde len balíky za posledné dva mesiace).

### Kto doručuje balíky Jifan v USA a ako dlho to trvá?

Web Jifan hovorí, že UPS doručuje jeho americké letecké, ekonomické a malé námorné balíky Matson (UPS Ground pre námorné balíky od 4,5 do 68 kg; kamión až ku dverám pre nadrozmerný náklad od 100 do 2 000 kg). Uvedené časy sú približne 8 až 10 kalendárnych dní pre americkú leteckú prepravu, 10 až 12 pre malé ekonomické balíky, 20 až 25 pre námorné balíky Matson a 25 až 40 pre nadrozmerný náklad — riaďte sa odhadom predajcu pre svoju objednávku.

### Prečo časy sledovania Jifan vyzerajú o deň popredu?

Nie sú nesprávne: sledovanie Jifan vypisuje každý sken v pekinskom čase (UTC+8), aj pre skeny vnútri Spojených štátov. Peking je v zime o 13 hodín pred New Yorkom a o 16 hodín pred Los Angeles, takže sken po 11:00 v New Yorku alebo po 08:00 v Los Angeles ukazuje dátum nasledujúceho dňa. Peek zobrazuje každý čas v časovom pásme vášho zariadenia.

### Čo znamená 查询不到 v sledovaní Jifan?

Čínsky to znamená „nedá sa nájsť“: žiadny balík v sledovaní Jifan nezodpovedá tomu, čo ste napísali. Skontrolujte preklep, napíšte číslo veľkými písmenami a spýtajte sa predajcu, ak stále nefunguje. Balíky staršie ako dva mesiace už v sledovaní nie sú.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (domovská stránka)](https://www.szjf56.cn/) – názov spoločnosti, založená 2017, len linky do USA, hmotnosti a rozmery, doručenie UPS a UPS Ground, Matson a COSCO, obsluhované oblasti, kalendárne dni, jeden nákladný list, prísľub kompenzácie zákazníkom, horúca linka, e-mail, mestská časť kancelárie
- [Jifan: 快件跟踪 (sledovanie)](https://www.szjf56.cn/index/tracknumber/track) – čínske sledovanie poháňané 吉凡物流, tlačidlo Track, stĺpce výsledkov, balíky za posledné dva mesiace, 20 čísel naraz
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla JFGJ a iniciály, odkaz na sledovanie, systém CTTYEX, súhrnné stavy a anglické riadky, kroky Jifan v Číne, agent a doručujúca spoločnosť v zahraničí, pekinský čas, mestá, štáty a kódy ZIP, čo Peek zobrazuje a vynecháva
:::
