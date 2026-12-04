---
title: Sledovanie Yanwen: formát UL…YP a kto doručuje
description: Sledujte balík Yanwen (UL…YP, UK…YP, BYS alebo YW): čo znamená každý stav, ktorý miestny dopravca ho doručuje, dodacie lehoty a kontakty Yanwen.
slug: yanwen-sledovanie-zasielok
published: 2026-10-11
updated: 2026-11-27
---

Sledovacie číslo s dvomi písmenami (často `UL` alebo `UK`), 9 číslicami a `YP` na konci — alebo `BYS` plus 9 číslic — patrí spoločnosti Yanwen, čínskej logistickej firme založenej v Pekingu v roku 1998, ktorá posiela online objednávky do zahraničia a na posledný úsek ich odovzdáva miestnemu dopravcovi. Balík sledujte na stránke Yanwen, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), alebo v poli vyššie; číslo pochádza z obchodu alebo trhoviska v prepravných údajoch vašej objednávky.

## Sledovacie číslo Yanwen: ako vyzerá

Yanwen nezverejňuje vzorové číslo ani stránku pomoci pre príjemcov. Tvary, ktoré balíky Yanwen nesú, s vymyslenými číslicami:

| Číslo | Komu patrí |
| --- | --- |
| `BYS123456789` | BYS a 9 číslic: Yanwen. |
| `UL000000005YP` | Dve písmená, 9 číslic, potom YP: Yanwen. UL a UK sú bežné začiatky. |
| `YWABC123456789012` | YW, tri písmená a 12 číslic: číslo posledného úseku balíka doručovaného v USA. |
| `RR000000005CN` | Rovnaký poštový tvar končiaci na CN: [China Post](carrier:china-post), nie Yanwen. |
| `YT1234567890123456` | Nie Yanwen, ale [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Nie Yanwen, ale [Cainiao](carrier:cainiao), logistická referencia AliExpressu. |

Číslo Yanwen v poštovom štýle sa vždy končí na YP; akékoľvek iné zakončenie patrí inej pošte. Výsledková stránka Yanwen zobrazuje dve čísla: „Tracking Number“, čo je číslo Yanwen, a „Last Mile Tracking“, ktoré patrí dopravcovi doručujúcemu vo vašej krajine. Ak vám obchod dal toto miestne číslo, stránka Yanwen odpovie aj naň. Ak neviete nájsť žiadne číslo, vypýtajte si ho od obchodu.

Stránka Yanwen prijme naraz až 100 čísel, no samoobslužné sledovanie pokrýva len nákladné listy za posledný rok. Nesleduje produkty China Post.

## Vysvetlenie stavov sledovania Yanwen

Sledovacia stránka Yanwen existuje len v angličtine a čínštine a vlastné riadky skenov Yanwen sú v oboch v angličtine. Riadky, ktoré ľudia vidia, v poradí, v akom nimi balík prechádza:

| Yanwen uvádza | Čo to znamená pre vás |
| --- | --- |
| `Order processed by shipper` | Predajca objednal prepravu. Yanwen balík ešte nemá. |
| `Yanwen Pickup Scan` | Yanwen má balík v Číne. |
| `Yanwen facility - Outbound` | Opustil triediace centrum Yanwen. |
| `Tendered for Delivery` | Odovzdaný na cestu do zahraničia, pár minút po odchode z triediaceho centra Yanwen a pred vývoznou colnicou. Napriek zneniu nejde o rozvoz. |
| `International shipment release - Export` | Vývozné colné konanie v Číne je ukončené. |
| `Port of departure - Departure` | Odovzdaný leteckej spoločnosti a odletel. |
| `Port of destination - Arrival` | Dorazil do vašej krajiny alebo do jej blízkosti. |
| `International shipment release - Import` | Dovozná colnica ho uvoľnila. |
| `Batch delivery to carrier` | Odovzdaný miestnemu dopravcovi. Nasledujú jeho skeny. |
| `Parcel is out for delivery.` | Na ceste k vám (vlastná služba Yanwen v USA). |
| `<User not at home>` | Pokus o doručenie zlyhal, prenesené od miestneho dopravcu. |
| `Delivered.` | Doručené, slovami jedného miestneho dopravcu. |

`Order Submited.` a `Waybill Generated` znamenajú to isté ako prvý riadok: existuje iba štítok a balík možno ešte neopustil predajcu. `Shipping Order Created.` je partnerské oznámenie o objednávke: Peek ponechá fázu, ktorú balík už mal. `Pick up by local carrier at destination port` znamená to isté ako `Batch delivery to carrier`. Potom už nasledujú vlastné riadky miestneho dopravcu, niekedy s predponou krajiny alebo názvom depa v zátvorkách: napríklad `Out for Delivery` alebo `Delivered, In/At Mailbox` od USPS. Riadky jedného miestneho dopravcu chodia veľkými písmenami bez jeho názvu: `ARRIVE TRANSITHUB` (jeho tranzitný uzol), `TASK ASSIGNED` (úloha doručenia) a `ORDER SORTED` (triedenie), všetky „In transit“ v Peeku. V Taliansku je `First parcel scan along Poste Italiane’s logistic network` prvý sken Poste Italiane po odovzdaní od Yanwen, nie nový zvoz („In transit“). Riadok USPS `Shipping Label Created, USPS Awaiting Item` sa môže objaviť, kým je balík ešte v Číne: ide len o záznam štítku v USPS, takže Peek ponechá fázu, ktorú balík už mal, a nezobrazí pri ňom miesto. Riadok DHL `The recipient has selected a Packstation as the new delivery address.` môže prísť tiež, kým je balík ešte v Číne: iba zaznamenáva, že ste na doručenie zvolili DHL Packstation, a Peek s ním nakladá rovnako.

Niektoré balíky sa po `Yanwen facility - Outbound` odovzdajú China Post. Yanwen potom prenáša skeny China Post v čínštine, vysvetlené na stránke [China Post](carrier:china-post); `中国邮政已收取邮件` je práve toto odovzdanie. `【…】退回，备注:安检退回` znamená, že triediace centrum vrátilo balík na bezpečnostnej kontrole a vyrieši ho pred ďalším odoslaním: nejde o vrátenie predajcovi. Peek ho zobrazuje ako „Needs attention“.

Nad skenmi zaraďuje Yanwen každý balík do kategórie. `Info_Received` je fáza štítku. `In_Transportation` pokrýva všetko od letu cez colnicu až po miestny úsek. `End_of_Tracking` znamená, že Yanwen prestal balík sledovať: nič nehovorí o tom, kde balík je, a nejde ani o doručenie, ani o stratu. `Not_Found` s riadkom `No information was found` znamená, že Yanwen pod týmto číslom nič nemá. Riadok doručeného balíka ukazuje počet dní, ktoré cesta trvala, napríklad „Delivered（7d）“.

## Doručenie Yanwen, vyzdvihnutie a neúspešné doručenie

Yanwen v Európe sám nedoručuje: uvádza, že spolupracuje „s miestnymi dopravcami na zabezpečení doručenia balíkov na poslednom úseku“. Keď tohto dopravcu pomenuje, výsledková stránka zobrazí pole poznámok s údajmi „Distributor“, „Distributor Website“ a „Contact Number“. Pri niektorých balíkoch je pole prázdne.

Kto doručuje, závisí od krajiny a voľby služby obchodom. Zoznam produktov Yanwen uvádza napríklad britské linky cez [Royal Mail](carrier:royal-mail), Yodel, Hermes a [Evri](carrier:evri). V USA doručovali balíky sledované na stránke Yanwen dopravcovia [USPS](carrier:usps), [UniUni](carrier:uniuni) alebo YanwenExpress — americká firma pre posledný úsek, ktorej web nehovorí, či je prepojená s Yanwen (pozri [YWE](carrier:ywe)) — a v Kanade Emile alebo UniUni. V Austrálii Yanwen odovzdáva svoje balíky hromadne spoločnosti [J&T Express Australia](carrier:j-and-t-au) v príletovom prístave; skeny J&T sa potom zobrazujú v histórii Yanwen a Peek ukazuje prevzatie J&T ako „In transit“.

Pokusy, oznámenia, preplánovanie aj lehota uloženia balíka sa riadia pravidlami miestneho dopravcu: Yanwen žiadne nezverejňuje. `Available_For_Pick_Up` znamená, že balík čaká na výdajnom mieste; `Undelivered` znamená neúspešné doručenie. Použite číslo „Last Mile Tracking“ a kontakt v poli poznámok, aby ste toho dopravcu požiadali o nové doručenie.

Na výsledkovej stránke ukazuje každý sken svoj posun GMT.

## Balík Yanwen sa neaktualizuje, stratil sa alebo bol vrátený

**Zatiaľ žiadne sledovanie.** Kým je balík v stave `Info_Received`, predajca vytvoril štítok, ale možno ho ešte neodovzdal. Opýtajte sa obchodu, kedy bol odoslaný.

**Zaseknutý celé dni.** Len čo je balík u miestneho dopravcu, skontrolujte jeho vlastné sledovanie pomocou čísla „Last Mile Tracking“. Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Doručené, ale nikde nie je.** Doručenie vykonal miestny dopravca, preto začnite tam a potom v obchode. Pozrite si [doručené, ale nedostané](guide:delivered-not-received).

**Stratený, poškodený alebo vrátený.** Yanwen nezverejňuje žiaden reklamačný postup, lehotu ani odškodnenie pre príjemcov. Jeho weby sú pre predajcov a zmluvu s Yanwen má obchod alebo trhovisko, preto ich požiadajte o vrátenie peňazí alebo nový balík. `Exception` a `Returned` sú kategórie Yanwen pre tieto prípady.

**Staršie balíky.** Nákladné listy vypadávajú zo samoobslužného sledovania po roku; oznámenie Yanwen uvádza, že pracovník na jeho horúcej linke ich stále dokáže vyhľadať.

## Kontaktné číslo a zákaznícka podpora Yanwen

Yanwen uvádza tieto kanály:

- **Horúca linka**: 400-108-5656, pondelok až sobota 9:00 – 18:00 podľa čínskej kontaktnej stránky. Číslo 400 je čínske servisné číslo; Yanwen neuvádza, či funguje zo zahraničia ani akými jazykmi sa hovorí.
- **E-mail**: marketing@yw56.com.cn, jediná adresa na anglickom webe. Yanwen ju nenazýva adresou podpory.
- **Ďalšie kanály**: online chat vpravo dole na yw56.com.cn, zákaznícky portál a účet WeChat, všetko v čínštine a zamerané na predajcov.
- **Posledný úsek v USA**: stránka podpory YanwenExpress neuvádza telefónne číslo ani e-mailovú adresu.

Yanwen nezverejňuje kontakt pre žiadnu európsku krajinu. Pre objednávku je rýchlejší obchod alebo trhovisko; pre samotné doručenie použite dopravcu a číslo v poli poznámok.

## Sledujte balík Yanwen cez Peek

[Peek](/) okamžite rozpozná čísla BYS, čísla YP a americké čísla YW. Číslo YP s nesprávnou kontrolnou číslicou sa ako Yanwen nerozpozná: vyberte Yanwen cez „Change“. Odkaz z track.yw56.com.cn s parametrom `nums=` sa číta ako Yanwen bez ohľadu na to, aké číslo nesie, takže funguje aj pre miestne číslo.

Zobrazuje stav, históriu s mestom alebo regiónom každého skenu na mape, čas doručenia, cieľovú krajinu a miestneho dopravcu s jeho číslom („Delivery with“ tento dopravca, alebo „Announced to …, not received yet“, kým má tento dopravca len oznámenie o balíku bez vlastného skenu). Keď Yanwen pomenuje miestneho dopravcu zo zoznamu Peeka a číslo mu sedí, opýta sa Peek tohto dopravcu a prepne naňho, len čo vykáže novší pokrok. Yanwen neuvádza očakávaný dátum doručenia; Peek nezobrazuje výdajné miesto a vynecháva referencie objednávok, kontakty a PSČ.

Časy skenov sa čítajú s posunmi GMT od Yanwen a zobrazujú sa v časovom pásme vášho zariadenia, pričom opakované skeny sa odstraňujú. Prenesený krok USPS `In Transit to Next Facility` datovaný na polnoc ukazuje iba svoj deň, keďže USPS tieto kroky datuje len dňom. `Delivered` a `Out for delivery` sa zobrazujú vlastnými slovami Peeka; ostatné riadky tak, ako sú napísané, vrátane `Delivered.`. Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými upozorneniami, kontroluje Peek až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď balík vyjde na doručenie, kým odpovedá vlastné sledovanie Yanwen; inak každú hodinu. Cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň doručenia za rovnakých podmienok. Keď doručenie prevezme iný dopravca, riadi sa Peek jeho vlastným tempom. Môže vás upozorniť na každý sken, len na dôležité kroky alebo „Delivery only“. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Nemôže za vás kontaktovať Yanwen ani obchod.

## Otázky o sledovaní Yanwen

### Čo znamená sledovacie číslo končiace na YP (napríklad UL…YP)?

Dve písmená (často `UL` alebo `UK`), 9 číslic a `YP` je poštový formát sledovania Yanwen — `YP` označuje Yanwen, nie poštu niektorej krajiny. Yanwen zabezpečuje cestu z Číny a odovzdá balík miestnemu dopravcovi vo vašej krajine, ktorý môže prideliť druhé sledovacie číslo pre posledný úsek.

### Kde je môj balík Yanwen?

Najnovší sken ukazuje jeho fázu a, ak je zaznamenané, mesto alebo región. Len čo sa objaví `Batch delivery to carrier`, má balík miestny dopravca vo vašej krajine: skontrolujte výsledkovú stránku Yanwen alebo Peek pre názov tohto dopravcu a sledovacie číslo posledného úseku.

### Čo znamená Yanwen facility - Outbound?

Balík opustil triediace centrum Yanwen v Číne. Ďalej nasledujú `Arrived at domestic terminal station`, vývozná colnica (`International shipment release - Export`) a medzinárodný let.

### Je Yanwen seriózny?

Áno. Yanwen je logistická spoločnosť založená v Pekingu v roku 1998, ktorá sa v roku 2015 stala odporúčaným logistickým poskytovateľom pre AliExpress a eBay a posiela cezhraničné balíky, pričom posledný úsek zabezpečujú miestni dopravcovia.

### Ako dlho trvá doručenie cez Yanwen?

Yanwen nezverejňuje dodacie lehoty pre príjemcov, riaďte sa preto odhadom doručenia, ktorý obchod alebo trhovisko zobrazuje pri vašej objednávke. Samoobslužné sledovanie pokrýva nákladné listy za posledný rok; pri balíkoch z Číny všeobecne pozrite [sledovanie balíka z Číny](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – sledovacia stránka, jazyky, stĺpce výsledkov, kategórie, pole poznámok, horúca linka
- [Yanwen: 燕文追踪 (sledovanie, čínština)](https://track.yw56.com.cn/) – skeny v angličtine, upozornenie China Post
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – spoločnosť, 1998 Peking, posledný úsek cez miestnych dopravcov, horúca linka, e-mail
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress a eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – horúca linka, e-mail
- [Yanwen: 联系我们 (kontakt)](https://www.yw56.com.cn/webfile/联系我们/) – hodiny horúcej linky, produktové linky cez Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (oficiálne kanály sledovania)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 čísel, ročný limit, vyhľadávanie telefonicky, chat, portál, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – doručenie posledného úseku v USA
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – žiadne telefónne číslo ani e-mailová adresa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek zobrazuje, skeny J&T Express Australia po hromadnom odovzdaní, upozornenie DHL Packstation, skeny miestneho dopravcu veľkými písmenami, prvý sken Poste Italiane
:::
