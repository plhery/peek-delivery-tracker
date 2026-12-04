---
title: R+L Carriers praćenje: PRO brojevi, statusi i zahtevi
description: Pratite teretnu pošiljku R+L Carriers po PRO broju: format i kontrolna cifra, Shipment Delayed i Not Found, 800-543-5589 i reklamacije.
slug: rl-carriers-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

Pratite američku teretnu pošiljku prevoznika R+L Carriers (R&L Carriers) pomoću njenog PRO broja: devet cifara, ili dva slova i sedam cifara, koji se završavaju kontrolnom cifrom (ponekad napisan sa crticom ili početnim slovom `I`). Nalepite PRO u polje iznad ili unesite do 25 PRO brojeva ili ID-ova zahteva za preuzimanje na stranici za praćenje pošiljki na rlcarriers.com. Ako vaš teret kasni, nedostaje ili je oštećen, počnite od prodavnice ili pošiljaoca koji je rezervisao prevoz ili pozovite R+L Carriers na 800-543-5589.

## Broj za praćenje R+L Carriers: PRO broj

Praćenje R+L-a traži teret po njegovom PRO broju. Peek poznaje ove oblike za njega. Sa izmišljenim ciframa:

| Broj (izmišljen) | Šta je to |
| --- | --- |
| `48291057-3` | Devet cifara, gde je poslednja kontrolna cifra, ovde napisana posle crtice. |
| `482910573` | Isti PRO bez crtice. |
| `RL482910-5` | Dva slova i sedam cifara, poslednja je kontrolna cifra. Može se napisati i bez crtice. |
| `I482910573` | PRO kako ga piše praćenje R+L-a, sa `I` ispred. Slovo `I` nije deo broja: Peek prihvata PRO sa njim ili bez njega. |

Praćenje R+L-a proverava poslednju cifru, pa se pogrešno ukucana cifra može uočiti (vidi ispod). Peek uklanja razmake i crtice pre nego što pita R+L. Njegov katalog poznaje R+L Carriers i kao R&L Carriers, R and L Carriers i RL Carriers.

**Gde ga pronaći.** U imejlu prodavnice o slanju ili na stranici vaše porudžbine; za teret između firmi pitajte firmu koja ga je poslala. Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Drugi prevoznici sa istim oblikom.** Samih devet cifara odgovara i prevoznicima [TNT](carrier:tnt), TForce Freight i XPO, a `I` iza kojeg sledi devet cifara odgovara [Australia Postu](carrier:australia-post). Ako vaš imejl pominje nekog od njih, pratite tamo. Više u [formatima brojeva za praćenje](guide:tracking-number-formats).

## Šta znače statusi praćenja R+L Carriers

Praćenje R+L-a daje rezime pošiljke iznad njene istorije, a zatim navodi svaki red sa datumom i vremenom. Terminale imenuje po gradu i saveznoj državi. Njegovi redovi nemaju kod: Peek čita njihovu formulaciju. Redosledom kojim ih pošiljka dobija, gde tačkice predstavljaju grad i državu ili terminal:

| R+L kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Picked Up in …` | R+L je preuzeo teret od pošiljaoca, u gradu pošiljaoca. Peek prikazuje celu formulaciju, ali ne uzima grad kao mesto reda. | „Received by carrier” |
| `Arrived at origin terminal` | Stigao je na terminal R+L-a na strani pošiljaoca. | „In transit” |
| `Departed … in route to …` | Napustio je jedan terminal na putu do sledećeg ili do odredišnog terminala. | „In transit” |
| `Arrived at …` | Stigao je na usputni terminal, imenovan po svom gradu. | „In transit” |
| `Arrived at destination terminal` | Nalazi se na terminalu na vašoj strani, poslednjoj stanici pre dostave. | „In transit” |
| `Shipment Delayed` | Nešto ga je zadržalo. Rezime R+L-a tada naziva pošiljku zakasnelom i zadržava očekivani dan dostave. | „In transit” |
| `Delivered` | Dostavljeno. | „Delivered” |

**Rezime.** Iznad redova praćenje R+L-a naziva pošiljku u tranzitu, zakasnelom ili dostavljenom. Kada je taj rezime ispred redova, Peek se vodi rezimeom: pošiljka sažeta kao dostavljena prikazuje „Delivered” čak i ako najnoviji red to ne kaže. Kada praćenje ima rezime, ali još nema redova, Peek prikazuje samo status.

Peekov kod ne poznaje nijednu formulaciju R+L-a za na dostavi, propuštenu dostavu, problem ili povraćaj. Ostali redovi slede pravila koja Peek koristi za svakog prevoznika. Red koji nijedno od njih ne pročita ipak se prikazuje kako je napisan i računa se kao vest da se teret kreće („In transit”); posle dostave ne menja ništa. Više u [objašnjenju statusa praćenja](guide:tracking-statuses).

## Kako R+L Carriers dostavlja

Dok se teret kreće, praćenje R+L-a daje očekivani dan dostave, a Peek ga prikazuje dok pošiljka ne bude dostavljena. Praćenje R+L-a ne navodi drugog prevoznika za dostavu, a Peekov kod pošiljku nikome ne predaje.

Ova stranica ne daje vremena dostave, dogovore za dostavu, pokušaje niti pravila za preuzimanje tereta na terminalu. Pitajte prodavnicu ili firmu koja je rezervisala prevoz kako i kada dolazi do vaših vrata: rezervacija kod R+L-a glasi na njih.

## Pošiljka R+L Carriers nije pronađena, kasni, oštećena je ili izgubljena

**Nije pronađeno.** Za PRO koji ne poznaje, praćenje R+L-a odgovara `No records found for Number:` iza kojeg sledi PRO sa `I` ispred. Peek tada prikazuje „Waiting for R+L Carriers” za PRO svrstan pod R+L Carriers i pita ponovo kasnije. Proverite svaku cifru prema imejlu prodavnice. Ako je broj tačan, pitajte pošiljaoca da li je R+L preuzeo teret.

**Jedna cifra je pogrešna.** Za PRO čija se kontrolna cifra ne slaže, praćenje R+L-a odgovara PRO brojem iza kojeg sledi `Pro number failed check digit validation.` Peek tada prikazuje „Check the tracking number”. Uporedite broj, cifru po cifru, sa imejlom prodavnice ili otpremnim dokumentima.

**Kasni ili se ne ažurira.** Posle `Shipment Delayed`, Peek drži pošiljku na „In transit” sa očekivanim danom R+L-a. Posle četiri dana bez novog reda, pošiljka koja prikazuje „Received by carrier” ili „In transit” dobija oznaku sa danom svog najnovijeg reda („No tracking update since Mon 12 Oct”). Pitajte prodavnicu ili pošiljaoca. Pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating).

**Oštećeno, nepotpuno ili izgubljeno.** Prvo obavestite prodavnicu ili pošiljaoca: oni su rezervisali prevoz. Za teret koji prevoznička firma prevozi između saveznih država SAD, savezni zakon postavlja ova pravila:

- Prevoznik je odgovoran za stvarni gubitak ili oštećenje tereta osobi kojoj potvrda ili tovarni list (bill of lading) daje pravo na naknadu. Njegova odgovornost može biti ograničena na vrednost koju je pošiljalac deklarisao ili pisano ugovorio sa prevoznikom.
- Prevoznik ne može dati manje od 9 meseci za podnošenje zahteva, niti manje od 2 godine za pokretanje sudskog postupka, računajući od dana kada pisano odbije bilo koji deo zahteva. Tovarni list ili ugovor određuju stvarni rok.
- Zahtev je pisano traženje, podneto prevozniku u tim rokovima, koje identifikuje pošiljku, drži prevoznika odgovornim i traži određen ili odrediv novčani iznos. Beleška o šteti ili manjku na potvrdi o dostavi sama po sebi ne važi kao zahtev.
- Kada ih prevoznik traži, uz zahtev se prilažu tovarni list, dokaz o troškovima prevoza i račun. Za ceo komad ili pošiljku koja nikad nije stigla, ako prevoznik ne može drugačije da potvrdi gubitak, dobija overenu pisanu izjavu primaoca (consignee) da teret nije stigao ni iz jednog drugog izvora.
- Prevoznik pisano potvrđuje zahtev u roku od 30 dana. Plaća, odbija ili daje čvrstu pisanu ponudu u roku od 120 dana; ako ne može, tada pisano obaveštava o statusu zahteva i svakih 60 dana posle toga.

Ako praćenje kaže `Delivered`, a ništa nije stiglo, pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received). Više u [oštećenim paketima](guide:damaged-parcel) i [izgubljenim paketima](guide:lost-parcel).

## Korisnička podrška i kontakt R+L Carriers

Kako je pročitano na veb-sajtu R+L Carriersa 17. novembra 2026.:

- **Telefon:** 800-543-5589, broj koji R+L navodi na vrhu svojih stranica.
- **R+L Cares:** obrazac na sajtu R+L-a za nerešen problem, pitanje ili povratnu informaciju; R+L kaže da ide direktno izvršnom rukovodstvu.
- **Zahtevi:** sajt R+L-a vodi na Cargo Claims, njegova uputstva za podnošenje zahteva za naknadu štete na teretu.

R+L prevozi teret za onoga ko ga je rezervisao, pa pitajte najpre njih: prodavnicu za onlajn porudžbinu, firmu pošiljaoca za teret između firmi. Oni drže rezervaciju i mogu to rešiti sa R+L-om.

## Pratite pošiljku R+L Carriers pomoću Peeka

Oblik devetocifrenog PRO broja ne govori Peeku da je R+L-ov: devet cifara odgovara i drugim prevoznicima. Svejedno ga nalepite: Peek prati više od 4.500 prevoznika. Za dva slova i sedam cifara Peek odmah pita R+L i prikazuje „R+L Carriers has this parcel.” kada R+L poznaje PRO. Za devet cifara upisanih sa crticom ispred kontrolne cifre Peek svrstava R+L među odgovarajuće prevoznike i pita ga zajedno sa TNT-om, TForce Freightom i XPO-om. Peek uklanja crticu čim dodate broj, a za devet cifara bez crtice pita TNT, TForce Freight i XPO kada broj prođe njihovu proveru, ali ne i R+L: pritisnite „Change” i potražite R+L Carriers po imenu. Na pošiljci koju ste već dodali upotrebite „Change carrier”. Ako servis za praćenje zatim pokaže da se teret kreće i imenuje R+L Carriers, Peek svrstava pošiljku pod R+L i pri kasnijim proverama pita praćenje R+L-a.

Sa `I` ispred, broj odgovara R+L Carriersu i Australia Postu: Peek pita R+L, a ne Australia Post, i svrstava pošiljku pod R+L kada R+L poznaje PRO. Radi i link ka stranici za praćenje pošiljki R+L-a sa PRO brojem u njemu (`pro=`): Peek odmah imenuje R+L („Detected carrier”).

Peek pita praćenje R+L-a samo prema PRO broju: bez naloga ili poštanskog broja. Prikazuje status, svaki red (sa gradom i saveznom državom terminala kad ih red navodi), očekivani dan dostave i težinu u vašim jedinicama (R+L daje funte). Prikazuje vam ime primaoca i, dok je pošiljka na putu, grad primaoca na mapi (podeljeni link izostavlja oboje). Izostavlja broj komada, reference, pošiljaoca, ostatak adrese primaoca, broj tovarnog lista i dokumente. Praćenje R+L-a ne daje Peeku dokaz o dostavi. „Open the R+L Carriers website”, na stranici pošiljke, otvara PRO u praćenju R+L-a.

Kada praćenje R+L-a nije dostupno ili ne može da pročita pošiljku, Peek pita [servise za praćenje](guide:universal-tracker) i prikazuje njihovu istoriju njihovim rečima.

Redovi R+L-a imaju datum i vreme, ali ne i vremensku zonu. Peek čita svaki prema satu grada njegovog terminala, inače savezne države terminala (glavne ako ih država ima više), inače reda pre ili posle njega, inače po istočnom vremenu (Eastern time), i prikazuje svako vreme u vremenskoj zoni vašeg uređaja.

Peek proverava do svakih 10 minuta dok vam je pošiljka otvorena, ili na dan njene dostave sa uključenim obaveštenjima, dok odgovara sopstveno praćenje R+L-a (samo preko servisa za praćenje svakog sata, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan dostave); inače, i čim pošiljka dva dana nema novi red (12 sati dok još prikazuje „Label created” ili „Received by carrier”), proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za pošiljku isključena i niko u poslednjih sat vremena nije otvorio Peek ni link pošiljke, Peek je proverava na svakih 6 sati, čak i kada je pošiljka na dostavi. Može da vas obaveštava o „Every scan”, „Important steps” ili „Delivery only”. Peek ne može da kontaktira R+L, prodavnicu ili pošiljaoca umesto vas, da zakaže dostavu niti da podnese zahtev.

## Pitanja o praćenju R+L Carriers

### Šta je PRO broj R+L Carriersa i gde ga mogu pronaći?

PRO broj je broj za praćenje tereta R+L Carriersa: devet cifara, ili dva slova i sedam cifara, gde je poslednja cifra kontrolna cifra (ponekad prikazana iza crtice ili sa početnim `I` na praćenju R+L-a). Dobijate ga iz imejla prodavnice o slanju ili od firme koja je rezervisala prevoz.

### Zašto R+L Carriers prikazuje „No records found for Number” ili neuspelu kontrolnu cifru?

`Pro number failed check digit validation.` znači da je bar jedna cifra pogrešno ukucana: uporedite svaku cifru sa imejlom o slanju. `No records found for Number:` znači da praćenje R+L-a još nema zapis — proverite da li imejl navodi R+L Carriers i pitajte pošiljaoca da li je R+L preuzeo teret.

### Šta znači „Shipment Delayed” u praćenju R+L Carriersa?

Nešto je usput zadržalo teret, a red ne daje razlog. Rezime R+L-a označava pošiljku kao zakasnelu zadržavajući očekivani dan dostave, a Peek je drži na „In transit” — pitajte prodavnicu ili pošiljaoca za novosti.

### Koji je telefonski broj korisničke podrške R+L Carriersa?

Pozovite 800-543-5589 (naveden na vrhu veb-sajta R+L Carriersa) ili pošaljite obrazac R+L Cares na rlcarriers.com za nerešene probleme. Za onlajn porudžbinu najpre se javite prodavnici ili pošiljaocu jer oni drže rezervaciju prevoza.

### Koliko vremena imam za podnošenje zahteva za naknadu štete kod R+L Carriersa?

Za međudržavni teret u SAD savezni zakon (49 U.S.C. 14706 i 49 CFR Part 370) ne dozvoljava prevozniku da da manje od 9 meseci za podnošenje pisanog zahteva, niti manje od 2 godine za tužbu nakon što pisano odbije bilo koji njegov deo, a tovarni list ili ugovor određuju stvarni rok; prevoznici moraju potvrditi zahtev u roku od 30 dana i rešiti ga ili ažurirati u roku od 120 dana. Počnite od onoga ko je rezervisao prevoz i proverite stranicu Cargo Claims R+L-a.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – nazivi, oblici PRO-a i `I` ispred, linkovi za praćenje, formulacije praćenja i njihovi koraci, rezime, odgovori kad broj nije pronađen i za kontrolnu cifru, očekivani dan dostave, težina, vremenske zone, šta Peek izostavlja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – prevoznici koji dele oblike, bez predaje, servisi za praćenje kao rezerva
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO broj ili ID zahteva za preuzimanje, do 25 brojeva, druge reference uz MyRLC (pročitano 17. novembra 2026.)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – obrazac za probleme, pitanja i povratne informacije, poslat izvršnom rukovodstvu R+L-a; 800-543-5589 na vrhu stranice; link Cargo Claims na uputstva za podnošenje zahteva za naknadu štete na teretu (pročitano 17. novembra 2026.)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – odgovornost prema osobi ovlašćenoj po tovarnom listu, ograničena vrednost, 9 meseci za zahtev i 2 godine za tužbu
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – šta zahtev sadrži, beleške na potvrdama dostave, prateći dokumenti, 30, 120 i 60 dana
:::
