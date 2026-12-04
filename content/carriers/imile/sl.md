---
title: Sledenje iMile: številke, statusi in kdo dostavlja
description: Sledite pošiljki iMile: kako so videti številke iMile, kaj pomenijo angleški skeni, kdo dostavlja v vaši državi in kako stopiti v stik z iMile.
slug: imile-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

iMile je podjetje za dostavo iz spletne trgovine, ustanovljeno v Dubaju leta 2017. Pošiljke prevaža čez meje, tudi iz Kitajske, opravlja carinjenje in v nekaterih državah zadnji kilometer dostavlja z lastnimi kurirji. Številko lahko spremljate na strani podjetja iMile, [imile.com/track](https://www.imile.com/en/track), ali v zgornjem polju. Številko dobite od trgovine v podatkih o odpremi naročila.

## Številka za sledenje iMile: kako je videti

iMile ne objavlja vzorčne številke. Oblike, ki jih nosijo pošiljke iMile, z izmišljenimi števkami:

| Številka | Čigava je |
| --- | --- |
| `IM06010000000000` | IM, 0601 in deset števk: iMile. |
| `IM00000000000000` | IM in 14 števk: prav tako iMile. |
| `6010125000000` | 13 števk, ki se začnejo s 6, naslednjih šest pa ima obliko datuma (mesec, dan, leto): lastna številka tovornega lista iMile. |
| `49000000000000` | 14 števk, ki se začnejo z 49: opaženo na pošiljkah iMile v Italiji. Tudi DPD, BRT in Chronopost uporabljajo 14 števk, zato oblika sama po sebi ni dovolj, a Peek vpraša iMile med prvimi. |
| `3000000000000` | 13 števk, ki se začnejo s 3: pogosto iMile, vendar s 3 začnejo 13-mestne številke tudi FAN Courier in drugi prevozniki. Oblika sama po sebi ni dovolj: Peek vpraša iMile skupaj z njimi. |
| `2000000000000` | Druge 13-mestne številke: ne ustrezajo nobeni obliki iMile. Delhivery, Yunda in Korea Post uporabljajo 13 števk. |
| `LP00000000000000` | Ni iMile, ampak [Cainiao](carrier:cainiao), logistična referenca za AliExpress. |

Na strani za sledenje iMile jo vnesite pod »TYPE YOUR ORDER NUMBER«; zgodovina se prikaže pod »ORDER STATUS«. Če iMile številke ne pozna, ostane to polje prazno brez sporočila o napaki. Če ne najdete nobene številke, preberite [kje najti številko za sledenje](guide:find-tracking-number), nato vprašajte trgovino.

## Razlaga statusov sledenja iMile

Spodnji skeni iMile so v angleškem besedilu, kot jih bere Peek. Imena v oklepajih 【】 so centri ali letališke kode iMile, zato se bodo pri vaši pošiljki prikazali drugi kraji. Vrstice, ki jih ljudje vidijo, v vrstnem redu, v katerem gre pošiljka skoznje:

| iMile zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Order submitted, pending to receive.` | Prodajalec je naročil dostavo. iMile pošiljke še nima. |
| `Your order has been picked up.` | iMile jo je prevzel pri pošiljatelju. |
| `【IST】The flight has taken off.` | Odletelo; koda označuje odhodno letališče. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Pristalo v vaši državi ali blizu nje, čaka na carinjenje. |
| `Clearance Processing` | Carina pregleduje pošiljko. |
| `【Milan center】Your order has been received.` | V prvem centru iMile v namembni državi. |
| `Your order has been shipped from 【Milan center】.` | Na poti v naslednji center ali dostavno postajo. |
| `Parcel is currently being processed.` | Na postaji, ki dostavlja na vaše območje. |
| `Our delivery associate is out for delivery.` | Danes je v dostavnem vozilu. |
| `User not at home` | Poskus dostave ni uspel: to je voznikov razlog. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Po neuspelem poskusu je pošiljka nazaj na postaji. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Po neuspelem poskusu ste se dogovorili, da boste pošiljko prevzeli sami. Še se ni premaknila. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Čaka na prevzemnem mestu, ki ga imenuje vrstica, na navedenem naslovu: prevzemite jo s svojo prevzemno kodo. »Delivered« pomeni dostavo na to mesto, ne vam; Peek prikaže »Ready for pickup«. |
| `【Contact Error】need to return.` | Voznik vas ni mogel doseči in začenja se vračilo. |
| `Your order has been delivered successfully.` | Dostavljeno. |
| `Order delivery failed, returning to sender.` | Vrača se pošiljatelju. |
| `【Milan Transit Center】Shipment returned to origin.` | Vrnjeno pošiljatelju. |

`Order Submited.` na evropski pošiljki pomeni isto kot prva vrstica; zatipk je od iMile, tako kot v `Your order has assigned delivery drvier.`, ki navede voznika, preden kombi odpelje. `Shipment is scheduled to` z datumom v oglatih oklepajih rezervira dan dostave. `Scheduled Delivery`, med eno dostavno vožnjo in koncem poskusa ali naslednjo vožnjo, ponovno načrtuje dostavo brez datuma: nič se ne premakne, zato Peek ohrani prejšnji status.

Voznikovi razlogi za neuspel poskus poleg `User not at home`: `wrong address` (ali s podrobnostjo iMile v oklepaju `Wrong Address(Insufficient address details)`: naslovu manjkajo podatki), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, vrstica, ki se začne z »failed to schedule due to« z razlogom v oglatih oklepajih, na primer »noanswer« (voznik se z vami ni mogel dogovoriti za dostavo), ter `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Kot voznikov razlog na dostavni vožnji se lahko pojavi tudi `Lost order`. Samo po sebi še ne pomeni, da je pošiljka izgubljena: spremljajte naslednje skene. Za carinske zadržke glejte [carina in uvozne dajatve](guide:customs).

## Dostava iMile v Združenem kraljestvu, ZDA, na Irskem, v Kanadi in Avstraliji

Storitev International Dropship Delivery podjetja iMile navaja »Self-owned last-mile delivery team«. Njene proge iz Kitajske vodijo v Združene arabske emirate, Savdsko Arabijo, Mehiko, Oman, Kuvajt, Katar, Bahrajn, Libanon, Avstralijo, Jordanijo, Južno Afriko in Malezijo. Od držav, ki jih obravnava ta stran, je na tem seznamu samo Avstralija.

**Avstralija.** iMile ima avstralsko spletno mesto in podjetje iMile Delivery & Logistic Pty Ltd v kraju South Granville v Novem Južnem Walesu. Navaja, da dostavlja naročila za avstralskega spletnega trgovca The Nile po večjih avstralskih mestih. Njegovi stiki so spodaj.

**Združeno kraljestvo.** iMile ima britansko spletno mesto in podjetje z registriranim naslovom v Londonu, iMile Logistics Co., Ltd. Ne objavlja britanske telefonske številke, e-pošte, pravil dostave ali partnerskega prevoznika.

**ZDA, Kanada in Irska.** Nobene od teh treh držav ni na seznamu lokacij pisarn iMile, strani iMile pa ne povedo, kdo tam dostavlja njegove pošiljke. Vprašajte trgovino, kateri prevoznik dostavlja, in še naprej preverjajte stran za sledenje iMile.

**Neuspeli poskusi in prevzem.** iMile za te države ne objavlja pravila o številu poskusov dostave, obvestilih ali tem, koliko časa hrani pošiljko. Njegovi lastni skeni povedo, kaj se je zgodilo: voznikov razlog, nato vrnitev pošiljke na postajo, nato nova vožnja, `【Contact Error】need to return.` ali, če ste se dogovorili za osebni prevzem, vrstica z imenom prevzemnega mesta, kjer čaka (glejte zgoraj). iMile med svojimi storitvami navaja PUDO (prevzemno-oddajna mesta), vendar v teh državah ne imenuje nobenega. Njegova splošna pogosta vprašanja, napisana predvsem za ZAE, pravijo:

- njegova telefonska linija za stranke sprejema »rescheduling requests«;
- za spremembo naslova se obrnite na podporo strankam »before the shipment reaches the final delivery stage« ali uporabite iMile Online Bot;
- njegovo dokazilo o dostavi sta »A photo of the delivered parcel at the drop-off location« in »A digital signature from the recipient (If applicable)«.

Stran za sledenje iMile ima pogled za dokazilo o dostavi, ki od vas zahteva potrditev, da ste pooblaščeni uporabnik. Na sami strani iMile nekateri skeni za dostavo dodajo voznikovo telefonsko številko ali telefonsko linijo podpore iMile. Več v vodniku [zamujena dostava](guide:missed-delivery).

## Pošiljka iMile se ne posodablja, je izgubljena ali vrnjena

**Sledenja še ni.** Dokler je edina vrstica `Order submitted, pending to receive.`, je prodajalec naročil dostavo, pošiljke pa morda še ni predal. Vprašajte trgovino, kdaj je bila odposlana.

**Več dni brez premika.** Pošiljke iz Kitajske pogosto utihnejo med letom, carino in prvim centrom v vaši državi. Več v vodnikih [sledenje pošiljki iz Kitajske](guide:tracking-from-china) in [zakaj se sledenje ne posodablja](guide:tracking-not-updating).

**Carina in dajatve.** Na Irskem, kot povsod po EU, za spletno naročilo, poslano izven EU, na primer iz Kitajske, veljajo 3 € carine na vrsto izdelka, kadar je vredno 150 € ali manj (od 1. julija 2026), in od 1. novembra 2026 pristojbina EU za obravnavo v višini 2 € na vrsto izdelka ne glede na vrednost. iMile ne pove, kako se pri njegovih pošiljkah plačajo carina, DDV in ta pristojbina: trgovina ve, ali so bili vključeni v ceno. Kaj plačate in kdaj: [carina in uvozne dajatve](guide:customs).

**Povezava za sledenje ne deluje.** Pogosta vprašanja iMile priporočajo, da osvežite stran ali jo odprete v drugem brskalniku, počistite piškotke in nato s številko naročila zaprosite podporo strankam za novo povezavo.

**Dostavljeno, vendar je ni.** Poiščite fotografijo dokazila o dostavi na strani iMile, preverite okoli vrat in pri sosedih, nato pa stopite v stik z iMile in trgovino. Glejte [dostavljeno, a ni prejeto](guide:delivered-not-received).

**Izgubljeno, poškodovano ali vrnjeno.** iMile za prejemnike v teh državah ne objavlja postopka za reklamacije. Pogodbo z iMile ima trgovina, zato jo prosite za vračilo kupnine ali novo pošiljko. Glejte [izgubljena pošiljka](guide:lost-parcel) in po vrstici `Order delivery failed, returning to sender.` še [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam iMile

Po podatkih z dne 22. oktobra 2026 iMile navaja te kanale:

- **iMile Chat**: gumb za klepet spodaj desno na imile.com odpre virtualnega pomočnika, ki odgovarja v angleščini, arabščini, španščini, italijanščini, portugalščini, madžarščini ali nemščini.
- **Avstralija**: telefonska linija +61 272 557 988, e-pošta customerservice-aus@imile.me in +61 423796724 samo za sporočila WhatsApp.
- **Združeno kraljestvo**: brez telefona ali e-pošte. Britansko pravno obvestilo navaja samo podjetje in njegov registrirani naslov.
- **ZDA, Kanada, Irska**: stiki niso objavljeni.
- **Obrazec Customer Support**: na imile.com za »a query or need assistance regarding your shipment«, čeprav zahteva tudi ime podjetja in število dnevnih naročil.

Za samo naročilo je trgovina hitrejša. Ona je najela iMile in lahko pri njem odpre primer.

## Sledite pošiljki iMile s Peekom

[Peek](/) številke `IM0601…` takoj prepozna kot iMile. Za druge številke IM s 14 števkami, za 14-mestne številke, ki se začnejo z 49, ter za 13-mestne številke, ki se začnejo s 6 ali 3, ki jih uporabljajo tudi drugi prevozniki, oblika sama po sebi ni dovolj: vseeno jo prilepite, Peek spremlja več kot 4.500 prevoznikov. Ko jo dodate, Peek vpraša prevoznike, katerih številke so videti tako — iMile med prvimi za številke, ki se začnejo z 49, in za številke z obliko datuma, ki se začnejo s 6 — ter prikaže »iMile has this parcel.«, ko jo iMile pozna. Če še noben ne odgovori ali se prikaže napačen prevoznik, izberite iMile z gumbom »Change«. Povezave s strani za sledenje imile.com (`/track?waybillNo=`) se berejo kot iMile.

Peek bere sledilnik iMile v angleščini. Prikaže status, zgodovino s centrom ali mestom vsakega skena na zemljevidu ter namembno državo, pri čemer so časi skenov prebrani po uri te države in prikazani v časovnem pasu vaše naprave. Za pošiljko, ki jo Cainiao za iMile prepelje iz Kitajske, Peek pred zgodovino iMile doda zgodnejše skene Cainiao (prevzem, sortiranje, izvoz, let, uvoz).

Peek kot predvideno dostavo prikaže dan, ki ga rezervira najnovejša vrstica `Shipment is scheduled to`, do neuspelega poskusa, težave, prihoda na prevzemno mesto, dostave, vračila ali skena z datumom po tem dnevu. Izpusti načrtovani let iMile, dokazilo o dostavi, kdo je podpisal, stike in podatke o plačilu ter iz skenov odstrani voznikovo telefonsko številko in telefonsko linijo iMile. Oznake, kot sta »Out for delivery« in »Delivery attempted«, so Peekove; vrstice skenov se prikažejo tako, kot jih je zapisal iMile. Dokler imate pošiljko odprto ali na dan njene dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut, od 6.00 po lokalnem času na dan, ko iMile pošiljko skenira kot v dostavi, pa do vsaki 2 minuti, dokler se odziva lastni sledilnik iMile (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer vsako uro. Po dveh dneh brez novic (12 urah, dokler pošiljka še kaže »Label created« ali »Received by carrier«) Peek preverja enkrat na uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Lahko vas obvešča ob »Every scan«, »Important steps« ali »Delivery only«. Namesto vas pa ne more stopiti v stik z iMile ali trgovino.

## Vprašanja o sledenju iMile

### Kje je moja pošiljka iMile?

Zadnji sken pokaže njeno fazo, center ali letališče v oklepajih 【】 pa pove, kje je. `Our delivery associate is out for delivery.` pomeni, da naj bi prispela danes; voznikov razlog za tem pomeni, da poskus ni uspel.

### Kdo dostavlja pošiljke iMile v ZDA ali Združenem kraljestvu?

Strani iMile tega ne povedo. V ZDA ne navaja pisarne ali stika, njegova britanska stran pa daje le naslov podjetja. Vprašajte trgovino, kateri prevoznik dostavlja, in spremljajte sledenje iMile za skene dostave.

### Kaj pri iMile pomeni Order Submited?

Prodajalec je ustvaril naročilo za dostavo, vendar iMile pošiljke še nima. Zatipk je od iMile. Ko jo iMile prevzame, sledi `Your order has been picked up.`.

### Ali je iMile zanesljivo podjetje?

Da. iMile je dostavno podjetje, ustanovljeno v Dubaju leta 2017, z lastno stranjo za sledenje in podjetji med drugim v Avstraliji, Združenem kraljestvu, Nemčiji in Italiji. V Avstraliji navaja, da dostavlja za spletnega trgovca The Nile.

:::sources
- [iMile: Domača stran](https://www.imile.com/en) – ustanovljeno v Dubaju leta 2017, čezmejna dostava in carina, PUDO, The Nile v Avstraliji
- [iMile: Sledenje pošiljki](https://www.imile.com/en/track) – stran za sledenje, »ORDER STATUS«, prazen rezultat, pogled dokazila o dostavi
- [iMile: Pogosta vprašanja](https://www.imile.com/en/CustomerService/FAQ) – sledenje, telefonska linija za spremembo termina, sprememba naslova, Online Bot, dokazilo o dostavi, nedelujoča povezava
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – lastna ekipa za dostavo zadnjega kilometra, proge iz Kitajske
- [iMile: Lokacije pisarn](https://www.imile.com/en/CustomerService/OfficeLocations) – navedene države, podjetji v Nemčiji in Italiji, avstralska telefonska linija, e-pošta in WhatsApp, brez stika za Združeno kraljestvo
- [iMile: Pravno obvestilo (Avstralija)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefon, e-pošta
- [iMile: Pravno obvestilo (Združeno kraljestvo)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., samo registrirani naslov
- [iMile: Podpora strankam](https://www.imile.com/en/CustomerService/CustomerSupport) – kontaktni obrazec in njegova polja
- [iMile: iMile Chat](https://help.imile.com/) – virtualni pomočnik in njegovi jeziki
- [Evropska komisija: Carinska reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € carine na vrsto izdelka do 150 € od 1. julija 2026, pristojbina EU za obravnavo 2 € od 1. novembra 2026
- [Evropska komisija: Smernice o 3 € carine in pristojbini Unije za obravnavo (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € na vrsto izdelka enako kot 3 €, ne glede na vrednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk, besedila statusov, kaj prikazuje Peek
:::
