---
title: Praćenje GOFO France: brojevi GFFR, statusi i pomoć
description: Pratite GOFO pošiljku u Francuskoj: kako izgledaju brojevi GFFR i CIFR, što znače francuski statusi GOFO-a i kome se javiti kod kašnjenja ili gubitka.
slug: gofo-france-pracenje-posiljke
published: 2026-10-11
updated: 2026-11-20
---

GOFO France je francuska mreža GOFO-a, paketnog dostavljača s mrežama u više zemalja, i dostavlja pošiljke unutar Francuske. Popis dostavljača u Peeku poznaje ga i kao CIRRO Parcel France. Njegovi brojevi za praćenje počinju s `GFFR` ili `CIFR`: pratite broj na francuskoj stranici za praćenje GOFO-a, na gofo.com ili ga zalijepite u polje iznad. Još nemate broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## GOFO broj za praćenje: kako izgleda

Ovo su oblici koje Peek svrstava pod GOFO France, velikim ili malim slovima:

| Oblik | Izmišljeni primjer |
| --- | --- |
| GFFR i 13 znamenki | `GFFR1234567890123` |
| GFFR i 14 znamenki | `GFFR48291736058418` |
| CIFR i 13 znamenki | `CIFR1234567890123` |
| CIFR i 14 znamenki | `CIFR12345678901234` |

Vlastita referenca trgovine može zamijeniti broj: `PK` i 20 znamenki, katkad zapisano sa crticama, kao `PK-1234567890123456789-0` (izmišljeni primjer). Praćenje GOFO Francea odgovara i na te reference, a GOFO ih čuva uz vlastiti tovarni list `GFFR` ili `CIFR`.

Ostale mreže GOFO-a prate isti obrazac s vlastitim kodom zemlje iza `GF` ili `CI`. Brojevi `GFIT` ili `CIIT` pripadaju [GOFO Italyju](carrier:gofo-it), `GFNL` ili `CINL` GOFO Netherlandsu, a `GFES` ili `CIES` GOFO Spainu. `GFUS` s 14 znamenki, `GF` sa samo 13 ili `CR` s 12 pripadaju [GOFO Expressu](carrier:gofo) u Sjedinjenim Državama, zasebnoj mreži, a `GFCA` s 14 znamenki [GOFO Canadi](carrier:gofo-ca). Nijedan od njih nije broj GOFO Francea. Više o razlikovanju oblika: [formati brojeva za praćenje](guide:tracking-number-formats).

## Statusi praćenja GOFO-a: što znače francuske riječi

Peek čita francusko praćenje GOFO-a, pa se skeniranja prikazuju francuskim riječima GOFO-a bez obzira na vaš jezik. Uobičajeni statusi redoslijedom kojim pošiljka prolazi kroz njih:

| GOFO navodi | Što to znači za vas |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Trgovina priprema pošiljku; GOFO ju još nema. |
| `Expédition en transit vers GOFO` | Na putu prema GOFO-u, koji ju još nije zaprimio. |
| `Arrivé au site de prise en charge` | Na prijamnom mjestu GOFO-a: prvo vlastito skeniranje GOFO-a. |
| `Votre colis a été pris en charge au centre de tri` | Skenirano u sortirnom centru GOFO-a. |
| `Colis en cours d'acheminement` | Kreće se između pogona GOFO-a. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | U regionalnoj poslovnici GOFO-a za vaše područje, koja ju dostavlja. |
| `Le chauffeur est en route pour la livraison` | Na dostavi s vozačem. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Nije dostavljeno: nikoga nije bilo kod kuće. |
| `Livré` | Dostavljeno. |

Prva dva retka često zbunjuju ljude: dok se ne pojavi `Arrivé au site de prise en charge` ili skeniranje sortirnog centra, GOFO nema pošiljku i Peek ju prikazuje kao „Label created“. Dostava se na svakom jeziku prikazuje samo kao `Livré`: vlastiti redak dostave GOFO-a može sadržavati više, uključujući podatke o primatelju koje Peek izostavlja.

Praćenje GOFO-a razvrstava pošiljke i u široke kategorije. `Alerte` je problem koji je GOFO označio, a Peek ga prikazuje kao „Needs attention“; samo po sebi to ne znači da je pokušana dostava. `Retourné` je pošiljka koja se vraća pošiljatelju, prikazana kao „Returned to sender“.

## GOFO pošiljka kasni, propuštena je, izgubljena ili oštećena

**Koliko traje?** GOFO navodi da se pošiljka obično dostavlja za tri do pet radnih dana nakon dolaska u Francusku te jedan do dva radna dana nakon što praćenje prikaže „En cours de livraison“ (GOFO-ov izraz, ne status Peeka); GOFO ne može dati točno vrijeme dostave. Pošiljka izvan EU-a prvo mora proći carinu: dok nije zavedena u skladištu GOFO-a, njezino se praćenje možda neće pomicati. Za carine, PDV i naknadu za obradu od 2 € po vrsti proizvoda koja vrijedi od 1. studenoga 2026., pogledajte [pošiljke zadržane na carini](guide:customs).

**Ne pomiče se.** Peek nastavlja pitati GOFO. Ako prođu četiri dana bez novog skeniranja prije nego što pošiljka krene na dostavu, stranica pošiljke u Peeku to navodi i vodi na stranicu za pomoć GOFO Francea („Get help from GOFO France“). Ako se vidi samo `Votre colis est en cours de préparation par l'expéditeur` ili `Expédition en transit vers GOFO`, stranica od sljedećeg dana umjesto toga piše „The sender hasn’t handed it to GOFO France yet.“ GOFO traži da ga kontaktirate ako se u Francuskoj ili EU-u ništa ne mijenja dulje od pet radnih dana. Pogledajte i [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Propuštena dostava.** Nakon `Échec de la livraison, motif : Le destinataire n'est pas chez lui` Peek prikazuje „Delivery attempted“; neuspjeli pokušaj s drugim razlogom iza `motif :` prikazuje se kao „Needs attention“. GOFO obavlja do tri pokušaja dostave; ako ne uspiju, čuva pošiljku u svom skladištu 14 dana: kontaktirajte ga u tom roku da dogovorite novu dostavu ili se pošiljka vraća pošiljatelju. GOFO ne nudi mjesto preuzimanja, promjenu datuma dostave ni povrat na zahtjev: da biste vratili pošiljku koju više ne želite, obratite se trgovini. Kada niste kod kuće, vozač može ostaviti pošiljku i u vašem poštanskom sandučiću ili kod susjeda: javite GOFO-u unaprijed ako to ne želite. Za promjenu adrese upotrijebite obrazac poslan s adrese cs@fr.gofo.com prije nego što se pošiljka preda vozaču; ako ga niste dobili ili je poveznica istekla, brzo kontaktirajte GOFO. Pogledajte [propuštena dostava](guide:missed-delivery) za ono što treba provjeriti.

**Kašnjenje.** Prema potrošačkim pravilima EU-a trgovina mora dostaviti u roku od 30 dana osim ako ste dogovorili drugi rok. Ako to ne učini, dajte joj dodatan, razuman rok; ako i taj istekne, možete otkazati narudžbu i dobiti povrat novca.

**Označeno `Livré`, ali je nema.** Prvo pogledajte dokaz o dostavi na stranici za praćenje GOFO-a: ondje piše gdje je pošiljka ostavljena, ponekad i uz fotografiju (Peek ju ne prikazuje). Provjerite poštanski sandučić, pitajte susjede ili domara zgrade, a zatim to brzo prijavite GOFO-u; fotografije vanjskog dijela i ulaza vaše kuće ili zgrade mogu ubrzati istragu, ali nisu obvezne. Trgovina odgovara za dostavu vaše narudžbe: na trgovini je da kontaktira dostavljača i dokaže da je pošiljka dostavljena, a ako ne može, da ponovno pošalje artikl ili vam vrati novac. Više u [dostavljeno ali nije zaprimljeno](guide:delivered-not-received).

**Oštećeno.** Trgovina je odgovorna za svaku štetu od slanja do trenutka kada primite pošiljku, čak i ako se dogodila u prijevozu. Kada možete, provjerite pošiljku pred vozačem. Više u [oštećene pošiljke](guide:damaged-parcel).

## Korisnička podrška GOFO Francea

Stranica za pomoć GOFO Francea nalazi se na njegovoj francuskoj web-lokaciji gofo.com, a Peek povezuje na nju kao „Get help from GOFO France“ kada pošiljka koja je već kod GOFO-a ostane četiri dana bez novog skeniranja prije nego što krene na dostavu. Dana 10. studenoga 2026. primateljima je nudila:

- **Telefon:** +33 9 70 70 90 65, od ponedjeljka do petka 9:00 – 18:00, osim državnih praznika;
- **E-pošta:** cs@fr.gofo.com.

Kontaktirajte GOFO oko same dostave: dokaza o dostavi, novog pokušaja, adrese. Za kasnu, izgubljenu ili oštećenu narudžbu počnite od trgovine koja ju je poslala jer trgovina odgovara za dostavu. Pripremite svoj broj `GFFR` ili `CIFR` i broj narudžbe.

## Praćenje GOFO France pošiljke pomoću Peeka

[Peek](/) samostalno prepoznaje brojeve `GFFR` i `CIFR`. Možete zalijepiti i poveznicu s francuske stranice za praćenje GOFO-a (na gofo.com ili gofoexpress.fr, s `id=` i brojem). Radi i referenca `PK`: Peek pita GOFO France za nju i navodi dostavljača čim GOFO prepozna broj.

Dok imate pošiljku otvorenu ili na dan njezine dostave s uključenim obavijestima, Peek čita francusko praćenje GOFO-a do svakih 10 minuta, a do svake 2 minute od 6:00 po lokalnom vremenu na dan kada GOFO skenira pošiljku za izlazak na dostavu, dok god odgovara vlastiti sustav praćenja GOFO-a (samo putem servisa za praćenje svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače svakih sat vremena. Nakon dva dana bez novosti (12 sati dok pošiljka još pokazuje „Label created“ ili „Received by carrier“) Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, povijest s mjestom koje GOFO navodi za svako skeniranje, vrijeme dostave i ta mjesta na karti te vas može obavještavati o svakom skeniranju, samo o važnim koracima ili samo na dan dostave. Ondje gdje GOFO navodi samo kod depoa ili zemlju, skeniranje ne prikazuje mjesto. GOFO daje lokalno vrijeme svakog skeniranja, a Peek ga pretvara u vašu vremensku zonu; na peektracker.com te u aplikacijama za iPhone i Android zadnji redak ispod povijesti navodi je („Times are in your time zone: …“). Dok GOFO ne navede prvo skeniranje, Peek prikazuje „Waiting for GOFO France“ i nastavlja pitati umjesto da broj odmah nazove nepoznatim. Ako GOFO ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica. Ako GOFO navodi pošiljku ali ju još nije skenirao, poznaje broj: Peek nastavlja provjeravati i prikazuje „Waiting for GOFO France“, bez zahtjeva da provjerite broj. Peek prikazuje očekivani datum dostave GOFO-a dok pošiljka ne krene na dostavu, ne bude dostavljena, vraćena ili na mjestu preuzimanja; ne prikazuje masu i izostavlja fotografije dostave te obavijesti GOFO-a. Ne može umjesto vas kontaktirati GOFO ni trgovinu.

## Pitanja o GOFO praćenju

### Što znači „Expédition en transit vers GOFO“?

Pošiljka je na putu prema GOFO-u, koji ju još nije zaprimio. Slijedi prvo vlastito skeniranje GOFO-a: `Arrivé au site de prise en charge` ili `Votre colis a été pris en charge au centre de tri`. Dotad Peek prikazuje pošiljku kao „Label created“.

### Je li GOFO pouzdan?

Da. GOFO FRANCE je francusko društvo SAS upisano u INSEE-jev registar Sirene pod brojem Siren 978 559 839, aktivno od svibnja 2023., sa sjedištem u Marly-la-Villeu (Val-d'Oise).

### Je li GOFO isto što i CIRRO Parcel?

U Francuskoj u svrhu praćenja da: popis dostavljača u Peeku daje GOFO Franceu drugi naziv CIRRO Parcel France. Sustav praćenja koji navodi samo „Cirro“ može označavati francusku, talijansku ili nizozemsku mrežu GOFO-a ili Cirrovu vlastitu prekograničnu liniju koja pošiljke predaje nacionalnim poštama pod njihovim brojevima.

### Što mogu učiniti ako je moja GOFO pošiljka izgubljena?

Kontaktirajte trgovinu. Prema pravilima EU-a ona odgovara za dostavu dok pošiljka ne stigne do vas, pa ako ne može dokazati dostavu, mora ponovno poslati artikl ili vam vratiti novac. Više u [izgubljene pošiljke](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-pošta, radno vrijeme; FAQ (na francuskom): rokovi dostave, „En cours de livraison“, bez točnog vremena, carinjenje, praćenje se ne pomiče, pokušaji, skladište, poštanski sandučić ili susjed, bez mjesta preuzimanja, promjene datuma ili povrata, obrazac za adresu i istekla poveznica, dokaz o dostavi, fotografije za istragu
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada za obradu od 2 € od 1. studenoga 2026.
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, aktivno od 26. svibnja 2023., sjedište u Marly-la-Villeu
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – dostava u roku od 30 dana, dodatni rok, šteta do primitka
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – trgovina dokazuje dostavu, provjera pošiljke pri dostavi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, PK reference, poveznice, francuski tekstovi skeniranja i kategorije, CIRRO Parcel France, što Peek prikazuje i izostavlja
:::
