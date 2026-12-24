---
title: Відстеження SPX Express Brazil: замовлення Shopee і статуси
description: Відстежуйте посилку SPX Express (Shopee Xpress) у Бразилії: номери BR, статуси португальською, 3 спроби, Agência Shopee та повернення коштів Shopee.
slug: spx-express-brazil-vidstezhennia
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) — власна логістична мережа Shopee у Бразилії, яка доставляє замовлення Entrega Padrão до ваших дверей (до 3 спроб) або до пункту видачі Agência Shopee (зберігається 7 робочих днів). Відстежуйте свій трек-номер `BR` у застосунку Shopee («Eu» > «Minhas Compras» > «Status de Envio»), на сайті spx.com.br або вставивши його у поле вище.

## Трек-номер SPX Express: де його знайти

У застосунку Shopee перейдіть до «Eu» (Я) > «Minhas Compras» (Мої покупки), виберіть замовлення в розділі «A Caminho» (У дорозі; у деяких статтях Shopee його називають «A Receber» — До отримання), а потім натисніть «Status de Envio» (статус відправлення), щоб побачити кожне оновлення. Shopee додає туди трек-номер автоматично, щойно він з’являється, разом з орієнтовною датою доставки.

Ось формати, які знає Peek (цифри вигадані):

| Формат | Що це |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 цифр і ще одна остання цифра. |
| `BR482910573649X` | SPX Express: `BR`, 12 цифр і остання літера. |
| `BR482910573649XSPXLM48291057` | SPX Express: такий самий номер із продовженням `SPXLM` і 8 цифрами, як на етикетці маркетплейсу. |
| `EA482910576BR` | Дві літери, дев’ять цифр і `BR`: код Correios, а не SPX. |

Номер замовлення («ID do pedido») не є трек-номером, але Shopee може попросити його, коли ви звертаєтеся до служби підтримки.

Не кожне замовлення Shopee йде через SPX. Shopee перелічує Entrega Padrão (Shopee Xpress), Entrega Correios, код якої також працює на сайті Correios, та Entrega do Vendedor, де продавець доставляє сам і оновлює статус. Для замовлень з-за кордону Shopee називає Correios із локальним трек-номером у застосунку або свого партнера Anjun Courier. Проте власне відстеження SPX містить рядки й для частини посилок з-за кордону (нижче).

## Що означають статуси відстеження SPX

SPX пише статуси відстеження португальською мовою; деякі рядки закінчуються місцем після двокрапки.

| Рядок SPX | Що це означає для вас | Що показує Peek |
| --- | --- | --- |
| `Pedido em preparação` | «Замовлення готується»: продавець готує його до відправлення. | «Етикетку створено» |
| `Pedido postado …` | «Замовлення передано»: продавець залишив його у пункті прийому (spx.com.br додає місто); звідти його забирає SPX. | «Прийнята службою доставки» |
| `Seu pedido foi coletado` | «Ваше замовлення забрано»: воно вже у SPX. | «Прийнята службою доставки» |
| `Seu pedido chegou ao centro logístico: …` | Прибуло до логістичного центру. | «У дорозі» |
| `Seu pedido saiu do centro logístico: …` | Виїхало з логістичного центру. | «У дорозі» |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Проходить сортування; SPX зазначає, що нові оновлення очікуються протягом 1 дня. | «У дорозі» |
| `Pedido em trânsito` | У дорозі між центрами. Між штатами або віддаленими містами, як пояснює Shopee, посилка може кілька днів їхати у вантажівці, а наступний рядок з’являється лише після розвантаження та сканування в розподільчому центрі вашого штату. | «У дорозі» |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Передана на доставку за вашою адресою протягом найближчих кількох годин. | «Передана кур’єру» |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Доставку не вдалося завершити того дня; SPX повідомляє, що повторить спробу за вашою адресою якнайшвидше. Див. спроби нижче. | «Спроба вручення» |
| `Pedido entregue` | Доставлено. | «Доставлена» |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Повертається продавцеві; довший рядок лише додає «будь ласка, зачекайте». | Повертається відправникові |
| `Pedido devolvido` | Повернуто продавцеві. | «Повернута відправникові» |
| `Pedido descartado` | Після невдалої доставки посилку утилізували: її не доставили й не повернули продавцеві. Зверніться щодо цього до Shopee. | «Потребує уваги» |

Частина посилок натомість отримує рядки від власного автопарку доставки SPX, що починаються із `Seu pacote`, зокрема `Seu pacote foi recebido pelo centro de triagem` (у сортувальному центрі), `Seu pacote foi recebido pelo centro de distribuição` (у центрі, який доставляє вам), `Seu pacote está sendo entregue pelo entregador` (передана на доставку, спершу з вузлом; сама по собі в день створення замовлення трактується як у дорозі) та `Seu pacote foi entregue` (доставлено). Peek показує для них ті самі етапи, наприклад «Передана кур’єру».

**Посилки з-за кордону.** Рядки, що починаються з `[China]`, — це сканування в Китаї, наприклад `[China]O pedido foi liberado na alfândega de exportação` (пройшла експортну митницю). Далі йдуть `Pedido chegou no Brasil` (посилка в Бразилії), `Pedido está na alfândega de importação` (на бразильській імпортній митниці), `Pedido em inspeção na alfândega de importação` (на перевірці) та `Import Customs Cleared` англійською: митниця випустила посилку. Peek показує «На митниці» для двох митних рядків, а потім знову «У дорозі» після `Import Customs Cleared`.

Один рядок — погана новина: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Митниця відмовила в імпорті, тож посилку повернуть або конфіскують; Peek показує «Потребує уваги». Зверніться до Shopee: повернення коштів за міжнародні замовлення відбувається за звичайними кроками (нижче).

## Доставка SPX: спроби, ключове слово та Agência Shopee

**Терміни.** Ані ви, ані продавець не можете забронювати дату або час доставки. Shopee вказує від 1 до 25 робочих днів для замовлень від продавців у Бразилії, рахуючи від моменту забору, і зазвичай від 30 до 50 календарних днів для міжнародних замовлень. На сторінці замовлення вказана ваша орієнтовна дата.

**Спроби.** Партнери доставки Shopee роблять 3 спроби, перш ніж замовлення повернеться продавцеві, а за невдалу доставку кошти повертаються автоматично. Адресу можна змінити лише один раз і тільки до підтвердження оплати. Після цього порада Shopee — дочекатися завершення спроб доставки й отримати повернення коштів.

**Ключове слово (palavra-chave).** Для деяких замовлень видається випадковий пароль, який ви називаєте водієві біля дверей; забрати посилку може лише той, хто його знає. Воно вказане на сторінці замовлення, а також в електронному листі та сповіщенні від Shopee. Якщо вас не буде вдома, передайте його людині, якій довіряєте, наприклад сусідові чи porteiro (консьєржу) вашого будинку. Ніколи не називайте його, доки посилка не опиниться у ваших руках, і відмовляйтеся від доставки на чуже ім’я або іншу адресу.

**Самовивіз в Agência Shopee («Retire Fácil»).** Там, де послуга доступна, виберіть її під час оформлення замовлення в розділі «Opção de Envio» (спосіб доставки) > «Ver mais» (показати більше) > «Retire Fácil» (зручний самовивіз); пізніше переключитися на доставку додому не можна. Коли посилка прибуде, Shopee надішле PIN у WhatsApp, електронною поштою або в застосунку, де на сторінці замовлення також вказано останній день отримання. Покажіть PIN і трек-номер на стійці; будь-хто з обома даними може забрати посилку за вас. У вас є 7 робочих днів, після чого SPX забирає посилку назад. Якщо агентство тимчасово недоступне, Shopee може доставити посилку на вашу адресу за замовчуванням. [Карта SPX](https://spx.com.br/service-point) знаходить агентства: виберіть «Retirar um pacote» (отримати посилку).

## Посилки з-за кордону: Remessa Conforme і податки

Receita Federal включає Shopee до переліку магазинів, сертифікованих у програмі Remessa Conforme (PRC). У сертифікованому магазині імпортне мито та ICMS сплачуються під час оформлення замовлення. Перевірте, щоб податки відображалися на екрані оплати: якщо їх немає, Receita зазначає, що їх нарахують після прибуття посилки і ви втратите знижену ставку мита.

Ставки на сторінці Receita (оновлено 12 червня 2026 року):

- **Імпортне мито** в сертифікованому магазині для посилки приватній особі за деклараціями, зареєстрованими з 12 травня 2026 року: 0% до митної вартості US$50 (товар, доставка та страхування); понад US$50 — 60% із вирахуванням еквівалента US$30 із суми мита.
- **ICMS**, податок штату: наразі від 17% до 20% залежно від штату, незалежно від сертифікації магазину.

Shopee повідомляє, що недійсний або неврегульований CPF (податковий номер) може заблокувати міжнародну покупку, а імпортні податки не повертаються. Якщо митниця затримає замовлення, яке доставляє Anjun Courier, Shopee запитує підтвердження оплати та ціни, копію документа, що посвідчує особу, і форму вартості Receita (RCV). Для посилки Correios перевірте наявність очікуваних дій у трекері Correios; див. Correios Brazil. Receita не надсилає платіжних квитанцій (boletos), не телефонує і не пише електронних листів для збору цих податків.

## Посилка SPX не оновлюється, запізнюється або не отримана

**Днями немає оновлень.** Shopee зазначає, що це поширена ситуація: відстеження оновлюється лише під час сканування посилки в новому центрі, тому довгі переїзди між штатами, вихідні та черги у вузлах залишають статус без змін. Маршрут, який нібито віддаляється від вас, також є частиною плану. Зазвичай кілька етапів з’являються одразу, коли посилка виїжджає на доставку. Див. [відстеження не оновлюється](guide:tracking-not-updating).

**Номер не працює.** Посилку, можливо, ще не забрали, або номер помилковий чи ще не в системі. Запитайте продавця в чаті Shopee; Shopee зазначає, що це не означає втрату посилки.

**Запізнюється.** Дочекайтеся, доки мине орієнтовна дата доставки. Після цього можна подати запит на повернення коштів: «Eu» > «A Caminho» > замовлення > «Pedido de Reembolso» (запит на повернення коштів), причина «Não recebi o pedido» (я не отримав замовлення). Продавець має 2 дні на відповідь, інакше повернення проходить автоматично. Shopee зазначає, що більшість затриманих замовлень прибувають протягом 5 днів після орієнтовної дати.

**Доставлено, але не отримано.** Перевірте у сусідів, родичів та на рецепції чи у porteiro вашого будинку, а потім подайте запит на повернення коштів у застосунку: для Entrega Padrão — протягом 7 днів після доставки. Shopee може доручити перевізнику розслідування («acareação»): з вами можуть зв’язатися у WhatsApp або електронною поштою, або водій може повернутися. Детальніше у статті [доставлено, але не отримано](guide:delivered-not-received).

**Повернуто.** Після `Pedido será devolvido ao vendedor` посилка їде назад. Shopee автоматично повертає кошти за невдалу доставку; див. [повернуто відправнику](guide:returned-to-sender).

## Контакти SPX Express: звертайтеся через Shopee

Shopee зазначає, що ви не можете напряму звертатися до перевізника щодо відстеження або доставки: цим займається Shopee в межах Garantia Shopee (гарантії Shopee). Способи зв’язатися з Shopee:

- **Chat Shopee**: у застосунку «Eu» > «Central de Ajuda» (Центр допомоги), прокрутіть до «Atendimento ao Cliente» (Служба підтримки) і виберіть «Chat Shopee». З понеділка по п’ятницю з 8:00 до 22:00, у вихідні з 8:00 до 20:00 за часом Бразиліа.
- **Форма запиту**: у будь-який час зі [сторінки годин роботи служби підтримки](https://help.shopee.com.br/portal/4/article/141507). Тримайте під рукою номер замовлення.
- **Неналежна поведінка водія**, наприклад вимога доплати: повідомте про це через Chat Shopee.
- **Питання досі не вирішене?** Shopee Brasil зареєстрована на [consumidor.gov.br](https://www.consumidor.gov.br) — державній платформі скарг. Компанії там зобов’язуються відповісти протягом 10 днів. Потрібен обліковий запис gov.br рівня срібло або золото.

> Shopee зв’язується з вами лише через офіційні канали, як-от застосунок, верифіковані акаунти в соцмережах або електронні листи з адресами на shopee.com. Доставка завжди оплачується в застосунку: повідомлення з проханням оплатити доставку деінде — це шахрайство. Див. [шахрайські SMS про доставку](guide:delivery-scam-texts).

## Відстеження посилки SPX Express у Peek

[Peek](/) одразу визначає SPX Express Brazil за номером `BR` із 12 цифр та останньою цифрою або літерою. Посилання для відстеження з spx.com.br (`/track?` або `/detail/` із номером) також визначає SPX, навіть якщо в текстовому повідомленні воно подане без `https://`. Пошук SPX у Peek приймає лише номери `BR`, а не номери замовлень Shopee.

Peek зчитує те саме відстеження, що й spx.com.br, і показує статус, власні рядки SPX (португальською, кілька — англійською), місце, яке SPX зазначає для сканувань у своїх центрах, вузлах і портах, а також час доставки. Він також показує деякі рядки, які сторінка SPX приховує, як-от `Seu pedido chegou ao último centro logístico` (прибуло до останнього логістичного центру) або невдалий забір у продавця («Етикетку створено»). Коли невдалий забір з’являється після `Pedido postado …`, це сталося в пункті прийому: посилка залишається там, і Peek показує «Прийнята службою доставки», якщо тільки SPX не повідомляє, що продавець не підготував замовлення («Етикетку створено»). Немає очікуваної дати доставки, ваги, пункту самовивозу чи партнера доставки. За спільним посиланням рядок доставки показує лише «Доставлена», без імені того, хто прийняв посилку. Замовлення, його ключове слово, PIN для Agência та повернення коштів залишаються в застосунку Shopee.

Поки SPX ще не знає номера, Peek показує «Чекаємо на SPX Express Brazil» і продовжує перевіряти. Якщо через два дні SPX досі не знає його й жодне інше джерело не відповіло, Peek повідомляє про це й додає, що посилка з-за кордону може з’явитися лише через кілька днів. В обліковому записі Peek номер потім перевіряється знову лише через 3 і 7 днів після додавання, а після 14 днів більше не перевіряється, хіба що посилку оновлять вручну або відкриють посилання на неї. Якщо посилка ще в дорозі й 4 дні немає нового сканування, Peek показує «Підтримка SPX Express Brazil», що відкриває сторінку годин роботи служби підтримки Shopee.

Поки ви тримаєте посилку відкритою або в день її доставки з увімкненими сповіщеннями, Peek перевіряє до кожних 10 хвилин, або кожні 2 хвилини з 6:00 за місцевим часом у день, коли SPX сканує посилку як передану на доставку, поки відповідає власний трекер SPX; в інший час — щогодини. У день доставки після кількох годин без новин Peek перевіряє рідше. Лише через сервіси відстеження — щогодини, кожні 3 години після тихої доби та до кожних 15 хвилин у цей день, поки посилка відкрита або сповіщення увімкнені. Після двох днів без новин (12 годин, поки посилка ще показує «Етикетку створено» або «Прийнята службою доставки») Peek перевіряє щогодини, а кожні 6 годин — після семи днів без новин зі статусом «Етикетку створено». Якщо сповіщення для посилки вимкнено і протягом останньої години ніхто не відкривав Peek чи посилання на неї, Peek перевіряє її кожні 6 годин, навіть коли посилку передано на доставку. Він може сповіщати вас у режимах «Кожна відмітка», «Важливі етапи» або «Лише доставка». Він не може зв’язатися з SPX чи Shopee за вас.

## Запитання про відстеження SPX Express Brazil

### Чи SPX Express — це те саме, що й Shopee у Бразилії?

Так, це власна офіційна логістична мережа Shopee у Бразилії, якою керує SPX Express Brasil Ltda. через понад 100 логістичних вузлів і 11 розподільчих центрів.

### Як відстежити трек-номер BR посилки SPX Express?

Відкрийте застосунок Shopee («Eu» > «Minhas Compras» > ваше замовлення > «Status de Envio»), введіть трек-номер `BR` на spx.com.br або вставте його в Peek вище.

### Що означає «Pedido em rota de entrega para seu endereço»?

Посилка виїхала на доставку за вашою адресою, і SPX радить очікувати її в найближчі кілька годин. Якщо до замовлення прив’язане ключове слово доставки (palavra-chave), підготуйте його для водія.

### Скільки часу триває доставка SPX Express і скільки спроб вона робить?

Shopee вказує від 1 до 25 робочих днів від моменту забору для замовлень у межах Бразилії та зазвичай від 30 до 50 календарних днів для міжнародних замовлень. Партнери роблять 3 спроби доставки перед поверненням посилки з автоматичним поверненням коштів; пункти видачі Agência Shopee зберігають посилки 7 робочих днів.

### Чи можна зв’язатися з SPX Express Brazil напряму?

Shopee каже, що ні: усіма питаннями відстеження, доставки та повернення коштів займається Shopee через Chat Shopee (з понеділка по п’ятницю з 8:00 до 22:00, у вихідні з 8:00 до 20:00 за часом Бразиліа) або через форму запиту служби підтримки.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – інтегрована логістика Shopee в Бразилії, вузли й розподільчі центри, поле відстеження, пошук Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – відстеження в застосунку Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – карта агентств, «Retirar um pacote»
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – власна офіційна логістика Shopee у Бразилії
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – назва, забір, розподільчий центр, партнери
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – види доставки, відстеження в застосунку, немає прямого контакту з перевізником, 3 спроби
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – коди Correios
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – автоматичне надання трек-номера
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – орієнтовна дата, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – номер замовлення
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – доставка продавця та посилання для відстеження
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios для міжнародних замовлень
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios або Anjun Courier, документи, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1–25 робочих днів, 30–50 днів
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – без планування, спроби, автоматичне повернення коштів
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – зміна адреси
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – ключове слово, 3 спроби, повернення коштів
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – довірена особа
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – відмова від чужої доставки
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, сповіщення, PIN, кінцевий термін
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN і трек-номер, 7 робочих днів, SPX забирає назад, без перемикання, перенаправлення
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – не щоденні оновлення, дні у вантажівці між штатами, 5 днів після орієнтовної дати
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – зміни маршруту
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – причини, запитати продавця
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – кроки повернення коштів, 2 дні для продавця
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – перевірки, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 днів після доставки
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, години роботи
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – години роботи, форма запиту
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – скарга на водія
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – офіційні канали, доставка оплачується в застосунку
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – неврегульований CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – ті самі кроки повернення коштів, імпортні податки не повертаються
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – ставки з 12 травня 2026 року, ICMS, оплата, шахрайство
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – податки при оформленні
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – сертифікація Shopee
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 днів, рівень облікового запису gov.br
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – рядки статусів SPX, формати номерів, посилання, що показує Peek
:::
