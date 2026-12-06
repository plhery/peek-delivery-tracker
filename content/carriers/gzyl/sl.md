---
title: GZYL sledenje pošiljki: številke YL…YQ, statusi in kontakt
description: Sledite pošiljki GZYL (广州云链, Guangzhou Yunlian): format YL…YQ, pomen statusov, zakaj je Delivered lahko vnaprej načrtovan, Swiss Post in pomoč.
slug: gzyl-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

GZYL (广州云链, Guangzhou Yunlian, `广州云链货运代理有限公司`) je špediter iz Guangžouja, katerega tovorni listi sledijo vzorcu `YL`, deset števk in `YQ`. Prilepite svojo številko `YL…YQ` v zgornje polje, da ji sledite v angleščini in izločite vnaprej načrtovane napovedi: sledilnik GZYL (do katerega vodi povezava na `yunlianhouyun.com`) lahko časovnico pošiljke zapiše vnaprej, zato vrstica `Delivered` tam ni vedno pravi sken dostave.

## Sledilna številka GZYL: kako je videti

Tovorni listi GZYL so sestavljeni iz `YL`, desetih števk in `YQ` — skupaj 14 znakov. Z izmišljenimi števkami:

| Številka | Kaj predstavlja |
| --- | --- |
| `YL0000000000YQ` | `YL`, deset števk in `YQ`: oblika tovornih listov GZYL. Peek jo preveri v sledilniku GZYL. |
| `YL7380000000YQ` | `YL738`, sedem števk in `YQ`: po tej obliki Peek takoj prepozna GZYL. |
| `YL000000000YQ` | Samo devet števk: ni oblika GZYL. Preverite, ali manjka kakšna števka. |
| `GZXH0000000000YQ` | `GZXH`, deset števk in `YQ`: Xinghe Freight (星和货运), drug špediter. Njegovo sledenje teče na sledilniku GZYL z besedilom GZYL. |
| `JXCAA0000000000YQ` | Prav tako se konča na `YQ`, kot številke mnogih kitajskih špediterjev, vendar se začne z `JXC`: številka [Juxi Express](carrier:juxi-express). |

Presledki in male črke niso pomembni, ko številko prilepite v Peek.

**Kje jo najdete.** Prodajalec naroči pošiljanje pri GZYL in vam posreduje številko. Če je ne najdete, si oglejte [kako najti sledilno številko](guide:find-tracking-number) (v angleščini).

## Pomen statusov sledenja GZYL

GZYL svoje korake zapisuje v angleščini, vključno s tipkarskimi napakami. V vrstnem redu, kot jih pošiljka prejme:

| GZYL pravi | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Order information received` | Prodajalec je GZYL poslal podatke o naročilu. GZYL pošiljke še nima. | »Label created« |
| `Arrive at the cross border receiving point` | GZYL ima pošiljko: prvi sken v njegovih rokah. | »Received by carrier« |
| `Goods leave the operation center` | Pošiljka je zapustila operativni center GZYL. | »In transit« |
| `Arrive at the international airport` | Na letališču, čaka na let. | »In transit« |
| `Departing from the airport` | Let je vzletel. | »In transit« |
| `Item arrives at destination airport` | Pristala v vaši državi. | »In transit« |
| `local carrier Agent Import customs clearance` | Agent v vaši državi opravlja uvozno carinjenje pošiljke. | »At customs« |
| `The import customs keep it for inspection` | Carina vaše države pregleduje pošiljko. | »At customs« |
| `Customs clearance completed` | Carinjenje zaključeno, spet na poti. | »In transit« |
| `Internationaliy Package received at processing center` | Obdelovalni center v vaši državi je prevzel ocarinjeno pošiljko. To ni nov prevzem. | »In transit« |
| `Leave the email processing center` | Pošiljka je zapustila ta obdelovalni center. | »In transit« |
| `Arrival sorting, distribution center` | V distribucijskem centru v vaši državi, z mestom za besedilom. | »In transit« |
| `Leaving the sorting center` | Zapušča sortirni center, z mestom. | »In transit« |
| `Package is on the way` | Na poti v vaši državi, z mestom. Ne pomeni, da je pošiljka v dostavi. | »In transit« |
| `Delivered` | Dostava, z mestom. Lahko gre za načrt, ne za sken: glejte spodaj. | »Delivered«, z opombo, razen če ga Peek zadrži (spodaj) |

**Preko Združenih držav.** Pošiljka lahko prikaže tudi `Los Angeles Processing Center has received it` z mestom v oklepaju za njim: obdelovalni center v Združenih državah jo je prevzel na poti proti cilju. Peek prikaže »In transit«.

**Vrstica v kitajščini.** Za naročilo brez skenov platforma, na kateri deluje sledilnik GZYL, sama zapiše `货物电子信息已经收到`: »elektronski podatki o blagu so bili prejeti«. Prodajalec je ustvaril naročilo, vendar pošiljke še nihče ni skeniral. Peek to vrstico prikaže v kitajščini pod »Label created«.

**Preko China Post.** Pošiljka lahko prikaže tudi `广州处理中心已收寄` z mestom v oklepaju: sprejem pri China Post v njegovem obdelovalnem centru v Guangžouju, ki ga GZYL posreduje v kitajščini. Pri številkah Xinghe Freight je `香港处理中心已收寄` enak sprejem v obdelovalnem centru v Hongkongu. Peek obe vrstici prikaže v kitajščini pod »Received by carrier«.

**Časi.** Vsaka ura v sledilniku GZYL je po pekinškem času, vključno s koraki v vaši državi, brez navedenega časovnega pasu. Pozimi je tamkajšnjih 20:00 opoldne v Londonu in 7:00 zjutraj v New Yorku.

**Koraki, zapisani vnaprej.** GZYL lahko celotno časovnico pošiljke zapiše vnaprej — od prevzema do zadnjega koraka v vaši državi — precej pred urami, ki jih koraki prikazujejo, sledilnik pa vsakega pokaže, ko pride njegov čas. Tako zapisan korak je načrt, ne sken vaše pošiljke. To počne tudi [Meiteshun](carrier:mtscn), ki uporablja isto sledilno platformo. Načrt GZYL se nato zaključi z vrstico `Delivered`, ki jo platforma doda v večernem paketu na prikazani dan: z datumom dan po zadnjem koraku načrta, med delovnim časom v Pekingu, ne glede na vašo državo. Storitve sledenja, ki kopirajo zapis GZYL, lahko prikazujejo iste korake, zato `Delivered` v sledilniku GZYL ali v storitvi sledenja ne dokazuje, da je pošiljka prispela.

## Kdo dostavlja pošiljke GZYL

Peek ne ve, kdo dostavlja pošiljke GZYL v ZDA, Združenem kraljestvu, na Irskem, v Kanadi ali Avstraliji: koraki GZYL v vaši državi ne imenujejo nobenega podjetja. Edini dostavljavec, ki mu lahko Peek preda pošiljko GZYL, je [Swiss Post](carrier:swiss-post) v Švici in Lihtenštajnu.

Peek pri GZYL ni našel nobenih dobavnih rokov niti pravil za poskuse dostave, prevzemne točke ali čas hrambe: te določa podjetje, ki dostavlja. Na sledilni strani GZYL poglejte stolpec `渠道转单号` (prenosna številka) in stolpec `跟踪号码` (sledilna številka), če vsebuje kaj drugega kot vašo številko `YL…YQ`: katera koli od teh je lahko številka dostavljavca, ki jo lahko v Peek dodate kot samostojno pošiljko. Če ni nobene, vprašajte prodajalca, katero podjetje dostavlja vaše naročilo, in za njegovo sledilno številko.

## Pošiljka GZYL ne prispe ali sledenje stoji

**Samo `Order information received` ali `货物电子信息已经收到`.** Prodajalec je ustvaril naročilo, vendar GZYL pošiljke še ni skeniral. Če po nekaj dneh nič ne sledi, vprašajte prodajalca, ali je bila dejansko poslana.

**Zadržano na carini.** Če od vas zahtevajo uvozne dajatve, si oglejte [pošiljke na carini](guide:customs) (v angleščini). Na Irskem od 1. novembra 2026 poleg carine velja tudi €2 pristojbina EU za obravnavo na posamezno vrsto izdelka (dva enaka izdelka štejeta kot eden), ne glede na vrednost pošiljke; če trgovina obeh ni zaračunala na blagajni, ju lahko dostavno podjetje zahteva pred dostavo. Če pošiljka tam ostane več dni, obvestite prodajalca.

**Sledilnik GZYL ali storitev sledenja prikazuje več kot Peek.** Peek zadrži korake, zapisane pred časom, ki ga prikazujejo, vrstico `Delivered`, ki zaključi načrt GZYL, ter korake z datumom po zadnjem preverjanju (spodaj), zato so dodatni koraki lahko načrt GZYL, ne skeni. Korak, ki ga je GZYL zapisal vnaprej, nikoli ne šteje kot sken: ne spremeni statusa ali pričakovanega datuma in ne pošlje opozorila. Ko Peek zadrži korake, ki jih je GZYL zapisal vnaprej, se zgodovina sledenja v Peeku do dostave ali vrnitve začne z eno vrstico: »GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.« Sledi »Show them«, ki te korake izpiše v sivi barvi, najnovejše na vrhu, vsakega z dnevom, ki mu ga je dal GZYL: »Predicted for Mon 12 Oct«, dokler dan ni napočil, in »Written in advance for Mon 12 Oct«, ko je minil. Če je kateri od njih dostava, katere čas je že napočil, in noben sken ne pravi, da je bila pošiljka dostavljena ali vrnjena, Peek pod statusom doda: »GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.« Ravnajte se po oceni dostave, ki jo je dala trgovina, in vprašajte prodajalca, ko ta mine. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) (v angleščini) in [sledenje pošiljki iz Kitajske](guide:tracking-from-china) (v angleščini).

**`Delivered`, vendar ni prišlo nič.** Korak je lahko del načrta GZYL, ne sken. Razen če pošiljko dostavlja Swiss Post, Peek pod »Delivered« napiše: »GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.« Sporočite prodajalcu, da pošiljka ni prispela, in vprašajte, katero podjetje jo dostavlja ter kakšna je njegova številka. Več v [dostavljeno, vendar neprejeto](guide:delivered-not-received) (v angleščini).

**Nič ni najdeno.** Za številko, ki je ne pozna, sledilnik GZYL prikaže en rezultat z vašo številko pod `参考号` (referenca) in vsa druga polja prazna. Peek ta odgovor obravnava kot nenajden: prikaže »Waiting for GZYL«, dva dni pozneje pa »Check the tracking number«. Primerjajte številko s sporočilom prodajalca.

**Izgubljeno ali vrnjeno.** Prodajalec je pošiljko naročil pri GZYL, zato za vračilo kupnine ali novo pošiljko prosite prodajalca ali tržnico. Glejte [izgubljene pošiljke](guide:lost-parcel) (v angleščini) in [vrnjeno pošiljatelju](guide:returned-to-sender) (v angleščini).

## Kontaktna številka in podpora strankam GZYL

Kot prebrano 10. novembra 2026, kitajska kontaktna stran (`联系我们`) na spletni strani GZYL navaja 24-urno telefonsko linijo (`全国24小时服务热线`), račun WeChat in poprodajni račun QQ (`售后QQ`), ničesar pa za prejemnike: ti kanali so namenjeni strankam GZYL, torej prodajalcem. Prodajalec je naročil pošiljko in je pravi naslov za vprašanja o vašem naročilu, tržnica pa, če se prodajalec ne odzove.

## Sledite pošiljki GZYL s Peek

[Peek](/) takoj imenuje GZYL za številko, ki se začne z `YL738`, s še sedmimi števkami in `YQ` (»Detected carrier«). Druge številke oblike `YL`, deset števk in `YQ` so le šibko ujemanje. Svojo vseeno prilepite: Peek sledi več kot 5.500 prevoznikom. Med dodajanjem Peek vpraša sledilnik GZYL (»Checking tracking services…«) in prikaže »GZYL has this parcel.«, ko sledilnik vrne rezultat za številko — tudi praznega, ki ga prikaže za neznano številko. Sicer pritisnite »Change« in izberite GZYL pod »Fits this number« (tudi vnos `广州云链` ga najde), ali uporabite »Change carrier« na že dodani pošiljki. Deluje tudi referenčna številka prodajalca, vendar šele ko GZYL izberete sami: pritisnite »Change« (ali »Change carrier«) in poiščite GZYL. Peek nato prikaže lastno številko naročila z oznako »GZYL tracks this as«. Peek pa odstrani pomišljaje, zato reference s pomišljaji ne najde: prosite prodajalca za številko `YL…YQ`.

Peek bere lastni sledilnik GZYL in prikazuje status, vsak korak z njegovim krajem ter ciljno državo, kadar jo zapis GZYL poda. Časi se berejo po pekinškem času in prikazujejo v časovnem pasu vaše naprave; na `peektracker.com` ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom. Peek izpusti imena, naslov, poštne številke, težo, pristojbine, podpis in dokazilo o dostavi, ki jih lahko vsebuje zapis GZYL, in ne prikazuje pričakovanega datuma dostave: GZYL ga ne poda.

Peek zadrži vsak korak, zapisan več kot dvanajst ur pred prikazanim časom, vsak korak, zapisan v isti sekundi kot korak, zapisan več kot pol ure pred svojim časom (razen registracije naročila), ter vsak korak z datumom po trenutku preverjanja po pekinškem času. Pri naročilu z vnaprej zapisanimi koraki zadrži tudi `Delivered`, tudi če je zapisan na svoj dan. Kadar podatkovni vmesnik sledilnika za številko nima korakov, Peek namesto tega bere sledilno stran GZYL; ta stran ne kaže, kdaj je bil korak zapisan, zato tam Peek zadrži vsak `Delivered`. Ravna se po korakih, ki jih obdrži, ne po povzetem statusu zapisa. Naročilo, pri katerem so zadržani vsi koraki, v Peeku še nima zgodovine sledenja. Peek takrat prikaže »Waiting for GZYL« brez zahteve za preverjanje številke: vnaprej zapisane korake šteje kot znak, da GZYL ima naročilo, enako kot pri pošiljki, ki jo GZYL navede še brez skena, in še naprej sprašuje sledilnik GZYL. Peek da na stran tudi kopije korakov iz storitev sledenja, ki jih zadrži kot načrt GZYL, vključno z `Delivered`, tudi kadar obdrži druge korake naročila. Če pa sledilnik GZYL ni dosegljiv, Peek namesto tega vpraša storitve sledenja in njihove kopije lahko vključujejo korake, ki jih je GZYL zapisal vnaprej.

Razen predaje pošti Swiss Post ostane Peek pri GZYL: če vam prodajalec posreduje številko dostavnega podjetja, jo dodajte kot ločeno pošiljko. Ko imate pošiljko odprto ali na dan njene dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti na dan, ko pošiljka kaže »Out for delivery« (od 6. ure zjutraj po lokalnem času oziroma, kadar prevoznik poda časovno okno, pol ure pred njegovim začetkom), dokler odgovarja lastni sledilnik GZYL ali Swiss Post — čeprav noben korak GZYL, ki ga Peek pozna, ne daje tega statusa. Sicer preverja vsako uro. Preko storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave pod istim pogojem. Ko prevzame Swiss Post, Peek sledi njegovemu tempu. Po dveh dneh brez novosti (12 urah, dokler pošiljka še kaže »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvesti vas lahko ob vsakem skenu, samo pri pomembnih korakih ali samo ob dostavi: »Important steps« pokriva oba carinska koraka GZYL in `Delivered`, ne pa letov ali sortiranja. Peek ne more stopiti v stik z GZYL ali prodajalcem namesto vas.

## Vprašanja o sledenju GZYL

### Kaj je GZYL (广州云链)?

GZYL je `广州云链货运代理有限公司` (Guangzhou Yunlian), špediter v Guangžouju na Kitajskem, s kitajsko spletno stranjo na `yunlianhouyun.com`. Njegovi tovorni listi uporabljajo 14-znakovno obliko `YL`, deset števk in `YQ`.

### Ali pripada vsaka sledilna številka YL…YQ družbi GZYL?

Ne samodejno. `YL`, deset števk in `YQ` je oblika GZYL — za številke `YL738…YQ` Peek takoj prepozna GZYL, za druge kode `YL…YQ` pa preveri sledilnik GZYL. Devet ali enajst števk ne ustreza GZYL, `GZXH…YQ` pa pripada Xinghe Freight.

### Zakaj GZYL prikazuje »Delivered«, čeprav ni prispelo nič?

GZYL pogosto večji del časovnice pošiljke zapiše vnaprej in doda `Delivered` po fiksnem urniku, ne iz lokalnega skena dostave. Peek zadrži napovedane korake in opozori, da GZYL prikazuje ocene, ne pravih skenov — sporočite prodajalcu, da ni prispelo nič, in vprašajte, katero podjetje pošiljko dostavlja.

### Kdo dostavlja pošiljke GZYL v moji državi?

Skeni GZYL nikoli ne imenujejo lokalnega dostavnega podjetja (le v Švici in Lihtenštajnu lahko Peek pošiljko preda pošti Swiss Post). Preverite `渠道转单号` (prenosno številko) na strani GZYL ali vprašajte prodajalca za lokalnega prevoznika in njegovo sledilno številko.

### Kako naj stopim v stik z GZYL glede izgubljene ali zamujene pošiljke?

Najprej se obrnite na prodajalca ali tržnico. Čeprav `yunlianhouyun.com` navaja kitajsko 24-urno telefonsko linijo, WeChat in poprodajni QQ za poslovne stranke (prodajalce), GZYL ne objavlja nobenega kanala za podporo prejemnikom.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – ime podjetja, kitajska stran, iskanje paketov (小包查询) na sledilniku GZYL
- [广州云链货运代理有限公司 (GZYL): 联系我们 (kontakt)](http://yunlianhouyun.com/contact.html) – telefonska linija, WeChat in poprodajni QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 na posamezno vrsto izdelka na Irskem od 1. novembra 2026, ne glede na vrednost, poleg €3 carine, na blagajni ali pred dostavo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ime podjetja in druga imena, sledilnik na golem naslovu, oblike številk YL…YQ, YL738 takoj prepoznan in druge kot šibko ujemanje, Xinghe Freight na sledilniku GZYL, iskanje po številki ali referenci s pomišljaji, besedila korakov in njihove stopnje, kitajska vrstica platforme, mesta za besedili, pekinški čas, vnaprej zapisana časovnica, odgovor za neznano številko, stolpca prenosne in sledilne številke na sledilni strani, Swiss Post kot edina predaja, kaj Peek prikaže, zadrži in izpusti
:::
