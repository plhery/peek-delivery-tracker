---
title: Sledování DHLink: čísla, stavy a kdo doručuje
description: Sledujte balík DHLink z objednávky DHgate: jaká čísla přijímá sledování DHLink, význam anglických skenů, kdo doručuje ve vaší zemi a koho se zeptat.
slug: dhlink-sledovani-zasilek
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) je přeshraniční logistická platforma společnosti DHgate (敦煌网). Byla založena v roce 2014, odesílá objednávky pro prodejce na DHgate i další zákazníky z Číny nebo ze svých zahraničních skladů a na poslední úsek je předává dopravci ve vaší zemi. Číslo sledujte na [sledovací stránce DHLink](https://www.dhlink.com/trackQuery?lang=en) nebo v poli výše. Číslo najdete ve své objednávce na DHgate nebo si o něj řekněte prodejci.

## Sledovací číslo DHLink: jak vypadá

DHLink nezveřejňuje formát čísel. Jeho sledování přijímá až 40 čísel najednou a akceptuje to, co nazývá Global Tracking No., Logistics Delivery No. a číslo vyzvednutí DHLink. Tvary vídané na balících DHLink s vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `FC0000000000000` | FC a 13 číslic: vlastní číslo DHLink, „DHLink No.“. Na některých linkách je to i sledovací číslo. |
| `XZG000000000WL` | XZG, 9 číslic, WL: číslo partnera linky, které DHLink vyhledá jako sledovací číslo. |
| `YLUS0000000000` | YLUS a 10 číslic: americká linka, kterou doručuje GOFO. |
| `QH000000000000FS` | QH, 12 číslic, FS: další americká linka, kterou doručuje GOFO. |
| `EYT0000000000HZ` | EYT, 10 číslic, HZ: americká linka, kterou doručuje SwiftX. |
| `CYS00000000000` | CYS a 11 číslic: americká linka, kterou doručuje [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, poté YI, ZO, US nebo ZI, 10 číslic a YQ: tvar přepravních listů [Juxi Express](carrier:juxi-express), na který sledování DHLink také odpovídá u části balíků na americké lince. Peek rozpozná každé číslo JXC jako Juxi Express a dotáže se na něj i DHLink. |
| `RR000000005CN` | Dvě písmena, 9 číslic a CN: číslo [China Post](carrier:china-post). Některé balíky DHLink cestují s China Post pod takovým číslem. |
| `GFUS00000000000000` | Nejde o DHLink: číslo [GOFO Express](carrier:gofo), poslední úsek některých amerických linek. |

Ve výsledku DHLink uvádí „DHLink No.“ a „Tracking No.“ a v případě, že doručuje jiný dopravce, také „Last Leg No.“ pro tohoto dopravce. Pokud se sledovací číslo liší od čísla DHLink, použijte sledovací číslo: při hledání jen podle čísla DHLink se takový balík nemusí zobrazit. Bez `lang=en` v adrese se stránka otevře v čínštině.

## Vysvětlení stavů sledování DHLink

Výsledek ukazuje stav (`In transit`, `Delivered`), kódy země původu a cílové země, kód linky, lištu průběhu s `Original Leaving`, `Destination Arrived`, `Pending delivery` a `Delivered` a každý sken s časem. Doručený balík ukazuje i „Signed for - Signed for time“. Řádky pocházejí z více zdrojů, takže stejný sken se často objeví více než jednou. Anglické řádky DHLink v pořadí, v jakém jimi balík prochází:

| DHLink uvádí | Co to znamená pro vás |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Na lince do jihovýchodní Evropy: Pactic, platforma v Maďarsku, přes kterou tato linka vede, má údaje o balíku. Před skenem ve skladu DHLink ukazuje Peek „Label created“; když se řádek objeví znovu po letu, balík zůstává v „In transit“. |
| `Arrive at the collection warehouse` | Sběrný sklad DHLink v Číně má balík. |
| `The collection warehouse has completed sorting` | Tam vytříděno. |
| `Package received & scanned at warehouse` | Přijato ve skladu DHLink. |
| `Parcel handed over to carrier,waiting for transportation` | Sběrné místo jej má a čeká na přepravu. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Balík opustil sklad. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Na některých linkách: sklad linky v Číně zabalil balík do pytle na let, dorazil hlavní letecký nákladní list a balík opustil sklad. Peek ukazuje „In transit“. |
| `Customs export clearance completed`, `Package handed over to airline` | Čínská vývozní celnice jej propustila, pak jej převzala letecká společnost. |
| `Flight departure`, `The flight has taken off` | Odletěl z Číny. |
| `Shipment Departed From Original Country at …` | Totéž: opustil Čínu. |
| `Departed from airport of origin` | Let opustil Čínu („In transit“ v Peeku). |
| `The flight has arrived and the board is being dismantled` | Přistál; palety se rozebírají. |
| `Dismantling the board` | Totéž: paleta se rozebírá na příletovém letišti („In transit“ v Peeku). |
| `Shipment has arriveved at destination Country at …` | Ve vaší zemi. Pravopis pochází od DHLink. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Po letu uzel partnera v Evropě označený kódem na místě teček a pak jeho dálková přeprava. Na lince do jihovýchodní Evropy jsou to řádky Pacticu z jeho uzlu v Maďarsku (kód HU). Peek ukazuje „In transit“. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Dovozní celnice jej propustila; jako další jej vyzvedne dopravce ve vaší zemi. |
| `UPS/USPS/Fedex` | Blíží se předání americkému dopravci. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Předáno americkému dopravci. Ještě nedoručeno vám. |
| `Package picked up by last-mile carrier` | Dopravce ve vaší zemi jej převzal. |
| `Scheduled for Delivery` | V doručování. |
| `Shipment has delivered at …` | Doručeno. |

Americké linky přidávají skeny uzlů jako `Arrived at Origin Hub` a `Departed Destination Hub`; na jedné je `Shipping Order Created.` objednávka linky hodinu předtím, než její sklad balík obdrží („Label created“ v Peeku). Středisko dopravce poslední míle může po vyzvednutí balíku ze skladu DHLink zapsat `Parcel received by ABC01.`, s vlastním kódem na místě ABC01, a o minuty později `Parcel departed from Facility.`, obojí „In transit“. Po předání následují řádky doručujícího dopravce, jako `Arrived at GOFO Delivery Station` od GOFO nebo `No Access to Delivery Location` od USPS (neúspěšný pokus). Řádky UniUni jsou `Parcel received at UniUni sorting hub.`, `Parcel processed.` (v tomto uzlu minuty před rozvozovou trasou) a `Parcel scanned and in transit.`, někdy za městem a státem uzlu, vše „In transit“ v Peeku. Na linkách China Post se zobrazují také řádky China Post, některé jen v čínštině: `中国邮政 已收取邮件` (China Post převzala zásilku), `送交出口海关` (předloženo vývozní celnici), `已妥投` za kódem země (doručeno). U čísla, které nezná, stránka uvádí `There is no track for this waybill number`.

## Kdo doručuje balíky DHLink

Web DHLink je psaný pro prodejce a nejmenuje partnery poslední míle podle zemí. Kdo doručuje, ukazuje jeho sledování. Na amerických linkách jeden sken říká, že balík šel k „UPS/USPS/Fedex“, aniž by uvedl ke kterému; následující řádky patří tomuto dopravci, například [USPS](carrier:usps). Některé americké linky končí u [GOFO Express](carrier:gofo) nebo SwiftX, jejichž číslo se zobrazí jako „Last Leg No.“ (vlastní sledování GOFO najde jím doručované balíky DHgate i podle jejich čísla DHLink, FC a 13 číslic); ve Švýcarsku může toto číslo patřit [DPD Switzerland](carrier:dpd-ch). Balíky přepravované China Post si ponechávají číslo CN až do konce: viz [China Post](carrier:china-post) o tom, kdo je doručuje ve vaší zemi.

Jakmile znáte dopravce a jeho číslo, podrobnosti v cílové zemi najdete v jeho vlastním sledování a platí jeho pravidla pro pokusy o doručení, oznámení a vyzvednutí: viz [zmeškané doručení](guide:missed-delivery). Od 1. listopadu 2026 vybírá EU manipulační poplatek 2 € za druh zboží u online objednávek ze zemí mimo EU; hradí jej prodejce nebo doručující dopravce a může jej přenést na vás při placení nebo před doručením. O clech a dalších poplatcích za zboží z Číny viz [balíky zadržené na celnici](guide:customs).

## Balík DHLink se neaktualizuje, ztratil se nebo je označen jako doručený, ale chybí

**Nenalezeno.** Zkontrolujte číslo ve své objednávce DHgate a zkuste sledovací číslo místo čísla DHLink. Číslo poslední míle na stránce DHLink nic nenajde: ověřte jej u daného dopravce. Pokud jste vybrali DHLink přes „Change“ u čísla, které DHLink nezná, Peek ukazuje „Waiting for DHLink“ a dál kontroluje. Pokud DHLink číslo nezná ani o dva dny později a neodpověděl nikdo jiný, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Zaseknuté po letu nebo celnici.** Hledejte „Last Leg No.“ a ověřte jej u tohoto dopravce, jehož skeny mohou být novější než u DHLink. Více v [proč se sledování přestává aktualizovat](guide:tracking-not-updating) a [sledování balíku z Číny](guide:tracking-from-china).

**Doručeno, ale není tam, ztraceno nebo zpožděno.** Pravidla DHLink pro vrácení peněz a odškodnění u problémových balíků jsou psána pro prodejce: reklamaci u DHLink podává prodejce a vy jednáte s prodejcem nebo DHgate. Vylučují to, co zavinil kupující: opožděné doručení, protože balík nebyl vyzvednut nebo podepsán, nebo nezdařené proclení, protože kupující včas nepomohl. Proto balík vyzvedněte, rychle reagujte na celní výzvy a dejte prodejci vědět včas: reklamovat může jen do 90 dnů od objednání přepravy. Viz [doručeno, ale neobdrženo](guide:delivered-not-received) a [ztracené balíky](guide:lost-parcel).

## Kontakt a zákaznická podpora DHLink

Podle stavu ze 4. listopadu 2026 uvádí kontaktní stránka DHLink jednu adresu zákaznické podpory, dhlinkservice@dhlink.com, a dotazovací formulář platformy. Web má také chatovacího asistenta „AI 小飞“. Kontaktní stránka je v čínštině a neuvádí žádné telefonní číslo. Ohledně vaší objednávky kontaktujte nejprve prodejce přes DHgate; při potížích s doručením ve vaší zemi doručujícího dopravce.

## Sledování balíku DHLink pomocí Peeka

[Peek](/) okamžitě rozpozná číslo `YLUS` s 10 číslicemi jako DHLink. Jeho čísla FC, XZG, QH, EYT a CYS jsou podle samotného tvaru jen slabé shody: přesto je vložte — Peek sleduje více než 4 500 dopravců. Zobrazí „Checking tracking services…“ a poté „DHLink has this parcel.“, když DHLink číslo zná; jinak vyberte DHLink přes „Change“. Peek okamžitě rozpozná číslo `JXC` (JXC, dvě písmena, 10 číslic a `YQ`) jako [Juxi Express](carrier:juxi-express), a protože sledování DHLink odpovídá u části balíků `JXCYI`, `JXCZO`, `JXCUS` a `JXCZI`, dotáže se Peek po přidání na každé číslo `JXC` i DHLink: když DHLink číslo zná, Peek jej sleduje pod DHLink; jinak jej sleduje jako Juxi Express. Číslo China Post (dvě písmena, 9 číslic, CN) přechází na China Post.

Peek čte sledování DHLink. Zobrazuje stav, historii s místem každého skenu a cílovou zemi, přičemž každý sken uvádí jednou. Skeny v Číně se čtou v pekingském čase, skeny USPS v čase jejich amerického státu a řádky Pacticu na lince přes Maďarsko v budapešťském čase; ostatní si ponechávají čas, který udává DHLink. DHLink neuvádí čas doručení, hmotnost ani název služby a Peek zahazuje PSČ a reference objednávek. Jediným odhadem doručení je přenesený sken USPS „Out for Delivery, Expected Delivery …“ čtený v čase jeho amerického státu: dokud je tento sken nejnovější, ukazuje Peek časové okno daného dne, pokud jej sken uvádí; sken pouze s nejzazším časem žádný odhad nepřidává, protože „Out for delivery“ už znamená dnes. Když je „Last Leg No.“ číslo GOFO (GFUS a 14 číslic), SwiftX (SWX a 18 číslic) nebo DPD Switzerland (14 číslic začínajících 060 nebo 061), ukáže Peek tohoto dopravce a jeho číslo, dotáže se jej a přepne na něj, jakmile vykáže novější pokrok. Ostatní čísla posledního úseku zůstávají na historii DHLink.

Dokud odpovídá sledování DHLink, kontroluje Peek až každých 10 minut s balíkem na obrazovce, nebo se zapnutými upozorněními, pokud se doručení očekává dnes. Od 6:00 podle času dopravce v den, kdy balík vyjede na doručení, mohou kontroly běžet každé 2 minuty s balíkem na obrazovce nebo zapnutými upozorněními. Pokud dopravce udává doručovací okno, začínají častější kontroly nejdříve půl hodiny před jeho otevřením. Jinak probíhají kontroly každou hodinu. Když odpovídá jen sledovací služba, kontroluje Peek každou hodinu, každé 3 hodiny, jakmile je poslední sken den starý, a až každých 15 minut v den výjezdu na doručení, dokud máte balík otevřený nebo zapnutá upozornění. Jakmile sleduje balík u dopravce, který jej doručuje, kontroluje Peek tempem tohoto dopravce. Může vás upozorňovat při každém skenu, při důležitých krocích nebo jen v den doručení. U kontrol u samotného dopravce po dvou dnech bez zpráv (12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez zpráv ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Nemůže za vás kontaktovat DHLink, DHgate ani prodejce.

## Otázky ke sledování DHLink

### Co je DHLink?

Přeshraniční logistická platforma DHgate provozovaná společností 驼飞侠科技（北京）有限公司 v Pekingu. Založena v roce 2014, odesílá objednávky z Číny a zahraničních skladů prostřednictvím vlastních linek i partnerských dopravců.

### Kdo doručuje můj balík DHLink?

Dopravce ve vaší zemi. Na amerických linkách předává DHLink balíky UPS, USPS nebo FedEx, případně GOFO, SwiftX nebo UniUni; ve Švýcarsku někdy DPD. Hledejte „Last Leg No.“ ve výsledku DHLink.

### Co znamená „The goods have been delivered to UPS/USPS/Fedex“?

DHLink předal balík americkému dopravci. Ještě vám nebyl doručen: následují skeny tohoto dopravce.

:::sources
- [DHLink: About us (关于我们)](https://www.dhlink.com/about/introduce) – založeno 2014, přeshraniční logistická platforma DHgate, pro DHgate a další zákazníky
- [DHLink: Home page (首页)](https://www.dhlink.com/) – přímá přeprava z Číny, zahraniční sklady, odkaz na sledování objednávek DHgate
- [DHLink: Tracking (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 čísel, přijímaná čísla, pole výsledku, DHLink No., Tracking No., Last Leg No., lišta průběhu, „There is no track for this waybill number“
- [DHLink: Contact us (联系我们)](https://www.dhlink.com/about/connect) – e-mail zákaznické podpory, dotazovací formulář, chat
- [DHLink: Service agreement (服务协议)](https://www.dhlink.com/agreementPage/service) – provozovatel 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink compensation rules)](https://seller.dhgate.com/help/c7502/516002.html) – odškodnění pro prodejce, typy logistiky, výluky pro opožděné doručení a nezdařené proclení zaviněné kupujícím, reklamace do 90 dnů od logistické objednávky
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € za druh zboží od 1. listopadu 2026 pro zboží koupené mimo EU, hradí prodejce nebo doručující společnost, která jej může přenést při placení nebo před doručením
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel (YLUS rozpoznáno ihned; CYS na americké lince UniUni; JXC rozpoznáno jako Juxi Express a dotázán i DHLink), znění skenů (datové, uzlové a dálkové řádky Pacticu; pytlování, letecký nákladní list a letové řádky linky; uzlové a tranzitní skeny UniUni; objednávka americké linky; příjem a odjezd v zařízení poslední míle), partneři posledního úseku, sledování GOFO přijímající FC čísla DHLink, co Peek čte a zobrazuje
:::
