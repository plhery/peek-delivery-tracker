---
title: Sledenje BRT: številke, statusi in zgrešene dostave
description: Sledite pošiljki BRT v Italiji ali iz Italije: kje najti BRTcode ali številko pošiljke, angleški statusi BRT, zgrešene dostave, paketomati in stiki.
slug: brt-sledenje-posiljke
published: 2026-10-10
updated: 2026-11-20
---

BRT je italijanski hitri kurir, del skupine Geopost tako kot DPD. Pošiljki sledite s povezavo v SMS-u ali e-pošti BRT, prek »Where is my shipment?« na [brt.it](https://www.brt.it/en/) ali tako, da številko prilepite v zgornje polje. BRT to številko — BRTcode — pošlje, ko pošiljko prevzame, če mu je pošiljatelj dal vaše kontaktne podatke.

## Številka za sledenje BRT in kje jo najti

BRTcode najdete v SMS-ih in e-pošti BRT, na tovornem listu in na papirnatem obvestilu, puščenem po zgrešenem poskusu dostave. Ni sporočila? Poglejte [kje drugje najti številko za sledenje](guide:find-tracking-number).

Lastne strani BRT se glede dolžine ne strinjajo, zato se ravnajte po obliki:

| Oblika (izmišljena) | Kaj je |
| --- | --- |
| `012345678912` | 12 števk: številka pošiljke na tovornem listu. |
| `01234567891234` | 14 števk: BRTcode ali številka pošiljke. |
| `012345678912345` | 15 števk: ID paketa, ki ga pošiljatelj nalepi na pošiljko. |
| 19 števk | BRTcode po obrazcu za sledenje BRT. |

3-mestna varnostna koda BRT, ki se uporablja za spremembo dostave, ni številka za sledenje.

Nič ni najdeno na brt.it? Številka je morda narobe vnesena ali pa še ni v omrežju BRT. [Napredno iskanje](https://vas.brt.it/vas/sped_numspe_par.htm) BRT pokriva 12 mesecev oziroma 2 meseca za ID-je paketov.

Štirinajst števk ustreza tudi DPD v Nemčiji, Švici in Združenem kraljestvu, dvanajst pa Mondial Relay, [Colis Privé](carrier:colis-prive) in drugim, zato preverite, katerega dostavljavca omenja e-pošta trgovine ali SMS. Več v [oblike številk za sledenje](guide:tracking-number-formats).

## Kaj pomenijo statusi sledenja BRT

Sledenje BRT na vas.brt.it se odpre v italijanščini s preklopom na angleščino; to so njegova angleška besedila. Glave ostanejo v italijanščini: Data (datum), Ora (ura), Filiale (poslovalnica za vprašanja), Evento (dogodek). myBRT, kamor vodi polje na brt.it, jih lahko ubesedi drugače.

| Status BRT | Kaj to pomeni za vas |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT ima podatke pošiljatelja, pošiljke pa še ne: [status »ustvarjena nalepka«](guide:tracking-statuses). |
| `COLLECTED` | BRT jo je prevzel pri pošiljatelju. |
| `DEPARTED` | Zapustila je poslovalnico ali vozlišče BRT. |
| `ARRIVED AT DEPOT` | Je v poslovalnici, navedeni v stolpcu Filiale. |
| `FOR DELIVERY` | Na dostavi je s kurirjem. |
| `NOTICE OF ATTEMPTED DELIVERY` | Ni dostavljeno: nikogar ni bilo doma, zato je kurir pustil obvestilo. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Ni dostavljeno: prejemnik ali naslov ni bil najden. |
| `TURMOIL` | Javni protest jo za zdaj zadržuje. |
| `PATRONAL HOLIDAY` | Praznik zavetnika kraja dostave jo zadrži za ta dan, preden doseže dostavno skladišče. Dostava se ne poskusi. |
| `DELIVERED` | Dostavljeno. |
| `ARRIVED AT BRT-fermopoint` | Čaka na vas v trgovini BRT-fermopoint. |
| `COLLECTED AT BRT-fermopoint` | Prevzeto na fermopointu. |
| `ARRIVED AT BRT LOCKER` | Čaka v paketomatu BRT. |
| `COLLECTED AT BRT LOCKER` | Vzeto iz paketomata. |
| `To collect at the parcel shop` | V tujini: prevoznik, ki dostavlja, jo je pustil v eni od svojih paketnih trgovin. |
| `RETURNED TO SENDER` | Vrača se pošiljatelju. |

Samo `COLLECTED` pomeni, da je BRT prevzel pošiljko pri pošiljatelju, ne vašega prevzema. V `UNKNOWN/INCOMPLETE CONSIGNEE` ste prejemnik (consignee) vi; BRT navaja neznanega prejemnika ali nepopoln naslov med razlogi za hrambo (spodaj). `DELIVERED` po `RETURNED TO SENDER` pomeni, da je pošiljka nazaj pri pošiljatelju.

## Pošiljka BRT ni dostavljena: zgrešeni poskusi, fermopointi in paketomati

Če vas ni doma, BRT pusti obvestilo po e-pošti, SMS-u ali na papirju, nov poskus pa je običajno naslednji delovni dan. Listina storitev BRT dodaja drugi poskus in, če ta ne uspe, klic iz poslovalnice.

S povezavo v sporočilu BRT, v aplikaciji myBRT ali na mybrt.it z vašim BRTcode in poštno številko ali kodo PIN boste morda lahko izbrali drug dan ali časovni okvir, izbrali BRT-fermopoint ali poslovalnico, sprostili zadržano pošiljko ali spremenili naslov, če pošiljatelj to dovoljuje.

**V hrambi (»in giacenza«).** Razlogi vključujejo odsotnega ali neznanega prejemnika, napačen ali nepopoln naslov in zavrnjeno blago; podrobnost sledenja pokaže katerega. Sprostite jo iz sporočila BRT ali sledenja. BRT prosi pošiljatelja za navodila; brez pisnih navodil listina pravi, da gre pošiljka nazaj 10 dni po obvestilu pošiljatelju, razen če pogodba trgovine določa druge dni. Ko pošiljatelj poda navodila, podrobnost sledenja pokaže, ali se stroški skladiščenja zaračunajo pošiljatelju ali vam; BRT ne objavlja zneska.

**V poslovalnici** jo prevzamete osebno ali pošljete nekoga z njegovim osebnim dokumentom, kopijo vašega in obrazcem pooblastila BRT.

Trgovine **BRT-fermopoint** (kioski, trafike, papirnice in druge, nekatere odprte ob koncih tedna) vam pošljejo sporočilo ob prihodu pošiljke in jo hranijo 10 dni.

**Paketomati BRT** (v trgovinah, nakupovalnih središčih in na bencinskih servisih; zunanji odprti 24 ur) sprejemajo posamezne pošiljke do 20 kg: skenirajte kodo QR iz sporočila BRT ali vnesite 8-mestno kodo PIN. Pri okvarjenem zaslonu ali praznem predalu uporabite obrazec na dnu e-pošte BRT za prevzem.

## Pošiljka BRT zamuja, je izgubljena ali poškodovana

BRT svoje čase dostave imenuje okvirne. Če se sledenje neha premikati, vprašajte trgovino, ki ima pogodbo z BRT, ali poslovalnico, navedeno v sledenju, ali izberite »The delivery is delayed« na strani za [Podporo](https://services.brt.it/en/support) BRT; poglejte [sledenje, ki se ne posodablja](guide:tracking-not-updating).

Za izgubo ali poškodbo: če ste prevozne stroške plačali vi, uporabite obrazec BRT za škodo s fotografijami; če ne, obvestite pošiljatelja. Pri vratih konkretno zapišite vidno škodo na tovorni list (BRT navaja, da splošne pripombe ne štejejo nič) in skrito škodo pisno prijavite v 8 koledarskih dneh od prejema za pošiljke znotraj Italije.

Pritožijo se lahko tudi prejemniki: priložite pritožbeni obrazec BRT, PDF na strani [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/), k obrazcu na services.brt.it/it/form-agcom. BRT odgovori v 45 dneh. Brez zadovoljivega odgovora sledi poravnava prek conciliazioni@brt.it z združenjem Casa del Consumatore, v katero se morate včlaniti (50 € na leto, 25 € za spore do 50 €), nato regulator AGCOM. Pri pošiljki, [označeni kot dostavljena, a neprejeta](guide:delivered-not-received), najprej preverite pri sosedih in družini, nato uporabite ustrezno prijavo na strani za Podporo BRT; pot pritožbe sledi zatem.

## Kontaktna številka in podpora strankam BRT

Kanali BRT za prejemnike po podatkih z dne 5. novembra 2026:

- **Obrazci** prek strani za [Podporo](https://services.brt.it/en/support) BRT, ki je nadomestila Contact us: izberite svoj primer (zamuda, poškodba, dostavljeno a neprejeto ipd.), da pridete do obrazca prijave. Ne prikazuje telefonske številke.
- **Brezplačna številka** 800 278 708, od ponedeljka do petka od 8.30 do 18.30, po italijanski listini storitev BRT. BRT ne navaja, ali deluje iz tujine.
- **E-pošta** assistenzaclienti@brt.it, prav tako po listini, z vašim imenom, priimkom, poštnima številkama prevzema in dostave ter BRTcode, sicer BRT ne odgovori.
- **Klepet** na brt.it ali vaša **poslovalnica** prek [iskalnika poslovalnic](https://services.brt.it/en/customer-service/search-for-a-branch).

Številka v Bologni na dokumentih BRT je njegova pisarna, ne podpora strankam.

> Dne 16. aprila 2026 je BRT opozoril na lažne SMS-e in e-pošto z njegovim imenom, na primer o zgrešenih dostavah. Preverite pošiljatelja in ob dvomu ne klikajte povezav ter ne odpirajte prilog.

## Sledenje pošiljkam BRT s Peekom

[Peek](/) prepozna 12-, 14- in 15-mestne številke BRT ter njegove ID-je paketov, ki se začnejo z `EOB`. Za ID `EOB` in večino 15-mestnih številk je BRT edini prevoznik, ki ga vpraša, ne glede na vašo državo; za 12 števk vpraša BRT skupaj z drugimi prevozniki, ki uporabljajo to obliko. Za 14 števk vpraša BRT takoj, ob omrežjih DPD, če je vaša država Italija (v aplikacijah za iPhone in Android regija, na katero je nastavljen telefon; v brskalniku država, iz katere dodate pošiljko); drugod običajno najprej vpraša omrežja DPD in druge prevoznike, BRT pa le, če nobeden od njih številke ne pozna. Delujejo tudi povezave z vas.brt.it z `brtCode=`; 19-mestne kode BRTcode in povezave mybrt.it ne delujejo.

Peek prikazuje angleške statuse BRT, razen tega, da se prevzem v paketomatu ali fermopointu prikaže kot »Delivered«. S Peekom v italijanščini vidite italijanska besedila BRT in »Consegnata« za dostavo; pošiljka s skeniranjem, ki ga Peek pozna le v angleščini, kot je paketomatovo, ostane v angleščini. Kraj vsakega skeniranja postavi na zemljevid, prikaže težo in vas lahko obvesti ob spremembi statusa. Izpusti pošiljatelja, prejemnika, referenco trgovca, število paketov in prostornino. Podrobnosti o prevzemnem mestu ne prikazuje. BRT ne poda pričakovanega dneva, vendar lahko Peek za 14-mestno številko prikaže oceno dostave iz sledenja DPD, ki bere tudi številke BRT, ali iz Chronoposta, če je Chronopost pripeljal pošiljko v Italijo. Ocena izgine, ko njen dan mine, ali prej, če BRT pošiljko dostavi ali vrne, pusti na prevzemnem mestu, opravi neuspešen poskus dostave ali prijavi težavo. Časi skeniranj BRT nimajo časovnega pasu: Peek jih bere po italijanskem času ali po lokalnem času skladišča v tujini in lastno zgodovino BRT izpisuje v vrstnem redu BRT.

Dokler imate pošiljko odprto ali na dan njene dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti na dan, ko gre pošiljka v dostavo, od 6. ure po lokalnem času ali, kadar ocena DPD ali Chronoposta poda časovno okno, od pol ure pred njegovim začetkom, dokler odgovarja lastno sledenje BRT ali DPD (vsakih 5 minut, kadar sledenje DPD potrebuje brskalnik; samo prek storitev za sledenje vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer vsako uro. Po dveh dneh brez novic (12 urah, dokler pošiljka še kaže »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi.

## Vprašanja o sledenju BRT

### Kje je moja pošiljka BRT?

Pove vam zadnja vrstica sledenja BRT: `ARRIVED AT DEPOT` navede poslovalnico, ki jo ima, `FOR DELIVERY` pomeni, da je pri kurirju. Še nič? Morda še ni prispela do BRT.

### Ali je BRT isto kot DPD?

Ne povsem: obe sta blagovni znamki skupine Geopost. Za pošiljko, ki zapušča Italijo v omrežju DPD, podrobnost sledenja BRT povezuje na sledenje DPD.

### Kako dolgo traja dostava z BRT?

Običajno 24 do 48 ur v Italiji, pravi BRT, plus 12 do 24 ur za Kalabrijo, Sicilijo, Sardinijo in kraje več kot 800 km stran; 48 do 72 ur v večino evropskih držav.

### Kje je najbližja paketna trgovina BRT?

BRT-jevo [iskanje fermopointov](https://www.brt.it/en/brt-fermopoint/) najde vam najbližje trgovine BRT-fermopoint. Pošiljke nad 20 kg ne morejo tja.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, dostave, hrambe, časi, poškodbe
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – kje se pojavi BRTcode
- [BRT: Home](https://www.brt.it/en/) – »Where is my shipment?«
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – dolžine, iskalna okna
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – hrambe, stroški, poslovalnice, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, iskalnik fermopointov
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – trgovine, vikendi, 10 dni
- [BRT: Locker](https://www.brt.it/en/network/locker/) – koda QR, PIN, omejitve
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – pooblaščenci
- [BRT: Support](https://services.brt.it/en/support) – obrazci za prijave, zamude, dostavljeno a neprejeto
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – poskusi, hrambe, poškodbe, stiki, 45 dni
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – pritožbe, poravnava, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – prejemniki lahko vložijo
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – članarina
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – dogovorjeni dnevi hrambe
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – lažna sporočila
- [DPD: Home](https://www.dpd.com/en/) – blagovne znamke Geopost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj bere Peek, časovna okna DPD in Chronopost
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – kako pogosto preverja Peek: do vsakih 10 minut, dokler je pošiljka odprta ali na dan njene dostave z vključenimi obvestili, vsaki 2 ali 5 pri dostavi, pol ure pred časovnim oknom, vsako uro prek storitev za sledenje (do vsakih 15 minut pri dostavi), sicer vsako uro
:::
