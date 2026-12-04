---
title: Sledování YWE (YanwenExpress): čísla, skeny a kontakt
description: Sledujte zásilku YWE (YanwenExpress) v USA: jak vypadá číslo YWE, co znamená každý sken z hubu až ke dveřím a na koho se obrátit.
slug: ywe-sledovani-zasilek
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, provozovaná společností Yanwen Express LLC) je doručovací firma pro poslední míli ve Spojených státech: vozí zásilky ze svých hubů až k vašim dveřím pro e-shopy, prodejce a tržiště. Její čísla tvoří YWE a 14 číslic: vložte své do pole výše nebo do vlastního sledování YWE na [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Sledovací číslo YWE: jak vypadá

Čísla YWE tvoří YWE a 14 číslic, celkem 17 znaků. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `YWE48291057364911` | YWE a 14 číslic: číslo YWE. |
| `YWE4829105736491` | Jen 13 číslic: neodpovídá tvaru YWE. Zkontrolujte chybějící číslici; pokud na něj žádný dopravce neodpoví, jeho stránka na peektracker.com uvádí „This starts like a YWE tracking number but is one character short, so it may be mistyped.“ |
| `YWLAX482910573649` | YW, tři písmena a 12 číslic: číslo [Yanwen](carrier:yanwen), nikoli YWE. |

Na mezerách a malých písmenech při vkládání čísla do Peeku nezáleží.

**Kde ho najdete.** V e-mailu obchodu o odeslání nebo na stránce vaší objednávky. Pokud ho nemůžete najít, viz [jak najít sledovací číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledování YWE končící na `?label=` a číslo otevře danou zásilku. Do Peeku můžete vložit celý odkaz. Sledování YWE přijímá až 30 čísel najednou.

## Vysvětlení sledovacích stavů YWE

Sledování YWE uvádí každý sken s datem a časem, posunem od GMT a městem i státem, od nejnovějšího. Skeny jsou v angličtině. V pořadí, v jakém je zásilka dostává:

| YWE píše | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Order Created.` | Odesílatel objednal doručení u YWE. YWE zásilku ještě nemá. | „Label created“ |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE vyzvedla kontejner, kterým vaše zásilka přiletěla. Samotná zásilka ještě není naskenovaná. | „In transit“ |
| `Container received` | Hub převzal kontejner. | „In transit“ |
| `Parcel received by in LAX01.` | První vlastní sken zásilky v hubu YWE. `Parcel received by NJC01.`, bez „in“, je stejný sken v jiném hubu. | „In transit“ |
| `Parcel departed from Facility.` | Opustila hub. | „In transit“ |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | V hubu po cestě, před stanicí, která doručuje do vaší oblasti. | „In transit“ |
| `Parcel received by local  Facility.` | Na doručovací stanici, v depu, které doručuje do vaší oblasti. | „In transit“ |
| `Parcel is out for delivery.` | Na rozvozové trase. | „Out for delivery“ |
| `Parcel has been delivered.(Front door)` | Doručeno. Závorka uvádí, kde byla zásilka zanechána. | „Delivered“ |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Doručení se nezdařilo z důvodu v hranatých závorkách. Zásilka se vrací do skladu YWE, nikoli odesílateli. | „Delivery attempted“ |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Totéž formulované jako failed: zpět do skladu YWE, odkud může zásilka vyrazit k doručení znovu. | „Delivery attempted“ |
| `Return to sender` | Zásilka se posílá zpět. K odesílateli ještě nedorazila. | „Needs attention“ |
| `Returned to sender, shipment has been received in sender warehouse.` | Zpět u odesílatele. | „Returned to sender“ |

**Kódy, důvody a místa.** `LAX01` a `NJC01` jsou kódy hubů: skeny v jiných hubech nesou na jejich místě svůj vlastní kód. Stejně tak `[Restricted Address]` je jeden z důvodů neúspěšného doručení a `(Front door)` jedno z míst zanechání zásilky: jiné skeny uvádějí jiné důvody a místa.

**Alert neznamená vždy problém.** Sledování YWE řadí zásilky podle posledního skenu do kategorií Awaiting, Transit, Delivered, Alert a Returned. Řádek `Parcel received by local  Facility.`, příjem na doručovací stanici, řadí pod Alert, i když jde o běžný krok. Peek ho zobrazuje jako „In transit“.

**Jiná znění.** Sken, který není v tabulce, se v Peeku zobrazí tak, jak ho YWE napsala, a Peek z jeho slov vyčte fázi, kde to jde.

**Časy.** Každý sken přichází s posunem svého hubu od GMT. Peek časy čte tímto způsobem a zobrazuje je všechny v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie řádkem „Times are in your time zone:“ a jeho názvem.

## Kdo doručuje zásilky YWE

**Spojené státy.** Poslední míli zajišťuje YWE sama prostřednictvím toho, čemu její web říká „Delivery Service Partner networks nationwide“: místních doručovacích týmů, které se připojují k její síti po celých USA a doručují nebo vyzvedávají pro ni zásilky. V kódu Peeku vede historie YWE od hubu YWE, nebo od vyzvednutí u odesílatele, až k vašim dveřím a neuvádí žádného jiného dopravce.

YWE uvádí, že začala v Los Angeles v roce 2024 a do konce roku 2026 plánuje pokrýt většinu Spojených států.

**Pokusy o doručení a vyzvednutí.** YWE nezveřejňuje žádná pravidla o počtu pokusů, oznámeních o nezastižení ani výdejních místech. Po neúspěšném pokusu její sken uvádí, že zásilka jde zpět do skladu YWE. Chcete-li se zeptat na nové doručení, napište YWE e-mail (níže) se sledovacím číslem, vaší celou adresou a případnými pokyny k doručení. Viz [zmeškané doručení](guide:missed-delivery).

**Spojené království, Irsko, Kanada a Austrálie.** YWE neuvádí žádnou službu mimo Spojené státy. Pokud jste dostali číslo YWE pro zásilku do jiné země, zeptejte se prodejce, který dopravce ji tam doručuje.

**YWE a Yanwen.** [Yanwen](carrier:yanwen) je v Peeku samostatný dopravce s vlastními čísly a sledováním a web YWE neuvádí, zda jsou obě společnosti propojené. Když sledování Yanwen uvede YanwenExpress jako distributora zásilky a přiřadí jí číslo YWE, Peek zobrazí „Delivery with YWE“ a dotáže se i sledování YWE. Dokud má YWE jen avízo zásilky bez vlastního skenu, zobrazí se místo toho „Announced to YWE, not received yet“. Jakmile YWE ukáže sken alespoň tak nový jako poslední sken Yanwen, Peek sleduje zásilku na sledování YWE a zachová skeny Yanwen.

## Zásilka YWE nedorazila nebo sledování uvízlo

**`NOT_FOUND`.** Sledování YWE toto zobrazuje pro číslo, ke kterému nemá skeny, a uvádí možné příčiny: zásilka ještě nebyla přijata nebo naskenována, číslo je chybné nebo byla odeslána tak dávno, že sledování zmizelo. Peek zobrazuje „Waiting for YWE“ a dál kontroluje. Zkontrolujte číslo podle zprávy prodejce: YWE a 14 číslic. Pokud se po několika dnech nic neobjeví, zeptejte se prodejce, zda byla zásilka odeslána.

**Zaseknuto na `Shipping Order Created.`** YWE má údaje o doručení, nikoli zásilku. YWE poprvé skenuje zásilku, když ji vyzvedne u odesílatele nebo převezme ve svém americkém hubu, zeptejte se proto prodejce, kde zásilka teď je a kdy byla odeslána. Pokud byla odeslána z Číny, viz [sledování zásilky z Číny](guide:tracking-from-china).

**Zaseknuto na `Container picked up by YWE,LAX01 Awaiting Item.`** YWE má kontejner, ale vaši zásilku z něj ještě nevyskenovala.

**`Parcel delivery abnormal` nebo `Parcel delivery failed`.** Doručení selhalo z důvodu v hranatých závorkách a zásilka se vrací do skladu YWE. Napište YWE e-mail s číslem, vaší celou adresou a případnými pokyny k doručení a dejte vědět prodejci.

**`Return to sender`.** Zásilka je na cestě zpět. Jakmile se zobrazí `Returned to sender, shipment has been received in sender warehouse.`, má ji odesílatel. Požádejte prodejce o vrácení peněz nebo novou zásilku. Viz [vráceno odesílateli](guide:returned-to-sender).

**Doručeno, ale nic nepřišlo.** Závorka v doručovacím skenu, například `(Front door)`, říká, kde byla zanechána. U doručené zásilky má sledování YWE odkaz „view receipt“: zadejte svůj kód ZIP jako „Recipient's postal code“ pro zobrazení fotografií doručení, pokud nějaké jsou. Pak napište YWE a dejte vědět prodejci. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno.** Účty u YWE jsou jen pro firmy, takže zákazníkem YWE je firma, která doručení objednala, nikoli vy. Požádejte prodejce nebo tržiště o vrácení peněz či novou zásilku. Web YWE neuvádí žádný reklamační postup pro příjemce. Viz [ztracené zásilky](guide:lost-parcel), a více v článku [proč se sledování přestává aktualizovat](guide:tracking-not-updating).

## Kontaktní číslo a zákaznický servis YWE

Jak uváděl anglický web YWE k 10. listopadu 2026:

- **E-mail**: adresa v patičce každé stránky. Kliknutím na ni se zobrazí, co poslat: váš dotaz, sledovací číslo a v těle e-mailu vaši celou adresu, případné pokyny k doručení, telefonní číslo a e-mailovou adresu a o co žádáte.
- **Telefon**: žádný. Stránka Customer support píše „Calling us for further enquiries“, ale neuvádí žádné číslo ani provozní dobu.
- **FAQ**: na stránce Customer support, psané spíše pro doručovací partnery než pro lidi čekající na zásilku.

Ohledně objednávky se ptejte prodejce. Ohledně samotného doručení napište YWE.

## Sledování zásilky YWE s Peekem

[Peek](/) rozpozná číslo YWE podle jeho tvaru, YWE a 14 číslic, který žádný jiný dopravce v jeho katalogu nepoužívá, a podle něj se ptá sledování YWE. Funguje i odkaz na sledování YWE. Není potřeba účet, PSČ ani telefonní číslo.

Peek zobrazuje stav, každý sken s městem, státem a zemí a čas doručení. Opakované skeny se vynechávají. Když doručovací sken uvádí, kdo zásilku převzal, jméno v něm pro vás zůstává; sdílený odkaz ukáže doručení bez něj.

Sledování YWE může během přepravy zobrazovat i odhadované datum doručení, mapu s polohou řidiče a fotografie doručení. Peek je vynechává, stejně jako uliční řádky místa skenu. Nezobrazuje žádné odhadované datum doručení.

Sledování YWE neuvádí žádného jiného dopravce, takže u zásilky přidané pod jejím číslem YWE Peek nezobrazuje řádek „Delivery with“ a zůstává u sledování YWE až do doručení. Pokud sledování YWE není dostupné, Peek se mezitím ptá sledovacích služeb.

Dokud máte zásilku otevřenou nebo v den jejího doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy jde zásilka do rozvozu, dokud odpovídá vlastní sledování YWE (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. Po dvou dnech bez zpráv (12 hodin, dokud zásilka stále ukazuje „Label created“ nebo „Received by carrier“) Peek kontroluje každou hodinu, a každých 6 hodin po sedmi dnech bez novinek ve stavu „Label created“. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen důležité kroky (doručení, vyzvednutí, celnice, neúspěšné pokusy a vratky) nebo „Delivery only“. Nemůže za vás kontaktovat YWE ani prodejce.

## Otázky ke sledování YWE

### Co je YWE (YanwenExpress)?

Doručovací firma pro poslední míli ve Spojených státech, provozovaná společností Yanwen Express LLC. Doručuje zásilky pro e-shopy, prodejce a tržiště prostřednictvím sítě místních doručovacích týmů a uvádí, že začala v Los Angeles v roce 2024.

### Je YWE totéž co Yanwen?

Peek je bere jako dva dopravce: Yanwen má vlastní čísla a vlastní sledování a web YWE neuvádí, zda jsou obě firmy propojené. Když sledování Yanwen uvede YanwenExpress jako distributora zásilky a dá jí číslo YWE, Peek toto číslo sleduje i na sledování YWE.

### Kde mohu sledovat zásilku YWE?

V poli výše nebo ve sledování YWE na yanwenexpress.com, které přijímá až 30 čísel najednou. Použijte celé číslo: YWE a 14 číslic.

### Co znamená „Container picked up by YWE“?

YWE vyzvedla kontejner, kterým vaše zásilka přiletěla. Kód za čárkou, například LAX01, označuje hub. Vlastní sken vaší zásilky, `Parcel received by in LAX01.`, přichází později. Peek pro obojí zobrazuje „In transit“.

### Koho kontaktovat kvůli ztracené zásilce YWE?

Nejprve prodejce: ten objednal doručení u YWE. YWE přijímá dotazy e-mailem na adrese v patičce svého webu se sledovacím číslem. Žádné telefonní číslo neuvádí.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – doručení na poslední míli ve Spojených státech přes sítě Delivery Service Partner, 30 čísel najednou, e-mail v patičce a co poslat
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles v roce 2024, většina Spojených států do konce roku 2026
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skeny s posunem od GMT, město a stát, kategorie Awaiting, Transit, Delivered, Alert a Returned, NOT_FOUND a možné příčiny, doručovací okno, mapa řidiče, „view receipt“ s PSČ příjemce, 30 čísel
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – bez uvedeného telefonu nebo provozní doby, FAQ pro doručovací partnery
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – doručovací týmy po celých USA zapojující se do její sítě
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, účty pouze pro firmy
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla YWE, sledování a jeho odkaz, znění skenů a jejich fáze, kódy hubů, důvody a místa, zařazení pod Alert, posuny od GMT, místa a jména, která Peek zachovává nebo vynechává, co Peek vynechává, žádný jiný dopravce v historii YWE, předání od Yanwen, když uvede YanwenExpress
:::
