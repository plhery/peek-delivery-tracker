---
title: Śledzenie M-ONE (Milšped ONE): statusy, dostawa i pomoc
description: Śledź przesyłkę M-ONE (Milšped ONE) w Serbii: numer śledzenia, znaczenie serbskich statusów, nieudane doręczenia, automaty paczkowe i kontakt.
slug: sledzenie-m-one
published: 2026-11-23
updated: 2026-12-25
---

M-ONE, zapisywana również jako Milšped ONE, to serbska firma kurierska założona w 2020 roku i należąca do Milšped Group. Doręcza paczki firm i sklepów internetowych pod każdy adres w Serbii poprzez własną ogólnokrajową sieć dystrybucji, automaty paczkowe i punkty odbioru. Przesyłkę sprawdzisz w sekcji „TRACK” na [m-one.rs](https://m-one.rs/en) albo po wklejeniu numeru w pole powyżej. Numer przekazuje sklep lub nadawca.

## Numer śledzenia M-ONE

M-ONE nazywa go numerem kodu kreskowego („barcode number”). Pole wyszukiwania ma etykietę „Order number” — wpisz tam numer kodu kreskowego paczki. Wyszukiwanie M-ONE w Peek obsługuje te formaty (numery wymyślone):

| Numer | Co to jest |
| --- | --- |
| `AA482917367RS` | Dwie litery, dziewięć cyfr i `RS`: [międzynarodowy format pocztowy](guide:tracking-number-formats) z kodem Serbii. Dziewiąta cyfra to cyfra kontrolna. |
| `RS4829173640581` | `RS` i 13 cyfr — własny format numerów M-ONE. |
| `RS482917364058` | `RS` i 12 cyfr — drugi format wyświetlany we własnym systemie M-ONE. |

Pošta Srbije używa tego samego formatu pocztowego, więc numer zakończony na `RS` nie zawsze należy do M-ONE: sprawdź nazwę przewoźnika w wiadomości o wysyłce. Brak numeru? Zobacz [jak znaleźć numer śledzenia](guide:find-tracking-number).

Jeśli system M-ONE odpowiada „No order with this number”, porównaj numer z wiadomością o wysyłce albo zapytaj sklep, czy już zamówił kuriera M-ONE.

## Co oznaczają statusy śledzenia M-ONE

System śledzenia M-ONE odpowiada po serbsku nawet na angielskiej wersji strony. Peek zachowuje słowa M-ONE i dodaje własny status. W kolejności drogi paczki:

| M-ONE podaje | Peek pokazuje | Co to oznacza dla ciebie |
| --- | --- | --- |
| `Kreiran nalog za preuzimanje` | Zarejestrowana | Utworzono zlecenie odbioru. Nadawca zamówił M-ONE, ale M-ONE jeszcze nie ma paczki. |
| `Preuzeta od pošiljaoca` | Przyjęta przez przewoźnika | Kurier M-ONE odebrał paczkę od nadawcy. |
| `U lokalnom tranzitu` | W transporcie | Jedzie między oddziałami M-ONE. |
| `U distributivnom centru dostave` | W transporcie | W oddziale doręczającym w twoim rejonie. Wraca tam po każdej nieudanej trasie. |
| `Preusmerena` | W transporcie | Przekierowana w oddziale doręczeń. |
| `Preusmerena na zahtev primaoca` | W transporcie | Przekierowana na twoją prośbę jako odbiorcy. |
| `Na dostavnom vozilu` | W doręczeniu | W samochodzie kuriera — powinna dotrzeć dzisiaj. |
| `Zaduzena za paketomat` | W doręczeniu | Kurier zabrał ją do umieszczenia w automacie paczkowym. |
| `Čeka u paketomatu` | Do odbioru | Czeka w automacie paczkowym. Użyj kodu z wiadomości Viber lub SMS. |
| `Pokušaj uručenja (primaocu ostavljeno obaveštenje)` | Próba doręczenia | Nieudana próba doręczenia, pozostawiono powiadomienie. |
| `Primalac ce doci po paket` | Do odbioru | Odbierzesz paczkę osobiście, więc czeka w oddziale. Wpis powtarza się przy każdej turze aż do odbioru. |
| `Uručena pošiljka` | Dostarczona | Wręczona albo odebrana z automatu paczkowego. |

Słowa `Zaduzena` i `ce` są zapisane bez liter ž i ć — dokładnie tak, jak wysyła je M-ONE.

## Doręczenie M-ONE w Serbii

Podstawowa usługa ekspresowa M-ONE to „Today for Tomorrow”: doręczenie do 19:00 (czasu serbskiego) następnego dnia roboczego pod każdy adres w Serbii. Umowa nadawcy może przewidywać inny termin, do 3 dni roboczych. W Belgradzie dostępna jest też dostawa tego samego dnia dla paczek do 30 kg. M-ONE pracuje od poniedziałku do piątku; soboty, niedziele i święta są wolne i nie wliczają się do czasu dostawy.

**Kto może odebrać paczkę.** Ty, osoba przez ciebie upoważniona, dorosły domownik, osoba zatrudniona w gospodarstwie domowym lub współpracownik w miejscu pracy. Możesz też wskazać bezpieczne miejsce na piśmie przez e-mail, SMS lub Viber — paczka zostaje tam na twoje ryzyko.

**Bez otwierania przy odbiorze.** M-ONE doręcza wyłącznie zamknięte paczki. Nie wolno otworzyć przesyłki przed jej przyjęciem, by sprawdzić zawartość.

**Za pobraniem.** Jeśli sklep wysłał paczkę za pobraniem, płacisz kwotę określoną przez sklep przy odbiorze. Koszt przesyłki opłaca nadawca albo ty, zależnie od ustaleń ze sklepem.

**Nieudane doręczenie.** Jeśli nikogo nie ma, M-ONE wysyła powiadomienie e-mailem, SMS-em lub przez Viber z datą i godziną próby oraz informacją, kiedy i gdzie odebrać paczkę. M-ONE przechowuje ją jeszcze przez 5 dni roboczych, licząc od kolejnego dnia roboczego po wiadomości. Przegapiona dostawa? Zobacz [nieudane doręczenia](guide:missed-delivery).

**Automaty paczkowe.** Dostawa do automatu jest dostępna wyłącznie dla sklepów współpracujących z M-ONE i wybiera się ją przy zamówieniu. Po włożeniu paczki M-ONE wysyła wiadomość Viber (albo SMS, jeśli nie masz Vibera lub jesteś offline) z adresem automatu, jednorazowym kodem otwierającym skrytkę i terminem odbioru. Nieodebrana w terminie paczka wraca do nadawcy, o czym M-ONE informuje pisemnie. M-ONE ma też punkty paczkowe. Więcej w artykule [automaty paczkowe](guide:parcel-lockers).

## Paczka M-ONE stoi, wróciła, uszkodzona lub zaginiona

**Brak aktualizacji.** Track&Trace M-ONE śledzi paczkę od odbioru — lub od przejęcia przez M-ONE w Serbii dla przesyłek z zagranicy — aż do doręczenia. Jeśli przez kilka dni roboczych nic się nie zmienia, zapytaj najpierw sklep, a potem M-ONE. Zobacz też [śledzenie, które się nie aktualizuje](guide:tracking-not-updating).

**Zwrócona.** O ile nadawca nie polecił inaczej, M-ONE od razu odsyła paczkę w razie odmowy przyjęcia, nieodebrania w terminie, nieznanego odbiorcy pod adresem, przeprowadzki lub niepełnego bądź błędnego adresu. Przy zakupie online poproś sklep o zwrot pieniędzy lub ponowne doręczenie. Zobacz [zwrócona do nadawcy](guide:returned-to-sender).

**Uszkodzona lub niekompletna zawartość.** Złóż reklamację do końca następnego dnia roboczego po doręczeniu: zadzwoń pod 011 222 8 222 lub napisz na reklamacije@m-one.rs. M-ONE sporządza protokół i wymaga zdjęć opakowania wewnętrznego, zewnętrznego oraz szkody — zachowaj wszystko bez zmian. Późniejsza reklamacja nie daje prawa do odszkodowania. Zobacz [uszkodzone paczki](guide:damaged-parcel).

**Zaginiona, opóźniona lub doręczona, ale nieotrzymana.** Pozostałe reklamacje mają termin 60 dni w Serbii i 6 miesięcy dla przesyłek zagranicznych, licząc od dnia po nadaniu. Złóż je pisemnie w biurze M-ONE, e-mailem lub telefonicznie, podając numer paczki, dane i adresy nadawcy oraz odbiorcy, potwierdzenie nadania i fakturę lub dowód wydania, jeśli je masz. W Serbii M-ONE odpowiada w 8 dni i rozstrzyga w 15 dni. Po odrzuceniu możesz odwołać się do regulatora pocztowego w ciągu 15 dni od decyzji albo w ciągu 90 dni od złożenia reklamacji przy braku decyzji.

**Komu przysługuje odszkodowanie.** Odszkodowanie trafia do osoby, która opłaciła przesyłkę: sklepu albo ciebie, jeśli zapłaciłeś za nią sam. Nadawca może przelać to prawo na ciebie. Przy zamówieniu online zazwyczaj szybciej sprawę załatwi sklep. Zobacz [doręczona, ale nieotrzymana](guide:delivered-not-received) i [zagubione paczki](guide:lost-parcel).

## Kontakt i obsługa klienta M-ONE

Dane podane na m-one.rs:

- **Telefon:** 011 222 8 222 (+381 11 222 8 222 z zagranicy). Infolinia działa w dni robocze od 08:00 do 16:00 (czasu serbskiego). Przygotuj numer paczki.
- **Reklamacje:** reklamacije@m-one.rs. Przy uszkodzeniach FAQ M-ONE zaleca dzwonić na 011 222 8 222; pozostałe warunki korzystania (lipiec 2024) podają 011/2203547 dla działu reklamacji.
- **Obsługa klienta:** podrskaMone@milsped.com.
- **Ogólne:** office@m-one.rs i info@m-one.rs.
- **Biuro:** M-One, Arsenija Čarnojevića 59 V, 11070 Novi Beograd.

Dokumenty w stopce m-one.rs obejmują ogólne warunki M-ONE oraz formularz wniosku o odszkodowanie (*Zahtev za nadoknadu štete*).

## Śledzenie paczki M-ONE w Peek

[Peek](/) rozpoznaje format pocztowy — dwie litery, dziewięć cyfr i `RS` z poprawną cyfrą kontrolną — ale sam kształt nie wskazuje jeszcze M-ONE. Peek pyta Pošta Srbije, M-ONE i [Chronopost](carrier:chronopost): pojawia się „Sprawdzanie usług śledzenia…”, a potem „M-ONE ma tę przesyłkę.”, gdy M-ONE zna numer. Jeśli jeszcze go nie ma, widać „Jeszcze nie znaleziono u: …. Peek będzie sprawdzać dalej po dodaniu.” Przy błędnej cyfrze kontrolnej żaden przewoźnik nie jest odpytywany — porównaj numer z wiadomością o wysyłce.

Numer zaczynający się od `C`, `E`, `L` lub `R`, zakończony na `RS` z poprawną cyfrą kontrolną jest przypisywany po kształcie do [Pošta Srbije](carrier:posta-srbije). Jeśli twoja paczka jedzie z M-ONE, wybierz „M-ONE” przyciskiem „Zmień”. Dla `RS` i 13 cyfr Peek od razu rozpoznaje M-ONE jako „Wykryty przewoźnik”. Dla `RS` i 12 cyfr Peek nie przypisuje żadnego przewoźnika, więc tam wybierz „M-ONE” przez „Zmień”. Można też wkleić link do systemu M-ONE z numerem dowolnego z tych formatów po `?` (`m-one.rs/en?…`), który od razu wskazuje M-ONE.

Peek odczytuje własny system M-ONE. Dostajesz status i historię w serbskim brzmieniu M-ONE, oddział, jeśli skan go podaje, oraz wagę paczki. Ponieważ M-ONE podaje godziny bez strefy czasowej, Peek odczytuje je w czasie serbskim i wyświetla w strefie twojego urządzenia. System M-ONE nie podaje przewidywanej daty dostawy, punktu odbioru, kodu do automatu z Vibera/SMS-a ani podpisu odbiorcy, więc Peek nie pokazuje żadnej z tych informacji i pomija imię i nazwisko nadawcy. Imię i nazwisko odbiorcy, gdy M-ONE je podaje, widzisz tylko ty, pod „Odbiorca”, nigdy w udostępnionym linku. Paczka przypisana do M-ONE pokazuje „Oczekiwanie na przewoźnika M-ONE”, dopóki M-ONE nie zna numeru, a Peek sprawdza dalej.

Dopóki masz paczkę otwartą w Peek albo w dniu doręczenia przy włączonych powiadomieniach, Peek sprawdza ją nawet co 10 minut, a od 6:00 czasu serbskiego w dniu wyjścia paczki do doręczenia nawet co 2 minuty, dopóki własny system M-ONE odpowiada (przez same usługi śledzenia co godzinę, co 3 godziny po dniu bez nowości i do co 15 minut tego dnia). Poza tym oraz po dwóch dniach bez wieści (po 12 godzinach, gdy przesyłka nadal ma status „Zarejestrowana” lub „Przyjęta przez przewoźnika”) Peek sprawdza co godzinę, a jeśli przez siedem dni pozostaje na etapie „Zarejestrowana” — co 6 godzin. W dniu doręczenia po kilku godzinach bez nowości Peek sprawdza rzadziej. Gdy powiadomienia dla przesyłki są wyłączone i nikt od godziny nie otworzył Peek ani jej linku, Peek sprawdza ją co 6 godzin, nawet gdy jest w doręczeniu.

Gdy przesyłka nadal na etapie „Zarejestrowana”, „Przyjęta przez przewoźnika” lub „W transporcie” nie ma nowego skanu od czterech dni, Peek oznacza ją komunikatem „Brak aktualizacji od czterech dni” (lub „Brak aktualizacji od …”), a po etapie „Zarejestrowana” wyświetla także „Przesyłki często milkną podczas długich lotów, w urzędzie celnym albo w weekend.” i wyświetla „Poproś przewoźnika M-ONE o pomoc”. Możesz ustawić powiadomienia „Każdy skan”, „Ważne etapy” lub „Tylko doręczenie”. Peek nie przekieruje paczki, nie złoży reklamacji ani nie skontaktuje się za ciebie z M-ONE czy sklepem.

## Pytania o śledzenie M-ONE

### Czy M-ONE to to samo co Milšped?

Nie do końca: M-ONE, założona w 2020 roku, jest spółką zależną Milšped Group. Jej warunki korzystania podają nazwę MILŠPED ONE doo, a ogólne warunki usług pocztowych M-ONE e-comm doo — obie z siedzibą w Belgradzie.

### Ile trwa dostawa M-ONE?

W usłudze „Today for Tomorrow” M-ONE doręcza do 19:00 (czasu serbskiego) następnego dnia roboczego na terenie całej Serbii. Umowa nadawcy może przewidywać do 3 dni roboczych. Weekendy i święta się nie liczą.

### Jak długo M-ONE przechowuje paczkę po nieudanym doręczeniu?

5 dni roboczych, licząc od następnego dnia roboczego po powiadomieniu M-ONE e-mailem, SMS-em lub przez Viber. Potem wraca do nadawcy, chyba że nadawca zarządził inaczej.

### Co oznacza Primalac ce doci po paket?

Po serbsku znaczy to, że odbiorca zgłosi się po paczkę. Przesyłka czeka na odbiór w oddziale M-ONE, a Peek pokazuje „Do odbioru”.

### Jaki jest numer telefonu do M-ONE?

011 222 8 222 lub +381 11 222 8 222 z zagranicy, w dni robocze od 08:00 do 16:00 (czasu serbskiego). W sprawie uszkodzeń dzwoń do końca następnego dnia roboczego po doręczeniu.

:::sources
- [M-ONE: Home](https://m-one.rs/en) – założona 2020, Milšped Group, sieć w całej Serbii, sekcja TRACK i komunikaty, numer kodu kreskowego, „Today for Tomorrow”, usługa tego samego dnia w Belgradzie, zwroty, automaty paczkowe i punkty odbioru, godziny pracy, adresy e-mail info@ i obsługi klienta, dokumenty
- [M-ONE: Frequently asked questions](https://m-one.rs/en/cesta-pitanja) – kto może odebrać, powiadomienie po nieudanej próbie, opłata po stronie nadawcy lub odbiorcy, reklamacje szkód do następnego dnia roboczego, 011 222 8 222
- [M-ONE: Contact](https://m-one.rs/en/kontakt) – adres, telefon, office@, reklamacije@, info@ i e-mail obsługi klienta
- [M-ONE: Opšti uslovi obavljanja poštanskih usluga](https://m-one.rs/pdf/Op%C5%A1ti%20uslovi.docx) – M-ONE e-comm doo, dni robocze i godziny infolinii, czasy dostaw, Track&Trace, wydanie zamknięte, pobranie, kto może odebrać, bezpieczne miejsce, powiadomienie i 5 dni roboczych, zwroty, automaty paczkowe, terminy i treść reklamacji, czasy odpowiedzi, odwołanie do regulatora, komu przysługuje odszkodowanie
- [M-ONE: Ostali uslovi korišćenja](https://m-one.rs/pdf/OSTALI%20USLOVI%20KORI%C5%A0%C4%86ENJA%2029072024.pdf) – MILŠPED ONE doo, dział reklamacji 011/2203547 i reklamacije@m-one.rs
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formaty numerów, treść i znaczenie statusów, co podaje system M-ONE i co odczytuje Peek
:::
