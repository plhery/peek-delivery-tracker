---
title: Sledování GOFO France: čísla GFFR, stavy a pomoc
description: Sledujte balík GOFO ve Francii: jak vypadají čísla GFFR a CIFR, co znamenají francouzské stavy GOFO a koho se ptát při zpoždění či ztrátě.
slug: gofo-france-sledovani-zasilek
published: 2026-10-11
updated: 2026-11-20
---

GOFO France je francouzská síť společnosti GOFO, balíkového dopravce se sítěmi v několika zemích, a doručuje balíky v rámci Francie. Seznam dopravců v Peeku ji zná také jako CIRRO Parcel France. Její sledovací čísla začínají na `GFFR` nebo `CIFR`: sledujte je na francouzské sledovací stránce GOFO, na gofo.com nebo číslo vložte do pole výše. Ještě nemáte číslo? Podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

## Sledovací číslo GOFO: jak vypadá

Toto jsou tvary, které Peek řadí pod GOFO France, velkými i malými písmeny:

| Tvar | Vymyšlený příklad |
| --- | --- |
| GFFR a 13 číslic | `GFFR1234567890123` |
| GFFR a 14 číslic | `GFFR48291736058418` |
| CIFR a 13 číslic | `CIFR1234567890123` |
| CIFR a 14 číslic | `CIFR12345678901234` |

Vlastní reference obchodu může stát místo čísla: `PK` a 20 číslic, někdy psané s pomlčkami, například `PK-1234567890123456789-0` (vymyšlený příklad). Sledování GOFO France odpovídá i na tyto reference a GOFO je uchovává vedle svého vlastního nákladního listu `GFFR` nebo `CIFR`.

Další sítě GOFO používají stejný vzorec s kódem své země za `GF` nebo `CI`. Čísla `GFIT` nebo `CIIT` patří k [GOFO Italy](carrier:gofo-it), `GFNL` nebo `CINL` k GOFO Netherlands a `GFES` nebo `CIES` k GOFO Spain. `GFUS` se 14 číslicemi, `GF` s pouhými 13 číslicemi nebo `CR` s 12 číslicemi patří k [GOFO Express](carrier:gofo) ve Spojených státech, což je samostatná síť, a `GFCA` se 14 číslicemi ke [GOFO Canada](carrier:gofo-ca). Žádné z nich není číslem GOFO France. Více o rozlišování tvarů: [formáty sledovacích čísel](guide:tracking-number-formats).

## Stavy sledování GOFO: co znamenají francouzské výrazy

Peek čte francouzské sledování GOFO, takže skeny se zobrazují ve francouzském znění GOFO bez ohledu na váš jazyk. Obvyklé stavy v pořadí, v jakém jimi balík prochází:

| GOFO uvádí | Co to znamená pro vás |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Obchod připravuje balík; GOFO jej ještě nemá. |
| `Expédition en transit vers GOFO` | Na cestě ke GOFO, které jej ještě nepřevzalo. |
| `Arrivé au site de prise en charge` | Na příjmovém pracovišti GOFO: první vlastní sken GOFO. |
| `Votre colis a été pris en charge au centre de tri` | Naskenováno v třídicím centru GOFO. |
| `Colis en cours d'acheminement` | Na cestě mezi pracovišti GOFO. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | V regionální pobočce GOFO pro vaši oblast, která jej doručí. |
| `Le chauffeur est en route pour la livraison` | Na cestě s řidičem. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Nedoručeno: nikdo nebyl doma. |
| `Livré` | Doručeno. |

První dva řádky lidi často matou: dokud se neobjeví `Arrivé au site de prise en charge` nebo sken třídicího centra, GOFO balík nemá a Peek jej zobrazuje jako „Label created“. Doručení se v každém jazyce ukazuje jen jako `Livré`: vlastní řádek doručení u GOFO může obsahovat více informací včetně údajů o příjemci, které Peek vynechává.

Sledování GOFO také řadí balíky do širších kategorií. `Alerte` označuje problém nahlášený GOFO, který Peek zobrazuje jako „Needs attention“; samo o sobě to neznamená, že proběhl pokus o doručení. `Retourné` znamená balík vracející se odesílateli, zobrazený jako „Returned to sender“.

## Balík GOFO se zpozdil, nezastihl vás, ztratil se nebo byl poškozen

**Jak dlouho to trvá?** GOFO uvádí, že balík je obvykle doručen tři až pět pracovních dnů po příchodu do Francie a jeden až dva pracovní dny poté, co sledování ukáže „En cours de livraison“ (výraz GOFO, nikoli stav Peeku); přesný čas doručení GOFO uvést nemůže. Balík ze zemí mimo EU musí nejprve projít celním řízením: dokud není zaregistrován ve skladu GOFO, sledování se nemusí hýbat. Informace o clu, DPH a manipulačním poplatku 2 € za druh zboží platném od 1. listopadu 2026 najdete v průvodci [balíky zadržené na celnici](guide:customs).

**Nehýbe se.** Peek se GOFO nadále ptá. Pokud před výjezdem balíku na doručení uplynou čtyři dny bez nového skenu, stránka balíku v Peeku to uvede a odkáže na stránku nápovědy GOFO France („Get help from GOFO France“). Pokud je vidět jen `Votre colis est en cours de préparation par l'expéditeur` nebo `Expédition en transit vers GOFO`, stránka od následujícího dne místo toho uvede „The sender hasn’t handed it to GOFO France yet.“ GOFO vás žádá o kontakt, pokud se ve Francii nebo v EU nic nemění déle než pět pracovních dnů. Viz také [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Zmeškané doručení.** Po `Échec de la livraison, motif : Le destinataire n'est pas chez lui` zobrazí Peek „Delivery attempted“; neúspěšný pokus s jiným důvodem za `motif :` se zobrazí jako „Needs attention“. GOFO provádí až tři pokusy o doručení; pokud selžou, uloží balík ve svém skladu na 14 dní: ozvěte se v této lhůtě a domluvte nové doručení, jinak se balík vrátí odesílateli. GOFO nenabízí žádné výdejní místo, žádnou změnu data doručení ani vrácení na vyžádání: chcete-li vrátit balík, o který už nestojíte, řešte to přes obchod. Když nejste doma, může řidič balík nechat také ve vaší poštovní schránce nebo u souseda: řekněte GOFO předem, pokud si to nepřejete. Pro změnu adresy použijte formulář zaslaný z cs@fr.gofo.com dříve, než je balík předán řidiči; pokud jste jej nedostali nebo odkaz vypršel, kontaktujte GOFO rychle. Podívejte se na [zmeškané doručení](guide:missed-delivery), co ověřit.

**Zpoždění.** Podle pravidel EU pro spotřebitele musí obchod doručit zboží do 30 dnů, pokud jste se nedohodli na jiné době. Pokud to nesplní, dejte mu přiměřenou dodatečnou lhůtu; pokud uplyne i ta, můžete objednávku zrušit a dostat peníze zpět.

**Označeno jako `Livré`, ale balík nikde.** Nejprve se podívejte na doklad o doručení na sledovací stránce GOFO: uvádí, kde byl balík zanechán, někdy i s fotografií (Peek ji nezobrazuje). Zkontrolujte poštovní schránku, zeptejte se sousedů nebo správce domu a pak věc rychle nahlaste GOFO; fotografie vnějšku a vchodu vašeho domu či budovy mohou vyšetřování urychlit, nejsou však povinné. Za doručení objednávky odpovídá obchod: je na obchodu, aby kontaktoval dopravce a prokázal doručení balíku, a pokud to nedokáže, poslal zboží znovu nebo vrátil peníze. Více v [doručeno, ale neobdrženo](guide:delivered-not-received).

**Poškozeno.** Obchod odpovídá za jakékoli poškození od odeslání až do chvíle, kdy balík převezmete, i když k němu došlo během přepravy. Kdykoli můžete, zkontrolujte balík před řidičem. Více v [poškozené balíky](guide:damaged-parcel).

## Zákaznická podpora GOFO France

Stránka nápovědy GOFO France je na jejím francouzském webu gofo.com a Peek na ni odkazuje textem „Get help from GOFO France“, když balík, který už má GOFO, před výjezdem na doručení zůstane čtyři dny bez nového skenu. K 10. listopadu 2026 uváděla pro příjemce tyto kontakty:

- **Telefon:** +33 9 70 70 90 65, pondělí až pátek 9:00–18:00 kromě státních svátků;
- **E-mail:** cs@fr.gofo.com.

Kontaktujte GOFO kvůli samotnému doručení: dokladu o doručení, novému pokusu, adrese. U zpožděné, ztracené nebo poškozené objednávky začněte u obchodu, který ji poslal, protože za doručení odpovídá obchod. Mějte po ruce číslo `GFFR` nebo `CIFR` a číslo objednávky.

## Sledování balíku GOFO France přes Peek

[Peek](/) rozpozná čísla `GFFR` a `CIFR` sám. Můžete také vložit odkaz z francouzské sledovací stránky GOFO (na gofo.com nebo gofoexpress.fr s parametrem `id=` a číslem). Reference `PK` funguje také: Peek se na ni GOFO France zeptá a uvede dopravce, jakmile GOFO číslo zná.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek čte francouzské sledování GOFO až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy GOFO naskenuje balík na výjezd na doručení, dokud odpovídá vlastní sledování GOFO (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Po dvou dnech bez zpráv (12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Zobrazuje stav, historii s místem, které GOFO uvádí u každého skenu, čas doručení a tato místa na mapě, a může vás upozorňovat na každý sken, jen na důležité kroky nebo jen v den doručení. Tam, kde GOFO uvede jen kód depa nebo zemi, sken žádné místo neukazuje. GOFO uvádí místní čas každého skenu a Peek jej převádí do vašeho časového pásma; na peektracker.com a v aplikacích pro iPhone a Android jej uvádí poslední řádek pod historií („Times are in your time zone: …“). Dokud GOFO neuvede první sken, zobrazuje Peek „Waiting for GOFO France“ a dále se ptá, místo aby číslo hned označil za neznámé. Pokud GOFO ani po dvou dnech číslo nezná a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. Pokud GOFO zásilku eviduje, ale ještě ji nenaskenovalo, číslo zná: Peek kontroluje dál a ukazuje „Waiting for GOFO France“ bez výzvy ke kontrole čísla. Peek zobrazuje předpokládané datum doručení od GOFO, dokud balík není na cestě k doručení, doručen, vrácen nebo na výdejním místě; nezobrazuje hmotnost a vynechává fotografie doručení i oznámení GOFO. Nemůže za vás kontaktovat GOFO ani obchod.

## Otázky ke sledování GOFO

### Co znamená „Expédition en transit vers GOFO“?

Balík je na cestě ke GOFO, které jej ještě nepřevzalo. Jako další přijde vlastní první sken GOFO: `Arrivé au site de prise en charge` nebo `Votre colis a été pris en charge au centre de tri`. Do té doby Peek zobrazuje balík jako „Label created“.

### Je GOFO důvěryhodný?

Ano. GOFO FRANCE je francouzská společnost typu SAS zapsaná v registru Sirene úřadu INSEE pod číslem Siren 978 559 839, působící od května 2023 se sídlem v Marly-la-Ville (Val-d'Oise).

### Je GOFO totéž co CIRRO Parcel?

Ve Francii pro účely sledování ano: seznam dopravců v Peeku uvádí u GOFO France druhý název CIRRO Parcel France. Sledování, které uvádí jen „Cirro“, může znamenat francouzskou, italskou nebo nizozemskou síť GOFO, případně vlastní přeshraniční linku Cirro, která předává balíky národním poštám pod jejich čísly.

### Co mohu dělat, když se můj balík GOFO ztratil?

Kontaktujte obchod. Podle pravidel EU odpovídá za doručení až do chvíle, kdy se k vám balík dostane, takže pokud nedokáže doručení prokázat, musí zboží poslat znovu nebo vám vrátit peníze. Více v [ztracené balíky](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-mail, pracovní doba; FAQ (ve francouzštině): dodací lhůty, „En cours de livraison“, žádný přesný čas, celní odbavení, sledování se nehýbe, pokusy, sklad, schránka nebo soused, žádné výdejní místo, změna data ani vrácení, formulář pro adresu a vypršelý odkaz, doklad o doručení, fotografie pro vyšetřování
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – manipulační poplatek 2 € od 1. listopadu 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, aktivní od 26. května 2023, sídlo v Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – doručení do 30 dnů, dodatečná lhůta, poškození do převzetí
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – obchod prokazuje doručení, kontrola balíku při doručení
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, reference PK, odkazy, francouzská znění skenů a kategorie, CIRRO Parcel France, co Peek zobrazuje a vynechává
:::
