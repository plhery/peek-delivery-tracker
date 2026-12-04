---
title: Sledovanie iMile: čísla, stavy a kto doručuje
description: Sledujte balík iMile: ako vyzerajú čísla iMile, čo znamenajú anglické skeny, kto doručuje vo vašej krajine a ako kontaktovať iMile pri zdržaní.
slug: imile-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

iMile je doručovacia spoločnosť pre e-commerce založená v Dubaji v roku 2017. Prepravuje balíky cez hranice, okrem iného z Číny, preclieva ich a v niektorých krajinách doručuje poslednú míľu vlastnými kuriérmi. Sledujte číslo na vlastnej stránke iMile, [imile.com/track](https://www.imile.com/en/track), alebo v poli vyššie. Číslo pochádza z obchodu, z údajov o odoslaní vašej objednávky.

## Sledovacie číslo iMile: ako vyzerá

iMile neuvádza žiadne vzorové číslo. Tvary, ktoré balíky iMile nesú, s vymyslenými číslicami:

| Číslo | Komu patrí |
| --- | --- |
| `IM06010000000000` | IM, 0601 a desať číslic: iMile. |
| `IM00000000000000` | IM a 14 číslic: tiež iMile. |
| `6010125000000` | 13 číslic začínajúcich číslicou 6, pričom ďalších šesť tvorí dátum (mesiac, deň, rok): vlastné číslo nákladného listu iMile. |
| `49000000000000` | 14 číslic začínajúcich na 49: vídané pri balíkoch iMile v Taliansku. 14 číslic používajú aj DPD, BRT a Chronopost, takže samotný tvar nestačí, no Peek sa iMile pýta medzi prvými. |
| `3000000000000` | 13 číslic začínajúcich číslicou 3: často iMile, ale číslicou 3 začínajú 13-miestne čísla aj FAN Courier a ďalší dopravcovia. Samotný tvar nestačí: Peek sa pýta iMile spolu s nimi. |
| `2000000000000` | Iné 13-miestne čísla: nejde o tvar iMile. 13 číslic používajú Delhivery, Yunda a Korea Post. |
| `LP00000000000000` | Nejde o iMile, ale o [Cainiao](carrier:cainiao), logistické referenčné číslo AliExpressu. |

Na sledovacej stránke iMile ho zadajte pod „TYPE YOUR ORDER NUMBER“; história sa zobrazí pod „ORDER STATUS“. Číslo, ktoré iMile nepozná, nechá toto pole prázdne bez chyby. Ak žiadne číslo neviete nájsť, pozri [kde nájsť sledovacie číslo](guide:find-tracking-number), potom sa opýtajte obchodu.

## Vysvetlenie sledovacích stavov iMile

Nižšie uvedené skeny iMile sú v jeho anglickom znení, ako ich číta Peek. Názvy v zátvorkách 【】 sú jeho centrá alebo kódy letísk, takže u vás sa zobrazia iné miesta. Riadky, ktoré ľudia vídajú, v poradí, v akom nimi balík prechádza:

| iMile uvádza | Čo to znamená pre vás |
| --- | --- |
| `Order submitted, pending to receive.` | Predajca objednal doručenie. iMile balík ešte nemá. |
| `Your order has been picked up.` | iMile ho prevzalo od odosielateľa. |
| `【IST】The flight has taken off.` | Odletelo; kód označuje odletové letisko. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Pristálo vo vašej krajine alebo blízko nej a čaká na colné odbavenie. |
| `Clearance Processing` | Colnica balík kontroluje. |
| `【Milan center】Your order has been received.` | V prvom centre iMile v cieľovej krajine. |
| `Your order has been shipped from 【Milan center】.` | Na ceste do ďalšieho centra alebo doručovacej stanice. |
| `Parcel is currently being processed.` | Na stanici, ktorá doručuje do vašej oblasti. |
| `Our delivery associate is out for delivery.` | Dnes v dodávke na rozvoze. |
| `User not at home` | Pokus sa nepodaril: toto je dôvod vodiča. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Po neúspešnom pokuse je balík späť na stanici. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Po neúspešnom pokuse ste sa dohodli, že si balík vyzdvihnete sami. Zatiaľ sa neposunul. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Čaká na výdajnom mieste uvedenom v riadku na uvedenej adrese: vyzdvihnite si ho pomocou svojho vyzdvihovacieho kódu. „Delivered“ znamená na to miesto, nie vám; Peek zobrazuje „Ready for pickup“. |
| `【Contact Error】need to return.` | Vodič sa s vami nemohol spojiť a začína vrátenie. |
| `Your order has been delivered successfully.` | Doručené. |
| `Order delivery failed, returning to sender.` | Vracia sa späť odosielateľovi. |
| `【Milan Transit Center】Shipment returned to origin.` | Vrátené späť odosielateľovi. |

`Order Submited.` znamená to isté čo prvý riadok pri európskom balíku; preklep pochádza od iMile, rovnako ako v `Your order has assigned delivery drvier.`, ktoré uvádza vodiča ešte pred odchodom dodávky. `Shipment is scheduled to` s dátumom v hranatých zátvorkách rezervuje deň doručenia. `Scheduled Delivery`, medzi rozvozom a koncom pokusu alebo ďalším rozvozom, znova plánuje doručenie bez dátumu: nič sa neposúva, takže Peek ponecháva stav, aký mal.

Dôvody vodiča pre neúspešný pokus okrem `User not at home`: `wrong address` (alebo s upresnením iMile v zátvorke `Wrong Address(Insufficient address details)`: v adrese chýbajú údaje), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, riadok začínajúci „failed to schedule due to“ s dôvodom v hranatých zátvorkách, napríklad „noanswer“ (vodič sa s vami nemohol dohodnúť na doručení), a `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Ako dôvod vodiča na rozvoze sa môže objaviť aj `Lost order`. Samo osebe to neznamená, že balík zmizol: sledujte ďalšie skeny. Pre colné zdržanie pozri [clo a dovozné poplatky](guide:customs).

## Doručovanie iMile v Spojenom kráľovstve, USA, Írsku, Kanade a Austrálii

Služba International Dropship Delivery spoločnosti iMile uvádza „Self-owned last-mile delivery team“. Jej linky z Číny mieria do Spojených arabských emirátov, Saudskej Arábie, Mexika, Ománu, Kuvajtu, Kataru, Bahrajnu, Libanonu, Austrálie, Jordánska, Južnej Afriky a Malajzie. Z krajín, ktoré táto stránka pokrýva, je na tomto zozname iba Austrália.

**Austrália.** iMile má austrálsky web a spoločnosť iMile Delivery & Logistic Pty Ltd v South Granville v Novom Južnom Walese. Uvádza, že doručuje objednávky pre austrálsky e-shop The Nile vo veľkých austrálskych mestách. Kontakty sú nižšie.

**Spojené kráľovstvo.** iMile má britský web a spoločnosť so sídlom v Londýne, iMile Logistics Co., Ltd. Nezverejňuje žiaden britský telefón, e-mail, pravidlá doručenia ani partnerského dopravcu.

**USA, Kanada a Írsko.** Žiadna z týchto troch krajín nie je na zozname pobočiek iMile a stránky iMile neuvádzajú, kto tam jeho balíky doručuje. Opýtajte sa obchodu, ktorý dopravca doručuje, a ďalej sledujte stránku iMile.

**Neúspešné pokusy a vyzdvihnutie.** iMile pre tieto krajiny nezverejňuje pravidlá o počte pokusov, oznámeniach ani dobe uloženia balíka. Jeho vlastné skeny ukážu, čo sa stalo: dôvod vodiča, potom návrat balíka na stanicu, potom nový rozvoz, `【Contact Error】need to return.` alebo — ak ste súhlasili s vyzdvihnutím — riadok s názvom výdajného miesta, kde čaká (pozri vyššie). iMile medzi svojimi službami uvádza PUDO (výdajné a podacie miesta), no v týchto krajinách žiadne nemenuje. Jeho všeobecné FAQ, písané prevažne pre SAE, uvádza:

- zákaznícka linka prijíma „rescheduling requests“;
- pre zmenu adresy kontaktujte zákaznícku podporu „before the shipment reaches the final delivery stage“ alebo použite iMile Online Bot;
- dokladom o doručení je „A photo of the delivered parcel at the drop-off location“ a „A digital signature from the recipient (If applicable)“.

Sledovacia stránka iMile má náhľad dokladu o doručení, ktorý žiada potvrdenie, že ste oprávnený používateľ. Na vlastnej stránke iMile niektoré skeny pri rozvoze dopĺňajú telefónne číslo vodiča alebo zákaznícku linku iMile. Viac v sprievodcovi [zmeškané doručenie](guide:missed-delivery).

## Balík iMile sa neaktualizuje, je stratený alebo vrátený

**Zatiaľ žiadne sledovanie.** Kým je jediným riadkom `Order submitted, pending to receive.`, predajca objednal doručenie, no balík možno ešte neodovzdal. Opýtajte sa obchodu, kedy bol odoslaný.

**Celé dni bez zmeny.** Balíky z Číny často mlčia medzi letom, colnicou a prvým centrom vo vašej krajine. Viac v sprievodcoch [sledovanie balíka z Číny](guide:tracking-from-china) a [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Colnica a poplatky.** V Írsku, rovnako ako v celej EÚ, podlieha online objednávka poslaná z krajín mimo EÚ, napríklad z Číny, clu 3 € za druh tovaru pri hodnote do 150 € (od 1. júla 2026) a od 1. novembra 2026 manipulačnému poplatku EÚ 2 € za druh tovaru bez ohľadu na hodnotu. iMile neuvádza, ako sa pri jeho balíkoch platí clo, DPH a poplatok: obchod vie, či boli v cene. Čo a kedy platíte: [clo a dovozné poplatky](guide:customs).

**Sledovací odkaz nefunguje.** FAQ iMile radí obnoviť stránku alebo ju otvoriť v inom prehliadači, zmazať súbory cookie a potom kontaktovať zákaznícku podporu s číslom objednávky pre nový odkaz.

**Doručené, ale balík tu nie je.** Pozrite sa po fotke dokladu o doručení na stránke iMile, skontrolujte okolie dverí a u susedov, potom kontaktujte iMile a obchod. Pozri [doručené, ale nedostané](guide:delivered-not-received).

**Stratené, poškodené alebo vrátené.** iMile nezverejňuje žiaden reklamačný postup pre príjemcov v týchto krajinách. Zmluvu s iMile má obchod, takže ho požiadajte o vrátenie peňazí alebo nový balík. Pozri [stratený balík](guide:lost-parcel) a po riadku `Order delivery failed, returning to sender.` aj [vrátené odosielateľovi](guide:returned-to-sender).

## Kontaktné číslo iMile a zákaznícky servis

Podľa údajov z 22. októbra 2026 uvádza iMile tieto kanály:

- **iMile Chat**: tlačidlo četu vpravo dole na imile.com otvorí virtuálneho asistenta, ktorý odpovedá po anglicky, arabsky, španielsky, taliansky, portugalsky, maďarsky alebo nemecky.
- **Austrália**: linka +61 272 557 988, e-mail customerservice-aus@imile.me a +61 423796724 iba na správy WhatsApp.
- **Spojené kráľovstvo**: žiaden telefón ani e-mail. Britské právne oznámenie uvádza iba spoločnosť a jej registrovanú adresu.
- **USA, Kanada, Írsko**: žiaden zverejnený kontakt.
- **Formulár Customer Support**: na imile.com, pre „a query or need assistance regarding your shipment“, vyžaduje však aj názov firmy a počet denných objednávok.

Pre samotnú objednávku je rýchlejší obchod. Objednal iMile a môže uňho otvoriť prípad.

## Sledovanie balíka iMile s Peekom

[Peek](/) rozpozná čísla `IM0601…` ako iMile okamžite. Pri iných 14-miestnych číslach IM, 14-miestnych číslach začínajúcich na 49 a 13-miestnych číslach začínajúcich na 6 alebo 3, ktoré používajú aj iní dopravcovia, samotný tvar nestačí: aj tak číslo vložte, Peek sleduje viac než 4 500 dopravcov. Keď také pridáte, Peek osloví dopravcov, ktorých čísla takto vyzerajú — pri číslach začínajúcich na 49 a pri dátumových číslach začínajúcich na 6 je iMile medzi prvými — a zobrazí „iMile has this parcel.“, len čo ho iMile pozná. Ak ešte nikto neodpovedal alebo sa vybral iný dopravca, zvoľte iMile tlačidlom „Change“. Odkazy zo sledovacej stránky imile.com (`/track?waybillNo=`) sa čítajú ako iMile.

Peek číta sledovanie iMile v angličtine. Zobrazuje stav, históriu s centrom alebo mestom každého skenu na mape a cieľovú krajinu, pričom časy skenov sa čítajú podľa času tej krajiny a zobrazujú v časovom pásme vášho zariadenia. Pri balíku, ktorý pre iMile prepravuje z Číny Cainiao, Peek pridá skoršie skeny Cainiao (vyzdvihnutie, triedenie, vývoz, let, dovoz) pred históriu iMile.

Peek zobrazuje deň rezervovaný najnovším riadkom `Shipment is scheduled to` ako očakávané doručenie až do neúspešného pokusu, problému, príchodu na výdajné miesto, doručenia, vrátenia alebo skenu s dátumom po tomto dni. Vynecháva plánovaný let iMile, doklad o doručení, kto podpísal, kontakty a platobné údaje a odstraňuje zo skenov telefón vodiča aj linku iMile. Štítky ako „Out for delivery“ a „Delivery attempted“ sú vlastné popisky Peeku; riadky skenov sa zobrazujú tak, ako ich iMile napísalo. Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a od 6:00 miestneho času v deň, keď iMile naskenuje balík na rozvoz, až každé 2 minúty, pokiaľ odpovedá vlastné sledovanie iMile (len cez sledovacie služby každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) Peek kontroluje každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať v režime „Every scan“, „Important steps“ alebo „Delivery only“. Nemôže za vás kontaktovať iMile ani obchod.

## Otázky k sledovaniu iMile

### Kde je môj balík iMile?

Najnovší sken udáva jeho fázu a centrum alebo letisko v zátvorkách 【】 hovorí kde. `Our delivery associate is out for delivery.` znamená, že by mal doraziť dnes; dôvod vodiča za ním znamená, že pokus zlyhal.

### Kto doručuje balíky iMile v USA alebo v Spojenom kráľovstve?

Stránky iMile to nehovoria. V USA neuvádza žiadnu pobočku ani kontakt a britský web uvádza len adresu spoločnosti. Opýtajte sa obchodu, ktorý dopravca doručuje, a sledujte skeny doručenia u iMile.

### Čo znamená Order Submited u iMile?

Predajca vytvoril objednávku doručenia, ale iMile balík ešte nemá. Preklep je priamo od iMile. Keď ho iMile vyzdvihne, nasleduje `Your order has been picked up.`.

### Je iMile dôveryhodný dopravca?

Áno. iMile je doručovacia spoločnosť založená v Dubaji v roku 2017 s vlastnou sledovacou stránkou a pobočkami okrem iného v Austrálii, Spojenom kráľovstve, Nemecku a Taliansku. V Austrálii uvádza, že doručuje pre internetový obchod The Nile.

:::sources
- [iMile: Home page](https://www.imile.com/en) – založené v Dubaji v roku 2017, cezhraničné doručovanie a colnica, PUDO, The Nile v Austrálii
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – sledovacia stránka, „ORDER STATUS“, prázdny výsledok, náhľad dokladu o doručení
- [iMile: FAQs](https://www.imile.com/en/CustomerService/FAQ) – sledovanie, linka na preplánovanie, zmena adresy, Online Bot, doklad o doručení, nefunkčný odkaz
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – vlastný tím pre poslednú míľu, linky z Číny
- [iMile: Office Locations](https://www.imile.com/en/CustomerService/OfficeLocations) – uvedené krajiny, spoločnosti v Nemecku a Taliansku, austrálska linka, e-mail a WhatsApp, žiaden britský kontakt
- [iMile: Legal Notice (Australia)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefón, e-mail
- [iMile: Legal Notice (United Kingdom)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., iba registrovaná adresa
- [iMile: Customer Support](https://www.imile.com/en/CustomerService/CustomerSupport) – kontaktný formulár a jeho polia
- [iMile: iMile Chat](https://help.imile.com/) – virtuálny asistent a jeho jazyky
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € za druh tovaru do 150 € od 1. júla 2026, manipulačný poplatok EÚ 2 € od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh tovaru rovnako ako 3 €, bez ohľadu na hodnotu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, znenie stavov, čo zobrazuje Peek
:::
