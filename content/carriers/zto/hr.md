---
title: ZTO Express praćenje: 中通快递 brojevi, statusi i kontakt
description: Pratite ZTO Express (中通快递) paket u Kini: 12- i 14-znamenkasti tovarni listovi, što znače 已签收 i 已代收, ZTO International 771 brojevi, rokovi i 95311.
slug: zto-express-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

Pratite paket ZTO Expressa (中通快递, Zhongtong) u kontinentalnoj Kini tako da zalijepite njegov 12-znamenkasti ili 14-znamenkasti (počinje sa `7`) broj tovarnog lista (`运单号`) u polje iznad ili u [kineski alat za praćenje ZTO-a](https://www.zto.com/check). Osnovan u Šangaju 8. svibnja 2002. (38,52 milijarde paketa u 2025.), ZTO prevozi pakete unutar Kine, poput internetskih narudžbi na adresu u Kini ili u skladište špeditera, gdje `已签收` („Signed for“) znači da ga je špediter primio. Međunarodne pošiljke idu preko [ZTO Internationala](carrier:zto-international) s brojevima `771` na ztoglobal.com, a ZTO-ova linija za kontinentalnu Kinu je `95311`.

## Broj za praćenje ZTO Expressa: kako izgleda

ZTO ga naziva brojem tovarnog lista (`运单号`). Peek poznaje dva oblika. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `784920573280` | 12 znamenki: tovarni list ZTO Expressa, ali 12 znamenki koriste i [FedEx](carrier:fedex), [SF Express](carrier:sf-express) i drugi. |
| `73184920573649` | 14 znamenki koje počinju sa 7: također ZTO Express, oblik koji dijele DPD, SEUR, BRT i drugi. |
| `77100000000000` | 771 i još 11 znamenki: oblik ZTO Internationala. Peek prvo pita ZTO International. |

Razmaci u Peeku nisu važni. Vlastiti alat za praćenje ZTO-a prima do 10 brojeva odjednom, odvojenih zarezima ili razmacima.

**Gdje ga pronaći.** Pošiljatelj, najčešće trgovina, čuva svoj primjerak tovarnog lista (`发件联`) i daje broj uz podatke o slanju narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Na stranici ZTO-a.** Upišite broj na zto.com/check i pritisnite `查询` (pretraži). Alat za praćenje može najprije tražiti rješavanje zagonetke za provjeru. Kako biste primali svako ažuriranje čim stigne, skenirajte QR kod na toj stranici aplikacijom WeChat.

## Objašnjenje statusa praćenja ZTO Expressa

Svako skeniranje ima kratak naziv koraka na kineskom. Peek ga prikazuje na engleskom:

| ZTO kaže | Peek prikazuje | Status u Peeku | Što to znači za vas |
| --- | --- | --- | --- |
| `已取件` | "Collected" | Received by carrier | Dostavljač ZTO-a preuzeo ga je od pošiljatelja. |
| `已收件` | "Received" | Received by carrier | Poslovnica ZTO-a zaprimila je paket. |
| `运输中` | "In transit" | In transit | Na putu između ZTO-ovih čvorišta i poslovnica. |
| `派件中` | "Out for delivery" | Out for delivery | Dostavljač ga ima u dostavnoj turi. |
| `已代收` | "Held at a collection point for the recipient" | Ready for pickup | Preuzimno mjesto, poput paketne stanice, zaprimilo ga je za vas. Idite po njega. |
| `已签收` | "Signed for" | Delivered | Netko je potpisao primitak (`签收`): vi, netko u vaše ime ili skladište u koje je poslan. |
| `异常通知` | "Exception notice" | Needs attention | ZTO je zabilježio problem. Peek prikazuje samo korak: vlastiti alat ZTO-a ima cijeli zapis. |

Ostali koraci, poput povrata ili preusmjeravanja, u Peeku zadržavaju kineske riječi ZTO-a.

**Poslano špediteru?** Tada `已签收` znači da je skladište špeditera potpisalo primitak i da je dio ZTO-a gotov: dalje preuzima vlastiti broj špeditera. ZTO nudi i međunarodnu uslugu konsolidacije (`中通国际集运`), koja spaja pakete u skladištu i šalje ih dalje kao jedan; za nju nazovite 95311 u kontinentalnoj Kini i zatražite međunarodnu službu.

## Dostava ZTO Expressa u Kini: dostavljači, stanice i paketomati

U kontinentalnoj Kini paket donosi dostavljač ZTO-a, ili čeka u paketnoj stanici (`驿站`), na preuzimnom mjestu ili u pametnom paketomatu (`智能快件箱`) u blizini adrese: ugovor o pružanju usluga ZTO-a s pošiljateljima dopušta sve te načine. Kineske Mjere upravljanja tržištem ekspresne dostave, na snazi od 1. ožujka 2024., propisuju da je za paketomat ili stanicu potreban vaš pristanak te da paket prilikom dostave možete provjeriti prema tovarnom listu, zaviriti unutra ili ga odbiti ako je ambalaža vidljivo oštećena ili je sadržaj lomljiv.

ZTO-ov ugovor također traži da snimite video kako preuzimate i otvarate paket ostavljen pred vratima, u paketomatu ili na stanici, kao dokaz. Dostava obavljena prema dogovoru smatra se potvrđenom ako nitko ne uloži pisani prigovor u roku od tri dana.

Iz ZTO-ovih čestih pitanja:

- **Nemate kod za preuzimanje iz paketomata?** Pronađite poslovnicu koja pokriva vašu adresu putem ZTO-ove [pretrage poslovnica](https://www.zto.com/service/station) (`服务网点查询`) i nazovite je, ili dajte broj tovarnog lista na 95311, gdje vam mogu dati broj dostavljača ili poslovnice.
- **Traže plaćanje jer je paket predugo stajao u paketomatu?** ZTO kaže da pri preuzimanju dodirnete preskoči (`跳过`) i ne plaćate ništa.
- **Traže naknadu za dostavu?** Poslovnica koja dostavlja ne smije vam naplatiti nikakvu naknadu za dostavu.
- **Kažu vam da ste izvan područja dostave?** Preuzmite paket u poslovnici ili zamolite pošiljatelja da ga proslijedi drugim dostavljačem.
- **Pogrešna adresa?** Ne može se promijeniti kada je paket već na dostavi ili dostavljen. Prije toga pošiljatelj može zatražiti promjenu od poslovnice ZTO-a koja ga je poslala; je li promjena još moguća ovisi o tome gdje se paket nalazi.

## ZTO paket se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Ako alat za praćenje ZTO-a ne pronalazi ništa pod tim brojem, provjerite ga s prodavateljem. U međuvremenu, paket zaveden pod ZTO Express prikazuje "Waiting for ZTO Express", a onaj bez odabranog prijevoznika "No tracking history yet".

**Nema ažuriranja.** Kada paket koji je još na putu nema novo skeniranje 4 dana, Peek napominje da paketi često utihnu i dodaje poveznicu "Get help from ZTO Express" na stranicu za kontakt ZTO-a. Pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Izgubljen ili oštećen (u kontinentalnoj Kini).** Pitajte prodavatelja: prema ugovoru ZTO-a, pošiljatelj podnosi pisani zahtjev u roku od 30 dana od saznanja za gubitak ili oštećenje. Bez osiguranja (`保价`) ZTO plaća najviše 500 juana; za osigurani paket do njegove prijavljene vrijednosti. Sadržaj koji nedostaje ili je oštećen unutar neoštećene ambalaže isključen je, stoga pregledajte paket pri primitku. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćen.** U kontinentalnoj Kini ZTO može vratiti paket kada je adresa nejasna, kada ga odbijete ili kada dva pokušaja dostave ne uspiju bez krivnje ZTO-a. Pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

**Dostavljen, ali ga nema.** `已代收` znači da ga preuzimno mjesto čuva za vas, a `已签收` da je netko potpisao, ne uvijek vi. Provjerite paketne stanice i paketomate u blizini, recepciju zgrade i špeditera ako je išao k njemu. Za pritužbu u kontinentalnoj Kini dajte broj tovarnog lista korisničkoj podršci ZTO-a na 95311 ili upotrijebite obrazac za pritužbe (`投诉反馈`), za koji je potrebna prijava. Ako vas odgovor ZTO-a ne zadovoljava ili ne stigne na vrijeme, kineski propisi omogućuju žalbu poštanskim vlastima. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Kontakt broj i korisnička podrška ZTO Expressa

ZTO navodi:

- **95311**: nacionalna telefonska linija za korisničku podršku u kontinentalnoj Kini (`全国统一客服热线`), od 08:30 do 17:30, navodi se u čestim pitanjima. ZTO-ova engleska stranica naziva je "Customer Service Hotline".
- **95720**: broj s kojeg vas zovu dostavljači ZTO-a (`中通业务员专属外呼号码`).
- **Online korisnička podrška** (`在线客服`) na zto.com, kao i ZTO-ov WeChat mini program i aplikacija.

Za brojeve ZTO Internationala pogledajte njegovu stranicu. Za samu narudžbu pitajte prodavatelja: prodavatelj je naručio ZTO, ne vi.

## Pratite paket ZTO Expressa uz Peek

Zalijepite broj u [Peek](/): prati više od 4500 prijevoznika. Sam broj ZTO-a nije dovoljan da Peek prvo pita ZTO Express. Pita neke od drugih prijevoznika koji koriste taj oblik (FedEx, DHL, BRT i Colis Privé za 12 znamenki, nikad ZTO; DPD, SEUR i BRT za 14 znamenki; prvo ZTO International za broj 771), zatim servise za praćenje, a u međuvremenu prikazuje "Checking tracking services…". Ako oni imaju paket i navedu ZTO Express, Peek ga zavede tamo i pita ZTO pri sljedećoj provjeri. Nakon servisa za praćenje, za 14 znamenki koje počinju sa 73 ili 79, Peek provjerava vlastiti alat za praćenje ZTO-a u pregledniku i zavodi paket pod ZTO Express ako ga ZTO ima. Ako se ništa ne pojavi, redak ispod broja kaže "not found yet · Peek keeps checking". Da bi Peek od početka čitao vlastiti alat ZTO-a, dodirnite "Change" i odaberite ZTO Express pod "Fits this number", ili potražite ZTO ili 中通快递 (samo 中通 prikazuje i ZTO International). Na paketu koji ste već dodali koristite "Change carrier". Peekova provjera ZTO-a prihvaća samo dva gornja oblika: za bilo koji drugi napominje da ZTO Express "doesn’t issue numbers like this one".

Peek čita vlastiti alat ZTO-a i otvara preglednik kada ZTO zatraži provjeru. Za svako skeniranje prikazuje korak (tablica iznad), grad ZTO-ove lokacije koja ga je obavila (kineski naziv lokacije kada je Peek ne može smjestiti) i točno vrijeme u vremenskoj zoni vašeg uređaja (na peektracker.com te u aplikacijama za iPhone i Android redak ispod povijesti navodi tu zonu). Izostavlja puni ZTO-ov zapis svakog skeniranja, a s njim i kontakte dostavljača, telefonske brojeve te ime i adresu primatelja, i ne prikazuje očekivani datum dostave. Javni alat za praćenje ZTO-a može izostaviti najranija skeniranja paketa, pa tako i Peek. Peek prati samo ZTO broj: broj špeditera dodaje se kao poseban paket.

Dok držite paket otvoren, ili na dan dostave s uključenim obavijestima, provjerava do svakih 10 minuta, a do svake 2 minute (svakih 5 kada je ZTO provjera otvorila preglednik) od 6:00 po lokalnom vremenu na dan kada ZTO skenira paket za dostavu, dok god vlastiti alat ZTO-a odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati za "Every scan", "Important steps" ili "Delivery only". Ne može kontaktirati ZTO, špeditera ni prodavatelja umjesto vas.

## Pitanja o praćenju ZTO Expressa

### Je li ZTO Express (中通快递) pouzdan?

Da. Osnovan u Šangaju 8. svibnja 2002., ZTO Express izlistan je u New Yorku (27. listopada 2016.) i Hong Kongu (29. rujna 2020.), obradio je 38,52 milijarde paketa u 2025. i navodi da je njegova mreža u 2025. imala više od 31.000 uslužnih točaka, pokrivajući više od 99% kineskih okruga i županija.

### Koja je razlika između ZTO Expressa i ZTO Internationala?

Jedna grupa, dvije usluge i dva alata za praćenje: ZTO Express dostavlja unutar kontinentalne Kine (ne u Hong Kong, Makao ni Tajvan) pomoću 12-znamenkastih ili 14-znamenkastih (`7…`) brojeva na zto.com/check, dok ZTO International obrađuje prekogranične pošiljke s 14-znamenkastim brojevima `771` koji se prate na ztoglobal.com.

### Koliko dugo traje dostava ZTO Expressom?

Kao orijentir, ZTO-ova česta pitanja navode sljedeći dan unutar pokrajine te diljem Jiangsua, Zhejianga, Šangaja i Anhuija, 3 do 5 dana između ostalih pokrajina i 5 do 7 dana do nekih udaljenih područja. Ako narudžba prvo ide u skladište špeditera, dodajte međunarodno vrijeme prijevoza špeditera.

### Što znače 已签收 i 已代收 u praćenju ZTO Expressa?

`已签收` ("Signed for", Delivered) znači da ste vi, netko za vas ili skladište špeditera potpisali za paket — ako je otišao špediteru, pratite daljnju dionicu brojem špeditera. `已代收` ("Held at a collection point for the recipient", Ready for pickup) znači da ga preuzimno mjesto, poput paketne stanice (`驿站`), čuva da ga preuzmete.

### Koji je telefonski broj korisničke podrške ZTO Expressa?

U kontinentalnoj Kini nazovite `95311` (08:30 do 17:30 po kineskom vremenu) ili upotrijebite online korisničku podršku (`在线客服`) na zto.com i u ZTO-ovom WeChat mini programu. Pozivi s broja `95720` dolaze od dostavljača ZTO-a; za povrat novca ili nestale narudžbe prvo se obratite prodavatelju.

:::sources
- [ZTO Express: 运单查询 (waybill search)](https://www.zto.com/check) – kineski alat za praćenje, do 10 brojeva, obavijesti na WeChatu
- [ZTO Express: 关于中通 (about ZTO)](https://www.zto.com/introduce/about/home) – osnivanje, burzovna uvrštenja, paketi i mreža u 2025., Taobao od 2008.
- [ZTO Express: 首页 (home)](https://www.zto.com/) – 95311, 95720, aplikacija i WeChat
- [ZTO Express: Home (English)](https://en.zto.com/) – "Customer Service Hotline: 95311"
- [ZTO Express: 联系我们 (contact us)](https://www.zto.com/introduce/about/contact) – online korisnička podrška
- [ZTO Express: 常见问题 (FAQ)](https://www.zto.com/after/answers) – radno vrijeme linije, paketomati, naknade i područje dostave, promjene adrese, rokovi dostave, kopija tovarnog lista
- [ZTO Express: 服务网点查询 (branch search)](https://www.zto.com/service/station) – poslovnica koja pokriva adresu
- [ZTO Express: 投诉反馈 (complaints)](https://www.zto.com/after/complaint/problemTypes) – obrazac za pritužbe iza prijave
- [ZTO Express: 快递服务协议 (express service agreement)](https://mtoc.zto.com/agreement/service-protocol-pc.html) – opseg, načini dostave, provjera i potvrda dostave, povrati, orijentacijski rokovi, naknada štete i reklamacije
- [ZTO Express: 中通国际 (ZTO International)](https://www.zto.com/introduce/service/international) – međunarodni odjel grupe od 2014.
- [ZTO Express: 中通集运 (consolidation)](https://www.zto.com/introduce/service/concentrated) – međunarodna konsolidacija i njezini kontakti
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – provjera pri dostavi, pristanak za paketomate i stanice, žalbe
- [Universal Parcel Scraper: ZTO Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto) – oblici brojeva, nazivi koraka, što Peek prikazuje i izostavlja, ZTO-ova zagonetka za provjeru i provjere u pregledniku, prepoznavanje 14-znamenkastih brojeva koji počinju sa 73 ili 79 u pregledniku
:::
