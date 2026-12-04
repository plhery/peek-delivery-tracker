---
title: Sledování ZTO Express: čísla 中通快递, stavy a kontakt
description: Sledujte balík ZTO Express (中通快递) v Číně: 12- a 14místná čísla, význam 已签收 a 已代收, ZTO International 771, dodací lhůty a linka 95311.
slug: zto-express-sledovani-zasilky
published: 2026-12-04
updated: 2026-12-04
---

Sledujte balík ZTO Express (中通快递, Zhongtong) v pevninské Číně vložením jeho 12místného nebo 14místného (začínajícího na `7`) čísla nákladního listu (`运单号`) do pole výše nebo do [čínského sledování ZTO](https://www.zto.com/check). Společnost ZTO, založená v Šanghaji 8. května 2002 (38,52 miliardy balíků v roce 2025), přepravuje balíky uvnitř Číny, například online objednávky mířící na adresu v Číně nebo do skladu speditéra, kde `已签收` ("Signed for") znamená, že balík převzal speditér. Mezinárodní zásilky zajišťuje [ZTO International](carrier:zto-international) s čísly na `771` na ztoglobal.com a pevninská infolinka ZTO je `95311`.

## Sledovací číslo ZTO Express: jak vypadá

ZTO mu říká číslo nákladního listu (`运单号`). Peek zná dva tvary. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `784920573280` | 12 číslic: nákladní list ZTO Express, ale 12 číslic používají i [FedEx](carrier:fedex), [SF Express](carrier:sf-express) a další. |
| `73184920573649` | 14 číslic začínajících sedmičkou: také ZTO Express, tvar sdílený s DPD, SEUR, BRT a dalšími. |
| `77100000000000` | 771 a dalších 11 číslic: tvar ZTO International. Peek se nejprve ptá ZTO International. |

Na mezerách v Peeku nezáleží. Vlastní sledování ZTO přijímá až 10 čísel najednou oddělených čárkou nebo mezerou.

**Kde ho najít.** Odesílatel, obvykle obchod, si nechává svou kopii nákladního listu (`发件联`) a číslo předává v údajích o odeslání objednávky. Pokud ho nemůžete najít, viz [jak najít sledovací číslo](guide:find-tracking-number).

**Na webu ZTO.** Zadejte číslo na zto.com/check a stiskněte `查询` (hledat). Sledování vás může nejprve vyzvat k vyřešení skládačky. Chcete-li dostávat každou aktualizaci hned, naskenujte QR kód na stránce přes WeChat.

## Vysvětlení stavů sledování ZTO Express

Každý sken má krátký čínský název kroku. Peek ho zobrazuje anglicky:

| ZTO uvádí | Peek zobrazí | Stav v Peeku | Co to pro vás znamená |
| --- | --- | --- | --- |
| `已取件` | "Collected" | Received by carrier | Kurýr ZTO ho vyzvedl u odesílatele. |
| `已收件` | "Received" | Received by carrier | Pobočka ZTO ho přijala. |
| `运输中` | "In transit" | In transit | Na cestě mezi uzly a pobočkami ZTO. |
| `派件中` | "Out for delivery" | Out for delivery | Balík má u sebe kurýr na rozvozu. |
| `已代收` | "Held at a collection point for the recipient" | Ready for pickup | Výdejní místo, například balíková stanice, ho převzalo za vás. Zajděte si pro něj. |
| `已签收` | "Signed for" | Delivered | Někdo ho podepsal (`签收`): vy, někdo za vás nebo sklad, kam byl poslán. |
| `异常通知` | "Exception notice" | Needs attention | ZTO zaznamenala problém. Peek ukazuje jen krok: celý řádek je ve vlastním sledování ZTO. |

Ostatní kroky, jako vrácení nebo přesměrování, si v Peeku ponechávají čínská slova ZTO.

**Posláno ke speditérovi?** Pak `已签收` znamená, že sklad speditéra balík podepsal a část cesty ZTO skončila: dál přebírá vlastní číslo speditéra. ZTO provozuje i mezinárodní konsolidační službu (`中通国际集运`), která balíky ve skladu spojí a pošle dál jako jeden; pro ni volejte 95311 v pevninské Číně a požádejte o mezinárodní oddělení.

## Doručení ZTO Express v Číně: kurýři, stanice a boxy

V pevninské Číně balík přinese kurýr ZTO, nebo čeká na balíkové stanici (`驿站`), výdejním místě či v chytrém boxu (`智能快件箱`) poblíž adresy: smlouva o službách ZTO s odesílateli dovoluje vše z toho. Čínská pravidla správy trhu expresních služeb (Express Market Administration Measures), platná od 1. března 2024, uvádějí, že box nebo stanice vyžadují váš souhlas a že můžete při doručení zkontrolovat balík podle nákladního listu, nahlédnout dovnitř nebo ho odmítnout při viditelném poškození obalu či křehkém obsahu.

Smlouva ZTO vás také žádá natočit si jako důkaz vyzvednutí a otevření balíku ponechaného u dveří, v boxu nebo na stanici. Doručení provedené podle dohody platí za potvrzené, pokud nikdo nevznese písemnou námitku do tří dnů.

Z FAQ ZTO:

- **Chybí kód k boxu?** Najděte pobočku obsluhující vaši adresu přes [vyhledávání poboček](https://www.zto.com/service/station) ZTO (`服务网点查询`) a zavolejte tam, nebo sdělte číslo nákladního listu na 95311, kde vám dají číslo kurýra nebo pobočky.
- **Žádá se platba za balík ponechaný příliš dlouho v boxu?** ZTO uvádí při vyzvednutí klepnout na přeskočit (`跳过`) a nic neplatíte.
- **Požadují poplatek za doručení?** Doručující pobočka vám nesmí účtovat žádný poplatek za doručení.
- **Oznámili vám, že jste mimo doručovací oblast?** Vyzvedněte si balík na pobočce, nebo požádejte odesílatele o přeposlání jiným kurýrem.
- **Špatná adresa?** Jakmile je balík v rozvozu nebo doručen, adresu už nelze změnit. Předtím se odesílatel může obrátit na odesílající pobočku ZTO; zda lze adresu ještě změnit, závisí na tom, kde balík je.

## Balík ZTO se neaktualizuje, ztratil se nebo vrátil

**Zatím nic.** Pokud sledování ZTO pod číslem nic nenajde, zkontrolujte ho s prodejcem. Mezitím balík zapsaný pod ZTO Express ukazuje "Waiting for ZTO Express" a balík bez dopravce "No tracking history yet".

**Žádná aktualizace.** Když balík na cestě nemá 4 dny nový sken, Peek poznamená, že balíky často ztichnou, a přidá odkaz "Get help from ZTO Express" na kontaktní stránku ZTO. Viz [proč se sledování neaktualizuje](guide:tracking-not-updating) a [sledování balíků z Číny](guide:tracking-from-china).

**Ztracený nebo poškozený (v pevninské Číně).** Obraťte se na prodejce: podle smlouvy ZTO podává písemnou reklamaci odesílatel do 30 dnů od zjištění ztráty nebo poškození. Bez pojištění (`保价`) vyplácí ZTO nejvýše 500 jüanů; u pojištěného balíku do výše deklarované hodnoty. Chybějící nebo poškozený obsah uvnitř neporušeného obalu je vyloučen, proto balík při převzetí zkontrolujte. Viz [ztracené balíky](guide:lost-parcel).

**Vráceno.** V pevninské Číně může ZTO vrátit balík zpět, pokud je adresa nejasná, balík odmítnete nebo dva pokusy o doručení selžou bez zavinění ZTO. Viz [vráceno odesílateli](guide:returned-to-sender).

**Doručeno, ale balík tu není.** `已代收` znamená, že ho pro vás drží výdejní místo, a `已签收`, že někdo podepsal, ne vždy vy. Zkontrolujte balíkové stanice a boxy v okolí, recepci domu a speditéra, pokud mířil tam. Pro podání stížnosti v pevninské Číně sdělte číslo nákladního listu zákaznické podpoře ZTO na 95311 nebo použijte formulář stížností (`投诉反馈`), který vyžaduje přihlášení. Pokud odpověď ZTO neuspokojí nebo nepřijde včas, čínská pravidla umožňují odvolat se k poštovním úřadům. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

## Kontaktní číslo ZTO Express a zákaznická podpora

ZTO uvádí:

- **95311**: celostátní zákaznická linka v pevninské Číně (`全国统一客服热线`), 08:30 až 17:30 podle FAQ. Anglický web ZTO ji nazývá "Customer Service Hotline".
- **95720**: číslo, ze kterého vám volají kurýři ZTO (`中通业务员专属外呼号码`).
- **Online zákaznická podpora** (`在线客服`) na zto.com a také miniprogram ZTO ve WeChatu a aplikace.

Linky ZTO International najdete na její stránce. Ohledně samotné objednávky se zeptejte prodejce: ZTO objednal prodejce, ne vy.

## Sledování balíku ZTO Express v Peeku

Vložte číslo do [Peeku](/): sleduje více než 4 500 dopravců. Samotné vložené číslo ZTO nestačí, aby se Peek nejprve ptal ZTO Express. Zeptá se některých dalších dopravců se stejným tvarem (FedEx, DHL, BRT a Colis Privé u 12 číslic, nikdy ZTO; DPD, SEUR a BRT u 14 číslic; ZTO International nejprve u čísla 771), pak sledovacích služeb a mezitím zobrazuje "Checking tracking services…". Pokud balík najdou a označí ZTO Express, Peek ho tam zařadí a při příští kontrole se zeptá ZTO. Po sledovacích službách Peek u 14 číslic začínajících 73 nebo 79 zkontroluje vlastní sledování ZTO v prohlížeči a zařadí balík pod ZTO Express, pokud ho ZTO má. Pokud nic nevyskočí, řádek pod číslem hlásí "not found yet · Peek keeps checking". Aby Peek četl vlastní sledování ZTO od začátku, klepněte na "Change" a zvolte ZTO Express pod "Fits this number", nebo hledejte ZTO či 中通快递 (samotné 中通 najde i ZTO International). U již přidaného balíku použijte "Change carrier". Vyhledávání ZTO v Peeku přijímá jen dva výše uvedené tvary: u každého jiného upozorní, že ZTO Express "doesn’t issue numbers like this one".

Peek čte vlastní sledování ZTO a otevře prohlížeč, když ZTO vyžaduje kontrolu. U každého skenu ukáže krok (tabulka výše), město pobočky ZTO, která ho provedla (čínský název pobočky, pokud ho Peek neumí umístit), a přesný čas v časovém pásmu vašeho zařízení (na peektracker.com a v aplikacích pro iPhone a Android toto pásmo pojmenuje řádek pod historií). Vynechává celý řádek ZTO u každého skenu a s ním i kontakty a telefony kurýrů a jméno s adresou příjemce, a neukazuje očekávané datum doručení. Veřejné sledování ZTO může vynechat nejstarší skeny balíku a Peek také. Peek sleduje pouze číslo ZTO: číslo speditéra je třeba přidat jako další balík.

Když máte balík otevřený nebo v den doručení se zapnutými oznámeními, kontroluje až každých 10 minut a až každé 2 minuty (každých 5, když dotaz na ZTO otevřel prohlížeč) od 6:00 místního času v den, kdy ZTO naskenuje balík do rozvozu, dokud odpovídá vlastní sledování ZTO (jen přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. Po dvou dnech bez zpráv (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier") Peek kontroluje každou hodinu a každých 6 hodin po sedmi dnech bez zpráv ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na "Every scan", "Important steps" nebo "Delivery only". Nemůže za vás kontaktovat ZTO, speditéra ani prodejce.

## Otázky ke sledování ZTO Express

### Je ZTO Express (中通快递) důvěryhodný?

Ano. ZTO Express, založená v Šanghaji 8. května 2002, vstoupila na burzy v New Yorku (27. října 2016) a Hongkongu (29. září 2020), v roce 2025 odbavila 38,52 miliardy balíků a uvádí, že její síť měla v roce 2025 přes 31 000 servisních míst pokrývajících více než 99% čínských okresů a krajů.

### Jaký je rozdíl mezi ZTO Express a ZTO International?

Jedna skupina, dvě služby a dvě sledování: ZTO Express doručuje v pevninské Číně (ne v Hongkongu, Macau ani na Tchaj-wanu) s 12místnými nebo 14místnými (`7…`) čísly na zto.com/check, zatímco ZTO International zajišťuje přeshraniční zásilky se 14místnými čísly `771` sledovanými na ztoglobal.com.

### Jak dlouho trvá doručení ZTO Express?

Orientačně uvádí FAQ ZTO doručení následující den v rámci provincie a napříč Ťiang-su, Če-ťiangem, Šanghají a An-chuejem, 3 až 5 dnů mezi ostatními provinciemi a 5 až 7 dnů do některých odlehlých oblastí. Pokud objednávka míří nejprve do skladu speditéra, připočtěte jeho mezinárodní dobu přepravy.

### Co znamenají 已签收 a 已代收 ve sledování ZTO Express?

`已签收` ("Signed for", Delivered) znamená, že balík podepsal někdo za vás, vy nebo sklad speditéra — pokud šel ke speditérovi, sledujte další část jeho číslem. `已代收` ("Held at a collection point for the recipient", Ready for pickup) znamená, že ho pro vás k vyzvednutí uchovává výdejní místo, například balíková stanice (`驿站`).

### Jaké je telefonní číslo zákaznické podpory ZTO Express?

V pevninské Číně volejte `95311` (08:30 až 17:30 čínského času) nebo použijte online podporu (`在线客服`) na zto.com a v miniprogramu ZTO ve WeChatu. Hovory z čísla `95720` přicházejí od kurýrů ZTO; u vrácení peněz nebo chybějících objednávek se nejprve obraťte na prodejce.

:::sources
- [ZTO Express: 运单查询 (waybill search)](https://www.zto.com/check) – čínské sledování, až 10 čísel, aktualizace přes WeChat
- [ZTO Express: 关于中通 (about ZTO)](https://www.zto.com/introduce/about/home) – založení, burzovní kotace, balíky a síť 2025, Taobao od 2008
- [ZTO Express: 首页 (home)](https://www.zto.com/) – 95311, 95720, aplikace a WeChat
- [ZTO Express: Home (English)](https://en.zto.com/) – "Customer Service Hotline: 95311"
- [ZTO Express: 联系我们 (contact us)](https://www.zto.com/introduce/about/contact) – online zákaznická podpora
- [ZTO Express: 常见问题 (FAQ)](https://www.zto.com/after/answers) – provozní doba linky, boxy, poplatky a oblast doručení, změny adresy, dodací lhůty, kopie nákladního listu
- [ZTO Express: 服务网点查询 (branch search)](https://www.zto.com/service/station) – pobočka obsluhující adresu
- [ZTO Express: 投诉反馈 (complaints)](https://www.zto.com/after/complaint/problemTypes) – formulář stížností po přihlášení
- [ZTO Express: 快递服务协议 (express service agreement)](https://mtoc.zto.com/agreement/service-protocol-pc.html) – rozsah, způsoby doručení, kontrola a potvrzení doručení, vratky, orientační časy, náhrada škody a reklamace
- [ZTO Express: 中通国际 (ZTO International)](https://www.zto.com/introduce/service/international) – mezinárodní větev skupiny od 2014
- [ZTO Express: 中通集运 (consolidation)](https://www.zto.com/introduce/service/concentrated) – mezinárodní konsolidace a její kontakty
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – kontrola při doručení, souhlas s boxy a stanicemi, odvolání
- [Universal Parcel Scraper: ZTO Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto) – tvary čísel, názvy kroků, co Peek ukazuje a vynechává, ověřovací skládačka ZTO a prohlížečové dotazy, prohlížečové rozpoznání 14místných čísel začínajících 73 nebo 79
:::
