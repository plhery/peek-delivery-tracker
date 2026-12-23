---
title: Отслеживание Amazon Logistics: номера TBA, Locker и чат
description: Как отследить заказ Amazon Logistics в разделе заказов: номера TBA и UK/DE/FR, карта Amazon Map Tracking, хранение 3 дня в Locker, гарантия A-to-z и контакты.
slug: amazon-logistics-otslezhivanie
published: 2026-11-27
updated: 2026-12-23
---

Amazon Logistics — собственная сеть доставки последней мили Amazon, в которой заказы доставляют до двери партнёры Delivery Service Partners и водители Amazon Flex. Отследить заказ можно в аккаунте в разделе Your Orders (через Returns & Orders на сайте или значок профиля в приложении Amazon), выбрав Track Package — там же включается живая карта Amazon Map Tracking, когда водитель оказывается в 10 остановках от вас.

## Трек-номер Amazon Logistics

На сайте Amazon.co.uk нажмите Returns & Orders в правом верхнем углу. В приложении Amazon коснитесь значка профиля внизу: в Your Orders показаны прошлые и предстоящие доставки. В мобильном браузере нажмите значок профиля в правом верхнем углу, затем Track & Manage Your Orders. Выберите нужный заказ и нажмите Track Package.

Когда до вас остаётся 10 остановок, Amazon отправляет push-уведомление, если у вас включены оповещения о доставке. Нажмите на него или выберите Track Package, чтобы следить за посылкой в реальном времени на карте Amazon Map Tracking и видеть приближение водителя.

Вот форматы, которые Peek распознаёт как Amazon Logistics (цифры вымышленные):

| Формат (вымышленный) | Что это за номер |
| --- | --- |
| `TBA482910573649` | `TBA` и 12 цифр. |
| `TBC482910573649` | `TBC` и 12 цифр. |
| `TBM482910573649` | `TBM` и 12 цифр. |
| `TBAU482910573` | `TBAU` и 9 цифр: номер Amazon в Австралии. |
| `TBR482917364` | `TBR` и 9 цифр: номер Amazon в Бразилии. |
| `UK4829105736` | Код европейской страны и 10 цифр (`UK`, `IE`, `FR`, `DE` и другие). |

Два похожих формата, которые легко перепутать. Номер заказа вроде `408-4829105-7364918` — это не трек-номер. А две другие буквы с 10 цифрами, например `US4829105736`, не относятся к формату Amazon Logistics. Нет номера совсем? См. [как найти трек-номер](guide:find-tracking-number) (на английском).

## Что означают статусы Amazon Logistics

Статус у Amazon — чаще всего просто день. Вот слова со страницы, которую открывает ссылка из приложения Amazon, и то, что показывает Peek, когда вы добавляете эту ссылку:

| Amazon пишет | Что это значит для вас | Peek показывает |
| --- | --- | --- |
| `Arriving tomorrow`, `Arriving Monday` | Посылка в пути или вот-вот отправится. День предварительный и может измениться. | «В пути», а до отправки «Этикетка создана» |
| `Arriving today` | Должна прийти сегодня. Только когда Peek показывает «Передана курьеру», Amazon сообщил, что она у курьера. | «В пути», затем «Передана курьеру» |
| `Delivered today` | Для Amazon посылка доставлена. Её нет? Смотрите [статус «доставлена», но посылка не получена](guide:delivered-not-received). | «Доставлена» |
| `Delivered`, если посылка шла в Locker или пункт выдачи | Она там и ждёт вас. Заберите её до конца срока хранения. | «Готова к выдаче» |
| `Likely delivered` и день | Amazon больше не может отследить посылку и только предполагает, что она дошла. Если её у вас нет, обратитесь в Amazon. | Последний известный этап |
| `Delivery date currently unavailable` | Посылка опаздывает, и новую дату Amazon не называет. Не ждите, обратитесь в Amazon. | «Требует внимания» |
| `Cancelled` | Посылка возвращается в Amazon, например потому, что от неё отказались у двери. | «Требует внимания» |

Обычно Amazon пишет на языке своего сайта: на amazon.de `Ankunft heute` значит `Arriving today`. По ссылке не видно ни отметок сканирования, ни мест, самое большее — промежуток времени доставки. Через несколько недель после доставки ссылка перестаёт работать.

## Доставка Amazon Logistics в постаматы Locker и пункты Counter

В Великобритании заказ Amazon можно отправить в постамат Amazon Locker или пункт выдачи Amazon Counter вместо домашнего адреса.

**Amazon Locker.** Выберите постамат при оформлении заказа: найдите его по почтовому индексу, адресу или ориентиру либо добавьте заранее в Your Addresses. Затем Amazon пришлёт на почту подтверждение доставки с инструкциями. Чтобы открыть ячейку, может понадобиться шестизначный код, штрихкод или приложение Amazon Shopping, поэтому возьмите телефон с собой. Если посылку заберёт другой человек, просто перешлите ему письмо. Не каждый товар подходит для Locker: среди прочих ограничений вес должен быть меньше 4,5 кг, габариты — меньше 42 × 35 × 32 см, а товары с возрастным ограничением туда не доставляются. На получение даётся три календарных дня, после чего Amazon автоматически возвращает посылку и оформляет возврат средств.

**Amazon Counter.** Это пункты выдачи с персоналом в магазинах-партнёрах. При оформлении выберите «Find a collect location nearby», чтобы увидеть пункты Counter и постаматы Locker вместе с графиком выдачи. Когда посылка прибудет, Amazon напишет на почту. В зависимости от магазина может потребоваться код получения, удостоверение личности и/или подпись; код также есть в информации отслеживания заказа. Если не забрать заказ вовремя, Amazon автоматически вернёт посылку и деньги.

## Посылка Amazon Logistics не пришла или задерживается

**Задержка или пропажа.** После отправки заказ уже нельзя отменить, но можно отказаться от посылки при вручении либо вернуть её после получения. Что делать дальше: [отслеживание не обновляется](guide:tracking-not-updating) (на английском) и [статус «доставлена», но посылка не получена](guide:delivered-not-received) (на английском).

**Сторонние продавцы Marketplace.** Продавец, который отправляет заказ самостоятельно, сам отвечает за поддержку; однако если объявление участвовало в программе Prime, Amazon рекомендует обращаться в Amazon Customer Service. Чтобы написать продавцу, нажмите View Your Item рядом с заказом в Your Orders, затем Contact Seller. Продавцы должны отвечать в течение двух рабочих дней, а их сообщения появляются в Message Centre. Если вам нужен возврат средств, а продавец не ответил за 48 часов, большинство заказов Marketplace защищены гарантией A-to-z Guarantee (она покрывает своевременную доставку и состояние товара) — претензия подаётся напрямую в Amazon. Кто доставляет разные типы заказов, разобрано в руководстве [отслеживание заказа Amazon](guide:amazon-orders) (на английском).

## Контакты и служба поддержки Amazon Logistics

Вопросами по заказам занимается Amazon Customer Service. На Amazon.co.uk доступны:

- **Страницы справки.** Раздел Customer Service отвечает на типовые вопросы — от отслеживания заказа до замены повреждённого товара.
- **Онлайн-чат.** На странице Customer Service выберите Something else, затем Contact Us (в приложении: I need more help) и напишите «Chat with an associate now».
- **Телефон.** В том же чате напишите «Request a phone call», введите свой номер и нажмите «Call me now»: Amazon перезвонит сам. Операторы отвечают ежедневно с 6:00 до полуночи.
- **Социальные сети.** Аккаунт @AmazonHelp отвечает круглосуточно (24/7) в Facebook, X и Instagram.
- **На постамате Locker.** Прямой номер службы поддержки напечатан на каждом постамате Amazon Locker.

> Если в сообщении упоминается покупка, которую вы не совершали, Amazon советует не отвечать и не переходить по ссылкам: вместо этого проверьте раздел заказов в аккаунте или приложении. Amazon не просит оплату по телефону или электронной почте и никогда не просит покупать подарочные карты. Не звоните по номерам из SMS, писем или результатов поиска. В Message Centre сохраняется вся переписка Amazon с вами, а инструмент самообслуживания позволяет пожаловаться на подозрительные сообщения.

## Отслеживание Amazon Logistics в Peek

[Peek](/) не может отслеживать посылку Amazon Logistics по номеру: Amazon показывает историю и фото вручения только внутри вашего аккаунта, а ссылка из приложения Amazon даёт лишь статус и ожидаемый день. Если вставить один из перечисленных номеров или ссылку track.amazon, Peek сначала проверяет открытый трекер Amazon Shipping. Если Amazon отвечает, значит это посылка Amazon Shipping (покупка на стороннем сайте, которую Amazon доставляет для продавца), и Peek берёт её на отслеживание: «У Amazon Shipping есть открытое отслеживание. Peek будет следить за этой доставкой.» Если Amazon больше не отдаёт историю, посылку можно оставить как справку.

В противном случае Peek показывает «Peek не может отслеживать этот номер: Amazon показывает, где посылка, только в вашем аккаунте Amazon.» и «В приложении Amazon откройте отслеживание посылки, поделитесь им и выберите Peek или вставьте ссылку в Peek.», а также кнопку «Открыть мои заказы Amazon», которая открывает историю заказов на сайте, соответствующем коду: amazon.co.uk для `UK`, amazon.ie для `IE`, amazon.com для `TBA`, amazon.ca для `TBC`, amazon.com.mx для `TBM`, amazon.com.au для `TBAU` и amazon.com.br для `TBR`. Если проверку не удалось выполнить, нажмите «Проверить снова». На номер заказа выводится сообщение «Похоже на номер заказа Amazon».

## Вопросы об отслеживании Amazon Logistics

### Как отследить заказ Amazon Logistics с номером TBA или UK?

Откройте Your Orders на сайте или в приложении Amazon, где оформлялся заказ, и нажмите Track Package. Amazon Logistics отслеживает номер только в вашем аккаунте (или по ссылке, которой вы поделились из приложения Amazon — её Peek может отслеживать); если код `TBA` или код с префиксом страны отвечает на открытом трекере Amazon, это посылка Amazon Shipping из другого магазина, и Peek отслеживает её напрямую.

### Что такое Amazon Logistics и это то же самое, что Amazon?

Amazon Logistics — собственная сеть доставки последней мили Amazon, работающая через Delivery Service Partners и водителей Amazon Flex. По заказам, отправленным самим Amazon, вы обращаетесь в Amazon Customer Service, тогда как сторонние продавцы, отправляющие заказы самостоятельно, ведут поддержку сами.

### Сколько посылка хранится в Amazon Locker и Amazon Counter?

В постаматах Amazon Locker посылка хранится три календарных дня, после чего Amazon автоматически возвращает её и оформляет возврат денег. Пункты Amazon Counter также автоматически возвращают невостребованные посылки и деньги по истечении срока хранения.

### Сколько идёт доставка Amazon Logistics и можно ли видеть курьера на карте?

День доставки указан в разделе Your Orders, а когда водителю остаётся 10 остановок, Amazon отправляет push-уведомление (если оповещения включены), позволяющее следить за посылкой в реальном времени на карте Amazon Map Tracking.

### Как связаться с поддержкой Amazon Logistics или сообщить о мошенническом SMS?

Откройте страницу Customer Service для чата («Chat with an associate now») или обратного звонка («Request a phone call», ежедневно с 6:00 до полуночи), либо напишите в @AmazonHelp 24/7. Не переходите по ссылкам из неожиданных сообщений о покупках — Amazon никогда не запрашивает оплату по телефону или почте и не просит покупать подарочные карты.

:::sources
- [About Amazon UK: Who delivers my Amazon package in the UK?](https://www.aboutamazon.co.uk/news/operations/how-your-package-gets-from-amazons-warehouse-to-your-front-door) – Delivery Service Partners, Amazon Flex, другие курьеры
- [About Amazon EU: Delivery and Logistics](https://www.aboutamazon.eu/what-we-do/delivery-and-logistics) – последняя миля от станций доставки
- [About Amazon UK: How to track an Amazon package](https://www.aboutamazon.co.uk/news/retail/how-to-track-an-amazon-package) – Your Orders, Track Package, отслеживание на карте
- [About Amazon UK: How to use Amazon Locker](https://www.aboutamazon.co.uk/news/operations/how-to-use-amazon-locker) – выбор постамата Locker, код, условия, три дня, возврат денег, номер телефона на постаматах Locker
- [About Amazon UK: What is an Amazon Counter and how does it work?](https://www.aboutamazon.co.uk/news/retail/how-to-use-amazon-counter) – пункты Counter, код получения, удостоверение личности, товары с возрастными ограничениями
- [About Amazon UK: How to cancel an order on Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-cancel-an-amazon-order) – отправленные заказы, отказ от доставки
- [About Amazon UK: How to contact a third-party seller on Amazon](https://www.aboutamazon.co.uk/news/small-businesses/how-to-contact-amazon-seller) – объявления Prime, два рабочих дня, 48 часов, A-to-z Guarantee
- [About Amazon UK: How to contact Amazon UK Customer Service](https://www.aboutamazon.co.uk/news/retail/how-to-contact-amazon-uk-customer-service) – справочные страницы, чат, обратный звонок, часы работы телефонной линии, @AmazonHelp
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – поддельные сообщения, Message Centre, куда сообщать
- [About Amazon EU: Amazon's €25 billion commitment to Ireland](https://www.aboutamazon.eu/news/job-creation-and-investment/amazons-25-billion-commitment-to-ireland-creating-jobs-driving-growth-and-building-infrastructure) – ирландские станции доставки, семь дней в неделю
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – что Peek распознаёт и проверяет
:::
