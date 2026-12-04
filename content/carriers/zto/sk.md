---
title: Sledovanie ZTO Express: čísla 中通快递, stavy a kontakt
description: Sledujte balík ZTO Express (中通快递) v Číne: 12- a 14-miestne čísla, význam 已签收 a 已代收, ZTO International 771, dodacie lehoty a 95311.
slug: zto-express-sledovanie-zasielky
published: 2026-12-04
updated: 2026-12-04
---

Sledujte balík ZTO Express (中通快递, Zhongtong) v pevninskej Číne vložením jeho 12-miestneho alebo 14-miestneho (začínajúceho sa na `7`) čísla nákladného listu (`运单号`) do poľa vyššie alebo v [čínskom sledovaní ZTO](https://www.zto.com/check). Spoločnosť ZTO, založená v Šanghaji 8. mája 2002 (38,52 miliardy balíkov v roku 2025), prepravuje balíky v rámci Číny, napríklad online objednávky na adresu v Číne alebo do skladu špeditéra, kde `已签收` ("Signed for") znamená, že balík prevzal špeditér. Medzinárodné zásielky idú cez [ZTO International](carrier:zto-international) s číslami na `771` na ztoglobal.com a pevninská infolinka ZTO je `95311`.

## Sledovacie číslo ZTO Express: ako vyzerá

ZTO ho nazýva číslom nákladného listu (`运单号`). Peek pozná dva tvary. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `784920573280` | 12 číslic: nákladný list ZTO Express, ale 12 číslic používajú aj [FedEx](carrier:fedex), [SF Express](carrier:sf-express) a ďalší. |
| `73184920573649` | 14 číslic začínajúcich sa na 7: tiež ZTO Express, tvar zdieľaný s DPD, SEUR, BRT a ďalšími. |
| `77100000000000` | 771 a ďalších 11 číslic: tvar ZTO International. Peek sa najprv pýta ZTO International. |

Na medzerách v Peeku nezáleží. Vlastné sledovanie ZTO prijíma až 10 čísel naraz oddelených čiarkou alebo medzerou.

**Kde ho nájsť.** Odosielateľ, zvyčajne obchod, si necháva svoju kópiu nákladného listu (`发件联`) a číslo odovzdáva v údajoch o odoslaní objednávky. Ak ho neviete nájsť, pozrite [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Na webe ZTO.** Zadajte číslo na zto.com/check a stlačte `查询` (hľadať). Sledovanie vás môže najprv požiadať o vyriešenie skladačky. Ak chcete dostávať každú aktualizáciu hneď, naskenujte QR kód na stránke cez WeChat.

## Vysvetlenie stavov sledovania ZTO Express

Každý sken má krátky čínsky názov kroku. Peek ho zobrazuje po anglicky:

| ZTO uvádza | Peek zobrazí | Stav v Peeku | Čo to pre vás znamená |
| --- | --- | --- | --- |
| `已取件` | "Collected" | Received by carrier | Kuriér ZTO ho vyzdvihol u odosielateľa. |
| `已收件` | "Received" | Received by carrier | Pobočka ZTO ho prijala. |
| `运输中` | "In transit" | In transit | Na ceste medzi uzlami a pobočkami ZTO. |
| `派件中` | "Out for delivery" | Out for delivery | Kuriér ho má na trase. |
| `已代收` | "Held at a collection point for the recipient" | Ready for pickup | Výdajné miesto, napríklad balíková stanica, ho prevzalo za vás. Choďte si poň. |
| `已签收` | "Signed for" | Delivered | Niekto ho podpísal (`签收`): vy, niekto za vás alebo sklad, kam bol poslaný. |
| `异常通知` | "Exception notice" | Needs attention | ZTO zaznamenala problém. Peek ukazuje len krok: celý riadok je vo vlastnom sledovaní ZTO. |

Ostatné kroky, ako vrátenie alebo presmerovanie, si v Peeku zachovávajú čínske slová ZTO.

**Poslané špeditérovi?** Potom `已签收` znamená, že sklad špeditéra balík podpísal a časť cesty ZTO sa skončila: ďalej preberá vlastné číslo špeditéra. ZTO prevádzkuje aj medzinárodnú konsolidačnú službu (`中通国际集运`), ktorá balíky v sklade spojí a pošle ďalej ako jeden; pre ňu volajte 95311 v pevninskej Číne a požiadajte o medzinárodné oddelenie.

## Doručenie ZTO Express v Číne: kuriéri, stanice a boxy

V pevninskej Číne balík prinesie kuriér ZTO, alebo čaká na balíkovej stanici (`驿站`), výdajnom mieste či v inteligentnom boxe (`智能快件箱`) blízko adresy: zmluva o službách ZTO s odosielateľmi povoľuje všetko z toho. Čínske pravidlá správy trhu expresných služieb (Express Market Administration Measures), platné od 1. marca 2024, stanovujú, že box alebo stanica vyžadujú váš súhlas a že pri doručení môžete skontrolovať balík podľa nákladného listu, pozrieť sa dovnútra alebo ho odmietnuť pri viditeľnom poškodení obalu či krehkom obsahu.

Zmluva ZTO vás tiež žiada natočiť si ako dôkaz vyzdvihnutie a otvorenie balíka zanechaného pri dverách, v boxe alebo na stanici. Doručenie vykonané podľa dohody sa považuje za potvrdené, ak nikto nevznesie písomnú námietku do troch dní.

Z FAQ ZTO:

- **Chýba kód do boxu?** Nájdite pobočku obsluhujúcu vašu adresu cez [vyhľadávanie pobočiek](https://www.zto.com/service/station) ZTO (`服务网点查询`) a zavolajte tam, alebo oznámte číslo nákladného listu na 95311, kde vám dajú číslo kuriéra alebo pobočky.
- **Žiada sa platba za balík ponechaný pridlho v boxe?** ZTO uvádza pri vyzdvihnutí ťuknúť na preskočiť (`跳过`) a nič neplatíte.
- **Požadujú poplatok za doručenie?** Doručujúca pobočka vám nesmie účtovať žiadny poplatok za doručenie.
- **Oznámili vám, že ste mimo doručovacej oblasti?** Vyzdvihnite si balík na pobočke alebo požiadajte odosielateľa o preposlanie iným kuriérom.
- **Nesprávna adresa?** Keď je balík v rozvoze alebo doručený, adresu už nemožno zmeniť. Predtým sa odosielateľ môže spýtať odosielajúcej pobočky ZTO; či sa dá adresa ešte zmeniť, závisí od toho, kde balík je.

## Balík ZTO sa neaktualizuje, stratil sa alebo vrátil

**Zatiaľ nič.** Ak sledovanie ZTO pod číslom nič nenájde, skontrolujte ho s predajcom. Medzitým balík zaradený pod ZTO Express ukazuje "Waiting for ZTO Express" a balík bez dopravcu "No tracking history yet".

**Žiadna aktualizácia.** Keď balík na ceste nemá 4 dni nový sken, Peek poznamená, že balíky často stíchnu, a pridá odkaz "Get help from ZTO Express" na kontaktnú stránku ZTO. Pozrite [prečo sa sledovanie neaktualizuje](guide:tracking-not-updating) a [sledovanie balíkov z Číny](guide:tracking-from-china).

**Stratený alebo poškodený (v pevninskej Číne).** Obráťte sa na predajcu: podľa zmluvy ZTO podáva písomnú reklamáciu odosielateľ do 30 dní od zistenia straty alebo poškodenia. Bez poistenia (`保价`) ZTO vypláca najviac 500 jüanov; pri poistenom balíku do deklarovanej hodnoty. Chýbajúci alebo poškodený obsah vnútri neporušeného obalu je vylúčený, preto balík pri prevzatí skontrolujte. Pozrite [stratené balíky](guide:lost-parcel).

**Vrátené.** V pevninskej Číne môže ZTO vrátiť balík späť, keď je adresa nejasná, balík odmietnete alebo dva pokusy o doručenie zlyhajú bez zavinenia ZTO. Pozrite [vrátené odosielateľovi](guide:returned-to-sender).

**Doručené, ale balík tu nie je.** `已代收` znamená, že ho pre vás drží výdajné miesto, a `已签收`, že niekto podpísal, nie vždy vy. Skontrolujte balíkové stanice a boxy v okolí, recepciu budovy a špeditéra, ak smeroval tam. Na podanie sťažnosti v pevninskej Číne uveďte číslo nákladného listu zákazníckej podpore ZTO na 95311 alebo použite formulár sťažností (`投诉反馈`), ktorý vyžaduje prihlásenie. Ak odpoveď ZTO neuspokojí alebo nepríde včas, čínske pravidlá umožňujú odvolať sa na poštové úrady. Pozrite [doručené, ale nedostané](guide:delivered-not-received).

## Kontaktné číslo ZTO Express a zákaznícka podpora

ZTO uvádza:

- **95311**: celoštátna zákaznícka linka v pevninskej Číne (`全国统一客服热线`), 08:30 až 17:30 podľa FAQ. Anglický web ZTO ju nazýva "Customer Service Hotline".
- **95720**: číslo, z ktorého vám volajú kuriéri ZTO (`中通业务员专属外呼号码`).
- **Online zákaznícka podpora** (`在线客服`) na zto.com a tiež miniprogram ZTO vo WeChate a aplikácia.

Linky ZTO International nájdete na jej stránke. V súvislosti so samotnou objednávkou sa opýtajte predajcu: ZTO objednal predajca, nie vy.

## Sledovanie balíka ZTO Express v Peeku

Vložte číslo do [Peeku](/): sleduje viac ako 4 500 dopravcov. Samotné vložené číslo ZTO nestačí na to, aby sa Peek najprv pýtal ZTO Express. Opýta sa niektorých ďalších dopravcov s rovnakým tvarom (FedEx, DHL, BRT a Colis Privé pre 12 číslic, nikdy ZTO; DPD, SEUR a BRT pre 14 číslic; ZTO International najprv pre číslo 771), potom sledovacích služieb a medzitým zobrazuje "Checking tracking services…". Ak balík nájdu a označia ZTO Express, Peek ho tam zaradí a pri ďalšej kontrole sa opýta ZTO. Po sledovacích službách Peek pri 14 čísliciach začínajúcich sa na 73 alebo 79 skontroluje vlastné sledovanie ZTO v prehliadači a zaradí balík pod ZTO Express, ak ho ZTO má. Ak sa nič nenájde, riadok pod číslom hlási "not found yet · Peek keeps checking". Aby Peek čítal vlastné sledovanie ZTO od začiatku, ťuknite na "Change" a vyberte ZTO Express pod "Fits this number", alebo hľadajte ZTO či 中通快递 (samotné 中通 nájde aj ZTO International). Pri už pridanom balíku použite "Change carrier". Vyhľadávanie ZTO v Peeku prijíma len dva vyššie uvedené tvary: pri každom inom uvedie, že ZTO Express "doesn’t issue numbers like this one".

Peek číta vlastné sledovanie ZTO a otvorí prehliadač, keď ZTO žiada kontrolu. Pri každom skene ukáže krok (tabuľka vyššie), mesto pobočky ZTO, ktorá ho urobila (čínsky názov pobočky, ak ho Peek nevie umiestniť), a presný čas v časovom pásme vášho zariadenia (na peektracker.com a v aplikáciách pre iPhone a Android toto pásmo pomenuje riadok pod históriou). Vynecháva celý riadok ZTO pri každom skene a s ním aj kontakty a telefóny kuriérov a meno s adresou príjemcu, a neukazuje očakávaný dátum doručenia. Verejné sledovanie ZTO môže vynechať najskoršie skeny balíka a Peek tiež. Peek sleduje iba číslo ZTO: číslo špeditéra treba pridať ako ďalší balík.

Kým máte balík otvorený alebo v deň doručenia so zapnutými oznámeniami, kontroluje až každých 10 minút a až každé 2 minúty (každých 5, keď dopyt na ZTO otvoril prehliadač) od 6:00 miestneho času v deň, keď ZTO naskenuje balík do rozvozu, kým odpovedá vlastné sledovanie ZTO (len cez sledovacie služby každú hodinu, každé 3 hodiny po tichom dni a až každých 15 minút v ten deň); inak každú hodinu. Po dvoch dňoch bez správ (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez správ v stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na "Every scan", "Important steps" alebo "Delivery only". Nemôže za vás kontaktovať ZTO, špeditéra ani predajcu.

## Otázky o sledovaní ZTO Express

### Je ZTO Express (中通快递) dôveryhodný?

Áno. ZTO Express, založená v Šanghaji 8. mája 2002, vstúpila na burzy v New Yorku (27. októbra 2016) a Hongkongu (29. septembra 2020), v roku 2025 spracovala 38,52 miliardy balíkov a uvádza, že jej sieť mala v roku 2025 viac ako 31 000 servisných miest pokrývajúcich vyše 99% čínskych okresov a krajov.

### Aký je rozdiel medzi ZTO Express a ZTO International?

Jedna skupina, dve služby a dve sledovania: ZTO Express doručuje v pevninskej Číne (nie v Hongkongu, Macau ani na Taiwane) s 12-miestnymi alebo 14-miestnymi (`7…`) číslami na zto.com/check, zatiaľ čo ZTO International zabezpečuje cezhraničné zásielky so 14-miestnymi číslami `771` sledovanými na ztoglobal.com.

### Ako dlho trvá doručenie ZTO Express?

Orientačne uvádza FAQ ZTO doručenie nasledujúci deň v rámci provincie a naprieč Ťiang-su, Če-ťiangom, Šanghajom a An-chuejom, 3 až 5 dní medzi ostatnými provinciami a 5 až 7 dní do niektorých odľahlých oblastí. Ak objednávka smeruje najprv do skladu špeditéra, pripočítajte jeho medzinárodný čas prepravy.

### Čo znamenajú 已签收 a 已代收 vo sledovaní ZTO Express?

`已签收` ("Signed for", Delivered) znamená, že balík podpísal niekto za vás, vy alebo sklad špeditéra — ak šiel špeditérovi, sledujte ďalší úsek jeho číslom. `已代收` ("Held at a collection point for the recipient", Ready for pickup) znamená, že ho pre vás na vyzdvihnutie uchováva výdajné miesto, napríklad balíková stanica (`驿站`).

### Aké je telefónne číslo zákazníckej podpory ZTO Express?

V pevninskej Číne volajte `95311` (08:30 až 17:30 čínskeho času) alebo použite online podporu (`在线客服`) na zto.com a v miniprograme ZTO vo WeChate. Hovory z čísla `95720` prichádzajú od kuriérov ZTO; pri vrátení peňazí alebo chýbajúcich objednávkach sa najprv obráťte na predajcu.

:::sources
- [ZTO Express: 运单查询 (waybill search)](https://www.zto.com/check) – čínske sledovanie, až 10 čísel, aktualizácie cez WeChat
- [ZTO Express: 关于中通 (about ZTO)](https://www.zto.com/introduce/about/home) – založenie, burzové kotácie, balíky a sieť 2025, Taobao od 2008
- [ZTO Express: 首页 (home)](https://www.zto.com/) – 95311, 95720, aplikácia a WeChat
- [ZTO Express: Home (English)](https://en.zto.com/) – "Customer Service Hotline: 95311"
- [ZTO Express: 联系我们 (contact us)](https://www.zto.com/introduce/about/contact) – online zákaznícka podpora
- [ZTO Express: 常见问题 (FAQ)](https://www.zto.com/after/answers) – prevádzkový čas linky, boxy, poplatky a oblasť doručenia, zmeny adresy, dodacie lehoty, kópia nákladného listu
- [ZTO Express: 服务网点查询 (branch search)](https://www.zto.com/service/station) – pobočka obsluhujúca adresu
- [ZTO Express: 投诉反馈 (complaints)](https://www.zto.com/after/complaint/problemTypes) – formulár sťažností po prihlásení
- [ZTO Express: 快递服务协议 (express service agreement)](https://mtoc.zto.com/agreement/service-protocol-pc.html) – rozsah, spôsoby doručenia, kontrola a potvrdenie doručenia, vratky, orientačné časy, náhrada škody a reklamácie
- [ZTO Express: 中通国际 (ZTO International)](https://www.zto.com/introduce/service/international) – medzinárodné okno skupiny od 2014
- [ZTO Express: 中通集运 (consolidation)](https://www.zto.com/introduce/service/concentrated) – medzinárodná konsolidácia a jej kontakty
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – kontrola pri doručení, súhlas s boxami a stanicami, odvolania
- [Universal Parcel Scraper: ZTO Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto) – tvary čísel, názvy krokov, čo Peek ukazuje a vynecháva, overovacia skladačka ZTO a prehliadačové dopyty, prehliadačové rozpoznanie 14-miestnych čísel začínajúcich sa na 73 alebo 79
:::
