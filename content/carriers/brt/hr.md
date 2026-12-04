---
title: Praćenje BRT pošiljke: brojevi, statusi i dostava
description: Pratite BRT pošiljku u Italiji ili iz Italije: gdje pronaći BRTcode ili broj pošiljke, značenje engleskih BRT statusa, propuštene dostave i kontakti.
slug: brt-pracenje-posiljke
published: 2026-10-10
updated: 2026-11-20
---

BRT je talijanski ekspresni kurir, dio grupe Geopost kao i DPD. Pratite pošiljku pomoću poveznice u BRT-ovu SMS-u ili e-poruci, putem „Where is my shipment?“ na [brt.it](https://www.brt.it/en/) ili lijepljenjem broja u polje iznad. BRT šalje taj broj — BRTcode — kada preuzme pošiljku, ako mu je pošiljatelj dao vaše podatke za kontakt.

## BRT broj za praćenje i gdje ga pronaći

BRTcode nalazi se u BRT-ovim SMS-ovima i e-porukama, na tovarnom listu i na papirnatoj obavijesti ostavljenoj nakon neuspjelog pokušaja dostave. Nema poruke? Pogledajte [gdje još pronaći broj za praćenje](guide:find-tracking-number).

Vlastite stranice BRT-a ne slažu se oko duljine, stoga se ravnajte prema obliku:

| Oblik (izmišljen) | Što je to |
| --- | --- |
| `012345678912` | 12 znamenki: broj pošiljke na tovarnom listu. |
| `01234567891234` | 14 znamenki: BRTcode ili broj pošiljke. |
| `012345678912345` | 15 znamenki: ID paketa koji pošiljatelj stavlja na pošiljku. |
| 19 znamenki | BRTcode, prema BRT-ovu obrascu za praćenje. |

BRT-ov 3-znamenkasti sigurnosni kod, koji služi za izmjenu dostave, nije broj za praćenje.

Ništa nije pronađeno na brt.it? Broj je možda pogrešno upisan ili pošiljka još nije u mreži BRT-a. BRT-ovo [Napredno pretraživanje](https://vas.brt.it/vas/sped_numspe_par.htm) pokriva 12 mjeseci, odnosno 2 mjeseca za ID-ove paketa.

Četrnaest znamenki odgovara i DPD-u u Njemačkoj, Švicarskoj i Ujedinjenom Kraljevstvu, a dvanaest Mondial Relayu, [Colis Privéu](carrier:colis-prive) i drugima, pa provjerite kojeg dostavljača navodi e-poruka trgovine ili SMS. Više u [formati brojeva za praćenje](guide:tracking-number-formats).

## Što znače BRT-ovi statusi praćenja

BRT-ovo praćenje na vas.brt.it otvara se na talijanskom uz prebacivanje na engleski; ovo su njegovi engleski nazivi. Zaglavlja ostaju na talijanskom: Data (datum), Ora (vrijeme), Filiale (poslovnica kojoj se javiti), Evento (događaj). myBRT, kamo vodi polje na brt.it, može ih drukčije sročiti.

| BRT-ov status | Što to znači za vas |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT ima podatke pošiljatelja, ali još nema pošiljku: [status „naljepnica izrađena“](guide:tracking-statuses). |
| `COLLECTED` | BRT ju je preuzeo od pošiljatelja. |
| `DEPARTED` | Napustila je poslovnicu ili čvorište BRT-a. |
| `ARRIVED AT DEPOT` | Nalazi se u poslovnici navedenoj u stupcu Filiale. |
| `FOR DELIVERY` | Na dostavi je s kurirom. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nije dostavljeno: nikoga nije bilo kod kuće, pa je kurir ostavio obavijest. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nije dostavljeno: primatelj ili adresa nisu pronađeni. |
| `TURMOIL` | Javni prosvjed zasad zadržava pošiljku. |
| `PATRONAL HOLIDAY` | Blagdan sveca zaštitnika u odredišnom mjestu zadržava ju na taj dan, prije nego što stigne u dostavno skladište. Dostava se ne pokušava. |
| `DELIVERED` | Dostavljeno. |
| `ARRIVED AT BRT-fermopoint` | Čeka vas u trgovini BRT-fermopoint. |
| `COLLECTED AT BRT-fermopoint` | Preuzeto u fermopointu. |
| `ARRIVED AT BRT LOCKER` | Čeka u BRT paketomatu. |
| `COLLECTED AT BRT LOCKER` | Izvađeno iz paketomata. |
| `To collect at the parcel shop` | U inozemstvu: dostavljač ju je ostavio u jednoj od svojih paketnih trgovina. |
| `RETURNED TO SENDER` | Vraća se pošiljatelju. |

Samo `COLLECTED` označava da je BRT preuzeo pošiljku od pošiljatelja, a ne vaše preuzimanje. U `UNKNOWN/INCOMPLETE CONSIGNEE` primatelj (consignee) ste vi; BRT navodi nepoznatog primatelja ili nepotpunu adresu među razlozima za čuvanje na skladištu (u nastavku). `DELIVERED` nakon `RETURNED TO SENDER` znači da je pošiljka natrag kod pošiljatelja.

## BRT pošiljka nije dostavljena: propušteni pokušaji, fermopointovi i paketomati

Ako niste kod kuće, BRT ostavlja obavijest e-poštom, SMS-om ili na papiru, a novi je pokušaj obično sljedećeg radnog dana. BRT-ova povelja o uslugama dodaje drugi pokušaj i, ako ni on ne uspije, telefonski poziv iz poslovnice.

Pomoću poveznice u BRT-ovoj poruci, u aplikaciji myBRT ili na mybrt.it sa svojim BRTcodeom i poštanskim brojem ili PIN-om možda ćete moći odabrati drugi dan ili vremenski prozor, izabrati BRT-fermopoint ili poslovnicu, osloboditi pošiljku na čuvanju ili promijeniti adresu ako pošiljatelj to dopušta.

**Na čuvanju („in giacenza“).** Razlozi uključuju odsutnog ili nepoznatog primatelja, pogrešnu ili nepotpunu adresu te odbijenu robu; pojedinost praćenja pokazuje koji je razlog. Oslobodite ju iz BRT-ove poruke ili praćenja. BRT traži upute od pošiljatelja; bez pisanih uputa, njegova povelja navodi da se pošiljka vraća 10 dana nakon što je pošiljatelj obaviješten, osim ako ugovor trgovine određuje drugi broj dana. Nakon što pošiljatelj da upute, pojedinost praćenja pokazuje naplaćuju li se troškovi skladištenja pošiljatelju ili vama; BRT ne objavljuje iznos.

**U poslovnici** pošiljku preuzmite osobno ili pošaljite nekoga s njegovim osobnim dokumentom, preslikom vašeg dokumenta i BRT-ovim obrascem punomoći.

Trgovine **BRT-fermopoint** (kiosci, prodavaonice duhana, papirnice i druge, neke otvorene vikendom) javljaju vam kada pošiljka stigne i čuvaju ju 10 dana.

**BRT paketomati** (u trgovinama, trgovačkim centrima i na benzinskim postajama; vanjski otvoreni 24 sata) primaju pojedinačne pošiljke do 20 kg: skenirajte QR kod iz BRT-ove poruke ili upišite 8-znamenkasti PIN. Za neispravan zaslon ili prazan pretinac upotrijebite obrazac na dnu BRT-ove e-poruke za preuzimanje.

## BRT pošiljka kasni, izgubljena je ili oštećena

BRT svoje rokove dostave naziva okvirnima. Ako se praćenje prestane pomicati, pitajte trgovinu, koja ima ugovor s BRT-om, ili poslovnicu navedenu u praćenju, ili odaberite „The delivery is delayed“ na BRT-ovoj stranici [Podrška](https://services.brt.it/en/support); pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating).

Za gubitak ili oštećenje: ako ste vi platili troškove prijevoza, upotrijebite BRT-ov obrazac za štetu s fotografijama; ako niste, javite pošiljatelju. Na vratima konkretno upišite vidljivo oštećenje na tovarni list (BRT navodi da opće napomene ništa ne vrijede), a skriveno oštećenje prijavite pisanim putem u roku od 8 kalendarskih dana od primitka za pošiljke unutar Italije.

I primatelji mogu podnijeti prigovor: priložite BRT-ov obrazac prigovora, PDF na stranici [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/), obrascu na services.brt.it/it/form-agcom. BRT odgovara u roku od 45 dana. Bez zadovoljavajućeg odgovora slijedi mirenje putem conciliazioni@brt.it s udrugom Casa del Consumatore, u koju se morate učlaniti (50 € godišnje, 25 € za sporove do 50 €), a zatim regulator AGCOM. Za pošiljku [označenu kao dostavljenu, ali neprimljenu](guide:delivered-not-received) najprije provjerite sa susjedima i obitelji, a zatim upotrijebite odgovarajuću prijavu na BRT-ovoj stranici Podrška; postupak prigovora dolazi nakon toga.

## BRT kontakt broj i korisnička podrška

BRT-ovi kanali za primatelje prema podacima od 5. studenoga 2026.:

- **Obrasci** putem BRT-ove stranice [Podrška](https://services.brt.it/en/support), koja je zamijenila Contact us: odaberite svoj slučaj (kašnjenje, oštećenje, dostavljeno ali nije primljeno itd.) da dođete do obrasca prijave. Ne prikazuje telefonski broj.
- **Besplatni telefon** 800 278 708, od ponedjeljka do petka od 8:30 do 18:30, prema BRT-ovoj talijanskoj povelji o uslugama. BRT ne navodi radi li iz inozemstva.
- **E-pošta** assistenzaclienti@brt.it, također prema povelji, s vašim imenom, prezimenom, poštanskim brojevima preuzimanja i dostave te BRTcodeom, inače BRT neće odgovoriti.
- **Čavrljanje** na brt.it, ili vaša **poslovnica**, putem [tražilice poslovnica](https://services.brt.it/en/customer-service/search-for-a-branch).

Broj u Bologni na BRT-ovim dokumentima je njegov ured, a ne korisnička podrška.

> Dana 16. travnja 2026. BRT je upozorio na lažne SMS-ove i e-poruke koje koriste njegovo ime, primjerice o propuštenim dostavama. Provjerite pošiljatelja i, ako sumnjate, ne klikajte poveznice i ne otvarajte privitke.

## Praćenje BRT pošiljaka pomoću Peeka

[Peek](/) prepoznaje BRT-ove 12-, 14- i 15-znamenkaste brojeve te njegove ID-ove paketa koji počinju s `EOB`. Za ID `EOB` i većinu 15-znamenkastih brojeva BRT je jedini dostavljač kojeg pita, bez obzira na vašu zemlju; za 12 znamenki pita BRT zajedno s drugim dostavljačima koji koriste taj oblik. Za 14 znamenki pita BRT odmah, uz mreže DPD-a, ako je vaša zemlja Italija (u aplikacijama za iPhone i Android regija na koju je telefon postavljen; u pregledniku zemlja iz koje dodajete pošiljku); drugdje obično najprije pita mreže DPD-a i druge dostavljače, a BRT tek ako nitko od njih ne poznaje broj. Poveznice s vas.brt.it s `brtCode=` također rade; 19-znamenkasti BRTcode brojevi i mybrt.it poveznice ne rade.

Peek prikazuje engleske statuse BRT-a, osim što se preuzimanje u paketomatu ili fermopointu prikazuje kao „Delivered“. Kada je Peek postavljen na talijanski, umjesto toga vidite talijanske tekstove BRT-a i „Consegnata“ za dostavu; pošiljka sa skeniranjem koje Peek poznaje samo na engleskom, poput paketomatova, ostaje na engleskom. Mjesto svakog skeniranja postavlja na kartu, prikazuje masu i može vas obavijestiti kada se status promijeni. Izostavlja pošiljatelja, primatelja, referencu trgovca, broj paketa i obujam. Ne prikazuje pojedinosti o mjestu preuzimanja. BRT ne daje očekivani dan, ali za 14-znamenkasti broj Peek može prikazati procjenu dostave iz praćenja DPD-a, koji također čita BRT-ove brojeve, ili Chronoposta ako je Chronopost doveo pošiljku u Italiju. Procjena nestaje čim prođe njezin dan, ili ranije ako BRT dostavi ili vrati pošiljku, ostavi ju na mjestu preuzimanja, obavi neuspjeli pokušaj dostave ili prijavi problem. Vremena skeniranja BRT-a ne nose vremensku zonu: Peek ih čita po talijanskom vremenu ili po lokalnom vremenu skladišta u inozemstvu i navodi BRT-ovu vlastitu povijest BRT-ovim redoslijedom.

Dok imate pošiljku otvorenu ili na dan njezine dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, a do svake 2 minute na dan kada pošiljka krene na dostavu, od 6:00 po lokalnom vremenu ili, kada procjena DPD-a ili Chronoposta daje vremenski prozor, pola sata prije njegova otvaranja, dok god odgovara vlastiti sustav praćenja BRT-a ili DPD-a (svakih 5 minuta kada praćenje DPD-a treba preglednik; samo putem servisa za praćenje svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače svakih sat vremena. Nakon dva dana bez novosti (12 sati dok pošiljka još pokazuje „Label created“ ili „Received by carrier“) Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi.

## Pitanja o BRT praćenju

### Gdje je moja BRT pošiljka?

Najnoviji redak praćenja BRT-a to pokazuje: `ARRIVED AT DEPOT` navodi poslovnicu u kojoj se nalazi, `FOR DELIVERY` znači da je kod kurira. Još ništa? Možda još nije stigla do BRT-a.

### Je li BRT isto što i DPD?

Ne baš: obje su robne marke grupe Geopost. Za pošiljku koja napušta Italiju u mreži DPD-a, pojedinost praćenja BRT-a povezuje na praćenje DPD-a.

### Koliko dugo traje dostava BRT-om?

Općenito 24 do 48 sati u Italiji, navodi BRT, plus 12 do 24 sata za Kalabriju, Siciliju, Sardiniju i mjesta udaljena više od 800 km; 48 do 72 sata do većine europskih zemalja.

### Gdje je najbliža BRT paketna trgovina?

BRT-ova [pretraga fermopointova](https://www.brt.it/en/brt-fermopoint/) pronalazi vama najbliže BRT-fermopoint trgovine. Pošiljke teže od 20 kg ne mogu ići u njih.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, dostave, čuvanja, rokovi, štete
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – gdje se pojavljuje BRTcode
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?“
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – duljine, prozori pretraživanja
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – čuvanje, naknade, poslovnice, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, tražilica fermopointova
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – trgovine, vikendi, 10 dana
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR kod, PIN, ograničenja
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – opunomoćenici
- [BRT: Support](https://services.brt.it/en/support) – obrasci prijava, kašnjenja, dostavljeno ali nije primljeno
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – pokušaji, čuvanje, štete, kontakti, 45 dana
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – prigovori, mirenje, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – primatelji mogu podnijeti
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – članarina
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – ugovoreni dani čuvanja
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – lažne poruke
- [DPD: Home](https://www.dpd.com/en/) – marke Geoposta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek čita, vremenski prozori DPD-a i Chronoposta
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – koliko često Peek provjerava: do svakih 10 minuta dok je pošiljka otvorena ili na dan njezine dostave s uključenim obavijestima, svake 2 ili 5 na dostavi, pola sata prije vremenskog prozora, svakih sat vremena putem servisa za praćenje (do svakih 15 minuta na dostavi), inače svakih sat vremena
:::
