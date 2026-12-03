---
title: Śledzenie Pengyou: numery PY, statusy i kontakt
description: Śledź przesyłkę Pengyou (捧友) z Shenzhen: jak wygląda numer PY, gdzie sprawdzić paczkę, skąd biorą się etapy zapisane z wyprzedzeniem i do kogo pisać.
slug: sledzenie-pengyou
published: 2026-11-18
updated: 2026-11-29
---

Pengyou (捧友, 深圳市捧友供应链有限公司), które w logo swojej strony zapisuje angielską nazwę jako Shenzhen Pony Supply Chain Co., Ltd, to spedytor z Shenzhen obsługujący połączenia lotnicze dla paczek wysyłanych do Europy i Stanów Zjednoczonych na zlecenie eksporterów, innych spedytorów oraz sklepów internetowych. Aby sprawdzić przesyłkę, wpisz jej numer w polu `运单查询` (wyszukiwanie listu przewozowego) na stronie głównej Pengyou, szpy56.com, albo wklej go w polu powyżej. Sklep, w którym złożono zamówienie, przekazuje ten numer wraz z danymi wysyłki.

## Numer śledzenia Pengyou: jak wygląda

Pengyou nie publikuje oficjalnego formatu numeracji, a na żadnej publicznej stronie nie widnieje pełny przykładowy numer Pengyou. Główny układ, który [Peek](/) przypisuje do Pengyou, składa się z trzech liter, dziewięciu cyfr oraz końcówki `PY` (14 znaków). Z wymyślonymi cyframi:

| Numer | Co oznacza |
| --- | --- |
| `ZXA246813576PY` | `ZXA`, dziewięć cyfr i `PY`: seria, na którą odpowiada wyszukiwarka Pengyou i którą Peek rozpoznaje od razu. |
| `ZZZ999999980PY` | Trzy inne litery, dziewięć cyfr i `PY`: ogólny układ powiązany z Pengyou (słabe dopasowanie do czasu odpowiedzi wyszukiwarki). |
| `ZZZ24681357PY` | Tylko osiem cyfr: nie pasuje do tego układu. Sprawdź, czy nie brakuje jednej cyfry. |
| `AMS482917367YQ` | `AMS`, dziewięć cyfr (z cyfrą kontrolną) i `YQ`: kolejny układ sprawdzany przez Peek w Pengyou. |
| `RR246813576PY` | Dwie litery, dziewięć cyfr i `PY`: międzynarodowy numer pocztowy, a nie numer Pengyou. |

Małe litery i spacje nie mają znaczenia, gdy wklejasz numer do Peek.

**Gdzie go znaleźć.** Strona Pengyou określa firmę jako specjalistę od transportu dla niezależnych sklepów internetowych sprzedających do Europy i USA (`欧美独立站运输专家`). Poza polem wyszukiwania na stronie głównej nic w tym serwisie nie jest skierowane do odbiorców indywidualnych. Jeśli nie możesz znaleźć numeru w wiadomości ze sklepu, zobacz [jak znaleźć numer śledzenia](guide:find-tracking-number).

**Numer referencyjny sklepu.** Wyszukiwarka Pengyou potrafi odnaleźć zamówienie również po własnym numerze referencyjnym nadanym przez sprzedawcę.

## Statusy śledzenia Pengyou i ich znaczenie

Pengyou nie publikuje wykazu swoich statusów. W jego wyszukiwarce możesz zobaczyć następujące wpisy:

| Co widać w systemie | Co to oznacza dla ciebie |
| --- | --- |
| `Shenzhen Processing Center has received it` | Centrum opracowywania Pengyou w Shenzhen przyjęło paczkę. To pierwszy skan w rękach Pengyou. |
| Miasto w nawiasie kwadratowym po treści wpisu, np. `[Shenzhen City]` | Miejsce, w którym zarejestrowano dany etap. |
| Etapy pojawiające się w idealnie równych odstępach czasu | Harmonogram zapisany z wyprzedzeniem przy tworzeniu zamówienia, a nie rzeczywiste skany twojej paczki (patrz niżej). |
| Twój numer w polu `参考号` (referencja) i wszystkie pozostałe pola puste | Wyszukiwarka Pengyou nie zna tego numeru. Zweryfikuj go u sprzedawcy. |

**Etapy zapisane z wyprzedzeniem.** Na platformie śledzenia używanej przez Pengyou cały przebieg zamówienia może zostać wpisany już w chwili utworzenia zlecenia: każdy krok aż do doręczenia otrzymuje przyszłą datę w stałych odstępach i wyświetla się wraz z upływem kolejnych terminów. Wyszukiwarka Pengyou oraz kopiujące ją serwisy śledzące mogą pokazywać te wiersze tak, jakby były skanami. W rzeczywistości jest to prognoza: mówi, gdzie paczka miała się planowo znajdować w danym dniu, a nie gdzie faktycznie jest. Nie opieraj na tych datach przewidywanego terminu dostawy i nie traktuj wygenerowanego w ten sposób wpisu `Delivered` jako dowodu doręczenia.

**Godziny według czasu pekińskiego.** Znaczniki czasu nie zawierają strefy czasowej – są zapisane według zegara w Pekinie (`UTC+8`). W okresie europejskiego czasu zimowego (od ostatniej niedzieli października do ostatniej niedzieli marca) godzina `20:00` w Pekinie odpowiada godzinie `13:00` w Polsce; w czasie letnim (od ostatniej niedzieli marca do ostatniej niedzieli października) odpowiada godzinie `14:00`.

## Kto doręcza paczki Pengyou

Strona Pengyou informuje, że firma prowadzi głównie linie do Europy i USA z „podwójną odprawą i wliczonymi opłatami” (`双清包税`), czyli odprawą celną na obu końcach trasy i należnościami ujętymi w cenie frachtu. Siedziba główna mieści się przy lotnisku Bao'an w Shenzhen, a oddziały znajdują się w Bantian, Kantonie (Guangzhou) oraz Hongkongu.

Na stronie głównej wymieniono z nazwy cztery główne linie: `欧洲DHL`, `欧洲DHL专线` i `欧洲DPD专线` (`欧洲` oznacza Europę) oraz `美国UPSP专线` (`美国` oznacza USA). Podstrona każdej z nich zawiera wyłącznie sam tytuł. W sekcji `合作伙伴` (partnerzy) widnieją logotypy DHL, UPS, FedEx, TNT, USPS, DPD oraz serwisu śledzącego 17TRACK. Ogólny schemat usługi kończy się doręczeniem w miejscu przeznaczenia (`配送目的地`) i podpisem odbiorcy, jednak strona nigdzie nie podaje, który przewoźnik doręcza konkretną paczkę w Polsce, ani nie publikuje czasów dostawy, zasad ponownych prób doręczenia, punktów odbioru czy terminów przechowywania.

**Cło i ostrzeżenia przed oszustwami (UE i Polska).** Jeżeli ktoś zażąda od ciebie należności importowych za paczkę wysłaną z opłatami wliczonymi w cenę, przed zapłatą skontaktuj się ze sprzedawcą. W **Unii Europejskiej** od 1 lipca 2026 r. towary kupowane na odległość spoza obszaru celnego UE w przesyłkach o wartości rzeczywistej do 150 € podlegają cłu w wysokości 3 € za każdą kategorię towaru, a od 1 listopada 2026 r. doliczana jest unijna opłata manipulacyjna w wysokości 2 € za kategorię towaru niezależnie od wartości przesyłki (jedna kategoria obejmuje towary w danej przesyłce mające tę samą klasyfikację taryfową, ten sam opis oraz – o ile podlega zgłoszeniu – to samo pochodzenie, bez względu na liczbę sztuk). W **Polsce** w przypadku przesyłek spoza UE odprawianych przez Pocztę Polską należności celno-podatkowe pobierane są przy doręczeniu przesyłki lub przed jej odbiorem – w zależności od zastosowanej procedury celnej; jednocześnie Poczta Polska ostrzega w komunikatach bezpieczeństwa, że jej usługa kurierska Pocztex nie wysyła w wiadomościach SMS linków prowadzących do płatności ani nie prosi przez SMS o dane kart płatniczych. Więcej w poradnikach [paczka zatrzymana przez urząd celny](guide:customs) oraz [fałszywe SMS-y o paczkach](guide:delivery-scam-texts).

## Paczka Pengyou nie dociera albo śledzenie utknęło

**Zbyt regularne odstępy między etapami.** To harmonogram zapisany z wyprzedzeniem przy rejestracji zlecenia, a nie fizyczne skany. Jeśli przez kilka dni nie pojawia się żaden prawdziwy skan, zapytaj sprzedawcę, czy paczka została przekazana przewoźnikowi.

**Brak ruchu po Shenzhen.** Gdy historia kończy się na `Shenzhen Processing Center has received it` lub krótko potem, zapytaj sprzedawcę, czy w Polsce doręcza inna firma kurierska, i poproś o jej numer śledzenia – możesz dodać go w Peek jako osobną przesyłkę. Zobacz też [dlaczego śledzenie przestaje się aktualizować](guide:tracking-not-updating) oraz [śledzenie paczki z Chin](guide:tracking-from-china).

**Zagubiona, uszkodzona lub zwrócona.** Pengyou nie publikuje żadnej procedury reklamacyjnej ani regulaminu dla odbiorców: podstrony o firmie i kontakcie są puste. Przesyłkę zlecił Pengyou sprzedawca, więc o zwrot pieniędzy lub ponowną wysyłkę zwróć się do sklepu albo platformy zakupowej. Sprawdź [zagubiona paczka](guide:lost-parcel), [zwrot do nadawcy](guide:returned-to-sender) i [dostarczona, ale nieodebrana](guide:delivered-not-received).

## Kontakt i obsługa klienta Pengyou

Dane widniejące na szpy56.com, wyłącznie po chińsku:

- **Telefon**: `181 2470 1707` oraz `188 7908 6605`, dwa chińskie numery komórkowe (`+86` z zagranicy), opisane jako całodobowa infolinia (`全天24小时咨询热线`). Nie podano obsługiwanych języków.
- **QQ**: `2853292077`, oficjalny komunikator serwisowy (`官方服务QQ`), otwierany przyciskiem obsługi online (`在线客服咨询`).
- **WeChat**: kod QR do oficjalnego konta (`官方微信二维码`).

Pengyou nie podaje żadnego adresu e-mail ani adresu ulicy. W każdej sprawie dotyczącej zamówienia kontaktuj się ze sprzedawcą.

## Śledzenie przesyłki Pengyou w Peek

[Peek](/) od razu wskazuje Pengyou dla numerów zaczynających się od `ZXA`, czyli serii obsługiwanej bezpośrednio przez wyszukiwarkę Pengyou. Przy innych literach początkowych, a także dla `AMS`, dziewięciu cyfr (z poprawną cyfrą kontrolną) i `YQ`, sam kształt nie daje pewności: oba układy to jedynie słabe dopasowanie. Wklej numer mimo to – Peek obsługuje ponad 4 500 przewoźników. Podczas dodawania Peek odpytuje wyszukiwarkę Pengyou („Sprawdzanie usług śledzenia…”) i wyświetla „Pengyou ma tę przesyłkę.”, gdy system rozpoznaje numer. W przeciwnym razie dotknij „Zmień” i wybierz Pengyou (wyszukiwanie po `捧友` również działa) albo użyj opcji „Zmień przewoźnika” na dodanej już paczce. Tak samo postąp z numerem referencyjnym sprzedawcy: Peek pokaże wtedy również właściwy numer śledzenia przesyłki. Nie istnieje bezpośredni link śledzenia Pengyou do wklejenia, ponieważ wyszukiwarka działa przez formularz.

Peek odczytuje wyszukiwarkę Pengyou i pokazuje status, każdy skan wraz z miejscem oraz kraj przeznaczenia, o ile widnieje w rekordzie. Skany wyświetlają się tak, jak zapisuje je Pengyou, łącznie z miastem w nawiasie kwadratowym, z wyjątkiem wiersza `Delivered` z nazwą miejscowości: wtedy Peek pokazuje „Dostarczona”, zapisuje miejscowość jako lokalizację i usuwa kod pocztowy. Wpis `Shenzhen Processing Center has received it` otrzymuje status „Przyjęta przez przewoźnika”. Godziny są odczytywane według czasu w Pekinie i przeliczane na strefę czasową twojego urządzenia („Godziny w twojej strefie czasowej: …” na peektracker.com i w aplikacjach na iPhone'a i Androida). Peek pomija imiona i nazwiska, adres, kody pocztowe, wagę, opłaty oraz podpis z rekordu Pengyou, a także nie wyświetla przewidywanej daty doręczenia, ponieważ Pengyou jej nie podaje.

Peek wstrzymuje każdy etap zapisany ponad dwanaście godzin przed widniejącą przy nim godziną lub ponad sześć godzin przed nią w tej samej sekundzie co taki etap, a także każdy wpis datowany po chwili sprawdzenia według czasu w Pekinie. W zamówieniu z etapami zapisanymi z wyprzedzeniem wstrzymuje również `Delivered`, nawet wpisany tego samego dnia – platforma Pengyou dopisuje ten krok wieczorną paczką zbiorczą. Gdy interfejs danych wyszukiwarki nie zwraca etapów dla numeru, Peek odczytuje stronę śledzenia Pengyou; ponieważ nie widać tam momentu zapisania wpisu, Peek wstrzymuje na niej każde `Delivered`. Odrzuca też kopie tych etapów w serwisach śledzących i wyznacza status na podstawie zachowanych skanów, a nie statusu zbiorczego. Zamówienie złożone wyłącznie z etapów zapisanych z wyprzedzeniem nie ma jeszcze historii w Peek i ma status „Oczekiwanie na przewoźnika Pengyou” bez prośby o sprawdzenie numeru: Peek traktuje je jak przesyłkę zarejestrowaną w Pengyou bez pierwszego skanu i nadal odpytuje wyszukiwarkę. Aż do doręczenia lub zwrotu Peek otwiera historię śledzenia paczki zdaniem „Strona przewoźnika Pengyou pokazuje z góry całą trasę, łącznie z doręczeniem. Te etapy to nie prawdziwe skany.”, a pod „Pokaż” wyświetla na szaro wstrzymane etapy, każdy z dopiskiem „Prognoza:” i dniem, dopóki ten dzień nie nadszedł, a „Wpisane z góry na” i dniem, gdy już minął. Taki etap nigdy nie liczy się jako skan, nie zmienia statusu i nie wysyła powiadomienia. Jeśli wśród nich jest doręczenie, którego czas już nadszedł, a żaden skan nie mówi, że paczka została doręczona lub zwrócona, Peek dodaje pod statusem: „Strona przewoźnika Pengyou pokazuje doręczenie wpisane z góry, a nie prawdziwy skan. Jeśli nic nie dotarło, zapytaj sprzedawcę.”

Peek sprawdza przesyłkę nawet co 10 minut, gdy masz ją otwartą albo w dniu doręczenia przy włączonych powiadomieniach, a w pozostałym czasie oraz po dwóch dniach bez nowości (12 godzinach przy statusie „Zarejestrowana” lub „Przyjęta przez przewoźnika”) co godzinę, a po siedmiu dniach bez nowości przy statusie „Zarejestrowana” — co 6 godzin; przez serwisy śledzące sprawdza najwyżej co godzinę, co 3 godziny po dobie bez skanu oraz nawet co 15 minut w dniu doręczenia, gdy masz paczkę otwartą lub włączone powiadomienia. Powiadomienia możesz ustawić na „Każdy skan”, „Ważne etapy” lub „Tylko doręczenie”. Peek nie może skontaktować się w twoim imieniu ani z Pengyou, ani ze sprzedawcą.

## Najczęstsze pytania o śledzenie Pengyou

### Czym jest Pengyou (捧友)?

To 深圳市捧友供应链有限公司 – we własnym angielskim zapisie Shenzhen Pony Supply Chain Co., Ltd – spedytor z Shenzhen wysyłający paczki drogą lotniczą do Europy i USA dla eksporterów, spedytorów i sprzedawców internetowych. Jego strona to szpy56.com.

### Dlaczego wyszukiwarka Pengyou pokazuje etapy, których nie ma w Peek?

Ponieważ platforma używana przez Pengyou pozwala zapisać z wyprzedzeniem cały harmonogram paczki aż do doręczenia. Takie wpisy są prognozą, a nie skanami, dlatego Peek nie zalicza ich do skanów – włącznie z `Delivered` – i pokazuje je tylko na szaro pod „Pokaż”.

### Gdzie mogę śledzić paczkę Pengyou?

W polu `运单查询` (wyszukiwanie listu przewozowego) na stronie głównej szpy56.com, które przyjmuje do 10 numerów (po jednym w wierszu) i otwiera wyszukiwarkę Pengyou, albo wklejając numer w Peek i wybierając Pengyou, jeśli nie zostanie rozpoznany od razu.

### Ile trwa dostawa z Pengyou?

Pengyou nie publikuje żadnych terminów doręczenia. Kieruj się szacowanym czasem dostawy podanym przez sklep przy zamówieniu, a nie datami etapów zapisanych z wyprzedzeniem.

### Do kogo napisać w sprawie zagubionej paczki Pengyou?

Do sprzedawcy, u którego złożono zamówienie – to on zlecił wysyłkę w Pengyou. Pengyou podaje jedynie dwa chińskie numery komórkowe, komunikator QQ i konto WeChat po chińsku, bez obsługi przeznaczonej dla odbiorców.

:::sources
- [Pengyou: 深圳市捧友供应链有限公司 (strona główna, po chińsku)](http://szpy56.com/) – nazwa firmy i angielska nazwa w logo, linie do Europy i USA z podwójną odprawą i wliczonymi opłatami, siedziba i oddziały, klienci, główne linie, pole `运单查询` do 10 numerów, logotypy partnerów, przebieg usługi, całodobowe numery komórkowe, QQ i WeChat
- [Pengyou: 商业快递 (ekspres komercyjny, po chińsku)](http://szpy56.com/sykd/) – linie Europa DHL i Europa DPD, których podstrony zawierają wyłącznie tytuł
- [Pengyou: 国际专线 (linie międzynarodowe, po chińsku)](http://szpy56.com/gjzx/) – linia USA i linia Europa DHL, których podstrony zawierają wyłącznie tytuł
- [Pengyou: 公司简介 (profil firmy, po chińsku)](http://szpy56.com/gywm/gsjj/) – strona bez treści
- [Pengyou: 联系我们 (kontakt, po chińsku)](http://szpy56.com/lxwm/) – strona bez treści
- [Komisja Europejska: EU Customs Reform (po angielsku)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – cło 3 € za kategorię towaru w przesyłkach do 150 € od 1 lipca 2026 r. oraz unijna opłata manipulacyjna 2 € od 1 listopada 2026 r.
- [Komisja Europejska: Guidance on the EUR 3 customs duty and the Union handling fee (PDF, po angielsku)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – opłata 2 € za kategorię towaru niezależnie od wartości oraz definicja kategorii towaru
- [Poczta Polska: Zmiany w opłatach dla przesyłek spoza Unii Europejskiej od 1 lipca 2026 r.](https://www.poczta-polska.pl/news/zmiany-w-oplatach-dla-przesylek-spoza-unii-europejskiej-od-1-lipca-2026-r/) – pobieranie należności celno-podatkowych w Polsce przy doręczeniu lub przed odbiorem, zależnie od procedury celnej
- [Poczta Polska: Uwaga na fałszywe wiadomości Pocztex](https://www.poczta-polska.pl/news/uwaga-na-falszywe-wiadomosci-pocztex-grozna-kampania-phishingowa/) – ostrzeżenie w Polsce, że Pocztex nie wysyła w SMS-ach linków do płatności ani nie prosi o dane kart
- [Komisja Europejska: Summertime (po angielsku)](https://transport.ec.europa.eu/transport-themes/summertime_en) – czas letni w UE od ostatniej niedzieli marca do ostatniej niedzieli października
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formaty `ZXA…PY` i `…PY`, treść skanów i miasto w nawiasach kwadratowych, odpowiedź dla nieznanego numeru, wyszukiwanie po referencji, harmonogramy zapisane z wyprzedzeniem i etapy wstrzymywane przez Peek (w tym `Delivered`), strona śledzenia jako tryb zapasowy, czas pekiński, dane wyświetlane i pomijane
:::
