---
title: Yusuda śledzenie przesyłki: numery SYD…YQ, czas i cło
description: Śledź paczkę Yusuda z Chin do Polski: numery SYD…YQ i XM, orientacyjny czas dostawy, cło UE, zaplanowane kroki i kontakt z przewoźnikiem.
slug: yusuda-sledzenie
published: 2026-12-22
updated: 2026-12-22
---

Yusuda — oficjalnie Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`, występująca też jako YUSUDA Global Logistics i `裕速达`) — to chiński spedytor z siedzibą w Kantonie (Guangzhou). Wysyła przesyłki e-commerce do Europy (m.in. Niemiec, Francji, Włoch, Hiszpanii, Holandii i Wielkiej Brytanii), Stanów Zjednoczonych i Kanady, a po odprawie celnej przekazuje je lokalnej sieci doręczeń. Wklej swój numer `SYD…YQ` albo kod `XM` powyżej lub wpisz go na stronie głównej Yusuda (`www.ysdhy.cn`). Nie masz jeszcze numeru? Zobacz [jak znaleźć numer przesyłki](guide:find-tracking-number).

## Jak wygląda numer przesyłki Yusuda

Własne numery listów przewozowych Yusuda mają 15 znaków: `SYD`, dziesięć cyfr i `YQ`. Yusuda stosuje też 13-znakowe referencje `XM`: `XM`, jedna cyfra, cztery litery lub cyfry (z co najmniej jedną literą) oraz sześć cyfr na końcu.

| Format | Wymyślony przykład | Co oznacza |
| --- | --- | --- |
| `SYD` + 10 cyfr + `YQ` | `SYD4829173605YQ` | Międzynarodowy numer listu Yusuda (15 znaków). |
| `XM` + 1 cyfra + 4 litery/cyfry (min. jedna litera) + 6 cyfr | `XM4A9K2738194` | 13-znakowy numer referencyjny Yusuda. |
| `SYD` + 9 cyfr + `YQ` | `SYD482917360YQ` | Za krótki: między `SYD` a `YQ` brakuje jednej cyfry. |

Jeśli cztery znaki po `XM` i pierwszej cyfrze to wyłącznie cyfry (`XM41234738194`, wymyślony), taki format odpowiada raczej [La Poste / Colissimo](carrier:la-poste), a nie Yusuda. Peek pomija spacje, kropki i myślniki.

Gdy sprzedawca wybierze kanał pocztowy przez Yusuda — China Post EUB, EMS albo E-Express — dostaniesz 13-znakowy numer pocztowy zakończony na `CN`, należący do [China Post](carrier:china-post) lub [EMS](carrier:ems). Po odprawie celnej w kraju docelowym przesyłka `SYD…YQ` trafia do lokalnego przewoźnika pod osobnym numerem. Zobacz też [formaty numerów przesyłek](guide:tracking-number-formats).

## Co oznaczają statusy Yusuda

Yusuda obsługuje odbiór w Kantonie, ważenie i sortowanie w magazynie, odprawę eksportową, lot, odprawę importową i przekazanie lokalnej sieci. Ponieważ strona Yusuda nie publikuje listy komunikatów, Peek przypisuje skany do tych etapów:

| Etap w Peek | Co dzieje się z paczką |
| --- | --- |
| „Zarejestrowana” | List przewozowy zgłoszony; Yusuda nie zeskanowała jeszcze paczki w magazynie w Kantonie. |
| „Przyjęta przez przewoźnika” | Przyjęta, zważona i posortowana w magazynie wyjściowym Yusuda. |
| „W transporcie” | Odprawiona w eksporcie, w locie albo między sortowniami. |
| „W urzędzie celnym” | Kontrola celna w kraju docelowym (zgłoszenie, VAT lub cło). |
| „W doręczeniu” | W trasie z lokalnym kurierem. |
| „Do odbioru” | Czeka w placówce pocztowej, punkcie odbioru lub automacie paczkowym lokalnego przewoźnika. |
| „Próba doręczenia” | Lokalny kurier nie zdołał doręczyć paczki. |
| „Wymaga uwagi” | Wyjątek, błędny adres lub zatrzymanie na cle. |
| „Dostarczona” | Doręczona przez lokalną sieć doręczeń. |
| „Zwrócona nadawcy” | Wraca do nadawcy po nieudanym doręczeniu lub odprawie. |

**Kroki zapisane z wyprzedzeniem.** Śledzenie Yusuda działa na tej samej platformie co [GZYL](carrier:gzyl), gdzie cała trasa — łącznie z doręczeniem — może zostać wygenerowana z góry, zanim paczka ruszy. Takie wpisy to harmonogram, a nie prawdziwe skany: nawet wpisane z góry „Delivered” nie dowodzi odbioru paczki. Peek oddziela je od prawdziwych skanów, aby nie zmieniały statusu.

## Kanały Yusuda i orientacyjny czas dostawy

Na swojej stronie usług w `ysdhy.cn` Yusuda podaje orientacyjne średnie od wyjścia z magazynu do doręczenia, bez kontroli celnych, świąt i pogody:

| Kanał | Limit wagi | Orientacyjny czas | Szczegóły podane przez Yusuda |
| --- | --- | --- | --- |
| Linia Europa (`欧洲专线小包`) | 0,05–2 kg | 8–14 dni roboczych (Europa Zachodnia) | Ponad 20 krajów Europy (m.in. Niemcy, Francja, Włochy, Hiszpania, Holandia, Wielka Brytania); obsługa VAT / IOSS; doręczenie lokalne |
| Linia USA (`美国专线小包`) | 0,05–2 kg | 7–12 dni roboczych | Bezpośredni lot z Kantonu na główne lotniska w USA; doręczenie lokalne |
| Linia Kanada (`加拿大专线小包`) | 0,05–2 kg | 9–15 dni roboczych | Zgłoszenia dla kanadyjskiej służby granicznej (CBSA); doręczenie lokalne |
| China Post EUB (`中邮EUB`) | Do 2 kg (bok ≤ 60 cm) | 10–20 dni roboczych | Ekonomiczny mały pakiet polecony (200+ krajów i regionów) |
| China Post EMS (`中邮EMS`) | Do 30 kg | 5–10 dni roboczych (główne kraje rozwinięte) | Priorytetowa odprawa w sieci pocztowej (200+ kierunków) |
| China Post E-Express (`中邮E特快`) | Do 2 kg | 6–12 dni roboczych | Usługa pocztowa z bardziej określonym terminem (Europa, Ameryka Płn., Azja-Pacyfik) |

## Doręczenie w Polsce i opłaty celne w Unii Europejskiej

Po odprawie celnej strona usług Yusuda wskazuje przekazanie do lokalnej sieci doręczeń w kraju docelowym, nie wymieniając z nazwy żadnego kuriera dla Polski. Gdy tylko śledzenie Yusuda poda tego partnera wraz z jego krajowym numerem, Peek go wyświetla; dalsze śledzenie u lokalnego przewoźnika zaczyna się dopiero po jego własnym skanie i jeśli Peek potrafi odczytać jego tracker. Awiza, ponowne próby i termin odbioru zależą wtedy od tego przewoźnika.

**Cło i VAT w Polsce.** Przy zakupach online spoza UE oprócz VAT obowiązują dwie opłaty unijne: tymczasowe cło **3 € za pozycję towarową** w zamówieniach do 150 € (od 1 lipca 2026 do 1 lipca 2028 r.) oraz unijna opłata manipulacyjna **2 € za artykuł** (od 1 listopada 2026 r.). Według *Your Europe* „pozycja towarowa” grupuje produkty o tym samym kodzie towaru i kraju pochodzenia (dwie koszulki to 3 €, a koszulka i spodnie to dwie pozycje, czyli 6 €), zaś za pobranie cła 3 € odpowiada sprzedawca lub przewoźnik. Sprawdź na potwierdzeniu zamówienia, czy sklep doliczył VAT (IOSS) i cło przy płatności. Zobacz [paczki w urzędzie celnym](guide:customs) i [śledzenie paczek z Chin](guide:tracking-from-china).

## Paczka Yusuda bez aktualizacji, opóźniona, zaginiona lub oznaczona jako dostarczona

**Brak skanów na początku.** Według FAQ na stronie usług Yusuda pierwszy skan pojawia się zwykle **24 do 48 godzin** po opuszczeniu magazynu; jeśli po **72 godzinach** nadal nic nie widać, poproś sprzedawcę o sprawdzenie przesyłki u jego opiekuna w Yusuda.

**Przerwa w trasie.** Kilkudniowy brak wpisów jest normalny podczas lotu, odprawy celnej lub przekazania lokalnemu przewoźnikowi. Zobacz [dlaczego śledzenie przestaje się aktualizować](guide:tracking-not-updating).

**Opóźnienie, zaginięcie, uszkodzenie lub „dostarczona” bez odbioru.** Yusuda obsługuje sprzedawców, więc zacznij od kontaktu ze sklepem lub platformą. Według *Your Europe* w UE sprzedawca ma obowiązek dostarczyć towar w ciągu **30 dni** (chyba że uzgodniono inny termin); jeśli paczka nie dotrze, przypomnij mu i wyznacz rozsądny termin dodatkowy — przy braku dostawy także po tym terminie (albo gdy sprzedawca odmówi lub termin był kluczowy) możesz odstąpić od umowy i żądać szybkiego zwrotu pieniędzy. Sprzedawca odpowiada za uszkodzenia od wysyłki do chwili odbioru, a towar obejmuje co najmniej dwuletnia bezpłatna gwarancja prawna. Gdy status pokazuje doręczenie, sprawdź skrzynkę, recepcję i u sąsiadów, a potem napisz do sklepu. Zobacz [dostarczona, ale nie otrzymana](guide:delivered-not-received), [uszkodzona paczka](guide:damaged-parcel), [zaginiona paczka](guide:lost-parcel) i [zwrócona nadawcy](guide:returned-to-sender).

## Kontakt z Yusuda

W pierwszej kolejności napisz do sprzedawcy, który ma w Yusuda dedykowanego doradcę. Dane odczytane 22 grudnia 2026 r. ze strony kontaktowej `ysdhy.cn` (po chińsku, czas pekiński):

- **Telefon:** `19919081024` (`+86 199 1908 1024` z Polski i zagranicy)
- **E-mail:** 3971994207@qq.com
- **Godziny:** poniedziałek–sobota, 09:00–18:00 (z wyłączeniem chińskich świąt ustawowych)
- **Lokalizacja:** Kanton (Guangzhou), prowincja Guangdong (strona zaleca zapytać doradcę o dokładny adres biura)

Pomiń formularz na stronie kontaktowej: witryna zaznacza, że to formularz demonstracyjny (`当前为前端演示表单`) i odsyła pod numer `19919081024`.

## Śledzenie paczki Yusuda w Peek

Wklej numer `SYD…YQ` albo kod `XM` w [Peek](/). Jeśli Yusuda nie pojawi się od razu, kliknij „Zmień” przy dodawaniu (albo „Zmień przewoźnika” później) i wybierz Yusuda (wyszukiwarka znajduje też `YUSUDA` i `裕速达`).

Peek wyświetla etap, historię skanów z miejscowościami przeliczoną z czasu pekińskiego na Twoją strefę czasową, kraj docelowy oraz — gdy tylko Yusuda go przekaże — lokalnego przewoźnika z jego numerem, oddzielając kroki zapisane z góry od prawdziwych skanów. Przycisk „Otwórz stronę przewoźnika Yusuda” otwiera przesyłkę w trackerze Yusuda. Peek nie pokazuje przewidywanej daty dostawy, wagi, podpisu ani dowodu doręczenia i nie kontaktuje się z Yusuda ani ze sklepem za Ciebie.

## Pytania o śledzenie Yusuda

### Czy odbiorca indywidualny może otworzyć konto lub zgłosić reklamację bezpośrednio w Yusuda?

Według FAQ na stronie usług `ysdhy.cn` otwarcie konta wymaga danych firmowych i współpracy z przypisanym doradcą logistycznym, który prowadzi poszukiwania i reklamacje zgodnie z zasadami kanału. Kupujący detaliczny powinien kierować reklamację bezpośrednio do sklepu lub platformy sprzedażowej.

### Czy Yusuda to prawdziwa firma?

Yusuda to nazwa handlowa firmy Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`), której strona internetowa podaje numer zgłoszenia ICP `粤ICP备2026171493号`. Strona „O nas” w `ysdhy.cn` wskazuje założenie firmy w 2016 r. z kanałami China Post, uruchomienie linii do USA w 2019 r., linii do Europy i Kanady w 2022 r. oraz śledzenia online w 2024 r.

### Czy podawane przez Yusuda czasy dostawy są gwarantowane?

Nie. W FAQ na stronie usług Yusuda wyjaśnia, że opublikowane czasy to orientacyjne średnie w normalnych warunkach, bez kontroli celnych, świąt i ekstremalnej pogody; bardziej określone standardy czasowe mają jedynie usługi pocztowe typu China Post E-Express według regulaminu kanału.

### Czy Yusuda przyjmuje baterie, płyny lub proszki?

Według FAQ Yusuda produkty z wbudowaną baterią można zgłaszać na wybranych liniach dedykowanych z kartą MSDS lub dokumentacją baterii zgodną z wymogami linii lotniczych. Same baterie, płyny, proszki i przedmioty magnetyczne podlegają silnym ograniczeniom i wymagają osobnego potwierdzenia przed nadaniem.

:::sources
- [Yusuda: Strona główna](http://www.ysdhy.cn/) – nazwa `广州裕速达货运代理有限公司`, kanały, wyszukiwarka, telefon `19919081024`, e-mail `3971994207@qq.com`, numer ICP strony `粤ICP备2026171493号`
- [Yusuda: O nas](http://www.ysdhy.cn/about.html) – założenie w 2016 r., linia USA (2019), Europa i Kanada (2022), śledzenie online (2024)
- [Yusuda: Produkty i usługi](http://www.ysdhy.cn/services.html) – orientacyjne czasy, limity wagi, ponad 20 krajów Europy, obsługa VAT/IOSS, FAQ o czasach i bateriach/płynach/proszkach, okno 24–48 h i próg 72 h
- [Yusuda: Kontakt](http://www.ysdhy.cn/contact.html) – telefon `19919081024`, e-mail `3971994207@qq.com`, poniedziałek–sobota 09:00–18:00 bez świąt, Kanton (dokładny adres u doradcy), informacja o formularzu demonstracyjnym
- [Komisja Europejska: Reforma celna UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – cło 3 € (≤ 150 €, do 1 lipca 2028 r.) i opłata unijna 2 € (od 1 listopada 2026 r.)
- [Your Europe: Wysyłka i dostawa](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pl.htm) – 30 dni na dostawę, odpowiedzialność za szkody, minimalna 2-letnia gwarancja i cło 3 € za „pozycję towarową”
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formaty `SYD…YQ` i `XM`, spacje/kropki/myślniki, czas pekiński, kroki zapisane z wyprzedzeniem, przekazanie lokalnemu przewoźnikowi
:::
