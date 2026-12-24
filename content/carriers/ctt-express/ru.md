---
title: Отслеживание CTT Express: статусы, пункты Collectt, связь
description: Как отследить посылку CTT Express в Испании и Португалии: 22- и 25-значные номера и отличие от CTT, перевод статусов, пункты Collectt и контакты.
slug: ctt-express-otslezhivanie
published: 2026-11-27
updated: 2026-12-25
---

Чтобы отследить посылку CTT Express в Испании или Португалии, введите 22- или 25-значный код отправления на странице [cttexpress.com/localizador-de-envios](https://www.cttexpress.com/localizador-de-envios/) или в поле выше. CTT Express (ранее Tourline Express) — испанская дочерняя компания экспресс-доставки португальской группы CTT, отдельная от национальной почты Португалии CTT, которая использует буквенные коды с окончанием `PT`; код отправления CTT Express присылает по SMS или электронной почте.

## Ваш трек-номер CTT Express

Трекер CTT Express запрашивает *código de envío* (код отправления) — обычно длинную последовательность цифр. По данным CTT Express, его можно найти в SMS или письме с подтверждением. Форматы, известные каталогу Peek (вымышленные примеры):

| Номер | Чей он |
| --- | --- |
| `0012340010001234567890` | 22 цифры: `00`, четыре цифры, `00` и ещё 14 цифр, первые четыре из которых — код одного из отделений CTT Express (здесь `1000`). CTT Express. |
| `0012340010001234567890001` | Те же 22 цифры плюс порядковый номер места (`001` для первой посылки): 25 цифр, CTT Express. |
| `0012340012345678901234` | Тот же формат, но `1234` после второго `00` — не код отделения CTT Express: CTT Express, но также TIPSA, Austrian Post и другие службы. |
| `RR482917367PT` | Две буквы, девять цифр и `PT`: почтовый номер CTT, отслеживаемый на ctt.pt. |

**CTT или CTT Express?** Одна группа, две компании: CTT (Correios de Portugal) — национальная почта Португалии, оказывающая универсальные почтовые услуги, а CTT Express — испанская экспресс-компания группы. Португальская экспресс-служба группы, CTT Expresso, использует буквенные коды CTT (`DA`, `EA` и т. д.). Тем не менее трекеры частично пересекаются: португальская версия сайта CTT Express перенаправляет на «Seguir objeto» на ctt.pt, который также распознаёт 22- и 25-значные коды, а собственный трекер CTT Express приводит код `PT` как один из двух примеров. Если на одном сайте ничего не нашлось, попробуйте другой.

Совсем нет номера? Спросите у магазина или посмотрите руководство о том, [где найти трек-номер](guide:find-tracking-number) (на английском).

## Значения статусов отслеживания CTT Express

Англоязычного отслеживания нет: переключатель на английский на cttexpress.com открывает испанскую версию сайта, а страница отслеживания доступна только на испанском. На ней четыре шага (`Grabado`, `Enviado`, `En reparto` и `Entrega prevista` с датой или `Sin determinar`), а под ними — текст каждой отметки.

| Статус | Что это значит для вас |
| --- | --- |
| `Pendiente de recepción en CTT Express` | Отправитель зарегистрировал посылку; в сеть CTT Express она ещё не поступила. |
| `Recogido` | Забрана у отправителя. |
| `Enviado` или `En tránsito` | Движется по сети доставки к вам. |
| `En tránsito internacional. Pendiente de recepción en CTT Express` | Едет из-за границы; у CTT Express её пока нет. |
| `En reparto` или `Entrega hoy` | Назначена на маршрут и доставляется сегодня. |
| `Incidencia en el reparto` или `Reparto fallido` | Доставке что-то помешало; причина указывается строкой ниже. |
| `Recogerán en Delegación` | «Заберут в отделении»: для посылки, которую CTT доставляет в Португалии, попытка вручения не удалась и посылка ждёт выдачи. В собственном трекере CTT одновременно отражается неудачная попытка, а затем готовность к выдаче. |
| `Almacenado temporalmente` | «Временно на хранении»: возвращена на склад после неудачной попытки до нового выезда или возврата. |
| `Nuevo reparto` | «Новая доставка»: снова передана курьеру для повторной попытки. |
| `Disponible en Punto Collectt Express` | Готова к получению в пункте Collectt; PIN-код приходит на почту и по SMS. |
| `El envío fue entregado correctamente` | Доставлена. |
| `En devolución` | Едет обратно к отправителю. |
| `Devuelto a remitente` | Возвращена отправителю. |

Чаще всего беспокойство вызывает `Pendiente de recepción en CTT Express`, хотя он лишь означает, что этикетка создана. CTT Express уточняет, что для отправлений из Испании или Португалии, если статус не меняется более 24 часов после заявки на забор, можно выбрать в контактной форме пункт о посылке, не поступившей в сеть.

При сбое доставки причина объясняет, что произошло, например `No pudimos contactar contigo` («не смогли с вами связаться») или `Dirección incorrecta` («неверный адрес»). Раздел вопросов CTT Express предупреждает, что отметка об отсутствии получателя может появиться даже когда вы были дома, если курьер не смог добраться до двери.

**Заказы из-за границы:** CTT Express поясняет, что зарубежной посылке требуется время на приём в стране отправления и перевозку в Испанию или Португалию, поэтому статус `En tránsito` может держаться долго. Для магазинов за пределами ЕС, например из Китая, CTT Express также выполняет таможенное оформление — по её данным, в среднем за 12 часов — и затем доставляет собственной сетью за 24 или 48 часов. При задержке на таможне это может отразиться в отслеживании или прийти уведомлением, а для дальнейшего движения могут потребоваться пошлины и налоги. С 1 июля 2026 года такие заказы стоимостью до €150 облагаются пошлиной €3 за вид товара, а с 1 ноября 2026 года все заказы из-за пределов ЕС независимо от стоимости дополнительно облагаются сбором ЕС за обработку €2 за вид товара. Кто и когда их взимает — в руководстве о [посылках на таможне](guide:customs) (на английском).

## Часы доставки CTT Express, пункты Collectt и неудачные попытки

В Испании CTT Express доставляет с понедельника по пятницу, обычно с 9:00 до 19:00; время зависит от услуги и региона, а доставка по субботам выполняется только в рождественский период. Курьер заранее о визите не предупреждает и звонит лишь если вас нет на месте или адрес трудно найти. После вручения CTT Express отправляет письмо на электронную почту.

CTT Express делает две попытки доставки, вторую — на следующий рабочий день. После неудачной попытки приходит уведомление со ссылкой для выбора новой даты, другого адреса, соседа или пункта Collectt Express.

Изменить доставку можно и самостоятельно на странице localizador, указав полный код отправления, почтовый индекс доставки и телефон или e-mail, переданные отправителем. Доступны другой адрес, другая дата, пункт Collectt, утро или вторая половина дня, а также передача соседу. Изменения принимаются только до статуса `En reparto` и могут добавить 24 часа. Другой адрес в той же зоне доставки и перевод в пункт Collectt бесплатны.

**Пункты Collectt Express:** у CTT Express более 20 000 пунктов выдачи и постаматов Locky в Испании и Португалии. И пункт, и постамат хранят посылку 5 дней; выдача бесплатная по PIN-коду из письма и/или SMS. Затем посылка обрабатывается по условиям тарифа. Если ячейка постамата не открывается, позвоните по номеру на постамате или из письма об отслеживании.

**В Португалии** действуют правила справочных страниц CTT: пункты Collectt там — это отделения Lojas CTT, Pontos CTT, агенты Payshop и постаматы Locky. При неудачной доставке посылка может попасть в один из них, пойти на повторную попытку или вернуться отправителю в зависимости от его инструкций. CTT даёт 10 рабочих дней на получение отправления Expresso из Испании и 5 дней для Locky.

## Посылка CTT Express задерживается, пропала или повреждена

За возвратом денег или повторной отправкой обращайтесь в магазин, отправивший заказ.

- **Задержка:** CTT Express считает посылку задержанной после истечения расчётного срока; выходные, праздники, непогода и предрождественский пик увеличивают сроки. См. [почему отслеживание не обновляется](guide:tracking-not-updating) (на английском).
- **Отмечена доставленной, но не получена:** проверьте, не принял ли её кто-то дома или консьерж (отметка может гласить `El envío fue entregado en conserjería` или `El envío fue entregado a vecino según las instrucciones indicadas.`), затем воспользуйтесь в контактной форме разделом о посылке, отмеченной как доставленная, но не полученная. Подробнее: [доставлена, но не получена](guide:delivered-not-received) (на английском).
- **Повреждение:** сфотографируйте посылку до вскрытия, сохраните коробку и наклейки и подайте обращение через форму в течение 7 календарных дней, указав, повреждена ли внешняя упаковка, содержимое или всё вместе. CTT Express откроет дело и сообщит, кто им занимается.
- **Отмена:** если в отслеживании указано, что отправление отменено, CTT Express рекомендует обратиться в магазин для его повторной активации.
- **Португалия:** условия CTT Expresso закрепляют право на претензию за заказчиком перевозки: 8 дней после доставки при повреждении и 30 дней при утрате или задержке.

## Телефон и служба поддержки CTT Express

Контакты, указанные на сайтах CTT Express и CTT на 11 октября 2026 года (поддержки на английском нет):

- **Испания:** 900 841 352 (бесплатный на страницах помощи; в статье о таможне от 27 октября 2026 года вместо него указан 900 110 898) или 916 602 200 (+34 916 602 200 из-за границы), понедельник–пятница с 9:00 до 19:00, кроме праздников. Почта ccaweb@cttexpress.com или [контактная форма](https://www.cttexpress.com/contacto-atc). Служба поддержки находится в Мадриде, работает только по телефону и почте и обычно отвечает в течение 24 рабочих часов. Чата и WhatsApp нет.
- **Португалия:** линия CTT 21 047 16 16 (+351 21 047 16 16 из-за границы), рабочие дни с 8:30 до 19:30, и форма на ctt.pt/ajuda.

> CTT Express заявляет, что никогда не просит звонить на платные номера 807, и предупреждает о мошеннических SMS и письмах о «задержанной» посылке с требованием доплаты по ссылке. В Португалии CTT сообщала о поддельных SMS от «CTT Expresso» о таможенных сборах; настоящие ссылки CTT начинаются с www.ctt.pt. Проверяйте отправления только на официальных сайтах.

## Отслеживание посылок CTT Express в Peek

Вставьте номер в одном из первых двух форматов выше — [Peek](/) сразу определит CTT Express. Для 22 цифр без кода отделения CTT Express, как в третьем формате, Peek опрашивает TIPSA, Austrian Post и CTT Express; если однозначного ответа нет, выберите службу через «Изменить». Ссылка со страницы отслеживания CTT Express тоже подходит. Код, заканчивающийся на `PT`, сам по себе направляется в CTT.

Пока посылка открыта или в день доставки при включённых уведомлениях, Peek проверяет обновления до раза в 10 минут, а с 6:00 по местному времени в день, когда CTT Express отмечает передачу курьеру, — до раза в 2 минуты, пока отвечает собственный трекер CTT Express (только через сервисы отслеживания — раз в час, раз в 3 часа после суток без новостей и до раза в 15 минут в этот день); в остальное время — раз в час. В день доставки после нескольких часов без новостей Peek проверяет реже. Можно настроить уведомления на каждую отметку, важные этапы или только день доставки. Через два дня без новостей (или через 12 часов на этапах «Этикетка создана» и «Принята службой доставки») Peek переходит на ежечасную проверку, а после семи дней без новостей в статусе «Этикетка создана» — раз в 6 часов. Если уведомления для посылки отключены и за последний час никто не открывал Peek или ссылку на неё, Peek проверяет её каждые 6 часов, даже когда она передана на доставку. Если доставку перенимает другая служба, Peek следует её графику проверок. Показываются статус, история (без городов, так как CTT Express их не передаёт), ожидаемый день доставки в пути, вес, время вручения и международный номер при передаче другой почтой. Если это код CTT на `PT`, доставку в Португалии выполняет CTT: карточка показывает «Доставляет CTT Portugal» и код (или «В CTT Portugal посылку ждут, но ещё не получили», пока CTT показывает посылку без собственной отметки). Как только у CTT появляется отметка не старше последней отметки CTT Express, Peek продолжает отслеживать посылку там, сохраняя историю CTT Express. Время отображается в вашем часовом поясе; на peektracker.com и в приложениях для iPhone и Android история заканчивается строкой «Время указано в вашем часовом поясе:» и его названием. Некоторые отметки остаются на испанском, в формулировках CTT Express. Название и адрес пункта Collectt Peek не показывает. Многоместные отправления отслеживаются через универсальные сервисы отслеживания.

## Вопросы об отслеживании CTT Express

### В чём разница между CTT Express и CTT?

CTT (Correios de Portugal) — национальная почта Португалии с буквенными кодами на `PT`, отслеживаемыми на ctt.pt; CTT Express — испанская экспресс-служба группы (ранее Tourline Express) с 22- или 25-значными кодами на cttexpress.com. Поскольку трекеры частично пересекаются, при отсутствии результата попробуйте второй сайт.

### Что такое CTT Express?

Испанская дочерняя компания экспресс-доставки португальской группы CTT, переименованная из Tourline Express в 2019 году; доставляет по всей Испании (включая Балеарские и Канарские острова, Сеуту и Мелилью) и в Португалии.

### Доставляет ли CTT Express по субботам?

Только в рождественский сезон в Испании; в остальное время года CTT Express доставляет с понедельника по пятницу, обычно с 9:00 до 19:00.

### Можно ли отслеживать CTT Express на английском языке?

Нет. И сайт cttexpress.com, и тексты статусов отображаются только на испанском языке (даже после переключения на английский), а у поддержки нет англоязычного канала, чата или WhatsApp — связь только по телефону (Испания: 900 841 352 или 916 602 200; Португалия: 21 047 16 16), электронной почте или через веб-форму.

### Можно ли отследить CTT Express без трек-номера?

Нет. И трекер, и форма поддержки требуют код отправления. Проверьте SMS или письмо-подтверждение от CTT Express либо запросите код в магазине, отправившем посылку.

:::sources
- [CTT Express: Localizador de envíos](https://www.cttexpress.com/localizador-de-envios/) – трекер, изменение доставки, письмо о вручении
- [CTT Express: Encontre a sua encomenda no localizador de envios](https://www.cttexpress.com/localizador-de-envios/?language_code=pt) – в Португалии отслеживание через Seguir objeto на ctt.pt
- [CTT Express: Empresa de Paquetería y Mensajería](https://www.cttexpress.com/) – география, пункты Collectt, переключатель языка
- [CTT Express: Quiénes somos](https://www.cttexpress.com/nosotros/quienes-somos) – группа CTT, Tourline, 2019
- [CTT Express: FAQs sobre los estados de envío](https://www.cttexpress.com/preguntas-frecuentes/estados-envio) – статусы, доставлена но не получена, повреждения
- [CTT Express: Preguntas frecuentes de incidencias](https://www.cttexpress.com/preguntas-frecuentes/incidencias) – две попытки, задержки, претензии
- [CTT Express: Horarios de reparto](https://www.cttexpress.com/preguntas-frecuentes/horarios) – часы, субботы, звонки курьера
- [CTT Express: Cambiar dirección de entrega](https://www.cttexpress.com/cambiar-direccion-entrega/) – где найти номер, правила изменения
- [CTT Express: Recoge y devuelve tus paquetes en nuestros puntos](https://www.cttexpress.com/red-collectt-express/envio-y-recogida) – пункты Collectt и постаматы, 5 дней, PIN
- [CTT Express: Preguntas frecuentes Puntos Collectt Express](https://www.cttexpress.com/preguntas-frecuentes/puntos-collectt-express) – PIN, бесплатный перевод в пункт выдачи
- [CTT Express: Qué significa "aceptado por la última milla"](https://www.cttexpress.com/blog/logistica/que-significa-aceptado-ultima-milla) – значения статусов
- [CTT Express: Nota de prensa sobre envíos](https://www.cttexpress.com/zona-de-prensa/notas-de-prensa/como-localizo-mi-paquete-con-ctt-express-y-otras-preguntas-frecuentes-sobre-envios) – транзит из-за границы
- [CTT Express: Servicio de importación de paquetería para empresas](https://www.cttexpress.com/servicios/importacion/) – импорт из-за пределов ЕС, таможня в среднем 12 часов, доставка 24 или 48 часов
- [CTT Express: ¿Qué hacer si mi paquete ha quedado retenido en aduanas?](https://www.cttexpress.com/blog/expansion-internacional/que-hacer-si-mi-paquete-ha-quedado-retenido-en-aduanas) – задержки на таможне, уведомления, налоги и пошлины, 900 110 898
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – пошлина €3 за вид товара до €150 с 1 июля 2026 года, сбор ЕС €2 с 1 ноября 2026 года
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 за вид товара независимо от стоимости
- [CTT Express: Cómo contactar con CTT Express](https://www.cttexpress.com/preguntas-frecuentes/como-contactar-con-ctt) – телефоны, часы, e-mail, предупреждение о номерах 807
- [CTT Express: Contacto y Atención al Cliente](https://www.cttexpress.com/contacto-atc) – контактная форма с запросом трек-номера
- [CTT Express: Qué es Phishing](https://www.cttexpress.com/blog/actualidad/como-evitar-phishing) – мошеннические SMS и письма
- [CTT: Encontrar o código de envio](https://www.ctt.pt/ajuda/particulares/seguir-ou-alterar-entrega/seguir/encontrar-o-codigo-de-envio) – буквенные коды CTT на `PT`, 22- и 25-значные коды
- [CTT: Condições Gerais de Acesso e Utilização do Serviço Universal](https://www.ctt.pt/home/servico-postal-universal/condicoes-gerais-de-acesso-e-utilizacao-do-servico-universal) – CTT, универсальный почтовый оператор Португалии
- [CTT: Empresas do grupo](https://www.ctt.pt/grupo-ctt/a-empresa/quem-somos/empresas-do-grupo/) – CTT Express и CTT Expresso в группе CTT
- [CTT: Prazo para levantar](https://www.ctt.pt/ajuda/particulares/receber/levantar-correspondencia-ou-encomendas-/prazo-para-levantar) – коды Expresso, сроки хранения
- [CTT: Collectt](https://www.ctt.pt/particulares/receber/locais-de-entrega-alternativos/collectt) – сеть Collectt в Португалии
- [CTT: Entrega não conseguida](https://www.ctt.pt/ajuda/particulares/receber/problemas-na-entrega/entrega-nao-conseguida) – неудачная доставка в Португалии
- [CTT: Condições gerais de transporte de Encomendas Expresso](https://www.ctt.pt/transversais/condicoes-gerais-transporte-encomendas-expresso) – сроки претензий
- [CTT: Linhas de Apoio](https://www.ctt.pt/ajuda/particulares/apoio-ao-cliente/contactos/linhas-de-apoio) – телефон, часы работы
- [CTT: Alertas de Phishing](https://www.ctt.pt/transversais/alertas-de-phishing) – поддельные SMS CTT Expresso
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – что читает и показывает Peek, `Recogerán en Delegación`, передача в CTT по кодам `PT`
:::
