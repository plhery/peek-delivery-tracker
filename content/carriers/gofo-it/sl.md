---
title: Sledenje GOFO Italy: številke GFIT, statusi in pritožbe
description: Sledite paketu GOFO Italy (CIRRO Parcel Italy): številke GFIT in CIIT, prevodi italijanskih statusov, zgrešene dostave, 30-dnevno pravilo EU in AGCOM.
slug: gofo-italy-sledenje-posiljki
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (naveden tudi kot CIRRO Parcel Italy, ki ga upravlja GOFO Italia s.r.l.) je domača dostavna mreža GOFO po vsej Italiji. Paketu `GFIT` ali `CIIT` sledite na italijanskem sledenju GOFO Express na gofo.com ali prilepite številko za sledenje v zgornje polje. Če številke še nimate, si oglejte, [kako najti številko za sledenje](guide:find-tracking-number).

## Številka za sledenje GOFO: kako je videti

To so oblike, ki jih Peek uvršča pod GOFO Italy, z velikimi ali malimi črkami:

| Oblika | Izmišljen primer |
| --- | --- |
| GFIT in 13 števk | `GFIT4829105736284` |
| GFIT in 14 števk | `GFIT48291057362848` |
| CIIT in 13 števk | `CIIT4829105736284` |
| CIIT in 14 števk | `CIIT48291057362841` |

Druga omrežja GOFO sledijo istemu vzorcu s svojo kodo države za `GF` ali `CI`. Številke `GFFR` in `CIFR` pripadajo [GOFO France](carrier:gofo-fr), `GFNL` pripada GOFO Netherlands in `GFES` GOFO Spain. `GFUS` s 14 števkami, `GF` s samo 13 ali `CR` z 12 pripadajo [GOFO Express](carrier:gofo) v Združenih državah, ločenemu omrežju, `GFCA` s 14 števkami pa [GOFO Canada](carrier:gofo-ca). Številke, ki se začne z `GFIT`, vendar ima 12 ali 15 števk, Peek ne uvršča pod GOFO Italy: preverite, ali vsebuje tipkarsko napako. Več o ločevanju oblik: [oblike številk za sledenje](guide:tracking-number-formats).

## Statusi sledenja GOFO: kaj pomenijo italijanski izrazi

Peek bere italijansko sledenje GOFO, zato se skeniranja prikažejo v italijanskih besedah GOFO ne glede na vaš jezik. Običajni statusi po vrstnem redu, kot jih paket sreča:

| Besede GOFO | Kaj to pomeni za vas |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Pošiljatelj pripravlja paket in ga bo kmalu predal GOFO. |
| `Registrato presso il centro di trasferimento` | Skenirano ob prihodu v prenosni center GOFO. |
| `Il pacco ha lasciato il centro di smistamento` | Zapustil je sortirni center GOFO. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Prispel v regionalni obrat GOFO za vaše območje. |
| `Preparazione alla consegna` | Pripravlja se v depoju pred odhodom kurirja. |
| `Il corriere è fuori per la consegna` | Na dostavi pri kurirju. |
| `Consegna fallita, tipo:Destinatario assente` | Ni dostavljeno: nikogar ni bilo doma. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Ni dostavljeno: naslov je napačen. |
| `Il pacco è stato restituito al centro di smistamento` | Nazaj v sortirnem centru GOFO po dostavi, ki ni uspela. |
| `Consegnato` | Dostavljeno. |

Dve vrstici pogosto zavedeta. Dokler prvi vrstici ne sledi novo skeniranje, GOFO paketa nima in ga Peek prikaže kot »Label created«. In `Il pacco è stato restituito al centro di smistamento` ne pomeni, da se paket vrača v trgovino: vrnil se je v sortirni center GOFO in Peek ga prikaže kot »Needs attention«. Dostava je v vsakem jeziku prikazana sama kot `Consegnato`: lastna vrstica dostave GOFO lahko vsebuje več, vključno s podatki o prejemniku, ki jih Peek izpusti.

Sledenje GOFO razvršča pakete tudi v širše kategorije. `Avviso` je težava, ki jo je označil GOFO, in jo Peek prikaže kot »Needs attention«; sama po sebi ne pomeni, da je bil opravljen poskus dostave. `Restituito` pomeni paket, ki se vrača pošiljatelju, prikazan kot »Returned to sender«.

Če je vaš paket podjetju GOFO Italy predal [YunExpress](carrier:yunexpress), lahko lastno sledenje YunExpressa posreduje skeniranja GOFO v angleščini: `Preparing for delivery` v depoju pred odhodom kurirja in `Package departed from sorting center` ob italijanskem `Il pacco ha lasciato il centro di smistamento`.

## Paket GOFO zamuja, zgrešena dostava, izgubljen ali poškodovan

**Se ne premika.** Peek še naprej sprašuje GOFO. Če minejo štirje dnevi brez novega skeniranja, preden je paket na dostavi, stran paketa v Peeku to sporoči in poveže na stran za pomoč GOFO Italy (»Get help from GOFO Italy«). Če je prikazana samo vrstica o pripravi pošiljatelja, stran od naslednjega dne namesto tega zapiše »The sender hasn’t handed it to GOFO Italy yet.«. Oglejte si tudi, [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Zgrešena dostava.** Po `Consegna fallita, tipo:Destinatario assente` ali `Consegna fallita, tipo:L'indirizzo è errato` Peek prikaže »Delivery attempted«, enako pa velja za neuspešen poskus s katerim koli drugim razlogom za `tipo:`. Kaj sledi, je odvisno od GOFO: za napotke, kaj preveriti, glejte [zgrešene dostave](guide:missed-delivery).

**Zamuja.** Po potrošniških pravilih EU mora trgovina dostaviti v 30 dneh, razen če ste se dogovorili za drug rok. Če tega ne stori, ji določite dodaten razumen rok; če poteče tudi ta, lahko naročilo prekličete in dobite vračilo denarja.

**Označeno `Consegnato`, a paketa ni.** Za dostavo vašega naročila odgovarja trgovina: trgovina mora stopiti v stik z dostavljavcem in dokazati, da je bil paket dostavljen, in če tega ne zmore, izdelek poslati znova ali vam vrniti denar. Kaj najprej preveriti okoli doma, si oglejte v [dostavljeno, a neprejeto](guide:delivered-not-received).

**Poškodovano.** Trgovina je odgovorna za vsakršno škodo od odpreme do trenutka, ko paket prejmete, zato ga preglejte pred kurirjem, kadar lahko. Če je škatla vidno poškodovana, italijanski poštni regulator AGCOM navaja, da jo lahko zavrnete ali sprejmete s pridržkom. Več v [poškodovani paketi](guide:damaged-parcel).

## Kako se pritožiti glede dostave GOFO Italy

Začnite pri trgovini, ki je paket poslala, saj odgovarja za dostavo. Za pritožbo zoper samega dostavljavca italijanski regulator komunikacij AGCOM določa eno pot za poštne izvajalce, paketi do 31,5 kg pa veljajo za poštne:

1. Izvajalcu pošljite pisno pritožbo na obrazcu z njegove spletne strani ali obrazcu, ki ga zahtevate po e-pošti. Odgovoriti mora v 45 dneh.
2. Če vas odgovor ne zadovolji ali v 45 dneh ne dobite nobenega, izvajalca zaprosite za spravo (conciliation). Zaključi se v 60 dneh.
3. Če spodleti tudi to, imate 90 dni časa, da AGCOM z njegovim obrazcem Formulario CP zaprosite za rešitev spora. AGCOM odloči v 150 dneh in njegova odločitev zavezuje obe strani.

AGCOM lahko odredi vračila ali nadomestila, določena s pravili, ne pa odškodnine; za to in na kateri koli stopnji se lahko namesto tega obrnete na sodišče. Če izvajalec ne odgovori na vašo pritožbo ali zahtevo za spravo, to prijavite na portalu Portale delle segnalazioni pri AGCOM. Kontaktni center AGCOM odgovarja od ponedeljka do petka, od 10.00 do 14.00, na 800.185060 s stacionarnega telefona ali 081.750750 z mobilnega telefona ali iz tujine.

## Podpora strankam GOFO Italy

Stran za pomoč GOFO Italy je na njegovem italijanskem spletnem mestu gofo.com in Peek nanjo povezuje kot »Get help from GOFO Italy«, ko minejo štirje dnevi brez novega skeniranja, ko GOFO paket že ima, preden je na dostavi. Podjetje v ozadju, GOFO Italia s.r.l., ima sedež na naslovu Via Juan Manuel Fangio 11, 20045 Lainate (MI). Pri roki imejte številko `GFIT` ali `CIIT` in številko naročila.

## Sledenje paketu GOFO Italy s Peek

[Peek](/) številke `GFIT` in `CIIT` prepozna sam. Prilepite lahko tudi povezavo z italijanske strani za sledenje GOFO (na gofo.com ali gofoexpress.it, z `id=` in številko).

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, Peek bere italijansko sledenje GOFO do vsakih 10 minut in do vsaki 2 minuti od 6.00 po lokalnem času na dan, ko GOFO skenira paket za dostavo, dokler odgovarja lastno sledenje GOFO (samo prek sledilnih storitev vsako uro, vsake 3 ure po dnevu brez novosti in na tisti dan do vsakih 15 minut); sicer vsako uro. Po dveh dneh brez novosti (12 ur, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Prikazuje status, zgodovino s krajem, ki ga GOFO navede za vsako skeniranje, čas dostave in te kraje na zemljevidu, ter vas lahko obvešča o vsakem skeniranju, samo o pomembnih korakih ali samo na dan dostave. Kjer GOFO navede le kodo depoja ali državo, skeniranje ne prikaže kraja. Dokler GOFO ne navede prvega skeniranja, Peek prikazuje »Waiting for GOFO Italy« in sprašuje naprej, namesto da bi številko takoj označil kot neznano. Če GOFO številke ne pozna niti dva dni pozneje in nanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. Če GOFO pošiljko navaja, vendar je še ni skeniral, številko pozna: Peek preverja naprej in prikazuje »Waiting for GOFO Italy«, brez zahteve za preverjanje številke. Peek prikazuje pričakovani datum dostave GOFO, dokler paket ni na dostavi, dostavljen, vrnjen ali na prevzemnem mestu; ne prikazuje teže in izpušča fotografije dostave ter obvestila GOFO. Namesto vas ne more stopiti v stik z GOFO ali trgovino.

## Vprašanja o sledenju GOFO

### Kako sledim paketu GOFO Italy s številko GFIT ali CIIT?

Prilepite svojo številko `GFIT` ali `CIIT` (13 ali 14 števk) v zgornje polje ali jo vnesite na gofo.com. Peek prikazuje fazo dostave, hkrati pa ohranja italijanske vrstice skeniranja GOFO — na primer `Il corriere è fuori per la consegna` pomeni na dostavi pri kurirju.

### Ali je GOFO Express Italy isto kot CIRRO Parcel Italy?

Da, za sledenje v Italiji: seznam dostavljavcev v Peeku indeksira GOFO Italy pod alternativnim imenom CIRRO Parcel Italy. Nalepka, ki omenja le »Cirro«, lahko pripada tudi francoskemu ali nizozemskemu omrežju GOFO.

### Kaj pomeni »Il pacco è stato restituito al centro di smistamento«?

Pomeni, da se je paket vrnil v sortirni center GOFO po neuspelem poskusu dostave (kot je `Destinatario assente`), ne pa da se že vrača v trgovino. Peek ga označi kot »Needs attention«, medtem ko `Restituito` pomeni vračilo pošiljatelju.

### Ali je GOFO Italy legitimno podjetje?

Italijansko podjetje GOFO je GOFO Italia s.r.l., registrirano v Lainatu (Milano). V odločbi Determina n. 12/26/DSP (2. septembra 2026) je poštni regulator AGCOM zabeležil tri domnevne kršitve, sporočene 17. junija 2026; GOFO je priznal in plačal znižani globi za očitka glede listine storitev in postopka reševanja sporov, medtem ko je očitek glede dovoljenja izpodbijal.

### Kaj lahko storim, če moj paket GOFO Italy zamuja, je poškodovan ali izgubljen?

Začnite pri trgovini: po pravilih EU mora dostaviti v 30 dneh, razen če je dogovorjeno drugače, in dokazati dostavo, če paket z oznako `Consegnato` nikoli ni prispel. Zoper samega dostavljavca (za pakete do 31,5 kg) pošljite pisno pritožbo (45-dnevni rok za odgovor), nato spravo (60 dni) in AGCOM-ov Formulario CP (90 dni) ali pokličite AGCOM na 800.185060 / 081.750750. Več v [izgubljeni paketi](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sedež v Lainatu, postopek AGCOM iz leta 2026 in globa, plačana v znižanem znesku (2. septembra 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – pritožba v 45 dneh, sprava v 60, Formulario CP v 90, paketi do 31,5 kg, poškodovani paketi, kontaktni center
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – dostava v 30 dneh, dodaten rok, škoda do prejema
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – trgovina dokaže dostavo, pregled paketa ob dostavi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk, povezave, italijanska besedila in kategorije skeniranja, angleški prenosi YunExpressa, CIRRO Parcel Italy, kaj Peek prikaže in kaj izpusti
:::
