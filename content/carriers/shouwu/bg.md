---
title: Shouwu проследяване: SWECN…YQ номера, статуси и доставка
description: Проследете пратка от Shouwu International (守务国际) от Китай: формат на SWECN…YQ номера, значение на статусите и кой извършва доставката.
slug: shouwu-prosledyavane-na-pratka
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, също SWE) е логистична компания от Шанхай, която изпраща пратки за онлайн продавачи в Китай към Европа и Съединените щати, където местна поща или куриер ги доставя. Ако магазин е изпратил поръчката ви със Shouwu, номерът започва със SWECN и завършва на YQ: поставете го в полето по-горе или в тракера на Shouwu на [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Магазинът ви дава номера заедно с данните за изпращане на поръчката.

## Номер за проследяване на Shouwu: как изглежда

Товарителниците на Shouwu се състоят от SWECN, дванадесет цифри и YQ, общо 19 знака. С измислени цифри:

| Номер | Какво е това |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, дванадесет цифри и YQ: товарителница на Shouwu. |
| `SWECN48291057364YQ` | Само единадесет цифри: не е форматът на Shouwu. Проверете дали не липсва цифра. |
| `JSEAA4829105736YQ` | Също завършва на YQ, но започва с JSE: номер на [JS Express](carrier:js-express). |

Други китайски спедитори също завършват товарителниците си на YQ със собствени начални букви и, в каталога на Peek, най-често с десет цифри. SWECN и дванадесет цифри отличават Shouwu. Интервалите, тиретата и малките букви нямат значение в Peek.

**Къде да го намерите.** Ако не е в имейла за изпращане от магазина или на страницата на поръчката ви, вижте [как да намерите номера си за проследяване](guide:find-tracking-number).

**Възможно е вместо него да получите номера на куриера.** Shouwu оставя продавача да избере кой номер да предаде нататък: собствения на Shouwu, който следи пратката от начало до край, или номера на куриера, който доставя във вашата държава. Така пратка на Shouwu може да стигне до вас под номер на [Royal Mail](carrier:royal-mail), Yodel или [Evri](carrier:evri) в Обединеното кралство, или под номер на [USPS](carrier:usps) в САЩ. Поставете го въпреки това: Peek следи над 5500 превозвачи.

**Връзка за проследяване.** Бутонът „Copy Link“ на Shouwu дава връзка към тракера му с `?q=` и номера. Тя отваря тази пратка и можете да поставите цялата връзка в Peek. Тракерът на Shouwu приема до 40 номера наведнъж, по един на ред.

## Обяснение на статусите за проследяване на Shouwu

Тракерът на Shouwu е на английски под китайско заглавие. Той показва статус и държава на местоназначение за всяка пратка, а след това часа и текста на всяко сканиране, но не и мястото му.

| Статус на Shouwu | Какво означава за вас | Peek показва |
| --- | --- | --- |
| `Not Found` | Shouwu все още няма нищо под този номер: „We seem can't identify the number.“ | „Waiting for Shouwu International“ |
| `Preparing` | Shouwu го обяснява като пратка, предадена в склада му в Китай, или претегляна и запечатвана там. Може да се появи преди първото сканиране. | „Label created“, след това „Received by carrier“ след вземане от партньора или сканиране в склада |
| `In Transit` | Всичко от предаването на превозвач до митницата и пътуването вътре във вашата държава. | „In transit“ или етапа на най-новото сканиране, като „At customs“; „Label created“, докато има само данни за поръчката и `Carrier received the shipment` |
| `Undelivered` | Опит за доставка е бил неуспешен. | „Delivery attempted“, или „Ready for pickup“ или „Returned to sender“, ако най-новото сканиране казва това |
| `Delivered` | Доставена на получателя. | „Delivered“ |

Shouwu нарича статусите си „auto-judged by the system“ и „only for information reference use“. Сканиранията казват повече:

| Shouwu казва | Какво означава за вас | Peek показва |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Продавачът е заявил пратката. Shouwu все още не я е получил. | „Label created“ |
| `Carrier received the shipment` | Shouwu записва това два часа след данните за поръчката, дни преди първото сканиране в склада: все още никой няма пратката. | „Label created“ |
| `Picked up by Shipping Partner` | Транспортният партньор на Shouwu е взел пратката от продавача: първото сканиране след данните за поръчката. | „Received by carrier“ |
| `Arrival processing center` | Складът на Shouwu в Китай е приел пратката. | „Received by carrier“ |
| `Package processing completed` | Складът е приключил обработката преди полета. | „Received by carrier“ |
| `Shipment started the customs clearance process at origin` | Започнало е митническото освобождаване за износ в Китай — рутинна стъпка преди полета. Митницата не задържа пратката. | „In transit“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Изпратена от трансферния склад към летището, където тече китайското износно митническо освобождаване: не е митницата на вашата държава. | „In transit“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Китай я е освободил за износ; нищо не е задържано. | „In transit“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | На летището на заминаване след износното митническо освобождаване, товари се на полет. | „In transit“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | На летището в Шанхай, след което излетяла от Китай. | „In transit“ |
| `The ship has already set sail` | По морска линия: корабът е отплавал от Китай след износното освобождаване и преди да достигне пристанището в чужбина. | „In transit“ |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Кацнала във вашата държава. | „In transit“ |
| `NOA received` | Агентът във вашата държава е получил известието за пристигане от авиокомпанията; следва митница. | „In transit“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Митницата във вашата държава освобождава пратката. | „At customs“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Митницата във вашата държава я е пропуснала. | „In transit“ |
| `Scheduled For Delivery` | Редът на Shouwu след вносното освобождаване, дни преди депото и маршрута на куриера: доставката е планирана, не е в ход. | „In transit“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Предадена на куриера, който доставя във вашата държава, а не доставена на вас („deliverey“ е правописът на Shouwu). | „In transit“ |
| `Your consignment has been picked up` | Куриерът я е взел от депото на Shouwu в чужбина след митницата: не е вземането от продавача (то е `Picked up by Shipping Partner` в началото), нито вземане от вас. | „In transit“ |
| `Picked up` | В САЩ FedEx е взел пратката от депото на Shouwu след вносното освобождаване (редът посочва града и пощенския код). Не е вземането от продавача (`Picked up by Shipping Partner`), нито вземане от вас. | „In transit“ |
| `Arrived at FedEx location`, `Departed FedEx location` | Собствени сканирания на FedEx в базите му в САЩ след вземането на пратката от депото на Shouwu. | „In transit“ |
| `The shipment has been processed in the destination parcel center` | DHL я е сортирал в пакетния център, обслужващ вашия адрес, преди маршрута за доставка. | „In transit“ |
| `Mis routed` | Куриерът, доставящ в Германия, е изпратил пратката в грешен център и я пренасочва: забавяне, не спиране. Маршрутът за доставка може все пак да е същия ден. | „In transit“ |
| `Out for delivery` | На маршрута за доставка на местния куриер. | „Out for delivery“ |
| `Abnormal delivery` | Маршрутът не е доставил. Причината на куриера следва като отделно сканиране в ъглови скоби, като `<Incorrect address.>`. | „Delivery attempted“ |
| `The recipient is unknown` | Маршрутът на DHL в Германия не е намерил такъв получател на адреса; пратката се връща. | „Delivery attempted“ |
| `Shipment will be returned to origin-Bad address` | DHL връща пратката, защото не е могъл да намери адреса: на път е обратно, още не е при подателя. Попитайте продавача. | „Needs attention“ |
| `Delivered by post man`, `This parcel has been delivered` | Местната поща или куриер я е доставил. | „Delivered“, щом статусът на Shouwu стане `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL я е доставил директно от пакетния център на фирмен адрес. Ако DHL е бил върнал пратката, същият ред означава, че връщането е стигнало до подателя. | „Delivered“, или „Returned to sender“ след връщане |

Когато iMile доставя в Италия, историята на Shouwu препредава редовете на iMile с центъра в скоби 【】 (при вас може да е посочен друг център вместо Milan center или ROM 10):

| Shouwu казва | Какво означава за вас | Peek показва |
| --- | --- | --- |
| `【Milan center】Received.` | Центърът на iMile е получил пратката. | „In transit“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Изпратена към станцията за доставка на iMile, след което пристигнала там. | „In transit“ |
| `【ROM 10】Shipment out for delivery.` | На маршрута за доставка на iMile. | „Out for delivery“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Шофьорът не ви е намерил у дома и пратката се е върнала в станцията за доставка. | „Delivery attempted“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | След два неуспешни опита станцията я връща обратно в центъра на iMile. | „In transit“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | След неуспешните опити iMile връща пратката, тук заради адреса (след двоеточието може да стои друга причина): на път е обратно, още не е при подателя. Попитайте продавача. | „Needs attention“ |
| `【Milan Transit Center】Order Closed.` | iMile затваря заявката за доставка без да достави; попитайте продавача. | „Needs attention“ |

**Когато доставя DPD.** По линия, доставяна от [DPD](carrier:dpd-de), историята на Shouwu продължава с формулировките на DPD, всяка завършваща с точка: `In transit.`, след това `At parcel delivery centre.` — доставящото депо на DPD преди маршрута и отново след пропуснат опит („In transit“), и `Out for delivery.` („Out for delivery“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` е маршрут, провалил се заради грешен адрес: пратката се връща в депото на DPD, а не при подателя („Delivery attempted“).

**Редове на китайски.** Някои пратки получават и редове, които Shouwu пише на китайски, а Peek ги показва така, както са написани. `货物电子信息已经收到` (получени са електронните данни на стоките) идва с данните за поръчката: „Label created“. После всички са „In transit“: `申报过港中` след кода на партидата (партидата е декларирана за пътя към Хонконг), `已到港，安排航班中` (на пристанището на заминаване, чака полет), `预计23号的航班` (резервиран полет, тук за 23-то число; с `二程` отпред за втория етап), `航班已飞` и `二程航班已飞` (полетът, или този от втория етап, е излетял) и `已落地` (кацнал). `已落地，清关提货中` (кацнал, в процес на освобождаване и вземане от авиокомпанията) е „At customs“; `清关完成` (освободен) и `已交仓扫描` (сканиран в депото на доставящия куриер) отново са „In transit“.

**Часове с разминаване от няколко часа.** Системата на Shouwu записва местното време на всяко сканиране, сякаш е пекинско време, включително сканиранията в чужбина, а тракерът го показва във вашата часова зона. Така сканиране във Великобритания или САЩ изглежда часове по-рано, а полетът изглежда с часове по-кратък. Водете се по реда на редовете. Peek определя часовника на всяко сканиране според мястото му или етапа, на който е била пратката, и ги показва в часовата зона на вашето устройство; на peektracker.com и в приложенията за iPhone и Android историята завършва с „Times are in your time zone:“ и нейното име.

## Кой доставя пратките на Shouwu

Shouwu заявява, че работи директно с USPS, Royal Mail, La Poste, DHL, DPD и Hermes. Страниците му за линии, на китайски, посочват куриерите по държави:

- **Обединено кралство.** Британските линии покриват цялото Обединено кралство. Куриерите за последната миля са Royal Mail, Yodel и Evri (изписано ERVI там); линията за стоки с батерии минава основно през Royal Mail.
- **Съединени щати.** Американските линии покриват цялата страна, доставяни основно от USPS; в историите, прочетени от Peek, там доставя и [FedEx](carrier:fedex).
- **Европейски съюз.** Shouwu има линии и до Германия, доставяни основно от [DHL](carrier:dhl), [Hermes](carrier:hermes-de) или [DPD](carrier:dpd-de) според линията, Франция (основно [Colissimo](carrier:la-poste)), Нидерландия (основно DHL), Швеция (основно [Early Bird](carrier:early-bird)) и Италия (икономична линия от 10 до 12 работни дни, доставяна от UniUni и [Poste Italiane](carrier:poste-italiane); в историите, прочетени от Peek, там доставя и [iMile](carrier:imile) с редовете по-горе). И тук продавачът може да предостави номера на куриера.
- **Ирландия, Канада и Австралия.** Shouwu не посочва линия за тях и не назовава куриер. Попитайте продавача кой доставя.

Тракерът на Shouwu не дава име или номер на куриера отвъд това, което може да пише в текста на сканиране.

**Пропуснати доставки.** Опитите, известията и пунктовете за получаване следват правилата на куриера. Под `Undelivered` тракерът на Shouwu ви казва да се свържете незабавно с превозвача за нова доставка или да вземете пратката преди крайния срок на превозвача, иначе „might be returned to the sender“. Условията на линиите на Shouwu за Великобритания и САЩ на китайски гласят, че недоставима пратка не се връща в Китай и по подразбиране се унищожава. Така или иначе, реагирайте бързо при известие. Вижте [пропусната доставка](guide:missed-delivery) и [непотърсени пратки](guide:uncollected-parcel).

## Пратката на Shouwu не пристига или проследяването е спряло

**`Not Found`.** Shouwu дава четири причини: все още не е приел пратката, все още не я е сканирал, номерът е грешен или пратката е изпратена толкова отдавна, че проследяването ѝ е изчезнало. Според Shouwu обработката обикновено отнема няколко дни. Peek показва „Waiting for Shouwu International“ и продължава да проверява. Ако два дни по-късно Shouwu все още не познава номера и нищо друго не е отговорило за него, Peek показва „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Проверете номера знак по знак; ако след няколко дни няма нищо, попитайте продавача.

**Заседнала на `Preparing`, `Shipment information received` или `Carrier received the shipment`.** Shouwu все още няма пратката или не я е изпратил от склада си. Попитайте продавача кога е била предадена.

**Заседнала на митница.** След `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` или `已落地，清关提货中` чака митницата във вашата държава. По линиите за ЕС стоките, купени онлайн извън ЕС, вече дължат €3 мито на вид продукт в пратки на стойност до €150 (от 1 юли 2026 г.) и таксата за обработка на ЕС от €2 на вид продукт при всяка стойност (от 1 ноември 2026 г.); страниците на линиите на Shouwu не посочват кой ги плаща. Ако ви поискат вносни такси, вижте [пратки, задържани на митница](guide:customs).

**Нищо след `Delivery to local courier`.** Куриерът я има, но тракерът на Shouwu не дава номера на куриера. Поискайте от продавача номера на куриера и го поставете в Peek. Повече в [защо проследяването спира да се обновява](guide:tracking-not-updating) и [проследяване на пратка от Китай](guide:tracking-from-china).

**Доставена, но нищо не е пристигнало.** Условията на линиите на Shouwu гласят, че когато сайтът на куриера показва доставка, която никога не е стигнала, Shouwu помага за проверката, но не изплаща нищо. Затова питайте първо куриера, а после продавача. В САЩ USPS приема заявка за издирване Missing Mail от подателя или получателя от 7 дни след изпращането. Вижте [доставена, но неполучена](guide:delivered-not-received).

**Изгубена или повредена.** Клиент на Shouwu е продавачът и по условията на линиите на Shouwu той трябва да предяви рекламация в срок от 30 дни от изпращането на пратката от Shouwu. За пратка без сканиране за доставка, след като складът на Shouwu я е приел, Shouwu изплаща декларираната стойност плюс цената на доставката, най-много 200 юана на пратка, и нищо за щети при превоз. Затова поискайте от магазина или платформата възстановяване на сумата или нова пратка и не чакайте. Вижте [изгубени пратки](guide:lost-parcel).

## Телефон за контакт и обслужване на клиенти на Shouwu

Към 30 октомври 2026 г. уебсайтът на Shouwu, www.sedel.com, е на китайски и е предназначен за продавачи, които заявяват пратки. В него са посочени мобилни номера на централния офис в Шанхай и пет клона, връзка за чат QQ и WeChat кодове. Няма имейл адрес, формуляр за контакт, поддръжка на английски и нищо за получатели. Тракерът не дава никакъв контакт.

За поръчката си питайте продавача: той е заявил пратката в Shouwu и подава рекламациите. За самата доставка питайте куриера във вашата държава.

## Проследете пратка на Shouwu с Peek

[Peek](/) разпознава номер на Shouwu по формата му: SWECN, дванадесет цифри и YQ, който не се използва от никой друг превозвач в каталога му, и проверява тракера на Shouwu по него. Не са нужни акаунт, пощенски код или телефонен номер.

Peek взема етапа на пратката от статуса на Shouwu, както в таблиците по-горе, и показва държавата на местоназначение и всяко сканиране с неговото място, което страницата на Shouwu пропуска. Място, съдържащо цифра, като пощенски код, се премахва. Shouwu не дава прогноза за доставка, така че Peek не показва очаквана дата на доставка.

Без посочен куриер Peek не показва ред „Delivery with“ и не прехвърля пратката на куриера, дори когато историята препредава редовете на iMile. Ако имате номера на куриера, добавете го в Peek като отделна пратка.

Докато пратката е отворена при вас или в деня на доставката ѝ с включени известия, Peek проверява до на всеки 10 минути, а от 6:00 местно време в деня, когато пратката излезе за доставка — до на всеки 2 минути, докато собственият тракер на Shouwu отговаря; иначе на всеки час. През услуги за проследяване проверява на всеки час, на всеки 3 часа след спокоен ден и до на всеки 15 минути в деня на доставката при същото условие. След два дни без новини (12 часа, докато пратката все още показва „Label created“ или „Received by carrier“) Peek проверява на всеки час, а след седем дни без новини при „Label created“ — на всеки 6 часа. Когато известията за пратката са изключени и никой не е отварял Peek или връзката към нея през последния час, Peek я проверява на всеки 6 часа, дори когато пратката е за разнос. Може да ви известява за всяко сканиране, само за важни стъпки (доставка, получаване, митница, неуспешни опити и връщания) или „Delivery only“. Не може да се свърже със Shouwu или продавача вместо вас.

## Въпроси за проследяването на Shouwu

### Какво е Shouwu International (守务国际)?

Логистична компания в Шанхай, 上海守务国际物流有限公司, която изпраща пратки за трансгранични онлайн продавачи. Тя посочва, че е започнала през 2018 г. като въздушен спедитор и е преминала към линии за електронна търговия до Европа и САЩ през 2019 г.

### Къде мога да проследя пратка на Shouwu?

В полето по-горе или на англоезичния тракер на Shouwu на admin.shshouwu.com. Използвайте целия номер SWECN…YQ.

### Кой доставя пратките на Shouwu във Великобритания и САЩ?

Местна поща или куриер: страниците за линии на Shouwu посочват Royal Mail, Yodel и Evri във Великобритания и основно USPS в САЩ. За Ирландия, Канада и Австралия не посочва никого, така че попитайте продавача.

### Колко време отнема доставката със Shouwu?

Зависи от линията, избрана от продавача. Ориентировъчните срокове на Shouwu са 5 до 8 работни дни по стандартната линия за Великобритания, 10 до 12 по икономичната за Великобритания, 6 до 8 по стандартната за САЩ и 8 до 12 по икономичната за САЩ. В ЕС са 4 до 7 работни дни за Германия и Франция, 4 до 8 за Нидерландия и Швеция и 10 до 12 за Италия.

### С кого да се свържа за липсваща пратка на Shouwu?

С продавача, от когото сте поръчали: той е заявил пратката в Shouwu и може да подаде рекламация до 30 дни от изпращането. Shouwu не публикува контакти за получатели.

:::sources
- [Shouwu International: 守务国际包裹追踪 (проследяване на пратки)](https://admin.shshouwu.com/track.html) – англоезичен тракер, 40 номера, статуси и обясненията им, сканирания без места, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (начална страница)](http://www.sedel.com/) – списък с контакти, QQ чат, име на компанията
- [Shouwu International: 关于我们 (за нас)](http://www.sedel.com/about-us.html) – 2018 и 2019, директни партньори
- [Shouwu International: 主营线路 (основни линии)](http://www.sedel.com/main-route.html) – линии по държави
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, избор на номер, 5 до 8 работни дни, без връщане в Китай, рекламации
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 до 12 работни дни
- [Shouwu International: 英国带电 (UK, батерии)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – основно Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – основно USPS, 6 до 8 работни дни, без връщане в Китай, рекламации
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 до 12 работни дни
- [Shouwu International: 德国标快 (Германия standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – основно DHL, избор на номер, 4 до 7 работни дни, рекламации
- [Shouwu International: 德国经济 (Германия economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – основно Hermes, 4 до 7 работни дни
- [Shouwu International: 德国带电 (Германия, батерии)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – основно DPD, 4 до 7 работни дни
- [Shouwu International: 法国标快 (Франция standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – основно Colissimo, 4 до 7 работни дни
- [Shouwu International: 荷兰标快 (Нидерландия standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – основно DHL, 4 до 8 работни дни
- [Shouwu International: 瑞典经济 (Швеция economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – основно EarlyBird, 4 до 8 работни дни
- [Shouwu International: 意大利经济 (Италия economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni и Poste Italiane, избор на номер, 10 до 12 работни дни
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 мито от 1 юли 2026 г., €2 такса обработка от 1 ноември 2026 г.
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – податели или получатели, от 7 дни
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – форма на номера, тракер и връзка, статуси, текстове на сканирания и етапи (редовете за износно и вносно освобождаване, товарене на летището и предаване, прочетени от 9 ноември, вземането от продавача от партньора, вземането от FedEx от склада в САЩ и отплаването на кораба от Китай от 14 ноември, собствените сканирания на FedEx и доставката на DHL до бизнес клиент от 15 ноември), редовете на iMile, препредавани в Италия (включително връщане до подателя), редовете на DPD, часови зони, места, какво показва Peek
:::
