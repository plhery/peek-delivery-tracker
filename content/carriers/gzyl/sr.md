---
title: GZYL praćenje: YL…YQ brojevi, skeniranja i kome se javiti
description: Pratite GZYL (广州云链, Guangzhou Yunlian) pošiljku: YL…YQ brojevi, značenja skeniranja, unapred zakazani Delivered, predaja Swiss Post-u i kontakt.
slug: gzyl-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

GZYL (广州云链, Guangzhou Yunlian, 广州云链货运代理有限公司) je špediter iz Guangdžoua čiji tovarni listovi prate format `YL`, deset cifara i `YQ`. Nalepite svoj `YL…YQ` broj u polje iznad da biste ga pratili na engleskom i filtrirali unapred zakazana predviđanja: GZYL-ov tragač (do kog vodi link sa yunlianhouyun.com) može unapred da upiše ceo vremenski tok pošiljke, pa red `Delivered` tamo nije uvek stvarno skeniranje isporuke.

## Broj za praćenje GZYL: kako izgleda

Tovarni listovi GZYL-a sastoje se od YL, deset cifara i YQ — ukupno 14 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `YL0000000000YQ` | YL, deset cifara i YQ: format tovarnih listova GZYL-a. Peek ga proverava na GZYL-ovom tragaču. |
| `YL7380000000YQ` | YL738, sedam cifara i YQ: po ovom formatu Peek odmah navodi GZYL. |
| `YL000000000YQ` | Samo devet cifara: nije format GZYL-a. Proverite da li nedostaje cifra. |
| `GZXH0000000000YQ` | GZXH, deset cifara i YQ: Xinghe Freight (星和货运), drugi špediter. Njegovo praćenje radi na GZYL-ovom tragaču, GZYL-ovim rečima. |
| `JXCAA0000000000YQ` | Takođe se završava na YQ, kao i brojevi mnogih kineskih špeditera, ali počinje sa JXC: broj prevoznika [Juxi Express](carrier:juxi-express). |

Razmaci i mala slova nisu važni kada broj nalepite u Peek.

**Gde ga pronaći.** Prodavac rezerviše pošiljku kod GZYL-a i prosleđuje vam broj. Ako ne možete da ga pronađete, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## Objašnjenje statusa praćenja GZYL

GZYL sam piše svoje korake na engleskom, uključujući štamparske greške. Redosledom kojim ih pošiljka dobija:

| GZYL kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Order information received` | Prodavac je poslao GZYL-u podatke o porudžbini. GZYL još nema pošiljku. | „Label created” |
| `Arrive at the cross border receiving point` | GZYL ima pošiljku: prvo skeniranje u njegovim rukama. | „Received by carrier” |
| `Goods leave the operation center` | Pošiljka je napustila operativni centar GZYL-a. | „In transit” |
| `Arrive at the international airport` | Na aerodromu, čeka svoj let. | „In transit” |
| `Departing from the airport` | Let je poleteo. | „In transit” |
| `Item arrives at destination airport` | Sletela u vašu zemlju. | „In transit” |
| `local carrier Agent Import customs clearance` | Agent u vašoj zemlji obavlja uvozno carinjenje pošiljke. | „At customs” |
| `The import customs keep it for inspection` | Carina vaše zemlje pregleda pošiljku. | „At customs” |
| `Customs clearance completed` | Prošla carinu i ponovo je na putu. | „In transit” |
| `Internationaliy Package received at processing center` | Obradni centar u vašoj zemlji preuzeo je ocarinjenu pošiljku. To nije novo preuzimanje od prodavca. | „In transit” |
| `Leave the email processing center` | Pošiljka je napustila taj obradni centar. | „In transit” |
| `Arrival sorting, distribution center` | U distributivnom centru u vašoj zemlji, sa imenom mesta iza teksta. | „In transit” |
| `Leaving the sorting center` | Napušta sortirni centar, sa imenom mesta. | „In transit” |
| `Package is on the way` | Kreće se dalje kroz vašu zemlju, sa mestom. Ne znači da je pošiljka kod kurira na isporuci. | „In transit” |
| `Delivered` | Isporuka, sa mestom. Može biti plan, a ne stvarno skeniranje: pogledajte ispod. | „Delivered”, uz napomenu, osim ako Peek ne zadrži korak po strani (ispod) |

**Preko Sjedinjenih Država.** Pošiljka može pokazati i `Los Angeles Processing Center has received it`, sa gradom u zagradama iza toga: obradni centar u SAD preuzeo ju je na putu do odredišta. Peek prikazuje „In transit”.

**Red na kineskom.** Za porudžbinu bez ikakvih skeniranja, platforma na kojoj radi GZYL-ov tragač sama upisuje `货物电子信息已经收到`: „primljeni su elektronski podaci o robi”. Prodavac je kreirao porudžbinu, ali niko nije skenirao pošiljku. Peek prikazuje taj red na kineskom, pod „Label created”.

**Preko China Post-a.** Pošiljka može pokazati i `广州处理中心已收寄`, sa gradom u zagradama iza toga: prijem China Post-a u obradnom centru u Guangdžouu, koji GZYL prenosi na kineskom. Kod brojeva Xinghe Freight-a, `香港处理中心已收寄` je isti prijem u obradnom centru u Hongkongu. Peek oba reda prikazuje na kineskom, pod „Received by carrier”.

**Vremena.** Svako vreme na GZYL-ovom tragaču je po pekinškom vremenu, uključujući korake u vašoj zemlji, bez naznačene vremenske zone. Zimi je 20:00 tamo jednako podnevu u Londonu i 7 ujutru u Njujorku.

**Koraci upisani unapred.** GZYL može unapred upisati ceo vremenski tok pošiljke, od preuzimanja do poslednjeg koraka u vašoj zemlji, mnogo pre vremena koja koraci prikazuju, a tragač pokazuje svaki čim njegovo vreme nastupi. Korak upisan na taj način je plan, a ne skeniranje vaše pošiljke. [Meiteshun](carrier:mtscn), na istoj platformi za praćenje, radi isto to. GZYL-ov plan se zatim završava korakom `Delivered` koji platforma dodaje u večernjoj obradi na dan koji prikazuje: datiran dan posle poslednjeg koraka plana, tokom radnog vremena u Pekingu, bez obzira na vašu zemlju. Servisi za praćenje koji kopiraju GZYL-ov zapis takođe mogu prikazati te korake, pa `Delivered` na GZYL-ovom tragaču ili na servisu za praćenje ne dokazuje da je vaša pošiljka stigla.

## Ko dostavlja GZYL pošiljke

Peek ne zna ko dostavlja GZYL pošiljke u SAD, Velikoj Britaniji, Irskoj, Kanadi ili Australiji: GZYL-ovi koraci u vašoj zemlji ne navode nijednu kompaniju. Jedina dostavna kompanija kojoj Peek može predati GZYL pošiljku jeste [Swiss Post](carrier:swiss-post), u Švajcarskoj i Lihtenštajnu.

Peek nije pronašao rokove isporuke od GZYL-a niti pravila za pokušaje dostave, mesta preuzimanja ili trajanje čuvanja pošiljke: to su pravila dostavne kompanije. Na GZYL-ovoj stranici za praćenje pogledajte kolonu 渠道转单号 (broj prenosa) i kolonu 跟踪号码 (broj za praćenje) kada sadrži nešto drugo osim vašeg YL…YQ broja: bilo koji od njih može biti broj dostavne kompanije koji možete dodati u Peek kao zasebnu pošiljku. Ako ga nema, pitajte prodavca koja kompanija dostavlja vašu porudžbinu i zatražite njen broj za praćenje.

## GZYL pošiljka ne stiže ili je praćenje zastalo

**Samo `Order information received` ili `货物电子信息已经收到`.** Prodavac je kreirao porudžbinu, ali GZYL nije skenirao pošiljku. Ako posle nekoliko dana ništa ne sledi, pitajte prodavca da li je zaista poslata.

**Zastoj na carini.** Ako se od vas traži da platite uvozne dažbine, pogledajte [pošiljke zadržane na carini](guide:customs). U Irskoj se od 1. novembra 2026. uz carinu naplaćuje i naknada EU za obradu od €2 po posebnoj vrsti artikla (dva identična računaju se kao jedan), bez obzira na vrednost pošiljke; ako prodavnica nije naplatila oboje pri kupovini, dostavna kompanija može to zatražiti od vas pre isporuke. Ako pošiljka ostane tamo danima, obavestite prodavca.

**GZYL-ov tragač ili servis za praćenje prikazuje više nego Peek.** Peek zadržava po strani korake upisane pre vremena koje prikazuju, `Delivered` kojim se završava GZYL-ov plan i korake datirane posle njegove poslednje provere (ispod), pa dodatni koraci mogu biti GZYL-ov plan, a ne skeniranja. Korak koji je GZYL upisao unapred nikada se ne računa kao skeniranje: ne menja status ni očekivani datum i ne šalje obaveštenje. Kada zadrži korake koje je GZYL upisao unapred, istorija praćenja u Peek-u otvara se jednim redom dok pošiljka ne bude isporučena ili vraćena: „GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” „Show them”, odmah iza toga, prikazuje te korake sivo, najnovije prve, svaki sa danom koji mu je dao GZYL: „Predicted for Mon 12 Oct” dok taj dan ne dođe, „Written in advance for Mon 12 Oct” kad prođe. Ako je neki od njih isporuka čije je vreme došlo, a nijedno skeniranje ne kaže da je pošiljka isporučena ili vraćena, Peek ispod statusa dodaje: „GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.” Oslonite se na procenu isporuke koju je dala prodavnica i javite se prodavcu kada prođe. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**`Delivered`, ali ništa nije stiglo.** Taj korak može biti deo GZYL-ovog plana, a ne skeniranje. Osim ako pošiljku dostavlja Swiss Post, Peek to navodi ispod „Delivered”: „GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.” Recite prodavcu da pošiljka nije stigla i pitajte koja je kompanija dostavlja i pod kojim brojem. Više u [označeno kao isporučeno, ali nije primljeno](guide:delivered-not-received).

**Ništa nije pronađeno.** Za broj koji ne poznaje, GZYL-ov tragač prikazuje jedan rezultat sa vašim brojem pod 参考号 (referenca) i svim ostalim poljima praznim. Peek taj odgovor tumači kao nepostojeći: prikazuje „Waiting for GZYL”, a dva dana kasnije „Check the tracking number”. Uporedite broj sa porukom prodavca.

**Izgubljena ili vraćena.** Prodavac je rezervisao pošiljku kod GZYL-a, pa od prodavca ili platforme tražite povraćaj novca ili novu pošiljku. Pogledajte [izgubljene pošiljke](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt telefon i korisnička podrška GZYL

Prema podacima proverenim 10. novembra 2026, kontakt stranica (联系我们) GZYL-ovog sajta, na kineskom jeziku, navodi 24-časovnu liniju (全国24小时服务热线), WeChat nalog i postprodajni QQ nalog (售后QQ), ali ništa za primaoce: ovi kanali služe GZYL-ovim klijentima, prodavcima. Prodavac je rezervisao pošiljku i njemu se treba obratiti u vezi sa porudžbinom, odnosno platformi ako prodavac ne odgovori.

## Praćenje GZYL pošiljke pomoću aplikacije Peek

[Peek](/) odmah navodi GZYL za broj koji počinje sa YL738, sa još sedam cifara i YQ („Detected carrier”). Ostali brojevi oblika YL, deset cifara i YQ predstavljaju samo slabo podudaranje. Svejedno nalepite svoj: Peek prati više od 5.500 prevoznika. Dok ga dodajete, Peek pita GZYL-ov tragač („Checking tracking services…”) i prikazuje „GZYL has this parcel.” kada tragač vrati rezultat za taj broj, čak i prazan rezultat koji vraća za nepoznat broj. U suprotnom pritisnite „Change” i izaberite GZYL pod „Fits this number” (kucanje 广州云链 ga takođe pronalazi) ili koristite „Change carrier” na pošiljci koju ste već dodali. Referenca prodavca takođe radi, ali tek kada sami izaberete GZYL: pritisnite „Change” (ili „Change carrier”) i potražite GZYL. Peek tada prikazuje i sopstveni broj porudžbine sa oznakom „GZYL tracks this as”. Peek ipak uklanja crtice, pa referenca sa crticama neće biti pronađena: tražite od prodavca YL…YQ broj.

Peek čita sopstveni GZYL-ov tragač i prikazuje status, svaki korak sa mestom i zemlju odredišta kada je zapis GZYL-a navodi. Vremena se čitaju po pekinškom vremenu i prikazuju u vremenskoj zoni vašeg uređaja; na peektracker.com i u iPhone i Android aplikacijama istorija se završava sa „Times are in your time zone:” i njenim nazivom. Peek izostavlja imena, adresu, poštanske brojeve, težinu, naknade, potpis i dokaz o isporuci koji zapis GZYL-a može da sadrži, i ne prikazuje očekivani datum isporuke: GZYL ga ne daje.

Peek zadržava po strani svaki korak upisan više od dvanaest sati pre vremena koje prikazuje, svaki korak upisan u istoj sekundi kao i neki korak upisan više od pola sata pre svog vremena, osim registracije porudžbine, kao i svaki korak datiran posle trenutka provere, po pekinškom vremenu. Na porudžbini sa koracima upisanim unapred, po strani zadržava i `Delivered`, čak i onaj upisan istog dana. Kada interfejs podataka tragača nema korake za neki broj, Peek umesto toga čita GZYL-ovu stranicu za praćenje; ta stranica ne pokazuje kada je korak upisan, pa tu Peek zadržava svako `Delivered`. Oslanja se na korake koje zadrži, a ne na sažeti status zapisa. Porudžbina čiji su svi koraci zadržani po strani još nema istoriju praćenja u Peek-u. Peek tada prikazuje „Waiting for GZYL”, bez zahteva da proverite broj: korake upisane unapred računa kao da GZYL ima porudžbinu, kao i pošiljku koju GZYL navodi bez skeniranja još uvek, i nastavlja da pita GZYL-ov tragač. Peek takođe ostavlja po strani kopije servisa za praćenje za korake koje zadržava kao GZYL-ov plan, uključujući `Delivered`, čak i kada zadrži druge korake porudžbine. Kada GZYL-ov tragač nije dostupan, Peek ipak pita servise za praćenje umesto njega, a njihove kopije mogu sadržati korake koje je GZYL upisao unapred.

Osim predaje Swiss Post-u, Peek ostaje na GZYL-u: ako vam prodavac da broj dostavne kompanije, dodajte ga kao zasebnu pošiljku. Dok vam je pošiljka otvorena ili na dan isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a do svaka 2 minuta na dan kada pošiljka prikaže „Out for delivery” (od 6 ujutru po lokalnom vremenu ili, kada prevoznik daje vremenski okvir, od pola sata pre njegovog početka), dok odgovara sopstveni tragač GZYL-a ili Swiss Post-a, mada nijedan korak GZYL-a koji Peek poznaje ne daje taj status. Inače proverava na sat vremena. Preko servisa za praćenje proverava na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan isporuke pod istim uslovom. Kada Swiss Post preuzme pošiljku, Peek prati njegov ritam. Posle dva dana bez vesti (12 sati dok pošiljka još prikazuje „Label created” ili „Received by carrier”), Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez vesti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skeniranju, samo o važnim koracima ili samo o isporuci: „Important steps” obuhvata dva carinska koraka GZYL-a i `Delivered`, ne i letove ni sortiranje. Peek ne može da kontaktira GZYL ni prodavca umesto vas.

## Pitanja o praćenju GZYL pošiljki

### Šta je GZYL (广州云链)?

GZYL je 广州云链货运代理有限公司 (Guangzhou Yunlian), špediter u Guangdžouu u Kini sa kineskim sajtom na yunlianhouyun.com. Njegovi tovarni listovi koriste 14-znakovni format `YL`, deset cifara i `YQ`.

### Da li je svaki YL…YQ broj za praćenje od GZYL-a?

Ne automatski. `YL`, deset cifara i `YQ` je format GZYL-a — Peek odmah navodi GZYL za brojeve `YL738…YQ`, a proverava GZYL-ov tragač za druge `YL…YQ` kodove. Devet ili jedanaest cifara ne odgovara GZYL-u, a `GZXH…YQ` pripada prevozniku Xinghe Freight.

### Zašto GZYL prikazuje „Delivered” kada ništa nije stiglo?

GZYL često unapred upisuje veliki deo vremenskog toka pošiljke i dodaje `Delivered` po fiksnom rasporedu, a ne iz lokalnog skeniranja isporuke. Peek zadržava predviđene korake i upozorava da GZYL prikazuje procene, a ne prava skeniranja — javite prodavcu da ništa nije stiglo i pitajte koja kompanija dostavlja.

### Ko dostavlja GZYL pošiljke u mojoj zemlji?

Skeniranja GZYL-a nikada ne navode lokalnu dostavnu kompaniju (samo u Švajcarskoj i Lihtenštajnu Peek može da preda pošiljku Swiss Post-u). Proverite 渠道转单号 (broj prenosa) na GZYL-ovoj stranici ili pitajte prodavca za lokalnog prevoznika i njegov broj za praćenje.

### Kako da kontaktiram GZYL povodom izgubljene ili zakasnele pošiljke?

Kontaktirajte prvo prodavca ili platformu. Iako yunlianhouyun.com navodi kinesku 24-časovnu liniju, WeChat i postprodajni QQ za poslovne klijente (prodavce), GZYL ne objavljuje kanal podrške za primaoce.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – naziv kompanije, kineski sajt, pretraga pošiljki (小包查询) na GZYL-ovom tragaču
- [广州云链货运代理有限公司 (GZYL): 联系我们 (contact)](http://yunlianhouyun.com/contact.html) – dežurna linija, WeChat i postprodajni QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 po posebnoj vrsti artikla u Irskoj od 1. novembra 2026, bez obzira na vrednost, povrh carine od €3, na naplati ili pre isporuke
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv kompanije i drugi nazivi, tragač na čistoj adresi, formati broja YL…YQ, YL738 odmah naveden a ostali kao slabo podudaranje, Xinghe Freight na GZYL-ovom tragaču, pretraga po broju ili referenci sa crticama, tekstovi koraka i njihove faze, kineski red platforme, mesta iza tekstova, pekinško vreme, raspored upisan unapred, odgovor za nepoznat broj, kolone broja prenosa i broja za praćenje na stranici tragača, Swiss Post kao jedina predaja, šta Peek prikazuje, zadržava po strani i izostavlja
:::
