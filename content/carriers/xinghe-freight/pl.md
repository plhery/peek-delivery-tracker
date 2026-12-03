---
title: Śledzenie Xinghe Freight: numery GZXH, statusy i dostawa
description: Śledź paczkę Xinghe Freight (星和货运) z Chin: numer GZXH…YQ, platforma GZYL i z góry wpisane etapy (Delivered), opłaty UE (3 € i 2 €) oraz kontakt.
slug: xinghe-freight-sledzenie
published: 2026-11-18
updated: 2026-11-27
---

Aby śledzić paczkę Xinghe Freight (星和货运, 广州星和货运代理有限公司, spedytor z Kantonu, według swojej strony działający od 2014 r.), wklej 16-znakowy numer `GZXH` + 10 cyfr + `YQ` w pole powyżej albo wpisz go na chińskiej stronie xinghe-express.cn. Śledzenie Xinghe korzysta z platformy [GZYL](carrier:gzyl), na której cały harmonogram — łącznie z `Delivered` — bywa wpisany z wyprzedzeniem bez fizycznego skanu: jeśli inny serwis pokazuje `Delivered`, a paczki nie ma, zapytaj sprzedawcę o nazwę i numer lokalnego przewoźnika.

## Numer śledzenia Xinghe Freight: jak wygląda

Numery, które [Peek](/) rozpoznaje jako przesyłki Xinghe Freight, składają się z liter `GZXH`, dziesięciu cyfr oraz `YQ` – łącznie mają 16 znaków. Przykłady z wymyślonymi cyframi:

| Numer | Co oznacza |
| --- | --- |
| `GZXH4829105736YQ` | `GZXH`, dziesięć cyfr i `YQ`: układ Xinghe Freight. Peek od razu rozpoznaje przewoźnika. |
| `GZXH4829105736Y` | Ten sam numer bez końcowego `Q`, jak często bywa wpisywany: Peek rozpoznaje Xinghe Freight i pyta o niego z dopisanym z powrotem `Q`. |
| `GZXH482910573YQ` | Tylko dziewięć cyfr: to nie jest format Xinghe. Peek mimo to rozpoznaje Xinghe Freight, a przy pierwszym zapytaniu informuje, że ten przewoźnik nie wydaje takich numerów: sprawdź, czy nie brakuje cyfry. |
| `YL4829105736YQ` | `YL`, dziesięć cyfr i `YQ`: format listów przewozowych [GZYL](carrier:gzyl). Ten sam system śledzenia, ale inny spedytor. |
| `JXCAA4829105736YQ` | Również kończy się na `YQ`, jak wiele numerów chińskich spedytorów, lecz zaczyna od `JXC`: to numer Juxi Express. |

Spacje, myślniki i wielkość liter nie mają znaczenia, gdy wklejasz numer do Peek.

**Gdzie go znaleźć.** Sprzedawca nadaje przesyłkę u Xinghe i przekazuje numer w wiadomości o wysyłce lub w szczegółach zamówienia. Jeśli nie możesz go odszukać, zajrzyj do poradnika [jak znaleźć numer śledzenia przesyłki](guide:find-tracking-number).

## Statusy śledzenia Xinghe Freight: co oznaczają

Ponieważ śledzenie Xinghe działa na systemie GZYL, poszczególne kroki wyświetlają się z angielskimi komunikatami GZYL, łącznie z literówkami. Peek odczytuje je według listy etapów GZYL. W kolejności, w jakiej zazwyczaj pojawiają się na trasie paczki:

| System pokazuje | Co to oznacza dla ciebie | Peek pokazuje |
| --- | --- | --- |
| `Order information received` | Sprzedawca przesłał dane zamówienia. Nikt nie ma jeszcze fizycznie paczki. | „Zarejestrowana” |
| `Arrive at the cross border receiving point` | Spedytor przyjął paczkę: to pierwszy fizyczny skan w jego rękach. | „Przyjęta przez przewoźnika” |
| `Goods leave the operation center` | Przesyłka opuściła centrum operacyjne. | „W transporcie” |
| `Arrive at the international airport` | Na lotnisku wylotu, w oczekiwaniu na samolot. | „W transporcie” |
| `Departing from the airport` | Samolot wystartował. | „W transporcie” |
| `Item arrives at destination airport` | Lądowanie w kraju docelowym. | „W transporcie” |
| `local carrier Agent Import customs clearance` | Agencja w kraju docelowym prowadzi odprawę celną przywozową. | „W urzędzie celnym” |
| `The import customs keep it for inspection` | Urząd celny kraju docelowego zatrzymał przesyłkę do kontroli. | „W urzędzie celnym” |
| `Customs clearance completed` | Odprawa celna zakończona; paczka rusza dalej. | „W transporcie” |
| `Internationaliy Package received at processing center` | Centrum opracowywania w kraju docelowym przyjęło ocloną paczkę (`Internationaliy` to literówka platformy). To nie jest ponowne nadanie. | „W transporcie” |
| `Leave the email processing center` | Paczka opuściła to centrum opracowywania. | „W transporcie” |
| `Arrival sorting, distribution center` | Przyjęcie w centrum dystrybucyjnym w twoim kraju, z nazwą miejscowości po komunikacie. | „W transporcie” |
| `Leaving the sorting center` | Wyjazd z sortowni, wraz z nazwą miejscowości. | „W transporcie” |
| `Package is on the way` | Przesyłka przemieszcza się w kraju docelowym, z podaną miejscowością. Nie oznacza to jeszcze wydania kurierowi do doręczenia dziś. | „W transporcie” |
| `Delivered` | Wpis o doręczeniu z miejscowością. Może być częścią z góry zapisanego planu, a nie prawdziwym skanem (patrz niżej). | „Dostarczona”, z uwagą o stałym harmonogramie, chyba że Peek wstrzyma ten etap (patrz niżej) |

**Przez Hongkong.** Przesyłka może też otrzymać wiersz `香港处理中心已收寄【Hong Kong】`, oznaczający przyjęcie pocztowe w centrum opracowywania w Hongkongu, przekazywany po chińsku z nazwą miasta w nawiasie. Peek wyświetla go w oryginalnym brzmieniu pod statusem „Przyjęta przez przewoźnika”.

**Wiersz po chińsku.** Przy zamówieniu, które nie ma jeszcze żadnych skanów, strona systemu potrafi pokazać `货物电子信息已经收到`, czyli „otrzymano elektroniczne informacje o towarze”. Platforma dopisuje ten wiersz automatycznie po utworzeniu zlecenia przez sprzedawcę, zanim ktokolwiek zeskanuje paczkę. Peek pokazuje go po chińsku pod etapem „Zarejestrowana”.

**Godziny i strefa czasowa.** Peek odczytuje każdą godzinę z systemu jako czas pekiński (`UTC+8`) – także przy etapach w Europie – i przelicza ją na strefę czasową twojego urządzenia. W czasie zimowym (od ostatniej niedzieli października do ostatniej niedzieli marca) zdarzenie z `20:00` w Pekinie to `13:00` w Warszawie, a w czasie letnim (od ostatniej niedzieli marca do ostatniej niedzieli października) to `14:00`.

**Etapy zapisane z wyprzedzeniem.** Na tej platformie spedytorzy mogą wpisać z góry całą oś czasu przesyłki, od przyjęcia aż po ostatni krok w kraju docelowym, a system odsłania kolejne wpisy wraz z nadejściem ich zaplanowanej godziny. Taki wpis jest planem, a nie fizycznym skanem. W systemie GZYL harmonogram kończy się wpisem `Delivered` dodawanym zbiorczo wieczorem wskazanego dnia: nosi datę dnia następującego po ostatnim zaplanowanym etapie, w godzinach pracy biur w Pekinie, niezależnie od kraju odbiorcy. Peek wstrzymuje takie wpisy (patrz niżej), ale zewnętrzne serwisy śledzenia kopiujące rekord mogą je mimo to pokazać – widoczne tam `Delivered` nie dowodzi więc, że paczka dotarła pod twoje drzwi.

## Kto doręcza paczki Xinghe Freight w Polsce

Peek nie ma informacji, jaka firma doręcza przesyłki Xinghe w Polsce: nazwy lokalnego przewoźnika nie podają ani wpisy w systemie śledzenia, ani strona Xinghe. Jedynym operatorem doręczającym, któremu Peek potrafi automatycznie przekazać paczkę Xinghe, jest [Poczta Szwajcarska](carrier:swiss-post) (*Swiss Post*) w Szwajcarii i Liechtensteinie, gdy rekord Xinghe ją wskazuje.

Strona internetowa Xinghe nie zawiera żadnych informacji dla kupujących w sieci: nie podaje czasów dostawy, liczby prób doręczenia, zasad awizowania ani czasu odbioru w punkcie. Decyduje o tym przewoźnik obsługujący ostatni odcinek w Polsce – zapytaj sprzedawcę, jakiej firmie powierzył doręczenie i jaki jest jej lokalny numer śledzenia.

**Cło, opłata manipulacyjna i fałszywe SMS-y (UE i Polska).** W **Unii Europejskiej** (w tym w **Polsce**) od 1 lipca 2026 r. towary kupione na odległość spoza UE w przesyłkach o wartości do 150 € objęte są ryczałtowym cłem w wysokości 3 € za kategorię towaru, a od 1 listopada 2026 r. dochodzi unijna opłata manipulacyjna (*Union Handling Fee*) w wysokości 2 € za kategorię towaru niezależnie od wartości przesyłki. Za jedną kategorię towaru uznaje się przedmioty w tej samej paczce o wspólnej klasyfikacji taryfowej, opisie oraz – gdy wymagane – pochodzeniu, bez względu na liczbę sztuk. Jeżeli w **Polsce** ostatni odcinek przesyłki spoza UE realizuje [Poczta Polska](carrier:poczta-polska) i do uregulowania pozostają należności celno-podatkowe, Poczta Polska pobiera je przy doręczeniu przesyłki lub przed jej odbiorem – i ostrzega, że Pocztex nie wysyła SMS-ów z linkami do płatności, a fałszywe SMS-y podszywające się pod Pocztex prowadzą do stron wyłudzających dane kart płatniczych. Więcej informacji znajdziesz w poradnikach [paczka zatrzymana przez urząd celny](guide:customs) oraz [fałszywe SMS-y o dopłacie do paczki](guide:delivery-scam-texts).

## Paczka Xinghe Freight nie dochodzi albo śledzenie stoi w miejscu

**Zatrzymana na cle.** Jeśli otrzymasz wezwanie do zapłaty należności przywozowych, zweryfikuj je bezpośrednio u przewoźnika doręczającego w Polsce i zajrzyj do poradnika [paczka zatrzymana przez urząd celny](guide:customs). Gdy status celny nie zmienia się przez wiele dni, powiadom sprzedawcę.

**System przewoźnika albo inny serwis pokazuje więcej etapów niż Peek.** Dodatkowe wiersze, w tym `Delivered`, mogą być z góry rozpisanym planem, który Peek wstrzymuje jako niepotwierdzony. Kieruj się przewidywanym terminem dostawy podanym przez sklep przy zakupie i skontaktuj się ze sprzedawcą, gdy ten termin minie. Więcej w poradnikach [dlaczego status przesyłki się nie zmienia](guide:tracking-not-updating) oraz [śledzenie paczki z Chin](guide:tracking-from-china).

**Widnieje `Delivered`, ale paczki nie ma.** Wpis może pochodzić z harmonogramu utworzonego z wyprzedzeniem. O ile doręczenia nie przejęła Poczta Szwajcarska, pod statusem „Dostarczona” Peek wyświetla ostrzeżenie: „Statusy przewoźnika Xinghe Freight pojawiają się według stałego harmonogramu, bez podpisu. Jeśli nic nie dotarło, zapytaj sprzedawcę.” Zgłoś sprzedawcy brak przesyłki i poproś o nazwę przewoźnika ostatniej mili oraz jego numer śledzenia. Zobacz też [paczka ma status dostarczonej, ale jej nie otrzymałem](guide:delivered-not-received).

**Przesyłka zagubiona albo zwrócona.** Umowę z Xinghe zawarł sprzedawca, dlatego o zwrot pieniędzy lub ponowną wysyłkę zwróć się do sklepu albo do platformy zakupowej. Sprawdź poradniki [zagubiona paczka](guide:lost-parcel) i [zwrot przesyłki do nadawcy](guide:returned-to-sender).

## Kontakt z Xinghe Freight i obsługa klienta

Zgodnie z informacjami na stronie xinghe-express.cn, dostępnej wyłącznie po chińsku:

- **Infolinia**: `19924483103`, opisana jako czynna przez całą dobę, siedem dni w tygodniu (`+86 199 2448 3103` z zagranicy).
- **E-mail**: `3975605292@qq.com`, przeznaczony do zapytań biznesowych i wycen frachtu.
- **Adres**: Kanton (Guangzhou), prowincja Guangdong, bez podanej ulicy; przed wizytą strona prosi o wcześniejszy kontakt.

Witryna nie udostępnia obsługi dla odbiorców indywidualnych za granicą, a formularz kontaktowy jedynie otwiera wiadomość na powyższy adres e-mail. Klientem Xinghe jest sprzedawca, więc w sprawach zamówienia pisz najpierw do sklepu, a w razie braku odpowiedzi – do serwisu zakupowego.

## Śledzenie paczki Xinghe Freight w Peek

[Peek](/) natychmiast rozpoznaje Xinghe Freight po numerze w formacie `GZXH…YQ`. Jeśli sprzedawca przekazał ci numer o innym układzie, również go wklej: Peek obsługuje ponad 4500 przewoźników. Aby przypisać przesyłkę do Xinghe ręcznie, naciśnij zmianę przewoźnika podczas dodawania i wyszukaj Xinghe Freight (możesz też wpisać `星和货运`) albo wybierz „Zmień przewoźnika” na karcie dodanej już paczki.

Peek odpytuje system GZYL dokładnie tak jak pole wyszukiwania na stronie Xinghe, wyświetlając bieżący etap, każdy krok z miejscowością oraz kraj docelowy, o ile rekord go podaje. Godziny są odczytywane według czasu pekińskiego i przeliczane na strefę czasową twojego urządzenia (z informacją „Godziny w twojej strefie czasowej: …” na `peektracker.com` oraz w aplikacjach na iPhone'a i Androida). Peek pomija imiona i nazwiska, adres, kody pocztowe, wagę, szczegóły płatności, podpis i potwierdzenie doręczenia, które mogą znajdować się w rekordzie, a także nie pokazuje przewidywanej daty dostawy, bo system jej nie podaje.

Gdy system GZYL nie zna twojego numeru, Peek odpytuje zapasowo zewnętrzne serwisy śledzenia przesyłek i pokazuje zapisaną u nich kopię zdarzeń, która dla części numerów Xinghe bywa jedynym dostępnym źródłem. Dopóki ani system bezpośredni, ani serwisy śledzenia nie zwrócą żadnego kroku, paczka ma komunikat „Oczekiwanie na przewoźnika Xinghe Freight”, a po dwóch dniach „Sprawdź numer śledzenia”.

Peek wstrzymuje każdy krok zapisany ponad 12 godzin przed godziną widniejącą przy zdarzeniu, każdy wpis zapisany w tej samej sekundzie co wpis zapisany ponad pół godziny przed swoją godziną (poza rejestracją zamówienia), a także wszelkie wpisy z datą późniejszą niż chwila sprawdzenia (według zegara w Pekinie). W rekordzie zawierającym kroki zapisane z wyprzedzeniem wstrzymuje również `Delivered`, nawet wpisane tego samego dnia. Peek wyznacza status wyłącznie na podstawie zachowanych kroków, ignorując zbiorczy status rekordu, i odrzuca także kopie wstrzymanych kroków (w tym `Delivered`) pobrane z serwisów śledzenia, nawet gdy zachowuje inne zdarzenia. Jeśli jednak bezpośredni system nie ma rekordu dla danego numeru lub jest nieosiągalny, w kopii z serwisu śledzenia Peek nie jest w stanie odróżnić zaplanowanego kroku od prawdziwego skanu. Gdy wstrzymuje kroki zapisane z wyprzedzeniem, historia śledzenia aż do doręczenia lub zwrotu zaczyna się od jednej linijki: „Strona przewoźnika Xinghe Freight pokazuje z góry całą trasę, łącznie z doręczeniem. Te etapy to nie prawdziwe skany.” Po kliknięciu „Pokaż” obok niej widać te kroki, wyszarzone, od najnowszego, każdy z dniem, który podał system („Prognoza: pon 12 paź”, dopóki ten dzień nie nadszedł, „Wpisane z góry na pon 12 paź”, gdy już minął). Taki krok nigdy nie liczy się jako skan: nie zmienia statusu i nie wysyła powiadomienia. Jeśli wśród nich jest doręczenie, którego czas już nadszedł, a żaden skan nie mówi, że paczka została doręczona lub zwrócona, Peek dodaje pod statusem: „Strona przewoźnika Xinghe Freight pokazuje doręczenie wpisane z góry, a nie prawdziwy skan. Jeśli nic nie dotarło, zapytaj sprzedawcę.”

Poza Pocztą Szwajcarską w Szwajcarii i Liechtensteinie Peek nie przełącza przesyłki Xinghe na firmę doręczającą: jeśli otrzymasz od sprzedawcy numer lokalnego kuriera, dodaj go jako osobną paczkę. Gdy masz przesyłkę otwartą na ekranie albo w dniu doręczenia przy włączonych powiadomieniach, Peek sprawdza ją nawet co 10 minut, dopóki odpowiada bezpośredni system; w pozostałym czasie oraz gdy paczka ucichnie – co godzinę, a po siedmiu dniach bez nowości w stanie „Zarejestrowana” – co 6 godzin (przez same serwisy śledzenia: co godzinę, co 3 godziny po dobie bez nowego skanu, a w dniu wydania do doręczenia nawet co 15 minut, dopóki masz paczkę otwartą lub włączone powiadomienia). Możesz wybrać powiadomienia „Każdy skan”, „Ważne etapy” (obejmujące tutaj dwa etapy celne oraz `Delivered`, bez lotów i sortowni) albo „Tylko doręczenie”. Peek nie skontaktuje się w twoim imieniu z Xinghe Freight, GZYL ani ze sprzedawcą.

## Najczęstsze pytania o śledzenie Xinghe Freight

### Czym jest Xinghe Freight (星和货运) i jak wygląda numer GZXH?

To 广州星和货运代理有限公司 (Guangzhou Xinghe Freight Forwarding), spedytor z Kantonu (Guangzhou) działający według swojej strony od 2014 roku w spedycji morskiej, lotniczej, lądowej i obsłudze celnej. Numery rozpoznawane przez Peek dla Xinghe Freight mają 16 znaków: `GZXH`, dziesięć cyfr i `YQ`.

### Dlaczego moja paczka Xinghe Freight pokazuje śledzenie GZYL?

Wyszukiwarka na stronie xinghe-express.cn wysyła numer do systemu [GZYL](carrier:gzyl), dlatego statusy wracają w angielskim brzmieniu GZYL (włącznie z literówkami, np. `Internationaliy Package received at processing center`). Peek zachowuje przesyłkę jako Xinghe Freight i bezpośrednio odczytuje ten system.

### Dlaczego inne strony pokazują `Delivered`, mimo że paczka Xinghe nie dotarła?

Na platformie GZYL spedytorzy mogą zapisać z góry cały harmonogram aż po `Delivered`, bez podpisu i prawdziwego skanu doręczenia. Peek wstrzymuje prognozowane kroki pod przyciskiem „Pokaż” i wyświetla ostrzeżenie o stałym harmonogramie pod „Dostarczona”: zgłoś brak paczki sprzedawcy i poproś o lokalny numer śledzenia.

### Kto doręcza paczki Xinghe Freight w Polsce i jakie są opłaty celne UE?

Ani śledzenie, ani xinghe-express.cn nie podają polskiego doręczyciela (Peek przekazuje przesyłkę wyłącznie Poczcie Szwajcarskiej w Szwajcarii i Liechtensteinie, gdy rekord ją wskaże): zapytaj sprzedawcę. Dla przesyłek spoza UE obowiązują ryczałtowe cło 3 € za kategorię towaru w przesyłkach do 150 € (od 1 lipca 2026 r.) oraz unijna opłata manipulacyjna 2 € za kategorię (od 1 listopada 2026 r.).

### Dlaczego Peek nie pokazuje jeszcze zdarzeń dla numeru GZXH i z kim się kontaktować?

System może jeszcze nie mieć zlecenia („Oczekiwanie na przewoźnika Xinghe Freight”) albo zawierać tylko etapy wpisane z wyprzedzeniem, widoczne dopiero po kliknięciu „Pokaż”. W sprawach zamówienia kontaktuj się ze sprzedawcą lub platformą: xinghe-express.cn, dostępna tylko po chińsku, podaje całodobową infolinię (`19924483103`) i e-mail do zapytań biznesowych i wycen (`3975605292@qq.com`), ale żadnych informacji dla kupujących w sieci.

:::sources
- [Xinghe Freight: 广州星和货运代理有限公司 (strona główna, po chińsku)](http://xinghe-express.cn/) – nazwa firmy, usługi spedycyjne, wyszukiwarka korzystająca z systemu GZYL, infolinia i adres e-mail
- [Xinghe Freight: 关于我们 (o firmie, po chińsku)](http://xinghe-express.cn/about.html) – założenie w 2014 r., spedycja morska, lotnicza i lądowa, agencja morska oraz zgłoszenia celne
- [Xinghe Freight: 产品服务 (usługi, po chińsku)](http://xinghe-express.cn/services.html) – oferta spedycyjna bez wzmianek o paczkach e-commerce dla konsumentów
- [Xinghe Freight: 联系我们 (kontakt, po chińsku)](http://xinghe-express.cn/contact.html) – całodobowa infolinia, e-mail do zapytań handlowych i wycen, lokalizacja podana wyłącznie jako Guangzhou z prośbą o kontakt przed wizytą oraz formularz otwierający e-mail
- [Komisja Europejska: EU Customs Reform (po angielsku)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – cło 3 € za kategorię towaru w paczkach do 150 € od 1 lipca 2026 r. oraz unijna opłata manipulacyjna 2 € od 1 listopada 2026 r.
- [Komisja Europejska: Guidance on the 3 EUR customs duty and Union handling fee (PDF, po angielsku)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – naliczanie opłaty 2 € za pozycję towarową niezależnie od wartości przesyłki oraz definicja pozycji
- [Poczta Polska: Zmiany w opłatach dla przesyłek spoza UE od 1 lipca 2026 r.](https://www.poczta-polska.pl/news/zmiany-w-oplatach-dla-przesylek-spoza-unii-europejskiej-od-1-lipca-2026-r/) – pobór należności celno-podatkowych w Polsce przy doręczeniu przesyłki lub przed jej odbiorem
- [Poczta Polska: Nowe przepisy UE – opłata za przesyłki spoza UE](https://media.poczta-polska.pl/releases/nowe-przepisy-unii-europejskiej-tak-dziala-nowa-oplata-za-przesylki-spoza-ue) – unijna opłata manipulacyjna 2 € od 1 listopada 2026 r.
- [Poczta Polska: Uwaga na fałszywe wiadomości Pocztex](https://www.poczta-polska.pl/news/uwaga-na-falszywe-wiadomosci-pocztex-grozna-kampania-phishingowa/) – ostrzeżenie w Polsce przed fałszywymi SMS-ami z linkami do płatności podszywającymi się pod Pocztex
- [Komisja Europejska: Summertime (po angielsku)](https://transport.ec.europa.eu/transport-themes/summertime_en) – czas letni w UE od ostatniej niedzieli marca do ostatniej niedzieli października
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazwy, format GZXH…YQ, odczyt w systemie GZYL, treść i etapy zdarzeń, przyjęcie w Hongkongu, chiński wiersz platformy, zegar pekiński, osie czasu pisane z wyprzedzeniem, serwisy śledzenia jako zapas, odpowiedź dla nieznanego numeru, przekazanie Poczcie Szwajcarskiej oraz co Peek pokazuje, wstrzymuje i pomija
:::
