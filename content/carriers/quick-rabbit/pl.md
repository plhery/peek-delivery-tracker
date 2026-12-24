---
title: Śledzenie Quick Rabbit: kody PKG, statusy i Citibox
description: Śledź paczkę Quick Rabbit w Hiszpanii: format kodu PKG, znaczenie hiszpańskich statusów, skrytki Citibox, zmiana doręczenia, reklamacje i kontakt.
slug: sledzenie-quick-rabbit
published: 2026-11-23
updated: 2026-12-25
---

Quick Rabbit to hiszpańska firma kurierska obsługująca sklepy internetowe i sprzedawców detalicznych, z siedzibą w Madrycie. Dostarcza przesyłki w całej Hiszpanii pod drzwi, do punktów odbioru i do skrytek Citibox. Paczkę sprawdzisz za pomocą kodu `PKG` na [stronie śledzenia Quick Rabbit](https://web.quickrabbit.es/es/tracking) albo wklejając go w pole powyżej. Quick Rabbit podaje, że kod znajdziesz w mailu potwierdzającym lub na potwierdzeniu nadania.

## Numer śledzenia Quick Rabbit: kod PKG

Quick Rabbit nazywa go kodem śledzenia (`código de seguimiento`). Występuje w dwóch układach, a wyszukiwarka przyjmuje także numer referencyjny nadawcy (cyfry przykładowe):

| Numer | Co oznacza |
| --- | --- |
| `PKG48220260715482917365` | `PKG`, trzy cyfry, ośmiocyfrowa data (rok, miesiąc, dzień) i dziewięć kolejnych cyfr: standardowy kod Quick Rabbit. |
| `PKG482260715ES4829173640582K` | `PKG`, dziewięć cyfr, `ES`, 13 cyfr i litera: dłuższy układ. |
| `WT4829173640582917` | `WT` i 16 cyfr: numer referencyjny nadawcy, widoczny jako `Referencia` na stronie Quick Rabbit. |

Kod nieznany systemowi zwraca komunikat `Paquete no encontrado` („Nie znaleziono paczki”): porównaj go z mailem ze sklepu. Nie masz żadnego kodu? Zapytaj sklep albo sprawdź [jak znaleźć numer śledzenia](guide:find-tracking-number).

## Co oznaczają statusy śledzenia Quick Rabbit

Strona śledzenia Quick Rabbit otwiera się po hiszpańsku (dostępny jest też język angielski i chiński). Poniżej znajdują się komunikaty hiszpańskie wraz z wierszem angielskim i statusem w Peek, mniej więcej w kolejności pojawiania się:

| Komunikat Quick Rabbit | W Peek: wiersz, status | Co oznacza dla Ciebie |
| --- | --- | --- |
| `Documentado`, `Creado` | `Documented`, `Created`: Zarejestrowana | Sklep zarejestrował przesyłkę. Quick Rabbit jeszcze jej nie ma. |
| `Ingresó a Centro de Clasificación`, `Salió de Centro de Clasificación` | `Entered Sorting Center`, `Left Sorting Center`: W transporcie | Paczka trafiła do sortowni Quick Rabbit i ją opuściła. |
| `Tránsito a almacén local`, `Recibido en Almacén`, `En Almacén Local` | `Transit to local warehouse`, `Received at Warehouse`, `Local Warehouse`: W transporcie | W drodze do lokalnego magazynu obsługującego Twój rejon, a potem już w nim. |
| `Listo para Asignación de Ruta` | `Ready for Route Assignment`: W transporcie | W pojemniku wysyłkowym, czeka na przydzielenie do trasy kuriera. |
| `Repartidor Tiene el Paquete`, `En Reparto` | `Driver Has Package`, `In Delivery`: W doręczeniu | Kurier ma paczkę i jest na trasie. |
| `Entregado al Destinatario`, `Entregado a Vecino`, `Entregado al Portero`, `Entregado en Buzón`, `Entregado en Recepción`, `Entregado a Compañero de Piso` | `Delivered to Recipient`, `Delivered to Neighbor` itd.: Dostarczona | Doręczona Tobie, sąsiadowi, portierowi, do skrzynki na listy, na recepcję albo współlokatorowi. |
| `Entrega Citibox Iniciada` | `Citibox Delivery Initiated`: W doręczeniu | Kurier wiezie paczkę do skrytki Citibox. |
| `Depositado en Citibox` | `Deposited in Citibox`: Do odbioru | Paczka leży w skrytce i czeka na Ciebie. |
| `Retirado de Citibox` | `Retrieved from Citibox`: Dostarczona | Wyjęta ze skrytki. |
| `Almacenamiento Citibox Expirado` | `Citibox Storage Expired`: Wymaga uwagi | Upłynął czas przechowywania w skrytce. |
| `En Camino a Punto de Recogida`, potem `En Punto de Recogida` lub `Listo para Recoger` | `En Route to Pickup Store` (W transporcie), potem `At Pickup Store` lub `Ready for Pickup`: Do odbioru | W drodze do punktu odbioru, a następnie gotowa do odebrania na miejscu. |
| `Destinatario Ausente`, `Primera Ausencia`, `Segunda Ausencia`, `Tiempo Insuficiente`, `Fuera de Horario` | `Recipient Absent`, `First Absence`, `Second Absence`, `Insufficient Time`, `Outside Delivery Hours`: Próba doręczenia | Nikogo nie było, zabrakło czasu albo kurier przyjechał poza godzinami doręczeń. |
| `Dirección Incorrecta`, `Dirección Incompleta`, `Destinatario Desconocido` | `Incorrect Address`, `Incomplete Address`, `Unknown Recipient`: Próba doręczenia | Kurier nie mógł doręczyć pod podany adres: popraw go (patrz niżej). |
| `Entrega Rechazada` | `Delivery Rejected`: Próba doręczenia | Odmówiono przyjęcia paczki przy drzwiach. |
| `Potencialmente perdido` | `Under investigation`: Wymaga uwagi | Quick Rabbit sprawdza, gdzie jest paczka. Nadal może być w drodze. |
| `Paquete perdido`, `No localizado` | `Lost Package`, `Not located`: Wymaga uwagi | Zaginiona lub nieznaleziona tam, gdzie powinna być. |
| `Incidencia logística` | `Logistics incident`: Wymaga uwagi | Problem z dostawą. Notatka Quick Rabbit mówi „Puede solicitar el reembolso” (możesz poprosić o zwrot pieniędzy), podczas gdy zespół sprawdza sprawę. |
| `Preparado para Devolución`, `Devolución tras intentos estándar`, `Devuelto al Remitente` | `Prepared for Return`, `Return after standard attempts`: W drodze powrotnej do nadawcy; `Returned to Sender`: Zwrócona nadawcy | Wraca do sklepu, np. po standardowych próbach doręczenia, a potem dotarła z powrotem do nadawcy. |

Część wpisów ma charakter wyłącznie informacyjny: `Cliente Solicitó Cambio de Dirección` (poprosiłeś o zmianę adresu), `No Se Pudo Contactar al Cliente` (Quick Rabbit nie mógł się z Tobą skontaktować), `Almacén - Esperando Gestión de Cliente` (zatrzymana w magazynie do czasu wyjaśnienia zdarzenia przez obsługę klienta). `Primer Intento de Entrega desde Almacén` mówi tylko o zaplanowaniu próby, nie o jej wyniku. Peek wyświetla te wpisy bez zmiany etapu przesyłki.

## Dostawa Quick Rabbit: kurierzy, Citibox i punkty odbioru

Quick Rabbit deklaruje obsługę wszystkich 50 prowincji Hiszpanii, a strona usług oferuje sklepom powiadomienia SMS i e-mail oraz ponowną próbę po nieudanym doręczeniu. Przegapione doręczenie? Zobacz [nieudane doręczenia](guide:missed-delivery).

**Skrytki Citibox i punkty odbioru.** Zamiast pod drzwi, kurier może włożyć paczkę do skrytki Citibox albo dostarczyć ją do punktu odbioru. Strony Quick Rabbit nie podają kodu otwarcia skrytki, wykazu punktów odbioru ani czasu przechowywania w żadnym z nich. `Retirado de Citibox por Repartidor` („Wyjęta z Citibox przez kuriera”) oznacza, że kurier zabrał paczkę z powrotem ze skrytki. Więcej w poradnikach [automaty paczkowe](guide:parcel-lockers) i [nieodebrane paczki](guide:uncollected-parcel).

## Zmiana doręczenia Quick Rabbit: adres, telefon lub termin

Gdy przesyłka jest w drodze, strona śledzenia Quick Rabbit pokazuje sekcję `Actualizar datos de entrega` („Zaktualizuj dane dostawy”). Wpisz swój adres e-mail, a Quick Rabbit wyśle bezpieczny link. Pozwala on zmienić numer telefonu lub adres (wyłącznie w tym samym mieście) albo wskazać preferowany dzień dostawy. Zmiany wchodzą w życie „w ciągu kilku najbliższych godzin”. Każdy link ma ograniczoną liczbę zmian i wygasa.

Nie zwlekaj zbyt długo. Gdy „minęło więcej niż 5 dni od jej przyjęcia”, jak ujmuje to Quick Rabbit, link odpowiada „Ya no es posible realizar cambios en este paquete” (nie można już wprowadzać zmian w tej paczce), a przesyłka „comenzará el proceso de devolución a origen” — rozpoczyna zwrot do nadawcy. Więcej w [zmiana adresu doręczenia](guide:change-delivery-address).

## Paczka Quick Rabbit opóźniona, zaginiona lub doręczona, ale nieotrzymana

W przypadku dowolnego problemu z przesyłką strona kontaktowa Quick Rabbit kieruje do formularza reklamacji na stronie śledzenia.

**Doręczona, ale jej nie ma.** Najpierw przeczytaj wpis o doręczeniu: paczkę mógł odebrać sąsiad lub portier. Nadal nic? Na stronie śledzenia doręczonej przesyłki kliknij `Click aquí` pod „¿Quieres informar sobre un problema?” („Chcesz zgłosić problem?”). Potwierdź adres e-mail użyty przy zamówieniu, a Quick Rabbit wyśle instrukcje mailem. Formularz pyta, co się stało, może poprosić o zdjęcia i pozwala wybrać odpowiedź e-mailem, telefonicznie lub SMS-em. Zobacz [doręczona, ale nieotrzymana](guide:delivered-not-received).

**Utknęła, zaginęła lub jest uszkodzona.** Jeśli od dni nic się nie zmienia, zajrzyj do [śledzenie się nie aktualizuje](guide:tracking-not-updating). Przy paczce oznaczonej jako zaginiona, uszkodzona lub skradziona sekcja pomocy na stronie śledzenia zmienia się w `Soporte Urgente` (pilne wsparcie) z linkiem do kontaktu z Quick Rabbit. Zgodnie z przepisami UE sklep odpowiada za zamówienie do momentu jego otrzymania, więc poproś go również o zwrot pieniędzy lub ponowną wysyłkę: zobacz [zaginione paczki](guide:lost-parcel), [uszkodzone paczki](guide:damaged-parcel) i [zwrócona nadawcy](guide:returned-to-sender).

## Kontakt z Quick Rabbit

- **E-mail:** info@quickrabbit.es, główny kanał kontaktu. W pilnej sprawie wpisz „URGENT” w temacie.
- **Telefon:** +34 686 343 261.
- **Godziny:** poniedziałek–piątek 9:00–18:00, sobota i niedziela nieczynne (czasu madryckiego; w FAQ wskazano te godziny jako godziny zespołu sprzedaży).
- **Adres:** Avenida de Aragón, 404, acceso 19, módulo 1-2, nave 1, 28022 Madryt.

Formularz na stronie kontaktowej służy firmom pytającym o wycenę.

## Śledzenie paczki Quick Rabbit w Peek

[Peek](/) rozpoznaje numer Quick Rabbit po formacie: `PKG`, trzy cyfry, ośmiocyfrowa data i dziewięć cyfr albo dłuższy kod `PKG…ES…`, bez względu na wielkość liter czy spacje. Szesnastocyfrowy numer referencyjny `WT` sam w sobie nie wystarcza: Peek pyta Quick Rabbit i wyświetla „Quick Rabbit ma tę przesyłkę.”, gdy przewoźnik zna ten numer; jeśli nie, Peek pyta także usługi śledzenia i sprawdza dalej po dodaniu przesyłki. Numer referencyjny w innym formacie również możesz wkleić (Peek obsługuje ponad 5 500 przewoźników), nacisnąć „Zmień” i wybrać Quick Rabbit. Przy numerze referencyjnym Peek pokaże potem właściwy kod `PKG` pod opisem „Quick Rabbit śledzi przesyłkę pod numerem”. Działa także link śledzenia Quick Rabbit z parametrem `ref=`.

Peek odczytuje bezpośrednio system śledzenia Quick Rabbit: status, historię w powyższych angielskich wpisach i godzinę doręczenia, liczone według czasu madryckiego i wyświetlane w strefie czasowej Twojego urządzenia. Quick Rabbit nie podaje nazw miejscowości, więc nie ma mapy. Peek pomija szacowaną datę dostawy, miasto docelowe, numer referencyjny nadawcy i współrzędne kuriera, które mogą wskazywać Twój adres. Nie ma dowodu doręczenia, danych osoby podpisującej ani kodu skrytki, a Peek nie przekazuje przesyłki do Citibox: etapy skrytkowe pochodzą z własnych wpisów Quick Rabbit.

Gdy masz przesyłkę otwartą w Peek albo w dniu doręczenia przy włączonych powiadomieniach, Peek sprawdza status do co 10 minut, a od 6:00 czasu madryckiego nawet co 2 minuty w dniu, w którym Quick Rabbit zeskanuje paczkę jako w doręczeniu, dopóki działa śledzenie Quick Rabbit (przez same usługi śledzenia co godzinę, co 3 godziny po dniu bez nowości i do co 15 minut tego dnia), a poza tym co godzinę. W dniu doręczenia po kilku godzinach bez nowości Peek sprawdza rzadziej. Po dwóch dniach bez nowych danych (po 12 godzinach, gdy przesyłka wciąż ma status „Zarejestrowana” lub „Przyjęta przez przewoźnika”) Peek sprawdza co godzinę, a po siedmiu dniach bez nowości przy statusie „Zarejestrowana” — co 6 godzin. Gdy powiadomienia dla przesyłki są wyłączone i nikt od godziny nie otworzył Peek ani jej linku, Peek sprawdza ją co 6 godzin, nawet gdy jest w doręczeniu.

Gdy przez cztery dni nie pojawi się żaden nowy skan, a przesyłka pozostaje na etapie „Zarejestrowana”, „Przyjęta przez przewoźnika” lub „W transporcie”, Peek wyświetla komunikat „Brak aktualizacji od czterech dni” (lub „Brak aktualizacji od …”), a po etapie „Zarejestrowana” także dopisek „Przesyłki często milkną podczas długich lotów, w urzędzie celnym albo w weekend.” oraz link „Poproś przewoźnika Quick Rabbit o pomoc”.

Peek może wysyłać powiadomienia dla opcji „Każdy skan”, „Ważne etapy” lub „Tylko doręczenie”. Nie może zmienić doręczenia, zgłosić reklamacji ani skontaktować się w Twoim imieniu z Quick Rabbit czy sklepem.

## Pytania o śledzenie Quick Rabbit

### Czy Quick Rabbit to prawdziwa firma?

Tak. To hiszpańska firma logistyczna, która deklaruje ponad 5 lat doświadczenia w dostawach dla sklepów internetowych i detalistów w całej Hiszpanii, a wśród partnerów wymienia AliExpress, Amazon, [Cainiao](carrier:cainiao), DHL, [Paack](carrier:paack), [CTT Express](carrier:ctt-express), [MRW](carrier:mrw) i Celeritas.

### Jak zmienić adres dostawy w Quick Rabbit?

Kliknij `Actualizar datos de entrega` na stronie śledzenia i wpisz swój e-mail. Link pozwala zmienić adres w tym samym mieście, numer telefonu lub datę. Gdy od przyjęcia paczki minie więcej niż 5 dni, jak podaje Quick Rabbit, nie da się już wprowadzić zmian i paczka wraca do nadawcy.

### Co oznacza „Potencialmente perdido”?

„Potencjalnie zaginiona”: Quick Rabbit ustala, gdzie znajduje się paczka, i informuje, że może być nadal w transporcie lub w doręczeniu. Peek pokazuje `Under investigation`. Jeśli pojawi się `Paquete perdido` („Lost Package”), poproś sklep o zwrot pieniędzy lub ponowną wysyłkę.

### Jak skontaktować się z Quick Rabbit?

Napisz na info@quickrabbit.es, w pilnej sprawie z „URGENT” w temacie, albo zadzwoń pod +34 686 343 261 od poniedziałku do piątku w godz. 9:00–18:00 (czasu madryckiego). W razie problemu z przesyłką skorzystaj z reklamacji na stronie śledzenia, zgodnie z zaleceniem strony kontaktowej.

:::sources
- [Quick Rabbit: Seguimiento de Paquetes](https://web.quickrabbit.es/es/tracking) – kod śledzenia i gdzie go znaleźć, komunikat nie znaleziono, numer referencyjny, statusy, aktualizacja dostawy, reklamacje, pilne wsparcie
- [Quick Rabbit: Package Tracking](https://web.quickrabbit.es/en/tracking) – śledzenie po angielsku
- [Quick Rabbit: Contacto](https://web.quickrabbit.es/es/contact) – reklamacje przez śledzenie, e-mail, telefon, pilne sprawy, godziny (zespołu sprzedaży według FAQ), adres
- [Quick Rabbit: Contact](https://web.quickrabbit.es/en/contact) – ta sama strona po angielsku
- [Quick Rabbit: E-commerce & retail logistics in Spain](https://web.quickrabbit.es/en) – 50 prowincji, reklamacje ze strony śledzenia
- [Quick Rabbit: About Us](https://web.quickrabbit.es/en/about) – ponad 5 lat, partnerzy
- [Quick Rabbit: Our Services](https://web.quickrabbit.es/en/services) – powiadomienia SMS i e-mail, ponowna próba
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – odpowiedzialność sklepu do momentu otrzymania towaru, zwrot środków
- [Universal Parcel Scraper: Quick Rabbit](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/quick-rabbit) – formaty numerów, wyszukiwanie po numerze referencyjnym nadawcy, statusy i etapy, co zachowuje Peek
:::
