---
title: Відстеження Amazon Logistics: коди TBA, Locker і чат
description: Відстежуйте замовлення Amazon Logistics у Your Orders: номери TBA і UK/DE/FR, карта Amazon Map Tracking, 3 дні в Amazon Locker, гарантія A-to-z та контакти.
slug: amazon-logistics-vidstezhennia
published: 2026-11-27
updated: 2026-12-23
---

Amazon Logistics — власна мережа доставки останньої милі Amazon, яка через Delivery Service Partners і водіїв Amazon Flex доставляє замовлення Amazon до ваших дверей. Відстежуйте замовлення в обліковому записі в розділі Your Orders (через Returns & Orders на сайті або значок профілю в застосунку Amazon) і виберіть Track Package — там також вмикається жива карта Amazon Map Tracking, коли водій залишається за 10 зупинок від вас.

## Трек-номер Amazon Logistics

На Amazon.co.uk натисніть Returns & Orders у правому верхньому куті. У застосунку Amazon торкніться значка профілю внизу: Your Orders показує минулі та майбутні доставки. У мобільному браузері торкніться значка профілю праворуч угорі, потім Track & Manage Your Orders. Виберіть замовлення й натисніть Track Package.

Коли до вас залишається 10 зупинок, Amazon надсилає push-сповіщення, якщо у вас увімкнені алерти доставки. Торкніться його або виберіть Track Package, щоб стежити за посилкою в реальному часі на карті Amazon Map Tracking і бачити наближення водія.

Ось формати, які Peek розпізнає як Amazon Logistics (цифри вигадані):

| Формат (вигаданий) | Що це означає |
| --- | --- |
| `TBA482910573649` | `TBA` і 12 цифр. |
| `TBC482910573649` | `TBC` і 12 цифр. |
| `TBM482910573649` | `TBM` і 12 цифр. |
| `TBAU482910573` | `TBAU` і 9 цифр: номер Amazon в Австралії. |
| `TBR482917364` | `TBR` і 9 цифр: номер Amazon у Бразилії. |
| `UK4829105736` | Код європейської країни і 10 цифр (`UK`, `IE`, `FR`, `DE` та інші). |

Два схожі номери. Номер замовлення на кшталт `408-4829105-7364918` не є трек-номером. А дві інші літери з 10 цифрами, як-от `US4829105736`, не належать до формату Amazon Logistics. Зовсім немає номера? Дивіться [як знайти трек-номер](guide:find-tracking-number) (англійською).

## Що означають статуси Amazon Logistics

Статус в Amazon — це здебільшого просто день. Ось слова зі сторінки, яку відкриває посилання із застосунку Amazon, і те, що показує Peek, коли ви додаєте це посилання:

| Amazon пише | Що це означає для вас | Peek показує |
| --- | --- | --- |
| `Arriving tomorrow`, `Arriving Monday` | Посилка в дорозі або ось-ось вирушить. День орієнтовний і може змінитися. | «У дорозі», а до відправлення «Етикетку створено» |
| `Arriving today` | Має прийти сьогодні. Лише коли Peek показує «Передана кур’єру», Amazon повідомив, що вона в кур’єра. | «У дорозі», потім «Передана кур’єру» |
| `Delivered today` | Для Amazon посилка доставлена. Її немає? Дивіться [позначено як доставлено, але не отримано](guide:delivered-not-received). | «Доставлена» |
| `Delivered`, якщо посилка прямувала до Locker або пункту видачі | Вона вже там і чекає на вас. Заберіть її до кінця терміну зберігання. | «Готова до видачі» |
| `Likely delivered` і день | Amazon більше не може відстежити посилку й лише припускає, що вона дійшла. Якщо її у вас немає, зверніться до Amazon. | Останній відомий етап |
| `Delivery date currently unavailable` | Посилка запізнюється, і нової дати Amazon не називає. Не чекайте, зверніться до Amazon. | «Потребує уваги» |
| `Cancelled` | Посилка повертається до Amazon, наприклад тому, що від неї відмовилися біля дверей. | «Потребує уваги» |

Зазвичай Amazon пише мовою свого сайту: на amazon.de `Ankunft heute` означає `Arriving today`. За посиланням не видно ні відміток сканування, ні місць, щонайбільше проміжок часу доставки. Через кілька тижнів після доставки посилання перестає працювати.

## Доставка Amazon Logistics у поштомати Locker та пункти Counter

У Великій Британії замовлення Amazon можна направити до поштомата Amazon Locker або пункту видачі Amazon Counter замість домашньої адреси.

**Amazon Locker.** Виберіть Locker під час оформлення замовлення: знайдіть його за поштовим індексом, адресою чи орієнтиром або додайте в Your Addresses. Потім Amazon надішле лист із підтвердженням доставки та інструкціями. Щоб відкрити комірку, може знадобитися шестизначний код, штрихкод або застосунок Amazon Shopping, тож візьміть із собою телефон. Щоб посилку забрав хтось інший, перешліть йому цей лист. Не кожен товар підходить для Locker: зокрема, вага має бути менше 4,5 кг, розміри — менше 42 × 35 × 32 см, а товари з віковим обмеженням туди не доставляються. На отримання дається три календарні дні, після чого Amazon автоматично повертає посилку й кошти.

**Amazon Counter.** Це пункти видачі з персоналом у магазинах-партнерах. Під час оформлення виберіть «Find a collect location nearby», щоб побачити Counter та Locker із графіком видачі. Коли посилка прибуде, Amazon повідомить листом. Залежно від магазину можуть знадобитися код отримання, посвідчення особи та/або підпис; код також вказаний у деталях відстеження замовлення. Якщо не забрати посилку вчасно, Amazon автоматично поверне її та кошти.

## Посилка Amazon Logistics не прийшла або затримується

**Затримка чи зникнення.** Після відправлення замовлення вже не можна скасувати, але ви можете відмовитися від посилки при доставці або повернути її після отримання. Що робити далі: [чому відстеження не оновлюється](guide:tracking-not-updating) (англійською) та [позначено як доставлено, але не отримано](guide:delivered-not-received) (англійською).

**Сторонні продавці Marketplace.** Продавець, який відправляє замовлення самостійно, сам відповідає за підтримку; якщо пропозиція мала позначку Prime, Amazon радить звертатися до Amazon Customer Service. Щоб написати продавцю, виберіть View Your Item біля замовлення в Your Orders, потім Contact Seller. Продавці мають відповідати протягом двох робочих днів, а їхні повідомлення з’являються у Message Centre. Якщо ви хочете повернення коштів, а продавець не відповів за 48 годин, більшість замовлень Marketplace покриває гарантія A-to-z Guarantee (своєчасна доставка і стан товару): претензію подають напряму в Amazon. Хто доставляє різні типи замовлень, пояснює гід [відстеження замовлення Amazon](guide:amazon-orders) (англійською).

## Контакти та підтримка клієнтів Amazon Logistics

Питаннями щодо замовлень опікується Amazon Customer Service. На Amazon.co.uk:

- **Сторінки довідки.** Розділ Customer Service відповідає на типові запитання — від відстеження до заміни пошкодженого товару.
- **Живий чат.** На сторінці Customer Service виберіть Something else, потім Contact Us (у застосунку: I need more help) і напишіть «Chat with an associate now».
- **Телефон.** У тому ж чаті напишіть «Request a phone call», введіть свій номер і виберіть «Call me now»: Amazon перетелефонує вам. Оператори працюють щодня з 6:00 до півночі.
- **Соцмережі.** @AmazonHelp відповідає цілодобово 24/7 у Facebook, X та Instagram.
- **На поштоматі Locker.** Прямий номер служби підтримки надрукований на кожному Amazon Locker.

> Якщо повідомлення згадує покупку, якої ви не робили, Amazon радить не відповідати й не переходити за посиланнями: перевірте натомість замовлення в обліковому записі або застосунку. Amazon не вимагає оплату телефоном чи електронною поштою та ніколи не просить купувати подарункові картки. Не телефонуйте за номерами з SMS, листів чи результатів пошуку. Message Centre зберігає кожне звернення Amazon до вас, а інструмент самообслуговування дозволяє поскаржитися на підозрілі повідомлення.

## Відстеження Amazon Logistics у Peek

[Peek](/) не може відстежувати посилку Amazon Logistics за номером: Amazon показує історію та фото доставки лише всередині вашого акаунта, а посилання із застосунку Amazon дає тільки статус і очікуваний день. Якщо вставити один із цих номерів або посилання track.amazon, Peek спершу перевіряє публічний трекер Amazon Shipping. Якщо Amazon відповідає, це посилка Amazon Shipping (покупка поза Amazon, яку Amazon доставляє для продавця), і Peek відстежує її: «Для Amazon Shipping доступне публічне відстеження. Peek стежитиме за оновленнями цієї доставки.» Якщо Amazon більше не віддає історію, запис може залишитися як довідка.

Інакше Peek показує «Peek не може відстежувати цей номер: Amazon показує відстеження лише у вашому акаунті Amazon.» та «У застосунку Amazon відкрийте відстеження посилки, поділіться ним і виберіть Peek або вставте посилання в Peek.», а також кнопку «Відкрити мої замовлення Amazon», яка відкриває історію замовлень на відповідному сайті: amazon.co.uk для `UK`, amazon.ie для `IE`, amazon.com для `TBA`, amazon.ca для `TBC`, amazon.com.mx для `TBM`, amazon.com.au для `TBAU` і amazon.com.br для `TBR`. Якщо перевірка не запускається, натисніть «Перевірити ще раз». На номер замовлення виводиться «Схоже на номер замовлення Amazon».

## Питання про Amazon Logistics

### Як відстежити замовлення Amazon Logistics за кодом TBA або UK?

Відкрийте Your Orders на сайті або в застосунку Amazon, де ви робили замовлення, і виберіть Track Package. Amazon Logistics відстежує номер лише у вашому обліковому записі (або за посиланням, яким ви поділилися із застосунку Amazon і яке Peek може відстежувати); якщо код `TBA` чи код із префіксом країни відповідає на публічному трекері Amazon, це посилка Amazon Shipping з іншого магазину, і Peek відстежує її напряму.

### Що таке Amazon Logistics і чи це те саме, що Amazon?

Amazon Logistics — власна мережа доставки останньої милі Amazon, яка працює через Delivery Service Partners і водіїв Amazon Flex. Для замовлень, відправлених самим Amazon, ви звертаєтеся до Amazon Customer Service, тоді як сторонні продавці, що відправляють самі, надають власну підтримку.

### Скільки Amazon Locker і Amazon Counter зберігають посилку?

Поштомати Amazon Locker зберігають посилку три календарні дні, після чого Amazon автоматично повертає її та відшкодовує оплату. Пункти Amazon Counter також автоматично повертають незабрані посилки та кошти після завершення терміну видачі.

### Скільки триває доставка Amazon Logistics і чи можна бачити карту наживо?

Розділ Your Orders показує день доставки, а коли водієві залишається 10 зупинок, Amazon надсилає push-сповіщення (якщо увімкнено), щоб ви могли стежити за посилкою наживо через Amazon Map Tracking.

### Як зв’язатися з підтримкою Amazon Logistics або повідомити про фейкове SMS?

Скористайтеся сторінкою Customer Service для живого чату («Chat with an associate now») чи зворотного дзвінка («Request a phone call», щодня з 6:00 до півночі) або напишіть @AmazonHelp 24/7. Ніколи не переходьте за посиланнями у несподіваних повідомленнях про покупки — Amazon ніколи не просить оплату телефоном, поштою або подарунковими картками.

:::sources
- [About Amazon UK: Who delivers my Amazon package in the UK?](https://www.aboutamazon.co.uk/news/operations/how-your-package-gets-from-amazons-warehouse-to-your-front-door) – Delivery Service Partners, Amazon Flex, інші кур’єри
- [About Amazon EU: Delivery and Logistics](https://www.aboutamazon.eu/what-we-do/delivery-and-logistics) – остання миля від станцій доставки
- [About Amazon UK: How to track an Amazon package](https://www.aboutamazon.co.uk/news/retail/how-to-track-an-amazon-package) – Your Orders, Track Package, відстеження на карті
- [About Amazon UK: How to use Amazon Locker](https://www.aboutamazon.co.uk/news/operations/how-to-use-amazon-locker) – вибір поштомата Locker, код, умови, три дні, повернення коштів, номер телефону на поштоматах Locker
- [About Amazon UK: What is an Amazon Counter and how does it work?](https://www.aboutamazon.co.uk/news/retail/how-to-use-amazon-counter) – пункти Counter, код отримання, посвідчення особи, товари з віковими обмеженнями
- [About Amazon UK: How to cancel an order on Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-cancel-an-amazon-order) – відправлені замовлення, відмова від доставки
- [About Amazon UK: How to contact a third-party seller on Amazon](https://www.aboutamazon.co.uk/news/small-businesses/how-to-contact-amazon-seller) – пропозиції Prime, два робочі дні, 48 годин, A-to-z Guarantee
- [About Amazon UK: How to contact Amazon UK Customer Service](https://www.aboutamazon.co.uk/news/retail/how-to-contact-amazon-uk-customer-service) – довідкові сторінки, чат, зворотний дзвінок, години роботи телефонної лінії, @AmazonHelp
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – фальшиві повідомлення, Message Centre, куди повідомляти
- [About Amazon EU: Amazon's €25 billion commitment to Ireland](https://www.aboutamazon.eu/news/job-creation-and-investment/amazons-25-billion-commitment-to-ireland-creating-jobs-driving-growth-and-building-infrastructure) – ірландські станції доставки, сім днів на тиждень
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – що Peek розпізнає і перевіряє
:::
