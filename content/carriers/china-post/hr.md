---
title: China Post praćenje: broj, statusi i tko dostavlja
description: Pratite paket China Post ili EMS koji završava na CN: vrste brojeva UPU S10 (L, R, C, E, U), prijevod kineskih skenova, lokalna pošta i 11183/11185.
slug: china-post-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

Pratite paket China Post ili EMS koji završava na `CN` (dva slova, devet znamenki i `CN`, međunarodni poštanski format UPU S10) na ems.com.cn ili u polju iznad. Budući da UPU dopušta jedan S10 broj po pošiljci, vaša nacionalna pošta — USPS u SAD-u, Royal Mail ili Parcelforce u Ujedinjenom Kraljevstvu, An Post u Irskoj, Canada Post u Kanadi ili Australia Post u Australiji — dostavlja ga pod istim brojem kad paket napusti Kinu; za službene potražnice China Post zahtijeva da pošiljatelj pita svoj lokalni poštanski ured (linije China Posta: 8610 11183 za EMS, 8610 11185 za Postal Business).

## Broj za praćenje China Post: kako izgleda

Broj China Posta ima dva slova, devet znamenki i `CN`: međunarodni poštanski format koji određuje Svjetska poštanska unija (UPU). Prvo slovo označava vrstu pošiljke. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `LT000000005CN` | L: praćeni mali paket (pismovna pošiljka). |
| `RR000000005CN` | R: preporučena pismovna pošiljka. |
| `CP000000005CN` | C: paket. |
| `EA000000005CN` | E: EMS, ekspresna usluga China Posta. |
| `UA000000005CN` | U: mali paket s robom „without customer-oriented tracking“, riječima UPU-a. Ne računajte na skenove u svojoj državi. |
| `ZS12345678501` | ZS, ZC ili ZA i 11 znamenki: na njih također odgovara praćenje China Posta. |
| `LP12345678901234` | Nije China Post: logistička referenca [Cainiao](carrier:cainiao) (AliExpress). |
| `YT1234567890123456` | Nije China Post, nego [YunExpress](carrier:yunexpress). |

Posljednja od devet znamenki je kontrolna znamenka, pa pogrešno upisana znamenka gotovo uvijek čini broj nevaljanim. UPU dopušta samo jedan takav broj po pošiljci, zbog čega isti broj radi na stranici vaše pošte čim paket stigne u vašu državu.

Za neke pošiljke praćenje China Posta traži posljednje četiri znamenke kontaktnog telefonskog broja na pošiljci.

## Objašnjenje statusa praćenja China Post

China Post piše svoje skenove na kineskom jeziku. Nazivi mjesta stoje u zagradama, ovdje prikazanim kao `【…】`: kineski sortirni ured ili, u inozemstvu, naziv države na kineskom, poput `【英国】` za Ujedinjeno Kraljevstvo ili `【美国】` za SAD. Redoslijedom kojim ih paket susreće:

| China Post navodi | Što znači za vas |
| --- | --- |
| `已揽收` | Primljeno: China Post ima paket. |
| `邮件到达【…】` | Stigao je u poštanski ured ili sortirni centar China Posta. |
| `邮件离开【…】，正在发往下一站` | Napustio je taj ured prema sljedećoj postaji. |
| `【…】退回，备注:安检退回` | Sortirni centar vratio ga je na sigurnosnoj provjeri i rješava ga prije daljnjeg slanja; ne vraća se pošiljatelju. Peek prikazuje „Needs attention“. |
| `送交出口海关` | Predočeno kineskoj izvoznoj carini. |
| `出口海关/留存待验` | Izvozna carina ga zadržava radi pregleda. |
| `出口海关/放行` | Izvozna carina ga je pustila. |
| `【…】已出口直封` | Zatvoreno u izvozni zaključak u jednom od kineskih međunarodnih izmjeničnih ureda. |
| `已交承运商运输` | Predano prijevozniku na prijevoz. |
| `航空公司接收`, `航空公司启运` | Zrakoplovna tvrtka ga je preuzela, a zatim poletjela s njim. |
| `飞机进港` | Let je sletio. |
| `到达寄达地处理中心` | Stigao je u centar za obradu u vašoj državi. |
| `送交境外进口海关` | Predočeno carini u vašoj državi. |
| `境外进口海关留存待验` | Tamošnja carina ga zadržava na pregledu. |
| `寄达地海关允许进口` | Carina ga je pustila u zemlju. |
| `离开【…】处理中心` | Napustio je taj centar. |
| `已到达【…】投递局` | Stigao je u vaš dostavni ured. |
| `【…】安排投递`, `邮件正在派送中` | U dostavi. |
| `已试投/投递失败` | Vaša pošta pokušala ga je dostaviti i nije uspjela. |
| `【…】已妥投`, `已签收` | Dostavljeno. |
| `已退回` | Vraćeno pošiljatelju. |

Posljednji skenovi dolaze od pošte vaše države, a prenosi ih China Post, ponekad tek nakon dostave. Vlastito praćenje vaše pošte s istim brojem ima posljednju dionicu iz prve ruke.

## Tko dostavlja pakete China Post u vašoj državi

China Post šalje paket zrakoplovom; u vašoj državi preuzima ga nacionalna pošta, kroz carinu sve do vaših vrata:

- **Sjedinjene Države**: [USPS](carrier:usps).
- **Ujedinjeno Kraljevstvo**: [Royal Mail](carrier:royal-mail). Provodi paket kroz britansku carinu i obavještava vas ako treba platiti PDV ili carinu. EMS brojevi (koji počinju slovom E) umjesto toga idu u [Parcelforce](carrier:parcelforce), britanskog EMS operatora.
- **Irska**: [An Post](carrier:an-post). Od 1. studenoga 2026. EU dodaje naknadu za rukovanje od 2 € po vrsti proizvoda; ako je trgovina nije naplatila na blagajni, An Post je traži zajedno s carinom i eventualnim PDV-om prije dostave.
- **Kanada**: [Canada Post](carrier:canada-post). Provjerite broj u njezinu alatu Track; ako se ništa ne pojavi, Canada Post traži da pošiljatelj pokrene istragu kod pošte u svojoj državi.
- **Australija**: [Australia Post](carrier:australia-post). Navodi da praćenje pošiljaka iz inozemstva ovisi o usluzi korištenoj u državi slanja te da carina može potrajati do 15 dana.

Pokušaji dostave, obavijesti i vrijeme čekanja paketa u poštanskom uredu slijede pravila vaše pošte; pogledajte njezinu stranicu i [propuštena dostava](guide:missed-delivery). Paket koji ostane [nepreuzet](guide:uncollected-parcel) vraća se pošiljatelju. Carine, porezi i naknade za rukovanje za pakete iz inozemstva nalaze se u [paketi zadržani na carini](guide:customs).

## Praćenje China Post se ne ažurira, paket je izgubljen ili vraćen

**Još nema skenova.** China Post ne prikazuje ništa dok ne skenira paket; prije toga trgovina je samo izradila naljepnicu. Pitajte trgovinu kad je predala paket. Peek u međuvremenu prikazuje „Waiting for China Post“. Ako China Post ni dva dana poslije ne prikazuje ništa za taj broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Tišina nakon napuštanja Kine.** Između leta i prvog skena vaše pošte mogu proći dani bez novosti. Provjerite praćenje svoje pošte s istim brojem. Broj koji počinje slovom U možda nikad neće dobiti skenove u vašoj državi. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ga nema.** Dostavu je obavila vaša pošta, pa počnite od njezina praćenja i dokaza o dostavi, a zatim se obratite trgovini. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** China Post navodi da „for formal inquiry of all international items, the sender shall go to local post office“. USPS, Canada Post i Australia Post također upućuju primatelje pošiljatelju, koji se obraća pošti u državi slanja. Zato obavijestite trgovinu ili platformu i zatražite povrat novca ili novi paket; pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćeno.** `已退回` znači da se paket vraća pošiljatelju. Pitajte trgovinu što će učiniti; pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj China Post i korisnička služba

Prema engleskoj stranici China Posta pročitanoj 10. studenoga 2026., navedene su ove linije:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post ne navodi koje jezike govore. Službena potražnica mora doći od pošiljatelja, pa je trgovina brža. Za dostavu, ponovnu dostavu ili carinu kontaktirajte svoju poštu.

## Praćenje paketa China Post u Peeku

[Peek](/) odmah prepoznaje dva slova, devet znamenki i `CN` kao China Post kad je kontrolna znamenka ispravna, osim ako počinje s YY: to su brojevi YYposta. S pogrešnom kontrolnom znamenkom Peek ga ne smatra brojem China Posta, a ako odaberete China Post, kaže da China Post „doesn’t issue numbers like this one“: provjerite broj u e-poruci trgovine. Broj ZS, ZC ili ZA s 11 znamenki također se odmah prepoznaje kao China Post. Zalijepite bilo koji drugi broj svejedno: Peek prati više od 5.500 prijevoznika. Ako odabere pogrešnog prijevoznika, izaberite China Post tipkom „Change“.

Peek čita vlastito praćenje China Posta. Kad China Post zatraži znamenke telefonskog broja, Peek umjesto toga isprobava javni pregled na ems.com.cn; Peek ih nikad ne traži od vas. Ako i pregled odbije i nijedan servis za praćenje nema paket, Peek kaže da je potrebno više podataka: potražite broj na stranici China Posta pomoću četiri znamenke. China Post posjetiteljima daje samo tri najnovija skena, pa Peek dodaje datum primitka kad ga China Post navede i preuzima potpuniju povijest od servisa za praćenje kad je neki ima.

Prikazuje status, povijest s uredom svakog skena (ured napisan na kineskom imenovan prema svom gradu, ili onako kako je napisan kad ga Peek ne može smjestiti) i odredišnu državu. Skenovi se prikazuju na engleskom gdje Peek poznaje tekst China Posta, inače na kineskom. China Post bilježi vlastite skenove po kineskom vremenu, čak i dolazak u vašu državu; kasniji skenovi koje kopira od vaše nacionalne pošte obično zadržavaju lokalno vrijeme te pošte. Peek prikazuje svaki sken u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android povijest završava tekstom „Times are in your time zone:“ i njezinim nazivom. China Post ne daje očekivani datum dostave, težinu ni mjesto preuzimanja, a Peek izostavlja naziv usluge, kontakte, podatke pošiljatelja i primatelja, imena i telefone dostavljača te koordinate karte.

Za broj koji završava na `CN`, čim China Post navede vašu državu, Peek s istim brojem pita i vašu nacionalnu poštu (USPS, Royal Mail, An Post, Canada Post ili Australia Post; Parcelforce za EMS brojeve za Ujedinjeno Kraljevstvo) i prebacuje se na nju čim pokaže nove skenove, zadržavajući povijest China Posta. Ako China Post ne navede nijednu državu, Peek polazi od vaše: u aplikacijama za iPhone i Android regije postavljene na telefonu; na peektracker.com države iz koje ste dodali paket.

Peek provjerava China Post svaki sat, i dok je u dostavi, a ručno osvježavanje čeka jednako toliko (samo putem servisa za praćenje svakog sata i svaka 3 sata nakon mirnog dana); nakon sedam dana bez novosti na „Label created“ provjerava svakih 6 sati. Kad vaša pošta preuzme dostavu, Peek slijedi tempo prijevoznika koji dostavlja paket. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Peek vas može obavještavati za „Every scan“, „Important steps“ ili „Delivery only“. Ne može umjesto vas kontaktirati China Post, vašu poštu ni trgovinu.

## Pitanja o praćenju China Post

### Gdje je moj paket China Post?

Provjerite posljednji sken: kineski sortirni ured u zagradama (`【…】`) znači da je još u Kini; čim se pojavi `到达寄达地处理中心`, stigao je u vašu državu i isti `CN` broj možete pratiti na stranici vaše nacionalne pošte.

### Zašto se moje praćenje China Post ne ažurira?

Praćenje obično zastane tijekom međunarodnog leta ili uvozne carine između izvoznog skena China Posta i prvog skena vaše nacionalne pošte. Imajte na umu da su brojevi koji počinju s `U` (`UA…CN`) mali paketi UPU-a bez praćenja za kupce i u inozemstvu možda neće imati skenova.

### Koliko dugo traje dostava China Posta?

Rokovi dostave ovise o odabranoj usluzi (ekspresni EMS u odnosu na standardnu pismovnu pošiljku ili paket) i odredišnoj državi, pa pratite procjenu prikazanu na narudžbi u trgovini ili na platformi.

### Što znači 已妥投 u praćenju China Post?

Znači dostavljeno (primjerice `【英国】已妥投` = dostavljeno u Ujedinjenom Kraljevstvu). Budući da je završnu dostavu obavila vaša lokalna nacionalna pošta, najprije provjerite njezino praćenje i dokaz o dostavi ako ništa nije stiglo: pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

### Tko dostavlja pakete China Post u SAD-u, Ujedinjenom Kraljevstvu, Irskoj, Kanadi ili Australiji?

Vaša nacionalna pošta pod potpuno istim `CN` brojem: USPS u SAD-u, Royal Mail u Ujedinjenom Kraljevstvu (Parcelforce za `E…CN` EMS pošiljke), An Post u Irskoj, Canada Post u Kanadi i Australia Post u Australiji.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – državna nacionalna pošta
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – brend EMS
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – stranice za praćenje, službene potražnice od pošiljatelja
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – brojevi za Logistics and EMS i Postal Business
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – oblik broja, slova usluga, raspon U bez praćenja, jedan broj po pošiljci
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail provodi robu kroz britansku carinu i javlja treba li platiti PDV ili carinu
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € po vrsti proizvoda od 1. studenoga 2026., plaćeno na blagajni ili poštanskoj službi prije dostave
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – paketi koji stižu u Kanadu, pošiljatelj istražuje, rokovi
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – praćenje ovisi o usluzi u državi slanja
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – do 15 dana
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – pošiljke iz inozemstva: upit preko pošte pošiljatelja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tekstovi skenova China Posta, provjera telefonskih znamenki, javni pregled u pregledniku i što Peek prikazuje
:::
