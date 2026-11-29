---
title: Відстеження SEUR: номери, статуси та пункти Pickup
description: Відстеження посилки SEUR в Іспанії: вигляд номера, значення іспанських статусів SEUR, пункти Pickup, пропущені доставки та підтримка SEUR.
slug: seur-vidstezhennia
published: 2026-11-29
updated: 2026-11-29
---

SEUR — іспанський перевізник посилок та експрес-відправлень, частина групи Geopost, яка також керує DPD. Відстежити посилку без облікового запису можна на сторінці відстеження miSEUR на сайті seur.com, за посиланням відстеження SEUR або вставивши номер у поле вище.

## Номер відстеження SEUR: як він виглядає і де його знайти

Номери SEUR зазвичай складаються з 14 або 21 цифри, але працює й 7-значний код:

| Формат (вигаданий) | Що це |
| --- | --- |
| `19999999999980` | 14 цифр |
| `739204815620374815264` | 21 цифра |
| `7392048` | 7 цифр |

Шукайте його в листі від магазину про відправлення або на сторінці замовлення. Зовсім немає номера? Перегляньте [як знайти номер відстеження](guide:find-tracking-number).

Чотирнадцять цифр також підходять для DPD, BRT та інших перевізників, тому перевірте, якого перевізника зазначено в листі від магазину.

## Що означають статуси відстеження SEUR

Сайт відстеження SEUR працює іспанською та англійською мовами. Наведені нижче статуси — іспанською, великими літерами, саме так, як їх пише SEUR і показує Peek, окрім статусів доставлених посилок.

| Статус SEUR | Що це означає для вас |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Відправник створив відправлення. У SEUR посилки ще немає. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Замовлено забір: у SEUR посилки ще немає. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Замовлений забір змінено. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Кур'єр додав забір до свого маршруту на день (*REPATIDOR* — написання SEUR). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Кур'єр не зміг забрати посилку: відправник був зачинений або відсутній. Це не невдала доставка вам: Peek усе ще показує «Label created». |
| `LA RECOGIDA HA SIDO REALIZADA.` | Кур'єр забрав посилку: вона вже у SEUR. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Відправник передав її до пункту SEUR Pickup, звідки SEUR її забере. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR прийняв посилку у вихідному депо, і вона вирушила в дорогу. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | У дорозі до депо, яке доставляє у вашому районі. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | У депо, яке доставляє у вашому районі, але виїзд на доставку ще попереду: посилка ще не на доставці, тому Peek показує «In transit» (*EN ENVÍO* — написання SEUR). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Узгоджено день доставки. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Затримка: доставка може відбутися пізніше, ніж планувалося. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Сьогодні на доставці. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | На доставці — для посилки з іншої країни або до іншої країни. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Пропущено: нікого не було вдома або приміщення було зачинене. Можна перенести доставку. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Не доставлено: адреса доставки неправильна. Peek показує «Delivery attempted». |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Не доставлено: адреса неправильна або застаріла. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Не доставлено: вибраний пункт SEUR Pickup не зміг прийняти посилку. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Готово до видачі в пункті SEUR Pickup. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Доставлено. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Доставлено сусідові. |

Повідомлення про затримку не вказує причину чи тривалість. Посилки, що проходять митницю, також показують митні етапи, зокрема прибуття на митницю та митне оформлення, перед доставкою.

## Доставка SEUR, пункти видачі та пропущені доставки

**Пропущена доставка.** Відстеження показує `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, і ви можете перенести доставку на інший день. Якщо доставку переведено до пункту SEUR Pickup, з'явиться статус `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**Пункти SEUR Pickup і поштомати.** SEUR має тисячі магазинів Pickup і поштоматів; знайти найближчий можна на seur.com. Коли посилка вже там, відстеження показує `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, а після отримання в магазині — `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Якщо обраний пункт Pickup не зміг прийняти посилку, у відстеженні з'являється `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Якщо її не зміг прийняти поштомат, статус `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` означає, що потрібно обрати інший пункт.

## Посилка SEUR затримується, загубилася або пошкоджена

SEUR видає ту саму відповідь «не знайдено» і для надто нового відправлення, яке ще не з'явилося в системі, і для невідомого номера, тому дайте новій посилці трохи часу. Якщо номер усе ще не знаходиться, запитайте відправника, чи передав він посилку. Минув очікуваний день? Перегляньте [що робити, якщо відстеження не оновлюється](guide:tracking-not-updating).

До кого звертатися: якщо ви купували онлайн, почніть із магазину. За правилами ЄС продавець відповідає за пошкодження товару, доки ви його не отримаєте.

Позначено як доставлено, але посилки у вас немає? Якщо у відстеженні зазначено `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, спершу запитайте сусідів; перегляньте [доставлено, але не отримано](guide:delivered-not-received).

## Служба підтримки SEUR

Щоб звернутися до служби підтримки SEUR, перейдіть до розділу підтримки miSEUR на сайті seur.com.

> У лютому 2021 року INCIBE, національний інститут кібербезпеки Іспанії, попередив про шахрайські SMS від імені SEUR: посилання вело на копію сайту SEUR, де просили невелику оплату, щоб викрасти дані картки. Порада інституту: не переходьте за посиланням, вводьте адресу SEUR у браузері вручну для перевірки посилки, а якщо ви вже ввели дані картки — якнайшвидше зверніться до свого банку.

## Відстеження посилок SEUR у Peek

[Peek](/) запитує SEUR напряму щодо 21-значних номерів. Для 14 цифр він одночасно перевіряє ймовірних перевізників, ставлячи SEUR першим для читачів в Іспанії. Ви побачите «Checking tracking services…», а потім «SEUR has this parcel.», якщо посилку знає лише SEUR; інакше натисніть «Change» і виберіть SEUR. Зробіть те саме для 7-значного номера: SEUR використовує їх повторно, тому Peek не запитує SEUR автоматично. Посилання miSEUR або посилання живого відстеження з параметром `tracking=` також працюють, і поштовий індекс не потрібен. 21-значний номер із `000` на позиціях із 13-ї по 15-ту цифру розпізнається як номер [Australia Post](carrier:australia-post): виберіть SEUR за допомогою «Change».

Peek показує статус, історію та вагу. SEUR не передає місце для своїх сканувань, тому на карті нічого не відображається. Статуси залишаються іспанською мовою SEUR; статуси доставлених посилок показуються як «Delivered». Peek не показує кількість пакунків, відправника, отримувача, а також PIN-код і QR-код доставки. Час сканувань SEUR не має надійного часового поясу, тому Peek зчитує його за мадридським часом і показує власну історію SEUR. Багатопакункові відправлення відстежуються лише через інші сервіси відстеження. Ви можете отримувати сповіщення про зміну статусу.

## Питання щодо відстеження SEUR

### Чому не працює відстеження SEUR?

Відправлення може бути надто новим: SEUR дає ту саму відповідь «не знайдено» і для щойно створеного відправлення, і для номера, якого не знає. Якщо це триває й далі, запитайте відправника, чи передав він посилку.

### Що означає повідомлення SEUR про затримку?

SEUR зафіксував затримку, і доставка може відбутися пізніше запланованого; причина та тривалість не зазначаються. Peek залишає посилку на тому самому етапі, на якому вона була до цього повідомлення. Дочекайтеся наступного сканування, а якщо очікуваний день мине — зверніться до SEUR або в магазин.

### Чи SEUR — це те саме, що DPD?

Не зовсім: SEUR — один із брендів доставки групи Geopost поруч із DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR серед брендів доставки групи поруч із DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – експрес-перевезення в Іспанії, магазини Pickup і поштомати
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – продавець відповідає за пошкодження, доки ви не отримаєте товар
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (іспанською)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – попередження за лютий 2021 року: шахрайські SMS, невелика оплата, дані картки, введення адреси вручну, звернення до банку
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – перевірка без облікового запису, відстеження іспанською та англійською, формати номерів, статуси й етапи, відповідь «не знайдено», сторінка підтримки, що зчитує Peek
:::
