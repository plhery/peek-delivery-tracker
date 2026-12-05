---
title: Jifan praćenje: JFGJ brojevi, skeniranja, pekinško vreme
description: Pratite Jifan (吉凡国际物流) paket iz Kine u SAD: JFGJ…CN format, značenja statusa, završna dostava UPS-om, pekinško vreme i kad pitati prodavca.
slug: jifan-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-05
---

Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, ili 吉凡国际物流) — logistička je kompanija iz Šendžena osnovana 2017. koja šalje pakete iz Kine u Sjedinjene Države vazduhom i morem, pri čemu UPS u SAD isporučuje njene pakete do 68 kg, navodi kompanija. Njeni brojevi za praćenje prate oblik `JFGJ` + devet cifara + `CN`. Nalepite svoj u gornje polje ili ga potražite velikim slovima na [alatu za praćenje Jifana](https://www.szjf56.cn/index/tracknumber/track).

## Broj za praćenje Jifana: kako izgleda

Sajt Jifana ne opisuje svoje brojeve, ali oni imaju jedan stalan oblik. JFGJ su inicijali kompanije: 吉凡国际, Jifan Guoji, „Jifan International“. Svaki primer ispod je izmišljen:

| Broj | Šta je to |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, devet cifara i CN: Jifan broj. |
| `JFGJ48291057CN` | Samo osam cifara: nije oblik Jifana i Peek ne navodi Jifan. Proverite da li nedostaje cifra. |
| `RR482910576CN` | Dva slova, devet cifara i CN: broj [China Posta](carrier:china-post), a ne Jifana, uprkos istom završetku CN. |

Na peektracker.com broj JFGJ…CN kraći za jednu cifru dobija napomenu: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." U Peek-u mala slova, razmaci i crtice nisu važni. Na alatu za praćenje Jifana unesite broj velikim slovima, bez razmaka.

**Gde ga pronaći.** U imejlu o slanju od prodavca ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

**Na sajtu Jifana.** Alat za praćenje, 快件跟踪 (praćenje paketa), ima dugme 跟踪(Track). Prima do 20 brojeva odjednom i pronalazi samo pakete iz poslednja dva meseca.

## Objašnjenje statusa praćenja Jifana

Alat za praćenje Jifana je na kineskom, ali su redovi praćenja (轨迹) na engleskom, najnoviji prvi, svaki sa svojim vremenom (时间). Iznad njih sažeti red daje odredište (目的地), status (状态) i najnoviji red. Dva statusa koja tamo možete videti:

| Šta piše alat za praćenje | Šta to znači za vas |
| --- | --- |
| `运输途中` | Kineski za „u tranzitu“. Pročitajte redove ispod da biste videli gde je paket zapravo. |
| `查询不到` | Kineski za „nije moguće pronaći“. Alat nema paket pod ovim brojem i ne prikazuje redove. |

Zatim dolaze sopstveni koraci Jifana u Kini, od podataka o porudžbini do odlaznog leta. Nijedan od njih ne navodi mesto. Redosledom kojim ih paket obično prolazi:

| Šta kaže Jifan | Šta to znači za vas | Šta prikazuje Peek |
| --- | --- | --- |
| `Order information received` | Prodavac je poslao Jifanu podatke o paketu. Jifan još nema paket. | "Label created" |
| `Arrive at the cross border receiving point` | Jifan sada ima paket na prijemnom mestu u Kini za pakete koji idu u inostranstvo. | "Received by carrier" |
| `Goods leave the operation center` | Paket je napustio operativni centar Jifana u Kini. | "In transit" |
| `Arrival at domestic internationality airport` | Na aerodromu u Kini, pre leta. `internationality` je sopstveni pravopis alata za praćenje. | "In transit" |

Posle leta redovi dolaze od agenta Jifana u Sjedinjenim Državama i od kompanije koja isporučuje: sletanje, uvozna carina, zatim sortirni centri. U SAD neki od ovih redova počinju gradom, saveznom državom i ZIP kodom. Alat za praćenje Jifana radi na istom sistemu kao onaj [CTTYEX-a](carrier:cttyex) i piše redove na isti način, pa stranica CTTYEX-a navodi formulacije na koje možete naići.

Peek čita red o uvoznom carinjenju kao "At customs". Prvi red dostavne kompanije u vašem regionu ostaje "In transit", a ne novi početak: Jifan ima paket još iz Kine. Red koji kaže da je paket isporučen prikazuje se kao "Delivered".

**Svako vreme je pekinško vreme.** Alat za praćenje Jifana ispisuje vremena bez vremenske zone. Svako je pekinško vreme (UTC+8), čak i za redove iz Sjedinjenih Država. Datum u Pekingu se menja u 16:00 UTC. Zato skeniranje obavljeno u Njujorku posle 11:00 zimi (u podne leti), ili u Los Anđelesu posle 08:00 zimi (09:00 leti), pokazuje datum sledećeg dana.

## Ko isporučuje pakete Jifana

Sajt Jifana navodi četiri linije, sve za Sjedinjene Države:

- **US economy small parcel** (美国经济小包-轻小件) za lagane, ravne predmete: ispod 360 g i tanje od 1,8 cm, direktnim teretnim letovima, isporučuje UPS svuda u SAD uključujući prekomorska ostrva i vojne adrese. Jifan navodi da se može pratiti celim putem. Oko 10 do 12 kalendarskih dana.
- **US air small parcel** (美国空运小包标快): 0 do 4,5 kg, direktnim teretnim letovima, isporučuje UPS („UPS MI“, piše Jifan) svuda u SAD uključujući prekomorska ostrva i vojne adrese. Oko 8 do 10 kalendarskih dana, navodi kompanija.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): mali paketi do 4,5 kg isporučuju se na isti način kao vazdušna linija. Veliki, od 4,5 do 68 kg, idu putem UPS Ground, samo u kopneni deo SAD. Oko 20 do 25 kalendarskih dana.
- **Oversize by sea** (美国海运超大件专线): 100 do 2.000 kg po komadu, brodovima Matson i COSCO, zatim kamionom do vrata, samo kopneni deo SAD. Oko 25 do 40 kalendarskih dana.

Za svoje ekonomične pakete i male pakete do 4,5 kg vazduhom ili morem Jifan navodi da jedan tovarni list pokriva celo putovanje (一单到底). Njegov alat za praćenje ne navodi dostavnu kompaniju i ne daje drugi broj. Ako vam je prodavac dao i broj UPS-a, možete ga pratiti preko [UPS-a](carrier:ups).

Jifan ne objavljuje pravila za primaoce o pokušajima dostave, obaveštenjima ili mestima za preuzimanje: ona pripadaju dostavnoj kompaniji. Pogledajte [propuštene dostave](guide:missed-delivery).

**Carina.** Sajt Jifana primaocima ne govori ništa o carinama ili porezima. Šta eventualno dugujete zavisi od vaše zemlje: pogledajte [paketi zadržani na carini](guide:customs).

## Paket Jifana se ne ažurira, izgubljen je ili vraćen

Klijenti Jifana su firme koje sa njim šalju pakete, a ne vi. Za zakašnjeli, izgubljeni, oštećeni ili vraćeni paket prvo kontaktirajte prodavca ili platformu.

**`查询不到` (nije moguće pronaći).** Proverite broj zbog greške u kucanju, unesite ga velikim slovima i pitajte prodavca ako i dalje ne uspeva. Paket prikazuje "Waiting for Jifan", a Peek nastavlja da proverava. Ako Jifan ni dva dana kasnije ne poznaje broj i niko drugi nije odgovorio za njega, Peek prikazuje: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Samo `Order information received`.** Jifan ima podatke o porudžbini, ne i paket. Ako nekoliko dana nema ničeg novog, pitajte prodavca da li je paket predat.

**Tišina posle aerodroma.** Posle `Arrival at domestic internationality airport` možda neće biti ničeg novog dok paket ne sleti ili ne stigne na carinu u SAD. Pomorski paketi traju nedeljama, pa su dugi razmaci za njih uobičajeni. Kada paket na putu nema novi red četiri dana, Peek ga označava danom najnovijeg reda ("No tracking update since Mon 12 Oct") i napominje da paketi često utihnu na dugim letovima, na carini ili tokom vikenda; posle tri nedelje bez novosti savetuje da umesto toga pitate prodavca. Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Na carini.** Alat za praćenje Jifana ne prikazuje nikakvu carinu ili naknadu za plaćanje. Zato ne može potvrditi SMS ili imejl koji od vas traži da platite za paket Jifana. Pročitajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts) pre nego što bilo šta platite.

**Izgubljen, oštećen ili vraćen.** Sajt Jifana nema ništa za primaoce o reklamacijama ili povraćajima. Svojim klijentima, pošiljaocima, poručuje da plaća za kašnjenja i da za izgubljeni paket vraća poštarinu i isplaćuje isti iznos još jednom. To je između Jifana i prodavca: zatražite od prodavca povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel), [oštećeni paketi](guide:damaged-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

**Isporučeno, ali ga nema.** Proverite oko svog doma i pitajte komšije, zatim javite prodavcu: pogledajte [isporučeno, ali nije primljeno](guide:delivered-not-received).

## Kontakt Jifana

Na [početnoj stranici](https://www.szjf56.cn/) Jifana, u odeljku 联系我们 (kontaktirajte nas):

- **Dežurna linija**: 400-186-0001, za upite (咨询电话), kineski servisni broj. Jifan ne navodi radno vreme i ne kaže da li odgovara iz inostranstva ili na engleskom.
- **Imejl**: 925930140@qq.com, adresa QQ Mail. Jifan ne navodi ko ga čita niti na kom jeziku.
- **Kancelarija**: Nanwan, Longgang District, Shenzhen.

Stranica je samo na kineskom, bez kontakt obrasca, četa ili pomoći za primaoce. Za svoju porudžbinu prvo se obratite prodavcu.

## Pratite paket Jifana pomoću Peek-a

[Peek](/) odmah imenuje Jifan iz broja JFGJ…CN ("Detected carrier"): nijedan drugi prevoznik kojeg Peek prati ne koristi taj oblik. Radi i link ka alatu za praćenje Jifana sa JFGJ brojem iza `nos=`; ako link sadrži više brojeva, Peek uzima prvi.

Za bilo koji drugi broj koji vam je dao prodavac nalepite ga svejedno: Peek prati više od 4.500 prevoznika. Ako oblik broja ne upućuje na jednog, Peek pita servise za praćenje dok ga dodajete ili odmah potom. Ako oni ne imenuju prevoznika, dodirnite "Change" i izaberite onog kojeg navodi prodavac, ili upotrebite "Change carrier" na paketu koji ste već dodali. Peek čita alat za praćenje Jifana samo za JFGJ brojeve: ako izaberete Jifan za drugi broj, red prevoznika kaže da Jifan "doesn’t issue numbers like this one".

Peek čita paket iz alata za praćenje Jifana: njegov status, svaki red na engleskom alata i zemlju u koju putuje. Kada red u SAD počinje gradom i saveznom državom, Peek ih postavlja kao mesto skeniranja i izostavlja ZIP kod. Svako vreme se čita kao pekinško i prikazuje u vremenskoj zoni vašeg uređaja; na peektracker.com i u iPhone i Android aplikacijama istorija se završava tekstom "Times are in your time zone:" i njenim nazivom.

Status u Peek-u prati najnoviji red koji razume, a sažeti status (`运输途中`) samo kad ne razume nijedan. Red koji Peek ne poznaje čita se po njegovim rečima.

Alat za praćenje Jifana ne prikazuje datum isporuke, težinu, naziv usluge, dostavnu kompaniju niti drugi broj, pa ih nema ni Peek. Nastavlja da prati JFGJ broj na alatu za praćenje Jifana do kraja.

Dok alat za praćenje Jifana odgovara, Peek proverava do svakih 10 minuta dok je paket na ekranu, ili sa uključenim obaveštenjima ako se dostava očekuje danas. Van ekrana sa isključenim obaveštenjima provere su obično svakog sata. Kada odgovara samo servis za praćenje, Peek proverava svakog sata, na svaka 3 sata čim je najnovije skeniranje staro jedan dan, i do svakih 15 minuta na dan kada krene na dostavu, samo dok ga imate otvorenog ili su obaveštenja uključena. Za provere kod samog prevoznika, posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek proverava svakog sata; i preko prevoznika i preko servisa za praćenje proverava na svakih 6 sati posle sedam dana bez novosti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za "Every scan", "Important steps" ili "Delivery only". Ne može da kontaktira Jifan ni prodavca umesto vas.

## Pitanja o praćenju Jifana

### Šta je Jifan International Logistics (吉凡国际物流)?

Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司), kompanija iz Šendžena osnovana 2017, kako navodi. Šalje pakete za firme iz Kine kupcima u Sjedinjenim Državama, vazduhom i morem. Njeni brojevi počinju sa `JFGJ` i završavaju se na `CN`.

### Kako da pratim broj JFGJ…CN?

Nalepite ga u gornje polje ili ga unesite velikim slovima bez razmaka u alat za praćenje Jifana, [快件跟踪 na szjf56.cn](https://www.szjf56.cn/index/tracknumber/track) (koji prima do 20 brojeva odjednom i pronalazi samo pakete iz poslednja dva meseca).

### Ko isporučuje pakete Jifana u SAD i koliko traje?

Sajt Jifana navodi da UPS isporučuje njegove američke vazdušne, ekonomične i male pomorske pakete Matson (UPS Ground za pomorske pakete od 4,5 do 68 kg; kamion do vrata za vangabaritni teret od 100 do 2.000 kg). Navedeni rokovi su oko 8 do 10 kalendarskih dana za vazdušni saobraćaj u SAD, 10 do 12 za male ekonomične pakete, 20 do 25 za pomorske pakete Matson i 25 do 40 za vangabaritni teret — ravnajte se prema proceni prodavca za svoju porudžbinu.

### Zašto vremena praćenja Jifana izgledaju jedan dan unapred?

Nisu pogrešna: alat za praćenje Jifana ispisuje svako skeniranje u pekinškom vremenu (UTC+8), čak i za skeniranja unutar Sjedinjenih Država. Peking je zimi 13 sati ispred Njujorka i 16 sati ispred Los Anđelesa, pa skeniranje posle 11:00 u Njujorku ili 08:00 u Los Anđelesu pokazuje datum sledećeg dana. Peek prikazuje svako vreme u vremenskoj zoni vašeg uređaja.

### Šta znači 查询不到 u alatu za praćenje Jifana?

To na kineskom znači „nije moguće pronaći“: nijedan paket na alatu za praćenje Jifana ne odgovara onome što ste uneli. Proverite grešku u kucanju, unesite broj velikim slovima i pitajte prodavca ako i dalje ne uspeva. Paketi stariji od dva meseca više nisu u alatu za praćenje.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (početna stranica)](https://www.szjf56.cn/) – naziv kompanije, osnovana 2017, samo linije za SAD, težine i dimenzije, dostava UPS i UPS Ground, Matson i COSCO, pokrivena područja, kalendarski dani, jedan tovarni list, obećanje naknade klijentima, dežurna linija, imejl, četvrt kancelarije
- [Jifan: 快件跟踪 (praćenje)](https://www.szjf56.cn/index/tracknumber/track) – kineski alat za praćenje koji pokreće 吉凡物流, dugme Track, kolone rezultata, paketi iz poslednja dva meseca, 20 brojeva odjednom
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja JFGJ i inicijali, link ka alatu za praćenje, sistem CTTYEX-a, sažeti statusi i engleski redovi, koraci Jifana u Kini, njegov agent i dostavna kompanija u inostranstvu, pekinško vreme, gradovi, savezne države i ZIP kodovi, šta Peek prikazuje i izostavlja
:::
