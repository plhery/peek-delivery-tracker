---
title: China Post praćenje: broj, statusi i ko dostavlja
description: Pratite paket China Post ili EMS koji se završava na CN: vrste brojeva UPU S10 (L, R, C, E, U), prevod kineskih skenova, lokalna pošta i 11183/11185.
slug: china-post-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

Pratite paket China Post ili EMS koji se završava na `CN` (dva slova, devet cifara i `CN`, međunarodni poštanski format UPU S10) na ems.com.cn ili u polju iznad. Pošto UPU dozvoljava jedan S10 broj po pošiljci, vaša nacionalna pošta — USPS u SAD, Royal Mail ili Parcelforce u Ujedinjenom Kraljevstvu, An Post u Irskoj, Canada Post u Kanadi ili Australia Post u Australiji — dostavlja ga pod istim brojem kad paket napusti Kinu; za zvanične potražnice China Post zahteva da pošiljalac pita svoju lokalnu poštu (linije China Posta: 8610 11183 za EMS, 8610 11185 za Postal Business).

## Broj za praćenje China Post: kako izgleda

Broj China Posta ima dva slova, devet cifara i `CN`: međunarodni poštanski format koji određuje Svetski poštanski savez (UPU). Prvo slovo označava vrstu pošiljke. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `LT000000005CN` | L: praćeni mali paket (pismonosna pošiljka). |
| `RR000000005CN` | R: preporučena pismonosna pošiljka. |
| `CP000000005CN` | C: paket. |
| `EA000000005CN` | E: EMS, ekspresna usluga China Posta. |
| `UA000000005CN` | U: mali paket sa robom „without customer-oriented tracking”, rečima UPU-a. Ne računajte na skenove u svojoj zemlji. |
| `ZS12345678501` | ZS, ZC ili ZA i 11 cifara: na njih takođe odgovara praćenje China Posta. |
| `LP12345678901234` | Nije China Post: logistička referenca [Cainiao](carrier:cainiao) (AliExpress). |
| `YT1234567890123456` | Nije China Post, nego [YunExpress](carrier:yunexpress). |

Poslednja od devet cifara je kontrolna cifra, pa pogrešno uneta cifra gotovo uvek čini broj nevažećim. UPU dozvoljava samo jedan takav broj po pošiljci, zbog čega isti broj radi na sajtu vaše pošte čim paket stigne u vašu zemlju.

Za neke pošiljke praćenje China Posta traži poslednje četiri cifre kontakt telefonskog broja na pošiljci.

## Objašnjenje statusa praćenja China Post

China Post piše svoje skenove na kineskom jeziku. Nazivi mesta stoje u zagradama, ovde prikazanim kao `【…】`: kineski sortirni centar ili, u inostranstvu, naziv zemlje na kineskom, poput `【英国】` za Ujedinjeno Kraljevstvo ili `【美国】` za SAD. Redosledom kojim ih paket susreće:

| China Post navodi | Šta znači za vas |
| --- | --- |
| `已揽收` | Primljeno: China Post ima paket. |
| `邮件到达【…】` | Stigao je u poštu ili sortirni centar China Posta. |
| `邮件离开【…】，正在发往下一站` | Napustio je tu poštu ka sledećoj stanici. |
| `【…】退回，备注:安检退回` | Sortirni centar ga je vratio na bezbednosnoj proveri i rešava ga pre daljeg slanja; ne vraća se pošiljaocu. Peek prikazuje „Needs attention”. |
| `送交出口海关` | Predato kineskoj izvoznoj carini. |
| `出口海关/留存待验` | Izvozna carina ga zadržava radi pregleda. |
| `出口海关/放行` | Izvozna carina ga je pustila. |
| `【…】已出口直封` | Zatvoreno u izvozni zaključak u jednoj od kineskih međunarodnih izmeničnih pošta. |
| `已交承运商运输` | Predato prevozniku na transport. |
| `航空公司接收`, `航空公司启运` | Avio-kompanija ga je preuzela, a zatim poletela sa njim. |
| `飞机进港` | Let je sleteo. |
| `到达寄达地处理中心` | Stigao je u centar za obradu u vašoj zemlji. |
| `送交境外进口海关` | Predato carini u vašoj zemlji. |
| `境外进口海关留存待验` | Tamošnja carina ga zadržava na pregledu. |
| `寄达地海关允许进口` | Carina ga je pustila u zemlju. |
| `离开【…】处理中心` | Napustio je taj centar. |
| `已到达【…】投递局` | Stigao je u vašu dostavnu poštu. |
| `【…】安排投递`, `邮件正在派送中` | Na isporuci. |
| `已试投/投递失败` | Vaša pošta je pokušala da ga dostavi i nije uspela. |
| `【…】已妥投`, `已签收` | Dostavljeno. |
| `已退回` | Vraćeno pošiljaocu. |

Poslednji skenovi dolaze od pošte vaše zemlje, a prenosi ih China Post, ponekad tek posle dostave. Sopstveno praćenje vaše pošte sa istim brojem ima poslednju deonicu iz prve ruke.

## Ko dostavlja pakete China Post u vašoj zemlji

China Post šalje paket avionom; u vašoj zemlji preuzima ga nacionalna pošta, kroz carinu sve do vaših vrata:

- **Sjedinjene Države**: [USPS](carrier:usps).
- **Ujedinjeno Kraljevstvo**: [Royal Mail](carrier:royal-mail). Sprovodi paket kroz britansku carinu i obaveštava vas ako treba platiti PDV ili carinu. EMS brojevi (koji počinju slovom E) umesto toga idu u [Parcelforce](carrier:parcelforce), britanskog EMS operatera.
- **Irska**: [An Post](carrier:an-post). Od 1. novembra 2026. EU dodaje naknadu za rukovanje od 2 € po vrsti proizvoda; ako je prodavnica nije naplatila na kasi, An Post je traži zajedno sa carinom i eventualnim PDV-om pre dostave.
- **Kanada**: [Canada Post](carrier:canada-post). Proverite broj u njenom alatu Track; ako se ništa ne pojavi, Canada Post traži da pošiljalac pokrene istragu kod pošte u svojoj zemlji.
- **Australija**: [Australia Post](carrier:australia-post). Navodi da praćenje pošiljaka iz inostranstva zavisi od usluge korišćene u zemlji slanja i da carina može da potraje do 15 dana.

Pokušaji dostave, obaveštenja i vreme čekanja paketa u pošti slede pravila vaše pošte; pogledajte njenu stranicu i [propuštena dostava](guide:missed-delivery). Paket koji ostane [nepreuzet](guide:uncollected-parcel) vraća se pošiljaocu. Carine, porezi i naknade za rukovanje za pakete iz inostranstva nalaze se u [paketi zadržani na carini](guide:customs).

## Praćenje China Post se ne ažurira, paket je izgubljen ili vraćen

**Još nema skenova.** China Post ne prikazuje ništa dok ne skenira paket; pre toga prodavnica je samo napravila nalepnicu. Pitajte prodavnicu kad je predala paket. Peek u međuvremenu prikazuje „Waiting for China Post”. Ako China Post ni dva dana kasnije ne prikazuje ništa za taj broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”

**Tišina posle napuštanja Kine.** Između leta i prvog skena vaše pošte mogu proći dani bez novosti. Proverite praćenje svoje pošte sa istim brojem. Broj koji počinje slovom U možda nikad neće dobiti skenove u vašoj zemlji. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ga nema.** Dostavu je obavila vaša pošta, pa počnite od njenog praćenja i dokaza o dostavi, a zatim se obratite prodavnici. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** China Post navodi da „for formal inquiry of all international items, the sender shall go to local post office”. USPS, Canada Post i Australia Post takođe upućuju primaoce pošiljaocu, koji se obraća pošti u zemlji slanja. Zato obavestite prodavnicu ili platformu i zatražite povraćaj novca ili novi paket; pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćeno.** `已退回` znači da se paket vraća pošiljaocu. Pitajte prodavnicu šta će učiniti; pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt broj China Post i korisnička služba

Prema engleskom sajtu China Posta pročitanom 10. novembra 2026, navedene su ove linije:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post ne navodi koje jezike govore. Zvanična potražnica mora da dođe od pošiljaoca, pa je prodavnica brža. Za dostavu, ponovnu dostavu ili carinu kontaktirajte svoju poštu.

## Praćenje paketa China Post u Peeku

[Peek](/) odmah prepoznaje dva slova, devet cifara i `CN` kao China Post kad je kontrolna cifra ispravna, osim ako počinje sa YY: to su brojevi YYposta. Sa pogrešnom kontrolnom cifrom Peek ga ne smatra brojem China Posta, a ako izaberete China Post, kaže da China Post „doesn’t issue numbers like this one”: proverite broj u mejlu prodavnice. Broj ZS, ZC ili ZA sa 11 cifara takođe se odmah prepoznaje kao China Post. Nalepite bilo koji drugi broj svejedno: Peek prati više od 4.500 prevoznika. Ako odabere pogrešnog prevoznika, izaberite China Post tasterom „Change”.

Peek čita sopstveno praćenje China Posta. Kad China Post zatraži cifre telefonskog broja, Peek umesto toga isprobava javni pregled na ems.com.cn; Peek ih nikad ne traži od vas. Ako i pregled odbije i nijedan servis za praćenje nema paket, Peek kaže da je potrebno više podataka: potražite broj na sajtu China Posta pomoću četiri cifre. China Post posetiocima daje samo tri najnovija skena, pa Peek dodaje datum prijema kad ga China Post navede i preuzima potpuniju istoriju od servisa za praćenje kad je neki ima.

Prikazuje status, istoriju sa poštom svakog skena (pošta napisana na kineskom imenovana po svom gradu, ili onako kako je napisana kad je Peek ne može smestiti) i odredišnu zemlju. Skenovi se prikazuju na engleskom gde Peek poznaje tekst China Posta, inače na kineskom. China Post beleži sopstvene skenove po kineskom vremenu, čak i dolazak u vašu zemlju; kasniji skenovi koje kopira od vaše nacionalne pošte obično zadržavaju lokalno vreme te pošte. Peek prikazuje svaki sken u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava tekstom „Times are in your time zone:” i njenim nazivom. China Post ne daje očekivani datum dostave, težinu ni mesto preuzimanja, a Peek izostavlja naziv usluge, kontakte, podatke pošiljaoca i primaoca, imena i telefone kurira i koordinate mape.

Za broj koji se završava na `CN`, čim China Post navede vašu zemlju, Peek sa istim brojem pita i vašu nacionalnu poštu (USPS, Royal Mail, An Post, Canada Post ili Australia Post; Parcelforce za EMS brojeve za Ujedinjeno Kraljevstvo) i prebacuje se na nju čim pokaže nove skenove, zadržavajući istoriju China Posta. Ako China Post ne navede nijednu zemlju, Peek polazi od vaše: u aplikacijama za iPhone i Android regiona postavljenog na telefonu; na peektracker.com zemlje iz koje ste dodali paket.

Peek proverava China Post svakog sata, i dok je na isporuci, a ručno osvežavanje čeka isto toliko (samo preko servisa za praćenje na sat vremena i svaka 3 sata posle mirnog dana); posle sedam dana bez novosti na „Label created” proverava svakih 6 sati. Kad vaša pošta preuzme dostavu, Peek prati tempo prevoznika koji dostavlja paket. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Peek može da vas obaveštava za „Every scan”, „Important steps” ili „Delivery only”. Ne može umesto vas da kontaktira China Post, vašu poštu ni prodavnicu.

## Pitanja o praćenju China Post

### Gde je moj paket China Post?

Proverite poslednji sken: kineski sortirni centar u zagradama (`【…】`) znači da je još u Kini; čim se pojavi `到达寄达地处理中心`, stigao je u vašu zemlju i isti `CN` broj možete da pratite na sajtu vaše nacionalne pošte.

### Zašto se moje praćenje China Post ne ažurira?

Praćenje obično zastane tokom međunarodnog leta ili uvozne carine između izvoznog skena China Posta i prvog skena vaše nacionalne pošte. Imajte na umu da su brojevi koji počinju sa `U` (`UA…CN`) mali paketi UPU-a bez praćenja za kupce i u inostranstvu možda neće imati skenova.

### Koliko dugo traje dostava China Posta?

Rokovi dostave zavise od odabrane usluge (ekspresni EMS u odnosu na standardnu pismonosnu pošiljku ili paket) i odredišne zemlje, pa pratite procenu prikazanu na porudžbini u prodavnici ili na platformi.

### Šta znači 已妥投 u praćenju China Post?

Znači dostavljeno (na primer `【英国】已妥投` = dostavljeno u Ujedinjenom Kraljevstvu). Pošto je završnu dostavu obavila vaša lokalna nacionalna pošta, najpre proverite njeno praćenje i dokaz o dostavi ako ništa nije stiglo: pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

### Ko dostavlja pakete China Post u SAD, Ujedinjenom Kraljevstvu, Irskoj, Kanadi ili Australiji?

Vaša nacionalna pošta pod potpuno istim `CN` brojem: USPS u SAD, Royal Mail u Ujedinjenom Kraljevstvu (Parcelforce za `E…CN` EMS pošiljke), An Post u Irskoj, Canada Post u Kanadi i Australia Post u Australiji.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – državna nacionalna pošta
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – brend EMS
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – sajtovi za praćenje, zvanične potražnice od pošiljaoca
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – brojevi za Logistics and EMS i Postal Business
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – oblik broja, slova usluga, raspon U bez praćenja, jedan broj po pošiljci
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail sprovodi robu kroz britansku carinu i javlja da li treba platiti PDV ili carinu
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € po vrsti proizvoda od 1. novembra 2026, plaćeno na kasi ili poštanskoj službi pre dostave
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – paketi koji stižu u Kanadu, pošiljalac istražuje, rokovi
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – praćenje zavisi od usluge u zemlji slanja
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – do 15 dana
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – pošiljke iz inostranstva: upit preko pošte pošiljaoca
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tekstovi skenova China Posta, provera telefonskih cifara, javni pregled u pregledaču i šta Peek prikazuje
:::
