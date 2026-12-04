---
title: Meiteshun sledenje: številke AMTS, skeni in stik
description: Sledite paketu Meiteshun Logistics (MTSCN / 美特顺) iz Shenzhena: številke AMTS…FS, vnaprej zapisani koraki, lokalna dostava in na koga se obrniti.
slug: meiteshun-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) je čezmejni špediter iz Shenzhena na Kitajskem, katerega tovorni listi imajo obliko `AMTS`, devet števk in `FS`. Prilepite svojo številko `AMTS…FS` v zgornje polje, da sledite naročilu in izločite vnaprej zapisane korake: sledilnik Meiteshun zapiše celotno časovnico paketa — vključno z `Delivered` — že ob ustvaritvi naročila, zato vrstica `Delivered` na njegovi strani sama po sebi ne dokazuje, da je vaš paket prispel.

## Številka za sledenje Meiteshun: kako je videti

Tovorni listi Meiteshun so sestavljeni iz AMTS, devetih števk in FS. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `AMTS000000017FS` | AMTS, devet števk in FS: tovorni list Meiteshun. |
| `AMTS00000001FS` | Samo osem števk: ni oblika Meiteshun. Preverite, ali manjka števka. |
| `RR482910576CN` | Dve črki, devet števk in CN: številka [China Post](carrier:china-post), ne Meiteshun. |

Male črke in presledki niso pomembni, ko jo prilepite v Peek.

**Kje jo najdete.** Prodajalec rezervira paket pri Meiteshun in vam posreduje številko. Če je ne najdete, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

**Referenca trgovine.** Sledilnik Meiteshun najde naročilo tudi po lastni referenci prodajalca, vpisani natanko tako, kot je bila podana z vezaji vred, nato pa prikaže številko AMTS.

**Povezava s številkami namesto imena.** Sledilnik Meiteshun deluje na golem številčnem naslovu strežnika prek običajnega HTTP, ne na spletni domeni. Povezava do njega ima ta številčni naslov tam, kjer bi bilo ime spletnega mesta, in vsebuje `trackIndex.htm`, `documentCode=` ter vašo številko ali referenco: v Peek jo lahko prilepite takšno, kot je.

## Razlaga statusov sledenja Meiteshun

Vsako naročilo Meiteshun sledi istemu scenariju in večina njegovih korakov je zapisana vnaprej (spodaj). Besedila v vrstnem redu, kot teče scenarij, skupaj s tem, kar Peek prikazuje, dokler je vsako izmed njih najnovejše:

| Meiteshun pravi | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Prvi korak: prevzem Meiteshun v Shenzhenu. | »Received by carrier« |
| `item inbound in sorting center` | V sortirnem centru s krajem `ShenZhen`. | »In transit« |
| `item outbound in sorting center` | Odhod iz tega sortirnega centra. | »In transit« |
| `Arriving at the terminal` | Na letališkem terminalu s krajem `Hong Kong`. | »In transit« |
| `Leaving the terminal, the airline will take off` | Let vzleti iz Hongkonga. | »In transit« |
| `Arriving at the destination country` | Pristalo v vaši državi, prikazani z dvočrkovno kodo (`US` za Združene države). | »In transit« |
| `Customs clearanceisin progress` | Uvozno carinjenje v vaši državi. Manjkajoči presledki so Meiteshunovi. | »At customs« |
| `Customs clearance completed` | Čez carino in spet na poti. | »In transit« |
| `Arriving at the mail processing center` | V obdelovalnem centru v vaši državi. | »In transit« |
| `Arrive at the sorting and distribution center` | V sortirnem centru blizu vas, z vašim mestom ali regijo. | »In transit« |
| `package is on the way` | Korak pred dostavo. Ne pomeni, da je paket v dostavi. | »In transit« |
| `Delivered` | Zadnji korak scenarija (spodaj). | »Delivered«, razen če Peek korak zadrži (spodaj) |

Za naročilo še brez korakov platforma zapiše samo `货物电子信息已经收到`: »elektronski podatki o blagu so bili prejeti«. Prodajalec je ustvaril naročilo, vendar paketa ni še nihče skeniral; Peek vrstico prikaže v kitajščini pod »Label created«.

Kraj koraka stoji pred vejico na začetku, koraki v vaši državi pa za besedilom dodajo vaše mesto ali regijo in poštno številko. Vsak čas je po pekinški uri, tudi za korake v vaši državi: korak ob 21:00 na sledilniku Meiteshun je popoldne v Londonu in zjutraj v New Yorku.

**Koraki, zapisani vnaprej.** Meiteshun vodi svoje sledenje na lastnem sledilniku platforme Hualei (华磊), špediterske platforme, ki jo uporabljajo tudi drugi kitajski špediterji, kot je [Pengyou](carrier:pengyou). Pri Meiteshun se vsi koraki naročila zapišejo že ob ustvaritvi naročila, vsak z načrtovanim časom, od prevzema do `Delivered`. Gre za napoved, ne za skene vašega paketa: kažejo, kje naj bi paket bil na določen datum. Sledilne storitve, ki kopirajo zapis Meiteshun, prikazujejo enake korake.

## Kdo dostavlja pakete Meiteshun

Koraki Meiteshun v vaši državi ne imenujejo podjetja, ki tam dostavlja. Ime storitve v zapisih je MTS全球小包, MTS globalni mali paket. Na strani za sledenje Meiteshun lahko številka pod 渠道转单号 (prenosna številka) ali pod 跟踪号码 (številka za sledenje), kadar to ni vaša številka AMTS, pripada dostavnemu podjetju: dodajte jo v Peek kot ločen paket.

Peek ni našel rokov dostave od Meiteshun niti pravil glede poskusov dostave, prevzemnih mest ali časa hrambe. Vprašajte prodajalca, katero podjetje dostavlja vaše naročilo, in prosite za njegovo številko: veljata sledenje in pravila tega podjetja. Če od vas zahtevajo uvozne dajatve, ki v EU zdaj vključujejo manipulativno pristojbino €2 na vrsto izdelka ne glede na vrednost paketa (velja od 1. novembra 2026), glejte [paketi na carini](guide:customs).

## Paket Meiteshun ne prispe ali sledenje stoji

**»Delivered«, vendar ni prišlo nič.** Ta korak je lahko napoved iz scenarija, ne sken. Sporočite prodajalcu, da paket ni prispel, in prosite za številko dostavnega podjetja. Več v [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Vsak korak pravočasen, a paketa ni.** Koraki so bili zapisani ob ustvaritvi naročila, zato kažejo načrt, ne pa, kje je paket. Ravnajte se po oceni dostave trgovine in vprašajte prodajalca, ko ta mine.

**V Peeku obstalo v Shenzhenu.** Če Peek prikazuje le prve korake v Shenzhenu, povezava za sledenje od prodajalca pa jih kaže več, so bili manjkajoči koraki zapisani vnaprej ali pa nosijo datum po preverjanju Peeka (spodaj). Vnaprej zapisan korak se nikoli ne šteje za sken: ne spremeni statusa ali pričakovanega datuma in ne pošlje obvestila. Dokler paket ni dostavljen ali vrnjen, Peek odpre zgodovino sledenja z »Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.« in zadržane korake prikaže sivo pod »Show them«, vsakega s »Predicted for« in njegovim dnevom, dokler ta ni napočil, ali z »Written in advance for«, ko je minil. Če je kateri od teh korakov dostava, katere čas je že napočil, in noben sken ne pravi, da je bil paket dostavljen ali vrnjen, Peek pod statusom doda: »Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.« Na strani za sledenje Meiteshun poiščite podjetje, ki dostavlja v vaši državi, in njegovo številko; če tega ni, vprašajte prodajalca. Več v [zakaj se sledenje ne posodablja več](guide:tracking-not-updating) in [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Nič najdenega.** Za številko, ki je ne pozna, sledilnik Meiteshun prikaže številko kot referenco z vsemi drugimi polji praznimi. Peek ta odgovor razume kot nenajdeno: prikaže »Waiting for Meiteshun Logistics« in dva dni pozneje »Check the tracking number«. Preverite številko pri prodajalcu.

**Izgubljen, poškodovan ali vrnjen paket.** Prodajalec je rezerviral paket pri Meiteshun, zato prosite prodajalca ali tržnico za vračilo kupnine ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam Meiteshun

Za vse glede vašega naročila najprej vprašajte prodajalca: paket pri Meiteshun je rezerviral on. Če prodajalec ne odgovori, se obrnite na tržnico. Če ne pomaga nihče od njiju, stran 17TRACK o Meiteshun navaja e-poštni naslov szmeiteshun@163.com, spletno stran mtswl.com.cn in pisarno v okrožju Longgang v Shenzhenu, brez telefonske številke (kot prebrano 10. novembra 2026): pišite s svojo številko AMTS in imenom prodajalca.

## Sledenje paketu Meiteshun s Peekom

[Peek](/) prepozna številko Meiteshun po njeni obliki: AMTS, devet števk in FS, ki je ne uporablja noben drug prevoznik v njegovem katalogu. Prilepite lahko tudi povezavo do sledilnika Meiteshun z `documentCode=` in številko ali referenco prodajalca. Za 22-znakovno referenco, ki se začne z `N20` (datum, ura in sedem števk), Peek vpraša neposredno Meiteshun in ga izbere, ko jo Meiteshun pozna. Nobene druge reference prodajalca Peek ne prepozna po obliki: vseeno jo prilepite, saj Peek spremlja več kot 4.500 prevoznikov, nato pritisnite »Change« in izberite Meiteshun Logistics (najde ga tudi vnos 美特顺 ali MTSCN), ali uporabite »Change carrier« pri paketu, ki ste ga že dodali. Peek nato prikaže tudi številko AMTS naročila. Vendar Peek odstrani vezaje, vpisane ali v povezavi, zato referenco z vezaji poiščite na lastnem sledilniku Meiteshun.

Peek bere lastni sledilnik Meiteshun in prikazuje status, vsak sken z njegovim krajem ter ciljno državo. Skeni se prikažejo tako, kot jih napiše Meiteshun: `Customs clearanceisin progress` šteje kot carina, `package is on the way` pa kot v tranzitu, ne v dostavi. Peek ohrani vaše mesto iz korakov v vaši državi in izpusti poštno številko. Časi skenov se berejo po pekinškem času in prikazujejo v časovnem pasu vaše naprave. Peek izpusti imena, naslov, težo, stroške, podpis in dokazilo o dostavi, ki jih zapis Meiteshun lahko vsebuje, ter ne prikazuje pričakovanega datuma dostave, ker ga Meiteshun ne poda.

Peek zadrži vsak korak, zapisan več kot dvanajst ur pred časom, ki ga nosi, ter vsak korak z datumom po trenutku preverjanja po pekinškem času. Ravna se po korakih, ki jih obdrži, ne po zbirnem statusu zapisa. Ko je bil celoten scenarij naročila zapisan ob ustvaritvi, Peek obdrži le korake, datirane pred tem trenutkom ali do šest ur pozneje, tako da je takrat zapisani `Delivered` zadržan. Ko mora Peek brati stran `trackIndex.htm`, ker poizvedba sledilnika za številko ne vrne nobenega koraka, tam zadrži vsak `Delivered`: ta stran ne kaže, kdaj je bil korak zapisan. Naročilo, pri katerem so zadržani vsi koraki, v Peeku še nima zgodovine sledenja in prikazuje »Waiting for Meiteshun Logistics« brez prošnje za preverjanje številke: Peek vnaprej zapisane korake šteje kot znak, da ima Meiteshun naročilo, podobno kot pošiljko brez skena, in še naprej preverja sledilnik Meiteshun. Ne glede na to, ali Peek zadrži nekatere ali vse korake, da na stran tudi kopije teh korakov iz sledilnih storitev.

Peek spremlja paket na sledilniku Meiteshun. Zapisi Meiteshun nikoli ne imenujejo prevoznika, ki dostavlja v tujini, zato Peek ne izvede predaje: številko dostavnega prevoznika od prodajalca dodajte kot ločen paket.

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti na dan, ko gre paket v dostavo (od 6. ure po lokalnem času ali, če prevoznik navede časovno okno, pol ure pred njegovim začetkom), dokler odgovarja lastni sledilnik Meiteshun — čeprav noben znani korak Meiteshun ne daje tega statusa. Sicer preverja vsako uro. Prek sledilnih storitev preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave pod enakim pogojem. Po dveh dneh brez novosti (ali po 12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) preverja vsako uro, kar naročilo s celotnim scenarijem, zapisanim ob ustvaritvi, hitro doseže, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za vsak sken, samo pomembne korake ali »Delivery only«, ne more pa namesto vas stopiti v stik z Meiteshun ali prodajalcem.

## Vprašanja o sledenju Meiteshun

### Kaj je Meiteshun Logistics (MTSCN / 美特顺)?

To je 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), špeditersko podjetje iz Shenzhena na Kitajskem. Njegove številke tovornih listov so `AMTS`, devet števk in `FS`, zapisi pa prikazujejo ime storitve MTS全球小包.

### Ali je številka za sledenje AMTS…FS od China Post?

Ne. `AMTS`, devet števk in `FS` je oblika Meiteshun (osem števk pomeni manjkajočo števko). Mednarodne številke China Post so sestavljene iz dveh črk, devetih števk in `CN`.

### Zakaj Meiteshun piše »Delivered«, če moj paket ni prispel?

Meiteshunov sledilnik Hualei zapiše celotno načrtovano časovnico — vključno z dostavo — ob ustvaritvi naročila. Peek te napovedane korake zadrži, da ne sprožajo lažnih obvestil; sporočite prodajalcu, da paket ni prispel, in prosite za številko lokalnega prevoznika.

### Kdo v moji državi dostavlja pakete Meiteshun (MTSCN)?

Koraki Meiteshun nikoli ne imenujejo lokalnega dostavnega podjetja. Preverite stran za sledenje Meiteshun pod 渠道转单号 (prenosna številka) ali 跟踪号码 za drugo številko za sledenje, ali pa vprašajte prodajalca, katero podjetje dostavlja lokalno, in dodajte to številko v Peek.

### Kako stopim v stik z Meiteshun Logistics glede pogrešanega paketa?

Začnite pri prodajalcu (ali tržnici), ker je pošiljko rezerviral prodajalec. Če nihče ne odgovori, 17TRACK navaja szmeiteshun@163.com in spletno stran mtswl.com.cn (pisarna Shenzhen Longgang, brez telefonske številke); priložite svojo številko `AMTS` in ime prodajalca.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-poštni naslov, spletna stran in pisarna v Shenzhenu za Meiteshun, brez telefona
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – manipulativna pristojbina Unije €2 od 1. novembra 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 na vrsto izdelka, prodanega na daljavo, ne glede na vrednost, šteto na vrstico deklaracije (ena na vrsto izdelka) enako kot carina €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ime podjetja, platforma Hualei, oblika številke AMTS, sledilnik in njegove povezave, iskanje po referenci, scenarij in njegova besedila, kraji in pekinška ura, vnaprej zapisani koraki, odgovor za neznano številko, kitajska vrstica platforme, ime storitve, nobenega dostavnega podjetja v korakih, stolpca prenosne in sledilne številke na strani za sledenje, kaj Peek prikazuje, zadržuje in izpušča
:::
