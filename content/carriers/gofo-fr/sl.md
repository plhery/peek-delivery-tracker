---
title: Sledenje GOFO France: številke GFFR, statusi, pomoč
description: Sledite pošiljki GOFO v Franciji: kako so videti številke GFFR in CIFR, kaj pomenijo francoski statusi GOFO in na koga se obrniti pri zamudi ali izgubi.
slug: gofo-france-sledenje-posiljke
published: 2026-10-11
updated: 2026-11-20
---

GOFO France je francosko omrežje družbe GOFO, paketnega dostavljavca z omrežji v več državah, in dostavlja pošiljke znotraj Francije. Seznam dostavljavcev v Peeku ga pozna tudi kot CIRRO Parcel France. Njegove številke za sledenje se začnejo z `GFFR` ali `CIFR`: sledite jim na francoski strani za sledenje GOFO, na gofo.com ali pa številko prilepite v zgornje polje. Še nimate številke? Poglejte [kako najti številko za sledenje](guide:find-tracking-number).

## Številka za sledenje GOFO: kako je videti

To so oblike, ki jih Peek uvršča pod GOFO France, z velikimi ali malimi črkami:

| Oblika | Izmišljeni primer |
| --- | --- |
| GFFR in 13 števk | `GFFR1234567890123` |
| GFFR in 14 števk | `GFFR48291736058418` |
| CIFR in 13 števk | `CIFR1234567890123` |
| CIFR in 14 števk | `CIFR12345678901234` |

Namesto številke lahko nastopa lastna referenca trgovine: `PK` in 20 števk, včasih zapisana z vezaji, na primer `PK-1234567890123456789-0` (izmišljeni primer). Sledenje GOFO France odgovarja tudi na te reference, GOFO pa jih hrani ob svojem tovornem listu `GFFR` ali `CIFR`.

Druga omrežja GOFO sledijo istemu vzorcu z lastno kodo države za `GF` ali `CI`. Številke `GFIT` ali `CIIT` pripadajo [GOFO Italy](carrier:gofo-it), `GFNL` ali `CINL` GOFO Netherlands in `GFES` ali `CIES` GOFO Spain. `GFUS` s 14 števkami, `GF` s samo 13 ali `CR` z 12 pripadajo [GOFO Express](carrier:gofo) v Združenih državah, ločenemu omrežju, `GFCA` s 14 števkami pa [GOFO Canada](carrier:gofo-ca). Nobena od teh ni številka GOFO France. Več o ločevanju oblik: [oblike številk za sledenje](guide:tracking-number-formats).

## Statusi sledenja GOFO: kaj pomenijo francoske besede

Peek bere francosko sledenje GOFO, zato se skeniranja prikažejo v francoskem besedilu GOFO ne glede na vaš jezik. Običajni statusi po vrstnem redu, v katerem jih sreča pošiljka:

| GOFO zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Trgovina pripravlja pošiljko; GOFO je še nima. |
| `Expédition en transit vers GOFO` | Na poti k GOFO, ki je še ni prejel. |
| `Arrivé au site de prise en charge` | Na sprejemnem mestu GOFO: prvo lastno skeniranje GOFO. |
| `Votre colis a été pris en charge au centre de tri` | Skenirano v sortirnem centru GOFO. |
| `Colis en cours d'acheminement` | Na poti med objekti GOFO. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | V regionalni agenciji GOFO za vaše območje, ki jo dostavlja. |
| `Le chauffeur est en route pour la livraison` | Na poti z voznikom. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Ni dostavljeno: nikogar ni bilo doma. |
| `Livré` | Dostavljeno. |

Prvi dve vrstici pogosto zavedeta: dokler se ne pojavi `Arrivé au site de prise en charge` ali skeniranje sortirnega centra, GOFO pošiljke nima in jo Peek prikazuje kot »Label created«. Dostava se v vseh jezikih prikaže le kot `Livré`: lastna vrstica dostave pri GOFO lahko vsebuje več podatkov, tudi podrobnosti o prejemniku, ki jih Peek izpusti.

Sledenje GOFO pošiljke razvršča tudi v širše kategorije. `Alerte` je težava, ki jo je označil GOFO, in jo Peek prikaže kot »Needs attention«; samo po sebi ne pomeni, da je bil opravljen poskus dostave. `Retourné` je pošiljka na poti nazaj k pošiljatelju, prikazana kot »Returned to sender«.

## Pošiljka GOFO zamuja, je zgrešena, izgubljena ali poškodovana

**Koliko časa traja?** GOFO navaja, da je pošiljka običajno dostavljena v treh do petih delovnih dneh po prihodu v Francijo in v enem do dveh delovnih dneh potem, ko sledenje pokaže »En cours de livraison« (izraz GOFO, ne status Peeka); točnega časa dostave GOFO ne more podati. Pošiljka iz držav zunaj EU mora najprej skozi carino: dokler ni vpisana v skladišče GOFO, se sledenje morda ne premakne. Za carine, DDV in 2 € manipulativnega stroška na vrsto izdelka, ki velja od 1. novembra 2026, poglejte [pošiljke na carini](guide:customs).

**Ne premakne se.** Peek še naprej sprašuje GOFO. Če minejo štirje dnevi brez novega skeniranja, preden gre pošiljka v dostavo, to navede stran pošiljke v Peeku in ponudi povezavo na stran za pomoč GOFO France (»Get help from GOFO France«). Če je vidno le `Votre colis est en cours de préparation par l'expéditeur` ali `Expédition en transit vers GOFO`, stran od naslednjega dne namesto tega zapiše »The sender hasn’t handed it to GOFO France yet.« GOFO prosi, da stopite v stik z njim, če se v Franciji ali EU nič ne spremeni več kot pet delovnih dni. Poglejte tudi [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Zgrešena dostava.** Po `Échec de la livraison, motif : Le destinataire n'est pas chez lui` Peek prikaže »Delivery attempted«; neuspešen poskus z drugim razlogom za `motif :` se prikaže kot »Needs attention«. GOFO opravi do tri poskuse dostave; če ne uspejo, pošiljko hrani v svojem skladišču 14 dni: v tem času stopite v stik z njim, da se dogovorite za novo dostavo, sicer gre pošiljka nazaj k pošiljatelju. GOFO ne ponuja prevzemnega mesta, spremembe datuma dostave niti vračila na zahtevo: vračilo pošiljke, ki je ne želite več, uredite prek trgovine. Ko vas ni doma, lahko voznik pošiljko pusti tudi v vašem poštnem nabiralniku ali pri sosedu: vnaprej povejte GOFO, če tega ne želite. Za spremembo naslova uporabite obrazec, poslan z naslova cs@fr.gofo.com, preden pošiljko predajo vozniku; če ga niste prejeli ali je povezava potekla, hitro stopite v stik z GOFO. Poglejte [zgrešena dostava](guide:missed-delivery), kaj preveriti.

**Zamuda.** Po potrošniških pravilih EU mora trgovina dostaviti v 30 dneh, razen če ste se dogovorili za drug rok. Če tega ne stori, ji dajte dodaten, razumen rok; če poteče tudi ta, lahko naročilo prekličete in dobite vračilo denarja.

**Označeno `Livré`, vendar je ni.** Najprej preverite dokazilo o dostavi na strani za sledenje GOFO: tam piše, kje je bila pošiljka puščena, včasih tudi s fotografijo (Peek je ne prikaže). Preverite poštni nabiralnik, povprašajte sosede ali hišnika stavbe, nato to hitro prijavite GOFO; fotografije zunanjosti in vhoda vaše hiše ali stavbe lahko pospešijo preiskavo, vendar niso obvezne. Trgovina je odgovorna za dostavo vašega naročila: naloga trgovine je, da stopi v stik z dostavljavcem in dokaže, da je bila pošiljka dostavljena, in če tega ne zmore, izdelek pošlje ponovno ali vam vrne denar. Več v [dostavljeno, a neprejeto](guide:delivered-not-received).

**Poškodovano.** Trgovina je odgovorna za kakršno koli škodo od odpreme do trenutka, ko pošiljko prejmete, tudi če je nastala med prevozom. Kadar lahko, preverite pošiljko pred voznikom. Več v [poškodovane pošiljke](guide:damaged-parcel).

## Podpora strankam GOFO France

Stran za pomoč GOFO France je na njegovem francoskem spletnem mestu gofo.com in Peek nanjo povezuje z besedilom »Get help from GOFO France«, ko je pošiljka že pri GOFO in minejo štirje dnevi brez novega skeniranja pred njenim izhodom v dostavo. Dne 10. novembra 2026 je prejemnikom navajala:

- **Telefon:** +33 9 70 70 90 65, od ponedeljka do petka od 9.00 do 18.00, razen praznikov;
- **E-pošta:** cs@fr.gofo.com.

Na GOFO se obrnite glede same dostave: dokazila o dostavi, novega poskusa, naslova. Pri zamujenem, izgubljenem ali poškodovanem naročilu začnite pri trgovini, ki ga je poslala, saj trgovina odgovarja za dostavo. Pri roki imejte številko `GFFR` ali `CIFR` in številko naročila.

## Sledenje pošiljki GOFO France s Peekom

[Peek](/) sam prepozna številke `GFFR` in `CIFR`. Prilepite lahko tudi povezavo s francoske strani za sledenje GOFO (na gofo.com ali gofoexpress.fr z `id=` in številko). Deluje tudi referenca `PK`: Peek za njo vpraša GOFO France in navede dostavljavca, takoj ko GOFO pozna številko.

Dokler imate pošiljko odprto ali na dan njene dostave z vključenimi obvestili, Peek bere francosko sledenje GOFO do vsakih 10 minut in do vsaki 2 minuti od 6. ure po lokalnem času na dan, ko GOFO skenira pošiljko za izhod v dostavo, dokler odgovarja lastno sledenje GOFO (samo prek storitev za sledenje vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer vsako uro. Po dveh dneh brez novic (12 urah, dokler pošiljka še kaže »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Prikazuje status, zgodovino s krajem, ki ga GOFO navede za vsako skeniranje, čas dostave in te kraje na zemljevidu, ter vas lahko obvešča o vsakem skeniranju, samo o pomembnih korakih ali samo na dan dostave. Kjer GOFO navede le kodo skladišča ali državo, skeniranje ne pokaže kraja. GOFO poda lokalni čas vsakega skeniranja, Peek pa ga pretvori v vaš časovni pas; na peektracker.com ter v aplikacijah za iPhone in Android ga navede zadnja vrstica pod zgodovino (»Times are in your time zone: …«). Dokler GOFO ne navede prvega skeniranja, Peek prikazuje »Waiting for GOFO France« in še naprej sprašuje, namesto da bi številko takoj označil kot neznano. Če GOFO številke ne pozna niti dva dni pozneje in zanjo ni odgovoril nihče drug, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. Če GOFO pošiljko navede, a je še ni skeniral, številko pozna: Peek preverja naprej in prikazuje »Waiting for GOFO France« brez zahteve za preverjanje številke. Peek prikazuje pričakovani datum dostave GOFO, dokler pošiljka ni v dostavi, dostavljena, vrnjena ali na prevzemnem mestu; teže ne prikazuje in izpusti fotografije dostave ter obvestila GOFO. Namesto vas ne more stopiti v stik z GOFO ali trgovino.

## Vprašanja o sledenju GOFO

### Kaj pomeni »Expédition en transit vers GOFO«?

Pošiljka je na poti k GOFO, ki je še ni prejel. Kot naslednje pride lastno prvo skeniranje GOFO: `Arrivé au site de prise en charge` ali `Votre colis a été pris en charge au centre de tri`. Do takrat Peek prikazuje pošiljko kot »Label created«.

### Ali je GOFO zaupanja vreden?

Da. GOFO FRANCE je francoska družba SAS, vpisana v register Sirene pri INSEE pod številko Siren 978 559 839, dejavna od maja 2023, s sedežem v Marly-la-Ville (Val-d'Oise).

### Ali je GOFO isto kot CIRRO Parcel?

V Franciji za namene sledenja da: seznam dostavljavcev v Peeku daje GOFO France drugo ime CIRRO Parcel France. Sledenje, ki navede samo »Cirro«, lahko pomeni francosko, italijansko ali nizozemsko omrežje GOFO ali lastno čezmejno linijo Cirro, ki pošiljke predaja nacionalnim poštam pod njihovimi številkami.

### Kaj lahko storim, če je moja pošiljka GOFO izgubljena?

Obrnite se na trgovino. Po pravilih EU odgovarja za dostavo, dokler pošiljka ne pride do vas, zato mora, če dostave ne more dokazati, izdelek poslati ponovno ali vam vrniti denar. Več v [izgubljene pošiljke](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-pošta, delovni čas; pogosta vprašanja (v francoščini): roki dostave, »En cours de livraison«, brez točnega časa, carinjenje, sledenje se ne premakne, poskusi, skladišče, poštni nabiralnik ali sosed, brez prevzemnega mesta, spremembe datuma ali vračila, obrazec za naslov in potekla povezava, dokazilo o dostavi, fotografije za preiskavo
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – manipulativni strošek 2 € od 1. novembra 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, dejavna od 26. maja 2023, sedež v Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – dostava v 30 dneh, dodaten rok, škoda do prejema
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – trgovina dokaže dostavo, pregled pošiljke ob dostavi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk, reference PK, povezave, francoska besedila skeniranj in kategorije, CIRRO Parcel France, kaj Peek prikazuje in izpusti
:::
