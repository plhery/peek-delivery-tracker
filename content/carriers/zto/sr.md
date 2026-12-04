---
title: ZTO Express praćenje: 中通快递 brojevi, statusi i kontakt
description: Pratite ZTO Express (中通快递) paket u Kini: 12- i 14-cifreni tovarni listovi, šta znače 已签收 i 已代收, ZTO International 771 brojevi, rokovi i 95311.
slug: zto-express-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

Pratite paket ZTO Expressa (中通快递, Zhongtong) u kontinentalnoj Kini tako što ćete nalepiti njegov 12-cifreni ili 14-cifreni (počinje sa `7`) broj tovarnog lista (`运单号`) u polje iznad ili u [kineski alat za praćenje ZTO-a](https://www.zto.com/check). Osnovan u Šangaju 8. maja 2002. (38,52 milijarde paketa u 2025), ZTO prevozi pakete unutar Kine, poput onlajn porudžbina na adresu u Kini ili u skladište špeditera, gde `已签收` („Signed for“) znači da ga je špediter primio. Međunarodne pošiljke idu preko [ZTO Internationala](carrier:zto-international) sa brojevima `771` na ztoglobal.com, a ZTO linija za kontinentalnu Kinu je `95311`.

## Broj za praćenje ZTO Expressa: kako izgleda

ZTO ga zove broj tovarnog lista (`运单号`). Peek poznaje dva oblika. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `784920573280` | 12 cifara: tovarni list ZTO Expressa, ali 12 cifara koriste i [FedEx](carrier:fedex), [SF Express](carrier:sf-express) i drugi. |
| `73184920573649` | 14 cifara koje počinju sa 7: takođe ZTO Express, oblik koji dele DPD, SEUR, BRT i drugi. |
| `77100000000000` | 771 i još 11 cifara: oblik ZTO Internationala. Peek prvo pita ZTO International. |

Razmaci nisu važni u Peeku. Sopstveni alat za praćenje ZTO-a prima do 10 brojeva odjednom, odvojenih zarezima ili razmacima.

**Gde ga pronaći.** Pošiljalac, obično prodavnica, čuva svoju kopiju tovarnog lista (`发件联`) i daje broj uz podatke o slanju porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

**Na sajtu ZTO-a.** Unesite broj na zto.com/check i pritisnite `查询` (pretraga). Alat za praćenje može prvo zatražiti da rešite slagalicu za proveru. Da biste dobijali svako ažuriranje čim stigne, skenirajte QR kod na toj stranici aplikacijom WeChat.

## Objašnjenje statusa praćenja ZTO Expressa

Svako skeniranje ima kratak naziv koraka na kineskom. Peek ga prikazuje na engleskom:

| ZTO kaže | Peek prikazuje | Status u Peeku | Šta to znači za vas |
| --- | --- | --- | --- |
| `已取件` | "Collected" | Received by carrier | Kurir ZTO-a ga je preuzeo od pošiljaoca. |
| `已收件` | "Received" | Received by carrier | Filijala ZTO-a je primila paket. |
| `运输中` | "In transit" | In transit | Na putu između čvorišta i filijala ZTO-a. |
| `派件中` | "Out for delivery" | Out for delivery | Kurir ga nosi na ruti dostave. |
| `已代收` | "Held at a collection point for the recipient" | Ready for pickup | Mesto za preuzimanje, poput paketne stanice, primilo ga je za vas. Idite po njega. |
| `已签收` | "Signed for" | Delivered | Neko je potpisao za njega (`签收`): vi, neko u vaše ime ili skladište u koje je poslat. |
| `异常通知` | "Exception notice" | Needs attention | ZTO je zabeležio problem. Peek prikazuje samo korak: sopstveni alat ZTO-a ima ceo red. |

Ostali koraci, poput povrata ili preusmeravanja, u Peeku zadržavaju kineske reči ZTO-a.

**Poslato špediteru?** Tada `已签收` znači da je skladište špeditera potpisalo prijem i da je deo ZTO-a završen: dalje preuzima sopstveni broj špeditera. ZTO nudi i međunarodnu uslugu konsolidacije (`中通国际集运`), koja pakete spaja u skladištu i šalje ih dalje kao jedan; za nju pozovite 95311 u kontinentalnoj Kini i zatražite međunarodnu službu.

## Dostava ZTO Expressa u Kini: kuriri, stanice i paketomati

U kontinentalnoj Kini paket donosi kurir ZTO-a ili čeka u paketnoj stanici (`驿站`), na mestu za preuzimanje ili u pametnom paketomatu (`智能快件箱`) blizu adrese: ugovor o uslugama ZTO-a sa pošiljaocima dozvoljava sve ove načine. Kineske Mere za upravljanje tržištem ekspresne dostave, na snazi od 1. marta 2024, kažu da paketomat ili stanica zahtevaju vašu saglasnost i da prilikom dostave možete proveriti paket prema tovarnom listu, pogledati unutra ili ga odbiti ako je ambalaža vidljivo oštećena ili je sadržaj lomljiv.

Ugovor ZTO-a takođe traži da snimite kako preuzimate i otvarate paket ostavljen pred vratima, u paketomatu ili na stanici, kao dokaz. Dostava obavljena po dogovoru smatra se potvrđenom ako niko pismeno ne prigovori u roku od tri dana.

Iz čestih pitanja ZTO-a:

- **Nemate kod za preuzimanje iz paketomata?** Pronađite filijalu koja pokriva vašu adresu putem ZTO-ove [pretrage filijala](https://www.zto.com/service/station) (`服务网点查询`) i pozovite je, ili dajte broj tovarnog lista na 95311, gde mogu da vam daju broj kurira ili filijale.
- **Traže da platite za paket koji je predugo stajao u paketomatu?** ZTO kaže da pri preuzimanju dodirnete preskoči (`跳过`) i ne plaćate ništa.
- **Traže naknadu za dostavu?** Filijala koja dostavlja ne sme da vam naplati nikakvu naknadu za dostavu.
- **Rekli su vam da ste van područja dostave?** Preuzmite paket u filijali ili zamolite pošiljaoca da ga prosledi drugim kurirom.
- **Pogrešna adresa?** Ne može se promeniti kada je paket na dostavi ili dostavljen. Pre toga pošiljalac može pitati ZTO filijalu koja ga je poslala; da li još može da se promeni zavisi od toga gde je paket.

## ZTO paket se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Ako alat za praćenje ZTO-a ne nalazi ništa pod tim brojem, proverite ga sa prodavcem. U međuvremenu, paket zaveden pod ZTO Express prikazuje "Waiting for ZTO Express", a bez odabranog prevoznika "No tracking history yet".

**Nema ažuriranja.** Kada paket koji je još na putu nema novo skeniranje 4 dana, Peek napominje da paketi često utihnu i dodaje link "Get help from ZTO Express" ka stranici za kontakt ZTO-a. Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Izgubljen ili oštećen (u kontinentalnoj Kini).** Pitajte prodavca: prema ugovoru ZTO-a, pošiljalac podnosi pisani zahtev u roku od 30 dana od saznanja za gubitak ili oštećenje. Bez osiguranja (`保价`) ZTO plaća najviše 500 juana; za osigurani paket do prijavljene vrednosti. Sadržaj koji nedostaje ili je oštećen unutar neoštećene ambalaže je isključen, zato proverite paket kada ga dobijete. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćen.** U kontinentalnoj Kini ZTO može poslati paket nazad kada je adresa nejasna, odbijete ga ili dva pokušaja dostave ne uspeju bez krivice ZTO-a. Pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

**Dostavljen, ali ga nema.** `已代收` znači da ga mesto za preuzimanje čuva za vas, a `已签收` da je neko potpisao, ne uvek vi. Proverite paketne stanice i paketomate u blizini, recepciju zgrade i špeditera ako je išao tamo. Da biste uložili pritužbu u kontinentalnoj Kini, dajte broj tovarnog lista korisničkoj podršci ZTO-a na 95311 ili koristite obrazac za pritužbe (`投诉反馈`), koji zahteva prijavu. Ako vas odgovor ZTO-a ne zadovoljava ili ne stigne na vreme, kineska pravila vam dozvoljavaju da se žalite poštanskim vlastima. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Kontakt broj i korisnička podrška ZTO Expressa

ZTO navodi:

- **95311**: nacionalna linija korisničke podrške u kontinentalnoj Kini (`全国统一客服热线`), od 08:30 do 17:30, navodi se u čestim pitanjima. Engleski sajt ZTO-a zove je "Customer Service Hotline".
- **95720**: broj sa kojeg vas zovu kuriri ZTO-a (`中通业务员专属外呼号码`).
- **Onlajn korisnička podrška** (`在线客服`) na zto.com, plus ZTO WeChat mini program i aplikacija.

Za linije ZTO Internationala pogledajte njegovu stranicu. Za samu porudžbinu pitajte prodavca: prodavac je angažovao ZTO, ne vi.

## Pratite paket ZTO Expressa pomoću Peeka

Nalepite broj u [Peek](/): prati više od 4.500 prevoznika. Sam nalepljeni ZTO broj nije dovoljan da Peek prvo pita ZTO Express. Pita neke od drugih prevoznika koji koriste taj oblik (FedEx, DHL, BRT i Colis Privé za 12 cifara, nikad ZTO; DPD, SEUR i BRT za 14 cifara; prvo ZTO International za broj 771), zatim servise za praćenje i u međuvremenu prikazuje "Checking tracking services…". Ako oni imaju paket i navedu ZTO Express, Peek ga zavede tamo i pita ZTO pri sledećoj proveri. Nakon servisa za praćenje, za 14 cifara koje počinju sa 73 ili 79, Peek proverava sopstveni alat ZTO-a u pregledaču i zavodi paket pod ZTO Express ako ga ZTO ima. Ako se ništa ne pojavi, red ispod broja kaže "not found yet · Peek keeps checking". Da bi Peek čitao sopstveni alat ZTO-a od početka, dodirnite "Change" i izaberite ZTO Express pod "Fits this number", ili potražite ZTO ili 中通快递 (samo 中通 prikazuje i ZTO International). Na paketu koji ste već dodali koristite "Change carrier". Peekova provera ZTO-a prihvata samo dva gornja oblika: za bilo koji drugi beleži da ZTO Express "doesn’t issue numbers like this one".

Peek čita sopstveni alat ZTO-a i otvara pregledač kada ZTO zatraži proveru. Za svako skeniranje prikazuje korak (tabela iznad), grad ZTO lokacije koja ga je uradila (kineski naziv lokacije kada Peek ne može da je smesti) i tačno vreme u vremenskoj zoni vašeg uređaja (na peektracker.com i u aplikacijama za iPhone i Android red ispod istorije navodi tu zonu). Izostavlja ceo red ZTO-a za svako skeniranje, a sa njim i kontakte kurira, brojeve telefona i ime i adresu primaoca, i ne prikazuje očekivani datum dostave. Javni alat za praćenje ZTO-a može izostaviti najranija skeniranja paketa, pa tako i Peek. Peek prati samo ZTO broj: broj špeditera je drugi paket koji treba dodati.

Dok držite paket otvoren, ili na dan dostave sa uključenim obaveštenjima, proverava do svakih 10 minuta, i do svaka 2 minuta (svakih 5 kada je ZTO provera otvorila pregledač) od 6:00 po lokalnom vremenu na dan kada ZTO skenira paket za dostavu, dok god sopstveni alat ZTO-a odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za "Every scan", "Important steps" ili "Delivery only". Ne može da kontaktira ZTO, špeditera ili prodavca umesto vas.

## Pitanja o praćenju ZTO Expressa

### Da li je ZTO Express (中通快递) pouzdan?

Da. Osnovan u Šangaju 8. maja 2002, ZTO Express je listiran u Njujorku (27. oktobra 2016) i Hongkongu (29. septembra 2020), obradio je 38,52 milijarde paketa u 2025. i navodi da je njegova mreža u 2025. imala preko 31.000 uslužnih punktova, pokrivajući više od 99% kineskih okruga i oblasti.

### Koja je razlika između ZTO Expressa i ZTO Internationala?

Jedna grupa, dve usluge i dva alata za praćenje: ZTO Express dostavlja unutar kontinentalne Kine (ne u Hongkong, Makao ili Tajvan) koristeći 12-cifrene ili 14-cifrene (`7…`) brojeve na zto.com/check, dok ZTO International obavlja prekogranične pošiljke sa 14-cifrenim `771` brojevima koji se prate na ztoglobal.com.

### Koliko dugo traje dostava ZTO Expressom?

Kao orijentir, česta pitanja ZTO-a navode sledeći dan unutar pokrajine i širom Đangsua, Džeđanga, Šangaja i Anhuija, 3 do 5 dana između drugih pokrajina i 5 do 7 dana do nekih udaljenih područja. Ako porudžbina prvo ide u skladište špeditera, dodajte međunarodno vreme tranzita špeditera.

### Šta znače 已签收 i 已代收 u praćenju ZTO Expressa?

`已签收` ("Signed for", Delivered) znači da ste vi, neko za vas ili skladište špeditera potpisali za paket — ako je otišao špediteru, pratite dalju deonicu brojem špeditera. `已代收` ("Held at a collection point for the recipient", Ready for pickup) znači da ga mesto za preuzimanje, poput paketne stanice (`驿站`), čuva za vas da ga preuzmete.

### Koji je telefonski broj korisničke podrške ZTO Expressa?

U kontinentalnoj Kini pozovite `95311` (08:30 do 17:30 po kineskom vremenu) ili koristite onlajn korisničku podršku (`在线客服`) na zto.com i u ZTO WeChat mini programu. Pozivi sa broja `95720` dolaze od kurira ZTO-a; za povraćaj novca ili nestale porudžbine prvo kontaktirajte prodavca.

:::sources
- [ZTO Express: 运单查询 (waybill search)](https://www.zto.com/check) – kineski alat za praćenje, do 10 brojeva, WeChat ažuriranja
- [ZTO Express: 关于中通 (about ZTO)](https://www.zto.com/introduce/about/home) – osnivanje, berzanska listiranja, paketi i mreža u 2025, Taobao od 2008.
- [ZTO Express: 首页 (home)](https://www.zto.com/) – 95311, 95720, aplikacija i WeChat
- [ZTO Express: Home (English)](https://en.zto.com/) – "Customer Service Hotline: 95311"
- [ZTO Express: 联系我们 (contact us)](https://www.zto.com/introduce/about/contact) – onlajn korisnička podrška
- [ZTO Express: 常见问题 (FAQ)](https://www.zto.com/after/answers) – radno vreme linije, paketomati, naknade i područje dostave, promene adrese, rokovi dostave, kopija tovarnog lista
- [ZTO Express: 服务网点查询 (branch search)](https://www.zto.com/service/station) – filijala koja pokriva adresu
- [ZTO Express: 投诉反馈 (complaints)](https://www.zto.com/after/complaint/problemTypes) – obrazac za pritužbe iza prijave
- [ZTO Express: 快递服务协议 (express service agreement)](https://mtoc.zto.com/agreement/service-protocol-pc.html) – obim, načini dostave, provera i potvrda dostave, povrati, orijentacioni rokovi, naknada i zahtevi
- [ZTO Express: 中通国际 (ZTO International)](https://www.zto.com/introduce/service/international) – međunarodni ogranak grupe od 2014.
- [ZTO Express: 中通集运 (consolidation)](https://www.zto.com/introduce/service/concentrated) – međunarodna konsolidacija i njeni kontakti
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – provera pri dostavi, saglasnost za paketomate i stanice, žalbe
- [Universal Parcel Scraper: ZTO Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto) – oblici brojeva, nazivi koraka, šta Peek prikazuje i izostavlja, ZTO slagalica za proveru i provere u pregledaču, prepoznavanje 14-cifrenih brojeva koji počinju sa 73 ili 79 u pregledaču
:::
