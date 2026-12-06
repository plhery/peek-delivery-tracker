---
title: Xinghe Freight praćenje: GZXH…YQ brojevi i skeniranja
description: Pratite Xinghe Freight (星和货运) GZXH…YQ pošiljku iz Guangdžoua: zašto koristi GZYL praćenje, unapred zakazani status Delivered, naknade u EU i kontakt.
slug: xinghe-freight-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

Pratite pošiljku prevoznika Xinghe Freight (星和货运, 广州星和货运代理有限公司, osnovanog u Guangdžouu 2014. godine) tako što ćete nalepiti njen 16-znakovni broj `GZXH` + 10 cifara + `YQ` u polje iznad. Sajt Xinghe Freight-a prosleđuje upite za praćenje na GZYL-ov običan HTTP tragač, gde koraci — uključujući `Delivered` — mogu biti zakazani unapred umesto stvarno skenirani; Peek čita taj tragač za vas, odvaja predviđene korake od pravih skeniranja i po potrebi se oslanja na servise za praćenje.

## Broj za praćenje Xinghe Freight: kako izgleda

Brojevi koje Peek prepoznaje kao brojeve Xinghe Freight-a sastoje se od GZXH, deset cifara i YQ — ukupno 16 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `GZXH4829105736YQ` | GZXH, deset cifara i YQ: format Xinghe Freight-a. Peek odmah navodi Xinghe Freight. |
| `GZXH4829105736Y` | Isto bez završnog Q, kako se često ukuca: Peek navodi Xinghe Freight i šalje upit sa vraćenim Q. |
| `GZXH482910573YQ` | Samo devet cifara: nije format Xinghe-a. Peek ipak navodi Xinghe Freight, a pri prvom upitu javlja da ovaj prevoznik ne izdaje ovakve brojeve: proverite da li nedostaje cifra. |
| `YL4829105736YQ` | YL, deset cifara i YQ: format tovarnih listova prevoznika [GZYL](carrier:gzyl). Isti tragač, drugi špediter. |
| `JXCAA4829105736YQ` | Takođe se završava na YQ, kao i brojevi mnogih kineskih špeditera, ali počinje sa JXC: broj prevoznika [Juxi Express](carrier:juxi-express). |

Razmaci, crtice i mala slova nisu važni kada broj nalepite u Peek.

**Gde ga pronaći.** Prodavac rezerviše pošiljku kod Xinghe-a i prosleđuje vam broj. Ako ne možete da ga pronađete, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## Objašnjenje statusa praćenja Xinghe Freight

Praćenje Xinghe-a radi na GZYL-ovom tragaču, pa njegovi koraci dolaze GZYL-ovim rečima: na engleskom, uključujući štamparske greške. Peek ih čita pomoću GZYL-ove liste koraka. Redosledom kojim pošiljka prolazi kroz njih:

| Tragač kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Order information received` | Prodavac je poslao podatke o porudžbini. Niko još nema pošiljku. | „Label created” |
| `Arrive at the cross border receiving point` | Špediter ima pošiljku: prvo skeniranje u njegovim rukama. | „Received by carrier” |
| `Goods leave the operation center` | Pošiljka je napustila operativni centar. | „In transit” |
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

**Preko Hongkonga.** Pošiljka može pokazati i `香港处理中心已收寄【Hong Kong】`: poštanski prijem u obradnom centru u Hongkongu, koji tragač prenosi na kineskom sa gradom u zagradama. Peek prikazuje red onako kako je napisan, pod „Received by carrier”.

**Red na kineskom.** Za porudžbinu bez ikakvih skeniranja, stranica tragača može prikazati `货物电子信息已经收到`, što znači da su primljeni elektronski podaci o robi. Platforma sama upisuje taj red. Prodavac je kreirao porudžbinu, ali niko nije skenirao pošiljku. Peek prikazuje taj red na kineskom, pod „Label created”.

**Vremena.** Peek svako vreme na tragaču čita kao pekinško vreme, uključujući korake u vašoj zemlji, i prikazuje ga u vremenskoj zoni vašeg uređaja. Zimi je korak u 20:00 u Pekingu jednak 13:00 u Parizu ili Berlinu, 12:00 u Londonu i 7:00 u Njujorku.

**Koraci upisani unapred.** Na ovoj platformi za praćenje špediteri mogu unapred upisati ceo vremenski tok pošiljke, od preuzimanja do poslednjeg koraka u vašoj zemlji, a tragač prikazuje svaki korak čim njegovo vreme nastupi. Takav korak je plan, a ne skeniranje. Na GZYL-ovom tragaču plan se zatim završava korakom `Delivered` koji platforma dodaje u večernjoj obradi na dan koji prikazuje: datiran dan posle poslednjeg koraka plana, tokom radnog vremena u Pekingu, bez obzira na vašu zemlju. Peek zadržava ove korake po strani (vidi ispod), ali ih kopija nekog servisa za praćenje ipak može prikazati, pa tamošnji `Delivered` ne dokazuje da je vaša pošiljka stigla.

## Ko dostavlja Xinghe Freight pošiljke

Peek ne zna ko dostavlja Xinghe pošiljke u vašoj zemlji. Koraci na tragaču ne navode nijednu firmu, kao ni sajt Xinghe-a. Jedina dostavna kompanija kojoj Peek može da preda Xinghe pošiljku je [Swiss Post](carrier:swiss-post), u Švajcarskoj i Lihtenštajnu, kada je Xinghe-ov zapis navodi.

Sam sajt Xinghe-a ne kaže ništa o pošiljkama za onlajn kupce: nema rokova isporuke, pokušaja dostave ni mesta za preuzimanje. To su pravila dostavne kompanije. Pitajte prodavca koja firma dostavlja vašu porudžbinu i zatražite njen broj za praćenje.

**Carinske naknade u EU.** Od 1. jula 2026. za robu kupljenu onlajn van EU, u pošiljkama vrednosti do €150, plaća se carina od €3 po vrsti proizvoda. Od 1. novembra 2026. naplaćuje se i naknada EU za obradu od €2 po vrsti proizvoda, bez obzira na vrednost. Jedna stavka ovde označava robu u pošiljci koja deli istu tarifnu klasifikaciju i opis, kao i poreklo tamo gde mora da se prijavi, bez obzira na količinu. Za to šta i kako plaćate u Velikoj Britaniji, Irskoj, SAD, Kanadi i Australiji, pogledajte [pošiljke zadržane na carini](guide:customs).

## Xinghe Freight pošiljka ne stiže ili je praćenje zastalo

**Samo `Order information received` ili `货物电子信息已经收到`.** Prodavac je kreirao porudžbinu, ali niko nije skenirao pošiljku. Ako se posle nekoliko dana ništa novo ne pojavi, pitajte prodavca da li je zaista poslata.

**„Waiting for Xinghe Freight”.** Peek još nema nijedan korak za vaš broj: GZYL-ov tragač ga ne poznaje ili sadrži samo plan koraka upisanih unapred, koji može završiti sa `Delivered`, a ni servisi za praćenje koje Peek pita nemaju ništa. Peek nastavlja da proverava. Za broj koji ne poznaje, GZYL-ov tragač prikazuje jedan rezultat sa brojem kao referencom i svim ostalim poljima praznim. Peek taj odgovor tumači kao nepostojeći: prikazuje „Waiting for Xinghe Freight”, a dva dana kasnije „Check the tracking number”. Plan upisan unapred računa se kao da Xinghe ima porudžbinu, pa i dalje prikazuje „Waiting for Xinghe Freight”, bez zahteva da proverite broj. Uporedite broj sa porukom prodavca.

**Zastoj na carini.** Ako se od vas traži da platite uvozne dažbine, pogledajte [pošiljke zadržane na carini](guide:customs). Ako pošiljka ostane tamo danima, obavestite prodavca.

**Tragač ili servis za praćenje prikazuje više nego Peek.** Dodatni koraci, uključujući `Delivered`, mogu biti plan koji Peek zadržava po strani, a ne skeniranja. Oslonite se na procenu isporuke koju je dala prodavnica i javite se prodavcu kada taj rok prođe. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**`Delivered`, ali ništa nije stiglo.** Taj korak može biti deo unapred upisanog rasporeda. Osim ako pošiljku dostavlja Swiss Post, Peek to navodi ispod „Delivered”: „Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight.” Recite prodavcu da pošiljka nije stigla i pitajte koja je kompanija dostavlja i pod kojim brojem. Više u [označeno kao isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljena ili vraćena.** Prodavac je rezervisao pošiljku kod Xinghe-a, pa od prodavca ili platforme tražite povraćaj novca ili novu pošiljku. Pogledajte [izgubljene pošiljke](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt telefon i korisnička podrška Xinghe Freight

Prema podacima proverenim 6. novembra 2026, sajt Xinghe-a, xinghe-express.cn, samo na kineskom jeziku, navodi:

- **Dežurna linija**: 19924483103, za koju navodi da radi 24 sata dnevno, svakog dana (+86 199 2448 3103 iz inostranstva).
- **Imejl**: 3975605292@qq.com, za poslovne upite i ponude cena.
- **Adresa**: Guangdžou, provincija Guangdong, bez ulice. Za punu adresu od posetilaca traži da se prvo jave.

Sajt nema ništa namenjeno primaocima u inostranstvu: njegov kontakt obrazac samo otvara imejl ka toj adresi. Klijent Xinghe-a je prodavac, pa se u vezi sa porudžbinom prvo javite prodavcu, a platformi ako prodavac ne odgovori.

## Praćenje Xinghe Freight pošiljke pomoću aplikacije Peek

[Peek](/) odmah navodi Xinghe Freight za broj GZXH…YQ, uz „Detected carrier”. Ako vam je prodavac dao broj drugog formata, svejedno ga nalepite: Peek prati više od 5.500 prevoznika. Da biste ručno svrstali broj pod Xinghe, pritisnite „Change” i potražite Xinghe Freight (kucanje 星和货运 ga takođe pronalazi) ili koristite „Change carrier” na pošiljci koju ste već dodali.

Peek pita GZYL-ov tragač, baš kao i polje za praćenje na sajtu Xinghe-a. Prikazuje status, svaki korak sa mestom i zemlju odredišta kada je zapis navodi. Vremena se čitaju po pekinškom vremenu i prikazuju u vremenskoj zoni vašeg uređaja. Peek izostavlja imena, adresu, poštanske brojeve, težinu, podatke o plaćanju, potpis i dokaz o isporuci koji zapis može da sadrži, i ne prikazuje očekivani datum isporuke: tragač ga ne daje.

Kada tragač ne poznaje vaš broj, Peek umesto toga pita servise za praćenje i prikazuje njihovu kopiju koraka, što ponekad može biti sve što Peek ima za Xinghe broj. Dok nijedan od njih nema korak za njega, pošiljka prikazuje „Waiting for Xinghe Freight”, a dva dana kasnije „Check the tracking number”.

Peek zadržava po strani svaki korak upisan više od 12 sati pre vremena koje prikazuje, svaki korak upisan u istoj sekundi kao i neki korak upisan više od pola sata pre svog vremena, osim registracije porudžbine, kao i svaki korak datiran posle trenutka provere, po pekinškom vremenu. Kod zapisa sa koracima upisanim unapred, po strani zadržava i `Delivered`, čak i onaj upisan istog dana. Oslanja se na korake koje zadrži, a ne na sažeti status zapisa, i ostavlja po strani kopije servisa za praćenje za korake koje je označio kao unapred upisane, uključujući `Delivered`, čak i kada zadrži druge korake. Kada tragač nema zapis za vaš broj ili nije dostupan, Peek ipak ne može da razlikuje planirani korak u kopiji servisa za praćenje od stvarnog skeniranja. Kada zadrži unapred upisane korake, istorija praćenja u Peek-u otvara se jednim redom sve dok pošiljka ne bude isporučena ili vraćena: „Xinghe Freight’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” „Show them”, odmah iza toga, prikazuje te korake sivo, najnovije prve, svaki sa danom koji mu je dao tragač: „Predicted for Mon 12 Oct” dok taj dan ne dođe, „Written in advance for Mon 12 Oct” kad prođe. Takav korak se nikada ne računa kao skeniranje: ne menja status i ne šalje obaveštenje. Ako je neki od tih koraka isporuka čije je vreme došlo, a nijedno skeniranje ne kaže da je pošiljka isporučena ili vraćena, Peek ispod statusa dodaje: „Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight.”

Osim za Swiss Post, Peek ne prenosi Xinghe pošiljku na kompaniju koja je dostavlja: ako vam prodavac da broj te kompanije, dodajte ga kao zasebnu pošiljku. Dok vam je pošiljka otvorena ili na dan isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta; inače, kao i kada pošiljka utihne, na svakih sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skeniranju, samo o važnim koracima ili samo o isporuci: „Important steps” obuhvata dva carinska koraka i `Delivered`, ne i letove ni sortiranje. Peek ne može da kontaktira Xinghe Freight, GZYL ni prodavca umesto vas.

## Pitanja o praćenju Xinghe Freight pošiljki

### Šta je Xinghe Freight (星和货运)?

广州星和货运代理有限公司 (Guangzhou Xinghe Freight Forwarding), logistički špediter iz Guangdžoua osnovan 2014. godine koji obavlja pomorski, vazdušni i kopneni prevoz, brodsku agenturu i carinsku dokumentaciju. Njegovi brojevi pošiljki imaju 16 znakova: `GZXH`, deset cifara i `YQ`.

### Zašto moja Xinghe Freight pošiljka prikazuje GZYL praćenje?

Polje za praćenje na sajtu Xinghe-a direktno prosleđuje upite na GZYL-ov tragač, pa tekst koraka odgovara GZYL-ovom; Peek vodi pošiljku pod Xinghe Freight i čita taj tragač za vas.

### Ko dostavlja Xinghe Freight pošiljke u mojoj zemlji?

Ni sajt Xinghe-a ni tragač ne navode lokalnog dostavnog partnera (Peek može da preda pošiljku samo Swiss Post-u u Švajcarskoj i Lihtenštajnu, kada ga zapis Xinghe-a navede). Pitajte prodavca koji lokalni prevoznik dostavlja vašu pošiljku i za njegov broj za praćenje.

### Zašto Peek ne prikazuje praćenje (ili prikazuje manje koraka) za moj GZXH broj?

Ili tragač još nema zapis, ili sadrži korake upisane unapred — uključujući zakazani `Delivered` — koje Peek zadržava iza „Show them” umesto da ih računa kao skeniranja. Uporedite broj sa imejlom prodavca i javite se prodavcu ako se ništa ne ažurira posle nekoliko dana.

### Kako da kontaktiram Xinghe Freight?

Prvo pitajte prodavca ili platformu, jer je prodavac rezervisao pošiljku. Kineski sajt Xinghe-a (`xinghe-express.cn`) navodi 24-časovnu liniju 19924483103 (+86 199 2448 3103 iz inostranstva) i poslovni imejl 3975605292@qq.com, bez posebnog kanala za primaoce u inostranstvu.

:::sources
- [Xinghe Freight: 广州星和货运代理有限公司 (home page)](http://xinghe-express.cn/) – naziv kompanije, špediterske usluge, polje za praćenje koje otvara GZYL-ov tragač, dežurna linija i imejl
- [Xinghe Freight: 关于我们 (about)](http://xinghe-express.cn/about.html) – osnovana 2014, pomorski, vazdušni i kopneni prevoz, brodska agentura, carinska deklaracija
- [Xinghe Freight: 产品服务 (services)](http://xinghe-express.cn/services.html) – ponuđene usluge, ništa o pošiljkama za onlajn kupce
- [Xinghe Freight: 联系我们 (contact)](http://xinghe-express.cn/contact.html) – 24-časovna linija, imejl za poslovne upite i ponude, adresa navedena samo kao Guangdžou, javljanje pre posete, kontakt obrazac koji otvara imejl
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina od €3 po vrsti proizvoda za pošiljke do €150 od 1. jula 2026, naknada EU za obradu od €2 od 1. novembra 2026.
- [European Commission: Guidance on the €3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – naknada za obradu po stavci bez obzira na vrednost, definicija stavke
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, format broja GZXH…YQ, Xinghe čitan na GZYL-ovom tragaču, tekstovi koraka i faze, prijem u Hongkongu, kineski red, pekinško vreme, rasporedi upisani unapred, servisi za praćenje kao rezerva, odgovor tragača za nepoznat broj, predaja Swiss Post-u, šta Peek prikazuje, zadržava po strani i izostavlja
:::
