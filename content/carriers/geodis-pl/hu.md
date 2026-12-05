---
title: GEODIS Poland csomagkövetés: PL-szám, státuszok, kézbesítés
description: Kövesse a GEODIS Poland (korábban PEKAES) küldeményét a Strefa Klienta felületén: PL + 16 számjegy, státuszok, raklapszállítás és +48 22 460 26 26.
slug: geodis-poland-csomagkovetes
published: 2026-12-02
updated: 2026-12-02
---

A GEODIS Poland (a błoniei székhelyű GEODIS Road Network, amely 2021-es felvásárlásáig PEKAES néven működött) az SNCF tulajdonában lévő GEODIS lengyelországi raklap- és csomaghálózata, amely Lengyelországon belül alapesetben 24–48 órás szállítási időt ad meg (magáncímekre a raklapokat hétfőtől péntekig, 8:00 és 16:00 óra között kézbesítik). A teendő attól függ, mit kapott a feladótól:

- **PL-lel kezdődő, 16 számjegyből álló szám vagy Strefa Klienta-link:** GEODIS Poland küldemény, csomag vagy raklap. Illessze be bármelyiket a fenti mezőbe, vagy keressen rá a számra a GEODIS Poland saját nyomkövetőjén, a [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/) oldalon.
- **Más GEODIS-szám:** a Peek egy másik GEODIS-nyomkövetőt is olvas, a GEODIS France rendszerét, amelynek számai 1G-vel kezdődnek (lentebb). A geodis.com keresője a légi, tengeri és utolsó mérföldes küldeményeket találja meg, a közúti szállítmányokat pedig a Strefa Klienta felületére irányítja.
- **Nincs szám:** a webáruház vagy a feladó adja meg, leggyakrabban a rendelés visszaigazolásában vagy a feladási e-mailben.

## GEODIS Poland nyomkövetési szám: formátum és hol találja

A GEODIS kizárólag vállalkozásoknak dolgozik, így a szám annál van, aki a GEODIS-szal feladta a küldeményt — rendszerint az üzletnél vagy a gyártónál: ha nincs meg, kérje el a feladótól. Még mindig nincs meg? Nézze meg, [hogyan találja meg a nyomkövetési számot](guide:find-tracking-number).

| Szám (kitalált) | Mi ez |
| --- | --- |
| `PL4829105736491827` | PL és 16 számjegy: GEODIS Poland küldeményszám, amelyet a nyomkövető „Shipment No.” néven jelez. |
| `1G0000000000` | 1G és 10 nagybetű vagy számjegy: a franciaországi [GEODIS](carrier:geodis) száma, amelyet a GEODIS francia címzetti felületén, nem pedig a Strefa Klienta oldalon lehet követni. |

A Strefa Klienta felületén írja be a számot az „Enter Shipment No.” mezőbe, majd kattintson a „Search” gombra. Ha a nyomkövető válasza `Shipment with such number does not exist`, nem ismeri a számot: lépjen kapcsolatba az üzlettel vagy a feladóval, ahogyan a GEODIS is javasolja, ha egy szám nem működik. A lengyel nyelvű `Proszę wprowadzić właściwy numer przesyłki.` üzenet érvényes küldeményszámot kér: ellenőrizze, nincs-e benne elgépelés.

## Mit jelentenek a GEODIS Poland nyomkövetési státuszai

A Strefa Klienta lengyelül és angolul érhető el. A keresés először egy összegzést mutat: a státuszt, a célországot, a terminálokat, a dátumokat, a darabszámot, valamint a kézbesítési irányítószámot és települést. A „Details” hivatkozás megnyitja a beolvasásokat, mindegyiknél az időponttal és a terminál helyével. Az angol oldal szövegezései abban a sorrendben, ahogyan egy küldemény általában találkozik velük:

| A GEODIS ezt írja | Mit jelent ez Önnek |
| --- | --- |
| `Received from the sender` | A GEODIS átvette a küldeményt a feladótól. |
| `Inbound Scan From Driver to Terminal` | A sofőr bevitte a küldeményt egy terminálra: a felvétel után a gyűjtőterminálra, vagy az `Outbound for Delivery` után egy körút végén a kézbesítő terminálra. Ha nem előzte meg `Consignee Absent` vagy `Failed delivery (SMS)`, azon a körúton nem történt kézbesítési kísérlet: a küldemény a következő körre vár. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Elindult erről a terminálról teherautóval az Ön címét kiszolgáló terminál felé. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Megérkezett arra a terminálra, ahonnan kézbesíteni fogják. |
| `Awaiting Delivery` | Ezen a terminálon várja a kiszállítási kört. |
| `Outbound for Delivery` | A kézbesítő járművön van. |
| `Consignee Absent` | A sofőr nem találta Önt a címen. |
| `Failed delivery (SMS)` | Sikertelen kézbesítési kísérlet, SMS-ben megerősítve. |
| `Awaiting designation of new delivery date` | A GEODIS új kézbesítési időpont kijelölésére vár. |
| `Awaiting Decision` | A GEODIS a feladó utasítására vár. |
| `Delivery Refusal` | A címzett megtagadta a küldemény átvételét. |
| `Request for Return` | A GEODIS visszaküldési utasítást kapott: a küldemény úton van vissza a feladóhoz, de még nem ért oda. |
| `Delivered` | Kézbesítve. A `Delivered (SMS)` ugyanezt jelenti, SMS-ben megerősítve. |
| `Claim Received` | Reklamációt rögzítettek. Ez csak adminisztratív bejegyzés; a küldemény nem mozog. |

Néhány beolvasás fennakadást jelez: `Stopped at Hub` és `Stopped at Collection Terminal` (a küldeményt egy elosztóközpontban vagy az első terminálon feltartóztatták), `Not Dispatched` (lemaradt a tervezett járműről vagy körről, de továbbra is a hálózatban van) és `Failure`. A `Pseudoscan` kezdetű sor érvényteleníti a megelőző kézbesítési, visszaküldési és reklamációs bejegyzéseket. A lengyel oldal ugyanezeket a lépéseket lengyelül mutatja, például `wydanie do dostawy` a kiszállításra kiadásnál és `doręczone` a kézbesítésnél. A szakaszokról bővebben a [nyomkövetési státuszok](guide:tracking-statuses) útmutatóban olvashat.

## GEODIS kézbesítés Lengyelországban: házhoz szállítás, értesítés és átvétel

A GEODIS 2024. november 4. óta hatályos általános szerződési feltételei rögzítik a kézbesítés rendjét. Ezek a megbízót — a szállítást megrendelő vállalkozást (rendszerint a webáruházat) — kötik, és a legtöbb kézbesítési szabályt raklapos (gyűjtő) küldeményekre adják meg:

- **Sikertelen kézbesítés.** Ha nincs otthon, a sofőr értesítést hagy a próbálkozásról. A második sikertelen kísérlet után a küldemény visszamegy a feladóhoz; akkor is visszaküldik, ha megtagadja az átvételt vagy a feladó hibás címet adott meg. Lásd a [sikertelen kézbesítés](guide:missed-delivery) és a [visszaküldve a feladónak](guide:returned-to-sender) oldalakat.
- **Raklapok magáncímre.** A GEODIS ezeket csak munkanapokon, hétfőtől péntekig 8:00 és 16:00 között szállítja ki. A megbízónak meg kell adnia az Ön mobilszámát: a GEODIS erre küldi az értesítéseket, és előre egyezteti a kézbesítést telefonon, SMS-ben vagy e-mailben, legkésőbb a lehetséges szállítás napján telefonálva. Ha két munkanapon belül nem éri el Önt, felveszi a kapcsolatot a megbízóval, és visszaküldi a küldeményt a feladónak.
- **Lerakodás.** A sofőr a magáncímre érkező raklapot talajszinten rakja le, vagy a legközelebbi biztonságos, szilárd burkolatú helyen, ha a teherautó ott nem tud biztonságosan megállni. A bevitel („wniesienie”), a pontos óra, valamint a 10:00 vagy 12:00 előtti kézbesítés (csak egyes irányítószámoknál) külön megrendelhető szolgáltatás, amelyet a megbízó kérhet.
- **Termináli átvétel.** Ha a megbízó azt kéri, hogy Ön egy GEODIS-terminálon vegye át a küldeményt, az az utasítástól számítva 48 órát vár, munkanapokban számolva. Hétfőtől péntekig 11:00 és 16:00 között veheti át; utána visszamegy a feladóhoz.
- **Utánvét.** Fizethet készpénzzel, kártyával, BLIK-kel vagy más, a GEODIS által elfogadott készpénzmentes móddal, legfeljebb 10 000 PLN összegig.
- **Aláírás.** A sofőr eszközén vagy a fuvarokmányokon ír alá. A GEODIS feltételei szerint az aláírás előtt nem ellenőrizheti a tartalmat, ezért vizsgálja meg a csomagolást, és minden sérülést vagy hiányt azonnal jegyeztessen fel az okmányokra.

## Késő, sérült vagy meg nem érkezett GEODIS Poland küldemény

**Nem frissül.** Ha napokig nem jön új beolvasás, nézze meg a [nem frissülő nyomkövetés](guide:tracking-not-updating) oldalt, és érdeklődjön a webáruháznál.

**Késés.** A lengyel fogyasztóvédelmi hatóság, az UOKiK szerint az eladónak haladéktalanul, de legfeljebb a vásárlástól számított 30 napon belül kell teljesítenie, hacsak másként nem állapodtak meg. Ezután póthatáridőt adhat az eladónak, és ha az áru továbbra sem érkezik meg, elállhat a szerződéstől.

**Sérült vagy hiányzó áru.** Átvételkor vegyen fel a sofőrrel kárjegyzőkönyvet („protokół szkody”) a GEODIS nyomtatványán, mindkettőjük aláírásával. A rejtett sérülést vagy hiányt az átvételtől számított 7 napon belül jelentse be a GEODIS felé; a reklamálónak kell bizonyítania, hogy a kár a kézbesítés előtt keletkezett. Őrizze meg az árut a GEODIS szemléjéhez, és készítsen dátummal és időponttal ellátott fotókat. A GEODIS reklamációs űrlapja figyelmeztet, hogy önmagában a kárjegyzőkönyv még nem számít reklamációnak. Lásd a [sérült csomag](guide:damaged-parcel) útmutatót.

**Ki reklamálhat.** A GEODIS feltételei alapján a reklamációt a megbízó vagy az általa írásban meghatalmazott személy nyújthatja be. Írásban kell elküldeni a błoniei reklamációs osztálynak, késedelem nélkül: sérülés vagy hiány esetén az átvételtől számított 14 napon belül, késés vagy elveszés esetén a tervezett kézbesítési naptól számított 21 napon belül. Vevőként az üzlettel intézi az ügyet: az UOKiK álláspontja szerint az eladó felel a csomagért addig, amíg Ön át nem veszi, még akkor is, ha a kárt a fuvarozó okozta — ezért az eladónál reklamál, aki ezután a fuvarozó felé érvényesíti igényét.

## GEODIS Poland elérhetőségek és ügyfélszolgálat

A GEODIS lengyelországi elérhetőségei 2026. november 14-én ellenőrizve:

- **Ügyfélszolgálat (Dział Obsługi Klienta):** +48 22 460 26 26, a Strefa Klienta lengyel oldalán megadott szám. Nyitvatartási idő nincs feltüntetve.
- **Reklamáció postán:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. A reklamációs és kárjegyzőkönyv-nyomtatványok a Strefa Klienta felületén találhatók.
- **Telephelyek:** a [GEODIS lengyel kapcsolatoldala](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) 42 lengyelországi helyszínt sorol fel címekkel, köztük a GEODIS Road Network kirendeltségeit.
- **Online űrlap:** a geodis.com oldalon lévő űrlap árajánlatkéréshez készült, és cégnevet kér: vállalkozásoknak szól.

## GEODIS Poland csomag követése a Peekkel

A PL és 16 számjegy nem kizárólag a GEODIS saját formátuma (a PL Lengyelországot jelöli), ezért a Peek pusztán a számból nem tudja biztosan felismerni a GEODIS Polandot. Ettől még nyugodtan illessze be: a Peek több mint 5 500 fuvarozót követ. Megkérdezi a GEODIS Polandot, hogy ismeri-e a számot, és ha igen, a „GEODIS Poland has this parcel.” feliratot jeleníti meg. Ha a GEODIS még nem listázza a küldeményt, a csomagnál a „Probably GEODIS Poland” és a „Waiting for GEODIS Poland’s first scan” jelenik meg, miközben a Peek tovább kérdez; ha egy hét után sem szerepel a GEODIS-nál, a Peek azt javasolja, hogy ellenőrizze a számot a feladónál, vagy válasszon másik fuvarozót. A fuvarozó kézi beállításához nyomja meg a „Change” gombot a fuvarozó sorában, és válassza a „GEODIS Poland” opciót a „Fits this number” alatt, vagy keressen rá — a Pekaes beírása is megtalálja. Önmagában a „GEODIS” a GEODIS France-ot jelenti. Már hozzáadott csomagnál használja a „Change carrier” opciót. A számot tartalmazó Strefa Klienta-linknél minderre nincs szükség: a Peek automatikusan GEODIS Polandként veszi fel.

A Peek angolul olvassa a Strefa Klienta felületét, és megmutatja a státuszt, az egyes beolvasásokat a GEODIS angol szövegezésével és a terminál helyével, a kézbesítés idejét és a célországot. A lengyelországi terminálok beolvasásait varsói idő szerint olvassa; külföldi terminálnál a helyi óra marad érvényben. A Peek minden időpontot az Ön készülékének időzónájában jelenít meg; a peektracker.com weboldalon, valamint az iPhone- és Android-alkalmazásokban az előzmények végén a „Times are in your time zone:” felirat és az időzóna neve látható. Amikor egy `Pseudoscan` sor törli a korábbi beolvasásokat, a Peek is eltávolítja azokat, a `Claim Received` pedig változatlanul hagyja a státuszt. A GEODIS nyomkövetője nem ad meg várható kézbesítési dátumot, súlyt, szolgáltatásnevet, címzettnevet vagy kézbesítési igazolást. A Peek nem jeleníti meg a kézbesítési irányítószámot, a darabszámot, a terminálkódokat, valamint a megjegyzéseket, amelyek az aláíró nevét is tartalmazhatják. Amíg a küldemény úton van, a Peek az Ön térképén a kézbesítési településnél zárhatja le az útvonalat; a megosztott linkek ezt nem mutatják.

Amíg a küldemény meg van nyitva, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőrzi az állapotot, azon a napon pedig, amikor a GEODIS kiszállításra szkenneli a küldeményt, helyi idő szerint reggel 6:00-tól akár 2 percenként, amíg a GEODIS saját nyomkövetője válaszol (csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Két napnyi változatlanság után (12 óra után, amíg a küldemény „Label created” vagy „Received by carrier” állapotban van) a Peek óránként ellenőriz. Ha hét napja nincs újdonság, és a küldemény még „Label created” állapotú, 6 óránként ellenőriz. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Kérhet értesítést minden beolvasásról, a fontosabb lépésekről vagy csak a kézbesítés napjáról. A Peek nem tud kézbesítési napot kijelölni, átvételt szervezni vagy reklamációt beadni: hívja a GEODIS-t, vagy keresse meg az üzletet.

## Kérdések a GEODIS Poland csomagkövetésről

### A GEODIS Poland ugyanaz, mint a PEKAES?

Igen. A GEODIS 2021-ben felvásárolta a PEKAES-t, és a hálózatot ma a GEODIS Road Network üzemelteti. A nyomkövetője továbbra is a strefaklienta.pekaes.geodis.pl címen működik.

### Mennyi idő alatt kézbesít csomagokat és raklapokat a GEODIS Lengyelországban?

A GEODIS Lengyelországon belül alapesetben 24–48 órát, expressz szállítással pedig másnap délig történő kézbesítést ad meg. A feltételek szerint a 30 kg-ig terjedő csomagokra a felvételtől számított 48 óra (hétvégék és ünnepnapok nélkül), raklapokra pedig 2 munkanap vonatkozik, mindkettőre „főszabály szerint”.

### Kézbesít a GEODIS szombaton Lengyelországban, és beviszi a sofőr a rendelést?

A GEODIS feltételei nem említenek szombati kézbesítést: a magáncímre szóló raklapokat hétfőtől péntekig 8:00 és 16:00 között, talajszinten adják át. A bevitel („wniesienie”) csak raklapos küldeményeknél érhető el, ha a feladó megrendelte (300 kg-ig, a lerakodási helytől legfeljebb 150 m-re, lift nélkül legfeljebb a második szintig).

### Hány kézbesítési kísérletet tesz a GEODIS Poland, és meddig vár a termináli átvétel?

A második sikertelen kísérlet után a küldemény visszakerül a feladóhoz. Ha a feladó termináli átvételt kér, a küldemény 48 órát vár (munkanapokban számolva), és hétfőtől péntekig 11:00 és 16:00 között vehető át.

### Mi a GEODIS Poland ügyfélszolgálati telefonszáma, és hogyan jelenthetek kárt?

Hívja a Dział Obsługi Klienta vonalát a +48 22 460 26 26 számon. Látható sérülés esetén töltsön ki és írjon alá kárjegyzőkönyvet („protokół szkody”) a sofőrrel; a rejtett kárt az átvételtől számított 7 napon belül jelentse be, online rendelésnél pedig keresse a webáruházat (a megbízó kár esetén az átvételtől számított 14 napon belül, késés vagy elveszés esetén a tervezett kézbesítési naptól számított 21 napon belül adhat be írásos reklamációt).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – keresőmező és gomb (ellenőrizve 2026. november 14.), ismeretlen számra adott válasz, reklamációs és kárjegyzőkönyv-űrlapok
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – ügyfélszolgálati telefonszám, általános feltételek
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – megbízó, kézbesítési kísérletek, raklapok magáncímre, értesítés, lerakodás, bevitel, termináli átvétel, utánvét, aláírás, szállítási idők, reklamációk
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – reklamációs cím, a kárjegyzőkönyv nem reklamáció
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – hol található a szám, légi, tengeri és utolsó mérföldes küldemények a geodis.com oldalon, közúti szállítás saját nyomkövetőben, nem működő szám
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – a Strefa Klienta mint a GEODIS nyomkövetője
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – csak vállalkozásoknak, tranzitidők
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kapcsolatfelvételi űrlap, 42 helyszín
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – a PEKAES felvásárlása 2021-ben, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – az eladó felelőssége a kézbesítésig
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 nap, póthatáridő, elállás
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátum, Strefa Klienta-linkek, státuszszövegek, körútról terminálra visszatérés, GEODIS France számai, mit olvas a Peek
:::
