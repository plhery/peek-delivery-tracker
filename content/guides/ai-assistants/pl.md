---
title: Śledź swoje przesyłki w ChatGPT, Claude lub Gemini
description: Połącz Peek z ChatGPT, Claude lub Gemini i pytaj, gdzie są twoje przesyłki, albo poproś o dodanie numerów śledzenia z e-maili. Kto może i jak to ustawić.
slug: sledzenie-przesylek-chatgpt-claude-gemini
picture: Pip, paczka z buzią, wychyla się z okna czatu na laptopie, a na pytanie o przesyłki z tego tygodnia przychodzi tam krótka lista.
published: 2026-11-19
updated: 2026-12-25
---

Swoje przesyłki możesz śledzić w Claude, ChatGPT lub Gemini, jeśli połączysz je z [Peek](/), darmowym trackerem przesyłek: asystent może ci wtedy powiedzieć, gdzie są twoje przesyłki, i dodać numery śledzenia, które mu podasz. Potrzebujesz konta Peek, a o tym, kto może z tego korzystać, decyduje każdy asystent: Claude w każdym planie, ChatGPT na chatgpt.com i w jego aplikacjach (w każdym planie, również Free i Go, także w aplikacjach na iPhone’a i Androida), w przypadku Gemini po angielsku (w USA dorośli z osobistym kontem Google, w innych krajach przez jego „Developer Mode”), a w przypadku OpenClaw ten, kto go uruchamia.

## Czy ChatGPT, Claude albo Gemini mogą śledzić moje przesyłki?

Tak, gdy połączysz je z Peek. Każdy asystent stawia własne warunki:

| Asystent | Gdzie działa | Kto może dodać Peek |
| --- | --- | --- |
| Claude | claude.ai oraz aplikacje Claude na komputer, iPhone’a i Androida | Każdy plan. W planie Team lub Enterprise najpierw właściciel dodaje Peek |
| ChatGPT | Na chatgpt.com i w aplikacjach ChatGPT | Każdy plan, również Free i Go. W obszarze roboczym być może najpierw administrator musi zezwolić na Peek |
| Gemini | Łączysz na gemini.google.com, potem działa też w aplikacji Gemini | Po angielsku. W USA: osoby od 18 lat, z osobistym kontem Google i włączoną historią. W innych krajach: przez „Developer Mode” Gemini |
| OpenClaw | Komputer lub serwer, na którym go uruchamiasz, w czatach jego agentów | Ten, kto go uruchamia, z terminala na tym urządzeniu |
| Inny asystent | Każdy, w którym można dodać własny konektor lub serwer MCP | Ten, kto może go tam dodać |

Po stronie Peek połączyć asystenta może każde konto (gość nie może), a Peek jest darmowy.

Home Assistant łączy się inaczej, przez własną integrację Peek: zobacz poradnik [Śledź swoje przesyłki w Home Assistant](guide:home-assistant).

## Jak dodać Peek do Claude, ChatGPT lub Gemini?

Peek dodajesz w asystencie, z jego katalogu albo podając adres Peek dla asystentów: `https://peektracker.com/mcp`. Poniższe kroki to [kroki samego Peek](https://peektracker.com/pl/assistants); po zalogowaniu na stronie Peek lub w aplikacjach znajdziesz je też w „Ustawienia” → „Dostawy” → „Asystenci”, z przyciskiem „Kopiuj adres”.

### Claude

:::steps
- Otwórz „Peek Parcel Tracker” | W [katalogu konektorów Claude](https://claude.ai/directory/peek-parcel-tracker) albo w Claude otwórz „Customize › Connectors”, wybierz „+” i wyszukaj Peek.
- Wybierz „Connect” | Claude poprosi cię wtedy o zalogowanie się do Peek.
- Zaloguj się do Peek | Zdecyduj, co Claude może robić, i wybierz „Zezwól”.
- Włącz Peek w czacie | Wybierz „+” w lewym dolnym rogu, potem „Connectors”, i włącz Peek.
:::

W planie Team lub Enterprise najpierw właściciel dodaje Peek: „Organization settings › Connectors”, „Browse connectors”, a potem „Add to your team”.

Jeśli Claude nie pokazuje „Peek Parcel Tracker”, dodaj Peek jako własny konektor na claude.ai lub w aplikacji na komputer (plan Free pozwala na jeden):

:::steps
- Otwórz „Customize › Connectors” | Wybierz „+ Add”, a potem „Add custom connector”.
- Nazwij go Peek | Wklej `https://peektracker.com/mcp` i wybierz „Continue”.
- Zostaw ustawienia logowania, które znajdzie Claude | Wybierz „Continue”, a potem „Add”.
:::

### ChatGPT

:::steps
- Otwórz „Peek Parcel Tracker” | W [katalogu wtyczek ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) albo w ChatGPT otwórz „Plugins” na pasku bocznym i wyszukaj Peek.
- Wybierz „Install plugin” | Potem „Connect”.
- Zaloguj się do Peek | Zdecyduj, co ChatGPT może robić, i wybierz „Zezwól”.
- Wybierz Peek w czacie | Wpisz @ w nowym czacie i wybierz Peek.
:::

### Gemini

Strona pomocy Google podaje, że aby połączyć własną aplikację, taką jak Peek, musisz mieć ukończone 18 lat i być w USA, używać osobistego konta Google, a nie służbowego ani szkolnego, i mieć włączoną historię („History”). Łączysz ją na gemini.google.com, a potem działa też w aplikacji mobilnej Gemini, tylko po angielsku. Google nie wymienia żadnego płatnego planu. Strona Google i strona Peek podają, że adres Peek dodaje się w „Settings” Gemini, potem w „Connected Apps”, w sekcji „Custom apps”.

Poza USA w „Settings” Gemini nie ma „Connected Apps”. Tam dodajesz Peek przez „Developer Mode”: Google stworzył go do testowania aplikacji takich jak Peek, a potem Peek działa w twoich czatach i w aplikacji Gemini, tak jak w USA.

:::steps
- Otwórz „Developer Mode” | W „Settings” Gemini na gemini.google.com albo pod adresem gemini.google.com/devmode. Wybierz „Create new”.
- Wklej adres Peek | Wklej `https://peektracker.com/mcp` i wybierz „Next”. Zaznacz pole, aby zaakceptować ryzyko, a potem wybierz „Connect”, a następnie „Agree and continue”.
- Zaloguj się do Peek | Peek nazywa je „Google”: zdecyduj, co może robić, i wybierz „Zezwól”.
- Wybierz ponownie „Connect” | Gemini zapisuje Peek. Potem wpisz @ w czacie i wybierz Peek.
:::

### OpenClaw

OpenClaw to asystent, którego uruchamiasz na własnym komputerze lub serwerze. Peek dodajesz z terminala na tym urządzeniu, a jego agenci korzystają potem z twojego konta Peek w każdym czacie, niezależnie od tego, z kim rozmawiają.

:::steps
- Dodaj Peek | Uruchom `openclaw mcp set peek '{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}'`.
- Zaloguj się do Peek | Uruchom `openclaw mcp login peek` i otwórz link, który wyświetli to polecenie. Peek nazywa je „OpenClaw MCP”: zdecyduj, co może robić, i wybierz „Zezwól”.
- Zapytaj swojego agenta | Napisz do niego wiadomość o przesyłkach. Nie musisz ponownie uruchamiać Gateway.
:::

Jeśli przeglądarka jest na innym urządzeniu, strona, którą otworzy po zalogowaniu, się nie wczyta: skopiuj jej pełny adres i uruchom `openclaw mcp login peek --callback-url '<adres>'`.

Przed OpenClaw v2026.12.1 polecenia `openclaw mcp set` i `openclaw mcp login` nie działają, gdy działa Gateway: najpierw zatrzymaj go poleceniem `openclaw gateway stop`, a po zalogowaniu uruchom ponownie poleceniem `openclaw gateway start`.

## O co mogę go poprosić?

Pytaj własnymi słowami, na przykład:

- „Przejrzyj moje e-maile i dodaj numery śledzenia, które znajdziesz”. To działa, jeśli asystent sam może czytać twoją pocztę, na przykład przez swój konektor Gmail: Peek nigdy nie czyta twojej poczty.
- „Co dotrze w tym tygodniu?”
- „Gdzie jest moja przesyłka z IKEA?”
- „Zarchiwizuj wszystko, co zostało doręczone”.
- „Jaka była moja ostatnia doręczona przesyłka?”

Potrafi też wskazać przesyłki, które wymagają twojej uwagi, na przykład taką, która czeka w punkcie odbioru, albo taką, której przewoźnik potrzebuje kodu pocztowego doręczenia, oraz te spodziewane dzisiaj, według twojej strefy czasowej. Jeśli pozwolisz mu zmieniać twoje przesyłki, podaj mu kod pocztowy, a Peek zapisze go przy tej przesyłce i sprawdzi ją ponownie; Peek nigdy nie odsyła mu kodu pocztowego.

Żeby dodać przesyłki, podaj mu numer śledzenia albo część e-maila o wysyłce: Peek śledzi każdy znaleziony numer, do 20 naraz, i zapisuje tylko numery, podaną nazwę i potrzebne linki, nigdy tekst. Link do własnej strony śledzenia lub zamówienia sklepu, na przykład „Follow package” H&M albo link do zamówienia w potwierdzeniu ze sklepu na Shopify, dodaje przesyłki, które ta strona wymienia, albo sprawia, że Peek czeka, aż sklep wyśle paczkę. Link do śledzenia udostępniony z aplikacji Amazon też dodaje swoją przesyłkę. Numer zamówienia to nie numer śledzenia: [zobacz, jak je odróżnić](guide:find-tracking-number).

### Zamówienia z Amazona

E-maile od Amazona zwykle nie zawierają numeru śledzenia. Asystent musi więc móc otwierać strony i klikać w przeglądarce, w której masz otwartą sesję na Amazonie. Najpewniej działa to w twojej własnej, na komputerze: Claude in Chrome albo czat Work w aplikacji ChatGPT na komputer z rozszerzeniem przeglądarki ChatGPT. Asystent z własną przeglądarką w chmurze, na przykład dot w ChatGPT, może poprosić cię o zalogowanie się tam na Amazonie; Amazon może taką przeglądarkę odrzucić, a asystent ma wtedy polecenie przerwać, zamiast obchodzić blokadę. Z czatu bez przeglądarki albo takiego, w którym może tylko czytać twoje otwarte karty, nie dostanie się do twoich zamówień i ma polecenie, żeby to powiedzieć, zamiast próbować, i wskazać, gdzie możesz samodzielnie skopiować numery. Jeśli asystent może przeglądać stronę Amazona, na której masz otwartą sesję, dostaje polecenie, żeby otworzyć „Twoje zamówienia”, potem „Track package”, i przekazać przewoźnika oraz „Tracking ID”, nigdy numer zamówienia. Może tam tylko czytać: nie wolno mu niczego kupować, anulować, zwracać ani zmieniać, ani logować się za ciebie. W przeciwnym razie znajdź numer samodzielnie: [nasz poradnik o Amazonie](guide:amazon-orders) pokazuje, gdzie. Przesyłkę, którą Amazon doręcza sam i bez identyfikatora śledzenia, śledzisz tylko na swoim koncie Amazon.

## Czy asystent może usunąć lub zmienić moje przesyłki?

Trwale usuwa przesyłkę razem z jej historią tylko wtedy, gdy go o to poprosisz: ma polecenie najpierw cię zapytać, podając, o którą przesyłkę chodzi, a jeśli chcesz ją tylko zdjąć z listy, zarchiwizować ją zamiast tego. Jeszcze niewysłane zamówienie, które nie ma numeru śledzenia, może usunąć z twojej listy. Reszta zależy od ciebie: gdy go łączysz, ekran Peek (na przykład „Połączyć Claude z Peek?”) pokazuje twój adres e-mail i pole wyboru przy każdym uprawnieniu, o które prosi asystent:

| Uprawnienie na ekranie Peek | Co asystent może wtedy robić |
| --- | --- |
| „Widzieć twoje przesyłki: gdzie jest każda z nich, kiedy ma dotrzeć, jej historię, twoją notatkę i to, co Peek zachował z twoich e-maili” | Wyświetlać listę twoich przesyłek, jeszcze niewysłanych zamówień i sklepów, na które czeka Peek, otwierać pojedynczą przesyłkę z jej skanami, twoją notatką, tym, co Peek zachował z twoich e-maili, oraz informacją, czy jest udostępniona i czy ma włączone powiadomienia, od razu pytać przewoźnika o nowe informacje i zgłaszać Peek, gdy strona śledzenia przewoźnika pokazuje przesyłkę inaczej |
| „Dodawać przesyłki na podstawie numerów śledzenia, które mu podasz” | Dodawać przesyłki |
| „Zmieniać nazwę, notatkę, sklep, przewoźnika lub powiadomienia twoich przesyłek, udostępniać je, archiwizować, przywracać z archiwum i usuwać, a także usuwać z listy jeszcze niewysłane zamówienia” | Zmieniać nazwę przesyłki lub jeszcze niewysłanego zamówienia, pisać jej notatkę, dodawać do niej lub usuwać z niej zdjęcia i pliki PDF oraz usuwać to, co Peek zachował z e-maila, zmieniać jej sklep lub przewoźnika, zmieniać datę i etap zamówienia, wyłączać lub włączać jej powiadomienia albo e-maile od Peek, udostępniać ją linkiem, archiwizować ją i przywracać z archiwum, śledzić dwa numery jednej przesyłki jako jedną albo trzymać je osobno, przestać czekać na sklep, trwale usuwać przesyłkę oraz usuwać z twojej listy jeszcze niewysłane zamówienie |

Odznacz to, czego nie chcesz; przycisk „Zezwól” pozostaje wyszarzony, dopóki nie zaznaczysz co najmniej jednego pola. Jeśli później poprosisz o coś, na co nie było zgody, asystent dostanie informację, że ma ponownie połączyć Peek z tym uprawnieniem.

## Co widzi asystent i jak go odłączyć?

Dostaje to, na co mu pozwalasz: nazwy, nadawców, przewoźników, numery śledzenia, statusy, przewidywane dni, punkty odbioru i skany twoich przesyłek, a także twoją notatkę do przesyłki z nazwami jej zdjęć i plików PDF, nigdy same pliki. Gdy otwiera przesyłkę, dostaje też to, co Peek zachował z przekazanych przez ciebie e-maili na jej temat: produkty, numer zamówienia, kod odbioru lub zwrotu i liczbę dni na zwrot (zobacz [dodawanie przesyłek e-mailem](guide:add-parcels-by-email)). Nigdy imienia i nazwiska odbiorcy ani podanego przez ciebie kodu pocztowego czy cyfr telefonu: skan, który wymienia odbiorcę, osobę podpisującą odbiór, kod albo drzwi, trafia do niego tylko jako etap, na przykład „Dostarczona”. Miejsce skanu zostaje takie, jak zapisał je przewoźnik, więc może zawierać miejscowość doręczenia i jej kod pocztowy. Potem obowiązują zasady prywatności dostawcy asystenta. [Informacja o prywatności](https://peektracker.com/privacy.html) Peek opisuje, co Peek przechowuje o każdym połączonym asystencie. Gdy zgłasza Peek, że strona śledzenia przewoźnika pokazuje przesyłkę inaczej, zespół Peek czyta to zgłoszenie, aby poprawić śledzenie; Peek przechowuje je z numerem śledzenia i tym, co pokazywał Peek, a nie z twoim kontem.

Aby odłączyć asystenta, na stronie Peek lub w aplikacji:

:::steps
- Otwórz „Ustawienia” | Przez okrągły przycisk na górze z pierwszą literą twojego adresu e-mail.
- Wybierz „Asystenci” | W sekcji „Dostawy”. Przy każdym asystencie widać, co może robić i kiedy ostatnio go używano.
- Wybierz „Odłącz” | Obok asystenta.
:::

Możesz też usunąć Peek w ustawieniach samego asystenta. Połączenie nieużywane przez 60 dni wygasa samo, a usunięcie konta Peek usuwa połączonych z nim asystentów.

## Dlaczego nie mogę dodać Peek do swojego asystenta?

Zwykle chodzi o plan, kraj albo konto:

- **Twój plan lub kraj.** Sprawdź tabelę powyżej, a w planie zespołowym lub w obszarze roboczym zapytaj jego właściciela albo administratora.
- **Nie masz konta Peek.** Zaloguj się, gdy asystent o to poprosi, sześciocyfrowym kodem, który Peek wyśle ci e-mailem, albo przez Google lub Apple, jeśli ekran to proponuje. Pierwsze logowanie tworzy konto.
- **Peek znowu prosi o zalogowanie.** Żeby zezwolić asystentowi na dostęp, potrzebne jest niedawne logowanie, nawet przy otwartej sesji: zaloguj się, a potem wybierz „Zezwól”.
- **„Ten link nie może połączyć asystenta”.** Zacznij łączenie od nowa w swoim asystencie.

Więcej przypadków znajdziesz w części „Gdy coś nie działa” na [stronie Peek o asystentach](https://peektracker.com/pl/assistants), a na [stronie pomocy](https://peektracker.com/support.html) Peek jest kontakt do Peek.

:::sources
- [Peek: Połącz Peek z Claude, ChatGPT lub Gemini](https://peektracker.com/pl/assistants) – kto może, kroki dla każdego asystenta, o co go poprosić, co Peek udostępnia, gdy coś nie działa
- [Peek na GitHubie: konfiguracja każdego asystenta](https://github.com/plhery/peek-delivery-tracker/blob/main/src/assistants/setups.tsx) – kroki i nazwy menu, logowanie przed ostatnim krokiem
- [Peek na GitHubie: teksty po polsku](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/pl.json) – plany i miejsca, uprawnienia, gdy coś nie działa
- [Peek na GitHubie: narzędzia asystentów](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – co asystent może wyświetlać, dodawać, edytować i usuwać, Amazon
- [ChatGPT: Meet dots (po angielsku)](https://learn.chatgpt.com/docs/dots) – własna przeglądarka dota w chmurze i jego prośba o zalogowanie
- [Peek na GitHubie: ekran zgody](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/AssistantConsentScreen.tsx) – pola wyboru, Zezwól, niedawne logowanie
- [Peek na GitHubie: Ustawienia, Asystenci](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/Assistants.tsx) – adres, połączeni asystenci, Odłącz
- [Peek: Privacy notice](https://peektracker.com/privacy.html) – co dostaje asystent, co przechowuje Peek, 60 dni, usunięcie konta
- [Peek na GitHubie: Terms](https://github.com/plhery/peek-delivery-tracker/blob/main/TERMS.md) – za darmo, bez opłat i abonamentu
- [Peek: Help](https://peektracker.com/support.html) – logowanie sześciocyfrowym kodem
- [Claude Help Center: Get started with custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) – kroki dodawania własnego konektora, jeden w planie Free
- [Peek Parcel Tracker w katalogu wtyczek ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) – strona Peek w katalogu, „Install plugin”
- [OpenAI Help Center: Plugins in ChatGPT (po angielsku)](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) – „Plugins” na pasku bocznym, w przeglądarce, na komputerze i w telefonie, „Install plugin”, @, by użyć wtyczki, dostępność zależna od planu, obszaru roboczego i regionu
- [OpenAI Help Center: Connecting and managing app accounts in ChatGPT (po angielsku)](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) – „Connect”, logowanie, „Settings > Plugins”, by odłączyć
- [Gemini Apps Help: Connect & manage custom apps for Gemini Apps](https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop) – kto może połączyć własną aplikację, włączona historia, angielski, łączenie w przeglądarce
- [Google for Developers: Test, debug, and evaluate in Gemini Apps Developer Mode](https://developers.google.com/connected-apps/mcp/dev-mode/usage) – otwieranie Developer Mode, dodawanie serwera jako własnej aplikacji, jego okna i przyciski
- [OpenClaw: Transports and OAuth](https://docs.openclaw.ai/cli/mcp/transports) – zapisanie serwera z OAuth, `openclaw mcp login` przy działającym Gateway, `--callback-url`, jedno wspólne logowanie
- [OpenClaw: Connect MCP servers](https://docs.openclaw.ai/tools/mcp) – agenci korzystają z narzędzi zapisanego serwera od następnej wiadomości
- [OpenClaw na GitHubie: polecenia MCP i Gateway](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-state-owner.ts) – `mcp set` zapisywane przez działający Gateway
- [OpenClaw na GitHubie: logowanie do serwerów MCP](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-oauth.ts) – `mcp login` przy działającym Gateway oraz `--callback-url`
:::
