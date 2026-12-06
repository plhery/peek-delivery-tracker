---
title: Lingdong International praćenje: SZLD brojevi i statusi
description: Pratite Lingdong International (领东国际) SZLD pošiljku iz Šenžena: format broja, značenje statusa, zašto praćenje staje posle carine i kontakt.
slug: lingdong-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

Lingdong International (领东国际, Shenzhen Lingdong International Freight Forwarding Co., Ltd.) je špediter iz Šenžena koji prevozi prekogranične internet pošiljke iz Kine. Njegovi tovarni listovi počinju oznakom `SZLD`, iza koje sledi deset cifara: nalepite svoj broj u polje iznad ili ga unesite u polje 快件查询 (pretraga pošiljke) na sajtu lingdong56.com. Sopstveno praćenje Lingdonga obično se završava čim pošiljka prođe uvozno carinjenje i bude predata lokalnom dostavljaču — ako ažuriranja tu stanu, zatražite od prodavca naziv lokalnog prevoznika i njegov broj za praćenje (ili potražite prenosni broj 渠道转单号 na stranici za praćenje Lingdonga).

## Broj za praćenje Lingdonga: kako izgleda

Lingdong ne objavljuje format brojeva. Tovarni listovi na koje njegovo praćenje odgovara imaju oblik SZLD iza kojeg sledi deset cifara. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `SZLD4829105736` | SZLD i deset cifara: tovarni list Lingdong Internationala. |
| `SZLD482910573` | Samo devet cifara: nije oblik Lingdonga. Proverite da li nedostaje cifra. |
| `LX482910576CN` | Dva slova, devet cifara i CN: broj China Posta, a ne Lingdonga. |

Mala slova i razmaci nisu važni kada broj nalepite u Peek.

**Gde ga pronaći.** Klijenti Lingdonga su prodavci u Kini. Sajt im nudi prijavu na nalog, kalkulator cene i uputstva za rezervaciju; osim polja za praćenje, na njemu nema ničega namenjenog primaocima. Prodavac rezerviše pošiljku i prosledi broj, obično u podacima o dostavi porudžbine. Ako ne možete da ga nađete, pogledajte [kako da pronađete svoj broj za praćenje](guide:find-tracking-number).

**Drugi brojevi.** Praćenje Lingdonga pronalazi pošiljku i po referenci koju je naveo prodavac, a prikazuje je kao 参考号 (referentni broj). Lingdong prodaje i usluge China Posta, PostNL-a, UPS-a, DHL-a i FedExa, pa broj u formatu druge kompanije pripada toj kompaniji: pogledajte [formate brojeva za praćenje](guide:tracking-number-formats).

## Objašnjenje statusa praćenja Lingdonga

Lingdong ne objavljuje spisak svojih statusa. Svoja skeniranja piše na engleskom ili na kineskom sa engleskim iza toga. Zapisi koji se pojavljuju na njegovom praćenju, redom kojim pošiljka prolazi kroz njih:

| Lingdong navodi | Šta to znači za vas |
| --- | --- |
| `货物电子信息已经收到` | Na kineskom, elektronski podaci o pošiljci su primljeni: prodavac je kreirao porudžbinu. Lingdong još nema pošiljku. |
| `Shipping Label Created` | Nalepnica napravljena za porudžbinu, nekoliko sati pre prvog skeniranja u skladištu Lingdonga. |
| `Shipment arrived at facility` | Pošiljka je stigla u skladište Lingdonga u Šenženu. To je prvo skeniranje u rukama Lingdonga. |
| `Shipment departed from facility` | Napustila je to skladište na putu ka inostranstvu. |
| `预计…航班/Flight scheduled for …`, `预计…号航班【Expect flight ….】`, `预计…航班/Scheduled flight on …` | Rezervisano za let: na mestu tačkica stoji dan leta. |
| `送往航司途中【On the way to the airline company】` | Na putu ka avio-kompaniji. |
| `航班已起飞【The flight has taken off.】`, `航班已启运/Package in transit to destination country` | Let je poleteo. |
| `航班抵达【Flight arrival】`, `航班已落地，拆板中/Package arrived at destination country` | Avion je sleteo; kod druge formulacije rastavljaju se palete sa leta. |
| `拆板作业中，等待取货通知【Under destuffing, waiting for pickup instructions.】` | Posle sletanja rastavljaju se palete sa leta dok teret čeka preuzimanje radi carinjenja: vi ne morate ništa da preuzimate. |
| `货物在清关【Customs clearance in progress】` | Na carini u odredišnoj zemlji, posle sletanja. |
| `已完成国内报关手续【Domestic customs clearance procedures have been completed.】`, `货物已清关完成/Import customs clearance complete`, `货物已完成清关【The goods have completed customs clearance】` | Carina odredišne zemlje pustila je pošiljku posle sletanja i pre dostave. „Domestic” ovde označava odredišnu zemlju, a ne Kinu. |
| `货物已交服务商【The shipment has been transferred to the logistics partner.】`, `包裹交接给本地物流商处理/Received by local delivery company` | Posle carinjenja Lingdong je predao pošiljku kompaniji koja je dostavlja. |

Kineski red nije skeniranje pošiljke. Sistem praćenja Lingdonga upisuje ga sam za porudžbinu koja još nema skeniranja, sa datumom kreiranja porudžbine.

U Peeku se kineski red i `Shipping Label Created` prikazuju kao „Label created”, `Shipment arrived at facility` kao „Received by carrier”, `货物在清关【Customs clearance in progress】` kao „At customs”, a svaki drugi red u tabeli kao „In transit”.

Nijedan sopstveni red Lingdonga nije red o dostavi: poslednji je primopredaja posle carinjenja u odredišnoj zemlji. U Italiji njegovo praćenje zatim može proslediti skeniranja Poste Italiane, `First parcel scan along Poste Italiane’s logistic network`, `In transit along Poste Italiane’s logistic network` i `In transito, la spedizione è in transito`, sve do `In consegna` („Out for delivery”) i `Consegnata, la spedizione è stata consegnata` („Delivered”). U SAD može proslediti red GOFO-a `Arrived at GOFO Regional Hub`, kada je pošiljka primljena u regionalnom čvorištu GOFO-a („In transit”). Tamo pošiljku dostavlja druga kompanija, a ostatak se nalazi u njenom praćenju.

## Ko dostavlja pošiljke Lingdonga

Sajt Lingdonga navodi šta prodaje prodavcima: linije za male pošiljke (专线小包) ka SAD, Ujedinjenom Kraljevstvu, EU, Australiji, Meksiku, Kanadi i Japanu; ePacket (E邮宝) i usluge velikih pošiljki China Posta; PostNL (荷兰邮政); linije za laganu, glomaznu robu; kao i ekspresne usluge UPS-a, DHL-a i FedExa, za koje nastupa kao posrednik. Takođe se opisuje kao međunarodni špediter za vazdušni teret i prodavcima nudi slanje pojedinačnih porudžbina i skladištenje.

Ne navodi koja kompanija dostavlja na pojedinačnoj liniji. Za uslugu paketa China Posta stranica Lingdonga navodi da pokriva više od 200 zemalja i teritorija vazdušnim putem, površinskim prevozom ili kombinacijom oba, uz praćenje celim putem.

Lingdong ne objavljuje rokove dostave niti pravila o pokušajima dostave, obaveštenjima o prispeću, mestima za preuzimanje ili roku čuvanja. Kada lokalni prevoznik preuzme pošiljku, važe njegova pravila. U EU se od 1. jula 2026. na internet porudžbine van EU vrednosti do 150 € naplaćuje privremena carina od 3 € po vrsti proizvoda; od 1. novembra 2026. roba prodata na daljinu van EU dodatno podleže naknadi Unije za obradu od 2 € po vrsti proizvoda, bez obzira na vrednost. Carina od 3 € ne menja način naplate PDV-a na pošiljke do 150 €: ako prodavnica koristi sistem EU IOSS, PDV se naplaćuje prilikom plaćanja porudžbine i pri uvozu se više ne naplaćuje. Šta plaćate u Ujedinjenom Kraljevstvu, Irskoj, SAD, Kanadi ili Australiji proverite u vodiču [pošiljke zadržane na carini](guide:customs).

## Pošiljka Lingdonga ne stiže ili praćenje stoji

**Zaglavljeno na `Shipment departed from facility`.** To znači da je pošiljka napustila skladište Lingdonga u Šenženu. Mogu slediti redovi o letu i carini, ali nijedan sopstveni red Lingdonga nije red o dostavi, pa istorija Lingdonga može stajati dok pošiljka putuje dalje. Pitajte prodavca koji je prevoznik dostavlja u vašoj zemlji i zatražite njegov broj; ostatak je u njegovom praćenju. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Zaglavljeno posle primopredaje.** Red `货物已交服务商【The shipment has been transferred to the logistics partner.】` zaključuje deo Lingdonga. Četiri dana posle najnovijeg reda Peek označava pošiljku danom tog reda („No tracking update since Mon 12 Oct”), čak i ako je dostavna kompanija već prevozi. Ako praćenje Lingdonga prikazuje 渠道转单号 (prenosni broj kanala) za vašu pošiljku, to je broj dostavne kompanije: dodajte ga u Peek kao zasebnu pošiljku. Ako ne, zatražite ga od prodavca.

**Samo kineski red.** `货物电子信息已经收到` samo za sebe znači da je prodavac rezervisao pošiljku, ali ona još nije stigla u skladište Lingdonga. Ako nekoliko dana ništa ne sledi, pitajte prodavca da li je poslata.

**Ništa nije pronađeno.** Za broj koji ne poznaje, praćenje Lingdonga prikazuje taj broj sa svim ostalim poljima praznim. Peek taj odgovor tumači kao da broj nije pronađen: prikazuje „Waiting for Lingdong International”, a dva dana kasnije „Check the tracking number”. Uporedite broj sa porukom prodavca.

**Izgubljeno, oštećeno ili vraćeno.** Lingdong ne objavljuje postupak reklamacije za primaoce: njegova stranica sa uslovima prevoza je prazna. Sajt ima dugme za čet za problematične pošiljke, zahteve i pritužbe, ali ugovor sa Lingdongom ima prodavac, pa od prodavca ili platforme zatražite povraćaj novca ili novu pošiljku.

## Kontakt broj i korisnička podrška Lingdonga

Kao što je navedeno na lingdong56.com, samo na kineskom:

- **Telefon**: dva kineska mobilna broja, u zaglavlju sajta i na stranici za kontakt (联系我们). Radno vreme i jezici nisu navedeni.
- **QQ**: dugmad za čet na sajtu za ponude, velike pošiljke i problematične pošiljke, zahteve i pritužbe otvaraju čet u aplikaciji QQ, kineskoj aplikaciji za poruke.
- **Adresa**: 深圳市宝安区福海街道展城社区福园二路10号濠和智创B栋625, okrug Bao'an, Šenžen.

Lingdong ne navodi imejl niti kancelariju van Kine. Za sve u vezi sa vašom porudžbinom obratite se prodavcu.

## Pratite pošiljku Lingdonga putem Peeka

[Peek](/) odmah prepoznaje SZLD broj kao Lingdong International — taj oblik ne koristi nijedan drugi prevoznik u njegovom katalogu. Može se nalepiti i link ka praćenju Lingdonga sa parametrom `documentCode=` i brojem u njemu.

Peek čita sopstveno praćenje Lingdonga i prikazuje status, svako skeniranje sa mestom i odredišnu zemlju kada je zapis Lingdonga navodi. Iz reda na kineskom iza kojeg sledi engleski Peek prikazuje englesku polovinu; čisto kineski red `货物电子信息已经收到` i italijanska skeniranja Poste Italiane prikazuju se kako su napisani. Vremena skeniranja čitaju se po kineskom vremenu jer praćenje ne daje vremensku zonu, a `Shipping Label Created` i skeniranja GOFO-a po američkom vremenu; red datiran kasnije od trenutka kada ga Peek pročita čeka do tada. Peek takođe zadržava red zapisan više od 12 sati pre vremena koje navodi, ili više od 6 sati pre njega u istoj sekundi sa takvim redom, ili red iz funkcije prilagođenog praćenja sistema (轨迹定制), koja može smestiti pošiljku u inostranstvo pre dolaska na aerodrom: to su predviđanja, a ne skeniranja. Istorija tada počinje porukom „Lingdong International’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” dok pošiljka ne bude dostavljena ili vraćena, a „Show them” prikazuje te redove posivljene, svaki uz „Predicted for” i njegov dan dok taj dan ne dođe, a uz „Written in advance for” kad prođe. Takav red se nikada ne računa kao skeniranje: ne menja status i ne šalje obaveštenje. Ako je neki od tih redova dostava čije je vreme došlo, a nijedno skeniranje ne kaže da je pošiljka dostavljena ili vraćena, Peek ispod statusa dodaje: „Lingdong International shows estimates rather than real scans. If you have any questions, contact the seller or Lingdong International.” Peek izostavlja ime primaoca koje praćenje prikazuje i ne pokazuje očekivani datum dostave jer ga Lingdong ne daje.

Ako zapis Lingdonga ne navodi dostavnog prevoznika kojem Peek može predati pošiljku, njena istorija u Peeku staje tamo gde staje kod Lingdonga. Jedini takav prevoznik kojeg Peek u njemu prepoznaje jeste [Swiss Post](carrier:swiss-post), kada zapis navodi Swiss Post kao svoju liniju, sadrži broj Swiss Posta i ne navodi odredište van Švajcarske i Lihtenštajna: pošiljka tada prikazuje „Delivery with Swiss Post” (ili „Announced to Swiss Post, not received yet” dok Swiss Post ima samo najavu pošiljke bez sopstvenog skeniranja), a Peek je prati tamo čim Swiss Post ima skeniranje bar jednako sveže kao najnovije od Lingdonga, zadržavajući skeniranja Lingdonga. Lingdong ne tvrdi da šalje preko Swiss Posta. Ako vam prodavac da broj lokalnog prevoznika, dodajte ga kao zasebnu pošiljku.

Dok imate pošiljku otvorenu ili na dan njene dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a do svake 2 minute na dan kada pošiljka prikazuje „Out for delivery” (od 6:00 po lokalnom vremenu ili, ako prevoznik daje vremenski okvir, pola sata pre njegovog početka), dok odgovara sopstveno praćenje Lingdonga ili Swiss Posta (samo putem servisa za praćenje svaki sat, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan): od redova u praćenju Lingdonga `In consegna` Poste Italiane i `OUT FOR DELIVERY` kompanije koja dostavlja daju taj status, a posle primopredaje mogu ga dati skeniranja Swiss Posta. Inače, kao i posle 12 sati bez novog skeniranja dok pošiljka prikazuje „Label created” ili „Received by carrier”, ili posle dva dana u ostalim slučajevima, proverava svaki sat, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za „Every scan”, „Important steps” ili „Delivery only”. Ne može umesto vas da kontaktira Lingdong ili prodavca.

## Pitanja o praćenju Lingdonga

### Šta je Lingdong International (领东国际)?

To je Shenzhen Lingdong International Freight Forwarding Co., Ltd. (深圳市领东国际货运代理有限公司), špediter iz Šenžena koji šalje pošiljke u inostranstvo za internet prodavce u Kini. Njegov sajt je lingdong56.com, a tovarni listovi počinju oznakom `SZLD` iza koje sledi deset cifara.

### Gde mogu da pratim SZLD broj za praćenje?

Nalepite svoj `SZLD` broj u polje iznad u Peeku, koji odmah prepoznaje Lingdong International, ili ga unesite u polje 快件查询 (pretraga pošiljke) na lingdong56.com. Praćenje Lingdonga prihvata i referentni broj prodavca (参考号).

### Zašto je moje praćenje Lingdonga zaglavljeno na „Shipment departed from facility” ili posle carine?

`Shipment departed from facility` znači da je pošiljka napustila skladište Lingdonga u Šenženu, a na `货物已交服务商【The shipment has been transferred to the logistics partner.】` završava se sopstvena istorija Lingdonga. Nijedno sopstveno skeniranje Lingdonga nije skeniranje dostave na vrata: potražite 渠道转单号 (prenosni broj kanala) na praćenju Lingdonga ili pitajte prodavca za lokalnog prevoznika i njegov broj za praćenje.

### Koliko dugo traje dostava preko Lingdong Internationala?

Lingdong ne objavljuje rokove dostave na lingdong56.com. Pratite procenu dostave prikazanu u prodavnici ili na platformi gde ste predali porudžbinu.

### Koga kontaktirati zbog izgubljene ili zakašnjele pošiljke Lingdonga?

Kontaktirajte prodavca ili platformu gde ste kupili: prodavac je rezervisao pošiljku i ima ugovor sa Lingdongom. Sajt Lingdonga navodi samo dva kineska mobilna broja i dugmad za QQ čet na kineskom, bez podrške za primaoce i bez objavljenog postupka reklamacije.

:::sources
- [Lingdong: 深圳市领东国际货运代理有限公司 (početna)](http://www.lingdong56.com/) – polje za praćenje i stranica koju otvara, usluge za prodavce, telefoni, dugmad za QQ čet
- [Lingdong: 公司介绍 (o kompaniji)](http://www.lingdong56.com/gsjs.html) – špedicija, male pošiljke, ekspres, vazdušni teret
- [Lingdong: 主营业务 (glavne usluge)](http://www.lingdong56.com/zyyw.html) – linije po zemljama, ePacket, PostNL, velike pošiljke China Posta, 200 zemalja i načini prevoza China Posta
- [Lingdong: 快递业务 (ekspres)](http://www.lingdong56.com/kdyw.html) – posrednik za UPS, DHL i FedEx
- [Lingdong: 联系我们 (kontakt)](http://www.lingdong56.com/lxwm.html) – adresa, telefoni
- [Lingdong: 运输条款 (uslovi prevoza)](http://www.lingdong56.com/ystk.html) – stranica ne sadrži uslove
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik brojeva SZLD, tekstovi skeniranja i njihove faze, odgovori praćenja i prenosni broj, šta Peek prikazuje i izostavlja, primopredaja Swiss Postu
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – privremena carina od 3 € po vrsti proizvoda na pošiljke do 150 € od 1. jula 2026., naknada Unije za obradu od 2 € od 1. novembra 2026.
- [European Commission: The temporary EUR 3 customs duty and the Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – naknada od 2 € po vrsti proizvoda za prodaju na daljinu bez obzira na vrednost; pravila PDV-a za pošiljke do 150 € nepromenjena, PDV putem IOSS-a naplaćen pri plaćanju porudžbine
:::
