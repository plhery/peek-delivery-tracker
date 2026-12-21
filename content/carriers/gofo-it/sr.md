---
title: Praćenje GOFO Italy: GFIT brojevi, statusi i pritužbe
description: Pratite GOFO Italy (CIRRO Parcel Italy) paket: GFIT i CIIT brojevi, prevodi italijanskih statusa, propuštene dostave, EU pravilo od 30 dana i AGCOM.
slug: gofo-italy-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (naveden i kao CIRRO Parcel Italy, kojim upravlja GOFO Italia s.r.l.) domaća je dostavna mreža GOFO-a širom Italije. Pratite paket `GFIT` ili `CIIT` na italijanskom praćenju GOFO Expressa na gofo.com ili nalepite broj za praćenje u polje iznad. Ako još nemate broj, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## GOFO broj za praćenje: kako izgleda

Ovo su oblici koje Peek svrstava pod GOFO Italy, velikim ili malim slovima:

| Oblik | Izmišljeni primer |
| --- | --- |
| GFIT i 13 cifara | `GFIT4829105736284` |
| GFIT i 14 cifara | `GFIT48291057362848` |
| CIIT i 13 cifara | `CIIT4829105736284` |
| CIIT i 14 cifara | `CIIT48291057362841` |

Ostale mreže GOFO-a prate isti obrazac sa svojim kodom zemlje posle `GF` ili `CI`. Brojevi `GFFR` i `CIFR` pripadaju [GOFO France](carrier:gofo-fr), `GFNL` pripada GOFO Netherlands, a `GFES` pripada GOFO Spain. `GFUS` sa 14 cifara, `GF` sa samo 13 ili `CR` sa 12 pripadaju [GOFO Expressu](carrier:gofo) u Sjedinjenim Državama, zasebnoj mreži, a `GFCA` sa 14 cifara pripada [GOFO Canada](carrier:gofo-ca). Broj koji počinje sa `GFIT`, ali ima 12 ili 15 cifara, Peek ne svrstava pod GOFO Italy: proverite da li ima grešku u kucanju. Više o razlikovanju oblika: [formati brojeva za praćenje](guide:tracking-number-formats).

## GOFO statusi praćenja: šta znače italijanske reči

Peek čita italijansko praćenje GOFO-a, pa se skeniranja prikazuju na italijanskom jeziku GOFO-a bez obzira na vaš jezik. Uobičajeni statusi redosledom kojim ih paket prolazi:

| Reči GOFO-a | Šta to znači za vas |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Pošiljalac priprema paket i uskoro će ga predati GOFO-u. |
| `Registrato presso il centro di trasferimento` | Skenirano pri ulasku u transferni centar GOFO-a. |
| `Il pacco ha lasciato il centro di smistamento` | Napustio je sortirni centar GOFO-a. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Stigao je u regionalni pogon GOFO-a za vaše područje. |
| `Preparazione alla consegna` | Priprema se u depou pre nego što kurir krene. |
| `Il corriere è fuori per la consegna` | Na dostavi sa kurirom. |
| `Consegna fallita, tipo:Destinatario assente` | Nije dostavljeno: nikoga nije bilo kod kuće. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nije dostavljeno: adresa je pogrešna. |
| `Il pacco è stato restituito al centro di smistamento` | Vraćeno u sortirni centar GOFO-a posle neuspele dostave. |
| `Consegnato` | Dostavljeno. |

Dva reda često zbunjuju. Dok posle prvog ne usledi skeniranje, GOFO nema paket i Peek ga prikazuje kao „Label created”. A `Il pacco è stato restituito al centro di smistamento` ne znači da se paket vraća u prodavnicu: vratio se u sortirni centar GOFO-a i Peek ga prikazuje kao „Needs attention”. Dostava se na svakom jeziku prikazuje samo kao `Consegnato`: sopstveni red dostave GOFO-a može sadržati više, uključujući podatke o primaocu, koje Peek izostavlja.

Praćenje GOFO-a takođe razvrstava pakete u šire kategorije. `Avviso` je problem koji je GOFO označio, a Peek ga prikazuje kao „Needs attention”; samo po sebi to ne znači da je dostava pokušana. `Restituito` je paket koji se vraća pošiljaocu, prikazan kao „Returned to sender”.

Ako je [YunExpress](carrier:yunexpress) predao vaš paket GOFO Italyju, sopstveno praćenje YunExpressa može prenositi skeniranja GOFO-a na engleskom: `Preparing for delivery` u depou pre nego što kurir krene i `Package departed from sorting center` uz italijansko `Il pacco ha lasciato il centro di smistamento`.

## GOFO paket kasni, propuštena dostava, izgubljen ili oštećen

**Ne pomera se.** Peek nastavlja da pita GOFO. Ako prođu četiri dana bez novog skeniranja pre nego što je paket na dostavi, stranica paketa u Peeku to navodi i vodi na stranicu pomoći GOFO Italy („Get help from GOFO Italy”). Ako se prikazuje samo red o pripremi pošiljaoca, stranica umesto toga od sledećeg dana navodi „The sender hasn’t handed it to GOFO Italy yet.”. Pogledajte i [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Propuštena dostava.** Posle `Consegna fallita, tipo:Destinatario assente` ili `Consegna fallita, tipo:L'indirizzo è errato` Peek prikazuje „Delivery attempted”, kao i posle neuspelog pokušaja sa bilo kojim drugim razlogom iza `tipo:`. Šta sledi zavisi od GOFO-a: pogledajte [propuštene dostave](guide:missed-delivery) da znate šta da proverite.

**Kasni.** Prema potrošačkim pravilima EU prodavnica mora da dostavi u roku od 30 dana osim ako niste ugovorili drugi rok. Ako to ne učini, dajte joj dodatni razumni rok; ako prođe i taj, možete otkazati porudžbinu i dobiti povraćaj novca.

**Označeno `Consegnato`, ali paketa nema.** Prodavnica odgovara za dostavu vaše porudžbine: na prodavnici je da kontaktira kurira i dokaže da je paket dostavljen, a ako ne može, da ponovo pošalje artikal ili vam vrati novac. Šta najpre proveriti oko doma pogledajte u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Oštećeno.** Prodavnica odgovara za svako oštećenje od otpreme dok ne primite paket, pa ga pregledajte pred kurirom kad god možete. Ako je kutija vidljivo oštećena, italijanski poštanski regulator AGCOM navodi da možete da je odbijete ili preuzmete sa rezervom. Više u [oštećeni paketi](guide:damaged-parcel).

## Kako podneti pritužbu na dostavu GOFO Italy

Počnite od prodavnice koja je poslala paket, pošto ona odgovara za dostavu. Za pritužbu protiv samog kurira AGCOM, italijanski regulator komunikacija, propisuje jedan put za poštanske operatore, a paketi do 31,5 kg računaju se kao poštanski:

1. Pošaljite operatoru pisanu pritužbu na formularu sa njegovog veb-sajta ili na formularu koji zatražite mejlom. Mora da odgovori u roku od 45 dana.
2. Ako vas odgovor ne zadovolji ili ga ne dobijete u roku od 45 dana, zatražite od operatora mirenje (conciliation). Završava se u roku od 60 dana.
3. Ako ni to ne uspe, imate 90 dana da zatražite od AGCOM-a rešavanje spora pomoću njegovog formulara Formulario CP. AGCOM odlučuje u roku od 150 dana, a njegova odluka je obavezujuća za obe strane.

AGCOM može naložiti povraćaj novca ili naknade predviđene pravilima, ali ne i naknadu štete; za to, kao i u bilo kom trenutku, možete umesto toga ići na sud. Ako operator ne odgovori na vašu pritužbu ili zahtev za mirenje, prijavite ga na AGCOM-ovom Portale delle segnalazioni. Kontaktni centar AGCOM-a odgovara od ponedeljka do petka, od 10:00 do 14:00, na 800.185060 sa fiksne linije ili 081.750750 sa mobilnog ili iz inostranstva.

## Korisnička služba GOFO Italy

Stranica pomoći GOFO Italy nalazi se na njegovom italijanskom sajtu gofo.com, a Peek na nju vodi kao „Get help from GOFO Italy” kada prođu četiri dana bez novog skeniranja nakon što GOFO primi paket, a pre nego što je na dostavi. Kompanija koja stoji iza njega, GOFO Italia s.r.l., ima sedište na adresi Via Juan Manuel Fangio 11, 20045 Lainate (MI). Pripremite broj `GFIT` ili `CIIT` i broj vaše porudžbine.

## Praćenje paketa GOFO Italy uz Peek

[Peek](/) sam prepoznaje brojeve `GFIT` i `CIIT`. Možete nalepiti i link sa italijanske stranice za praćenje GOFO-a (na gofo.com ili gofoexpress.it, sa `id=` i brojem).

Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, Peek čita italijansko praćenje GOFO-a do svakih 10 minuta, i do svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada GOFO skenira paket na dostavu, dokle god sopstveno praćenje GOFO-a odgovara (samo putem servisa za praćenje na sat vremena, svaka 3 sata posle dana bez novosti i do svakih 15 minuta tog dana); inače na sat vremena. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”), Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, istoriju sa mestom koje GOFO navodi za svako skeniranje, vreme dostave i ta mesta na mapi, i može da vas obaveštava o svakom skeniranju, samo o važnim koracima ili samo na dan dostave. Gde GOFO navede samo šifru depoa ili državu, skeniranje ne prikazuje mesto. Dok GOFO ne prikaže prvo skeniranje, Peek prikazuje „Waiting for GOFO Italy” i nastavlja da pita umesto da broj odmah nazove nepoznatim. Ako GOFO ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link. Ako GOFO navodi pošiljku ali je još nije skenirao, poznaje broj: Peek nastavlja da proverava i prikazuje „Waiting for GOFO Italy”, bez zahteva da proverite broj. Peek prikazuje očekivani datum dostave GOFO-a sve dok paket nije na dostavi, dostavljen, vraćen ili na mestu za preuzimanje; ne prikazuje težinu i izostavlja fotografije dostave i obaveštenja GOFO-a. Ne može umesto vas da kontaktira GOFO ni prodavnicu.

## Pitanja o praćenju GOFO-a

### Kako pratiti paket GOFO Italy sa brojem GFIT ili CIIT?

Nalepite svoj broj `GFIT` ili `CIIT` (13 ili 14 cifara) u polje iznad ili ga unesite na gofo.com. Peek prikazuje fazu dostave zadržavajući italijanske redove skeniranja GOFO-a — na primer, `Il corriere è fuori per la consegna` znači na dostavi sa kurirom.

### Da li je GOFO Express Italy isto što i CIRRO Parcel Italy?

Da, za praćenje u Italiji: Peekov spisak kurira indeksira GOFO Italy pod alternativnim nazivom CIRRO Parcel Italy. Nalepnica koja pominje samo „Cirro” može pripadati i francuskoj ili holandskoj mreži GOFO-a.

### Šta znači „Il pacco è stato restituito al centro di smistamento”?

Znači da se paket vratio u sortirni centar GOFO-a posle neuspelog pokušaja dostave (poput `Destinatario assente`), a ne da se već vraća u prodavnicu. Peek ga označava kao „Needs attention”, dok `Restituito` znači povrat pošiljaocu.

### Da li je GOFO Italy legitiman kurir?

Italijanska kompanija GOFO-a je GOFO Italia s.r.l., registrovana u Lainateu (Milano). U odluci Determina n. 12/26/DSP (2. septembra 2026.) poštanski regulator AGCOM zabeležio je tri navodna kršenja saopštena 17. juna 2026.; GOFO je priznao i platio smanjene kazne za optužbe oko povelje usluga i postupka rešavanja sporova, dok je optužbu oko ovlašćenja osporio.

### Šta mogu da uradim ako moj paket GOFO Italy kasni, oštećen je ili izgubljen?

Počnite od prodavnice: prema pravilima EU mora da dostavi u roku od 30 dana osim ako je drugačije dogovoreno i da dokaže dostavu ako paket označen `Consegnato` nikad nije stigao. Protiv samog kurira (za pakete do 31,5 kg) pošaljite pisanu pritužbu (rok odgovora 45 dana), zatim mirenje (60 dana) i AGCOM-ov Formulario CP (90 dana), ili pozovite AGCOM na 800.185060 / 081.750750. Više u [izgubljeni paketi](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sedište u Lainateu, postupak AGCOM-a iz 2026. i kazna plaćena u smanjenom iznosu (2. septembra 2026.)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – pritužba u roku od 45 dana, mirenje u roku od 60, Formulario CP u roku od 90, paketi do 31,5 kg, oštećeni paketi, kontaktni centar
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – dostava u roku od 30 dana, dodatni rok, oštećenje do prijema
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – prodavnica dokazuje dostavu, provera paketa pri dostavi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, linkovi, italijanski tekstovi i kategorije skeniranja, engleski prenosi YunExpressa, CIRRO Parcel Italy, šta Peek prikazuje i izostavlja
:::
