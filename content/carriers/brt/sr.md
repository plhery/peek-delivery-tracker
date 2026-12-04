---
title: Praćenje BRT pošiljke: brojevi, statusi i isporuka
description: Pratite BRT pošiljku u Italiji ili iz Italije: gde pronaći BRTcode ili broj pošiljke, značenje engleskih BRT statusa, propuštene isporuke i kontakti.
slug: brt-pracenje-posiljke
published: 2026-10-10
updated: 2026-11-20
---

BRT je italijanski ekspresni kurir, deo grupe Geopost kao i DPD. Pratite pošiljku pomoću linka u BRT-ovom SMS-u ili imejlu, preko „Where is my shipment?” na [brt.it](https://www.brt.it/en/) ili nalepljivanjem broja u polje iznad. BRT šalje taj broj — BRTcode — kada preuzme pošiljku, ako mu je pošiljalac dao vaše kontakt podatke.

## BRT broj za praćenje i gde ga pronaći

BRTcode se nalazi u BRT-ovim SMS-ovima i imejlovima, na tovarnom listu i na papirnom obaveštenju ostavljenom posle neuspelog pokušaja. Nema poruke? Pogledajte [gde još pronaći broj za praćenje](guide:find-tracking-number).

Sopstvene stranice BRT-a ne slažu se oko dužine, pa se ravnajte prema obliku:

| Oblik (izmišljen) | Šta je to |
| --- | --- |
| `012345678912` | 12 cifara: broj pošiljke na tovarnom listu. |
| `01234567891234` | 14 cifara: BRTcode ili broj pošiljke. |
| `012345678912345` | 15 cifara: ID paketa koji pošiljalac stavlja na pošiljku. |
| 19 cifara | BRTcode, prema BRT-ovom obrascu za praćenje. |

BRT-ov 3-cifreni sigurnosni kod, koji služi za izmenu isporuke, nije broj za praćenje.

Ništa nije pronađeno na brt.it? Broj je možda pogrešno upisan ili pošiljka još nije u mreži BRT-a. BRT-ova [Napredna pretraga](https://vas.brt.it/vas/sped_numspe_par.htm) pokriva 12 meseci, odnosno 2 meseca za ID-ove paketa.

Četrnaest cifara odgovara i DPD-u u Nemačkoj, Švajcarskoj i Ujedinjenom Kraljevstvu, a dvanaest Mondial Relayu, [Colis Privéu](carrier:colis-prive) i drugima, pa proverite kojeg kurira navodi imejl prodavnice ili SMS. Više u [formati brojeva za praćenje](guide:tracking-number-formats).

## Šta znače BRT-ovi statusi praćenja

BRT-ovo praćenje na vas.brt.it otvara se na italijanskom uz prebacivanje na engleski; ovo su njegovi engleski tekstovi. Zaglavlja ostaju na italijanskom: Data (datum), Ora (vreme), Filiale (filijala kojoj se obratiti), Evento (događaj). myBRT, kuda vodi polje na brt.it, može ih drugačije formulisati.

| BRT-ov status | Šta to znači za vas |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT ima podatke pošiljaoca, ali još nema pošiljku: [status „nalepnica napravljena”](guide:tracking-statuses). |
| `COLLECTED` | BRT ju je preuzeo od pošiljaoca. |
| `DEPARTED` | Napustila je filijalu ili čvorište BRT-a. |
| `ARRIVED AT DEPOT` | Nalazi se u filijali navedenoj u koloni Filiale. |
| `FOR DELIVERY` | Na isporuci je sa kurirom. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nije isporučeno: nikoga nije bilo kod kuće, pa je kurir ostavio obaveštenje. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nije isporučeno: primalac ili adresa nisu pronađeni. |
| `TURMOIL` | Javne demonstracije je zasada zadržavaju. |
| `PATRONAL HOLIDAY` | Praznik sveca zaštitnika mesta odredišta zadržava je tog dana, pre nego što stigne u depo za isporuku. Isporuka se ne pokušava. |
| `DELIVERED` | Isporučeno. |
| `ARRIVED AT BRT-fermopoint` | Čeka vas u prodavnici BRT-fermopoint. |
| `COLLECTED AT BRT-fermopoint` | Preuzeto u fermopointu. |
| `ARRIVED AT BRT LOCKER` | Čeka u BRT paketomatu. |
| `COLLECTED AT BRT LOCKER` | Izvađeno iz paketomata. |
| `To collect at the parcel shop` | U inostranstvu: kurir koji isporučuje ostavio ju je u jednom od svojih paket-šopova. |
| `RETURNED TO SENDER` | Vraća se pošiljaocu. |

Samo `COLLECTED` označava da je BRT preuzeo pošiljku od pošiljaoca, a ne vaše preuzimanje. U `UNKNOWN/INCOMPLETE CONSIGNEE` primalac (consignee) ste vi; BRT navodi nepoznatog primaoca ili nepotpunu adresu među razlozima za ležanje na čuvanju (ispod). `DELIVERED` posle `RETURNED TO SENDER` znači da je pošiljka nazad kod pošiljaoca.

## BRT pošiljka nije isporučena: propušteni pokušaji, fermopointovi i paketomati

Ako niste kod kuće, BRT ostavlja obaveštenje imejlom, SMS-om ili na papiru, a novi pokušaj je obično sledećeg radnog dana. BRT-ova povelja usluga dodaje drugi pokušaj i, ako ni on ne uspe, poziv iz filijale.

Pomoću linka u BRT-ovoj poruci, u aplikaciji myBRT ili na mybrt.it sa svojim BRTcodeom i poštanskim brojem ili PIN-om možda ćete moći da izaberete drugi dan ili vremenski prozor, izaberete BRT-fermopoint ili filijalu, oslobodite pošiljku na čuvanju ili promenite adresu ako pošiljalac to dozvoljava.

**Na čuvanju („in giacenza”).** Razlozi uključuju odsutnog ili nepoznatog primaoca, pogrešnu ili nepotpunu adresu i odbijenu robu; detalj praćenja pokazuje koji je razlog. Oslobodite je iz BRT-ove poruke ili praćenja. BRT traži uputstva od pošiljaoca; bez pisanih uputstava povelja navodi da pošiljka ide nazad 10 dana nakon što je pošiljalac obavešten, osim ako ugovor prodavnice određuje druge dane. Kada pošiljalac da uputstva, detalj praćenja pokazuje da li se naplaćuju troškovi skladištenja pošiljaocu ili vama; BRT ne objavljuje iznos.

**U filijali** preuzmite je lično ili pošaljite nekoga sa njegovim ličnim dokumentom, kopijom vašeg i BRT-ovim obrascem punomoćja.

Prodavnice **BRT-fermopoint** (kiosci, trafike, papirnice i druge, neke otvorene vikendom) šalju vam poruku kad pošiljka stigne i čuvaju je 10 dana.

**BRT paketomati** (u prodavnicama, tržnim centrima i na benzinskim pumpama; spoljni otvoreni 24 sata) primaju pojedinačne pošiljke do 20 kg: skenirajte QR kod iz BRT-ove poruke ili ukucajte 8-cifreni PIN. Za neispravan ekran ili prazan odeljak koristite obrazac na dnu BRT-ovog imejla za preuzimanje.

## BRT pošiljka kasni, izgubljena je ili oštećena

BRT svoje rokove isporuke naziva okvirnim. Ako praćenje prestane da se pomera, pitajte prodavnicu, koja ima ugovor sa BRT-om, ili filijalu navedenu u praćenju, ili izaberite „The delivery is delayed” na BRT-ovoj stranici [Podrška](https://services.brt.it/en/support); pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating).

Za gubitak ili oštećenje: ako ste vi platili troškove prevoza, koristite BRT-ov obrazac za štetu sa fotografijama; ako niste, javite pošiljaocu. Na vratima konkretno upišite vidljivo oštećenje na tovarni list (BRT navodi da opšte napomene ne znače ništa), a skriveno oštećenje prijavite pisanim putem u roku od 8 kalendarskih dana od prijema za pošiljke unutar Italije.

I primaoci mogu da podnesu prigovor: priložite BRT-ov obrazac prigovora, PDF na stranici [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/), obrascu na services.brt.it/it/form-agcom. BRT odgovara u roku od 45 dana. Bez zadovoljavajućeg odgovora sledi mirenje putem conciliazioni@brt.it sa udruženjem Casa del Consumatore, u koje se morate učlaniti (50 € godišnje, 25 € za sporove do 50 €), a zatim regulator AGCOM. Za pošiljku [označenu kao isporučenu, ali neprimljenu](guide:delivered-not-received), prvo proverite sa komšijama i porodicom, a zatim koristite odgovarajuću prijavu na BRT-ovoj stranici Podrška; put prigovora dolazi posle toga.

## BRT kontakt broj i korisnička podrška

BRT-ovi kanali za primaoce prema podacima od 5. novembra 2026.:

- **Obrasci** preko BRT-ove stranice [Podrška](https://services.brt.it/en/support), koja je zamenila Contact us: izaberite svoj slučaj (kašnjenje, oštećenje, isporučeno ali nije primljeno itd.) da biste došli do obrasca prijave. Ne prikazuje broj telefona.
- **Besplatni telefon** 800 278 708, od ponedeljka do petka 8:30 – 18:30, prema BRT-ovoj italijanskoj povelji usluga. BRT ne navodi da li radi iz inostranstva.
- **Imejl** assistenzaclienti@brt.it, takođe prema povelji, sa vašim imenom, prezimenom, poštanskim brojevima preuzimanja i isporuke i BRTcodeom, inače BRT neće odgovoriti.
- **Ćaskanje** na brt.it, ili vaša **filijala**, putem [pretrage filijala](https://services.brt.it/en/customer-service/search-for-a-branch).

Broj u Bolonji na BRT-ovim dokumentima je njegova kancelarija, a ne korisnička podrška.

> Dana 16. aprila 2026. BRT je upozorio na lažne SMS-ove i imejlove koji koriste njegovo ime, na primer o propuštenim isporukama. Proverite pošiljaoca i, ako sumnjate, ne klikćite na linkove i ne otvarajte priloge.

## Praćenje BRT pošiljaka pomoću Peeka

[Peek](/) prepoznaje BRT-ove 12-, 14- i 15-cifrene brojeve i njegove ID-ove paketa koji počinju sa `EOB`. Za ID `EOB` i većinu 15-cifrenih brojeva BRT je jedini kurir kojeg pita, bez obzira na vašu zemlju; za 12 cifara pita BRT zajedno sa drugim kuririma koji koriste taj oblik. Za 14 cifara pita BRT odmah, uz mreže DPD-a, ako je vaša zemlja Italija (u aplikacijama za iPhone i Android region na koji je telefon podešen; u pregledaču zemlja iz koje dodajete pošiljku); drugde obično najpre pita mreže DPD-a i druge kurire, a BRT tek ako niko od njih ne poznaje broj. Linkovi sa vas.brt.it sa `brtCode=` takođe rade; 19-cifreni BRTcode brojevi i mybrt.it linkovi ne rade.

Peek prikazuje engleske statuse BRT-a, osim što se preuzimanje u paketomatu ili fermopointu prikazuje kao „Delivered”. Kada je Peek podešen na italijanski, umesto toga vidite italijanske tekstove BRT-a i „Consegnata” za isporuku; pošiljka sa skeniranjem koje Peek poznaje samo na engleskom, poput paketomatovog, ostaje na engleskom. Mesto svakog skeniranja postavlja na mapu, prikazuje težinu i može da vas obavesti kada se status promeni. Izostavlja pošiljaoca, primaoca, referencu trgovca, broj paketa i zapreminu. Ne prikazuje detalje o tački preuzimanja. BRT ne daje očekivani dan, ali za 14-cifreni broj Peek može da prikaže procenu isporuke iz praćenja DPD-a, koji takođe čita BRT-ove brojeve, ili Chronoposta ako je Chronopost doveo pošiljku u Italiju. Procena nestaje čim prođe njen dan, ili ranije ako BRT isporuči ili vrati pošiljku, ostavi je na tački preuzimanja, obavi neuspešan pokušaj isporuke ili prijavi problem. Vremena skeniranja BRT-a ne nose vremensku zonu: Peek ih čita po italijanskom vremenu ili po lokalnom vremenu depoa u inostranstvu i navodi BRT-ovu sopstvenu istoriju BRT-ovim redosledom.

Dok imate pošiljku otvorenu ili na dan njene isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a do svaka 2 minuta na dan kada pošiljka krene na isporuku, od 6:00 po lokalnom vremenu ili, kada procena DPD-a ili Chronoposta daje vremenski prozor, pola sata pre njegovog otvaranja, dok god odgovara sopstveni traker BRT-a ili DPD-a (na svakih 5 minuta kada praćenje DPD-a zahteva pregledač; samo putem servisa za praćenje na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače na sat vremena. Posle dva dana bez vesti (12 sati dok pošiljka još pokazuje „Label created” ili „Received by carrier”) Peek proverava na svakih sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi.

## Pitanja o praćenju BRT-a

### Gde je moja BRT pošiljka?

Najnoviji red praćenja BRT-a vam to kaže: `ARRIVED AT DEPOT` navodi filijalu u kojoj se nalazi, `FOR DELIVERY` znači da je kod kurira. Još ništa? Možda još nije stigla do BRT-a.

### Da li je BRT isto što i DPD?

Ne sasvim: obe su robne marke grupe Geopost. Za pošiljku koja napušta Italiju u mreži DPD-a, detalj praćenja BRT-a vodi ka praćenju DPD-a.

### Koliko dugo traje isporuka BRT-om?

Uopšteno 24 do 48 sati u Italiji, navodi BRT, plus 12 do 24 sata za Kalabriju, Siciliju, Sardiniju i mesta udaljena više od 800 km; 48 do 72 sata do većine evropskih zemalja.

### Gde je najbliži BRT paket-šop?

BRT-ova [pretraga fermopointova](https://www.brt.it/en/brt-fermopoint/) pronalazi vama najbliže BRT-fermopoint prodavnice. Pošiljke teže od 20 kg ne mogu ići u njih.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, isporuke, čuvanja, rokovi, štete
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – gde se pojavljuje BRTcode
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?”
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – dužine, prozori pretrage
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – čuvanje, troškovi, filijale, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, pretraga fermopointova
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – prodavnice, vikendi, 10 dana
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR kod, PIN, ograničenja
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – punomoćnici
- [BRT: Support](https://services.brt.it/en/support) – obrasci prijava, kašnjenja, isporučeno ali nije primljeno
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – pokušaji, čuvanje, štete, kontakti, 45 dana
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – prigovori, mirenje, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – primaoci mogu podneti
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – članarina
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – ugovoreni dani čuvanja
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – lažne poruke
- [DPD: Home](https://www.dpd.com/en/) – marke Geoposta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek čita, vremenski prozori DPD-a i Chronoposta
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – koliko često Peek proverava: do svakih 10 minuta dok je pošiljka otvorena ili na dan njene isporuke sa uključenim obaveštenjima, svaka 2 ili 5 na isporuci, pola sata pre vremenskog prozora, svakih sat vremena putem servisa za praćenje (do svakih 15 minuta na isporuci), inače na sat vremena
:::
