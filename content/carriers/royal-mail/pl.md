---
title: Śledzenie Royal Mail: numer GB, statusy, cło i doręczenie
description: Śledzenie paczki Royal Mail z Wielkiej Brytanii do Polski: numery GB, tłumaczenie statusów, doręczenie Pocztą Polską, VAT 23%, cło 3 € i opłata 2 €.
slug: sledzenie-royal-mail
published: 2026-11-17
updated: 2026-12-24
---

Royal Mail to brytyjski narodowy operator pocztowy, którego wyszukiwarka *Track your item* na `royalmail.com` śledzi również przesyłki Parcelforce Worldwide — a w Polsce paczki z końcówką `…GB` przejmuje [Poczta Polska](carrier:poczta-polska). Wklej numer śledzenia z brytyjskiego sklepu w polu powyżej lub wpisz go na `royalmail.com`. Ta strona tłumaczy angielskie statusy i wyjaśnia należności celno-podatkowe.

## Numer śledzenia Royal Mail: formaty i gdzie go znaleźć

Przesyłki rejestrowane Royal Mail mają trzy główne formaty numerów. Jeśli w wiadomościach od sprzedawcy nie ma żadnego kodu, poproś go o niego bezpośrednio; zobacz też, [jak znaleźć numer śledzenia przesyłki](guide:find-tracking-number).

| Format (przykład zmyślony) | Co oznacza |
| --- | --- |
| `AB482910576GB` | Standardowy międzynarodowy numer pocztowy (norma UPU S10): 2 litery, 9 cyfr oraz `GB`. Dziewiąta cyfra to cyfra kontrolna. |
| `0A1234567000000000ABC` | 21-znakowy identyfikator z kodu 2D na krajowych etykietach w Wielkiej Brytanii. |
| `4829105738ABCDEF` | 16-znakowy identyfikator złożony z cyfr oraz liter od `A` do `F`. |

Podobne numery, których nie warto mylić:

- Prefiks zaczynający się od `E` (`EA`, `EB`…), `CP` albo `GI` przed 9 cyframi i końcówką `GB` należy do Parcelforce Worldwide (śledzenie Royal Mail przyjmuje również 14-znakowe numery Parcelforce zaczynające się od `PB` oraz dwóch liter i dziesięciu cyfr).
- Ten sam układ S10 zakończony kodem innego kraju (np. `RR482910576PL`) pochodzi od poczty nadania: zgodnie ze standardem UPU S10 przesyłka zachowuje ten sam identyfikator aż do doręczenia, a Royal Mail skanuje ją po dotarciu do Wielkiej Brytanii (z wyjątkiem przesyłek ekspresowych EMS zaczynających się od `E`, które doręcza tam Parcelforce).
- Ciąg 16 samych cyfr bez liter nie jest numerem Royal Mail — przy takim formacie Peek odpytuje jednocześnie kilku przewoźników, m.in. DHL eCommerce oraz [TNT](carrier:tnt).

## Co oznaczają statusy Royal Mail po polsku

Royal Mail publikuje historię śledzenia wyłącznie po angielsku. Poniżej znajdziesz najczęstsze komunikaty przy paczkach z Wielkiej Brytanii (lub wysyłanych tam z Polski), w typowej kolejności:

| Komunikat Royal Mail | Co to oznacza dla ciebie |
| --- | --- |
| `Sender preparing item` / `Sender has despatched item` | Nadawca wygenerował etykietę lub zgłosił wysyłkę, ale Royal Mail nie ma jeszcze paczki. |
| `We're expecting it` | Elektroniczna zapowiedź nadania przed fizycznym przyjęciem przesyłki. |
| `Item Received` | Royal Mail przyjęła przesyłkę. Ten sam wpis pojawia się ponownie w brytyjskich sortowniach oraz po dotarciu do urzędu wymiany w kraju docelowym. |
| `In transit` | Przesyłka przemieszcza się między sortowniami w sieci. |
| `Item Leaving the UK` | Paczka opuściła Wielką Brytanię w drodze do kraju doręczenia. |
| `Your item is currently with Customs in the destination country.` | Przesyłka przechodzi kontrolę i odprawę celną w twoim kraju. |
| `Released from Customs` | Odprawa celna zakończona — paczka wraca do krajowej sieci doręczeń. |
| `Customs charges raised` | Przed odbiorem trzeba opłacić naliczony VAT, cło lub opłatę pocztową (szczegóły niżej). |
| `Item has left the overseas International Processing Centre` | Paczka opuściła międzynarodowy węzeł pocztowy w kraju przeznaczenia. |
| `Despatched to delivery office` / `Item received at Sorting Office` | W drodze do placówki lub sortowni obsługującej twój rejon. |
| `Ready for Delivery` | Przyjęta w lokalnej jednostce i przygotowana do wydania doręczycielowi. |
| `Out for delivery` / `Due to be delivered today` | Wydana dziś listonoszowi lub kurierowi do doręczenia. |
| `Delivery attempted` | Nieudana próba doręczenia — sprawdź skrzynkę na listy, SMS-y lub e-mail. |
| `Due for Redelivery the Next Working Day` | W Wielkiej Brytanii Royal Mail ponowi próbę doręczenia w następnym dniu roboczym. |
| `Available for Redelivery or Collection` | Przesyłka czeka na odbiór w punkcie albo na zamówienie ponownego doręczenia. |
| `Delivered` | Doręczona (w Wielkiej Brytanii `Delivered to Neighbour/Reception by` oznacza wydanie sąsiadowi lub w recepcji). |
| `Returned to sender` | Przesyłka wraca do nadawcy. |

Gdy w nagłówku podsumowania Royal Mail widnieje ogólne `Pending` (często przy zdarzeniach celnych), Peek przyjmuje etap wynikający z ostatniego konkretnego skanu w historii, np. „W urzędzie celnym”.

## Kto doręcza paczkę Royal Mail w Polsce

Przesyłka wysłana z Wielkiej Brytanii z numerem kończącym się na `…GB` trafia do międzynarodowego obiegu pocztowego i w Polsce przejmuje ją [Poczta Polska](carrier:poczta-polska), zachowując dokładnie ten sam numer:

- **Śledzenie i awizo:** krajowe skany sprawdzisz pod adresem `www.poczta-polska.pl/sledzenie-przesylek` lub w Peek. Jeśli listonosz bądź kurier nie zastanie cię pod adresem, zostawi zawiadomienie (*awizo*). Gdy nie odbierzesz przesyłki w ciągu pierwszych 7 dni, następnego dnia wystawiane jest powtórne zawiadomienie, a po upływie **14 dni** liczonych od dnia następnego po pierwszym awizie nieodebrana przesyłka wraca do nadawcy (na stronie `poczta-polska.pl` można odpłatnie zlecić przechowywanie przesyłki rejestrowanej jeszcze przez maksymalnie 14 dni, o ile placówka ma na to miejsce).

## Cło, VAT i opłaty unijne przy paczkach z Wielkiej Brytanii

Po brexicie Wielka Brytania znajduje się poza Unią Europejską (jedynie Irlandia Północna pozostaje objęta unijnymi zasadami obrotu towarowego). Każda paczka nadana z Anglii, Szkocji lub Walii do Polski przechodzi odprawę celno-podatkową:

- **Podatek VAT od pierwszej złotówki:** zakupy internetowe spoza UE podlegają polskiemu podatkowi VAT (stawka podstawowa 23%). Jak przypomina Poczta Polska, samo opłacenie VAT przy kasie sklepu (np. w procedurze IOSS) nie oznacza jeszcze, że wszystkie należności importowe zostały uregulowane.
- **Zryczałtowane cło UE 3 € za rodzaj produktu (do 150 €):** od 1 lipca 2026 r. zniesiono dawne zwolnienie z cła dla przesyłek do 150 €, a do 1 lipca 2028 r. od każdej sprzedaży na odległość do 150 € naliczane jest cło w wysokości **3 € za każdy rodzaj produktu** (przeliczane na złote i przekazywane Krajowej Administracji Skarbowej), niezależnie od zastosowanej procedury VAT (zarówno przy IOSS, jak i poza IOSS). Dwie jednakowe koszulki z tym samym kodem towaru i krajem pochodzenia to jeden rodzaj produktu (3 €), ale koszulka i spodnie to już dwa rodzaje produktów (6 €). Towar o pochodzeniu preferencyjnym wynikającym z umowy handlowej UE (np. umowy UE–Wielka Brytania) może skorzystać ze stawki preferencyjnej wyłącznie w standardowym zgłoszeniu `H1`, pod warunkiem że przy sprzedaży nie użyto IOSS; wszystkie przesyłki rozliczane przez IOSS płacą 3 €. Powyżej 150 € stosuje się standardową taryfę celną.
- **Unijna opłata manipulacyjna 2 € za rodzaj produktu:** od 1 listopada 2026 r. do każdej przesyłki ze sprzedaży na odległość spoza UE doliczana jest stała, bezzwrotna opłata unijna w wysokości **2 € za rodzaj produktu** (pozycję towarową), bez względu na wartość zamówienia — także powyżej 150 € oraz przy pochodzeniu preferencyjnym (np. trzy identyczne koszulki = 2 €; koszulka i buty = 4 €).
- **Opłata pocztowa i płatność przy odbiorze:** do należności celno-podatkowych dochodzi opłata [Poczty Polskiej](carrier:poczta-polska) za dokonanie zgłoszenia celnego. Należności mogą być pobierane przed doręczeniem przesyłki lub przy jej odbiorze, zależnie od rodzaju odprawy celnej (możesz też odmówić przyjęcia paczki, co skutkuje jej zwrotem do nadawcy). Okazjonalne przesyłki prezentowe między osobami prywatnymi bez charakteru handlowego o wartości do **45 €** pozostają zwolnione z cła i VAT. Więcej w poradniku [paczka zatrzymana przez urząd celny](guide:customs).

## Gdy mieszkasz w Wielkiej Brytanii: czerwona kartka, doręczenia i brytyjskie cło

W Wielkiej Brytanii Royal Mail doręcza przesyłki od poniedziałku do soboty, zazwyczaj do godziny 16:30, a w wybranych rejonach także w niedziele dla części paczek, z wyłączeniem dni ustawowo wolnych (*bank holidays*). Listy *2nd Class* przechodzą na doręczanie co drugi dzień roboczy, od poniedziałku do piątku, a paczki są doręczane nawet siedem dni w tygodniu. Przewidywany czas doręczenia to następny dzień roboczy dla *1st Class* i *Tracked 24*, 2–3 dni robocze dla *2nd Class* i *Tracked 48* oraz następny dzień roboczy do 9:00 lub 13:00 dla *Special Delivery Guaranteed*.

Pod nieobecność pod brytyjskim adresem listonosz może zostawić paczkę niewymagającą podpisu w bezpiecznym miejscu (*Safeplace*, ustawisz je tylko w aplikacji Royal Mail) albo u sąsiada (naklejka pozwala to wykluczyć); w przeciwnym razie zostawia czerwoną kartkę (*Something for you*), a Royal Mail automatycznie ponawia próbę w następnym dniu roboczym. Jeśli i wtedy nikogo nie będzie, paczka czeka 18 dni kalendarzowych w *Customer Service Point* (10 dni w placówce pocztowej; 3 dni w automacie paczkowym, a potem kolejne 18 w *Customer Service Point*): możesz ją [odebrać po nieudanym doręczeniu](guide:missed-delivery) albo bezpłatnie zamówić ponowne doręczenie na `royalmail.com`. Przy paczkach z zagranicy objętych brytyjskimi opłatami Royal Mail wysyła kartkę *Fee to pay* z kwotą i opłatą manipulacyjną 8 £ i przechowuje przesyłkę przez **21 dni** od daty na kartce (19 przy płatności online) przed zwrotem (prezenty zwolnione z VAT do 39 £; zakupy do 135 £ zwykle z VAT doliczonym w sklepie; korekta opłat na formularzu BOR 286; w Irlandii Północnej towary spoza UK i UE uznane za „zagrożone” wjazdem do UE płacą należne cło oraz 2 € za rodzaj produktu w funtach).

## Paczka Royal Mail utknęła, spóźnia się lub zaginęła

- **Brak skanów na początku:** zanim paczka trafi do fizycznego skanowania, Royal Mail może nie rozpoznawać numeru, a `Sender preparing item` oznacza jedynie przygotowanie etykiety. Jeśli po kilku dniach status się nie zmienia, upewnij się u sprzedawcy, że nadał przesyłkę. Sprawdź, [dlaczego śledzenie się nie aktualizuje](guide:tracking-not-updating).
- **Zatrzymanie na `Item Leaving the UK`:** kilka dni przerwy między wylotem z Wielkiej Brytanii a skanem w polskim urzędzie wymiany to norma. Wpisz ten sam numer `…GB` w śledzeniu [Poczty Polskiej](carrier:poczta-polska), aby zobaczyć, czy paczka nie jest już na odprawie.
- **Opóźnienie lub zaginięcie:** przy zakupach internetowych zgłoś sprawę najpierw sprzedawcy (w UE ma ustawowo **30 dni** na dostarczenie zamówienia, o ile nie umówiliście się inaczej). W Royal Mail o odszkodowanie występuje zwykle nadawca, bo to on ma dowód nadania i dowód wartości; jeśli przesyłkę nadano poza Wielką Brytanią, zgłasza się do poczty kraju nadania. Przy zaginięciu paczki do Europy trzeba odczekać **20 dni roboczych** od planowanej daty doręczenia (25 dni poza Europę) i złożyć wniosek w ciągu **6 miesięcy** od nadania. W obrocie brytyjskim czeka się od planowanej daty doręczenia 10 dni roboczych dla *1st Class*, *2nd Class* i *Signed For* (wniosek w ciągu 80 dni kalendarzowych od nadania), 7 dla *Tracked 24* i *Tracked 48* (w ciągu 37 dni kalendarzowych) i 5 dla *Special Delivery Guaranteed* (w ciągu 80 dni kalendarzowych; 14 dni na wniosek o zwrot opłaty za opóźnienie). Royal Mail pokrywa rzeczywistą stratę, do limitu danej usługi. Dla powszechnych usług pocztowych w obrocie zagranicznym z udziałem Poczty Polskiej UKE wskazuje również **6 miesięcy** od nadania na złożenie reklamacji i **3 miesiące** na odpowiedź operatora (oraz 14 dni na odwołanie). Zobacz też [zagubiona przesyłka](guide:lost-parcel) i [zwrot przesyłki do nadawcy](guide:returned-to-sender).
- **Status doręczono, ale paczki nie ma:** zapytaj domowników, sąsiadów lub ochronę, sprawdź skrzynkę i niezwłocznie napisz do sprzedawcy. Przeczytaj [przesyłka oznaczona jako doręczona, ale nieodebrana](guide:delivered-not-received).

## Kontakt z Royal Mail i Pocztą Polską

- **Royal Mail (Wielka Brytania):** `03457 740 740` (brytyjski numer krajowy — połączenie z Polski bywa kosztowne, więc wygodniej działać przez sprzedawcę), pon.–pt. 8:00–18:30, sob. 8:00–15:00, niedz. 9:00–14:00 czasu brytyjskiego. Osoby niesłyszące lub z trudnościami w mówieniu: Relay UK, `18001 0345 266 0075`. W nierozwiązanej sprawie ostateczną odpowiedź Royal Mail wydaje *Postal Review Panel*; potem, albo po 90 dniach kalendarzowych bez rozwiązania, rozstrzyga niezależny arbitraż POSTRS (`020 7520 3766`, z zagranicy `+44 20 7520 3766`, `postrs@cedr.com`).
- **Poczta Polska:** infolinia `801 333 444` oraz `438 420 600` (w sprawach niedoręczonych przesyłek także `438 420 800`) i adres `kontakt@poczta-polska.pl`.

> Dostałeś SMS o dopłacie kilku złotych z linkiem do odblokowania paczki? Nie klikaj. Poczta Polska ostrzega, że Pocztex nigdy nie wysyła SMS-ów z linkami do płatności ani nie prosi w nich o dane karty płatniczej. Prawdziwe należności celne mogą być pobierane przed doręczeniem przesyłki lub przy jej odbiorze, więc sprawdzaj je tylko przez oficjalne śledzenie na `poczta-polska.pl/sledzenie-przesylek` lub `pocztex.pl/sledzenie-przesylek`. Fałszywe wiadomości w Polsce zgłosisz do **CSIRT NASK** przez `incydent.cert.pl` lub przekażesz na numer **8080** (w Wielkiej Brytanii SMS-y na **7726**, e-maile na `report@phishing.gov.uk`). Więcej w poradniku [jak rozpoznać fałszywe SMS-y o paczce](guide:delivery-scam-texts).

## Śledzenie przesyłki Royal Mail w Peek

[Peek](/) od razu rozpoznaje prawidłowy numer w układzie `AB482910576GB` i pokazuje „Wykryty przewoźnik”. Jeśli cyfra kontrolna się nie zgadza, zobaczysz komunikat „Cyfra kontrolna tego numeru się nie zgadza.”: sprawdź kod w wiadomości ze sklepu, przyjmij podpowiedzianą korektę przy pomylonej literze i cyfrze (`O` i `0`) albo wybierz „Śledź tak, jak wpisano” i wskaż Royal Mail przyciskiem „Zmień”. Przy brytyjskich numerach krajowych o długości 21 i 16 znaków Peek najpierw pyta serwisy śledzenia, a stronę Royal Mail w przeglądarce otwiera na końcu, co może chwilę potrwać; jeśli nic nie odpowie albo rzadki 21-znakowy numer zostanie przypisany do Australia Post, wybierz Royal Mail przez „Zmień”. Link `royalmail.com` z parametrem `trackNumber=` lub z `#/tracking-results/` wskazuje Royal Mail natychmiast dla każdego formatu.

Peek otwiera śledzenie Royal Mail w przeglądarce na własnym serwerze. Ponieważ Royal Mail mocno ogranicza ruch automatyczny, Peek sam sprawdza przesyłkę Royal Mail mniej więcej raz na godzinę — zarówno w zwykły dzień, jak i w dniu dostawy, nawet gdy podane jest okno godzinowe, a ręczne odświeżenie tego nie przyspiesza; po siedmiu dniach bez nowości w stanie „Zarejestrowana” sprawdza co 6 godzin. Gdy powiadomienia dla przesyłki są wyłączone i nikt od godziny nie otworzył Peek ani jej linku, Peek sprawdza ją co 6 godzin, nawet gdy jest w doręczeniu. Na ekranie widzisz aktualny etap, każdy skan na mapie z nazwą miejscowości, przewidywany dzień doręczenia (wraz z przedziałem godzinowym, jeśli jest podany), godzinę wydania oraz kraj docelowy. Brytyjskie godziny są przeliczane z dopiskiem „Godziny w twojej strefie czasowej: …”. Wpisy doręczenia pokazują „Dostarczona” bez nazwiska odbiorcy, adresu ani zdjęcia. Powiadomienia możesz ustawić na „Każdy skan”, „Ważne etapy” lub „Tylko doręczenie”.

W przypadku paczek z końcówką `…GB` wysyłanych poza Wielką Brytanię, gdy tylko Royal Mail poda kraj przeznaczenia (albo na podstawie kraju ustawionego w Peek), Peek odpytuje również narodowego operatora pocztowego w ponad 60 krajach — w tym [Pocztę Polską](carrier:poczta-polska) — i przełącza widok na „Doręcza: …”, jak tylko pojawią się tam nowe skany, przechodząc wtedy na częstsze sprawdzanie (nawet co 10 minut, a w dniu doręczenia nawet co 2 minuty). Opłaty celno-podatkowe, przekierowania i reklamacje załatwia się bezpośrednio w Royal Mail lub Poczcie Polskiej.

## Najczęstsze pytania o śledzenie Royal Mail

### Kto doręcza paczkę Royal Mail w Polsce?

Przesyłki z Wielkiej Brytanii z numerem kończącym się na `…GB` przejmuje i doręcza w Polsce [Poczta Polska](carrier:poczta-polska) pod tym samym kodem (awizo ważne jest 14 dni od dnia po pierwszym zawiadomieniu). Gdy Poczta Polska opublikuje własne skany, Peek automatycznie przełącza się na jej aktualizacje.

### Ile wynoszą cło, VAT i opłaty za paczkę z Wielkiej Brytanii?

Zakupy wysyłane z Anglii, Szkocji lub Walii podlegają w Polsce VAT-owi (23%, o ile nie pobrano go w sklepie), zryczałtowanemu cłu UE 3 € za rodzaj produktu do 150 € (od 1 lipca 2026 r.), stałej bezzwrotnej opłacie unijnej 2 € za rodzaj produktu niezależnie od wartości (od 1 listopada 2026 r.) oraz opłacie Poczty Polskiej za zgłoszenie celne. Prezenty prywatne do 45 € pozostają zwolnione z cła i VAT.

### Dlaczego śledzenie Royal Mail stoi na `Item Leaving the UK`?

Nowy wpis pojawia się dopiero po kolejnym fizycznym skanie, a kilka dni przerwy między wylotem z Wielkiej Brytanii a skanem w polskim urzędzie wymiany jest normalne. Peek sprawdza Royal Mail najwyżej około raz na godzinę, także w dniu dostawy, a ręczne odświeżenie nie przyspiesza sprawdzenia. Po przyjęciu paczki przez Pocztę Polską sprawdza ją nawet co 10 minut (co 2 minuty w dniu doręczenia).

### Co oznacza `Customs charges raised` lub `Your item is currently with Customs`?

`Your item is currently with Customs in the destination country.` oznacza odprawę celną w kraju docelowym. `Customs charges raised` sygnalizuje naliczenie opłat importowych — w Polsce Poczta Polska może je pobrać przed doręczeniem lub przy odbiorze (w Wielkiej Brytanii Royal Mail wysyła kartkę *Fee to pay* i trzyma paczkę 21 dni).

### Czy SMS z linkiem do opłaty za paczkę z Wielkiej Brytanii jest prawdziwy?

Nie klikaj linków w niespodziewanych SMS-ach: Poczta Polska ostrzega, że Pocztex nigdy nie wysyła SMS-ów z linkami do płatności. Zawsze sprawdzaj status ręcznie na `poczta-polska.pl/sledzenie-przesylek`, a podejrzane wiadomości w Polsce przekazuj na numer **8080** lub `incydent.cert.pl` (w Wielkiej Brytanii na **7726**).

:::sources
- [Royal Mail: What time, what days do you deliver?](https://help.royalmail.com/personal/s/article/What-time-what-days-do-you-deliver), [The Future of Letter Deliveries](https://www.internationaldistributionservices.com/en/regulation/universal-service-obligation/the-future-of-letter-deliveries/), [Contact us](https://help.royalmail.com/s/contactsupport/complaintsclaims) – dni i godziny doręczeń w Wielkiej Brytanii, listy 2nd Class co drugi dzień roboczy, telefon, godziny i Relay UK
- [Royal Mail: What happens if Royal Mail can't deliver](https://help.royalmail.com/personal/s/article/What-happens-if-Royal-Mail-can-t-deliver), [I need to collect my delivery](https://help.royalmail.com/personal/s/article/I-need-to-collect-my-delivery), [How to change your delivery options](https://help.royalmail.com/personal/s/article/Change-delivery-options) – automatyczna druga próba, czerwona kartka, 18 dni w Customer Service Point, 10 w placówce pocztowej, 3 w automacie, bezpieczne miejsce tylko w aplikacji
- [Royal Mail: Claims Centre - process and options](https://help.royalmail.com/personal/s/article/Royal-Mail-Claims-Centre-process-and-options), [Find out if my item is lost or delayed](https://help.royalmail.com/personal/s/article/Find-out-if-my-item-is-lost-or-delayed) – kto składa wniosek, przewidywany czas doręczenia, terminy oczekiwania i zgłoszenia, rzeczywista strata
- [Royal Mail Group: Postal Review Panel](https://www.internationaldistributionservices.com/en/about-us/customer-support/postal-review-panel/), [POSTRS](https://www.cedr-assist.com/consumer/postrs/help-guides/) – ostateczna odpowiedź Royal Mail i arbitraż po 90 dniach kalendarzowych
- [Royal Mail: Pay customs fees](https://help.royalmail.com/personal/s/article/Pay-customs-fees) – kartka Fee to pay, opłata manipulacyjna 8 £, 21 dni (19 online), progi 39 £ i 135 £
- [GOV.UK: Tax and customs for goods sent from abroad: Tax and duty](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – formularz BOR 286 oraz opłata 2 € za rodzaj produktu w Irlandii Północnej
- [GOV.UK: Avoid and report internet scams and phishing](https://www.gov.uk/report-suspicious-emails-websites-phishing) – zgłaszanie brytyjskich SMS-ów na 7726 i e-maili na report@phishing.gov.uk
- [UPU: standard S10, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – 13-znakowa budowa numeru, cyfra kontrolna i niezmienny identyfikator aż do doręczenia
- [Komisja Europejska: Guidance on the temporary EUR 3 customs duty and the Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – cło 3 € za rodzaj produktu niezależnie od procedury VAT, zgłoszenie H1 dla pochodzenia preferencyjnego poza IOSS oraz bezzwrotna opłata 2 € za rodzaj produktu
- [Komisja Europejska: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_pl) – reforma celna UE i zniesienie zwolnienia z cła do 150 € od 1 lipca 2026 r.
- [Your Europe: Wysyłka i dostawa](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pl.htm) – 30-dniowy termin dostawy i naliczanie cła 3 € za rodzaj produktu
- [Poczta Polska: Zmiany w opłatach dla przesyłek spoza UE od 1 lipca 2026 r.](https://www.poczta-polska.pl/news/zmiany-w-oplatach-dla-przesylek-spoza-unii-europejskiej-od-1-lipca-2026-r/) – cło 3 € za rodzaj produktu do 150 €, VAT, opłata pocztowa przy doręczeniu lub w placówce oraz limit 45 € dla prezentów
- [Poczta Polska: Tak działa nowa opłata za przesyłki spoza UE](https://media.poczta-polska.pl/releases/nowe-przepisy-unii-europejskiej-tak-dziala-nowa-oplata-za-przesylki-spoza-ue) – unijna opłata manipulacyjna 2 € za rodzaj produktu od 1 listopada 2026 r. bez względu na wartość paczki
- [Poczta Polska: Regulamin świadczenia usług powszechnych (od 01.08.2026 r.)](https://www.poczta-polska.pl/wp-content/uploads/2026/12/Regulamin-swiadczenia-uslug-powszechnych-tekst-jednolity-01.08-31.12.2026.pdf) – powtórne zawiadomienie po 7 dniach, zwrot po 14 dniach i odpłatne przedłużenie przechowywania
- [Poczta Polska: Uwaga na fałszywe wiadomości Pocztex](https://www.poczta-polska.pl/news/uwaga-na-falszywe-wiadomosci-pocztex-grozna-kampania-phishingowa/) – oficjalny adres śledzenia, brak linków płatniczych w SMS-ach, zgłaszanie na 8080 i incydent.cert.pl oraz numery infolinii
- [CIK UKE: Reklamacje usług pocztowych](https://cik.uke.gov.pl/uslugi-pocztowe/dochodzenie-roszczen/reklamacje/) – 6 miesięcy na reklamację zagranicznej usługi powszechnej, 3 miesiące na odpowiedź i 14 dni na odwołanie
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – rozpoznawane formaty, statusy Royal Mail, sprawdzanie co godzinę i przekazywanie śledzenia do Poczty Polskiej w Peek
:::
