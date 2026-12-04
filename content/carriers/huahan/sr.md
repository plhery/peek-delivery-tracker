---
title: HuaHan Logistics praćenje: HHW…YQ brojevi i ko isporučuje
description: Prati HuaHan Logistics (华翰物流) paket iz Kine: kako izgleda broj HHW…YQ, šta znače skeniranja i kako pronaći ko ga isporučuje u tvojoj zemlji.
slug: huahan-pracenje-posiljke
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, takođe HuaHan Express ili 华翰速递) je kineski dostavljač koji šalje pakete avionom iz Kine i predaje ih lokalnom dostavljaču u zemlji odredišta, koji ih isporučuje. Ako je prodavnica poslala tvoju porudžbinu preko HuaHana, potraži broj koji počinje sa HHW i završava se na YQ, pa ga nalepi u polje iznad. Sopstveni traker HuaHana nalazi se na sajtu hh-exp.cn i može da navede dostavljača koji isporučuje u tvojoj blizini, zajedno sa brojem tog dostavljača za tvoj paket.

## HuaHan broj za praćenje: kako izgleda

Peek poznaje tovarne listove HuaHana kao HHW, dva slova, deset cifara i YQ — ukupno 17 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, dva slova, deset cifara i YQ: tovarni list HuaHana. |
| `HHWCN482910573YQ` | Samo devet cifara: nije HuaHan raspored. Proveri da li nedostaje cifra. |
| `WNBAA4829105736YQ` | Takođe se završava na YQ, ali počinje sa WNB: broj [WanbExpressa](carrier:wanbexpress). |
| `JXCAA4829105736YQ` | JXC na početku: broj [Juxi Expressa](carrier:juxi-express). |

Mnogi kineski špediteri završavaju svoje tovarne listove slovima YQ, svaki sa sopstvenim slovima na početku: HHW označava HuaHan, i nijedan drugi dostavljač u Peek katalogu ga ne koristi. Razmaci, crtice i mala slova nisu važni kada nalepiš broj u Peek.

**Gde ga pronaći.** Prodavnica daje broj u imejlu o slanju ili na stranici tvoje porudžbine. Ako ne možeš da ga nađeš, vidi [kako pronaći broj za praćenje](guide:find-tracking-number).

**Drugi broj.** HuaHan traker može da prikaže i sopstveni broj lokalnog dostavljača za paket. HuaHan ponekad dodaje nastavak posle donje crte koji broj dostavljača nema: izostavi ga kada broj tražiš na sajtu tog dostavljača.

## Objašnjenje statusa praćenja HuaHana

HuaHan traker navodi svako skeniranje sa vremenom, tekstom i mestom, najnovija prva. Njegova sopstvena skeniranja su na engleskom, neka sa kineskim na početku. Evo ih redosledom kojim ih navodi Peek kod:

| HuaHan piše | Šta to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Prodavnica je poslala HuaHanu podatke o paketu. HuaHan još nema paket. | „Label created” |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHan centar u Kini ima paket: u istorijama u Peek kodu u Šendženu. | „Received by carrier” |
| `快件操作完成 Shipment departed from facility` | Obrađeno i na putu iz tog centra. | „In transit” |
| `Transfer to Origin airport` | Na putu ka aerodromu. | „In transit” |
| `Export customs clearance completed` | Izvozno carinjenje pri izlasku je završeno. Nije carina tvoje zemlje. | „In transit” |
| `Departed from airport of Origin` | Avion je poleteo. | „In transit” |
| `Import Customs clearance started` | Ima ga carina u zemlji odredišta. | „At customs” |
| `Arrived at destination airport` | Avion je sleteo u zemlju odredišta. | „In transit” |
| `Import Customs clearance completed` | Uvozna carina ga je pustila. | „In transit” |
| `Has been given to local carrier` | HuaHan ga je predao dostavljaču koji ga isporučuje. Slede sopstveni redovi tog dostavljača. | „In transit” |

**Redovi lokalnog dostavljača.** Posle predaje HuaHan traker prenosi skeniranja lokalnog dostavljača. Peek ih čita po HuaHan kodu za korak, gde postoji, ili po njihovom tekstu. Formulacije koje je Peek kod sreo i pripisuje tom dostavljaču:

| Posle predaje | Šta to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Lokalni dostavljač ima paket. | „In transit” |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | U skladištu ili sortirnom centru lokalnog dostavljača, ili još uvek tamo. | „In transit” |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | U čvorištu lokalnog dostavljača u Mađarskoj, zatim u kretanju između njegovih čvorišta. | „In transit” |
| `In Transit, Picked Up` (praćeno DPD-ovim nemačkim `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | U DPD dostavnom skladištu: njegovo ulazno skeniranje tamo, a ne preuzimanje od tebe, zatim skeniranje za svaki dan koji paket tamo čeka. | „In transit” |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Na ruti isporuke. | „Out for delivery” |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Na ruti isporuke, rečima kurira [Sameday](carrier:sameday) u Rumuniji i Bugarskoj. | „Out for delivery” |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD je pokušao da ga isporuči i nije uspeo. Sa dužim redom paket ide na mesto za preuzimanje. | „Delivery attempted” |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Posle tog pokušaja DPD je ostavio paket na mestu za preuzimanje da ga pokupiš. | „Ready for pickup” |
| `The parcel has been successfully delivered.` | Isporučeno. | „Delivered” |

HuaHan svrstava skeniranja lokalnog dostavljača za isporuku u toku, mesto preuzimanja i isporuku pod sopstvene kodove, a Peek ih prikazuje kao „Out for delivery”, „Ready for pickup” ili „Delivered”, osim ako reči imenuju drugi korak: HuaHan pod svoj kod za isporuku u toku stavlja i polazak USPS-a iz distributivnog centra.

**Dva reda koja zbunjuju ljude.** `We will pick up your parcel from the sender soon.` može da se pojavi blizu početka, pre nego što HuaHan uopšte primi paket u Kini: to je obaveštenje lokalnog dostavljača da je obavešten o paketu, a ne preuzimanje od tebe. Peek prikazuje „Label created”. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` je beleška tog dostavljača o preusmeravanju koje si zatražio, takođe zapisana dok je paket još u Kini. Ne pomera ništa i Peek joj ne daje sopstveni status.

**Podaci, a ne skeniranja.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, ponekad bez tačke, je DHL zapis podataka o paketu za poslednju deonicu, prenet pre nego što HuaHan ima paket u Kini ili pošto je otišao odatle. `货物电子信息已经收到` (primljeni elektronski podaci robe) na kineskom su podaci porudžbine i mogu da stignu pošto HuaHan već ima paket. Nijedno nije kretanje: Peek prikazuje „Label created” ili zadržava status koji je paket već imao.

**Jedno skeniranje, dva reda.** HuaHan traker može da prikaže jedno od skeniranja lokalnog dostavljača dvaput u isto vreme: rečima tog dostavljača sa njegovim mestom i bez mesta HuaHan opštim rečima kao što je `Delivered, Parcel was delivered successfully`. Peek zadržava red sa mestom.

**Poštom.** HuaHan može da pošalje paket i preko China Posta. Njegov traker tada prenosi skeniranja China Posta na kineskom, sa poštom u 【】, a kasnije skeniranja odredišne pošte kako ih China Post kopira. Peek ih prikazuje na kineskom kako ih HuaHan prenosi:

| HuaHan prenosi | Šta to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post je preuzeo paket od HuaHana: odavde ide poštom. | „In transit” |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sortirano, stiglo ili napustilo poštu China Posta u Kini, navedenu u 【】. | „In transit” |
| `送交出口海关` | Predato izvoznoj carini u Kini. Nije carina tvoje zemlje. | „At customs” |
| `出口海关/放行` | Izvozna carina ga je pustila. | „In transit” |
| `已交承运商运输` | Predato avio-kompaniji koja ga vozi u inostranstvo. | „In transit” |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Stiglo u zemlju odredišta, u centar obrade njene pošte ili u tranzitnu poštu usput. | „In transit” |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Zadržano za uvoznu carinu tvoje zemlje; u zagradama piše da čeka predaju graničnim ili bezbednosnim organima. | „At customs” |
| `境外进口互换局留存`, `送交境外进口海关` | Zadržano u izmeničnoj pošti odredišne pošte, zatim predato uvoznoj carini. | „At customs” |
| `寄达地海关允许进口（无需缴税）` | Uvozna carina je dozvolila uvoz bez plaćanja carine. | „In transit” |
| `离开【…】处理中心`, `已到达【…】投递局` | Napustilo centar obrade u zemlji navedenoj u 【】, zatim stiglo u dostavnu poštu. | „In transit” |

**Preko Landmark Globala.** Za neke pakete HuaHan traker prenosi redove [Landmark Globala](carrier:landmark-global) na engleskom. Prva dva dolaze pre nego što HuaHan ima paket u Kini; ostali slede posle predaje Landmark Globala mreži [bposta](carrier:bpost), koja isporučuje:

| HuaHan prenosi | Šta to znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `Shipment Data Uploaded` | Zapis Landmark Globala o podacima pošiljaoca. Nije kretanje. | „Label created” |
| `Processed` | Obrada Landmark Globala u istom minutu kao taj zapis. Nije prijem paketa: obaveštenje, i Peek zadržava prethodnu fazu. | Prethodna faza |
| `Incoming scan at facility` | Skladište ima paket posle predaje mreži bposta. | „In transit” |
| `Outgoing scan at facility` | Napustio je to skladište. Ruta isporuke još može biti danima daleko. | „In transit” |
| `Out for delivery (On the way)` | Na ruti isporuke. | „Out for delivery” |
| `Delivery attempt (Delivery not possible)` | Ruta isporuke koja ga nije isporučila. | „Delivery attempted” |

HuaHan svrstava `Outgoing scan at facility` pod svoj kod za isporuku u toku, ali reči označavaju odlazak iz skladišta, pa Peek prikazuje „In transit”.

## Ko isporučuje pakete HuaHana

Posle `Has been given to local carrier` paket isporučuje dostavljač u zemlji odredišta, a HuaHan traker može da ga imenuje i navede njegov broj.

**Šta pokazuje Peek kod.** Jedna istorija HuaHana pokazuje Sameday kao dostavljača: njen red za isporuku u toku upućuje na aplikaciju SAMEDAY. Peek kod takođe očekuje brojeve [USPS-a](carrier:usps) od HuaHana: kada HuaHan daje dugi barkod nalepnice USPS-a, Peek iz njega zadržava sopstveni broj za praćenje USPS-a. [DHL](carrier:dhl) je rezervisan za poslednju deonicu nekih paketa: gore citirani red podataka je njegov zapis podataka pošiljaoca. DPD isporučuje neke: njegova skeniranja skladišta kao što je `In Transit, Scanned By DPD At parcel delivery centre.` nalaze se u tabeli iznad. [CTT Express](carrier:ctt-express) najavljen je za poslednju deonicu drugih: HuaHan traker prenosi njegovo obaveštenje `Pendiente de recepción en CTT Express` („čeka prijem u CTT Expressu”) nekoliko minuta posle HuaHan ulaznog skeniranja u Kini, po madridskom vremenu, a Peek prikazuje „Label created”. Drugi idu preko [Landmark Globala](carrier:landmark-global): HuaHan traker prenosi njegove redove od zapisa podataka pošiljaoca do rute isporuke, a posle predaje Landmark Globala isporučuje mreža bposta (vidi „Preko Landmark Globala” iznad). Osim ovih, kod ne vezuje nijednog dostavljača za određenu zemlju: Peek se oslanja na onog kog HuaHan navede za tvoj paket.

**Pokušaji isporuke i preuzimanje.** Pokušaji, obaveštenja i gde i koliko dugo propušteni paket čeka zavise od pravila lokalnog dostavljača: pitaj tog dostavljača sa njegovim brojem da zakažeš novu isporuku. Vidi [propuštena isporuka](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel).

**Carina u EU.** Roba kupljena onlajn van EU podleže carini od €3 po stavci za pakete vrednosti do €150 od 1. jula 2026. i naknadi EU za obradu od €2 po stavci, bez obzira na vrednost, od 1. novembra 2026. Stavka je roba koja deli tarifnu oznaku, opis i, gde je potrebno, poreklo. Peek nije mogao da proveri da li ih HuaHan naplaćuje prodavcu unapred: pitaj prodavnicu da li je tvoja cena uključivala te naknade. Drugde ono što duguješ zavisi od tvoje zemlje. Vidi [paketi zadržani na carini](guide:customs).

## Paket HuaHana ne stiže ili praćenje stoji

**Broj nije pronađen.** Kada HuaHan nema zapis o broju, njegov traker odgovara 没有找到记录 („zapis nije pronađen”), a Peek prikazuje „Waiting for HuaHan Logistics” i nastavlja da proverava. Ako HuaHan ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”. Proveri broj prema poruci prodavca znak po znak: HHW, dva slova, deset cifara, YQ. Ako posle nekoliko dana nema ničega, pitaj prodavca da li je paket zaista poslat.

**Zastao na `Shipment information received`.** Prodavnica je najavila pošiljku, ali HuaHan još nije skenirao paket. Pitaj prodavnicu kada je predala paket.

**Zastao na `Import Customs clearance started`.** Paket ima carina u tvojoj zemlji. Ako te traže plaćanje uvoznih dažbina, vidi [paketi zadržani na carini](guide:customs); ako dugo ostane tamo, javi prodavcu.

**Ništa posle `Has been given to local carrier`.** Lokalni dostavljač ima paket i njegovo sopstveno praćenje može biti ispred HuaHanovog. Pronađi njegov naziv i broj na HuaHan trakeru ili na Peek kartici paketa kada Peek poznaje tog dostavljača, ili pitaj prodavca koji dostavljač isporučuje.

**Bez ažuriranja danima.** Kada paket koji je još na putu nema novo skeniranje četiri dana, Peek ga označava danom poslednjeg skeniranja („No tracking update since Mon 12 Oct”) i napominje da paketi često miruju na dugim letovima, na carini ili preko vikenda; posle tri nedelje bez novosti savetuje da umesto toga pitaš prodavca. Vidi [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Isporučeno, ali ništa nije stiglo.** Proveri gde je ostavljen i pitaj komšije, zatim lokalnog dostavljača i prodavca. Vidi [isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Paket je kod HuaHana rezervisao prodavac, pa od prodavca ili platforme zatraži povraćaj novca ili novi paket. Vidi [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt telefon i korisnička služba HuaHana

Na svom sajtu ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) HuaHan navodi telefonsku liniju u **Kini**, `400-015-6080`, bez objavljenog radnog vremena, i sedište u Šendženu; ne navodi imejl podrške za primaoce. Prodavac je rezervisao paket kod HuaHana i njemu se treba obratiti oko porudžbine, a platformi ako prodavac ne odgovara. Za samu isporuku pitaj lokalnog dostavljača.

## Prati paket HuaHana uz Peek

[Peek](/) odmah imenuje HuaHan Logistics prema broju HHW…YQ („Detected carrier”) i pita HuaHan traker isključivo po tom celom broju: nalog, poštanski broj ni broj telefona nisu potrebni. Za broj porudžbine zatraži od prodavca tovarni list HHW…YQ. Ako imaš samo broj lokalnog dostavljača, nalepi njega: Peek prati više od 4.500 dostavljača.

Peek prikazuje status, svako skeniranje sa njegovim mestom i zemlju odredišta iz HuaHan zapisa. HuaHan traker ispisuje vremena bez vremenske zone. Peek čita HuaHan sopstvena skeniranja prema satu njihovog mesta ili deonice na kojoj se paket nalazio: pekinško vreme u Kini. Skeniranja lokalnog dostavljača posle `Has been given to local carrier` čitaju se prema satu tvoje zemlje kada ima jednu vremensku zonu. Svako vreme je prikazano u vremenskoj zoni tvog uređaja. HuaHan ne daje očekivani datum isporuke ni težinu, pa Peek ne prikazuje nijedno.

Kada HuaHan imenuje lokalnog dostavljača kog Peek poznaje, sa brojem oblika tog dostavljača, kartica paketa to navodi (na primer „Delivery with USPS” ili „Announced to USPS, not received yet” dok taj dostavljač ima samo najavu paketa bez sopstvenog skeniranja) i navodi broj tog dostavljača iza HuaHanovog. Peek tada pita i tog dostavljača. Ako HuaHan da poštansku oznaku (dva slova, devet cifara, dva slova) i nijednog dostavljača kog Peek poznaje, Peek pita poštu zemlje odredišta; za drugi broj, jednog dostavljača na kog ukazuje njegov oblik. Čim taj dostavljač prikaže skeniranje bar jednako sveže kao najnovije od HuaHana, Peek prati paket tamo i zadržava HuaHan istoriju. Ako HuaHan ne da broj za lokalnog dostavljača, Peek ostaje uz HuaHan traker, koji nastavlja da prenosi skeniranja tog dostavljača.

Kada HuaHan traker nije dostupan, Peek umesto njega pita servise za praćenje i prikazuje istoriju koju oni imaju, njihovim rečima.

Dok imaš paket otvoren ili na dan njegove isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta i do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket krene u isporuku (svakih 5 kada provera otvara pregledač), dok HuaHan sopstveni traker odgovara; inače na svaki sat. Preko servisa za praćenje proverava na svaki sat, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan isporuke pod istim uslovom. Kada drugi dostavljač preuzme isporuku, Peek prati tempo tog dostavljača. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava na svaki sat, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da te obavesti o „Every scan”, „Important steps” ili „Delivery only”. „Important steps” pokriva `Import Customs clearance started`, carinska skeniranja China Posta koja HuaHan prenosi na kineskom za paket poslat poštom (poput `送交出口海关` i `送交境外进口海关`), rutu isporuke, mesto preuzimanja i isporuku, a ne letove ni HuaHan sopstvena skeniranja izvozne carine: izvozno carinjenje na putu do aerodroma, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, je rutinski korak pre leta i Peek ga prikazuje kao „In transit”. Peek ne može da kontaktira HuaHan ni prodavca umesto tebe.

## Pitanja o praćenju HuaHana

### Šta je HuaHan Logistics (华翰物流)?

Kineski dostavljač, nazivan i HuaHan Express ili 华翰速递, koji šalje pakete u inostranstvo. U istorijama koje čuva Peek kod njegova skeniranja počinju u centru u Šendženu, prate let i carinu i završavaju se skeniranjima lokalnog dostavljača koji isporučuje u zemlji odredišta.

### Gde mogu da pratim paket HuaHana?

U polju iznad ili na HuaHan sopstvenom trakeru na hh-exp.cn. Taj traker prvo traži da prođeš proveru: kliktanje po redu ili jednostavan zbir. Koristi ceo broj HHW…YQ.

### Šta znači „Has been given to local carrier” na praćenju HuaHana?

Uvozna carina propustila je paket i HuaHan ga je predao dostavljaču koji ga isporučuje u tvojoj zemlji. Skeniranja tog dostavljača slede u HuaHan istoriji.

### Ko isporučuje pakete HuaHana u mojoj zemlji?

Lokalni dostavljač kog HuaHan traker može da imenuje sa njegovim brojem za paket. Peek kod pokazuje Sameday u jednoj istoriji i skeniranja skladišta DPD-a, čita brojeve USPS-a, sadrži podatke DHL-a i obaveštenje CTT Expressa za poslednju deonicu nekih paketa i čita redove Landmark Globala za druge, pri čemu posle predaje isporučuje mreža bposta: proveri HuaHan traker ili pitaj prodavca.

### Koga da kontaktiram u vezi sa nestalim paketom HuaHana?

Prodavca od kog si poručio: on je rezervisao paket kod HuaHana. HuaHan sopstvena telefonska linija je u Kini (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carina po stavci do €150 od 1. jula 2026, €2 naknada EU za obradu od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po stavci bez obzira na vrednost, šta je stavka
- [HuaHan Express: 联系我们 (kontakt, na kineskom)](https://www.hh-exp.com/lxwm) – sedište u Šendženu i zvanična telefonska linija 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik broja HHW, traker i njegova provera zbira, formulacije skeniranja, kodovi i njihove faze, preneta skeniranja lokalnog dostavljača i dvostruki redovi, formulacija Samedaya, skeniranja skladišta DPD-a, pokušaji i mesto preuzimanja, obaveštenje CTT Expressa, skeniranja China Posta i odredišne pošte na kineskom na poštanskoj liniji i njihove faze, preneti redovi Landmark Globala, predaja mreži bposta i njihove faze, naziv i broj lokalnog dostavljača sa nastavkom posle donje crte i barkodovi USPS-a, satovi, zemlja odredišta, bez datuma isporuke ili težine, predaja
:::
