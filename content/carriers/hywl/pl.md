---
title: Śledzenie HYWL: numery TRK Huiyi Logistics i skany
description: Śledź przesyłkę HYWL (Huiyi Logistics, 汇一物流) z Chin: jak wyglądają numery TRK, co znaczą angielskie i chińskie skany oraz kogo zapytać.
slug: sledzenie-hywl
published: 2026-11-29
updated: 2026-11-29
---

Huiyi Logistics (HYWL, 汇一物流) to 深圳市汇一物流有限公司, firma logistyczna z Shenzhen w Chinach, która wysyła paczki za granicę dla sprzedawców internetowych. Jeśli sklep wysłał Twoje zamówienie przez HYWL, numer składa się z TRK i dwunastu kolejnych znaków albo z czterech liter, dwóch cyfr, D, czterech cyfr i czterech liter: wklej go w polu powyżej. Własne śledzenie HYWL działa na stronie firmy po chińsku, a jego etapy pojawiają się po angielsku, po chińsku lub w obu językach. HYWL nie podaje nazwy firmy doręczającej w Twoim kraju.

## Numer śledzenia HYWL: jak wygląda

Numery HYWL występują w dwóch układach, oba mają po 15 znaków. Z wymyślonymi znakami:

| Numer | Co to jest |
| --- | --- |
| `TRK000000000000` | TRK i dwanaście znaków, każdy to cyfra albo litera od A do F: układ podawany jako przykład na stronie HYWL. |
| `AAAA00D0000AAAA` | Cztery litery, dwie cyfry, D, cztery cyfry i cztery litery: drugi układ HYWL. |
| `TRK00000000000` | Tylko jedenaście znaków po TRK: to nie układ HYWL. Sprawdź, czy nie brakuje znaku. |

Żaden inny przewoźnik w katalogu Peek nie używa żadnego z tych układów, ale oba są tylko słabymi dopasowaniami, więc Peek sprawdza numer w śledzeniu HYWL, zanim uzna go za przesyłkę HYWL (więcej poniżej). Spacje, myślniki i małe litery nie mają w Peek znaczenia. Własne śledzenie HYWL odczytuje numer dokładnie tak, jak go wpiszesz, więc wpisuj go tam wielkimi literami.

**Gdzie go znaleźć.** Sprzedawca nadaje paczkę przez HYWL i przekazuje numer w e-mailu o wysyłce albo na stronie zamówienia. Jeśli nie możesz go znaleźć, zobacz [jak znaleźć swój numer śledzenia](guide:find-tracking-number).

**Link do śledzenia.** Link do śledzenia HYWL zakończony parametrem `?number=` lub `?trackingNumber=` i numerem otwiera tę jedną przesyłkę. Wklej cały link do Peek: odczyta numer i od razu przypisze przesyłkę do Huiyi Logistics.

## Wyjaśnienie statusów śledzenia HYWL

Zapis HYWL przypisuje każdemu etapowi status oraz opis. Śledzenie pokazuje status paczki na górze, a niżej godzinę, opis i miejsce każdego etapu, od najstarszego. Statusy:

| Status HYWL | Co oznacza dla Ciebie | Peek pokazuje |
| --- | --- | --- |
| `Picked Up` | HYWL ma paczkę. | „Przyjęta przez przewoźnika“ |
| `In Transit` | Wszystko od opuszczenia punktu odbioru HYWL w Chinach po podróż wewnątrz Twojego kraju. | „W transporcie“ |
| `Customs` | Etap celny. Te zawarte w kodzie Peek oznaczają zakończenie odprawy eksportowej w Chinach. | „W transporcie“ dla tamtych, „W urzędzie celnym“ dla każdego innego |
| `Out for Delivery` | W doręczeniu. | „W doręczeniu“ |
| `Delivered` | Dostarczona. | „Dostarczona“ |

Opisy mówią więcej. W kolejności, w jakiej paczka je otrzymuje:

| HYWL podaje | Co oznacza dla Ciebie | Peek pokazuje |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) przyjęło paczkę. To pierwszy etap, z miastem i kodem placówki. | „Przyjęta przez przewoźnika“ |
| `Departed Pickup Point`, `离开收寄点` | Paczka opuściła punkt, w którym HYWL ją przyjęło. | „W transporcie“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | W centrum przetwarzania w Chinach, a następnie wyjazd z niego. | „W transporcie“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Dotarła do centrum przetwarzania, a następnie je opuściła. | „W transporcie“ |
| `Received by Carrier`, `承运商接收` | Przewoźnik na linii HYWL przejął paczkę od HYWL. To nie jest nowa przesyłka. | „W transporcie“ |
| `Departure from`, `启运` | Opuściła miejsce podane w nawiasach. | „W transporcie“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | W drodze. Chiński tekst oznacza przewóz wewnątrz Chin, na trasie głównej. | „W transporcie“ |
| `Customs Clearance Completed`, `出口清关完成` | Odprawa eksportowa w Chinach zakończona. To nie urząd celny w Twoim kraju. | „W transporcie“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Opuściła międzynarodowy węzeł, a następnie dotarła do węzła tranzytowego po drodze. | „W transporcie“ |
| `Arrival at` | Dotarła do kraju docelowego, oznaczonego kodem w nawiasach. | „W transporcie“ |
| `邮件在该国内转运中` | Przemieszcza się wewnątrz kraju docelowego. | „W transporcie“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | W centrum przetwarzania w Twoim kraju, a potem wyjazd z niego, z Twoim miastem w nawiasach. | „W transporcie“ |
| `Dispatching`, `出门投递` | W doręczeniu. | „W doręczeniu“ |
| `Delivered`, `已妥投` | Dostarczona. | „Dostarczona“ |

**Miejsca.** Etapy HYWL w Twoim kraju podają miejscowość i kod pocztowy, a pierwszy etap miasto i kod placówki. Jako miejsce każdego etapu Peek podaje tylko miejscowość, ale treść etapu zachowuje kod pocztowy i nazwisko po „signed by“ lub 签收人 tak, jak zapisuje je HYWL. Udostępniony link pokazuje doręczenie jako „Dostarczona“ i pomija pozostałe etapy, które podają Twoją miejscowość i kod pocztowy.

**Etapy w dwóch językach.** Gdy HYWL zapisuje etap po angielsku, a potem po chińsku z tym samym miejscem (na przykład `Dispatching`, a potem `出门投递`), Peek zachowuje tylko angielską połowę, z miejscem w nawiasach kwadratowych.

**Godziny.** Śledzenie HYWL podaje każdą godzinę bez strefy czasowej. Etapy, których miejsce zapisano po chińsku albo w Shenzhen, Guangzhou, Dongguan, Huizhou lub Hongkongu, podawane są w czasie pekińskim: zimą 20:00 tam to południe w Londynie i 7:00 rano w Nowym Jorku.

**Etapy z przyszłą datą.** Strona śledzenia HYWL informuje, że pracownicy firmy tworzą zlecenia i prowadzą ich śledzenie w wewnętrznym zapleczu. Zapis może zawierać etapy datowane później niż chwila sprawdzenia, a śledzenie HYWL mimo to je wyświetla, pod statusem, który też może wyprzedzać fakty. Peek wstrzymuje każdy taki etap ze śledzenia HYWL, dopóki nie minie jego pora: dla etapu w Chinach według czasu pekińskiego, a dla każdego innego według jego godziny odczytanej jako UTC. Peek opiera się na zachowanych etapach, nie na statusie HYWL. Etap z przyszłą datą jeszcze się nie wydarzył, nawet `Delivered`.

## Kto doręcza paczki HYWL

Strona HYWL informuje, że firma oferuje linie z dostawą za granicą, ale nie podaje nazwy żadnej firmy doręczającej, a śledzenie HYWL nie podaje ani tej firmy, ani jej numeru przesyłki. Kod Peek również nie wskazuje żadnej dla żadnego kraju. Peek nie wie więc, kto doręcza paczki HYWL w USA, Wielkiej Brytanii, Irlandii, Kanadzie czy Australii, i nie może przekazać im przesyłki.

Własne etapy HYWL sięgają aż do doręczenia: `Dispatching`, a potem `Delivered`. Peek nie znalazł czasów dostawy HYWL ani zasad prób doręczenia, awiz, punktów odbioru czy czasu przechowywania: zależą one od firmy doręczającej. Jeśli z dostawą coś pójdzie nie tak, zapytaj sprzedawcę, jaka firma doręcza Twoje zamówienie i o jej numer śledzenia, a następnie zobacz [nieudane doręczenie](guide:missed-delivery).

## Paczka HYWL nie dociera albo śledzenie stoi w miejscu

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** Śledzenie HYWL wyświetla ten komunikat, gdy nie może znaleźć numeru albo odpowiedzieć: „nie można teraz pobrać śledzenia, sprawdź, czy numer jest poprawny, albo spróbuj ponownie później“. Sprawdź numer znak po znaku, wielkimi literami. Jeśli po kilku dniach nic się nie pojawi, zapytaj sprzedawcę, czy paczka rzeczywiście została wysłana.

**„已查到单号，暂无更多轨迹节点。“** „Znaleziono numer, na razie brak dalszych etapów śledzenia“: zlecenie istnieje, ale HYWL nie dodało jeszcze żadnych etapów. Zapytaj sprzedawcę, kiedy paczka została przekazana.

**Śledzenie HYWL pokazuje więcej niż Peek.** Peek wstrzymuje etapy ze śledzenia HYWL datowane po chwili sprawdzenia, więc strona HYWL może pokazywać etapy, których Peek nie pokazuje. Sprawdź ich godziny: etap z przyszłą datą jeszcze się nie wydarzył. Kieruj się przewidywanym czasem dostawy podanym przez sklep i zapytaj sprzedawcę, gdy ten minie. Więcej w [dlaczego śledzenie przestaje się aktualizować](guide:tracking-not-updating) oraz [śledzenie paczki z Chin](guide:tracking-from-china).

**Nic po `Arrival at`.** Paczka dotarła do Twojego kraju. W Irlandii i reszcie UE zamówienie online spoza UE podlega cłu w wysokości 3 € za rodzaj towaru, gdy jego wartość wynosi 150 € lub mniej (od 1 lipca 2026 r.), a od 1 listopada 2026 r. także unijnej opłacie manipulacyjnej 2 € za rodzaj towaru niezależnie od wartości. HYWL nie podaje, kto je opłaca. Jeśli poproszono Cię o opłaty importowe, zobacz [paczki zatrzymane w urzędzie celnym](guide:customs). Jeśli paczka stoi od dni, zapytaj sprzedawcę, która firma ją doręcza i pod jakim numerem.

**`Delivered`, ale nic nie przyszło.** Najpierw sprawdź godzinę etapu: jeśli nadal jest w przyszłości, etap się nie odbył. Jeśli minęła, powiadom sprzedawcę i zapytaj, która firma doręczała. Zobacz [doręczona, ale nie otrzymana](guide:delivered-not-received).

**Zagubiona albo zwrócona.** Sprzedawca nadał paczkę w HYWL, więc to do sprzedawcy lub platformy należy się zwrócić o zwrot pieniędzy albo nową paczkę. Zobacz [zagubione przesyłki](guide:lost-parcel) i [zwrot do nadawcy](guide:returned-to-sender).

## Numer kontaktowy i obsługa klienta HYWL

Według stanu z 30 października 2026 r. strona HYWL jest po chińsku i skierowana do sprzedawców zlecających wysyłki. Podaje adres w dzielnicy Yantian w Shenzhen oraz 待补充 („do uzupełnienia“) tam, gdzie powinny być numer telefonu i e-mail.

Sprzedawca nadał paczkę w HYWL i to jego należy pytać o zamówienie, a platformę, jeśli sprzedawca nie odpowiada.

## Śledź paczkę HYWL w Peek

[Peek](/) nie może mieć pewności co do numeru HYWL na podstawie samego kształtu. Wklej go mimo to: Peek obsługuje ponad 4 500 przewoźników. Podczas dodawania Peek pyta śledzenie HYWL („Sprawdzanie usług śledzenia…“) i pokazuje „Huiyi Logistics ma tę przesyłkę.“, gdy śledzenie zna numer. W przeciwnym razie naciśnij „Zmień“ i wybierz Huiyi Logistics w sekcji „Pasują do numeru“ (wpisanie HYWL lub 汇一物流 również ją znajdzie), albo użyj „Zmień przewoźnika“ na już dodanej przesyłce.

Jeśli dodasz numer TRK bez wyboru przewoźnika, a HYWL jeszcze go nie ma, Peek pokazuje „Prawdopodobnie Huiyi Logistics“ oraz „Oczekiwanie na pierwszy skan przewoźnika Huiyi Logistics“ i pyta dalej. Po tygodniu prosi o sprawdzenie numeru albo wybór innego przewoźnika.

Peek pokazuje status, każdy etap z jego miejscem oraz kraj docelowy, gdy zapis HYWL go podaje. Odczytuje etapy w Chinach według czasu pekińskiego, ustala zegar pozostałych na podstawie ich miejsca lub odcinka trasy paczki i wyświetla każdą godzinę w strefie czasowej Twojego urządzenia, od najnowszych; na peektracker.com oraz w aplikacjach na iPhone’a i Androida historia kończy się tekstem „Godziny w twojej strefie czasowej:“ i jej nazwą. Pomija kraj nadania. Gdy przesyłka jest w drodze, trasa na Twojej mapie może kończyć się w Twojej miejscowości; udostępnione linki jej nie pokazują. HYWL nie podaje przewidywanej daty dostawy, wagi, firmy doręczającej ani jej numeru, nazwiska nadawcy ani odbiorcy ani potwierdzenia doręczenia, więc Peek nie pokazuje żadnego z nich.

Gdy śledzenie HYWL jest nieosiągalne, Peek pyta zamiast tego usługi śledzenia i pokazuje posiadaną przez nie historię w ich własnych słowach. Ich kopie mogą zawierać etapy z przyszłą datą, ale etap datowany ponad godzinę po sprawdzeniu Peek nigdy nie staje się statusem przesyłki. Sprawdzaj więc godzinę każdego etapu.

Peek pozostaje przy śledzeniu HYWL: jeśli sprzedawca poda Ci numer firmy doręczającej, dodaj go jako osobną przesyłkę. Gdy masz paczkę otwartą albo w dniu dostawy z włączonymi powiadomieniami, Peek sprawdza nawet co 10 minut. Przy `Dispatching` lub `出门投递` przesyłka pokazuje „W doręczeniu“ i w tych samych warunkach Peek sprawdza nawet co 2 minuty, ale tylko dopóki odpowiada własne śledzenie HYWL, w dniu tego etapu i od 6:00 czasu lokalnego; gdy odpowiadają usługi śledzenia, sprawdza co godzinę, co 3 godziny po dniu bez zmian i nawet co 15 minut w tym dniu, tylko gdy masz paczkę otwartą lub włączone powiadomienia. Poza tym oraz po dwóch dniach bez wiadomości (po 12 godzinach, gdy przesyłka nadal pokazuje „Zarejestrowana“ lub „Przyjęta przez przewoźnika“) Peek sprawdza co godzinę, a po siedmiu dniach bez nowych wieści na etapie „Zarejestrowana“ – co 6 godzin. Gdy powiadomienia dla przesyłki są wyłączone i nikt od godziny nie otworzył Peek ani jej linku, Peek sprawdza ją co 6 godzin, nawet gdy jest w doręczeniu. Może powiadamiać Cię o każdym skanie, tylko ważnych etapach lub tylko doręczeniu: „Ważne etapy“ obejmują `Dispatching` i `Delivered`, nie chińską odprawę eksportową ani sortowanie HYWL. Peek nie może skontaktować się z HYWL ani ze sprzedawcą w Twoim imieniu.

## Pytania o śledzenie HYWL

### Czym jest HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), firma logistyczna z Shenzhen w Chinach. Podaje, że powstała w 2013 roku i wysyła paczki za granicę dla sprzedawców internetowych w handlu transgranicznym oraz firm handlowych. Jej numery zaczynają się od TRK albo mają literę D między cyframi.

### Gdzie mogę śledzić paczkę HYWL?

W polu powyżej albo w śledzeniu HYWL na szhywl.it.com, po chińsku: wpisz numer wielkimi literami i naciśnij 官网查询. Drugi przycisk, 17TRACK 查询, otwiera ten sam numer w serwisie śledzącym 17TRACK.

### Co oznaczają 出门投递 i 已妥投 w śledzeniu HYWL?

出门投递 oznacza w doręczeniu, czyli `Dispatching` w angielskim brzmieniu HYWL. 已妥投 oznacza dostarczona: `Delivered`. Sprawdź godzinę etapu: śledzenie HYWL pokazuje także etapy z przyszłą datą, a te jeszcze się nie wydarzyły.

### Kto doręcza paczki HYWL w moim kraju?

HYWL tego nie podaje, a jego śledzenie nie wskazuje firmy doręczającej ani numeru; kod Peek również żadnej nie wskazuje. Zapytaj sprzedawcę, która firma doręcza Twoje zamówienie.

### Z kim się skontaktować w sprawie zaginionej paczki HYWL?

Ze sprzedawcą, u którego zamówiłeś: to on nadał paczkę przez HYWL. Strona HYWL nie podaje numeru telefonu ani e-maila, tylko 待补充 („do uzupełnienia“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (strona główna)](https://www.szhywl.it.com/) – nazwa firmy, Shenzhen, 2013, klienci i usługi, dostawa za granicę, dwa przyciski śledzenia, adres w Yantian, telefon i e-mail „do uzupełnienia“
- [Huiyi Logistics: 物流轨迹查询 (śledzenie)](https://www.szhywl.it.com/track.html) – publiczne śledzenie, zlecenia i śledzenie prowadzone w zapleczu, komunikaty, godziny wyświetlane zgodnie z zapisem, link otwierający jedną paczkę
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – cło 3 € za rodzaj towaru do 150 € od 1 lipca 2026 r., opłata manipulacyjna 2 € od 1 listopada 2026 r.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazwy, układy numerów i ich słabe dopasowanie, linki, kody, brzmienia i etapy, angielska połowa dwujęzycznych etapów, miejsca i kody pocztowe, czas pekiński, wstrzymywanie etapów z przyszłą datą, brak firmy doręczającej, co Peek pokazuje i pomija
:::
