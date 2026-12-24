---
title: Sledovanie NACEX: číslo, španielske stavy a kontakt
description: Sledujte balík NACEX v Španielsku, Portugalsku alebo Andorre: formát pobočka/dodací list, španielske stavy, body NACEX.shop, dodacie lehoty a 900 100 000.
slug: nacex-sledovanie-zasielok
published: 2026-12-03
updated: 2026-12-25
---

Sledujte balík NACEX v Španielsku, Portugalsku, Andorre a Holandsku zadaním jeho čísla zásielky (4-miestny kód franšízovej pobočky, lomka a 8-miestne číslo dodacieho listu) na [nacex.es](https://www.nacex.es/) alebo do poľa vyššie. Spoločnosť NACEX, založená v roku 1995 a patriaca do skupiny Logista, prevádzkuje vyše 4 000 bodov NACEX.shop a boxov a nevie vyhľadávať podľa čísla objednávky ani PSČ; zákaznícka podpora v Španielsku je na čísle 900 100 000 alebo na atencion.cliente@nacex.com.

## Sledovacie číslo NACEX: ako vyzerá

Sledovacie pole NACEX zobrazuje tvar `0000/00000000` a jeho stránka [Tracking and Tracing](https://www.nacex.es/irSeguimiento.do) vyžaduje obe časti osobitne. S vymyslenými číslicami:

:::anatomy 4829 / 10573649
- 4829 | Pobočka: franšízová pobočka NACEX, z ktorej balík vyrazil
- / | Lomka medzi oboma časťami
- 10573649 | Dodací list: vlastné číslo zásielky
:::

NACEX neuvádza, kde príjemcovia číslo nájdu ani aké meno odosielateľa zobrazujú jeho SMS; bežné miesta uvádza prehľad [ako nájsť sledovacie číslo](guide:find-tracking-number).

| Čo máte | Čo to je |
| --- | --- |
| `4829/10573649` | Číslo NACEX: sledujte ho presne tak, ako je. |
| `482910573649` | Možno číslo NACEX bez lomky (príklad NACEX ju dáva za štvrtú číslicu); [samotných 12 číslic sedí aj na iných dopravcov](guide:tracking-number-formats). |
| `4829105736` | Až 10 číslic: možno „alternatívna referencia“ NACEX vytlačená na štítku; NACEX neuvádza, kam ju zadať. |

Ak NACEX odpovie „There are no delivery notes entered into the system…“, skontrolujte číslice a lomku a potom sa opýtajte na najbližšej pobočke NACEX, ako správa odporúča.

## Čo znamenajú sledovacie stavy NACEX

NACEX nezverejňuje zoznam svojich stavov. Toto sú španielske formulácie, ktoré číta Peek; formulár NACEX sa prepína do angličtiny, ale nebolo overené, či sa prepínajú aj riadky stavov. V bežnom poradí:

| Stav NACEX | Čo to znamená pre vás |
| --- | --- |
| `Notificado` | „Oznámené“: poznámka k zvozu, nie sken. |
| `Aceptada` | „Prijaté“: NACEX má balík. |
| `En tránsito` | „V preprave“: presúva sa medzi pobočkami a uzlami NACEX. |
| `En reparto` | „V rozvoze“: má ho kuriér. |
| `Ausente` | „Neprítomný“: kuriér nikoho nezastihol. |
| `Gestión de servicio, posible demora` | „Spracovanie služby, možné oneskorenie“: pobočka rieši problém, napríklad nedoručenú trasu, a varuje, že balík môže meškať. |
| `Solución de entrega concertada` | Po probléme bolo dohodnuté nové doručenie, napríklad na iný deň. |
| `Solución de entrega en punto` | Presmerované do výdajného miesta NACEX. |
| `Cambio de dirección` | „Zmena adresy“: presmerované na novú adresu. |
| `Disponible en punto NACEX` | „K dispozícii v bode NACEX“: pripravené na vyzdvihnutie. |
| `Contacta con agencia` | „Kontaktujte pobočku“: doručujúca pobočka vás žiada, aby ste sa ozvali. |
| `Solucionado sin OK` | „Vyriešené bez OK“: uzavreté bez doručenia, napríklad vrátením. |
| `Entregado` | Doručené. |

Riadky `Solución de entrega…` sú dohody, nie konce: balík sa znova pohne. Na `Solucionado sin OK` treba reagovať: opýtajte sa NACEX alebo obchodu, čo sa stalo. `Sin estado` („bez stavu“) je administratívna poznámka, napríklad odoslaná správa pre vás alebo dosiahnutie limitu pokusov; predchádzajúci riadok ukazuje aktuálny stav. Fázy, ktorými prechádza každý balík, nájdete v prehľade [čo znamenajú sledovacie stavy](guide:tracking-statuses).

## Výdajné body NACEX a zmeškané doručenia

**Ak nie ste doma:** na domácej adrese podmienky NACEX na rok 2026 uvádzajú, že kuriér zanechá oznámenie na dohodnutie druhého a posledného doručenia. Často kladené otázky dodávajú „kedykoľvek je to možné“ a uvádzajú, že miestna pobočka potom zavolá, ak má vaše číslo. Odchádzate? Kontaktujte zákaznícky servis (nižšie) alebo najbližšiu pobočku.

**Pre-Alert:** ak to služba odosielateľa zahŕňa, pošle vám NACEX SMS alebo e-mail s očakávaným dátumom a časom doručenia. Odkaz otvorí My Preferred Delivery, kde si môžete vybrať iný dátum, časové okno, pobočku NACEX alebo bod NACEX.shop.

**Body NACEX.shop:** viac ako 4 000 obchodov a boxov v Španielsku a Portugalsku, mnohé otvorené cez víkendy. Balík poslaný tam je pripravený na vyzdvihnutie nasledujúci pracovný deň od 09:00 alebo do 12:00 podľa konkrétneho bodu a NACEX vám dá vedieť, keď tam bude. [NACEX Finder](https://www.nacex.es/irCerca.do) zobrazuje body a pobočky. NACEX nezverejňuje úložnú lehotu pre body ani boxy.

**Na pobočke NACEX:** balík čaká až 15 dní, potom sa vracia odosielateľovi. Dajte pobočke vedieť, že prídete, a vyzdvihnite ho od pondelka do piatka; otváracie hodiny sa líšia podľa pobočky. Niekto iný, kto balík vyzdvihuje za vás, potrebuje vaše podpísané splnomocnenie a fotokópiu vášho dokladu totožnosti, alebo bezpečnostný PIN, ktorý vám NACEX posiela SMS správou alebo e-mailom.

Sobotné doručenie od 09:00 do 13:00 je platená doplnková služba pre mestá s franšízovou pobočkou NACEX a až 15 km okolo nej; na Kanárske ostrovy sa doručujú len dokumenty. Nedele nie sú pracovné dni. Balík môžete pri dverách odmietnuť tým, že to poviete kuriérovi.

## Balík NACEX nedorazil, mešká alebo je poškodený

Reklamácie NACEX sú určené jeho zákazníkovi, zvyčajne obchodu, ktorý prepravu objednal; prípadná náhrada prechádza cez franšízovú pobočku tohto zákazníka.

- **Nedorazil alebo sa nehýbe:** FAQ NACEX radia napísať na atencion.cliente@nacex.com alebo zavolať 900 100 000 bez uvedenia, ako dlho najprv čakať. Pozrite [sledovanie, ktoré sa neaktualizuje](guide:tracking-not-updating).
- **Oneskorenie:** zákazník NACEX môže reklamovať do 31 dní, ak doručenie nevyhovelo zakúpenej službe.
- **Strata alebo krádež:** reklamácie do 7 dní s faktúrou za obsah.
- **Poškodenie alebo chýbajúci tovar:** NACEX odporúča nahlásiť to pri odovzdaní; reklamácie platia 7 dní od doručenia s fotografiami poškodenia. Španielsky prepravný zákon (Ley 15/2009, čl. 60) žiada písomné výhrady pri doručení alebo do siedmich kalendárnych dní pri skrytom poškodení.
- **Vrátené:** NACEX príjemcom nedáva pokyny; opýtajte sa obchodu na nové doručenie alebo vrátenie peňazí.

Sledovanie ukazuje `Entregado`, ale nič nemáte? Pozrite [doručené, ale nedostané](guide:delivered-not-received).

## Kontaktné číslo a zákaznícky servis NACEX

Stránky NACEX uvádzajú tieto kanály bez otváracích hodín pre telefón, e-mail či chat:

- **Španielsko:** +34 919 34 10 05 alebo 900 100 000, bezplatne (+34 na anglických stránkach, ktoré neuvádzajú, či číslo funguje zo zahraničia), atencion.cliente@nacex.com a živý chat na [stránke kontaktov](https://www.nacex.es/irContactenosContacto.do).
- **Andorra:** bez vlastného telefónu či e-mailu; použite španielske kanály a kartu Andorra vo vyhľadávači Finder.
- **Portugalsko:** 800 200 077, bezplatne, atencao.cliente@nacex.com a chat na [nacex.pt](https://www.nacex.pt/irContactenosContacto.do).
- **Vaša miestna pobočka:** v NACEX Finder vyššie.
- **Reklamácie:** [stránka reklamácií](https://www.nacex.es/irReclamaciones.do) NACEX.

## Sledovanie balíkov NACEX v Peek

[Peek](/) rozpozná číslo NACEX podľa tvaru: presne štyri číslice, lomka a osem číslic. Funguje aj sledovací odkaz z nacex.es (s `intcli=`) alebo celý expedičný e-mail.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, kontroluje Peek až každých 10 minút, alebo každé 2 minúty od 6:00 UTC v deň, keď NACEX naskenuje balík do rozvozu, kým odpovedá vlastné sledovanie NACEX (len cez sledovacie služby každú hodinu, po dni bez správ každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Môže vás upozorňovať na každý sken, dôležité kroky alebo len v deň doručenia. Po dvoch dňoch bez správ (12 hodín, kým balík stále zobrazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Zobrazuje stav a históriu a na mape miesta, kde bol balík naskenovaný. Sledovanie NACEX uvádza čas iba pri doručení; pri ostatných krokoch vidíte len deň. Nemôže balík urýchliť ani za vás kontaktovať NACEX.

## Otázky k sledovaniu NACEX

### Čo je NACEX?

NACEX je expresný kuriér založený v roku 1995 a súčasť skupiny Logista, ktorý doručuje po pevninskom Španielsku, Baleárskych a Kanárskych ostrovoch, v Andorre, Portugalsku a Holandsku s viac ako 4 000 bodmi NACEX.shop a boxmi.

### Je NACEX seriózny dopravca?

Áno: jeho oficiálne sledovanie beží na nacex.es a nacex.pt, bezplatná linka v Španielsku je 900 100 000 a e-maily zákazníckeho servisu končia na @nacex.com (atencion.cliente@nacex.com).

### Aká je dodacia lehota NACEX?

So službou NACEX 19:00 H prebieha doručenie pred 19:00 nasledujúceho pracovného dňa po pevninskom Španielsku, Andorre, Portugalsku a Baleároch (alebo pred 13:00 druhého pracovného dňa vo vzdialenosti vyše 50 km od franšízovej pobočky), 24 až 48 hodín na Kanárske ostrovy a 2 až 5 dní na Azory a Madeiru.

### Ako dlho drží pobočka NACEX balík?

Až 15 dní na franšízovej pobočke NACEX, kým sa vráti odosielateľovi; dajte pobočke vedieť a vyzdvihnite ho od pondelka do piatka (niekto iný potrebuje vaše podpísané splnomocnenie a fotokópiu dokladu totožnosti, alebo váš PIN).

### Môžem zmeniť doručovaciu adresu balíka NACEX?

Áno, so súhlasom platiaceho odosielateľa (zvyčajne obchodu): zadarmo v rámci rovnakej franšízovej oblasti alebo za príplatok inde. Ak odosielateľ zapol Pre-Alert, jeho odkaz otvorí My Preferred Delivery na výber iného dátumu, časového okna alebo bodu NACEX.shop.

:::sources
- [NACEX: Tracking and Tracing](https://www.nacex.es/irSeguimiento.do) – časti čísla, ďalšie referencie
- [NACEX: Track and trace form](https://www.nacex.es/seguimientoFormularioExterno.do?intcli=0000/00000000) – odkaz, správa nenájdené
- [NACEX: Home](https://www.nacex.es/) – sledovacie pole, Logista, 4 000 bodov
- [NACEX: FAQs](https://www.nacex.es/irFaqs.do) – kontakt, neprítomnosť, 15 dní, adresa, odmietnutie
- [NACEX: FAQ by category](https://www.nacex.es/visualizarfaq.do?category=900) – telefonát z pobočky, vyzdvihnutie na pobočke
- [NACEX: FAQ by category](https://www.nacex.es/visualizarfaq.do?category=901) – príplatok za sobotu
- [NACEX: Contact](https://www.nacex.es/irContactenosContacto.do) – telefón, e-mail, chat
- [NACEX Portugal: Contacto](https://www.nacex.pt/irContactenosContacto.do) – 800 200 077
- [NACEX: Claims](https://www.nacex.es/irReclamaciones.do) – kto reklamuje, lehoty
- [NACEX: NACEX.shop](https://www.nacex.es/irEnvioSostenible.do) – vyzdvihnutie od 09:00
- [NACEX: NACEX Finder](https://www.nacex.es/irCerca.do) – body a pobočky
- [NACEX: My Preferred Delivery](https://www.nacex.es/irServicioNacional.do?seccion=mep) – zmeny, nasledujúci pracovný deň
- [NACEX: Alertas de información](https://www.nacex.es/pages/img/servicios/valor/Alertas_informacion_ES.pdf) – Pre-Alert
- [NACEX: Urgentes](https://www.nacex.es/irServicioNacional.do?seccion=urgentes) – 19:00 H, soboty, Kanárske ostrovy
- [NACEX: Portugal](https://www.nacex.es/irServicioNacional.do?seccion=portugal) – Azory a Madeira
- [NACEX: General terms and conditions 2026](https://www.nacex.es/pages/img/servicios/condiciones_tramitaciones/condiciones-generales-2026-EN.pdf) – druhé doručenie, pracovné dni, sobotné časy
- [NACEX: Servicios y condiciones de transporte 2026](https://www.nacex.es/pages/img/servicios/condiciones_tramitaciones/condiciones-generales-2026-ES.pdf) – 50 km, sobotná zóna 15 km
- [NACEX: ¿Quiénes somos?](https://www.nacex.es/irEmpresaQuienes.do) – 1995, Logista, Holandsko, boxy
- [BOE: Ley 15/2009](https://www.boe.es/buscar/act.php?id=BOE-A-2009-18004) – výhrady, 7 dní
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta
:::
