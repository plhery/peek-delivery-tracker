---
title: HuaHan Logistics praćenje: HHW…YQ brojevi i tko dostavlja
description: Prati HuaHan Logistics (华翰物流) paket iz Kine: kako izgleda broj HHW…YQ, što znače skeniranja i kako pronaći tko ga dostavlja u tvojoj zemlji.
slug: huahan-pracenje-posiljke
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, također HuaHan Express ili 华翰速递) kineski je dostavljač koji šalje pakete zrakoplovom iz Kine i predaje ih lokalnom dostavljaču u odredišnoj zemlji, koji ih dostavlja. Ako je trgovina poslala tvoju narudžbu HuaHanom, potraži broj koji počinje s HHW i završava na YQ te ga zalijepi u polje iznad. Vlastito praćenje HuaHana nalazi se na njegovoj stranici hh-exp.cn i može navesti dostavljača koji dostavlja u tvojoj blizini, zajedno s brojem tog dostavljača za tvoj paket.

## HuaHan broj za praćenje: kako izgleda

Peek poznaje tovarne listove HuaHana kao HHW, dva slova, deset znamenki i YQ — ukupno 17 znakova. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, dva slova, deset znamenki i YQ: tovarni list HuaHana. |
| `HHWCN482910573YQ` | Samo devet znamenki: nije HuaHanov raspored. Provjeri nedostaje li znamenka. |
| `WNBAA4829105736YQ` | Također završava na YQ, ali počinje s WNB: broj [WanbExpressa](carrier:wanbexpress). |
| `JXCAA4829105736YQ` | JXC na početku: broj [Juxi Expressa](carrier:juxi-express). |

Mnogi kineski špediteri završavaju svoje tovarne listove slovima YQ, svaki sa svojim slovima na početku: HHW označava HuaHan, i nijedan drugi dostavljač u Peekovu katalogu ne koristi ga. Razmaci, crtice i mala slova nisu važni kada zalijepiš broj u Peek.

**Gdje ga pronaći.** Trgovina navodi broj u e-poruci o otpremi ili na stranici tvoje narudžbe. Ako ga ne možeš pronaći, vidi [kako pronaći broj za praćenje](guide:find-tracking-number).

**Drugi broj.** HuaHanovo praćenje može prikazati i vlastiti broj lokalnog dostavljača za paket. HuaHan ponekad dodaje nastavak iza donje crte koji broj dostavljača nema: izostavi ga kada broj tražiš na stranici tog dostavljača.

## Objašnjenje statusa praćenja HuaHana

HuaHanovo praćenje navodi svako skeniranje s vremenom, tekstom i mjestom, najnovija prva. Njegova vlastita skeniranja na engleskom su, neka s kineskim na početku. Evo ih redoslijedom kojim ih navodi Peekov kod:

| HuaHan piše | Što to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Trgovina je poslala HuaHanu podatke o paketu. HuaHan još nema paket. | „Label created“ |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHanov centar u Kini ima paket: u povijestima u Peekovu kodu u Shenzhenu. | „Received by carrier“ |
| `快件操作完成 Shipment departed from facility` | Obrađeno i na putu iz tog centra. | „In transit“ |
| `Transfer to Origin airport` | Na putu prema zračnoj luci. | „In transit“ |
| `Export customs clearance completed` | Izvozno carinjenje pri izlasku dovršeno je. Nije carina tvoje zemlje. | „In transit“ |
| `Departed from airport of Origin` | Zrakoplov je poletio. | „In transit“ |
| `Import Customs clearance started` | Ima ga carina u odredišnoj zemlji. | „At customs“ |
| `Arrived at destination airport` | Zrakoplov je sletio u odredišnu zemlju. | „In transit“ |
| `Import Customs clearance completed` | Uvozna carina ga je pustila. | „In transit“ |
| `Has been given to local carrier` | HuaHan ga je predao dostavljaču koji ga isporučuje. Slijede vlastiti redci tog dostavljača. | „In transit“ |

**Redci lokalnog dostavljača.** Nakon predaje HuaHanovo praćenje prenosi skeniranja lokalnog dostavljača. Peek ih čita po HuaHanovu kodu za korak, gdje postoji, ili po njihovu tekstu. Formulacije koje je Peekov kod susreo i pripisuje tom dostavljaču:

| Nakon predaje | Što to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Lokalni dostavljač ima paket. | „In transit“ |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | U skladištu ili sortirnom centru lokalnog dostavljača, ili još uvijek ondje. | „In transit“ |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | U čvorištu lokalnog dostavljača u Mađarskoj, zatim u kretanju između njegovih čvorišta. | „In transit“ |
| `In Transit, Picked Up` (nakon čega slijedi DPD-ovo njemačko `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | U DPD-ovu dostavnom skladištu: njegovo ulazno skeniranje ondje, a ne preuzimanje od tebe, zatim skeniranje za svaki dan koji paket ondje čeka. | „In transit“ |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Na dostavnoj ruti. | „Out for delivery“ |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Na dostavnoj ruti, riječima kurira [Sameday](carrier:sameday) u Rumunjskoj i Bugarskoj. | „Out for delivery“ |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD ga je pokušao dostaviti i nije uspio. S duljim retkom paket ide na mjesto preuzimanja. | „Delivery attempted“ |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Nakon tog pokušaja DPD je ostavio paket na mjestu preuzimanja da ga pokupiš. | „Ready for pickup“ |
| `The parcel has been successfully delivered.` | Dostavljeno. | „Delivered“ |

HuaHan svrstava skeniranja lokalnog dostavljača za dostavu u tijeku, mjesto preuzimanja i dostavu pod vlastite kodove, a Peek ih prikazuje kao „Out for delivery“, „Ready for pickup“ ili „Delivered“, osim ako riječi imenuju drugi korak: HuaHan pod svoj kod za dostavu u tijeku stavlja i polazak USPS-a iz distribucijskog centra.

**Dva retka koja zbunjuju ljude.** `We will pick up your parcel from the sender soon.` može se pojaviti blizu početka, prije nego što HuaHan uopće primi paket u Kini: to je obavijest lokalnog dostavljača da je obaviješten o paketu, a ne preuzimanje od tebe. Peek prikazuje „Label created“. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` bilješka je tog dostavljača o preusmjeravanju koje si zatražio, također zapisana dok je paket još u Kini. Ne pomiče ništa i Peek joj ne daje vlastiti status.

**Podaci, a ne skeniranja.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, ponekad bez točke, DHL-ov je zapis podataka o paketu za zadnju dionicu, prenesen prije nego što HuaHan ima paket u Kini ili nakon što je otišao odande. `货物电子信息已经收到` (primljeni elektronički podaci robe) na kineskom podaci su narudžbe i mogu doći nakon što HuaHan ima paket. Nijedno nije kretanje: Peek prikazuje „Label created“ ili zadržava status koji je paket već imao.

**Jedno skeniranje, dva retka.** HuaHanovo praćenje može prikazati jedno od skeniranja lokalnog dostavljača dvaput u isto vrijeme: riječima tog dostavljača s njegovim mjestom i bez mjesta HuaHanovim općim riječima poput `Delivered, Parcel was delivered successfully`. Peek zadržava redak s mjestom.

**Poštom.** HuaHan može poslati paket i putem China Posta. Njegovo praćenje tada prenosi skeniranja China Posta na kineskom, s uredom u 【】, a kasnije skeniranja odredišne pošte kako ih China Post kopira. Peek ih prikazuje na kineskom kako ih HuaHan prenosi:

| HuaHan prenosi | Što to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post preuzeo je paket od HuaHana: odavde ide poštom. | „In transit“ |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sortirano, stiglo ili napustilo ured China Posta u Kini, naveden u 【】. | „In transit“ |
| `送交出口海关` | Predano izvoznoj carini u Kini. Nije carina tvoje zemlje. | „At customs“ |
| `出口海关/放行` | Izvozna carina ga je pustila. | „In transit“ |
| `已交承运商运输` | Predano zrakoplovnoj tvrtki koja ga vozi u inozemstvo. | „In transit“ |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Stiglo u odredišnu zemlju, u centar obrade njezine pošte ili u tranzitni ured usput. | „In transit“ |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Zadržano za uvoznu carinu tvoje zemlje; u zagradama piše da čeka predočenje graničnim ili sigurnosnim tijelima. | „At customs“ |
| `境外进口互换局留存`, `送交境外进口海关` | Zadržano u izmjeničnom uredu odredišne pošte, zatim predano uvoznoj carini. | „At customs“ |
| `寄达地海关允许进口（无需缴税）` | Uvozna carina dopustila je uvoz bez plaćanja carine. | „In transit“ |
| `离开【…】处理中心`, `已到达【…】投递局` | Napustilo centar obrade u zemlji navedenoj u 【】, zatim stiglo u dostavni ured. | „In transit“ |

**Putem Landmark Globala.** Za neke pakete HuaHanovo praćenje prenosi retke [Landmark Globala](carrier:landmark-global) na engleskom. Prva dva dolaze prije nego što HuaHan ima paket u Kini; ostali slijede nakon predaje Landmark Globala mreži [bposta](carrier:bpost), koja dostavlja:

| HuaHan prenosi | Što to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `Shipment Data Uploaded` | Zapis Landmark Globala o podacima pošiljatelja. Nije kretanje. | „Label created“ |
| `Processed` | Obrada Landmark Globala u istoj minuti kao taj zapis. Nije primitak paketa: obavijest, i Peek zadržava prethodnu fazu. | Prethodna faza |
| `Incoming scan at facility` | Skladište ima paket nakon predaje mreži bposta. | „In transit“ |
| `Outgoing scan at facility` | Napustio je to skladište. Dostavna ruta još može biti danima daleko. | „In transit“ |
| `Out for delivery (On the way)` | Na dostavnoj ruti. | „Out for delivery“ |
| `Delivery attempt (Delivery not possible)` | Dostavna ruta koja ga nije dostavila. | „Delivery attempted“ |

HuaHan svrstava `Outgoing scan at facility` pod svoj kod za dostavu u tijeku, ali riječi označavaju odlazak iz skladišta, pa Peek prikazuje „In transit“.

## Tko dostavlja pakete HuaHana

Nakon `Has been given to local carrier` paket dostavlja dostavljač u odredišnoj zemlji, a HuaHanovo praćenje može ga imenovati i dati njegov broj.

**Što pokazuje Peekov kod.** Jedna povijest HuaHana prikazuje Sameday kao dostavljača: njezin redak za dostavu u tijeku upućuje na aplikaciju SAMEDAY. Peekov kod također očekuje brojeve [USPS-a](carrier:usps) od HuaHana: kada HuaHan daje dugi barkod naljepnice USPS-a, Peek iz njega zadržava vlastiti broj za praćenje USPS-a. [DHL](carrier:dhl) je rezerviran za zadnju dionicu nekih paketa: gore citirani redak podataka njegov je zapis podataka pošiljatelja. DPD dostavlja neke: njegova skeniranja skladišta poput `In Transit, Scanned By DPD At parcel delivery centre.` nalaze se u tablici iznad. [CTT Express](carrier:ctt-express) najavljen je za zadnju dionicu drugih: HuaHanovo praćenje prenosi njegovu obavijest `Pendiente de recepción en CTT Express` („čeka primitak u CTT Expressu“) nekoliko minuta nakon HuaHanova ulaznog skeniranja u Kini, po madridskom vremenu, a Peek prikazuje „Label created“. Drugi idu preko [Landmark Globala](carrier:landmark-global): HuaHanovo praćenje prenosi njegove retke od zapisa podataka pošiljatelja do dostavne rute, a nakon predaje Landmark Globala dostavlja mreža bposta (vidi „Putem Landmark Globala“ iznad). Osim ovih, kod ne veže nijednog dostavljača uz određenu zemlju: Peek se oslanja na onoga kojeg HuaHan navede za tvoj paket.

**Pokušaji dostave i preuzimanje.** Pokušaji, obavijesti te gdje i koliko dugo propušteni paket čeka slijede pravila lokalnog dostavljača: obrati se tom dostavljaču s njegovim brojem kako bi dogovorio novu dostavu. Vidi [propuštena dostava](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel).

**Carina u EU-u.** Roba kupljena online izvan EU-a podliježe carini od €3 po stavci za pakete vrijednosti do €150 od 1. srpnja 2026. i naknadi EU-a za obradu od €2 po stavci, bez obzira na vrijednost, od 1. studenoga 2026. Stavka je roba koja dijeli tarifnu oznaku, opis i, gdje je potrebno, podrijetlo. Peek nije mogao provjeriti naplaćuje li ih HuaHan unaprijed od prodavatelja: pitaj trgovinu je li tvoja cijena uključivala te naknade. Drugdje ono što duguješ ovisi o tvojoj zemlji. Vidi [paketi zadržani na carini](guide:customs).

## Paket HuaHana ne stiže ili praćenje stoji

**Broj nije pronađen.** Kada HuaHan nema zapis o broju, njegovo praćenje odgovara 没有找到记录 („zapis nije pronađen“), a Peek prikazuje „Waiting for HuaHan Logistics“ i nastavlja provjeravati. Ako HuaHan ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“. Provjeri broj prema poruci prodavatelja znak po znak: HHW, dva slova, deset znamenki, YQ. Ako nakon nekoliko dana nema ničega, pitaj prodavatelja je li paket zaista poslan.

**Zastao na `Shipment information received`.** Trgovina je najavila pošiljku, ali HuaHan još nije skenirao paket. Pitaj trgovinu kada je predala paket.

**Zastao na `Import Customs clearance started`.** Paket ima carina u tvojoj zemlji. Ako te traže plaćanje uvoznih davanja, vidi [paketi zadržani na carini](guide:customs); ako dugo ostane ondje, javi prodavatelju.

**Ništa nakon `Has been given to local carrier`.** Lokalni dostavljač ima paket i njegovo vlastito praćenje može biti ispred HuaHanova. Pronađi njegov naziv i broj na HuaHanovu praćenju ili na Peekovoj kartici paketa kada Peek poznaje tog dostavljača, ili pitaj prodavatelja koji dostavljač dostavlja.

**Bez ažuriranja danima.** Kada paket koji je još na putu nema novo skeniranje četiri dana, Peek ga označava danom posljednjeg skeniranja („No tracking update since Mon 12 Oct“) i napominje da paketi često miruju na dugim letovima, na carini ili preko vikenda; nakon tri tjedna bez novosti savjetuje da umjesto toga pitaš prodavatelja. Vidi [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ništa nije stiglo.** Provjeri gdje je ostavljen i pitaj susjede, zatim lokalnog dostavljača i prodavatelja. Vidi [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Paket je kod HuaHana rezervirao prodavatelj, pa od prodavatelja ili platforme zatraži povrat novca ili novi paket. Vidi [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj i korisnička služba HuaHana

Na svojoj stranici ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) HuaHan navodi telefonsku liniju u **Kini**, `400-015-6080`, bez objavljenog radnog vremena, i sjedište u Shenzhenu; ne navodi e-poštu podrške za primatelje. Prodavatelj je rezervirao paket kod HuaHana i njemu se treba obratiti oko narudžbe, a platformi ako prodavatelj ne odgovara. Za samu dostavu pitaj lokalnog dostavljača.

## Prati paket HuaHana uz Peek

[Peek](/) odmah imenuje HuaHan Logistics prema broju HHW…YQ („Detected carrier“) i pita HuaHanovo praćenje isključivo po tom cijelom broju: račun, poštanski broj ni telefonski broj nisu potrebni. Za broj narudžbe zatraži od prodavatelja tovarni list HHW…YQ. Ako imaš samo broj lokalnog dostavljača, zalijepi njega: Peek prati više od 4.500 dostavljača.

Peek prikazuje status, svako skeniranje s njegovim mjestom i odredišnu zemlju iz HuaHanova zapisa. HuaHanovo praćenje ispisuje vremena bez vremenske zone. Peek čita HuaHanova vlastita skeniranja prema satu njihova mjesta ili dionice na kojoj se paket nalazio: pekinško vrijeme u Kini. Skeniranja lokalnog dostavljača nakon `Has been given to local carrier` čitaju se prema satu tvoje zemlje kada ima jednu vremensku zonu. Svako vrijeme prikazano je u vremenskoj zoni tvog uređaja. HuaHan ne daje očekivani datum dostave ni težinu, pa Peek ne prikazuje nijedno.

Kada HuaHan imenuje lokalnog dostavljača kojeg Peek poznaje, s brojem oblika tog dostavljača, kartica paketa to navodi (primjerice „Delivery with USPS“ ili „Announced to USPS, not received yet“ dok taj dostavljač ima samo najavu paketa bez vlastitog skeniranja) i navodi broj tog dostavljača iza HuaHanova. Peek tada pita i tog dostavljača. Ako HuaHan da poštansku oznaku (dva slova, devet znamenki, dva slova) i nijednog dostavljača kojeg Peek poznaje, Peek pita poštu odredišne zemlje; za drugi broj, jednog dostavljača na kojeg ukazuje njegov oblik. Čim taj dostavljač prikaže skeniranje barem jednako svježe kao najnovije od HuaHana, Peek prati paket ondje i zadržava HuaHanovu povijest. Ako HuaHan ne da broj za lokalnog dostavljača, Peek ostaje uz HuaHanovo praćenje, koje nastavlja prenositi skeniranja tog dostavljača.

Kada HuaHanovo praćenje nije dostupno, Peek umjesto njega pita servise za praćenje i prikazuje povijest koju oni imaju, njihovim riječima.

Dok imaš paket otvoren ili na dan njegove dostave uz uključene obavijesti, Peek provjerava do svakih 10 minuta i do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket krene u dostavu (svakih 5 kada provjera otvara preglednik), sve dok HuaHanovo vlastito praćenje odgovara; inače svakih sat vremena. Putem servisa za praćenje provjerava svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan dostave pod istim uvjetom. Kada drugi dostavljač preuzme dostavu, Peek prati tempo tog dostavljača. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može te obavijestiti o „Every scan“, „Important steps“ ili „Delivery only“. „Important steps“ pokriva `Import Customs clearance started`, carinska skeniranja China Posta koja HuaHan prenosi na kineskom za paket poslan poštom (poput `送交出口海关` i `送交境外进口海关`), dostavnu rutu, mjesto preuzimanja i dostavu, a ne letove ni HuaHanova vlastita skeniranja izvozne carine: izvozno carinjenje na putu do zračne luke, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, rutinski je korak prije leta i Peek ga prikazuje kao „In transit“. Peek ne može kontaktirati HuaHan ni prodavatelja umjesto tebe.

## Pitanja o praćenju HuaHana

### Što je HuaHan Logistics (华翰物流)?

Kineski dostavljač, nazivan i HuaHan Express ili 华翰速递, koji šalje pakete u inozemstvo. U povijestima koje čuva Peekov kod njegova skeniranja počinju u centru u Shenzhenu, prate let i carinu te završavaju skeniranjima lokalnog dostavljača koji dostavlja u odredišnoj zemlji.

### Gdje mogu pratiti paket HuaHana?

U polju iznad ili na HuaHanovu vlastitom praćenju na hh-exp.cn. To praćenje prvo traži da prođeš provjeru: klikanje po redu ili jednostavan zbroj. Upotrijebi cijeli broj HHW…YQ.

### Što znači „Has been given to local carrier“ na praćenju HuaHana?

Uvozna carina propustila je paket i HuaHan ga je predao dostavljaču koji ga dostavlja u tvojoj zemlji. Skeniranja tog dostavljača slijede u HuaHanovoj povijesti.

### Tko dostavlja pakete HuaHana u mojoj zemlji?

Lokalni dostavljač kojeg HuaHanovo praćenje može imenovati s njegovim brojem za paket. Peekov kod pokazuje Sameday u jednoj povijesti i skeniranja skladišta DPD-a, čita brojeve USPS-a, sadrži podatke DHL-a i obavijest CTT Expressa za zadnju dionicu nekih paketa te čita retke Landmark Globala za druge, pri čemu nakon predaje dostavlja mreža bposta: provjeri HuaHanovo praćenje ili pitaj prodavatelja.

### Koga kontaktirati u vezi s nestalim paketom HuaHana?

Prodavatelja od kojeg si naručio: on je rezervirao paket kod HuaHana. HuaHanova vlastita telefonska linija je u Kini (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carina po stavci do €150 od 1. srpnja 2026., €2 naknada EU-a za obradu od 1. studenoga 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po stavci bez obzira na vrijednost, što je stavka
- [HuaHan Express: 联系我们 (kontakt, na kineskom)](https://www.hh-exp.com/lxwm) – sjedište u Shenzhenu i službena telefonska linija 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik broja HHW, praćenje i njegova provjera zbroja, formulacije skeniranja, kodovi i njihove faze, prenesena skeniranja lokalnog dostavljača i dvostruki redci, formulacija Samedaya, skeniranja skladišta DPD-a, pokušaji i mjesto preuzimanja, obavijest CTT Expressa, skeniranja China Posta i odredišne pošte na kineskom na poštanskoj liniji i njihove faze, preneseni redci Landmark Globala, predaja mreži bposta i njihove faze, naziv i broj lokalnog dostavljača s nastavkom iza donje crte i barkodovi USPS-a, satovi, odredišna zemlja, bez datuma dostave ili težine, predaja
:::
