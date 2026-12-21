---
title: Praćenje GOFO Italy: GFIT brojevi, statusi i pritužbe
description: Pratite GOFO Italy (CIRRO Parcel Italy) paket: GFIT i CIIT brojevi, prijevodi talijanskih statusa, propuštene dostave, EU pravilo od 30 dana i AGCOM.
slug: gofo-italy-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (također naveden kao CIRRO Parcel Italy, kojim upravlja GOFO Italia s.r.l.) domaća je dostavna mreža GOFO-a diljem Italije. Pratite paket `GFIT` ili `CIIT` na talijanskom praćenju GOFO Expressa na gofo.com ili zalijepite broj za praćenje u polje iznad. Ako još nemate broj, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## GOFO broj za praćenje: kako izgleda

Ovo su oblici koje Peek svrstava pod GOFO Italy, velikim ili malim slovima:

| Oblik | Izmišljeni primjer |
| --- | --- |
| GFIT i 13 znamenki | `GFIT4829105736284` |
| GFIT i 14 znamenki | `GFIT48291057362848` |
| CIIT i 13 znamenki | `CIIT4829105736284` |
| CIIT i 14 znamenki | `CIIT48291057362841` |

Ostale mreže GOFO-a slijede isti obrazac sa svojim kodom zemlje nakon `GF` ili `CI`. Brojevi `GFFR` i `CIFR` pripadaju [GOFO France](carrier:gofo-fr), `GFNL` pripada GOFO Netherlands, a `GFES` pripada GOFO Spain. `GFUS` s 14 znamenki, `GF` sa samo 13 ili `CR` s 12 pripadaju [GOFO Expressu](carrier:gofo) u Sjedinjenim Državama, zasebnoj mreži, a `GFCA` s 14 znamenki pripada [GOFO Canada](carrier:gofo-ca). Broj koji počinje s `GFIT`, ali ima 12 ili 15 znamenki, Peek ne svrstava pod GOFO Italy: provjerite ima li tipfeler. Više o razlikovanju oblika: [formati brojeva za praćenje](guide:tracking-number-formats).

## GOFO statusi praćenja: što znače talijanske riječi

Peek čita talijansko praćenje GOFO-a, pa se skeniranja prikazuju na talijanskom jeziku GOFO-a bez obzira na vaš jezik. Uobičajeni statusi redoslijedom kojim ih paket prolazi:

| Riječi GOFO-a | Što to znači za vas |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Pošiljatelj priprema paket i uskoro će ga predati GOFO-u. |
| `Registrato presso il centro di trasferimento` | Skenirano pri ulasku u transferni centar GOFO-a. |
| `Il pacco ha lasciato il centro di smistamento` | Napustio je sortirni centar GOFO-a. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Stigao je u regionalni pogon GOFO-a za vaše područje. |
| `Preparazione alla consegna` | Priprema se u depou prije nego što kurir krene. |
| `Il corriere è fuori per la consegna` | Na dostavi s kurirom. |
| `Consegna fallita, tipo:Destinatario assente` | Nije dostavljeno: nikoga nije bilo kod kuće. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nije dostavljeno: adresa je pogrešna. |
| `Il pacco è stato restituito al centro di smistamento` | Vraćeno u sortirni centar GOFO-a nakon neuspjele dostave. |
| `Consegnato` | Dostavljeno. |

Dva retka često zbunjuju. Dok nakon prvoga ne uslijedi skeniranje, GOFO nema paket i Peek ga prikazuje kao „Label created“. A `Il pacco è stato restituito al centro di smistamento` ne znači da se paket vraća u trgovinu: vratio se u sortirni centar GOFO-a i Peek ga prikazuje kao „Needs attention“. Dostava se na svakom jeziku prikazuje samo kao `Consegnato`: vlastiti redak dostave GOFO-a može sadržavati više, uključujući podatke o primatelju, koje Peek izostavlja.

Praćenje GOFO-a također razvrstava pakete u šire kategorije. `Avviso` je problem koji je GOFO označio, a Peek ga prikazuje kao „Needs attention“; samo po sebi to ne znači da je dostava pokušana. `Restituito` je paket koji se vraća pošiljatelju, prikazan kao „Returned to sender“.

Ako je [YunExpress](carrier:yunexpress) predao vaš paket GOFO Italyju, vlastito praćenje YunExpressa može prenositi skeniranja GOFO-a na engleskom: `Preparing for delivery` u depou prije nego što kurir krene i `Package departed from sorting center` uz talijansko `Il pacco ha lasciato il centro di smistamento`.

## GOFO paket kasni, propuštena dostava, izgubljen ili oštećen

**Ne miče se.** Peek nastavlja pitati GOFO. Ako prođu četiri dana bez novog skeniranja prije nego što je paket na dostavi, stranica paketa u Peeku to navodi i vodi na stranicu pomoći GOFO Italy („Get help from GOFO Italy“). Ako se prikazuje samo redak o pripremi pošiljatelja, stranica umjesto toga od sljedećeg dana navodi „The sender hasn’t handed it to GOFO Italy yet.“. Pogledajte i [zašto praćenje prestaje ažurirati](guide:tracking-not-updating).

**Propuštena dostava.** Nakon `Consegna fallita, tipo:Destinatario assente` ili `Consegna fallita, tipo:L'indirizzo è errato` Peek prikazuje „Delivery attempted“, kao i nakon neuspjelog pokušaja s bilo kojim drugim razlogom iza `tipo:`. Što slijedi ovisi o GOFO-u: pogledajte [propuštene dostave](guide:missed-delivery) da znate što provjeriti.

**Kasni.** Prema potrošačkim pravilima EU-a trgovina mora dostaviti u roku od 30 dana osim ako niste ugovorili drugi rok. Ako to ne učini, dajte joj dodatni razumni rok; ako prođe i taj, možete otkazati narudžbu i dobiti povrat novca.

**Označeno `Consegnato`, ali paketa nema.** Trgovina odgovara za dostavu vaše narudžbe: na trgovini je da kontaktira dostavljača i dokaže da je paket dostavljen, a ako ne može, da ponovno pošalje artikl ili vam vrati novac. Što najprije provjeriti oko doma pogledajte u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Oštećeno.** Trgovina odgovara za svako oštećenje od otpreme dok ne primite paket, pa ga pregledajte pred kurirom kad god možete. Ako je kutija vidljivo oštećena, talijanski poštanski regulator AGCOM navodi da je možete odbiti ili preuzeti s rezervom. Više u [oštećeni paketi](guide:damaged-parcel).

## Kako podnijeti pritužbu na dostavu GOFO Italy

Počnite s trgovinom koja je poslala paket, budući da ona odgovara za dostavu. Za pritužbu protiv samog dostavljača AGCOM, talijanski regulator komunikacija, propisuje jedan put za poštanske operatore, a paketi do 31,5 kg računaju se kao poštanski:

1. Pošaljite operatoru pisanu pritužbu na obrascu s njegove web-stranice ili na obrascu koji zatražite e-poštom. Mora odgovoriti u roku od 45 dana.
2. Ako vas odgovor ne zadovolji ili ga ne dobijete u roku od 45 dana, zatražite od operatora mirenje (conciliation). Završava u roku od 60 dana.
3. Ako ni to ne uspije, imate 90 dana da zatražite od AGCOM-a rješavanje spora pomoću njegova obrasca Formulario CP. AGCOM odlučuje u roku od 150 dana, a njegova je odluka obvezujuća za obje strane.

AGCOM može naložiti povrat novca ili naknade predviđene pravilima, ali ne i naknadu štete; za to, kao i u bilo kojem trenutku, možete umjesto toga ići na sud. Ako operator ne odgovori na vašu pritužbu ili zahtjev za mirenje, prijavite ga na AGCOM-ovu Portale delle segnalazioni. Kontaktni centar AGCOM-a odgovara od ponedjeljka do petka, od 10:00 do 14:00, na 800.185060 s fiksne linije ili 081.750750 s mobitela ili iz inozemstva.

## Korisnička služba GOFO Italy

Stranica pomoći GOFO Italy nalazi se na njegovoj talijanskoj stranici gofo.com, a Peek na nju vodi kao „Get help from GOFO Italy“ kada prođu četiri dana bez novog skeniranja nakon što GOFO primi paket, a prije nego što je na dostavi. Tvrtka koja stoji iza njega, GOFO Italia s.r.l., ima sjedište na adresi Via Juan Manuel Fangio 11, 20045 Lainate (MI). Pripremite broj `GFIT` ili `CIIT` i broj svoje narudžbe.

## Praćenje paketa GOFO Italy uz Peek

[Peek](/) sam prepoznaje brojeve `GFIT` i `CIIT`. Možete zalijepiti i poveznicu s talijanske stranice za praćenje GOFO-a (na gofo.com ili gofoexpress.it, s `id=` i brojem).

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, Peek čita talijansko praćenje GOFO-a do svakih 10 minuta, i do svake 2 minute od 6:00 po lokalnom vremenu na dan kada GOFO skenira paket na dostavu, dok god vlastito praćenje GOFO-a odgovara (samo putem servisa za praćenje svaki sat, svaka 3 sata nakon dana bez novosti i do svakih 15 minuta taj dan); inače svaki sat. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“), Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, povijest s mjestom koje GOFO navodi za svako skeniranje, vrijeme dostave i ta mjesta na karti, te vas može obavještavati o svakom skeniranju, samo o važnim koracima ili samo na dan dostave. Gdje GOFO navede samo šifru depoa ili državu, skeniranje ne prikazuje mjesto. Dok GOFO ne prikaže prvo skeniranje, Peek prikazuje „Waiting for GOFO Italy“ i nastavlja pitati umjesto da broj odmah nazove nepoznatim. Ako GOFO ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica. Ako GOFO navodi pošiljku ali je još nije skenirao, poznaje broj: Peek nastavlja provjeravati i prikazuje „Waiting for GOFO Italy“, bez zahtjeva da provjerite broj. Peek prikazuje očekivani datum dostave GOFO-a sve dok paket nije na dostavi, dostavljen, vraćen ili na preuzimnom mjestu; ne prikazuje težinu i izostavlja fotografije dostave i obavijesti GOFO-a. Ne može umjesto vas kontaktirati GOFO ni trgovinu.

## Pitanja o praćenju GOFO-a

### Kako pratiti paket GOFO Italy s brojem GFIT ili CIIT?

Zalijepite svoj broj `GFIT` ili `CIIT` (13 ili 14 znamenki) u polje iznad ili ga unesite na gofo.com. Peek prikazuje fazu dostave zadržavajući talijanske retke skeniranja GOFO-a — na primjer, `Il corriere è fuori per la consegna` znači na dostavi s kurirom.

### Je li GOFO Express Italy isto što i CIRRO Parcel Italy?

Da, za praćenje u Italiji: Peekov popis dostavljača indeksira GOFO Italy pod alternativnim nazivom CIRRO Parcel Italy. Naljepnica koja spominje samo „Cirro“ može pripadati i francuskoj ili nizozemskoj mreži GOFO-a.

### Što znači „Il pacco è stato restituito al centro di smistamento“?

Znači da se paket vratio u sortirni centar GOFO-a nakon neuspjelog pokušaja dostave (poput `Destinatario assente`), a ne da se već vraća u trgovinu. Peek ga označava kao „Needs attention“, dok `Restituito` znači povrat pošiljatelju.

### Je li GOFO Italy legitiman dostavljač?

Talijanska tvrtka GOFO-a je GOFO Italia s.r.l., registrirana u Lainateu (Milano). U odluci Determina n. 12/26/DSP (2. rujna 2026.) poštanski regulator AGCOM zabilježio je tri navodna kršenja priopćena 17. lipnja 2026.; GOFO je priznao i platio smanjene kazne za optužbe oko povelje usluga i postupka rješavanja sporova, dok je optužbu oko ovlaštenja osporio.

### Što mogu učiniti ako moj paket GOFO Italy kasni, oštećen je ili izgubljen?

Počnite s trgovinom: prema pravilima EU-a mora dostaviti u roku od 30 dana osim ako je drukčije dogovoreno i dokazati dostavu ako paket označen `Consegnato` nikad nije stigao. Protiv samog dostavljača (za pakete do 31,5 kg) pošaljite pisanu pritužbu (rok odgovora 45 dana), zatim mirenje (60 dana) i AGCOM-ov Formulario CP (90 dana), ili nazovite AGCOM na 800.185060 / 081.750750. Više u [izgubljeni paketi](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sjedište u Lainateu, postupak AGCOM-a iz 2026. i kazna plaćena u smanjenom iznosu (2. rujna 2026.)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – pritužba u roku od 45 dana, mirenje u roku od 60, Formulario CP u roku od 90, paketi do 31,5 kg, oštećeni paketi, kontaktni centar
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – dostava u roku od 30 dana, dodatni rok, oštećenje do primitka
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – trgovina dokazuje dostavu, provjera paketa pri dostavi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, poveznice, talijanski tekstovi i kategorije skeniranja, engleski prijenosi YunExpressa, CIRRO Parcel Italy, što Peek prikazuje i izostavlja
:::
