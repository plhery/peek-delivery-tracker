---
title: Отслеживание Correos: почта Испании, номера и статусы
description: Отслеживание посылки Correos в Испании: формат номера, значение испанских статусов, пропущенная доставка, Citypaq, таможня и контакты.
slug: correos-spain-tracking
published: 2026-12-03
updated: 2026-12-03
---

Correos — национальная почта Испании. Отслеживайте посылку в её англоязычном [трекере доставки](https://www.correos.es/es/en/tools/tracker/items) или вставьте номер в поле выше. Номер приходит по электронной почте, в SMS или на бумажном извещении. Эта страница посвящена Correos в Испании, а не в Чили или Мексике; Correos Express — дочерняя компания с собственными номерами.

## Формат номера отслеживания Correos

Correos не публикует официальный формат, но её номера обычно выглядят так (примеры вымышленные):

| Формат | Что это |
| --- | --- |
| `PQ0ABC0000000000000000W` | 23 символа: код посылки. Начинается с буквы и заканчивается контрольной буквой. |
| `PQ0ABC000000000B` | 16 символов: код отправления. Отправление может включать несколько посылок, у каждой свой 23-символьный код. |
| `PR000000000000000C` | PR, 15 цифр и C. |
| `RR000000005ES` | 2 буквы, 9 цифр, ES: международный почтовый номер из Испании. |

Correos отправляет код по электронной почте, в SMS или обоими способами и печатает его на извещении о прибытии (aviso de llegada); магазины указывают его в письме об отправке. PIN-код Citypaq только открывает постамат: это не номер отслеживания.

Номера, состоящие только из 16 или 23 цифр, никогда не принадлежат Correos: они могут принадлежать Correos Express. Потеряли номер? См. [как найти номер отслеживания](guide:find-tracking-number).

## Что означают статусы отслеживания Correos

Трекер Correos по умолчанию открывается на испанском языке, но имеет и английскую версию. Испанские статусы ниже приведены в том порядке, в котором их проходит посылка, каждый с английской формулировкой Correos.

| Статус Correos | Что это значит для вас |
| --- | --- |
| `Pre-admisión` | Обычно первый статус: отправитель зарегистрировал посылку, но ещё не передал её Correos. По-английски строка выглядит как `Pre-registered`. |
| `Admitido.` | `Accepted`: Correos приняла посылку в пункте отправления. |
| `En tránsito` | `In transit`: в пути к отделению, которое её доставит. |
| `Inicio de tramitación aduanera` | `Customs procedures starting`: импортная посылка прибыла на объекты Correos, начинается таможенное оформление. |
| `Alta en la unidad de reparto` | `Registration in the delivery unit`: в местном отделении доставки, будет доставлена при первой возможности. |
| `En reparto` | `In delivery`: почтальон везёт её на маршруте. |
| `Realizado intento de entrega` | Попытка не удалась, например потому что никого не было дома, и оставлено извещение. По-английски попытка при отсутствии получателя может выглядеть как `Delivery attempt. Absent.` |
| `A disposición del destinatario` | `At recipient’s disposal`: ожидает вас в почтовом отделении (или в выбранном Citypaq). |
| `Entregado` | `Delivered`: вручена вам или уполномоченному лицу дома либо в почтовом отделении. |
| `Entregado al remitente` | `Delivered to the sender`: возвращена. Она не была доставлена вам. |

Два статуса часто сбивают с толку. По-английски `In delivery` охватывает два разных испанских статуса: `En reparto` (на маршруте доставки) и `En proceso de entrega` (ожидает следующей попытки). Прочитайте строку с подробностями под ним, чтобы понять, какой именно. А `Entregado al remitente` содержит слово «доставлено» (Entregado), но означает, что посылка вернулась отправителю.

## Пропущенная доставка, почтовое отделение и Citypaq

После SMS от Correos о доставке на дом посылка прибывает в течение 24–72 часов в зависимости от услуги. Если вас нет дома, а услуга включает две попытки, второе SMS сообщает о повторной попытке в течение 24 часов; затем SMS называет почтовое отделение, откуда её можно забрать начиная со следующего дня.

Correos хранит посылки 15 дней начиная со дня, следующего за этим SMS; для других услуг срок может отличаться, и в уведомлении указано, сколько именно. После этого посылка возвращается отправителю.

Постаматы Citypaq в супермаркетах, на АЗС и в торговых центрах открываются в любое время по одноразовому PIN-коду из SMS, письма или приложения Correos. У вас есть 5 календарных дней. Потеряли PIN? Нажмите «Resend PIN code» на странице Citypaq.

В почтовое отделение возьмите оригинал удостоверения личности с фото (DNI, паспорт, водительские права или вид на жительство). Получить посылку может и другой человек по вашей подписанной доверенности с копией вашего документа и оригиналом собственного, кроме отправлений с пометкой о вручении только лично адресату.

Через Correos Modify ссылка из SMS или письма (либо приложение Correos) позволяет изменить то, что разрешает магазин: другой адрес, почтовое отделение или Citypaq в пределах той же провинции. Как только посылка перешла в статус `En reparto`, изменения невозможны.

## Посылка Correos задерживается, потеряна, повреждена или на таможне

Correos не устанавливает числа дней, после которого посылка без обновлений считается утерянной: проверьте у отправителя, затем свяжитесь с Correos (см. [отслеживание не обновляется](guide:tracking-not-updating)). Посылка с неверным адресом или другой проблемой приостанавливается («estacionado») на 5 календарных дней; исправьте данные в «Gestión de estacionados» с помощью PIN-кода от Correos или попросите отправителя.

Correos выплачивает компенсацию отправителю. Получатель может получить её только в том случае, если отправитель подпишет разрешающее заявление, поэтому попросите магазин подать претензию. Сроки Correos: претензии по задержке для Paquete Premium и Estándar — в течение 21 дня с первой попытки; по повреждению для этих двух услуг — при вручении или в течение 7 календарных дней; по утере для Paquete Estándar — от 4 дней до 1 года после отправки.

Товары из-за пределов ЕС, а также с Канарских островов, из Сеуты и Мелильи проходят импортное оформление. До 150 € вы платите НДС (если продавец не удержал его по системе IOSS) и сбор Correos на correosaduanas.es или в приложении Correos до доставки либо наличными при получении. С 1 июля 2026 года посылки стоимостью до 150 € из-за пределов ЕС на материковую Испанию, Балеарские и Канарские острова также облагаются пошлиной ЕС 3 € за каждый вид товара; Correos взимает её до доставки и не оставляет себе ни части. С 1 ноября 2026 года дистанционные покупки из-за пределов ЕС независимо от стоимости также подлежат сбору ЕС 2 € за каждый вид товара, который Correos аналогично взимает до доставки, если он не был уплачен при отправке. Подробнее в статье [посылки, задержанные на таможне](guide:customs).

## Телефон службы поддержки Correos

Каналы связи Correos, по данным на 13 октября 2026 года, те же и для англоязычных клиентов:

- **Телефон:** 915 197 197 или 900 400 004, с понедельника по пятницу (кроме праздников) с 8:00 до 20:00, в субботу с 9:00 до 13:00.
- **Онлайн:** [форма обращений и жалоб](https://www.correos.es/es/en/customer-service/your-query-your-complaint/queries-and-complaints-form/details).
- **Соцсети:** Facebook, Instagram и X (@CorreosAtiende), с понедельника по пятницу с 9:00 до 20:00.
- **Лично:** любое почтовое отделение Correos.

> Correos заявляет, что никогда не запрашивает личные данные, банковские реквизиты или оплату по электронной почте или в SMS. Таможенные платежи реальны, но оплачивайте их, только зайдя самостоятельно на correosaduanas.es, mioficina.correos.es или в приложение Correos, либо почтальону или в почтовом отделении, но не по ссылке из сообщения.

## Отслеживание посылок Correos в Peek

[Peek](/) сразу определяет Correos по номерам `PR`, 23-символьным кодам посылок с верной контрольной буквой, 16-символьным кодам отправлений, которые начинаются с `P` или `D`, за которыми следует буква, с верной контрольной буквой, и 13-символьным почтовым номерам с окончанием ES и верной контрольной цифрой. Почтовые номера, начинающиеся с `PZ`, `XR`, `XT`, `XU`, `XW` или `XY`, — исключение: такой формат использует и Chronopost, поэтому Peek сразу Correos для них не определяет. Код с неверной контрольной буквой не определяет перевозчика: проверьте его на опечатку или выберите Correos через «Изменить». Если в коде отправления одна посылка, Peek следит за ней; если несколько — отслеживайте 23-символьный код каждой посылки отдельно. Ссылки с correos.es с `tracking-number=` работают, как и более старые ссылки с `numero=`.

Peek показывает статусы Correos словами самой Correos: на испанском, португальском или французском, если вы пользуетесь Peek на одном из этих языков, и на английском в остальных случаях. Он показывает последние 20 отметок (без указания мест), вес и габариты, время доставки и, пока посылка ждёт, название и адрес почтового отделения. Ваш адрес и подпись он скрывает (ваше имя, если Correos его передаёт, показывается в графе «Получатель» только тому, кто добавил посылку, и никогда — по общей ссылке). Ожидаемую дату доставки он не показывает, а время считывает по мадридскому времени, кроме отделений доставки на Канарских островах (канарское время) и отметок почты отправления для международных посылок (время той страны).

Международный почтовый номер из-за границы, идущий в Испанию, можно отслеживать дальше в Correos, как только Correos покажет прогресс. Пока посылка открыта или в день доставки при включённых уведомлениях, Peek проверяет до раза в 10 минут (до раза в 2 минуты с 6:00 по местному времени в день, когда Correos сканирует посылку на доставку, пока отвечает собственный трекер Correos; только через сервисы отслеживания — раз в час, раз в 3 часа после суток без новостей и до раза в 15 минут в этот день); в остальное время — каждый час. Он может уведомлять вас о каждой отметке, о важных этапах или только в день доставки. После двух дней без новостей (12 часов, пока посылка ещё показывает «Этикетка создана» или «Принята службой доставки») Peek проверяет раз в час, а после семи дней без новостей в статусе «Этикетка создана» — раз в 6 часов. Если уведомления для посылки отключены и за последний час никто не открывал Peek или ссылку на неё, Peek проверяет её каждые 6 часов, даже когда она передана на доставку. Он не может оплатить таможню или изменить доставку.

## Вопросы об отслеживании Correos

### Сколько времени занимает доставка Correos?

Paquete Estándar занимает 48–72 часа, сообщает Correos, плюс 5 дней на Канарские острова или с них и 6 дней для Сеуты и Мелильи без учёта таможни. После SMS от Correos о доставке на дом заложите 24–72 часа.

### Почему мой номер отслеживания Correos не работает?

Проверьте, что у вас код посылки, а не PIN-код Citypaq, и уточните его у отправителя. Номер из 16 или 23 одних цифр может принадлежать Correos Express. Вводите его без ошибок: неверная контрольная буква в конце делает код недействительным.

### Что такое Correos Aduanas?

Таможенный сервис Correos для импорта: на correosaduanas.es или в приложении вы отправляете документы и оплачиваете НДС, пошлины и сбор Correos.

### Можно ли отследить Correos без номера отслеживания?

Да, в приложении Correos: раздел Activity автоматически показывает принадлежащие вам отправления после входа через Correos ID. Иначе запросите код у отправителя.

:::sources
- [Correos: Correos delivery tracker](https://www.correos.es/es/en/tools/tracker/items) – трекер, английские и испанские формулировки
- [Correos: Localizador de envíos de Correos](https://www.correos.es/es/es/herramientas/localizador/envios) – испанский трекер, статусы
- [Correos: Mailing code](https://www.correos.es/es/en/customer-service/receive/delivery-code) – куда приходит номер
- [Correos: Everything about your shipment with Correos](https://www.correos.es/es/en/individuals/receive) – 24–72 часа, вторая попытка, 15 дней
- [Correos: Gestionar la entrega de un envío con Correos](https://www.correos.es/es/es/particulares/recibir) – извещение о прибытии, следующий рабочий день, напоминания, возврат
- [Correos: Recibir aviso de llegada de paquete por SMS](https://www.correos.es/es/es/atencion-al-cliente/recibir/aviso-de-llegada) – SMS-уведомления, вручение только лично адресату
- [Correos: Citypaq](https://www.correos.es/es/en/individuals/receive/our-drop-off-and-collection-points/citypaq) – постаматы, повторная отправка PIN
- [Correos: Oficina o Citypaq](https://www.correos.es/es/es/actualidad/2026/oficina-o-citypaq--elige-el-metodo-de-recogida-que-mejor-se-adap) – 5 календарных дней в Citypaq
- [Correos: Paquete Estándar](https://www.correos.es/es/es/particulares/enviar/envios-nacionales/envios-economicos/paquete-estandar) – две попытки, сроки хранения, 48–72 часа
- [Correos: ¿Cómo recoger un envío recibido con Correos?](https://www.correos.es/es/es/atencion-al-cliente/recibir/recoger-envio) – удостоверение личности, доверенность
- [Correos: Correos Modify](https://www.correos.es/es/es/particulares/recibir/esperando-la-entrega/quiero-modificar-la-entrega) – изменение доставки
- [Correos: Envíos Estacionados](https://www.correos.es/es/es/atencion-al-cliente/recibir/envios-estacionados) – приостановленные посылки
- [Correos: Sigue tu paquete en tiempo real](https://www.correos.es/es/es/actualidad/2023/sigue-tu-paquete-en-tiempo-real-con-nuestra-herramienta-de-local) – номер в письме магазина, пояснения статусов
- [Correos: App Correos](https://www.correos.es/es/es/herramientas/correos-app) – раздел Activity, оплата таможни
- [Correos: Productos con cobertura por demora](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/nacionales/demora-nacional) – компенсация отправителю, 21 день, сроки доставки
- [Correos: Coberturas por deterioro en envíos nacionales](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/nacionales/deterioro-nacionales) – 7 календарных дней
- [Correos: Coberturas por extravío envíos nacionales](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/nacionales/extravio-nacional) – сроки претензий по утере
- [Correos: Coberturas por deterioro paquete internacional](https://www.correos.es/es/es/atencion-al-cliente/coberturas-y-garantias/internacionales/deterioro-internacional) – acta de daños
- [Correos: Ayuda importación en Península y Baleares](https://www.correos.es/es/es/atencion-al-cliente/informacion-aduanera/dua-importacion/importacion-en-peninsula-y-baleares) – оплата таможни
- [Correos: Arancel y tasas para envíos de importación a la UE](https://www.correos.es/es/es/atencion-al-cliente/informacion-aduanera/arancel-para-envios-de-bajo-valor-en-la-ue) – пошлина 3 € и сбор ЕС 2 € за каждый вид товара
- [Correos: Realiza tus gestiones aduaneras con Correos Aduanas](https://www.correos.es/es/es/herramientas/correos-aduanas) – Correos Aduanas
- [Correos: Handling of queries and claims](https://www.correos.es/es/en/customer-service/your-query-your-complaint/handling-of-queries-and-claims) – телефоны, часы работы
- [Correos: Incidencias en el envío de paquetes](https://www.correos.es/es/es/atencion-al-cliente/recibir/incidencias) – отделения, @CorreosAtiende
- [Correos: Phishing](https://www.correos.es/es/en/customer-service/information-security/phishing) – никогда не запрашивает данные или оплату по SMS
- [SEPI: Grupo CORREOS](https://www.sepi.es/en/sectores/grupo-correos) – универсальная почтовая служба, Correos Express в группе
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – что читает Peek
:::
