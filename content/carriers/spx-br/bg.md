---
title: SPX Express Бразилия проследяване: Shopee и статуси
description: Проследете пратка SPX Express (Shopee Xpress) в Бразилия: номера BR, статуси на португалски, 3 опита за доставка, Agência Shopee и възстановявания.
slug: spx-express-brazil-prosledyavane-na-pratka
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) е собствената логистична мрежа на Shopee в Бразилия, която доставя поръчки Entrega Padrão до вратата ви (до 3 опита) или до пункт за получаване Agência Shopee (съхранява се 7 работни дни). Проследете своя номер за проследяване `BR` в приложението Shopee („Eu“ > „Minhas Compras“ > „Status de Envio“), на spx.com.br или като го поставите в полето по-горе.

## Номер за проследяване SPX Express: къде да го намерите

В приложението Shopee отворете „Eu“ (Аз) > „Minhas Compras“ (Моите покупки), изберете поръчката под „A Caminho“ (На път; някои статии на Shopee я наричат „A Receber“, За получаване), след което докоснете „Status de Envio“ (статус на доставката) за всяка актуализация. Shopee добавя номера за проследяване там автоматично веднага щом съществува, заедно с очакваната дата на доставка.

Това са форматите, които Peek разпознава (цифрите са измислени):

| Формат | Какво е |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 цифри и последна цифра. |
| `BR482910573649X` | SPX Express: `BR`, 12 цифри и последна буква. |
| `BR482910573649XSPXLM48291057` | SPX Express: такъв номер, последван от `SPXLM` и 8 цифри, както на етикет от маркетплейс. |
| `EA482910576BR` | Две букви, девет цифри и `BR`: код на [Correios](carrier:correios-br), а не на SPX. |

Идентификаторът на поръчката („ID do pedido“) не е номер за проследяване, но Shopee може да го поиска, когато се свържете с обслужването на клиенти.

Не всяка поръчка в Shopee пътува със SPX. Shopee изброява Entrega Padrão (Shopee Xpress), Entrega Correios, чийто код работи и в сайта на Correios, и Entrega do Vendedor, където продавачът доставя и актуализира статуса. За поръчки от чужбина Shopee посочва Correios, с локален номер за проследяване в приложението, или своя партньор Anjun Courier. Все пак собственото проследяване на SPX има редове и за някои пратки от чужбина (по-долу).

## Какво означават статусите за проследяване на SPX

SPX пише проследяването си на португалски; някои редове завършват с мястото след двоеточие.

| Ред от SPX | Какво означава за вас | Peek показва |
| --- | --- | --- |
| `Pedido em preparação` | „Поръчката се подготвя“: продавачът я подготвя. | „Label created“ |
| `Pedido postado …` | „Поръчката е предадена“: продавачът я е оставил в пункт за приемане (spx.com.br добавя града); SPX я взима оттам. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Поръчката ви беше взета“: вече е в SPX. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Пристигна в логистичен център. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Напусна логистичен център. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Сортира се; SPX посочва да очаквате нови актуализации до 1 ден. | „In transit“ |
| `Pedido em trânsito` | На път между центрове. Между щати или отдалечени градове, казва Shopee, пратката прекарва дни в транспортния камион и следващият ред се появява едва след разтоварване и сканиране в разпределителния център във вашия щат. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | На разнос към адреса ви в следващите няколко часа. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Доставката не можа да бъде завършена този ден; SPX казва, че ще опита отново на адреса ви възможно най-скоро. Вижте опитите по-долу. | „Delivery attempted“ |
| `Pedido entregue` | Доставена. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Връща се към продавача; по-дългият ред само добавя „моля, изчакайте“. | Връща се към подателя |
| `Pedido devolvido` | Върната на продавача. | „Returned to sender“ |
| `Pedido descartado` | След неуспешна доставка пратката е била бракувана: нито е доставена, нито е върната на продавача. Попитайте Shopee за нея. | „Needs attention“ |

Някои пратки вместо това получават редове от собствения автопарк за доставка на SPX, започващи със `Seu pacote`, сред които `Seu pacote foi recebido pelo centro de triagem` (в сортировъчен център), `Seu pacote foi recebido pelo centro de distribuição` (в центъра, който доставя до вас), `Seu pacote está sendo entregue pelo entregador` (на разнос, първо с хъба; сам по себе си, изпратен в деня на създаване на поръчката, се тълкува като в транзит) и `Seu pacote foi entregue` (доставена). Peek показва същите етапи за тях, например „Out for delivery“.

**Пратки от чужбина.** Редовете, започващи с `[China]`, са сканирания в Китай, като `[China]O pedido foi liberado na alfândega de exportação` (преминала експортна митница). След това идват `Pedido chegou no Brasil` (в Бразилия е), `Pedido está na alfândega de importação` (на бразилска импортна митница), `Pedido em inspeção na alfândega de importação` (на проверка) и `Import Customs Cleared`, на английски: митницата я освободи. Peek показва „At customs“ за двата митнически реда, а след `Import Customs Cleared` отново „In transit“.

Един ред е лоша новина: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Митницата е отказала вноса и пратката ще бъде върната или конфискувана; Peek показва „Needs attention“. Попитайте Shopee: възстановяванията за поръчки от чужбина следват обичайните стъпки (по-долу).

## Доставка със SPX: опити, ключова дума и Agência Shopee

**Срокове.** Нито вие, нито продавачът можете да запазите дата или час за доставка. Shopee дава от 1 до 25 работни дни за поръчки от продавачи в Бразилия, считано от вземането, и обикновено от 30 до 50 календарни дни за международни поръчки. Страницата на поръчката показва очакваната ви дата.

**Опити.** Партньорите за доставка на Shopee правят 3 опита, преди поръчката да се върне на продавача, а сумата за неуспешна доставка се възстановява автоматично. Адресът може да се промени само веднъж, преди потвърждаване на плащането. След това решението на Shopee е да оставите опитите да изтекат и да получите възстановяването.

**Ключовата дума (palavra-chave).** Някои поръчки получават случайна парола, която казвате на шофьора на вратата; само някой, който я знае, може да вземе пратката. Намира се на страницата на поръчката, както и в имейла и известието от Shopee. Ако няма да сте вкъщи, дайте я на доверен човек, например съсед или портиера (porteiro) на сградата. Никога не я казвайте, преди пратката да е в ръцете ви, и отказвайте доставка на чуждо име или адрес.

**Получаване в Agência Shopee („Retire Fácil“).** Където се предлага, изберете го при плащане под „Opção de Envio“ (опция за доставка) > „Ver mais“ (виж повече) > „Retire Fácil“ (лесно получаване); по-късно не можете да превключите на доставка до адрес. Когато пратката пристигне, Shopee изпраща PIN код по WhatsApp, имейл или в приложението, където страницата на поръчката показва и последния ден за получаване. Покажете PIN кода и номера за проследяване на гишето; всеки с двете може да я вземе вместо вас. Имате 7 работни дни, след което SPX прибира пратката обратно. Ако дадена агенция временно не е налична, Shopee може да достави на адреса ви по подразбиране. [Картата на SPX](https://spx.com.br/service-point) намира агенции: изберете „Retirar um pacote“ (вземи пратка).

## Пратки от чужбина: Remessa Conforme и данъци

Receita Federal включва Shopee сред магазините, сертифицирани в програмата Remessa Conforme (PRC). В сертифициран магазин вносното мито и ICMS се плащат при плащането на поръчката. Проверете дали данъците се показват на екрана за плащане: ако не, Receita казва, че ще бъдат начислени при пристигането на пратката и губите намаленото мито.

Ставките на страницата на Receita (актуализирана на 12 юни 2026 г.):

- **Вносно мито** в сертифициран магазин, за пратка до частно лице, по декларации, регистрирани от 12 май 2026 г.: 0% до US$50 митническа стойност (стоки, транспорт и застраховка); над US$50 — 60%, като от митото се приспада еквивалентът на US$30.
- **ICMS**, щатският данък: в момента 17% до 20% в зависимост от щата, независимо дали магазинът е сертифициран.

Shopee казва, че нередовен CPF (данъчен номер) може да блокира международна покупка, а вносните данъци не се възстановяват. Ако митницата задържи поръчка, доставяна от Anjun Courier, Shopee иска доказателство за плащане и цена, копие на документ за самоличност и формуляра за стойност на Receita (RCV). За пратка на Correios проверете за чакащи действия в проследяването на Correios; вижте [Correios Brazil](carrier:correios-br). Receita не изпраща платежни нареждания (boletos), не звъни и не пише имейли за събиране на тези данъци.

## Пратка SPX без актуализации, закъсняла или неполучена

**Дни без актуализация.** Shopee казва, че това е често срещано: проследяването се променя само когато пратката бъде сканирана в нов център, така че дълги пътувания между щати, уикенди и опашки в хъбовете го оставят неподвижно. Маршрут, който изглежда се отдалечава от вас, също е част от плана. Обикновено няколко стъпки се появяват наведнъж, когато пратката излезе за разнос. Вижте [проследяването не се обновява](guide:tracking-not-updating).

**Номерът не работи.** Пратката може още да не е взета, или номерът да е грешен или още да не е в системата. Попитайте продавача в чата на Shopee; Shopee казва, че това не означава, че пратката е изгубена.

**Закъсняла.** Изчакайте очакваната дата да отмине. Оттогава можете да поискате възстановяване: „Eu“ > „A Caminho“ > поръчката > „Pedido de Reembolso“ (заявка за възстановяване), причина „Não recebi o pedido“ (Не получих поръчката). Продавачът има 2 дни да отговори, иначе възстановяването минава автоматично. Shopee казва, че повечето закъснели поръчки пристигат до 5 дни след очакваната дата.

**Доставена, но неполучена.** Проверете при съседи, семейството и рецепцията или портиера (porteiro) на сградата, след това поискайте възстановяване в приложението: за Entrega Padrão в рамките на 7 дни от доставката. Shopee може да възложи разследване на превозвача („acareação“): може да се свържат с вас по WhatsApp или имейл, или шофьорът да се върне. Повече в [доставена, но неполучена](guide:delivered-not-received).

**Върната.** След `Pedido será devolvido ao vendedor` пратката пътува обратно. Shopee възстановява автоматично сумата за неуспешна доставка; вижте [върната на подателя](guide:returned-to-sender).

## Контакт със SPX Express: през Shopee

Shopee казва, че не можете да се свържете директно с превозвача за проследяване или доставка: Shopee обработва това в рамките на своята Garantia Shopee (гаранция на Shopee). Начини за връзка със Shopee:

- **Chat Shopee**: в приложението „Eu“ > „Central de Ajuda“ (Помощен център), превъртете до „Atendimento ao Cliente“ (Обслужване на клиенти) и изберете „Chat Shopee“. От понеделник до петък 8:00 до 22:00, уикенди 8:00 до 20:00, време на Бразилия.
- **Формуляр за заявка**: по всяко време от [страницата с работното време на обслужването на клиенти](https://help.shopee.com.br/portal/4/article/141507). Подгответе идентификатора на поръчката.
- **Шофьор с неподходящо поведение**, например искане на допълнителни пари: докладвайте чрез Chat Shopee.
- **Все още нерешено?** Shopee Brasil е в [consumidor.gov.br](https://www.consumidor.gov.br), държавната платформа за жалби. Компаниите там се ангажират да отговорят до 10 дни. Нужен ви е акаунт gov.br със сребърно или златно ниво.

> Shopee се свързва с вас само чрез официални канали, като приложението, потвърдени профили в социалните мрежи или имейли, завършващи на shopee.com. Доставката винаги се плаща в приложението: съобщение, което иска плащане за доставка другаде, е измама. Вижте [измамни SMS-и за доставка](guide:delivery-scam-texts).

## Проследяване на пратка SPX Express с Peek

[Peek](/) разпознава SPX Express Brazil веднага по `BR` номер с 12 цифри и последна цифра или буква. Връзка за проследяване от spx.com.br (`/track?` или `/detail/` с номера) също разпознава SPX, дори когато текстово съобщение я изписва без `https://`. Търсенето на SPX в Peek приема само `BR` номера, не идентификатори на поръчки в Shopee.

Peek чете същото проследяване като spx.com.br и показва статуса, собствените редове на SPX (на португалски, няколко на английски), мястото, което SPX дава за сканирания в своите центрове, хъбове и пристанища, и часа на доставката. Показва и някои редове, които страницата на SPX скрива, като `Seu pedido chegou ao último centro logístico` (пристигна в последния логистичен център) или неуспешно вземане от продавача („Label created“). Когато неуспешното вземане идва след `Pedido postado …`, то се е случило в пункта за приемане: пратката остава там и Peek показва „Received by carrier“, освен ако SPX не посочва, че продавачът не е подготвил поръчката („Label created“). Няма очаквана дата на доставка, тегло, пункт за получаване или партньор за доставка. При споделена връзка редът за доставка показва само „Delivered“, без името на приелия пратката. Поръчката, нейната ключова дума, PIN кодът за Agência и възстановяванията остават в приложението Shopee.

Докато SPX още не познава номера, Peek показва „Waiting for SPX Express Brazil“ и продължава да проверява. Ако SPX все още не го познава два дни по-късно и нищо друго не е отговорило за него, Peek съобщава това и добавя, че пратка от чужбина може да се появи едва след няколко дни. В Peek акаунт номерът след това се проверява отново само 3 и 7 дни след добавянето, а след 14 дни проверките спират, освен ако някой не опресни пратката ръчно или не отвори връзката ѝ. Ако пратката все още е на път и минат 4 дни без ново сканиране, Peek показва „Get help from SPX Express Brazil“, което отваря страницата с работното време на обслужването на клиенти на Shopee.

Докато пратката е отворена или в деня на доставката с включени известия, Peek проверява до веднъж на 10 минути, или на всеки 2 минути от 6:00 местно време в деня, в който SPX сканира пратката като излязла за доставка, докато отговаря собственото проследяване на SPX; иначе на всеки час. В деня на доставката след няколко часа без новини Peek проверява по-рядко. Само чрез услуги за проследяване: на всеки час, на всеки 3 часа след спокоен ден и до веднъж на 15 минути в този ден, докато я държите отворена или известията са включени. След два дни без новини (12 часа, докато пратката все още показва „Label created“ или „Received by carrier“) Peek проверява на всеки час, и на всеки 6 часа след седем дни без новини при „Label created“. Когато известията за пратката са изключени и никой не е отварял Peek или връзката към нея през последния час, Peek я проверява на всеки 6 часа, дори когато пратката е за разнос. Може да ви уведомява с „Every scan“, „Important steps“ или „Delivery only“. Не може да се свърже със SPX или Shopee вместо вас.

## Въпроси за проследяването на SPX Express Brazil

### SPX Express същото ли е като Shopee в Бразилия?

Да, това е собствената официална логистична мрежа на Shopee в Бразилия, управлявана от SPX Express Brasil Ltda. чрез над 100 логистични хъба и 11 разпределителни центъра.

### Как да проследя BR номер на пратка SPX Express?

Отворете приложението Shopee („Eu“ > „Minhas Compras“ > вашата поръчка > „Status de Envio“), въведете номера за проследяване `BR` на spx.com.br или го поставете в Peek по-горе.

### Какво означава „Pedido em rota de entrega para seu endereço“?

Пратката е на разнос към адреса ви и SPX казва да я очаквате през следващите няколко часа. Ако поръчката има ключова дума за доставка (palavra-chave), пригответе я за шофьора.

### Колко време отнема SPX Express и колко опита прави?

Shopee дава от 1 до 25 работни дни от вземането за поръчки в Бразилия и обикновено от 30 до 50 календарни дни за международни поръчки. Партньорите правят 3 опита за доставка, преди да върнат пратката за автоматично възстановяване; пунктовете за получаване Agência Shopee съхраняват пратки 7 работни дни.

### Мога ли да се свържа директно със SPX Express Brazil?

Shopee казва не: тя обработва цялото проследяване, проблемите с доставката и възстановяванията чрез Chat Shopee (понеделник до петък 8:00 до 22:00, уикенди 8:00 до 20:00 време на Бразилия) или формуляра за заявка на обслужването на клиенти.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – интегрирана логистика на Shopee в Бразилия, хъбове и разпределителни центрове, поле за проследяване, търсачка на Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – проследяване в приложението Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – карта на агенциите, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – собствена официална логистика на Shopee в Бразилия
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – име, вземане, разпределителен център, партньори
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – видове доставки, проследяване в приложението, без директен контакт с превозвача, 3 опита
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – кодове на Correios
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – номер за проследяване, споделен автоматично
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – очаквана дата, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – идентификатор на поръчка
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – доставка от продавача и връзка за проследяване
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios за поръчки от чужбина
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios или Anjun Courier, документи, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 до 25 работни дни, 30 до 50 дни
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – без запазване на час, опити, автоматично възстановяване
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – промени на адрес
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – ключова дума, 3 опита, възстановяване
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – доверен човек
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – отказ на грешна доставка
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, известия, PIN, краен срок
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN и номер за проследяване, 7 работни дни, SPX я прибира обратно, без превключване, пренасочване
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – без ежедневни актуализации, дни в камиона между щати, 5 дни след очакваната дата
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – промени на маршрута
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – причини, попитайте продавача
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – стъпки за възстановяване, 2 дни за продавача
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – проверки, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 дни след доставка
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, работно време
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – работно време, формуляр за заявка
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – докладване на шофьор
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – официални канали, доставката се плаща в приложението
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – нередовен CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – същите стъпки за възстановяване, вносните данъци не се възстановяват
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – ставки от 12 май 2026 г., ICMS, плащане, измами
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – данъци при плащане
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – сертифицирана Shopee
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 дни, ниво на акаунт gov.br
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – редове за статус на SPX, формати на номера, връзки, какво показва Peek
:::
