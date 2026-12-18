---
title: Відстеження Correos: пошта Іспанії, номери та статуси
description: Відстеження посилки Correos в Іспанії: формат номера, значення іспанських статусів, пропущена доставка, Citypaq, митниця та контакти.
slug: correos-spain-vidstezhennia
published: 2026-12-03
updated: 2026-12-03
---

Correos — це національна пошта Іспанії. Відстежуйте посилку в її англійському [трекері доставки](https://www.correos.es/es/en/tools/tracker/items) або вставте номер у поле вище. Номер надходить електронною поштою, в SMS або на паперовому повідомленні. Ця сторінка стосується Correos в Іспанії, а не в Чилі чи Мексиці; Correos Express — дочірня компанія з власними номерами.

## Формат номера відстеження Correos

Correos не публікує офіційного формату, але її номери зазвичай мають такий вигляд (приклади вигадані):

| Формат | Що це |
| --- | --- |
| `PQ0ABC0000000000000000W` | 23 символи: код посилки. Починається з літери і закінчується контрольною літерою. |
| `PQ0ABC000000000B` | 16 символів: код відправлення. Відправлення може містити кілька посилок, кожна зі своїм 23-символьним кодом. |
| `PR000000000000000C` | PR, 15 цифр і C. |
| `RR000000005ES` | 2 літери, 9 цифр, ES: міжнародний поштовий номер з Іспанії. |

Correos надсилає код електронною поштою, SMS або обома способами та друкує його на повідомленні про прибуття (aviso de llegada); магазини додають його до листа про відправлення. PIN-код Citypaq лише відкриває поштомат: це не номер відстеження.

Номери з 16 або 23 суцільних цифр ніколи не належать Correos: вони можуть належати Correos Express. Загубили номер? Див. [як знайти номер відстеження](guide:find-tracking-number).

## Що означають статуси відстеження Correos

Трекер Correos за замовчуванням працює іспанською мовою, але має й англійську версію. Іспанські статуси нижче подано в тому порядку, в якому їх проходить посилка, кожен з англійським формулюванням Correos.

| Статус Correos | Що це означає для вас |
| --- | --- |
| `Pre-admisión` | Зазвичай перший статус: відправник зареєстрував посилку, але ще не передав її Correos. Англійською рядок виглядає як `Pre-registered`. |
| `Admitido.` | `Accepted`: Correos прийняла посилку в пункті відправлення. |
| `En tránsito` | `In transit`: у дорозі до підрозділу, який її доставить. |
| `Inicio de tramitación aduanera` | `Customs procedures starting`: імпортована посилка прибула на об’єкти Correos, і починається митне оформлення. |
| `Alta en la unidad de reparto` | `Registration in the delivery unit`: у місцевому відділенні доставки, буде доставлена якнайшвидше. |
| `En reparto` | `In delivery`: листоноша вже везе її на маршруті. |
| `Realizado intento de entrega` | Спроба виявилася невдалою, наприклад через те, що нікого не було вдома, і було залишено повідомлення. Англійською спроба без отримувача вдома може виглядати як `Delivery attempt. Absent.` |
| `A disposición del destinatario` | `At recipient’s disposal`: чекає на вас у поштовому відділенні (або в обраному вами Citypaq). |
| `Entregado` | `Delivered`: вручено вам або уповноваженій особі вдома чи в поштовому відділенні. |
| `Entregado al remitente` | `Delivered to the sender`: повернуто. Її не доставлено вам. |

Два статуси часто вводять в оману. Англійською `In delivery` охоплює два різні іспанські статуси: `En reparto` (на маршруті доставки) і `En proceso de entrega` (очікує наступної спроби). Прочитайте рядок із подробицями під ним, щоб зрозуміти, який саме. А `Entregado al remitente` містить слово «доставлено» (Entregado), хоча означає, що посилка повернулася відправнику.

## Пропущена доставка, поштове відділення та Citypaq

Після SMS від Correos про доставку додому посилка прибуває протягом 24–72 годин залежно від послуги. Якщо вас немає вдома, а послуга передбачає дві спроби, друге SMS повідомляє про повторну спробу протягом 24 годин; потім SMS вказує поштове відділення, де її можна забрати вже наступного дня.

Correos зберігає посилки 15 днів починаючи з наступного дня після цього SMS; для інших послуг строк може відрізнятися, і в повідомленні зазначено точний термін. Після цього посилка повертається відправнику.

Поштомати Citypaq у супермаркетах, на АЗС і в торгових центрах відкриваються в будь-який час за одноразовим PIN-кодом, надісланим в SMS, на електронну пошту або в застосунок Correos. У вас є 5 календарних днів. Загубили PIN? Скористайтеся кнопкою «Resend PIN code» на сторінці Citypaq.

У поштове відділення візьміть оригінал документа з фотографією (DNI, паспорт, водійське посвідчення або посвідку на проживання). Інша особа може забрати посилку за вашою підписаною довіреністю, копією вашого документа та оригіналом власного, крім відправлень із позначкою про вручення лише особисто адресату.

За допомогою Correos Modify посилання з SMS чи електронного листа (або застосунок Correos) дозволяє змінити те, що дозволяє магазин: іншу адресу, поштове відділення чи Citypaq у межах тієї самої провінції. Щойно посилка отримала статус `En reparto`, зміни вже неможливі.

## Посилка Correos затримується, загубилася, пошкоджена або на митниці

Correos не встановлює кількості днів, після якої посилка без оновлень вважається втраченою: уточніть у відправника, а потім зверніться до Correos (див. [відстеження не оновлюється](guide:tracking-not-updating)). Посилка з неправильною адресою або іншою проблемою призупиняється («estacionado») на 5 календарних днів; виправте дані в «Gestión de estacionados» за допомогою PIN-коду від Correos або зверніться до відправника.

Correos виплачує компенсацію відправнику. Отримувач може одержати її лише за умови, що відправник підпише відповідну заяву-дозвіл, тому попросіть магазин подати претензію. Строки Correos: претензії щодо затримки для Paquete Premium і Estándar — протягом 21 дня з першої спроби доставки; щодо пошкодження для цих двох послуг — під час вручення або протягом 7 календарних днів; щодо втрати для Paquete Estándar — від 4 днів до 1 року після відправлення.

Товари з-за меж ЄС, а також із Канарських островів, Сеути й Мелільї проходять імпортне оформлення. До 150 € ви сплачуєте ПДВ (якщо продавець не стягнув його за системою IOSS) і комісію Correos на correosaduanas.es або в застосунку Correos до доставки, чи готівкою при отриманні. З 1 липня 2026 року посилки вартістю до 150 € з-за меж ЄС на материкову Іспанію, Балеарські та Канарські острови також обкладаються митом ЄС у розмірі 3 € за кожен вид товару; Correos стягує його до доставки й не залишає собі жодної частини. З 1 листопада 2026 року дистанційні продажі з-за меж ЄС незалежно від вартості також підлягають збору ЄС у розмірі 2 € за кожен вид товару, який Correos так само стягує до доставки, якщо його не було сплачено в країні відправлення. Докладніше в статті [посилки, затримані на митниці](guide:customs).

## Номер служби підтримки Correos

Канали зв’язку Correos, за даними станом на 13 жовтня 2026 року, однакові й для англомовних клієнтів:

- **Телефон:** 915 197 197 або 900 400 004, з понеділка по п’ятницю (крім святкових днів) з 8:00 до 20:00, у суботу з 9:00 до 13:00.
- **Онлайн:** [форма запитів і скарг](https://www.correos.es/es/en/customer-service/your-query-your-complaint/queries-and-complaints-form/details).
- **Соцмережі:** Facebook, Instagram та X (@CorreosAtiende), з понеділка по п’ятницю з 9:00 до 20:00.
- **Особисто:** будь-яке поштове відділення Correos.

> Correos заявляє, що ніколи не запитує особисті дані, банківські реквізити чи оплату електронною поштою або в SMS. Митні платежі реальні, але сплачуйте їх лише самостійно зайшовши на correosaduanas.es, mioficina.correos.es або в застосунок Correos, або листоноші чи в поштовому відділенні — ніколи за посиланням із повідомлення.

## Відстеження посилок Correos за допомогою Peek

[Peek](/) одразу визначає Correos за номерами `PR`, 23-символьними кодами посилок з дійсною контрольною літерою, 16-символьними кодами відправлень, що починаються з `P` або `D` і далі йде літера, з дійсною контрольною літерою, та 13-символьними поштовими номерами із закінченням ES і дійсною контрольною цифрою. Поштові номери, що починаються з `PZ`, `XR`, `XT`, `XU`, `XW` або `XY`, є винятком: такий формат використовує й Chronopost, тож Peek одразу Correos для них не визначає. Код із недійсною контрольною літерою не визначає перевізника: перевірте його на помилки або виберіть Correos через «Змінити». Якщо код відправлення містить одну посилку, Peek відстежує саме її; якщо кілька — відстежуйте 23-символьний код кожної посилки окремо. Посилання з correos.es із `tracking-number=` працюють, як і старіші посилання з `numero=`.

Peek показує статуси Correos словами самої Correos: іспанською, португальською або французькою, якщо ви користуєтеся Peek однією з цих мов, і англійською в інших випадках. Він відображає до 20 останніх відміток (без зазначення місць), вагу й розміри, час доставки та, поки посилка чекає, назву й адресу поштового відділення. Вашу адресу й підпис Peek прибирає (ваше ім’я, коли Correos його передає, відображається в полі «Отримувач» лише тому, хто додав посилку, і ніколи — за спільним посиланням). Очікуваної дати доставки немає, а час зчитується за мадридським часом, крім відділень доставки на Канарських островах (канарський час) і відміток пошти відправлення для міжнародних посилок (час тієї країни).

Міжнародний поштовий номер із-за кордону, що прямує до Іспанії, можна далі відстежувати в Correos, щойно Correos покаже прогрес. Поки посилка відкрита або в день її доставки з увімкненими сповіщеннями, Peek перевіряє до разу на 10 хвилин (до разу на 2 хвилини з 6:00 за місцевим часом у день, коли Correos сканує посилку як передану на доставку, поки відповідає власний трекер Correos; лише через сервіси відстеження — щогодини, раз на 3 години після доби без новин і до разу на 15 хвилин у цей день); в інший час — щогодини. Він може сповіщати вас про кожну відмітку, важливі етапи або лише в день доставки. Після двох днів без новин (12 годин, поки посилка ще показує «Етикетку створено» або «Прийнята службою доставки») Peek перевіряє щогодини, а після семи днів без новин у статусі «Етикетку створено» — кожні 6 годин. Якщо сповіщення для посилки вимкнено і протягом останньої години ніхто не відкривав Peek чи посилання на неї, Peek перевіряє її кожні 6 годин, навіть коли посилку передано на доставку. Він не може сплатити митні збори або змінити доставку.

## Питання щодо відстеження Correos

### Скільки часу займає доставка Correos?

Paquete Estándar займає 48–72 години, повідомляє Correos, плюс 5 днів до або з Канарських островів і 6 днів для Сеути й Мелільї без урахування митниці. Після SMS від Correos про доставку додому закладіть 24–72 години.

### Чому мій номер відстеження Correos не працює?

Перевірте, чи маєте код посилки, а не PIN-код Citypaq, і уточніть його у відправника. Номер із 16 або 23 суцільних цифр може належати Correos Express. Вводьте код без помилок: неправильна контрольна літера в кінці робить його недійсним.

### Що таке Correos Aduanas?

Митна служба Correos для імпорту: на correosaduanas.es або в застосунку ви надсилаєте документи й сплачуєте ПДВ, мита та комісію Correos.

### Чи можна відстежити Correos без номера відстеження?

Так, у застосунку Correos: його розділ Activity автоматично показує відправлення, що належать вам, щойно ви ввійдете через Correos ID. Інакше запитайте код у відправника.

:::sources
- [Correos: Correos delivery tracker](https://www.correos.es/es/en/tools/tracker/items) – трекер, англійські та іспанські формулювання
- [Correos: Localizador de envíos de Correos](https://www.correos.es/es/es/herramientas/localizador/envios) – іспанський трекер, статуси
- [Correos: Mailing code](https://www.correos.es/es/en/customer-service/receive/delivery-code) – куди надходить номер
- [Correos: Everything about your shipment with Correos](https://www.correos.es/es/en/individuals/receive) – 24–72 години, друга спроба, 15 днів
- [Correos: Gestionar la entrega de un envío con Correos](https://www.correos.es/es/es/particulares/recibir) – повідомлення про прибуття, наступний робочий день, нагадування, повернення
- [Correos: Recibir aviso de llegada de paquete por SMS](https://www.correos.es/es/es/atencion-al-cliente/recibir/aviso-de-llegada) – SMS-повідомлення, вручення лише особисто адресату
- [Correos: Citypaq](https://www.correos.es/es/en/individuals/receive/our-drop-off-and-collection-points/citypaq) – поштомати, повторне надсилання PIN
- [Correos: Oficina o Citypaq](https://www.correos.es/es/es/actualidad/2026/oficina-o-citypaq--elige-el-metodo-de-recogida-que-mejor-se-adap) – 5 календарних днів у Citypaq
- [Correos: Paquete Estándar](https://www.correos.es/es/es/particulares/enviar/envios-nacionales/envios-economicos/paquete-estandar) – дві спроби, строки зберігання, 48–72 години
- [Correos: ¿Cómo recoger un envío recibido con Correos?](https://www.correos.es/es/es/atencion-al-cliente/recibir/recoger-envio) – посвідчення особи, довіреність
- [Correos: Correos Modify](https://www.correos.es/es/es/particulares/recibir/esperando-la-entrega/quiero-modificar-la-entrega) – зміна параметрів доставки
- [Correos: Envíos Estacionados](https://www.correos.es/es/es/atencion-al-cliente/recibir/envios-estacionados) – призупинені посилки
- [Correos: Sigue tu paquete en tiempo real](https://www.correos.es/es/es/actualidad/2023/sigue-tu-paquete-en-tiempo-real-con-nuestra-herramienta-de-local) – номер у листі магазину, пояснення статусів
- [Correos: App Correos](https://www.correos.es/es/es/herramientas/correos-app) – розділ Activity, сплата митних зборів
- [Correos: Productos con cobertura por demora](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/nacionales/demora-nacional) – компенсація відправнику, 21 день, строки доставки
- [Correos: Coberturas por deterioro en envíos nacionales](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/nacionales/deterioro-nacionales) – 7 календарних днів
- [Correos: Coberturas por extravío envíos nacionales](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/nacionales/extravio-nacional) – строки подання претензій щодо втрати
- [Correos: Coberturas por deterioro paquete internacional](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/internacionales/deterioro-internacional) – acta de daños
- [Correos: Ayuda importación en Península y Baleares](https://www.correos.es/es/es/atencion-al-cliente/informacion-aduanera/dua-importacion/importacion-en-peninsula-y-baleares) – оплата митних зборів
- [Correos: Arancel y tasas para envíos de importación a la UE](https://www.correos.es/es/es/atencion-al-cliente/informacion-aduanera/arancel-para-envios-de-bajo-valor-en-la-ue) – мито 3 € і збір ЄС 2 € за кожен вид товару
- [Correos: Realiza tus gestiones aduaneras con Correos Aduanas](https://www.correos.es/es/es/herramientas/correos-aduanas) – Correos Aduanas
- [Correos: Handling of queries and claims](https://www.correos.es/es/en/customer-service/your-query-your-complaint/handling-of-queries-and-claims) – телефони, години роботи
- [Correos: Incidencias en el envío de paquetes](https://www.correos.es/es/es/atencion-al-cliente/recibir/incidencias) – відділення, @CorreosAtiende
- [Correos: Phishing](https://www.correos.es/es/en/customer-service/information-security/phishing) – ніколи не запитує дані чи оплату в SMS
- [SEPI: Grupo CORREOS](https://www.sepi.es/en/sectores/grupo-correos) – універсальна поштова служба, Correos Express у складі групи
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – що читає Peek
:::
