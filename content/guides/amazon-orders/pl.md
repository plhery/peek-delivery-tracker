---
title: Śledzenie przesyłki Amazon: gdzie znaleźć numer śledzenia
description: Gdzie znaleźć numer śledzenia paczki na Amazon.pl („Moje zamówienia” → „Śledź przesyłkę”), dlaczego czasem go brak i jak zaimportować paczki do Peek przez AI.
slug: sledzenie-zamowienia-amazon
picture: Telefon pokazuje postęp zamówienia, dwie furgonetki przekazują sobie paczkę, a Pip się przygląda.
published: 2026-10-16
updated: 2026-12-16
---

Aby sprawdzić numer śledzenia i przewoźnika paczki z **Amazon.pl**, otwórz „Moje zamówienia” i kliknij „Śledź przesyłkę” obok konkretnej przesyłki — nazwa firmy kurierskiej i numer pojawiają się pod spodem (e-maile z Amazona zwykle go nie zawierają). Skopiuj numer do [Peek](/), aby śledzić paczkę razem z innymi zamówieniami z dowolnej wersji sklepu Amazon, albo pozwól Claude lub ChatGPT na komputerze zaimportować paczki za ciebie. W aplikacjach Peek na iPhone'a, Androida i Maca możesz też zaimportować zamówienia z Amazona: Peek sam znajdzie każdą paczkę.

## Gdzie na Amazon.pl znajdę numer śledzenia paczki?

:::steps
- Otwórz „Moje zamówienia” | Na stronie znajdziesz je w prawym górnym rogu. W aplikacji Amazon dotknij ikony osoby, a potem „Moje zamówienia”.
- Wybierz „Śledź przesyłkę” | Przycisk jest obok każdej paczki w drodze albo właśnie dostarczonej. Jeśli zamówienie przychodzi w kilku paczkach, każda ma własny.
- Skopiuj numer śledzenia | Pogrubiona jest nazwa przewoźnika, na przykład InPost, a tuż pod nią jego numer śledzenia.
- Wklej go do Peek | Peek rozpozna przewoźnika i będzie śledzić paczkę.
:::

:::picture amazon-orders/orders-pl.webp 480x300
„Moje zamówienia” na Amazonie: zamówienie z wyróżnionym obok przyciskiem „Śledź przesyłkę”. Przykładowe zamówienie, nie prawdziwe.
:::

:::picture amazon-orders/track-pl.webp 480x300
Strona „Śledź przesyłkę” na Amazonie: przewoźnik InPost, a tuż pod nim numer śledzenia, oba wyróżnione. Przykładowe dane.
:::

Na innych stronach Amazona te same przyciski nazywają się tak:

| Strona | Moje zamówienia | Śledź przesyłkę |
| --- | --- | --- |
| amazon.com, amazon.co.uk | Your Orders | Track package |
| amazon.de | Meine Bestellungen | Sendung verfolgen |
| amazon.fr | Vos commandes | Suivre le colis |
| amazon.it | I miei ordini | Traccia il mio pacco |
| amazon.es | Mis pedidos | Localiza tu paquete |

### Dlaczego brakuje numeru śledzenia w zamówieniu Amazon?

- **Nowe zamówienie.** Numer zwykle pojawia się, gdy przewoźnik ma już paczkę.
- **Amazon dostarcza sam.** Zamówienie może nie pokazywać żadnego numeru albo numer Amazona: dwie litery kraju i 10 cyfr, np. `PL1234567890`. Mimo to wklej go do Peek: Peek będzie go śledzić, jeśli Amazon pokazuje go w publicznym śledzeniu, a jeśli widać go tylko na twoim koncie Amazon, Peek ci o tym powie. W aplikacji Amazon możesz też otworzyć śledzenie paczki, udostępnić je i wybrać Peek albo wkleić link do Peek: Peek śledzi wtedy paczkę bez twojego konta. Możesz też [zaimportować zamówienia w aplikacji](#import-zamowien-amazon-w-aplikacji), która śledzi również takie paczki.
- **Numer zamówienia,** trzy grupy cyfr, np. `123-1234567-1234567`, nigdy nie jest numerem śledzenia.

## Import zamówień Amazon w aplikacji

Aplikacja Peek na iPhone'a, iPada, Maca i Androida sama czyta twoje zamówienia na Amazonie, więc nie kopiujesz żadnego numeru:

:::steps
- Otwórz Import ze sklepów | W aplikacji otwórz Ustawienia, potem Import ze sklepów, i wybierz Amazon.
- Zaloguj się na Amazonie | Strona Amazona otwiera się w aplikacji. Logowanie zostaje na twoim urządzeniu, a Peek nigdy nie widzi twojego hasła.
- Wybierz, co śledzić | Peek pokazuje paczki z twoich zamówień, także te, które Amazon dostarcza sam, i te jeszcze niewysłane, a potem dodaje te, które wybierzesz.
:::

Nowe zamówienia pojawiają się potem, gdy otwierasz Peek. Kupujesz w kilku wersjach Amazona, np. na amazon.pl i amazon.de? Dodaj każdą: każda strona ma własne logowanie. Jeśli wpiszesz w Peek numer zamówienia Amazon albo numer, który śledzi tylko twoje konto Amazon, Peek też zaproponuje tam import.

## Czy Claude albo ChatGPT mogą zaimportować moje paczki z Amazona?

Tak, jeśli asystent może sterować przeglądarką, w której logujesz się na Amazonie. Najpewniej działa to w twojej własnej przeglądarce, na komputerze: Claude robi to przez Claude in Chrome, w płatnym planie Claude; ChatGPT z czatu Work w swojej aplikacji na komputer, z rozszerzeniem przeglądarki. Asystent z własną przeglądarką w chmurze, na przykład dot w ChatGPT, może poprosić cię o zalogowanie się tam na Amazonie, ale Amazon może taką przeglądarkę odrzucić. W czacie bez przeglądarki albo takim, który może tylko czytać twoje otwarte karty, asystent nie dostanie się do twoich zamówień, a e-maile od Amazona nie podają numeru śledzenia.

### Z Peek w asystencie

Połącz Peek raz. W Claude dodaj „Peek Parcel Tracker” z [katalogu konektorów Claude](https://claude.ai/directory/peek-parcel-tracker). W ChatGPT zainstaluj „Peek Parcel Tracker” z [katalogu wtyczek ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31). [Tu są wszystkie kroki](guide:ai-assistants).

Potem napisz:

> Zaimportuj moje paczki z Amazona do Peek.

Peek mówi asystentowi, gdzie Amazon pokazuje numery. Asystent dodaje każdą paczkę z nazwą jej produktu i mówi ci, które Amazon śledzi tylko na twoim koncie.

### Bez konektora Peek

Skopiuj to do asystenta:

> Zaimportuj moje paczki z Amazona do Peek w tej przeglądarce, tak jak pokazuje https://peektracker.com/pl/guides/sledzenie-zamowienia-amazon: skopiuj numer śledzenia każdej paczki z „Moje zamówienia”, potem „Śledź przesyłkę”, i dodaj go na peektracker.com. Na Amazonie tylko czytaj: niczego nie kupuj, nie anuluj, nie zwracaj ani nie zmieniaj i nie loguj się za mnie.

Najpierw zaloguj się do Peek w tej przeglądarce: bez konta Peek wyszukuje tylko kilka paczek dziennie.

W obu przypadkach asystent na Amazonie tylko czyta. Jeśli Amazon poprosi o zalogowanie, zaloguj się samodzielnie w tym oknie, a potem poproś jeszcze raz.

Paczka się spóźnia albo jest oznaczona jako dostarczona, ale jej nie ma? Przeczytaj [paczka dostarczona, ale jej nie ma](guide:delivered-not-received) i [zaginiona paczka](guide:lost-parcel).

:::sources
- [Pomoc Amazon.pl: Śledzenie paczki](https://www.amazon.pl/gp/help/customer/display.html?nodeId=GENAFPTNLHV7ZACW) – „Moje zamówienia”, „Śledź przesyłkę”, numery śledzenia; ta sama strona na amazon.com, .co.uk, .de, .fr, .it i .es podaje ich słowa
- [Pomoc Amazon.pl: Informacje kontaktowe przewoźników](https://www.amazon.pl/gp/help/customer/display.html?nodeId=GBPEXEXYULHB5WCH) – nazwa przewoźnika i numer śledzenia w „Śledź przesyłkę”, jeden przewoźnik na paczkę
- [Amazon Help: Missing Tracking Information (po angielsku)](https://www.amazon.com/gp/help/customer/display.html?nodeId=G6ZFEB9ZDU7QHMER) – brak numeru, gdy paczka jedzie do przewoźnika
- [Amazon Help: About Deliveries Shipped with Amazon (po angielsku)](https://www.amazon.com/gp/help/customer/display.html?nodeId=GEW3XT9JEMBLTKRV) – zamówienia, które Amazon doręcza sam
- [Pomoc Amazon.pl: Zwrot prezentu](https://www.amazon.pl/gp/help/customer/display.html?nodeId=GMTDJ6XPUMN7NWNB) – 17-cyfrowy numer zamówienia
- [About Amazon: How to track your packages (po angielsku)](https://www.aboutamazon.com/news/retail/track-amazon-package) – zamówienia w prawym górnym rogu strony, ikona osoby w aplikacji, „Track package”
- [Claude Help Center: Get started with Claude in Chrome (po angielsku)](https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome) – płatne plany Claude, panel boczny, Claude in Chrome wśród konektorów czatu
- [ChatGPT: Browser extension (po angielsku)](https://learn.chatgpt.com/docs/chrome-extension) – konfiguracja z aplikacji ChatGPT na komputer; czyta strony, na których korzystasz z konta po zalogowaniu, i działa na nich z czatu Work w tej aplikacji, korzysta też z wtyczek
- [ChatGPT: Browser (po angielsku)](https://learn.chatgpt.com/docs/browser) – ChatGPT Work w wersji webowej i w telefonie korzysta z przeglądarki w chmurze, osobnej od twojej, i w planach Plus i Pro prosi cię o zalogowanie się tam na stronie
- [ChatGPT: Meet dots (po angielsku)](https://learn.chatgpt.com/docs/dots) – własna przeglądarka dota w chmurze, jego prośba o zalogowanie oraz to, że niektóre strony blokują przeglądarki w chmurze
- [Amazon.com: Conditions of Use (po angielsku)](https://www.amazon.com/gp/help/customer/display.html?nodeId=GLSBYFE9MGKKQXXM) – Amazon może ograniczać środkami technicznymi to, jak z jego strony korzysta oprogramowanie działające w imieniu klienta
- [Peek: Połącz Peek z Claude, ChatGPT lub Gemini](https://peektracker.com/pl/assistants) – kroki Peek dla Claude i ChatGPT
- [Peek na GitHubie: narzędzia asystentów](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – co Peek mówi asystentowi o Amazonie: Your Orders, Track package, „Delivery By”, „Tracking ID”, tylko czytanie
- [Peek na GitHubie: teksty po polsku](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/pl.json) – bez konta kilka wyszukiwań dziennie
- [Peek na GitHubie: Import ze sklepów](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/SHOPS.md) – aplikacje czytają zamówienia sklepu na jego stronach, na urządzeniu
- [Universal Parcel Scraper: dane przewoźników](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers) – kształty numerów Amazona
:::
