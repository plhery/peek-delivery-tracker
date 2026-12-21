---
title: Praćenje GOFO France: brojevi GFFR, statusi i pomoć
description: Pratite GOFO pošiljku u Francuskoj: kako izgledaju brojevi GFFR i CIFR, šta znače francuski statusi GOFO-a i kome se javiti kod kašnjenja ili gubitka.
slug: gofo-france-pracenje-posiljke
published: 2026-10-11
updated: 2026-11-20
---

GOFO France je francuska mreža GOFO-a, paketnog prevoznika sa mrežama u više zemalja, i isporučuje pošiljke unutar Francuske. Spisak kurira u Peeku poznaje ga i kao CIRRO Parcel France. Njegovi brojevi za praćenje počinju sa `GFFR` ili `CIFR`: pratite broj na francuskoj stranici za praćenje GOFO-a, na gofo.com ili ga nalepite u polje iznad. Još nemate broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## GOFO broj za praćenje: kako izgleda

Ovo su oblici koje Peek svrstava pod GOFO France, velikim ili malim slovima:

| Oblik | Izmišljeni primer |
| --- | --- |
| GFFR i 13 cifara | `GFFR1234567890123` |
| GFFR i 14 cifara | `GFFR48291736058418` |
| CIFR i 13 cifara | `CIFR1234567890123` |
| CIFR i 14 cifara | `CIFR12345678901234` |

Sopstvena referenca prodavnice može da zameni broj: `PK` i 20 cifara, ponekad zapisano sa crticama, kao `PK-1234567890123456789-0` (izmišljeni primer). Praćenje GOFO Francea odgovara i na te reference, a GOFO ih čuva pored sopstvenog tovarnog lista `GFFR` ili `CIFR`.

Ostale mreže GOFO-a prate isti obrazac sa sopstvenim kodom zemlje posle `GF` ili `CI`. Brojevi `GFIT` ili `CIIT` pripadaju [GOFO Italyju](carrier:gofo-it), `GFNL` ili `CINL` GOFO Netherlandsu, a `GFES` ili `CIES` GOFO Spainu. `GFUS` sa 14 cifara, `GF` sa samo 13 ili `CR` sa 12 pripadaju [GOFO Expressu](carrier:gofo) u Sjedinjenim Državama, zasebnoj mreži, a `GFCA` sa 14 cifara [GOFO Canadi](carrier:gofo-ca). Nijedan od ovih nije broj GOFO Francea. Više o razlikovanju oblika: [formati brojeva za praćenje](guide:tracking-number-formats).

## Statusi praćenja GOFO-a: šta znače francuske reči

Peek čita francusko praćenje GOFO-a, pa se skeniranja prikazuju francuskim tekstom GOFO-a bez obzira na vaš jezik. Uobičajeni statusi redosledom kojim pošiljka prolazi kroz njih:

| GOFO navodi | Šta to znači za vas |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Prodavnica priprema pošiljku; GOFO je još nema. |
| `Expédition en transit vers GOFO` | Na putu ka GOFO-u, koji je još nije primio. |
| `Arrivé au site de prise en charge` | Na prijemnoj tački GOFO-a: prvo sopstveno skeniranje GOFO-a. |
| `Votre colis a été pris en charge au centre de tri` | Skenirano u sortirnom centru GOFO-a. |
| `Colis en cours d'acheminement` | Kreće se između pogona GOFO-a. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | U regionalnoj poslovnici GOFO-a za vaše područje, koja je isporučuje. |
| `Le chauffeur est en route pour la livraison` | Na isporuci sa vozačem. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Nije isporučeno: nikoga nije bilo kod kuće. |
| `Livré` | Isporučeno. |

Prva dva reda često zbunjuju ljude: dok se ne pojavi `Arrivé au site de prise en charge` ili skeniranje sortirnog centra, GOFO nema pošiljku i Peek je prikazuje kao „Label created”. Isporuka se na svakom jeziku prikazuje samo kao `Livré`: sopstveni red isporuke GOFO-a može da sadrži više, uključujući podatke o primaocu koje Peek izostavlja.

Praćenje GOFO-a razvrstava pošiljke i u široke kategorije. `Alerte` je problem koji je GOFO označio, a Peek ga prikazuje kao „Needs attention”; samo po sebi to ne znači da je pokušana isporuka. `Retourné` je pošiljka koja se vraća pošiljaocu, prikazana kao „Returned to sender”.

## GOFO pošiljka kasni, propuštena je, izgubljena ili oštećena

**Koliko traje?** GOFO navodi da se pošiljka obično isporučuje za tri do pet radnih dana nakon dolaska u Francusku i jedan do dva radna dana pošto praćenje pokaže „En cours de livraison” (GOFO-ov izraz, ne status Peeka); GOFO ne može da da tačno vreme isporuke. Pošiljka iz zemalja van EU prvo mora da prođe carinu: dok nije zavedena u skladištu GOFO-a, njeno praćenje se možda neće pomerati. Za carine, PDV i naknadu za obradu od 2 € po vrsti proizvoda koja važi od 1. novembra 2026., pogledajte [pošiljke zadržane na carini](guide:customs).

**Ne pomera se.** Peek nastavlja da pita GOFO. Ako prođu četiri dana bez novog skeniranja pre nego što pošiljka krene na isporuku, stranica pošiljke u Peeku to navodi i vodi na stranicu za pomoć GOFO Francea („Get help from GOFO France”). Ako se vidi samo `Votre colis est en cours de préparation par l'expéditeur` ili `Expédition en transit vers GOFO`, stranica od sledećeg dana umesto toga piše „The sender hasn’t handed it to GOFO France yet.” GOFO traži da ga kontaktirate ako se u Francuskoj ili EU ništa ne menja duže od pet radnih dana. Pogledajte i [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Propuštena isporuka.** Posle `Échec de la livraison, motif : Le destinataire n'est pas chez lui` Peek prikazuje „Delivery attempted”; neuspešan pokušaj sa drugim razlogom posle `motif :` prikazuje se kao „Needs attention”. GOFO obavlja do tri pokušaja isporuke; ako ne uspeju, čuva pošiljku u svom skladištu 14 dana: kontaktirajte ga u tom roku da dogovorite novu isporuku, ili se pošiljka vraća pošiljaocu. GOFO ne nudi tačku preuzimanja, promenu datuma isporuke niti povraćaj na zahtev: da biste vratili pošiljku koju više ne želite, obratite se prodavnici. Kada niste kod kuće, vozač može da ostavi pošiljku i u vašem poštanskom sandučetu ili kod komšije: javite GOFO-u unapred ako to ne želite. Za promenu adrese koristite obrazac poslat sa adrese cs@fr.gofo.com pre nego što pošiljka bude predata vozaču; ako ga niste dobili ili je link istekao, brzo kontaktirajte GOFO. Pogledajte [propuštena isporuka](guide:missed-delivery) za ono što treba proveriti.

**Kašnjenje.** Prema potrošačkim pravilima EU, prodavnica mora da isporuči u roku od 30 dana osim ako ste se dogovorili za drugo vreme. Ako to ne uradi, dajte joj dodatni, razuman rok; ako i taj istekne, možete da otkažete porudžbinu i dobijete novac nazad.

**Označeno `Livré`, ali je nema.** Prvo pogledajte dokaz o isporuci na stranici za praćenje GOFO-a: tamo piše gde je pošiljka ostavljena, ponekad i sa fotografijom (Peek je ne prikazuje). Proverite poštansko sanduče, pitajte komšije ili domara zgrade, a zatim to brzo prijavite GOFO-u; fotografije spoljašnjosti i ulaza vaše kuće ili zgrade mogu da ubrzaju istragu, ali nisu obavezne. Prodavnica je odgovorna za isporuku vaše porudžbine: na prodavnici je da kontaktira kurira i dokaže da je pošiljka isporučena, a ako ne može, da pošalje artikal ponovo ili vam vrati novac. Više u [isporučeno, ali nije primljeno](guide:delivered-not-received).

**Oštećeno.** Prodavnica je odgovorna za svaku štetu od slanja do trenutka kada primite pošiljku, čak i ako se dogodila u prevozu. Kada možete, proverite pošiljku pred vozačem. Više u [oštećene pošiljke](guide:damaged-parcel).

## Korisnička podrška GOFO Francea

Stranica za pomoć GOFO Francea nalazi se na njegovom francuskom sajtu gofo.com, a Peek povezuje na nju kao „Get help from GOFO France” kada pošiljka koja je već kod GOFO-a ostane četiri dana bez novog skeniranja pre nego što krene na isporuku. Dana 10. novembra 2026. primaocima je nudila:

- **Telefon:** +33 9 70 70 90 65, od ponedeljka do petka 9:00 – 18:00, osim državnih praznika;
- **Imejl:** cs@fr.gofo.com.

Kontaktirajte GOFO oko same isporuke: dokaza o isporuci, novog pokušaja, adrese. Za kasnu, izgubljenu ili oštećenu porudžbinu počnite od prodavnice koja ju je poslala, pošto prodavnica odgovara za isporuku. Pripremite svoj broj `GFFR` ili `CIFR` i broj porudžbine.

## Praćenje GOFO France pošiljke pomoću Peeka

[Peek](/) samostalno prepoznaje brojeve `GFFR` i `CIFR`. Možete da nalepite i link sa francuske stranice za praćenje GOFO-a (na gofo.com ili gofoexpress.fr, sa `id=` i brojem). Radi i referenca `PK`: Peek pita GOFO France za nju i navodi kurira čim GOFO prepozna broj.

Dok imate pošiljku otvorenu ili na dan njene isporuke sa uključenim obaveštenjima, Peek čita francusko praćenje GOFO-a do svakih 10 minuta, a do svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada GOFO skenira pošiljku za izlazak na isporuku, dok god odgovara sopstveni traker GOFO-a (samo putem servisa za praćenje na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače na sat vremena. Posle dva dana bez vesti (12 sati dok pošiljka još pokazuje „Label created” ili „Received by carrier”) Peek proverava na svakih sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, istoriju sa mestom koje GOFO navodi za svako skeniranje, vreme isporuke i ta mesta na mapi, i može da vas obaveštava o svakom skeniranju, samo o važnim koracima ili samo na dan isporuke. Tamo gde GOFO navodi samo kod depoa ili zemlju, skeniranje ne prikazuje mesto. GOFO daje lokalno vreme svakog skeniranja, a Peek ga pretvara u vašu vremensku zonu; na peektracker.com i u aplikacijama za iPhone i Android poslednji red ispod istorije je navodi („Times are in your time zone: …”). Dok GOFO ne navede prvo skeniranje, Peek prikazuje „Waiting for GOFO France” i nastavlja da pita umesto da broj odmah nazove nepoznatim. Ako GOFO ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link. Ako GOFO navodi pošiljku ali je još nije skenirao, poznaje broj: Peek nastavlja da proverava i prikazuje „Waiting for GOFO France”, bez zahteva da proverite broj. Peek prikazuje očekivani datum isporuke GOFO-a dok pošiljka ne krene na isporuku, ne bude isporučena, vraćena ili na tački preuzimanja; ne prikazuje težinu i izostavlja fotografije isporuke i obaveštenja GOFO-a. Ne može umesto vas da kontaktira GOFO niti prodavnicu.

## Pitanja o praćenju GOFO-a

### Šta znači „Expédition en transit vers GOFO”?

Pošiljka je na putu ka GOFO-u, koji je još nije primio. Sledi prvo sopstveno skeniranje GOFO-a: `Arrivé au site de prise en charge` ili `Votre colis a été pris en charge au centre de tri`. Dotad Peek prikazuje pošiljku kao „Label created”.

### Da li je GOFO pouzdan?

Da. GOFO FRANCE je francusko društvo SAS upisano u INSEE-jev registar Sirene pod brojem Siren 978 559 839, aktivno od maja 2023., sa sedištem u Marly-la-Villeu (Val-d'Oise).

### Da li je GOFO isto što i CIRRO Parcel?

U Francuskoj za svrhe praćenja da: spisak kurira u Peeku daje GOFO Franceu drugi naziv CIRRO Parcel France. Traker koji navodi samo „Cirro” može da označava francusku, italijansku ili holandsku mrežu GOFO-a, ili Cirrovu sopstvenu prekograničnu liniju, koja pošiljke predaje nacionalnim poštama pod njihovim brojevima.

### Šta mogu da uradim ako je moja GOFO pošiljka izgubljena?

Kontaktirajte prodavnicu. Prema pravilima EU ona odgovara za isporuku dok pošiljka ne stigne do vas, pa ako ne može da dokaže isporuku, mora ponovo da pošalje artikal ili da vam vrati novac. Više u [izgubljene pošiljke](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, imejl, radno vreme; FAQ (na francuskom): rokovi isporuke, „En cours de livraison”, bez tačnog vremena, carinjenje, praćenje se ne pomera, pokušaji, skladište, poštansko sanduče ili komšija, bez tačke preuzimanja, promene datuma ili povraćaja, obrazac za adresu i istekao link, dokaz o isporuci, fotografije za istragu
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada za obradu od 2 € od 1. novembra 2026.
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, aktivno od 26. maja 2023., sedište u Marly-la-Villeu
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – isporuka u roku od 30 dana, dodatni rok, šteta do prijema
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – prodavnica dokazuje isporuku, provera pošiljke pri isporuci
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, PK reference, linkovi, francuski tekstovi skeniranja i kategorije, CIRRO Parcel France, šta Peek prikazuje i izostavlja
:::
