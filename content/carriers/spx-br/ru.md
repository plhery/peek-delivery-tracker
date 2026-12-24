---
title: Отслеживание SPX Express Brazil: заказы Shopee и статусы
description: Отследите посылку SPX Express (Shopee Xpress) в Бразилии: номера BR, перевод статусов с португальского, 3 попытки вручения, пункты Agência Shopee и возврат.
slug: spx-br-otslezhivanie
published: 2026-11-29
updated: 2026-12-25
---

SPX Express (Shopee Xpress) — собственная логистическая сеть Shopee в Бразилии, доставляющая заказы Entrega Padrão до двери (до 3 попыток) или в пункт выдачи Agência Shopee (хранение 7 рабочих дней). Отслеживайте трек-номер `BR` в приложении Shopee («Eu» > «Minhas Compras» > «Status de Envio»), на сайте spx.com.br или вставив его в поле выше.

## Трек-номер SPX Express: где его найти

В приложении Shopee перейдите в «Eu» (Я) > «Minhas Compras» (Мои покупки), выберите заказ в разделе «A Caminho» (В пути; в некоторых статьях Shopee он называется «A Receber» — К получению), затем нажмите «Status de Envio» (статус доставки), чтобы увидеть все обновления. Shopee добавляет трек-номер туда автоматически, как только он появляется, вместе с ожидаемой датой доставки.

Вот форматы, которые знает Peek (цифры вымышленные):

| Формат | Что это |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 цифр и последняя цифра. |
| `BR482910573649X` | SPX Express: `BR`, 12 цифр и последняя буква. |
| `BR482910573649XSPXLM48291057` | SPX Express: такой же номер с последующим `SPXLM` и 8 цифрами, как на этикетке маркетплейса. |
| `EA482910576BR` | Две буквы, девять цифр и `BR`: код Correios, а не SPX. |

Номер заказа («ID do pedido») не является трек-номером, но Shopee может запросить его при обращении в службу поддержки.

Не каждый заказ Shopee идёт через SPX. Shopee перечисляет Entrega Padrão (Shopee Xpress), Entrega Correios, чей код также работает на сайте Correios, и Entrega do Vendedor, где продавец доставляет сам и обновляет статус. Для заказов из-за границы Shopee указывает Correios (с локальным трек-номером в приложении) либо своего партнёра Anjun Courier. Тем не менее собственное отслеживание SPX содержит строки и для части международных посылок (ниже).

## Что означают статусы отслеживания SPX

SPX пишет статусы на португальском языке; некоторые строки заканчиваются местом после двоеточия.

| Строка SPX | Что она означает для вас | Peek показывает |
| --- | --- | --- |
| `Pedido em preparação` | «Заказ готовится»: продавец собирает его. | «Этикетка создана» |
| `Pedido postado …` | «Заказ сдан»: продавец оставил его в пункте приёма (spx.com.br добавляет город); оттуда его забирает SPX. | «Принята службой доставки» |
| `Seu pedido foi coletado` | «Ваш заказ забран»: посылка у SPX. | «Принята службой доставки» |
| `Seu pedido chegou ao centro logístico: …` | Поступила в логистический центр. | «В пути» |
| `Seu pedido saiu do centro logístico: …` | Покинула логистический центр. | «В пути» |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Проходит сортировку; SPX обещает новые обновления в течение дня. | «В пути» |
| `Pedido em trânsito` | В пути между центрами. Между штатами или удалёнными городами, по словам Shopee, посылка проводит дни в магистральном грузовике, и следующая строка появляется только после разгрузки и сканирования в распределительном центре вашего штата. | «В пути» |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Передана курьеру для доставки по вашему адресу в ближайшие часы. | «Передана курьеру» |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Доставку не удалось завершить в этот день; SPX обещает повторить попытку по вашему адресу как можно скорее. См. попытки ниже. | «Попытка вручения» |
| `Pedido entregue` | Доставлена. | «Доставлена» |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Возвращается продавцу; более длинная строка просто добавляет «пожалуйста, подождите». | Возвращается отправителю |
| `Pedido devolvido` | Возвращена продавцу. | «Возвращена отправителю» |
| `Pedido descartado` | После неудачной доставки посылку утилизировали: она не доставлена и не возвращена продавцу. Обратитесь в Shopee. | «Требует внимания» |

Часть посылок вместо этого получает строки от собственной службы доставки SPX, начинающиеся с `Seu pacote`, среди которых `Seu pacote foi recebido pelo centro de triagem` (в сортировочном центре), `Seu pacote foi recebido pelo centro de distribuição` (в центре, который доставляет в ваш район), `Seu pacote está sendo entregue pelo entregador` (передана курьеру, если сначала указан её хаб; сама по себе, отправленная в день создания заказа, она читается как в пути) и `Seu pacote foi entregue` (доставлена). Peek показывает для них те же этапы, например «Передана курьеру».

**Посылки из-за границы.** Строки, начинающиеся с `[China]`, — это отметки в Китае, например `[China]O pedido foi liberado na alfândega de exportação` (выпущена экспортной таможней). Далее идут `Pedido chegou no Brasil` (прибыла в Бразилию), `Pedido está na alfândega de importação` (на бразильской импортной таможне), `Pedido em inspeção na alfândega de importação` (на досмотре) и `Import Customs Cleared` на английском: таможня выпустила посылку. Для двух таможенных строк Peek показывает «На таможне», а после `Import Customs Cleared` снова «В пути».

Одна строка означает плохие новости: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Таможня отказала во ввозе, и посылка будет возвращена или конфискована; Peek показывает «Требует внимания». Обратитесь в Shopee: возврат средств за международные заказы проходит по обычным правилам (ниже).

## Доставка SPX: попытки, кодовое слово и Agência Shopee

**Сроки.** Ни вы, ни продавец не можете выбрать дату или время доставки. Shopee указывает от 1 до 25 рабочих дней для заказов от продавцов в Бразилии (от даты забора) и обычно от 30 до 50 календарных дней для международных заказов. Ожидаемая дата указана на странице заказа.

**Попытки.** Партнёры доставки Shopee совершают 3 попытки, прежде чем заказ вернётся продавцу, а за неудачную доставку деньги возвращаются автоматически. Адрес можно изменить только один раз до подтверждения оплаты. После этого Shopee рекомендует дождаться окончания попыток и получить возврат.

**Кодовое слово (palavra-chave).** Некоторые заказы получают случайный пароль, который нужно назвать курьеру у двери; забрать посылку может только тот, кто его знает. Он указан на странице заказа, а также в письме и уведомлении Shopee. Если вас не будет дома, передайте его человеку, которому доверяете — например, соседу или консьержу (porteiro). Никогда не называйте пароль до того, как посылка окажется у вас в руках, и откажитесь от доставки на чужое имя или адрес.

**Самовывоз в Agência Shopee («Retire Fácil»).** Там, где эта опция доступна, её выбирают при оформлении заказа в разделе «Opção de Envio» (способ доставки) > «Ver mais» (показать ещё) > «Retire Fácil» (удобный самовывоз); позже переключиться на доставку домой нельзя. Когда посылка прибывает, Shopee присылает PIN-код в WhatsApp, на почту или в приложение, где на странице заказа также указан последний день хранения. Покажите на стойке PIN и трек-номер; любой человек с обоими данными может забрать посылку за вас. У вас есть 7 рабочих дней, после чего SPX забирает посылку обратно. Если агентство временно недоступно, Shopee может доставить заказ на ваш адрес по умолчанию. Найти агентства помогает [карта SPX](https://spx.com.br/service-point): выберите «Retirar um pacote» (забрать посылку).

## Посылки из-за границы: Remessa Conforme и налоги

Налоговая служба Бразилии (Receita Federal) включает Shopee в перечень площадок, сертифицированных по программе Remessa Conforme (PRC). В сертифицированном магазине импортная пошлина и налог ICMS оплачиваются при оформлении заказа. Проверьте, чтобы налоги отображались на экране оплаты: если их нет, Receita предупреждает, что их начислят при прибытии посылки и вы потеряете льготную ставку пошлины.

Ставки на странице Receita (обновлено 12 июня 2026 года):

- **Импортная пошлина** в сертифицированном магазине для посылки физлицу по декларациям, зарегистрированным с 12 мая 2026 года: 0% при таможенной стоимости (товар, доставка и страховка) до 50 долларов США; свыше 50 долларов — 60% с вычетом суммы, эквивалентной 30 долларам США.
- **ICMS**, налог штата: в настоящее время от 17% до 20% в зависимости от штата, независимо от сертификации магазина.

Shopee предупреждает, что проблемы с номером CPF (ИНН) могут заблокировать международную покупку, а налоги на импорт не возвращаются. Если таможня задерживает заказ, доставляемый Anjun Courier, Shopee запрашивает подтверждение оплаты и цены, копию удостоверения личности и форму стоимости Receita (RCV). Для посылки Correios проверьте наличие требований в трекере Correios. Receita не отправляет платёжные квитанции (boletos), не звонит и не пишет по почте для сбора этих налогов.

## Посылка SPX не обновляется, опаздывает или не получена

**Нет обновлений несколько дней.** Shopee объясняет, что это нормально: отслеживание обновляется только при сканировании посылки в новом центре, поэтому долгие переезды между штатами, выходные и очереди в хабах оставляют статус прежним. Маршрут, который, кажется, уходит в сторону от вас, тоже входит в план. Обычно сразу несколько шагов появляются в момент передачи курьеру. См. [почему отслеживание перестало обновляться](guide:tracking-not-updating).

**Номер не работает.** Посылку могли ещё не забрать, либо номер неверный или ещё не попал в систему. Спросите продавца в чате Shopee; Shopee отмечает, что это не означает утерю посылки.

**Опаздывает.** Дождитесь истечения ожидаемой даты. После этого можно запросить возврат средств: «Eu» > «A Caminho» > заказ > «Pedido de Reembolso» (запрос возврата), причина «Não recebi o pedido» (я не получил заказ). У продавца есть 2 дня на ответ, иначе возврат пройдёт автоматически. По данным Shopee, большинство задержавшихся заказов прибывают в течение 5 дней после ожидаемой даты.

**Показывает «доставлено», но посылки нет.** Проверьте у соседей, родственников и на ресепшене или у консьержа (porteiro), затем запросите возврат в приложении: для Entrega Padrão — в течение 7 дней после доставки. Shopee может поручить перевозчику проверку («acareação»): с вами могут связаться по WhatsApp или почте, либо курьер может вернуться. Подробнее в [отмечено как доставлено, но не получено](guide:delivered-not-received).

**Возврат.** После `Pedido será devolvido ao vendedor` посылка едет обратно. Shopee возвращает деньги за неудачную доставку автоматически; см. [возвращено отправителю](guide:returned-to-sender).

## Контакты SPX Express: обращайтесь через Shopee

Shopee сообщает, что напрямую связаться с перевозчиком по вопросам отслеживания или доставки нельзя: всем занимается сама Shopee по программе Garantia Shopee (гарантия Shopee). Способы связаться с Shopee:

- **Chat Shopee**: в приложении «Eu» > «Central de Ajuda» (Центр помощи), прокрутите до «Atendimento ao Cliente» (Служба поддержки) и выберите «Chat Shopee». С понедельника по пятницу с 8:00 до 22:00, по выходным с 8:00 до 20:00 по времени Бразилиа.
- **Форма обращения**: круглосуточно на [странице часов работы поддержки](https://help.shopee.com.br/portal/4/article/141507). Подготовьте ID заказа.
- **Ненадлежащее поведение курьера**, например требование доплаты: сообщите через Chat Shopee.
- **Проблема не решена?** Shopee Brasil участвует в государственной платформе жалоб [consumidor.gov.br](https://www.consumidor.gov.br). Компании там обязуются ответить в течение 10 дней. Нужна учётная запись gov.br уровня prata (серебро) или ouro (золото).

> Shopee связывается с вами только по официальным каналам — через приложение, подтверждённые аккаунты в соцсетях или письма с домена shopee.com. Доставка всегда оплачивается в приложении: сообщение с просьбой оплатить доставку где-то ещё — мошенничество. См. [мошеннические СМС о доставке](guide:delivery-scam-texts).

## Отслеживание посылки SPX Express в Peek

[Peek](/) сразу определяет SPX Express Brazil по номеру `BR` с 12 цифрами и последней цифрой или буквой. Ссылка отслеживания с spx.com.br (`/track?` или `/detail/` с номером) тоже определяет SPX, даже если в СМС она написана без `https://`. Поиск Peek по SPX принимает только номера `BR`, а не ID заказов Shopee.

Peek читает те же данные отслеживания, что и spx.com.br, и показывает статус, собственные строки SPX (на португальском, часть на английском), место сканирования в центрах, хабах и портах SPX, а также время доставки. Он также показывает некоторые строки, которые сайт SPX скрывает — например `Seu pedido chegou ao último centro logístico` (прибыла в последний логистический центр) или неудачный забор у продавца («Этикетка создана»). Если неудачный забор происходит после `Pedido postado …`, он был в пункте приёма: посылка остаётся там, и Peek показывает «Принята службой доставки», если только SPX не сообщает, что продавец не подготовил заказ («Этикетка создана»). Ожидаемой даты доставки, веса, пункта выдачи или партнёра доставки нет. По общей ссылке в строке доставки отображается только «Доставлена», без имени принявшего. Заказ, кодовое слово, PIN для Agência и возвраты остаются в приложении Shopee.

Пока SPX ещё не знает номер, Peek показывает «Ждём SPX Express Brazil» и продолжает проверять. Если спустя два дня SPX всё ещё не знает его и другие сервисы тоже не ответили, Peek сообщает об этом и добавляет, что посылка из-за рубежа может появиться только через несколько дней. В аккаунте Peek номер затем проверяется снова только через 3 и 7 дней после добавления, а спустя 14 дней больше не проверяется, если только не обновить посылку вручную или не открыть ссылку на неё. Если посылка ещё в пути и 4 дня нет новых отметок, Peek показывает «Поддержка SPX Express Brazil», открывающую страницу часов работы поддержки Shopee.

Пока посылка открыта у вас или в день доставки при включённых уведомлениях, Peek проверяет до одного раза в 10 минут — или каждые 2 минуты с 6:00 по местному времени в день, когда SPX сканирует посылку как переданную курьеру, пока отвечает собственный трекер SPX; в остальное время — раз в час. В день доставки после нескольких часов без новостей Peek проверяет реже. Только через сервисы отслеживания — раз в час, раз в 3 часа после суток без новостей и до одного раза в 15 минут в этот день, пока посылка открыта или включены уведомления. После двух дней без новостей (12 часов, пока посылка ещё показывает «Этикетка создана» или «Принята службой доставки») Peek проверяет раз в час, а после семи дней без новостей в статусе «Этикетка создана» — раз в 6 часов. Если уведомления для посылки отключены и за последний час никто не открывал Peek или ссылку на неё, Peek проверяет её каждые 6 часов, даже когда она передана на доставку. Он может уведомлять вас с настройками «Каждая отметка», «Важные этапы» или «Только доставка». Peek не может связаться с SPX или Shopee за вас.

## Вопросы об отслеживании SPX Express Brazil

### SPX Express — это то же самое, что Shopee в Бразилии?

Да, это собственная официальная логистическая сеть Shopee в Бразилии, которой управляет SPX Express Brasil Ltda. с более чем 100 логистическими хабами и 11 распределительными центрами.

### Как отследить посылку SPX Express по номеру BR?

Откройте приложение Shopee («Eu» > «Minhas Compras» > ваш заказ > «Status de Envio»), введите трек-номер `BR` на spx.com.br или вставьте его в Peek выше.

### Что означает «Pedido em rota de entrega para seu endereço»?

Посылка передана курьеру для доставки по вашему адресу, и SPX просит ожидать её в ближайшие часы. Если у заказа есть кодовое слово (palavra-chave), подготовьте его для курьера.

### Сколько идёт доставка SPX Express и сколько делается попыток?

Shopee указывает от 1 до 25 рабочих дней от забора для заказов внутри Бразилии и обычно от 30 до 50 календарных дней для международных заказов. Партнёры делают 3 попытки доставки, после чего возвращают посылку с автоматическим возвратом денег; пункты Agência Shopee хранят посылки 7 рабочих дней.

### Можно ли связаться с SPX Express Brazil напрямую?

По правилам Shopee — нет: все вопросы по отслеживанию, доставке и возвратам решаются через Chat Shopee (пн–пт 8:00–22:00, сб–вс 8:00–20:00 по времени Бразилиа) или форму обращения в службу поддержки.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – интегрированная логистика Shopee в Бразилии, хабы и распределительные центры, форма отслеживания, поиск Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – отслеживание в приложении Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – карта агентств, «Retirar um pacote»
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – собственная официальная логистика Shopee в Бразилии
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – название, забор, распределительный центр, партнёры
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – виды доставки, отслеживание в приложении, отсутствие прямого контакта с перевозчиком, 3 попытки
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – коды Correios
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – автоматическая передача трек-номера
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – ожидаемая дата, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ID заказа
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – доставка продавцом и ссылка отслеживания
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios для заказов из-за границы
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios или Anjun Courier, документы, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1–25 рабочих дней, 30–50 дней
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – без выбора времени, попытки, автоматический возврат
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – изменение адреса
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – кодовое слово, 3 попытки, возврат
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – доверенное лицо
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – отказ от ошибочной доставки
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, уведомления, PIN, срок
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN и трек-номер, 7 рабочих дней, возврат SPX, без переключения, перенаправление
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – без ежедневных обновлений, дни в грузовике между штатами, 5 дней после ожидаемой даты
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – изменения маршрута
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – причины, спросить продавца
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – шаги возврата, 2 дня продавцу
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – проверки, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 дней после доставки
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, часы работы
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – часы работы, форма обращения
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – жалоба на курьера
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – официальные каналы, оплата доставки в приложении
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – проблемы с CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – те же шаги возврата, импортные налоги не возвращаются
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – ставки с 12 мая 2026, ICMS, оплата, мошенничество
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – налоги при оформлении
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – сертификация Shopee
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 дней, уровень аккаунта gov.br
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – статусы SPX, форматы номеров, ссылки, что показывает Peek
:::
