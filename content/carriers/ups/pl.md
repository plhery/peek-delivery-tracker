---
title: UPS tracking: śledzenie paczki w Polsce, statusy, reklamacje
description: UPS Polska tracking i śledzenie paczki (ups.com): numer 1Z (18 znaków), znaczenie statusów Exception, punkty Access Point, cło spoza UE i reklamacje w UPS.
slug: ups-tracking-sledzenie-paczki
published: 2026-10-13
updated: 2026-12-25
---

Do śledzenia paczki w UPS Polska (tracking UPS) potrzebujesz numeru przesyłki (zwykle 18 znaków od `1Z`), który sklep podaje w e-mailu o wysyłce lub na stronie zamówienia. Wklej numer albo link do śledzenia z ups.com w pole powyżej albo sprawdź go bezpośrednio na ups.com.

## UPS tracking number: gdzie jest numer przesyłki i jak wygląda

Numer dostajesz od sklepu, który wysyła paczkę, zwykle w e-mailu o wysyłce albo na stronie zamówienia. Link do śledzenia z ups.com też go zawiera, po `tracknum=`. Nadal nic? Zobacz, [gdzie jeszcze szukać numeru przesyłki](guide:find-tracking-number).

| Numer (wymyślony) | Co to jest |
| --- | --- |
| `1Z1234567812345674` | Numer paczki UPS: `1Z` i 16 liter i cyfr, razem 18 znaków. Ostatni znak to cyfra kontrolna wyliczana z 15 znaków przed nią. |

## Statusy UPS: co znaczy „Exception” i inne

Angielska strona śledzenia UPS ma pasek postępu (`Label Created`, `We Have Your Package`, `On the Way`, `Out for Delivery`, `Delivered`), a pod nim skany. Peek czyta te skany po angielsku i pokazuje nad nimi status po polsku. Oto najważniejsze, mniej więcej w kolejności, w jakiej spotyka je paczka:

| UPS pisze | Peek pokazuje | Co to znaczy dla ciebie |
| --- | --- | --- |
| `Shipper created a label, UPS has not received the package yet.` | Zarejestrowana | Nadawca utworzył etykietę. UPS nie ma jeszcze paczki. |
| `Drop-Off`, `Pickup Scan` | Przyjęta przez przewoźnika | UPS ma paczkę: nadawca nadał ją w punkcie Access Point albo UPS ją od niego odebrał. Tu liczy się też skan początkowy UPS, który również brzmi `Arrived at Facility`. |
| `Arrived at Facility`, `Departed from Facility`, `Processing at UPS Facility` | W transporcie | Paczka jedzie przez sieć UPS. `Export Scan` i `Import Scan` oznaczają przekroczenie granicy. |
| `Your package is prepared for clearance.` | W urzędzie celnym | Trwa odprawa celna. |
| `Your package is pending release from a Government Agency. We'll notify the receiver or sender if information is needed.` | W urzędzie celnym | Paczkę wstrzymał urząd państwowy, między skanem eksportowym a importowym. Jeśli potrzebne będą informacje, UPS powiadomi ciebie albo nadawcę. |
| `Your package has been released by a government agency.` | W transporcie | Urząd zwolnił paczkę. |
| `Duties or taxes are due on this package.` | W urzędzie celnym | Musisz zapłacić należności przywozowe, zanim UPS doręczy paczkę (więcej niżej). |
| `Loaded on Delivery Vehicle`, `Out For Delivery Today` | W doręczeniu | Paczkę wiezie kurier. |
| `Delivery instructions have been provided by the receiver.` | Bez zmian | Odbiorca przekazał UPS instrukcje doręczenia. To komunikat, nie skan: Peek zostawia poprzedni status, np. „W doręczeniu”. |
| `The receiver was not available at the time of the final delivery attempt.` | Próba doręczenia | Ostatnia próba doręczenia też się nie udała. |
| `Delivered to UPS Access Point™`, `UPS Access Point™ possession` | Do odbioru | Paczka czeka na ciebie w punkcie UPS Access Point. |
| `DELIVERED` | Dostarczona | Doręczona albo odebrana przez ciebie w punkcie Access Point. |
| `Return to Sender` | Zwrócona nadawcy | Paczka wraca do nadawcy. |

`Exception` to ogólny status UPS i może oznaczać zwykłe opóźnienie. Liczy się skan pod nim: `We're sorry this package may experience a temporary delay.` oznacza właśnie opóźnienie, a `The company or receiver name is incorrect. This will delay delivery.` – że doręczenie czeka na twoje dane (Peek pokazuje wtedy „Wymaga uwagi”). Peek kieruje się najnowszym skanem, nie ogólnym statusem.

## Kurier UPS cię nie zastał i punkty Access Point

Gdy kurier nie może doręczyć paczki, skan mówi, że odbiorcy nie było albo firma była zamknięta, a UPS próbuje ponownie. Po ostatniej próbie kolejny skan pokazuje, co dalej: UPS przechowuje paczkę, zawozi ją do punktu Access Point albo odsyła nadawcy. Więcej w poradniku [awizo i nieudana próba doręczenia](guide:missed-delivery).

UPS może też zawieźć paczkę do punktu UPS Access Point. Wtedy skany brzmią `Delivered to UPS Access Point™`, a potem `UPS Access Point™ possession`, a Peek pokazuje nazwę i adres punktu. Nie zwlekaj z odbiorem: gdy nieodebrana paczka wraca, skan brzmi `The UPS Access Point™ location has prepared the package for return to UPS or pickup by UPS.` Gdy punkt Access Point się zamyka, UPS zabiera z niego paczki, a skan informuje, że paczka czeka na doręczenie do innego punktu. Zobacz też [nieodebrana paczka](guide:uncollected-parcel).

## Cło za paczkę UPS spoza UE

Jeśli w śledzeniu pojawi się `Duties or taxes are due on this package.`, UPS doręczy paczkę dopiero, gdy zapłacisz należności przywozowe; zaraz potem zwykle widać `Your package is being held until duties and taxes are paid. Awaiting customer action.` Peek pokazuje wtedy „W urzędzie celnym” i komunikat „Cło lub podatki do zapłaty”.

Gdy urząd celny potrzebuje twojego numeru podatkowego, UPS pisze `Importer's consumer or business Identification number is required for clearance. Awaiting information from the customer.`: odprawa czeka na numer identyfikacyjny importera, osoby prywatnej lub firmy, a podać go musisz ty jako odbiorca. Peek pokazuje „W urzędzie celnym” i komunikat „Urząd celny potrzebuje twojego numeru podatkowego”.

Według Krajowej Administracji Skarbowej od 1 lipca 2026 r. zakupy internetowe spoza UE nie korzystają już ze zwolnienia z cła dla przesyłek do 150 EUR. Zamiast niego obowiązuje ryczałtowe cło 3 EUR za każdą pozycję towarową w zgłoszeniu celnym: dwie bawełniane koszulki to jedna pozycja, koszulka i etui na telefon – dwie. Tego cła nie płaci konsument, tylko sprzedawca, platforma internetowa lub ich przedstawiciel, ale sprzedawca może je doliczyć do ceny lub kosztów dostawy. Po zwrocie towaru cło i VAT nie są zwracane. Od 1 listopada 2026 r. przy zakupach na odległość spoza UE dochodzi też unijna opłata manipulacyjna (Union handling fee): 2 EUR za każdą pozycję towarową, bez względu na wartość. Więcej w poradniku [paczka zatrzymana przez urząd celny](guide:customs).

## Paczka UPS opóźniona, zaginiona lub uszkodzona

Jeśli status stoi w miejscu, zajrzyj do poradnika [status przesyłki się nie zmienia](guide:tracking-not-updating).

Przy zakupach w sklepie to sprzedawca odpowiada za to, żeby paczka do ciebie dotarła, nawet gdy wiezie ją UPS. Według unijnego portalu Your Europe sprzedawca odpowiada za uszkodzenia towaru od wysyłki aż do chwili, gdy go otrzymasz. Jeśli nie umówiliście się inaczej, musi dostarczyć towar w ciągu 30 dni; gdy go nie ma, przypomnij sprzedawcy o zamówieniu i wyznacz mu dodatkowy, rozsądny termin. Jeśli i tego nie dotrzyma, możesz rozwiązać umowę i odzyskać pieniądze.

UPS Polska Sp. z o.o. jest wpisana do rejestru operatorów pocztowych, który prowadzi Prezes UKE. O reklamacjach usług pocztowych UKE pisze tak: reklamację może złożyć nadawca albo adresat – gdy przesyłka zostanie mu doręczona albo gdy nadawca zrzeknie się na jego rzecz prawa dochodzenia roszczeń. Można to zrobić pisemnie, elektronicznie (np. przez formularz na stronie operatora) lub ustnie, w ciągu 12 miesięcy od dnia nadania. Operator ma 30 dni na odpowiedź; jeśli nie odpowie w terminie, reklamacja zostaje uznana. Od odmowy możesz się odwołać w ciągu 14 dni. Gdy odpowiedź cię nie zadowala, zostaje interwencja Prezesa UKE, bezpłatne pozasądowe rozwiązywanie sporów konsumenckich albo sąd.

**Paczka przyszła uszkodzona?** Według UKE podstawą reklamacji jest protokół spisany w obecności pracownika operatora, który ją doręczył. Uszkodzenia, których nie było widać z zewnątrz przy odbiorze, trzeba zgłosić operatorowi najpóźniej 7 dni po otrzymaniu przesyłki. Więcej w poradniku [uszkodzona paczka](guide:damaged-parcel).

**Status `DELIVERED`, a paczki nie ma?** Strona UPS może pokazać, gdzie zostawiono paczkę (np. `Left at: Front Door`), i potwierdzenie doręczenia; Peek tego nie zapisuje. Sprawdź to na ups.com, a potem skontaktuj się ze sprzedawcą. Więcej w poradnikach [paczka doręczona, a jej nie ma](guide:delivered-not-received) i [zaginiona paczka](guide:lost-parcel).

## Śledzenie paczki UPS w Peek

[Peek](/) od razu rozpoznaje UPS po numerze `1Z`, którego ostatnia cyfra przechodzi kontrolę UPS. Jeśli nie przechodzi, proponuje tylko UPS, a UPS odrzuca numer jako błędnie wpisany. W samym UPS sprawdza numery `1Z`, 18 cyfr zaczynających się od `80` i 26 cyfr zaczynających się od `9261`. Inne kształty dostają odpowiedź tylko od serwisów śledzenia przesyłek, także po „Zmień przewoźnika”. Możesz wkleić link z ups.com z numerem, a także każdy link, w którym jest numer `1Z`.

Serwer Peek otwiera stronę śledzenia ups.com w przeglądarce i odczytuje odpowiedź: przy otwartej paczce lub w dniu dostawy z włączonymi powiadomieniami nawet co 10 minut, a co 5 minut od 6:00 czasu lokalnego w dniu wydania do doręczenia, dopóki odpowiada własne śledzenie UPS (przez same serwisy śledzenia przesyłek co godzinę, co 3 godziny po dniu bez nowości i do co 15 minut tego dnia); w pozostałych przypadkach co godzinę. W dniu dostawy po kilku godzinach bez nowości Peek sprawdza rzadziej, chyba że podano okno czasowe. Jeśli przez dwa dni nie ma nowych informacji (albo przez 12 godzin, gdy paczka wciąż ma status „Zarejestrowana” lub „Przyjęta przez przewoźnika”), Peek sprawdza ją już tylko co godzinę, a po siedmiu dniach bez nowości na etapie „Zarejestrowana” — co 6 godzin. Gdy powiadomienia dla przesyłki są wyłączone i nikt od godziny nie otworzył Peek ani jej linku, Peek sprawdza ją co 6 godzin, nawet gdy jest w doręczeniu. Gdy UPS odmówi albo da się odczytać tylko status, historię uzupełniają serwisy śledzenia. Widzisz status, każdy skan z miejscem i dokładną godziną na mapie, planowany dzień doręczenia (nigdy przedział godzin), godzinę doręczenia, kraj docelowy i, dopóki paczka czeka, nazwę i adres punktu Access Point. Powiadomienia możesz dostawać o każdym skanie, tylko o ważnych etapach albo tylko w dniu dostawy. Nie zobaczysz tam potwierdzenia doręczenia, miejsca pozostawienia czy zdjęcia. Wagi ani nadawcy UPS nie przekazuje.

Większość skanów jest po angielsku, tak jak pisze je UPS, ale najczęstsze Peek pokazuje po polsku: `Shipper created a label, UPS has not received the package yet.` jako „Utworzono etykietę nadawczą”, `Arrived at Facility` jako „Dotarła do oddziału przewoźnika” (skan początkowy UPS o tym samym brzmieniu jako „Przyjęta przez przewoźnika”), `Processing at UPS Facility` jako „W trakcie obsługi w oddziale przewoźnika” i `DELIVERED` jako „Dostarczona”. Gdy w USA UPS przekaże paczkę Ground Saver poczcie amerykańskiej i poda jej numer, śledzenie przechodzi tam, gdy USPS pokaże postęp („Doręcza: USPS”).

## Pytania o UPS tracking

### Jak sprawdzić tracking paczki UPS Polska?

Wklej numer UPS, zwykle 18 znaków od `1Z` (lub link z `tracknum=` z ups.com) w pole powyżej albo na ups.com. Jeśli paczka ze sklepu zaginie lub przyjdzie uszkodzona, zgłoś to najpierw sprzedawcy; w UPS Polska reklamację pocztową możesz złożyć do 12 miesięcy od nadania (przy ukrytym uszkodzeniu najpóźniej 7 dni po odbiorze).

### Dlaczego UPS odrzuca mój numer przesyłki?

Najczęściej przez literówkę: jeden błędny znak w numerze `1Z` zwykle psuje cyfrę kontrolną i UPS odrzuca numer. Albo numer należy do innego przewoźnika: sprawdź, którego wymienia e-mail od sklepu.

### Kiedy pojawia się śledzenie paczki UPS?

Pierwszy skan, `Shipper created a label, UPS has not received the package yet.`, pojawia się, gdy nadawca utworzy etykietę. Dalej status ruszy dopiero, gdy nadawca nada paczkę albo UPS ją odbierze (`Drop-Off`, `Pickup Scan`).

### Czy mogę zmienić doręczenie UPS w Peek?

Nie: Peek tylko odczytuje śledzenie UPS. Zmiany, które zlecisz w UPS, pojawią się w skanach, np. `The package will be delivered to the UPS Access Point™ location requested by the receiver.`

### Czy SMS od UPS z prośbą o dopłatę jest prawdziwy?

Może to być oszustwo. CERT Polska (CSIRT NASK) ostrzegał przed SMS-ami, w których przestępcy podszywają się pod firmy kurierskie: piszą o problemie z doręczeniem, a link prowadzi do fałszywej strony, gdzie pod pretekstem dopłaty wyłudzają dane karty. Nie klikaj linku: numer przesyłki wpisz sam na ups.com albo w Peek, a w razie wątpliwości skontaktuj się z firmą przez numer lub adres z jej oficjalnej strony, nie z SMS-a. Podejrzany SMS przekaż w całości, bez wycinania linku, na bezpłatny numer 8080. Jeśli dane karty trafiły już na fałszywą stronę, od razu zadzwoń do banku. Pamiętaj też, że według KAS ryczałtowego cła 3 EUR nie płaci konsument. Więcej w poradniku [oszustwo na paczkę](guide:delivery-scam-texts).

:::sources
- [Krajowa Administracja Skarbowa: Zmiany w e-commerce od 1 lipca 2026 r.](https://www.gov.pl/web/kas/zmiany-w-e-commerce-od-1-lipca-2026-r) – koniec zwolnienia do 150 EUR, 3 EUR za pozycję towarową, cła nie płaci konsument, brak zwrotu cła i VAT
- [Your Europe: Wysyłka i dostawa](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pl.htm) – 30 dni, dodatkowy termin, rozwiązanie umowy, odpowiedzialność sprzedawcy za uszkodzenia
- [UKE: Rejestr operatorów pocztowych, UPS Polska Sp. z o.o.](https://bip.uke.gov.pl/rop/rejestr-operatorow-pocztowych/?p=2&page=1&rejestr=B-00044) – wpis B-00044 od 17.12.2004
- [UKE, Centrum Informacji Konsumenckiej: Reklamacje](https://cik.uke.gov.pl/uslugi-pocztowe/dochodzenie-roszczen/reklamacje/) – kto składa reklamację, 12 miesięcy, 30 dni, odwołanie, interwencja Prezesa UKE, ADR
- [UKE, Centrum Informacji Konsumenckiej: Reklamacje i odszkodowania](https://cik.uke.gov.pl/uslugi-pocztowe/pytania-i-odpowiedzi/reklamacje-i-odszkodowania-faq/2.html) – protokół szkody, 7 dni na ukryte uszkodzenia
- [Komisja Europejska: EU Customs Reform (po angielsku)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – unijna opłata manipulacyjna 2 EUR od 1 listopada 2026 r.
- [Komisja Europejska: The temporary EUR 3 customs duty and the Union handling fee (po angielsku)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 EUR za pozycję przy sprzedaży na odległość, bez względu na wartość
- [CSIRT NASK: oszustwo na „przesyłkę”](https://www.gov.pl/web/baza-wiedzy/uwaga-csirt-nask-ostrzega-w-okresie-przedswiatecznej-goraczki-zakupowej-wraca-popularne-oszustwo-na-przesylke) – fałszywe SMS-y o przesyłce, dopłata, numer 8080, bank
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – kształty numerów, cyfra kontrolna, skany UPS (wstrzymanie i zwolnienie przez urząd państwowy, instrukcje doręczenia od odbiorcy, prośba o numer identyfikacyjny importera), co Peek odczytuje z UPS
:::
