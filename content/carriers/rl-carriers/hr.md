---
title: R+L Carriers praćenje: PRO brojevi, statusi i zahtjevi
description: Pratite teretnu pošiljku R+L Carriers po PRO broju: format i kontrolna znamenka, Shipment Delayed i Not Found, 800-543-5589 i reklamacije.
slug: rl-carriers-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

Pratite američku teretnu pošiljku prijevoznika R+L Carriers (R&L Carriers) pomoću njezina PRO broja: devet znamenki, ili dva slova i sedam znamenki, koji završavaju kontrolnom znamenkom (ponekad napisan s crticom ili početnim slovom `I`). Zalijepite PRO u polje iznad ili unesite do 25 PRO brojeva ili ID-ova zahtjeva za preuzimanje na stranici za praćenje pošiljki na rlcarriers.com. Ako vaš teret kasni, nedostaje ili je oštećen, počnite od trgovine ili pošiljatelja koji je rezervirao prijevoz ili nazovite R+L Carriers na 800-543-5589.

## Broj za praćenje R+L Carriers: PRO broj

Praćenje R+L-a pretražuje teret po njegovu PRO broju. Peek poznaje ove oblike za njega. S izmišljenim znamenkama:

| Broj (izmišljen) | Što je to |
| --- | --- |
| `48291057-3` | Devet znamenki, pri čemu je posljednja kontrolna znamenka, ovdje napisana iza crtice. |
| `482910573` | Isti PRO bez crtice. |
| `RL482910-5` | Dva slova i sedam znamenki, posljednja je kontrolna znamenka. Može se napisati i bez crtice. |
| `I482910573` | PRO kako ga piše praćenje R+L-a, s `I` ispred. Slovo `I` nije dio broja: Peek prihvaća PRO s njim ili bez njega. |

Praćenje R+L-a provjerava posljednju znamenku, pa se pogrešno upisana znamenka može uočiti (vidi dolje). Peek uklanja razmake i crtice prije nego što pita R+L. Njegov katalog poznaje R+L Carriers i kao R&L Carriers, R and L Carriers i RL Carriers.

**Gdje ga pronaći.** U e-poruci trgovine o slanju ili na stranici vaše narudžbe; za teret između tvrtki pitajte tvrtku koja ga je poslala. Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Drugi prijevoznici s istim oblikom.** Samih devet znamenki odgovara i prijevoznicima [TNT](carrier:tnt), TForce Freight i XPO, a `I` iza kojeg slijedi devet znamenki odgovara [Australia Postu](carrier:australia-post). Ako vaša e-poruka spominje nekog od njih, pratite tamo. Više u [formatima brojeva za praćenje](guide:tracking-number-formats).

## Što znače statusi praćenja R+L Carriers

Praćenje R+L-a sažima pošiljku iznad njezine povijesti, a zatim navodi svaki redak s datumom i vremenom. Terminale imenuje po gradu i saveznoj državi. Njegovi reci nemaju kod: Peek čita njihovu formulaciju. Redoslijedom kojim ih pošiljka susreće, pri čemu točkice predstavljaju grad i državu ili terminal:

| R+L kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Picked Up in …` | R+L je preuzeo teret od pošiljatelja, u gradu pošiljatelja. Peek prikazuje cijelu formulaciju, ali ne uzima grad kao mjesto retka. | „Received by carrier“ |
| `Arrived at origin terminal` | Stigao je na terminal R+L-a na strani pošiljatelja. | „In transit“ |
| `Departed … in route to …` | Napustio je jedan terminal na putu do sljedećeg ili do odredišnog terminala. | „In transit“ |
| `Arrived at …` | Stigao je na usputni terminal, imenovan po svom gradu. | „In transit“ |
| `Arrived at destination terminal` | Nalazi se na terminalu na vašoj strani, posljednjoj stanici prije dostave. | „In transit“ |
| `Shipment Delayed` | Nešto ga je zadržalo. Sažetak R+L-a tada pošiljku naziva zakašnjelom i zadržava očekivani dan dostave. | „In transit“ |
| `Delivered` | Dostavljeno. | „Delivered“ |

**Sažetak.** Iznad redaka praćenje R+L-a naziva pošiljku u tranzitu, zakašnjelom ili dostavljenom. Kada je taj sažetak ispred redaka, Peek se vodi sažetkom: pošiljka sažeta kao dostavljena prikazuje „Delivered“ čak i ako najnoviji redak to ne kaže. Kada praćenje ima sažetak, ali još nema redaka, Peek prikazuje samo status.

Peekov kod ne poznaje nijednu formulaciju R+L-a za na dostavi, propuštenu dostavu, problem ili povrat. Ostali reci slijede pravila koja Peek koristi za svakog prijevoznika. Redak koji nijedno od njih ne pročita ipak se prikazuje kako je napisan i računa se kao vijest da se teret kreće („In transit“); nakon dostave ne mijenja ništa. Više u [objašnjenju statusa praćenja](guide:tracking-statuses).

## Kako R+L Carriers dostavlja

Dok se teret kreće, praćenje R+L-a daje očekivani dan dostave, a Peek ga prikazuje dok pošiljka ne bude dostavljena. Praćenje R+L-a ne navodi drugog prijevoznika za dostavu, a Peekov kod pošiljku nikome ne predaje.

Ova stranica ne daje vremena dostave, dogovore za dostavu, pokušaje niti pravila preuzimanja tereta na terminalu. Pitajte trgovinu ili tvrtku koja je rezervirala prijevoz kako i kada dolazi do vaših vrata: rezervacija kod R+L-a glasi na njih.

## Pošiljka R+L Carriers nije pronađena, kasni, oštećena je ili izgubljena

**Nije pronađeno.** Za PRO koji ne poznaje, praćenje R+L-a odgovara `No records found for Number:` iza kojeg slijedi PRO s `I` ispred. Peek tada prikazuje „Waiting for R+L Carriers“ za PRO svrstan pod R+L Carriers i pita ponovo kasnije. Provjerite svaku znamenku prema e-poruci trgovine. Ako je broj točan, pitajte pošiljatelja je li R+L preuzeo teret.

**Jedna znamenka je pogrešna.** Za PRO čija se kontrolna znamenka ne slaže, praćenje R+L-a odgovara PRO brojem iza kojeg slijedi `Pro number failed check digit validation.` Peek tada prikazuje „Check the tracking number“. Usporedite broj, znamenku po znamenku, s e-porukom trgovine ili otpremnim dokumentima.

**Kasni ili se ne ažurira.** Nakon `Shipment Delayed`, Peek drži pošiljku na „In transit“ s očekivanim danom R+L-a. Nakon četiri dana bez novog retka, pošiljka koja prikazuje „Received by carrier“ ili „In transit“ dobiva oznaku s danom svog najnovijeg retka („No tracking update since Mon 12 Oct“). Pitajte trgovinu ili pošiljatelja. Pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating).

**Oštećeno, nepotpuno ili izgubljeno.** Prvo obavijestite trgovinu ili pošiljatelja: oni su rezervirali prijevoz. Za teret koji prijevoznička tvrtka prevozi između saveznih država SAD-a, savezni zakon propisuje ova pravila:

- Prijevoznik je odgovoran za stvarni gubitak ili oštećenje tereta osobi kojoj potvrda ili teretnica (bill of lading) daje pravo na naknadu. Njegova odgovornost može biti ograničena na vrijednost koju je pošiljatelj deklarirao ili pisano ugovorio s prijevoznikom.
- Prijevoznik ne može dati manje od 9 mjeseci za podnošenje zahtjeva, niti manje od 2 godine za pokretanje sudskog postupka, računajući od dana kada pisano odbije bilo koji dio zahtjeva. Teretnica ili ugovor određuju stvarni rok.
- Zahtjev je pisano traženje, podneseno prijevozniku u tim rokovima, koje identificira pošiljku, drži prijevoznika odgovornim i traži određen ili odrediv novčani iznos. Bilješka o šteti ili manjku na potvrdi o dostavi sama po sebi ne vrijedi kao zahtjev.
- Kada ih prijevoznik zatraži, uz zahtjev se prilažu teretnica, dokaz o troškovima prijevoza i račun. Za cijeli komad ili pošiljku koja nikad nije stigla, ako prijevoznik ne može drukčije potvrditi gubitak, dobiva ovjerenu pisanu izjavu primatelja (consignee) da teret nije stigao ni iz kojeg drugog izvora.
- Prijevoznik pisano potvrđuje zahtjev u roku od 30 dana. Plaća, odbija ili daje čvrstu pisanu ponudu u roku od 120 dana; ako ne može, tada pisano obavještava o statusu zahtjeva te svakih 60 dana nakon toga.

Ako praćenje kaže `Delivered`, a ništa nije stiglo, pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received). Više u [oštećenim paketima](guide:damaged-parcel) i [izgubljenim paketima](guide:lost-parcel).

## Korisnička podrška i kontakt R+L Carriers

Kako je pročitano na web-stranici R+L Carriersa 17. studenoga 2026.:

- **Telefon:** 800-543-5589, broj koji R+L navodi na vrhu svojih stranica.
- **R+L Cares:** obrazac na stranici R+L-a za neriješen problem, pitanje ili povratnu informaciju; R+L kaže da ide izravno izvršnom vodstvu.
- **Zahtjevi:** stranica R+L-a vodi na Cargo Claims, njegove upute za podnošenje zahtjeva za naknadu štete na teretu.

R+L prevozi teret za onoga tko ga je rezervirao, pa pitajte najprije njih: trgovinu za online narudžbu, tvrtku pošiljatelja za teret između tvrtki. Oni drže rezervaciju i mogu to riješiti s R+L-om.

## Pratite pošiljku R+L Carriers s Peekom

Oblik deveteroznamenkastog PRO broja ne govori Peeku da je R+L-ov: devet znamenki odgovara i drugim prijevoznicima. Svejedno ga zalijepite: Peek prati više od 5.500 prijevoznika. Za dva slova i sedam znamenki Peek odmah pita R+L i prikazuje „R+L Carriers has this parcel.“ kada R+L poznaje PRO. Za devet znamenki upisanih s crticom ispred kontrolne znamenke Peek svrstava R+L među odgovarajuće prijevoznike i pita ga zajedno s TNT-om, TForce Freightom i XPO-om. Peek uklanja crticu čim dodate broj, a za devet znamenki bez crtice pita TNT, TForce Freight i XPO kada broj prođe njihovu provjeru, ali ne i R+L: pritisnite „Change“ i potražite R+L Carriers po imenu. Na pošiljci koju ste već dodali upotrijebite „Change carrier“. Ako servis za praćenje zatim pokaže da se teret kreće i imenuje R+L Carriers, Peek svrstava pošiljku pod R+L i na kasnijim provjerama pita praćenje R+L-a.

S `I` ispred, broj odgovara R+L Carriersu i Australia Postu: Peek pita R+L, a ne Australia Post, i svrstava pošiljku pod R+L kada R+L poznaje PRO. Radi i poveznica na stranicu za praćenje pošiljki R+L-a s PRO brojem u njoj (`pro=`): Peek odmah imenuje R+L („Detected carrier“).

Peek pita praćenje R+L-a samo prema PRO broju: bez računa ili poštanskog broja. Prikazuje status, svaki redak (s gradom i saveznom državom terminala kad ih redak navodi), očekivani dan dostave i težinu u vašim jedinicama (R+L daje funte). Prikazuje vam ime primatelja i, dok je pošiljka na putu, grad primatelja na karti (podijeljena poveznica izostavlja oboje). Izostavlja broj komada, reference, pošiljatelja, ostatak adrese primatelja, broj teretnice i dokumente. Praćenje R+L-a ne daje Peeku dokaz o dostavi. „Open the R+L Carriers website“, na stranici pošiljke, otvara PRO u praćenju R+L-a.

Kada praćenje R+L-a nije dostupno ili ne može pročitati pošiljku, Peek pita [servise za praćenje](guide:universal-tracker) i prikazuje njihovu povijest njihovim riječima.

Reci R+L-a imaju datum i vrijeme, ali ne i vremensku zonu. Peek čita svaki prema satu grada njegova terminala, inače savezne države terminala (glavne ako ih država ima više), inače retka prije ili poslije njega, inače po istočnom vremenu (Eastern time), te prikazuje svako vrijeme u vremenskoj zoni vašeg uređaja.

Peek provjerava do svakih 10 minuta dok imate pošiljku otvorenu, ili na dan njezine dostave s uključenim obavijestima, dok odgovara vlastito praćenje R+L-a (samo putem servisa za praćenje svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan dostave); inače, i čim pošiljka dva dana nema novi redak (12 sati dok još prikazuje „Label created“ ili „Received by carrier“), provjerava svakih sat vremena, i svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za pošiljku isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu pošiljke, Peek je provjerava svakih 6 sati, čak i kada je pošiljka na dostavi. Može vas obavještavati za „Every scan“, „Important steps“ ili „Delivery only“. Peek ne može kontaktirati R+L, trgovinu ili pošiljatelja umjesto vas, zakazati dostavu niti podnijeti zahtjev.

## Pitanja o praćenju R+L Carriers

### Što je PRO broj R+L Carriersa i gdje ga mogu pronaći?

PRO broj je broj za praćenje tereta R+L Carriersa: devet znamenki, ili dva slova i sedam znamenki, pri čemu je posljednja znamenka kontrolna znamenka (ponekad prikazana iza crtice ili s početnim `I` na praćenju R+L-a). Dobivate ga iz e-poruke trgovine o slanju ili od tvrtke koja je rezervirala prijevoz.

### Zašto R+L Carriers prikazuje „No records found for Number“ ili neuspjelu kontrolnu znamenku?

`Pro number failed check digit validation.` znači da je barem jedna znamenka pogrešno upisana: usporedite svaku znamenku s e-porukom o slanju. `No records found for Number:` znači da praćenje R+L-a još nema zapis — provjerite navodi li e-poruka R+L Carriers i pitajte pošiljatelja je li R+L preuzeo teret.

### Što znači „Shipment Delayed“ u praćenju R+L Carriersa?

Nešto je usput zadržalo teret, a redak ne daje razlog. Sažetak R+L-a označava pošiljku kao zakašnjelu zadržavajući očekivani dan dostave, a Peek je drži na „In transit“ — pitajte trgovinu ili pošiljatelja za novosti.

### Koji je telefonski broj korisničke podrške R+L Carriersa?

Nazovite 800-543-5589 (naveden na vrhu web-stranice R+L Carriersa) ili pošaljite obrazac R+L Cares na rlcarriers.com za neriješene probleme. Za online narudžbu najprije se javite trgovini ili pošiljatelju jer oni drže rezervaciju prijevoza.

### Koliko vremena imam za podnošenje zahtjeva za naknadu štete kod R+L Carriersa?

Za međudržavni teret u SAD-u savezni zakon (49 U.S.C. 14706 i 49 CFR Part 370) ne dopušta prijevozniku dati manje od 9 mjeseci za podnošenje pisanog zahtjeva, niti manje od 2 godine za tužbu nakon što pisano odbije bilo koji njegov dio, a teretnica ili ugovor određuju stvarni rok; prijevoznici moraju potvrditi zahtjev u roku od 30 dana i riješiti ga ili ažurirati u roku od 120 dana. Počnite od onoga tko je rezervirao prijevoz i provjerite stranicu Cargo Claims R+L-a.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – nazivi, oblici PRO-a i `I` ispred, poveznice za praćenje, formulacije praćenja i njihovi koraci, sažetak, odgovori kad broj nije pronađen i za kontrolnu znamenku, očekivani dan dostave, težina, vremenske zone, što Peek izostavlja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – prijevoznici koji dijele oblike, bez predaje, servisi za praćenje kao rezerva
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO broj ili ID zahtjeva za preuzimanje, do 25 brojeva, druge reference uz MyRLC (pročitano 17. studenoga 2026.)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – obrazac za probleme, pitanja i povratne informacije, poslan izvršnom vodstvu R+L-a; 800-543-5589 na vrhu stranice; poveznica Cargo Claims na upute za podnošenje zahtjeva za naknadu štete na teretu (pročitano 17. studenoga 2026.)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – odgovornost prema osobi ovlaštenoj po teretnici, ograničena vrijednost, 9 mjeseci za zahtjev i 2 godine za tužbu
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – što zahtjev sadrži, bilješke na potvrdama dostave, prateći dokumenti, 30, 120 i 60 dana
:::
