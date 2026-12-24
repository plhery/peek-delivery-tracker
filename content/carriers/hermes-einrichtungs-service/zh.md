---
title: Hermes Einrichtungs-Service 追踪：家具大件派送与改期
description: 追踪 Hermes Einrichtungs-Service（HES）德国大件家具与家电派送：单号查找、德语状态中文含义、预约改期及派送点联系。
slug: hermes-einrichtungs-service-tracking
published: 2026-11-26
updated: 2026-12-25
---

Hermes Einrichtungs-Service（HES）是 Otto 集团旗下在德国专门负责家具、大型家电及其他大件重货配送的公司，由两名派送员在约定日期将货物搬运进户。你可以使用 HES 邮件或短信中附带的单号，或商家发货邮件中的单号，在 myhes.de 查询配送进度，也可以将单号直接粘贴到上方输入框中。

## 在哪里找到 Hermes Einrichtungs-Service 追踪单号

对于许多商家，HES 会通过电子邮件或短信发送派送通知并附上你的追踪单号（Sendungsverfolgungsnummer），其预约消息中也会直接附带追踪链接。商家的发货邮件里可能同样包含该单号，或者提供一个单件编号（Kollinummer）。如果尚未收到任何单号，请咨询商家，并参阅[如何找到你的追踪单号](guide:find-tracking-number)（英文）。

HES 表示其追踪单号长度为 16 至 25 位数字。单件编号（Kollinummer）由商家自行设定，因此格式和长度各有不同。常见格式如下：

| 示例（虚构） | 说明 |
| --- | --- |
| `41854829170000364` | 17 位数字，第 11 至 14 位为 `0000`：送货单号（Lieferschein）。 |
| `4185482917000036482` | 同样结构的 19 位数字（也存在 21 位）：另一类 HES 送货单号。 |
| `00482917364058291736` | 以 `00` 开头的 20 位数字：订单中某一件货物的编号（Kollinummer）。 |

请完整输入单号。仅凭单号即可在 myhes.de 查看历史状态；输入收件邮编后可查看更多详情，并在派送当天查看实时车辆位置（Live-Tracking）。

其他承运商也可能使用相同位数（详见[为何不同承运商的单号长度会重叠](guide:tracking-number-formats)（英文））。此外，HES 并非承运普通包裹的 [Hermes](carrier:hermes-de)：它是 Hermes Germany（负责 31.5 公斤以下普通包裹）的独立姐妹公司。在这里把 HES 单号当作 Hermes Germany 包裹添加，会查不到，反之亦然。

## Hermes Einrichtungs-Service 德语状态中文含义

myhes.de 仅提供德语界面，因此无论你以何种语言浏览，追踪状态原文均为德语。按配送通常经历的顺序如下：

| myhes.de 显示状态 | 对你的含义 |
| --- | --- |
| `Deine Sendung wurde elektronisch angekündigt. Weitere Informationen folgen in Kürze.` | 商家已将你的订单信息发送给 HES，货物尚未开始运输。 |
| `Deine Sendung ist im Verteilzentrum eingetroffen und wird in Kürze an dein regionales Auslieferdepot weitergeleitet.` | 货物已抵达 HES 分拨中心。 |
| `Deine Sendung hat unser Warenverteilzentrum verlassen und befindet sich auf dem Weg zum regionalen Auslieferdepot.` | 货物已发出，正运往你所在区域的派送网点。 |
| `Deine Sendung ist in unserem Auslieferdepot eingetroffen und wird für die Auslieferung vorbereitet.` | 货物已抵达负责派送的当地网点，正在备货准备派送。 |
| `Wir planen aktuell die Zustellung deiner Bestellung. Zur Terminabstimmung wirst du in Kürze von unserem digitalen Assistenten Hermine telefonisch kontaktiert.` | 网点正在排班，HES 数字助手 Hermine 很快会致电与你商定派送日期。 |
| `Der Liefertermin deines Auftrags wurde dir per SMS mitgeteilt.` | 派送日期与时间窗口已通过短信通知你。 |
| `Du hast den Liefertermin bestätigt.` | 你已确认预约的派送时间。 |
| `Der geplante Liefertermin wurde verschoben.` | 原定派送日期已调整，新安排将随后通知。 |
| `Deine Sendung befindet sich auf Tour. Starte das Live-Tracking, um die geografische Echtzeit-Verfolgung des Auslieferfahrzeugs zu verfolgen.` | 派送车今日已在出车途中。 |
| `Deine Sendung wurde erfolgreich zugestellt.` | 已成功送达。 |

预约通知状态也可能显示为 `per E-Mail mitgeteilt`（通过电子邮件通知）或 `telefonisch mitgeteilt`（通过电话通知），有时会出现在分拨中心扫描之前。网点扫描记录可能会按每件货物重复出现一次。

送达日期栏可能出现两句提示：`Liefertermin wird in Kürze bekanntgegeben.` 表示尚未确定派送日期；`Bitte setze dich zwecks Terminvereinbarung mit deinem Auslieferdepot in Verbindung, damit wir deine Sendung zustellen können.` 表示 HES 没能联系上你，请致电或发邮件联系你的派送网点（联系方式见下文），因为未商定预约时间前无法派送。

## 预约派送、派送未成功与更改日期

**何时送达。** 预计送达时长以商家商品页面说明为准。HES 会与你约定具体日期并安排在三个时段之一（可选晚间时段），通过电话、短信、电子邮件或信函通知；派送人员还会在到达前约一小时致电。出车开始后，myhes.de 的实时追踪会将送达时间窗精确到 10 分钟。

**派送员提供哪些服务。** 两人团队会将货物搬运上楼并摆放到你指定的位置。是否包含组装、家电安装连接、带走包装材料或回收旧家电，取决于商家为你预订的服务项目，请向商家确认。如楼道狭窄或楼梯陡峭，请提前告知 HES 并预留停车位，否则派送预约可能需要延期。旧家电必须提前做好准备：洗衣机需排空积水，冰箱需提前除霜。大件服务不提供自提点或快递柜。

**更改派送日期。** 最迟在派送日前一天中午 12 点前，在 myhes.de 打开订单并点击“Liefertermin ändern”（更改派送日期）。视合作商家而定，你可以直接自选新日期，或由派送网点与你联系。在线改期仅限使用一次；之后如需再改，请致电或发邮件联系你的派送网点。

**人不在家怎么办。** 你可在订单详情中授权由邻居代收，或签署无接触放置许可，将货物放置在你物业内避雨且隐蔽的位置。选择该放置点风险自负：HES 声明一旦授权放置，你对 HES、派送员及商家不再享有丢失或损坏索赔权，且该许可仅对当前一次预约有效。如果派送未成功，HES 会联系你重新安排日期，最多尝试三次，之后货物将退回商家。

**修改收货地址。** 请联系商家：HES 无法直接更改地址，有时甚至需要重新下单。

## 货物损坏、取消订单或无更新怎么办

HES 仅面向企业客户提供服务，因此向你售出商品的商家是你的理赔对接方。

**送达时发现损坏。** 若外包装或货物有明显损坏，请当场让派送员记录在案。你可以直接拒收，货物将自动退回商家，随后联系商家处理。签收后才发现的损坏也需联系商家。

**退货与取消。** 如需退货，请联系商家由其向 HES 预约上门取件，派送团队会另行通知取件日期。如需取消派送，HES 常见问题页面指引你联系你的客服（Kundenservice）。

**多日无更新。** 请先检查 myhes.de 页面上的送达日期提示栏，再咨询你的派送网点或商家。[物流不更新的常见原因](guide:tracking-not-updating)（英文）也总结了常见情况。

## Hermes Einrichtungs-Service 客服与联系电话

- **你的派送网点：** HES 不设面向收件人的全国统一热线。负责派送的当地网点电话、电子邮箱和工作时间显示在 myhes.de 的订单详情内“Dein HES Kundenservice”一栏。联系时请提供你的追踪单号。
- **在线助手：** 除网点客服外，数字助手 Hermine 也可解答问题。
- **购买商家：** HES 的联系页面会将关于具体货件的咨询引导至你的商家或 myhes.de 追踪页面。
- **总部电话：** 位于勒讷（Löhne）的总部电话 +49 5732 103-0 不提供货件查询服务。

在荷兰、奥地利和瑞士，HES 通过当地合作伙伴派送（TSN Groen、Gebrüder Weiss、Sieber Transport AG），并未在当地公开收件人服务渠道，请直接联系商家。

Hermes Germany 不发送短信，但 HES 会发送短信，因此来自 HES 的短信可能是正规通知。

## 使用 Peek 追踪 Hermes Einrichtungs-Service

对于第 2 至 4 位为一年中某一天（001 至 366）、第 11 至 14 位为 `0000` 的 19 位送货单号，[Peek](/) 会直接只向 HES 查询。采用同样格式的 17 位单号也可能属于 DHL eCommerce，21 位单号也可能属于 SEUR，因此 Peek 会同时询问两边。Peek 不会向 HES 查询 20 位单件编号（Kollinummer）。如果 Peek 显示了其他承运商或未匹配到，请点“更换”（已添加的包裹点“更换快递公司”）并选择 Hermes Einrichtungs-Service，系统随即会直接在 myhes.de 查询且无需提供邮编。请粘贴单号本身，而不是 myhes.de 网页链接。

Peek 会保留 HES 原始德语表述显示当前状态与历史记录，在 myhes.de 提供预约信息时显示计划派送日期及时间窗口，并显示售出商品的商家或经销商名称以及签收时间。由于 HES 不返回地点信息，地图上不会显示轨迹，也不会显示派送车实时定位。已取消或已退回的订单会标记为异常状态。你的姓名、地址和派送备注不会被展示，所有时间均按德国时间解析。

当你在 Peek 中打开包裹页面，或在派送当日开着通知时，Peek 最多每 10 分钟检查一次；在派送出车当天，只要 HES 自己的查件系统正常响应，自德国时间早上 6 点起每 2 分钟检查一次（若 HES 给出的时间窗口在 6:30 之后开始，则从窗口开始前半小时起；仅通过物流查询服务时，每小时一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次）。其余情况每小时检查一次。派送当天如果连续几小时没有新动态，Peek 会降低检查频率；已给出派送时段的包裹除外。若停留在“已生成面单”或“已揽收”超过 12 小时，或连续两天没有新动态，改为每小时检查一次；在“已生成面单”停留超过七天后，每 6 小时检查一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当最新扫描距今已满四天，且订单仍处于“已生成面单”、“已揽收”或“运输中”时，Peek 会用该次扫描的日期加以标记，例如“自10月12日周一起没有物流更新”。包裹页面随后会显示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”，并提供指向 myhes.de 上 HES 常见问题的“向 Hermes Einrichtungs-Service 寻求帮助”链接。如果超过三周没有新扫描，页面会显示“已超过三周没有新动态。如果还没收到，请联系卖家。”

Peek 可以按“每次扫描”、“重要环节”或“仅派送当天”通知你。

## 关于 Hermes Einrichtungs-Service 物流查询的问题

### Hermes Einrichtungs-Service 是什么服务？

它是 Otto 集团设于德国勒讷（Löhne）的两人搬运大件配送服务，当商品体积过大或过重、不适合普通快递承运时，由商家委托其派送。个人无法自行下单寄件，其客户均为商家、平台和制造商。

### Hermes Einrichtungs-Service 和 Hermes 是同一家公司吗？

不是。它是负责 31.5 公斤以下普通包裹的 Hermes Germany 的独立姐妹公司。两家公司使用各自的追踪网站：HES 为 myhes.de，普通包裹为 myhermes.de。

### 为什么实时追踪（Live-Tracking）无法使用？

实时追踪仅在当天派送车正式出车后才会开启，并且 myhes.de 需要你输入收件邮编才能查看。连续多次输错邮编会导致详情查询被锁定。

### Hermes 周六会派送家具吗？

这取决于商家与 HES 签订的合同是否包含该项服务：周六派送、晚间派送以及 48 小时内送达的“Speed on”服务均属于商家可加选的附加项目，请向商家确认。

:::sources
- [HES：收件人服务（英文）](https://www.hes.de/en/services-for-recipients/) – HES 简介、两人搬运入户、预约流程与实时追踪
- [HES：收件人服务（德文）](https://www.hes.de/de/services-fuer-empfaenger/) – 时间窗口、提前致电、搬运与安装服务、数字助手 Hermine 及附加服务
- [HES：货件追踪](https://myhes.de/de/sendungsverfolgung) – 单号与邮编要求、德语状态原文与送达日期栏提示文本
- [HES：常见问题](https://myhes.de/de/faq) – 单号查找、在线改期、放置授权、派送尝试次数、损坏与退货及网点联系
- [HES：联系我们](https://www.hes.de/de/kontakt/) – 货件咨询指引与 Hermes Germany 独立姐妹公司说明
- [HES：法律声明](https://www.hes.de/de/impressum/) – 总部电话及追踪详情中的派送网点联系方式
- [HES：国际配送](https://www.hes.de/de/versenden/versand-ins-ausland/) – 荷兰、奥地利与瑞士合作派送商信息
- [Hermes Germany：安全提示](https://www.myhermes.de/sicherheit/) – 关于 HES 会发送通知短信的说明
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Peek 读取的内容
:::
