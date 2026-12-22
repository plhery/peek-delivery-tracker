---
title: Quick Fort śledzenie przesyłki do UK: numer QFT i pomoc
description: Śledź paczkę Quick Fort (QFT) z Chin do Wielkiej Brytanii: format numeru, angielskie i francuskie statusy, cło w UK, prawa konsumenta i kontakt.
slug: quick-fort-sledzenie
published: 2026-12-22
updated: 2026-12-22
---

Quick Fort (`速丰捷运国际物流有限公司`, QuickFort) to spedytor z Hongkongu i Chin kontynentalnych obsługujący przesyłki ekspresowe, fracht lotniczy i morski oraz paczki ze sklepów internetowych. Jeśli mieszkasz w Wielkiej Brytanii i czekasz na przesyłkę Quick Fort, wklej 15-znakowy numer `QFT` (lub link z `quick-fort.com`) w pole powyżej albo sprawdź go na [stronie śledzenia Quick Fort](https://www.quick-fort.com/cms/c/orders). Nie masz numeru? Zobacz [jak znaleźć numer przesyłki](guide:find-tracking-number).

## Jak wygląda numer przesyłki Quick Fort

Standardowy numer Quick Fort ma 15 znaków: `QFT` i dwanaście cyfr. Przykłady z wymyślonymi cyframi:

| Numer (wymyślony) | Co oznacza |
| --- | --- |
| `QFT482917360514` | `QFT` i dwanaście cyfr: standardowy numer listu Quick Fort. |
| `QFT48291736051` | Tylko jedenaście cyfr po `QFT`: brakuje jednej cyfry. |
| Inny numer referencyjny | Od 6 do 40 liter i cyfr: przyjmowany przez tracker Quick Fort po ręcznym wyborze przewoźnika w Peek. |

Spacje, kropki, myślniki i wielkość liter nie mają w Peek znaczenia. Na stronie Quick Fort można wpisać kilka numerów naraz, oddzielając je średnikiem (`;`). Numer znajdziesz na potwierdzeniu nadania, w e-mailu wysyłkowym lub w szczegółach zamówienia. Zobacz też [formaty numerów przesyłek](guide:tracking-number-formats).

## Co oznaczają statusy Quick Fort

W zależności od trasy tracker Quick Fort wyświetla wpisy po angielsku albo po francusku (od najnowszego):

| Komunikat Quick Fort (angielski / francuski) | Co oznacza | Etap w Peek |
| --- | --- | --- |
| `Order information received by the carrier.` / `Le transporteur a reçu les informations électroniques de l'envoi.` | Dane zamówienia zostały przekazane elektronicznie; paczka nie była jeszcze fizycznie skanowana. | „Zarejestrowana” |
| `Consignment received at the local warehouse.` / `L'envoi a été pris en charge par l'entrepôt local au départ.` | Pierwszy fizyczny skan w magazynie wyjściowym Quick Fort. | „Przyjęta przez przewoźnika” |
| `Parcel received at the processing facility …`, `Parcel sorted and ready for international dispatch …`, `Origin processing completed […]` / `Le colis est arrivé au centre de traitement d'origine à …`, `Le colis a été trié et attend son départ.` | Sortowanie i przygotowanie do wysyłki w kraju nadania. | „W transporcie” |
| `Shipment arrived at the departure airport cargo facility.`, `Shipment handed over to the air carrier at the departure airport.`, `Shipment departed the origin airport; international line-haul transit is in progress.` / `L'envoi a été remis au transporteur aérien.` | Lotnisko nadania, linia lotnicza i wylot międzynarodowy. | „W transporcie” |
| `Shipment arrived at … airport`, `Shipment arrived at the … destination processing facility.`, `Destination processing completed.` / `L'envoi est arrivé à l'aéroport …`, `Le traitement à destination est terminé.` | Przylot i obsługa w centrum docelowym. | „W transporcie” |
| `Shipment transferred to the carrier.`, `Shipment arrived at the local warehouse; inbound processing is in progress.`, `Shipment entered the local delivery network.`, `Parcel arrived at the local delivery station.`, `Delivery has been scheduled with the carrier.` / `L'envoi a été remis au transporteur.` | Przekazanie lokalnemu kurierowi i zaplanowanie doręczenia. | „W transporcie” |
| `Out for delivery`, `Delivered` | Kroki wpisane z harmonogramu trasy, a nie prawdziwe skany doręczenia (zobacz poniżej). | oddzielone od skanów |

**Czas Hongkongu.** Tracker Quick Fort zapisuje wszystkie godziny według czasu Hongkongu (UTC+8), niezależnie od miejsca skanu; Peek przelicza je na Twój lokalny czas w Wielkiej Brytanii (GMT lub BST).

**Uwaga na kroki zapisane z wyprzedzeniem.** Tracker Quick Fort potrafi dopisywać końcowe etapy — w tym `Out for delivery` i `Delivered` — z góry według planu trasy, a także wpisy z przyszłą datą. Taki wpis nie jest fizycznym skanem i nawet `Delivered` nie dowodzi doręczenia. Peek traktuje `Out for delivery` i `Delivered` z Quick Fort jako etapy zaplanowane (nie zmieniając statusu na „W doręczeniu” ani „Dostarczona”, niezależnie od upływu czasu), wstrzymuje pozostałe przyszłe wpisy do ich terminu, a przyszłe `Delivered` pokazuje wyłącznie jako przewidywaną datę dostawy.

## Usługi Quick Fort, dostawa w Wielkiej Brytanii i cło (UK)

Na [stronie głównej](https://www.quick-fort.com/) i [stronie usług](https://www.quick-fort.com/cms/c/services) Quick Fort podaje orientacyjne czasy liczone od przyjęcia i skanu w magazynie — bez świąt ustawowych w kraju docelowym, kontroli portowych lub celnych oraz przestojów po stronie odbiorcy:

| Usługa Quick Fort | Orientacyjny czas | Zakres |
| --- | --- | --- |
| Ekspres międzynarodowy (`国际快递`) | 2–7 dni roboczych | Dokumenty, próbki i małe paczki „od drzwi do drzwi” (200+ krajów i regionów) |
| Fracht lotniczy (`国际空运`) | 3–8 dni | Towary wrażliwe na czas; odprawa i doręczenie |
| Fracht morski (`国际海运`, FCL / LCL) | Według rejsów | Główne porty; przy LCL koszty rozładunku i dłuższy czas |
| Delta Rzeki Perłowej–Hongkong (`中港专线`) | Ten sam / następny dzień | Codzienne kursy z odprawą ekspresową |
| Krajowe linie w Chinach (`城际专线`) | 1–3 dni | Główne miasta w Chinach |

**Kto doręcza w Wielkiej Brytanii.** Quick Fort opisuje europejskie węzły w Rotterdamie i Hamburgu oraz zagranicznych agentów odpowiedzialnych za odprawę i doręczenie. Peek nie dostaje z trackera Quick Fort nazwy brytyjskiego kuriera ani krajowego numeru. W UK ostatni odcinek obsługują m.in. [Royal Mail](carrier:royal-mail), [Evri](carrier:evri), [DPD UK](carrier:dpd-uk) lub [Parcelforce](carrier:parcelforce): zapytaj sprzedawcę, kto doręcza paczkę i czy ma osobny numer.

**VAT i cło w Wielkiej Brytanii (GOV.UK).** Według [GOV.UK](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) Royal Mail, Parcelforce lub kurier wystawi Ci rachunek, jeśli należny jest VAT, cło lub opłata za doręczenie, i zwykle przetrzyma paczkę przez około **3 tygodnie** przed odesłaniem do nadawcy:

- **Zakupy do £135 (bez towarów akcyzowych):** brytyjski VAT powinien zostać wliczony przez sprzedawcę przy płatności, a cło (Customs Duty) w Wielkiej Brytanii (Great Britain) nie obowiązuje.
- **Zakupy powyżej £135 lub towary akcyzowe (alkohol, tytoń, e-papierosy i płyny):** VAT od importu oraz ewentualne cło (liczone od ceny towaru wraz z kosztami przesyłki, opakowania i ubezpieczenia), a przy towarach akcyzowych także akcyzę, płacisz firmie doręczającej przed doręczeniem lub przy odbiorze.
- **Prezenty:** prywatne prezenty do £39 są zwolnione z VAT; powyżej £39 VAT pobiera doręczyciel.
- **Irlandia Północna:** dla przesyłek spoza UK i UE uznanych za „at risk” wejścia na rynek UE osoby prywatne płacą przy wartości do £135 równowartość 3 euro za artykuł plus 2 euro opłaty manipulacyjnej za artykuł (w funtach według kursu), a powyżej £135 stawkę celną UE oraz 2 euro za artykuł.

Więcej o odprawie w [paczki w urzędzie celnym](guide:customs).

## Brak aktualizacji, strata lub uszkodzenie — Twoje prawa w UK

**Brak numeru lub zastój.** Gdy Quick Fort nie znajduje przesyłki, pokazuje `未查询到对应订单` (nie znaleziono zamówienia). Sprawdź dwanaście cyfr po `QFT` i odczekaj kilka dni po zakupie. Dłuższe przerwy w locie lub przy odprawie są normalne — zobacz [dlaczego śledzenie przestaje się aktualizować](guide:tracking-not-updating) i [śledzenie paczek z Chin](guide:tracking-from-china).

**Prawa konsumenta w Wielkiej Brytanii.** Quick Fort obsługuje sprzedawców, więc reklamację kieruj do sklepu. Według *Consumer Rights Act 2015* (sekcje 28 i 29) sprzedawca musi dostarczyć zamówienie maksymalnie w **30 dni** (chyba że uzgodniono inny termin); po przekroczeniu terminu (gdy był kluczowy, sprzedawca odmawia albo minął dodatkowy termin) możesz odstąpić i otrzymać pełny zwrot. Ryzyko utraty lub uszkodzenia spoczywa na sprzedawcy do fizycznego odbioru przez Ciebie lub wskazaną osobę (chyba że przewóz zlecono poza opcjami sklepu).

Według [GOV.UK](https://www.gov.uk/accepting-returns-and-giving-refunds) przy zakupach online masz **14 dni** od odbioru na odstąpienie (poza m.in. towarami spersonalizowanymi, psującymi się czy rozpieczętowaną higieną), **14 dni** na odesłanie i **14 dni** na zwrot pieniędzy ze standardową dostawą. Przy wadzie przysługuje pełny zwrot (roszczenia do 6 lat; 5 lat w Szkocji). Gdy status pokazuje `Delivered`, sprawdź u sąsiadów i napisz do sklepu. Zobacz też [dostarczona, ale nie otrzymana](guide:delivered-not-received), [uszkodzona paczka](guide:damaged-parcel) i [zaginiona paczka](guide:lost-parcel).

## Kontakt z Quick Fort

W sprawie zakupu online pisz najpierw do sklepu. Na [stronie kontaktowej Quick Fort](https://www.quick-fort.com/cms/c/contactus) (stan na 22 grudnia 2026 r.) podano:

- **Infolinia:** `（852）26681868` (`+852 2668 1868` z UK i zagranicy), poniedziałek–sobota 09:00–18:00.
- **E-mail:** quick-fort@126.com (formularz otwiera program pocztowy; na zgłoszenia z dni roboczych 09:00–18:00 zespół operacyjny odpowiada zwykle tego samego lub następnego dnia roboczego).
- **Oddziały:** Shenzhen (poniedziałek–sobota 09:00–18:00) i Szanghaj (poniedziałek–piątek 09:00–18:00).

## Śledzenie Quick Fort w Peek

Wklej 15-znakowy numer `QFT` (`QFT482917360514`, wymyślony) lub link z `quick-fort.com` do [Peek](/). Dla innego numeru (6–40 liter i cyfr) kliknij „Zmień” przy dodawaniu (albo „Zmień przewoźnika” później) i wybierz Quick Fort (`QuickFort` lub `速丰捷运`).

Peek odczytuje wpisy angielskie i francuskie, przelicza czas Hongkongu na Twoją strefę czasową, usuwa z wpisów nazwę ulicy i kod pocztowy (zostawiając miejscowość i kraj) oraz oddziela zaplanowane etapy doręczenia od prawdziwych skanów. Ponieważ tracker Quick Fort nie przekazuje brytyjskiego numeru kurierskiego, lokalny numer od sprzedawcy dodaj w Peek jako osobną paczkę. Przycisk „Otwórz stronę przewoźnika Quick Fort” otwiera tracker Quick Fort; Peek nie kontaktuje się z przewoźnikiem ani ze sklepem za Ciebie.

## Pytania o śledzenie Quick Fort w UK

### Czym jest firma Quick Fort (速丰捷运)?

Quick Fort (`速丰捷运国际物流有限公司`) to firma logistyczna działająca według strony „O nas” od 2000 roku, z głównymi węzłami w Shenzhen, Hongkongu, Szanghaju i Ningbo oraz siecią agentów m.in. w Rotterdamie i Hamburgu, obsługująca przesyłki ekspresowe, fracht lotniczy i morski oraz e-commerce.

### Dlaczego statusy Quick Fort są po francusku albo angielsku?

Tracker Quick Fort wyświetla wpisy w języku sieci realizującej dany odcinek — czasem po angielsku, a czasem po francusku. Peek rozpoznaje oba języki i mapuje je na polskie etapy.

### Czy mogę odzyskać brytyjski VAT lub cło po odesłaniu paczki Quick Fort?

Według GOV.UK możesz wystąpić o zwrot VAT lub cła, jeśli towar odesłałeś albo naliczono zbyt wysoki podatek: na formularzu **BOR 286**, gdy paczkę doręczyła Royal Mail lub Parcelforce, albo na formularzu **C285**, jeśli dostarczał ją inny kurier lub spedytor.

:::sources
- [Quick Fort: Strona główna](https://www.quick-fort.com/) – nazwa firmy (`速丰捷运国际物流有限公司`), sześć obszarów usług i orientacyjne czasy (ekspres 200+ krajów, krajowe 1–3 dni)
- [Quick Fort: O nas](https://www.quick-fort.com/cms/c/aboutus) – założenie w 2000 r., węzły (Shenzhen, Hongkong, Szanghaj, Ningbo, Rotterdam, Hamburg i inne)
- [Quick Fort: Usługi](https://www.quick-fort.com/cms/c/services) – tabela usług i czasów (2–7 dni roboczych ekspres, 3–8 dni lotniczy, Delta Rzeki Perłowej–Hongkong ten sam/następny dzień), wyłączenia i wyszukiwanie wielu numerów przez `;`
- [Quick Fort: Śledzenie zamówień](https://www.quick-fort.com/cms/c/orders) – wyszukiwarka online i wskazówka formatu `QFT`
- [Quick Fort: Kontakt](https://www.quick-fort.com/cms/c/contactus) – infolinia `（852）26681868` (pon.–sob. 09:00–18:00), e-mail `quick-fort@126.com`, godziny oddziałów Shenzhen i Szanghaj
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – progi VAT i cła w UK (£135, £39 prezenty, akcyza, 3 tygodnie, Irlandia Północna 3 € + 2 €, formularze BOR 286 i C285)
- [UK Legislation: Consumer Rights Act 2015, section 28](https://www.legislation.gov.uk/ukpga/2015/15/section/28) – 30-dniowy termin dostawy i prawo odstąpienia
- [UK Legislation: Consumer Rights Act 2015, section 29](https://www.legislation.gov.uk/ukpga/2015/15/section/29) – ryzyko po stronie sprzedawcy do fizycznego odbioru
- [GOV.UK: Accepting returns and giving refunds](https://www.gov.uk/accepting-returns-and-giving-refunds) – 14 dni na odstąpienie, odesłanie i zwrot, wyłączenia, 6 lat (5 lat w Szkocji)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – format `QFT`, numery 6–40 znaków, linki `quick-fort.com`, czas Hongkongu, zaplanowane kroki (`Out for delivery`/`Delivered`) i usuwanie ulicy/kodu pocztowego
:::
