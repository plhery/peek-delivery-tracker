---
title: Sledenje Econt: številka pošiljke, statusi in poslovalnice
description: Sledite paketu Econt v Bolgariji: kje najti številko pošiljke, kaj pomenijo angleški statusi Econta, poslovalnice, Econtomati, reklamacije in stiki.
slug: econt-sledenje-posiljki
published: 2026-12-03
updated: 2026-12-25
---

Econt Express je bolgarski kurir, ustanovljen leta 1993, ki dostavlja na vaša vrata, v svoje poslovalnice in v paketomate Econtomat. Paketu sledite prek »Track a shipment« na [econt.com](https://www.econt.com/en/services/track-shipment), prek povezave v Econtovi e-pošti ali SMS-u ali tako, da številko pošiljke prilepite v zgornje polje. Številko prejmete v Econtovem obvestilu ali v e-pošti trgovine o odpremi.

## Številka za sledenje Econt: kje jo najdete

Econt jo imenuje številka pošiljke (shipment number) ali številka tovornega lista (waybill number). Econtova e-poštna sporočila in SMS-i vsebujejo povezavo, ki odpre sledenje; SMS je možnost, ki jo plača pošiljatelj, zato je ne dobi vsak paket. Ni sporočila? Vprašajte trgovino ali si oglejte, [kje drugje najti številko za sledenje](guide:find-tracking-number).

Econt ne objavlja oblike, vendar imajo vzorčne številke tovornih listov v njegovem priročniku za integracijo XML 13 števk, in tudi Peek bere Econtove številke pošiljk kot 13 števk, kot je izmišljena `1048291057364`.

Trinajst števk ustreza tudi drugim dostavljavcem, med njimi [DPD France](carrier:dpd-fr), ukrajinski [Ukrposhti](carrier:ukrposhta) in romunskemu [FAN Courier](carrier:fan-courier), zato preverite, katerega dostavljavca omenja e-pošta trgovine ali SMS.

## Kaj pomenijo statusi sledenja Econt

econt.com se odpre v bolgarščini s preklopom v angleščino. To so Econtove angleške oznake skeniranja, kot jih bere Peek, v vrstnem redu, v katerem jih paket sreča.

| Status Econt | Kaj to pomeni za vas |
| --- | --- |
| `Awaiting delivery to Econt` | Pošiljatelj je [ustvaril nalepko](guide:tracking-statuses), vendar paketa še ni izročil. |
| `Submitted to courier` | Prva na seznamu: kurir ga je prevzel pri pošiljatelju. Pozneje: je na dostavi. |
| `Arrival at an office` | Prispel je v poslovalnico ali logistični center Econt, naveden poleg, morda vašo prevzemno poslovalnico. |
| `Received by line-haul` | Na glavni liniji je med centri; kraj prikazuje pot od mesta do mesta. |
| `Change delivery terms` | Nekdo je spremenil dostavo, na primer poslovalnico. Paket se ni premaknil. |
| `Shipment forwarding` | Posreduje se na drugo lokacijo. |
| `Failed delivery` | Kurir ni mogel dostaviti in ga je odnesel nazaj v poslovalnico. |
| `Delivered` | Dostavljeno vam ali prevzeto. |
| `Delivery return` | Vrača se pošiljatelju. |
| `Shipment destruction` | Paket se uničuje; Peek prikaže »Needs attention«. Vprašajte trgovino ali Econt. |
| `Return receipt: Delivered` | Podpisana povratnica je prispela do pošiljatelja; ne pove ničesar novega o vašem paketu. |

`Submitted to courier` je tista, ki zmede: iste besede pomenijo prevzem na začetku in končno dostavo na koncu, zato preberite, kaj je bilo pred njo. `Failed delivery` navaja razlog v oklepaju. Vrstica `Change delivery terms` navede, kaj se je spremenilo.

Na bolgarski strani povzetek navaja `В офис`, ko paket čaka v poslovalnici (pripravljen za prevzem, ko Econt navede poslovalnico, kjer je shranjen), in `Доставена`, ko je dostavljen. `Information` je opomba brez koraka.

## Dostava Econt, poslovalnice in Econtomati

**Na vrata**, znotraj mesta, Econt dostavi na naslov do 18.00 naslednjega delovnega dne; drugje po svojem urniku. E-pošta ali SMS vam sporoči, kje je paket in katera poslovalnica ali kurir ga ima. Pošiljatelj lahko naroči časovno okno dostave ali za doplačilo sobotno dostavo.

**V poslovalnici** je paket, poslan za naslednji delovni dan, tam zgodaj zjutraj, ko se poslovalnica odpre. Econt zaračuna dnevno ležarino, ko paket čaka več kot sedem dni.

**Na Econtomatu**, odprtem 24/7: izberite »Receive a shipment«, skenirajte kodo QR ali vnesite dve kodi PIN, plačajte s kartico v aplikaciji Econt, če je treba kaj poravnati, in vzemite paket iz odprtega predala. Econtomati sprejemajo pakete do 61 x 44 x 37 cm.

**Sprememba dostave.** Econt navaja, da lahko prejemnika, kraj in čas dostave spremenite kadar koli: po telefonu, prek e-poštnega obvestila ali v svojem profilu e-Econt. Možnosti vključujejo drugo poslovalnico, naslov, kraj ali dan oziroma puščanje pri sosedu.

**Preverjanje blaga.** Econtov cenik ima tri brezplačne možnosti, ki jih pošiljatelj lahko doda za vas: Review, Review and Test ter Review, Test and Select.

## Paket Econt zamuja, je izgubljen ali poškodovan

Econt navaja naslednji delovni dan za kraje s poslovalnico Econt, do tri delovne dni za kraje brez nje in enega do dva delovna dneva iz Econtomata, odvisno od tega, kdaj je bil paket poslan. Dneve brez premika? Oglejte si [sledenje, ki se ne posodablja](guide:tracking-not-updating), nato vprašajte Econt ali trgovino.

**Poškodovan, pogrešan ali izgubljen.** Vložite reklamacijo prek »I want to file a claim« na Econtovi strani za podporo strankam in obvestite trgovino.

## Kontaktna številka in podpora strankam Econt

Econtovi kanali na njegovi [strani za podporo strankam](https://www.econt.com/en/client-center):

- **Iz Bolgarije ali Grčije:** 0 7001 7300, po ceni lokalnega klica ali po ceniku vašega operaterja.
- **Iz drugih držav:** +359 88 565 43 21, po ceniku vašega operaterja.
- **Klepet** z »Ask Ena«.
- **Poslovalnice** in njihov delovni čas prek iskalnika poslovalnic na isti strani.

## Sledenje paketu Econt s Peek

[Peek](/) paketa Econt ne prepozna iz njegovih 13 števk: ponudi jih drugim dostavljavcem, kot je Ukrposhta, in Econt vpraša skupaj z njimi, ko številko dodate na spletnem mestu iz Bolgarije ali v aplikaciji na telefonu z regijo Bolgarija. Od kjer koli drugje Peek vpraša Econt kot zadnjega, ko drugi dostavljavci in sledilne storitve številke niso našli. Če številko vnesete v polje na tej strani, Peek najprej vpraša Econt, kjer koli ste. Če je ne pozna nobeden, vidite »not found yet · Peek keeps checking«: izberite »Econt« s »Change«. Ali prilepite povezavo econt.com z `/services/track-shipment/`, `/tracking/` ali `/tracking/?num=` in številko, ki takoj določi Econt.

Nato prikaže svoj status, nastavljen iz Econtovega povzetka, kadar ta določa status, zgodovino s poslovalnico vsakega skeniranja v poslovalnici na zemljevidu (poslovalnica, ki jo Econt navede v bolgarščini, je prikazana kot njeno mesto, kjer jo Peek lahko umesti) in čas dostave. Dokler paket čaka, prikaže ime poslovalnice Econt, ki ga hrani. Peek ne prikazuje pričakovanega dneva dostave ali teže za pakete Econt. Število paketov ter reference pošiljatelja in naročila so izpuščeni; ime prejemnika je prikazano tistemu, ki je paket dodal, kot »Recipient«, deljena povezava paketa pa ga skrije.

Skeniranja ohranijo zgornje angleške oznake; dostava, ki jo Econt podpiše z imenom, je prikazana kot `Delivered: <name>` tistemu, ki je paket dodal, ter z lastnimi besedami Peeka brez imena ali na deljeni povezavi; vrstice `Return receipt: …` ne spremenijo ničesar. Časi se berejo kot sofijski čas. Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, preverja do vsakih 10 minut ali vsaki 2 minuti od 6.00 po sofijskem času na dan, ko Econt skenira paket za dostavo, dokler odgovarja Econtovo lastno sledenje (samo prek sledilnih storitev vsako uro, vsake 3 ure po dnevu brez novosti in na tisti dan do vsakih 15 minut); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Obvešča vas lahko o vsakem skeniranju, pomembnih korakih ali samo na dan dostave. Po dveh dneh brez novosti (12 ur, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi.

## Vprašanja o sledenju Econt

### Ali lahko vidim sledenje Econt v angleščini?

V Peeku da: prikazuje skeniranja Econt z angleškimi oznakami v zgornji tabeli. econt.com ima tudi angleško različico s »Track a shipment«.

### Koliko časa traja dostava z Econtom?

V Bolgariji naslednji delovni dan, kjer ima kraj poslovalnico Econt, do tri delovne dni, kjer je nima, in enega do dva delovna dneva iz Econtomata, odvisno od tega, kdaj je bil poslan, navaja Econt.

### Kako sledim paketu Econt po številki tovornega lista?

Prilepite številko v zgornje polje in izberite »Econt« s »Change«: Peek ne more prepoznati Econta samo iz števk. Ali jo vnesite pod »Track a shipment« na econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – »Track a shipment« na angleški strani
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bolgarska stran in oznake
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – ustanovljen 1993, Bolgarija
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefoni in cena klica, Ask Ena, poslovalnice, »I want to file a claim«
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – naslednji delovni dan, časi dostave, časovna okna, sobota, ležarina, spremembe, obvestila, možnosti pregleda
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, mere, kako prevzeti
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – povezava za sledenje v obvestilih
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – sosed, posredovanje, izbira poslovalnice
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-mestne vzorčne številke tovornih listov
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj bere Peek
:::
