---
title: Shouwu відстеження: номери SWECN…YQ, статуси й доставка
description: Відстежуйте посилку Shouwu International (守务国际) з Китаю: як виглядає номер SWECN…YQ, що означають статуси і хто доставляє посилку.
slug: shouwu-vidstezhennia
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, також SWE) — шанхайська логістична компанія, яка відправляє посилки інтернет-продавців із Китаю до Європи та Сполучених Штатів, де їх доставляє місцева пошта або кур’єр. Якщо магазин надіслав ваше замовлення через Shouwu, номер починається із SWECN і закінчується на YQ: вставте його в поле вище або у трекер Shouwu на [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Магазин надає номер разом із даними про відправлення замовлення.

## Трек-номер Shouwu: як він виглядає

Накладні Shouwu складаються із SWECN, дванадцяти цифр і YQ — разом 19 символів. Із вигаданими цифрами:

| Номер | Що це |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, дванадцять цифр і YQ: накладна Shouwu. |
| `SWECN48291057364YQ` | Лише одинадцять цифр: не формат Shouwu. Перевірте, чи не пропущено цифру. |
| `JSEAA4829105736YQ` | Також закінчується на YQ, але починається із JSE: номер [JS Express](carrier:js-express). |

Інші китайські експедитори також закінчують свої накладні на YQ, із власними початковими літерами та, в каталозі Peek, здебільшого з десятьма цифрами. SWECN і дванадцять цифр вирізняють Shouwu. Пробіли, дефіси та малі літери в Peek не мають значення.

**Де його знайти.** Якщо його немає в листі магазину про відправлення або на сторінці замовлення, див. [як знайти свій трек-номер](guide:find-tracking-number).

**Замість нього ви можете отримати номер кур’єра.** Shouwu дозволяє продавцю обрати, який номер передавати далі: власний номер Shouwu, що відстежує посилку від початку до кінця, або номер кур’єра, який доставляє у вашій країні. Тож посилка Shouwu може надійти до вас під номером [Royal Mail](carrier:royal-mail), Yodel або [Evri](carrier:evri) у Великій Британії, або під номером [USPS](carrier:usps) у США. Вставте його все одно: Peek підтримує понад 4 500 перевізників.

**Посилання для відстеження.** Кнопка «Copy Link» у Shouwu дає посилання на її трекер із `?q=` та номером. Воно відкриває цю посилку, і ви можете вставити в Peek усе посилання. Трекер Shouwu приймає до 40 номерів за раз, по одному в рядку.

## Пояснення статусів відстеження Shouwu

Трекер Shouwu працює англійською мовою під китайським заголовком. Для кожної посилки він показує статус і країну призначення, а далі час і текст кожного сканування, але без місця.

| Статус Shouwu | Що це означає для вас | Що показує Peek |
| --- | --- | --- |
| `Not Found` | У Shouwu поки немає нічого за цим номером: «We seem can't identify the number.» | «Waiting for Shouwu International» |
| `Preparing` | Shouwu пояснює це як посилку, передану на її склад у Китаї або таку, що там зважується й запечатується. Може з’явитися ще до першого сканування. | «Label created», потім «Received by carrier» після забору партнером або сканування на складі |
| `In Transit` | Усе від передачі перевізнику до митниці та шляху всередині вашої країни. | «In transit» або етап найновішого сканування, як-от «At customs»; «Label created», доки є лише дані замовлення та `Carrier received the shipment` |
| `Undelivered` | Спроба доставки не вдалася. | «Delivery attempted», або «Ready for pickup» чи «Returned to sender», якщо про це свідчить найновіше сканування |
| `Delivered` | Доставлено адресату. | «Delivered» |

Shouwu називає свої статуси «auto-judged by the system» та «only for information reference use». Сканування розповідають більше:

| Shouwu пише | Що це означає для вас | Що показує Peek |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Продавець оформив відправлення. У Shouwu посилки ще немає. | «Label created» |
| `Carrier received the shipment` | Shouwu додає це через дві години після даних замовлення, за кілька днів до першого сканування на складі: посилки ще ні в кого немає. | «Label created» |
| `Picked up by Shipping Partner` | Транспортний партнер Shouwu забрав посилку у продавця: перше сканування після даних замовлення. | «Received by carrier» |
| `Arrival processing center` | Склад Shouwu в Китаї прийняв посилку. | «Received by carrier» |
| `Package processing completed` | Склад завершив обробку перед рейсом. | «Received by carrier» |
| `Shipment started the customs clearance process at origin` | Почалося експортне митне оформлення в Китаї — звичайний крок перед вильотом. Митниця не затримує посилку. | «In transit» |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Відправлено з транзитного складу до аеропорту, де триває китайське експортне оформлення: це не митниця вашої країни. | «In transit» |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Китай випустив посилку на експорт; нічого не затримано. | «In transit» |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | В аеропорту вильоту після експортного оформлення, завантажується на рейс. | «In transit» |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | В аеропорту Шанхая, потім вилетіла з Китаю. | «In transit» |
| `The ship has already set sail` | На морській лінії: судно вирушило з Китаю після експортного оформлення і до прибуття в закордонний порт. | «In transit» |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Прибула до вашої країни. | «In transit» |
| `NOA received` | Агент у вашій країні отримав повідомлення авіакомпанії про прибуття; далі йде митниця. | «In transit» |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Митниця вашої країни оформлює посилку. | «At customs» |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Митниця вашої країни її пропустила. | «In transit» |
| `Scheduled For Delivery` | Рядок Shouwu після імпортного оформлення, за кілька днів до депо та маршруту кур’єра: доставка запланована, але ще не почалася. | «In transit» |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Передано кур’єру, який доставляє у вашій країні, а не доставлено вам («deliverey» — правопис Shouwu). | «In transit» |
| `Your consignment has been picked up` | Кур’єр забрав її із закордонного депо Shouwu після митниці: це не забір у продавця (той позначається `Picked up by Shipping Partner` на початку) і не отримання вами. | «In transit» |
| `Picked up` | У США FedEx забрав посилку з депо Shouwu після імпортного оформлення (у рядку вказано місто й поштовий індекс). Це не забір у продавця (`Picked up by Shipping Partner`) і не отримання вами. | «In transit» |
| `Arrived at FedEx location`, `Departed FedEx location` | Власні сканування FedEx на її об’єктах у США після того, як вона забрала посилку з депо Shouwu. | «In transit» |
| `The shipment has been processed in the destination parcel center` | DHL відсортувала її в посилковому центрі, що обслуговує вашу адресу, перед виїздом на доставку. | «In transit» |
| `Mis routed` | Кур’єр у Німеччині відправив посилку не до того об’єкта й перенаправляє її далі: це затримка, а не зупинка. Доставка все ще може відбутися того ж дня. | «In transit» |
| `Out for delivery` | На маршруті доставки місцевого кур’єра. | «Out for delivery» |
| `Abnormal delivery` | Маршрут не доставив посилку. Причина кур’єра йде окремим скануванням у кутових дужках, наприклад `<Incorrect address.>`. | «Delivery attempted» |
| `The recipient is unknown` | Маршрут DHL у Німеччині не знайшов такого отримувача за адресою; посилка повертається. | «Delivery attempted» |
| `Shipment will be returned to origin-Bad address` | DHL відправляє посилку назад, бо не змогла знайти адресу: вона на зворотному шляху, ще не у відправника. Запитайте продавця. | «Needs attention» |
| `Delivered by post man`, `This parcel has been delivered` | Місцева пошта або кур’єр доставив її. | «Delivered», щойно статус Shouwu покаже `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL доставила її зі свого посилкового центру прямо на бізнес-адресу. Якщо DHL відправила посилку назад, той самий рядок означає, що повернення дійшло до відправника. | «Delivered», або «Returned to sender» після повернення |

Коли в Італії доставляє iMile, історія Shouwu передає рядки iMile із центром у дужках 【】 (у вас може бути вказаний інший центр, ніж Milan center або ROM 10):

| Shouwu пише | Що це означає для вас | Що показує Peek |
| --- | --- | --- |
| `【Milan center】Received.` | Центр iMile отримав посилку. | «In transit» |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Відправлено на станцію доставки iMile, а потім прибуло туди. | «In transit» |
| `【ROM 10】Shipment out for delivery.` | На маршруті доставки iMile. | «Out for delivery» |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Водій не застав вас удома, і посилка повернулася на станцію доставки. | «Delivery attempted» |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Після двох невдалих спроб станція відправляє її назад до центру iMile. | «In transit» |
| `Back to Sender for reason: wrong recipient address or address related problem` | Після невдалих спроб iMile повертає посилку, тут через адресу (після двокрапки може бути інша причина): вона в дорозі назад, ще не у відправника. Запитайте продавця. | «Needs attention» |
| `【Milan Transit Center】Order Closed.` | iMile закриває замовлення на доставку без вручення; запитайте продавця. | «Needs attention» |

**Коли доставляє DPD.** На лінії, яку обслуговує [DPD](carrier:dpd-de), історія Shouwu продовжується формулюваннями DPD, кожне з яких закінчується крапкою: `In transit.`, потім `At parcel delivery centre.` — депо DPD, яке виконує доставку, перед маршрутом і знову після пропущеної спроби («In transit») — та `Out for delivery.` («Out for delivery»). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` — це маршрут, який не вдався через хибну адресу: посилка повертається на депо DPD, а не до відправника («Delivery attempted»).

**Рядки китайською.** Деякі посилки також отримують рядки, які Shouwu пише китайською і які Peek показує як написано. `货物电子信息已经收到` (отримано електронні дані товарів) приходить із даними замовлення: «Label created». Далі всі — «In transit»: `申报过港中` після коду партії (партію задекларовано для дороги до Гонконгу), `已到港，安排航班中` (у порту відправлення, очікує на рейс), `预计23号的航班` (заброньований рейс, тут на 23-тє число; із `二程` попереду для другого етапу), `航班已飞` і `二程航班已飞` (рейс або рейс другого етапу вилетів) та `已落地` (приземлився). `已落地，清关提货中` (приземлився, триває оформлення та забір в авіакомпанії) — це «At customs»; `清关完成` (оформлено) і `已交仓扫描` (відскановано на депо місцевого кур’єра) — знову «In transit».

**Час зміщений на кілька годин.** Система Shouwu записує місцевий час кожного сканування так, ніби це пекінський час — зокрема й для закордонних сканувань — а її трекер показує це у вашому часовому поясі. Через це сканування у Великій Британії чи США виглядає на кілька годин раніше, а переліт здається на кілька годин коротшим. Орієнтуйтеся на порядок рядків. Peek визначає часовий пояс кожного сканування за місцем або етапом, на якому була посилка, і показує час у часовому поясі вашого пристрою; на peektracker.com та в застосунках для iPhone і Android історія завершується рядком «Times are in your time zone:» і його назвою.

## Хто доставляє посилки Shouwu

Shouwu заявляє, що працює безпосередньо з USPS, Royal Mail, La Poste, DHL, DPD та Hermes. Її сторінки ліній китайською мовою вказують кур’єрів за країнами:

- **Велика Британія.** Британські лінії охоплюють усю Велику Британію. Кур’єри останньої милі — Royal Mail, Yodel та Evri (там написано ERVI); лінія для товарів із батареями йде переважно через Royal Mail.
- **Сполучені Штати.** Американські лінії охоплюють усю країну, доставка переважно USPS; в історіях, які читав Peek, там також доставляє [FedEx](carrier:fedex).
- **Європейський Союз.** Shouwu також має лінії до Німеччини, де залежно від лінії переважно доставляють [DHL](carrier:dhl), [Hermes](carrier:hermes-de) або [DPD](carrier:dpd-de), Франції (переважно [Colissimo](carrier:la-poste)), Нідерландів (переважно DHL), Швеції (переважно [Early Bird](carrier:early-bird)) та Італії (економлінія на 10–12 робочих днів із доставкою UniUni та [Poste Italiane](carrier:poste-italiane); в історіях, які читав Peek, там із наведеними вище рядками також доставляє [iMile](carrier:imile)). Тут продавець теж може передати номер кур’єра.
- **Ірландія, Канада та Австралія.** Shouwu не зазначає для них лінії та не називає кур’єра. Запитайте продавця, хто доставляє.

Трекер Shouwu не повідомляє назву чи номер кур’єра, крім того, що може містити текст сканування.

**Пропущені доставки.** Спроби, повідомлення та пункти видачі залежать від правил кур’єра. Під `Undelivered` трекер Shouwu радить негайно зв’язатися з перевізником для нової доставки або забрати посилку до завершення строку, інакше «might be returned to the sender». Умови британських і американських ліній Shouwu китайською вказують, що недоставлену посилку не повертають до Китаю, а за замовчуванням знищують. У будь-якому разі швидко реагуйте на повідомлення. Див. [пропущена доставка](guide:missed-delivery) та [незабрані посилки](guide:uncollected-parcel).

## Посилка Shouwu не приходить або відстеження зупинилося

**`Not Found`.** Shouwu називає чотири причини: вона ще не прийняла посилку, ще не відсканувала її, номер неправильний або посилку відправили так давно, що дані відстеження зникли. За її словами, обробка зазвичай триває кілька днів. Peek показує «Waiting for Shouwu International» і продовжує перевіряти. Якщо через два дні Shouwu досі не знає номер і ніщо інше за ним не відповіло, Peek показує «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.» Перевірте номер символ за символом; якщо за кілька днів нічого не з’явиться, запитайте продавця.

**Застрягла на `Preparing`, `Shipment information received` або `Carrier received the shipment`.** У Shouwu ще немає посилки або її ще не відправили зі складу. Запитайте продавця, коли її передали.

**Застрягла на митниці.** Після `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` або `已落地，清关提货中` вона чекає на митницю вашої країни. На лініях до ЄС товари, куплені онлайн за межами ЄС, тепер підлягають миту €3 за вид товару в посилках вартістю до €150 (з 1 липня 2026 року) та збору ЄС за обробку €2 за вид товару за будь-якої вартості (з 1 листопада 2026 року); сторінки ліній Shouwu не зазначають, хто їх сплачує. Якщо з вас вимагають імпортні платежі, див. [посилки, затримані на митниці](guide:customs).

**Нічого після `Delivery to local courier`.** Посилка у кур’єра, але трекер Shouwu не показує номер кур’єра. Попросіть у продавця номер кур’єра і вставте його в Peek. Докладніше у [чому відстеження перестає оновлюватися](guide:tracking-not-updating) та [відстеження посилки з Китаю](guide:tracking-from-china).

**Доставлено, але нічого не прийшло.** Умови ліній Shouwu кажуть, що коли сайт кур’єра показує доставку, яка не надійшла, Shouwu допомагає з перевіркою, але нічого не виплачує. Тож звертайтеся спершу до кур’єра, а потім до продавця. У США USPS приймає запит на пошук Missing Mail від відправника або отримувача через 7 днів після відправлення. Див. [доставлено, але не отримано](guide:delivered-not-received).

**Загублена або пошкоджена.** Клієнтом Shouwu є продавець, і за умовами ліній Shouwu він має подати претензію протягом 30 днів від відправлення посилки компанією Shouwu. За посилку без сканування про доставку після прийняття складом Shouwu компанія виплачує задекларовану вартість плюс вартість доставки, щонайбільше 200 юанів за відправлення, і нічого за пошкодження під час перевезення. Тому просіть у магазину або маркетплейсу повернення коштів або нову посилку і не зволікайте. Див. [загублені посилки](guide:lost-parcel).

## Контактний номер і служба підтримки Shouwu

Станом на 30 жовтня 2026 року сайт Shouwu, www.sedel.com, працює китайською і створений для продавців, які оформлюють відправлення. На ньому вказані мобільні номери головного офісу в Шанхаї та п’яти філій, посилання на чат QQ і коди WeChat. Немає електронної пошти, форми звернення, контактів англійською і нічого для отримувачів. Трекер взагалі не наводить контактів.

Щодо замовлення звертайтеся до продавця: він оформив посилку в Shouwu і подає претензії. Щодо самої доставки звертайтеся до кур’єра у вашій країні.

## Відстежуйте посилку Shouwu у Peek

[Peek](/) розпізнає номер Shouwu за його формою: SWECN, дванадцять цифр і YQ, яку не використовує жоден інший перевізник у каталозі, та перевіряє за ним трекер Shouwu. Обліковий запис, поштовий індекс або номер телефону не потрібні.

Peek бере етап посилки зі статусу Shouwu, як у таблицях вище, і показує країну призначення та кожне сканування з його місцем, яке сторінка Shouwu пропускає. Місце, що містить цифру, як-от поштовий індекс, відкидається. Shouwu не дає оцінки доставки, тому Peek не показує очікуваної дати доставки.

Без зазначеного кур’єра Peek не показує рядок «Delivery with» і не передає посилку кур’єру, навіть коли історія відтворює рядки iMile. Якщо ви маєте номер кур’єра, додайте його в Peek як окрему посилку.

Доки посилка відкрита у вас, або в день її доставки з увімкненими сповіщеннями, Peek перевіряє до кожних 10 хвилин, а з 6:00 за місцевим часом у день виїзду посилки на доставку — до кожних 2 хвилин, доки відповідає власний трекер Shouwu; інакше щогодини. Через сервіси відстеження перевірка відбувається щогодини, кожні 3 години після тихого дня і до кожних 15 хвилин у день доставки за тієї ж умови. Після двох днів без новин (12 годин, доки посилка ще показує «Label created» або «Received by carrier») Peek перевіряє щогодини. Він може сповіщати про кожне сканування, лише важливі кроки (доставка, пункт видачі, митниця, невдалі спроби й повернення) або «Delivery only». Він не може зв’язатися із Shouwu або продавцем замість вас.

## Запитання про відстеження Shouwu

### Що таке Shouwu International (守务国际)?

Шанхайська логістична компанія 上海守务国际物流有限公司, яка відправляє посилки для транскордонних онлайн-продавців. Вона зазначає, що почала 2018 року як авіаційний експедитор, а 2019 року перейшла до ліній електронної комерції в Європу та США.

### Де можна відстежити посилку Shouwu?

У полі вище або на англомовному трекері Shouwu за адресою admin.shshouwu.com. Вводьте повний номер SWECN…YQ.

### Хто доставляє посилки Shouwu у Великій Британії та США?

Місцева пошта або кур’єр: сторінки ліній Shouwu називають Royal Mail, Yodel та Evri у Великій Британії та переважно USPS у США. Для Ірландії, Канади й Австралії вона не називає нікого, тож запитайте продавця.

### Скільки часу займає доставка із Shouwu?

Це залежить від лінії, яку обрав продавець. Орієнтовні строки Shouwu становлять 5–8 робочих днів на стандартній лінії до Великої Британії, 10–12 на британській економлінії, 6–8 на стандартній до США та 8–12 на американській економлінії. У ЄС це 4–7 робочих днів до Німеччини й Франції, 4–8 до Нідерландів і Швеції та 10–12 до Італії.

### До кого звертатися щодо загубленої посилки Shouwu?

До продавця, у якого ви робили замовлення: він оформив посилку в Shouwu і може подати претензію протягом 30 днів від відправлення. Shouwu не публікує контактів для отримувачів.

:::sources
- [Shouwu International: 守务国际包裹追踪 (відстеження посилок)](https://admin.shshouwu.com/track.html) – англомовний трекер, 40 номерів, статуси та їх пояснення, сканування без місць, «Copy Link», «Not Found»
- [Shouwu International: 首页 (головна сторінка)](http://www.sedel.com/) – список контактів, чат QQ, назва компанії
- [Shouwu International: 关于我们 (про нас)](http://www.sedel.com/about-us.html) – 2018 і 2019, прямі партнери
- [Shouwu International: 主营线路 (основні лінії)](http://www.sedel.com/main-route.html) – лінії за країнами
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, вибір номера, 5–8 робочих днів, без повернення в Китай, претензії
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10–12 робочих днів
- [Shouwu International: 英国带电 (UK, батареї)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – переважно Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – переважно USPS, 6–8 робочих днів, без повернення в Китай, претензії
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8–12 робочих днів
- [Shouwu International: 德国标快 (Німеччина standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – переважно DHL, вибір номера, 4–7 робочих днів, претензії
- [Shouwu International: 德国经济 (Німеччина economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – переважно Hermes, 4–7 робочих днів
- [Shouwu International: 德国带电 (Німеччина, батареї)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – переважно DPD, 4–7 робочих днів
- [Shouwu International: 法国标快 (Франція standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – переважно Colissimo, 4–7 робочих днів
- [Shouwu International: 荷兰标快 (Нідерланди standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – переважно DHL, 4–8 робочих днів
- [Shouwu International: 瑞典经济 (Швеція economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – переважно EarlyBird, 4–8 робочих днів
- [Shouwu International: 意大利经济 (Італія economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni та Poste Italiane, вибір номера, 10–12 робочих днів
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – мито €3 з 1 липня 2026 року, збір за обробку €2 з 1 листопада 2026 року
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – відправники або отримувачі, від 7 днів
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – форма номера, трекер і посилання, статуси, тексти сканувань і етапи (рядки експортного та імпортного оформлення, завантаження в аеропорту і передачі прочитані з 9 листопада, забір партнером у продавця, забір FedEx зі складу в США і відплиття судна з Китаю з 14 листопада, власні сканування FedEx і доставка DHL бізнес-клієнту з 15 листопада), рядки iMile в Італії (також повернення відправнику), рядки DPD, часові пояси, місця, що показує Peek
:::
