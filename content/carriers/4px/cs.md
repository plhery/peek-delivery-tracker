---
title: Sledování 4PX: čísla, stavy a na koho se obrátit
description: Sledujte balík 4PX z Číny: jak vypadá číslo 4PX, co znamená každý stav, kdo doručuje poslední míli a koho se ptát, když sledování stojí.
slug: 4px-sledovani-zasilek
published: 2026-12-02
updated: 2026-12-02
---

4PX (递四方速递, 4PX Express Co., Ltd.) je přeshraniční logistická společnost se sídlem v Šen-čenu v Číně, která odesílá balíky do zahraničí pro internetové prodejce a předává je dopravci ve vaší zemi k doručení na poslední míli. Číslo sledujte na vlastním webu 4PX, [track.4px.com](https://track.4px.com/), nebo v poli výše. Číslo pochází z obchodu nebo tržiště, kde jste nakoupili, v údajích o dopravě vaší objednávky.

## Sledovací číslo 4PX: jak vypadá

4PX neuvádí žádný vzorový příklad; jeho web přijímá 5 až 50 písmen a číslic. Běžné tvary se smyšlenými číslicemi:

| Číslo | Komu patří |
| --- | --- |
| `4PX1234567890128CN` | 4PX, pak 13 číslic a CN: vlastní číslo 4PX. |
| `LP1234567890123CN` | LP, 13 číslic a CN: pravděpodobně 4PX. |
| `LP12345678901234` | LP a 14 číslic, bez CN: [Cainiao](carrier:cainiao), logistická reference AliExpressu. |
| `RR000000005GB` | [Poštovní sledovací číslo](guide:tracking-number-formats) končící kódem země: pošta dané země, zde Royal Mail. |
| `YT1234567890123456` | Ne 4PX, ale [YunExpress](carrier:yunexpress). |

Peek přijímá také malá písmena a mezery. Stránka s výsledky 4PX může zobrazovat dvě čísla: „4PX Order No.“ a „Tracking No.“, které patří dopravci doručujícímu ve vaší zemi. Obchod vám může poslat toto místní číslo místo čísla 4PX; web 4PX odpovídá i na část z nich.

## Vysvětlení stavů sledování 4PX

Řádky skenování 4PX bývají v angličtině a web je umí přeložit do zjednodušené čínštiny nebo zobrazit původní text. Řádky, které příjemci nejčastěji vidí, v pořadí, v jakém jimi balík prochází:

| Co píše 4PX | Co to znamená pro vás |
| --- | --- |
| `Parcel information received` | Prodejce vytvořil zásilku. 4PX balík zatím nemá. |
| `4px received shipment.` | 4PX má balík ve svém skladu. |
| `Shipment arrived at facility and measured.` | Změřeno v provozovně 4PX. |
| `Hand over to airline.` | Předáno letecké společnosti pro let do zahraničí. |
| `Arrival to the destination airport` | Přistálo ve vaší zemi. |
| `Customs clearance agent received the shipment in destnation country.` | Na celnici ve vaší zemi (překlep je přímo od 4PX). |
| `Released from customs: customs cleared.` | Celní řízení je hotovo; zásilka pokračuje dál. |
| `In transit, it's progressing through post network` | Má ji místní dopravce. |
| `Out for delivery` | U řidiče, na cestě k vám. |
| `Delivery attempt unsuccessful` | Řidič nemohl zásilku doručit. |
| `Delivered, in/at mailbox` | Doručeno do vaší poštovní schránky. |

`Shipping information received`, `Waybill generated`, `Shipping label created` a `Advance notice - package information received.` znamenají totéž co první řádek. `Shipping label created, usps awaiting item` znamená, že existuje štítek USPS a USPS balík ještě nenaskenovala; dovětek „usps awaiting item“ se může objevit i za pozdějšími řádky.

Kromě samotných skenů řadí 4PX každý balík pod jeden souhrnný štítek. `receive forecast` je předběžné avízo: 4PX má objednávku, ale ne balík. `In Transit` zahrnuje vše od skladu až po poslední míli. `Arrived for Pickup` znamená, že balík čeká na výdejním místě. `Exception` pokrývá nezastiženého příjemce, chybnou adresu, odmítnutí, poškození, ztrátu, nevyzvednutí včas, zpoždění, neúspěšný první pokus nebo celní potíže. `Suspected return` znamená, že doručující dopravce jej může poslat zpět. `Trajectory stalled` znamená 15 dnů bez aktualizace a `No Data Found` znamená, že 4PX pod tímto číslem nic nenašla: může obsahovat překlep nebo zatím nemá žádné záznamy.

## Doručení 4PX, vyzvednutí a neúspěšný pokus

4PX nedoručuje až k vašim dveřím sama. Její web uvádí, že zásilka „je předávána doručovací společnosti v cílové zemi“, například [Royal Mail](carrier:royal-mail) ve Velké Británii nebo [USPS](carrier:usps) v USA. Jakmile k tomu dojde, pole „Terminal Service Provider“ na stránce výsledků zobrazí kontakty a web této společnosti.

Počet pokusů, oznámení o uložení, změna termínu i úložní doba se řídí pravidly tohoto dopravce, nikoli 4PX: 4PX žádná taková pravidla nezveřejňuje. Její poznámka u `Arrived for Pickup` vás žádá, abyste si balík vyzvedli „co nejdříve, aby jej poskytovatel služeb nevrátil zpět“. Po stavu `Delivery attempt unsuccessful` použijte „Tracking No.“ a kontakt v tomto poli a domluvte s místním dopravcem nové doručení nebo vyzvednutí.

## Balík 4PX se neaktualizuje, je ztracený nebo vrácený

**Zatím žádné sledování.** Web 4PX hlásí: „O vašem balíku momentálně neexistuje žádný záznam. Prosím vyčkejte, nebo se obraťte na obchodníka pro zjištění stavu doručení.“ `No Data Found` může znamenat také překlep v čísle.

**Zaseknuto celé dny.** Po 15 dnech bez skenu zařadí 4PX balík pod `Trajectory stalled` a uvádí, že může být ztracený či opožděný, nebo že dopravce nezadal své skeny. Nejprve zkontrolujte sledování místního dopravce pomocí „Tracking No.“. Více v průvodci [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Doručeno, ale nikde není.** Poznámka 4PX pod `Successful delivery` vyzývá ke kontaktování zákaznického servisu kvůli ověření. Začněte u místního dopravce, který doručení provedl: viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Vráceno nebo ztraceno.** 4PX nezveřejňuje žádný reklamační postup ani lhůtu pro příjemce a na svých webech popisuje vratky a reklamace jako služby pro prodejce. Smlouvu se 4PX má obchod nebo tržiště, proto žádejte vrácení peněz či nový balík tam, a u místního dopravce řešte vše, co se stalo při doručování.

## Zákaznický servis a kontaktní číslo 4PX

Podle stavu z 11. října 2026 uvádí sledovací web 4PX v sekci Help, Contact Us jeden kontakt pro všechny:

- **Telefon**: 0755-23508000, číslo v Šen-čenu v Číně (+86 755 2350 8000 ze zahraničí). Provozní doba ani jazyky nejsou uvedeny.
- **E-mail**: track@4px.com.
- **Adresa**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX neuvádí žádný kontakt pro příjemce ve Velké Británii, Irsku, USA ani v jiné zemi. Pro vše kolem objednávky je rychlejší obchod; pro konečné doručení využijte místního dopravce z pole „Terminal Service Provider“.

## Sledování balíku 4PX přes Peek

[Peek](/) rozpozná číslo ve tvaru `4PX…CN` okamžitě. U čísla LP končícího na CN aplikace ukáže „Checking tracking services…“ a následně „4PX has this parcel.“, jakmile ho 4PX zná; pokud ne, vyberte dopravce tlačítkem „Change“. Odkaz z track.4px.com s `#/result/0/` a číslem se čte jako 4PX bez ohledu na to, jaké číslo obsahuje, takže funguje i pro místní „Tracking No.“. Objednávky s více balíky jdou přes univerzální sledovací služby.

Peek čte 4PX v angličtině a zobrazuje stav, historii s místem každého skenu na mapě, čas doručení, cílovou zemi i místního dopravce s jeho číslem, pokud je tento dopravce v seznamu Peeku (například USPS). Balík pak lze sledovat tam, jakmile ukáže novější posun. `Out for delivery`, `Delivery attempt unsuccessful` a řádek, kde stojí jen `In transit`, se zobrazují vlastními slovy Peeku; ostatní řádky tak, jak je píše 4PX. 4PX neposkytuje očekávané datum doručení ani hmotnost.

Časy skenů se čtou v časových pásmech 4PX — sken bez pásma podle hodin daného místa — a zobrazují se v časovém pásmu vašeho zařízení. Dokud máte balík otevřený, nebo v den doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut, a v den, kdy balík vyjede k doručení, od 6:00 místního času až každé 2 minuty, dokud vlastní systém 4PX odpovídá; jinak každou hodinu. Přes sledovací služby je to každou hodinu, po dni klidu každé 3 hodiny a v den doručení za stejné podmínky až každých 15 minut. Jakmile doručení převezme jiný dopravce, Peek pokračuje tempem doručujícího dopravce. Může upozorňovat na každý sken, jen na důležité kroky nebo volbou „Delivery only“. Po dvou dnech bez novinek (po 12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Nemůže za vás kontaktovat 4PX ani obchod.

## Otázky ke sledování 4PX

### Kde sídlí 4PX?

V Šen-čenu v Číně: její sledovací web uvádí 4PX Express Co., Ltd. v BaoAn District, ShenZhen. 4PX uvádí, že vznikla v roce 2004.

### Je 4PX důvěryhodná?

Ano, 4PX je zavedená čínská logistická společnost, která provozuje vlastní globální sledovací web a společně s Cainiao logistický park v Tung-kuanu. Pokud web zobrazí `No Data Found`, 4PX uvádí, že číslo může být chybné nebo zatím neaktualizované: zkontrolujte ho a pak se zeptejte v obchodě.

### Co znamená „Parcel information received“ u balíku 4PX?

Prodejce vytvořil zásilku a odeslal její údaje, ale 4PX balík dosud neobdržela. Další krok, například `4px received shipment.`, se objeví, jakmile balík dorazí do skladu 4PX.

### Jak dlouho trvá doručení se 4PX?

4PX nezveřejňuje dodací lhůty pro příjemce, takže směrodatný je odhad, který u objednávky uvádí obchod nebo tržiště. Pokud se 15 dnů nic nepohne, považuje 4PX zásilku za zaseknutou.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – pravidla čísel, souhrnné štítky, překlad, pole Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – popisky štítků, předání místnímu dopravci, zpráva bez záznamu
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-mail, adresa
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamace
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – společnost a služby pro prodejce
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – vratky jako služba pro prodejce
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – založeno 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – logistický park Cainiao a 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek zobrazuje
:::
