---
title: nox NachtExpress 快递查询：条码格式、状态与夜配说明
description: 查询德国 nox NachtExpress 夜间急件：条码规则、德语扫描状态含义、约定投放点夜间派送、破损申报时限与客服电话。
slug: nox-nachtexpress-kuaidi-chaxun
published: 2026-11-29
updated: 2026-11-29
---

nox（nox NachtExpress）是一家德国夜间急件快递公司（nox Germany GmbH），总部位于 Langenfeld。它为企业运送备件及其他紧急货物，下午揽收、夜间派送，通常在德国时间早上 8:00 前送达与收件人约定的投放点（如保险箱、车库、维修车间或服务车后备箱）。你可以在 [nox 查询页](https://trackandtrace.app.nox.express/scannungen)输入条码查询，或将单号粘贴到上方输入框中。官网查询页为德语，下文表格为你逐一解析。

## nox 条码：格式是什么及在哪里查找

nox 将运单号称为条码（barcode）。每件包裹必须贴有 nox 面单，由寄件人在下单时生成，因此寄件人也掌握该条码。没有单号？请询问寄件人，或查看[如何查找你的运单号](guide:find-tracking-number)。Peek 代码中支持的格式如下：

| 条码（虚构） | 说明 |
| --- | --- |
| `220004829173640715482917` | 以 22000 开头的 24 位数字：客户代码、000、寄件人客户号、面单打印日期和序列号。Peek 目录识别该格式。[Ciblex](carrier:ciblex)、[InPost](carrier:inpost)、[bpost](carrier:bpost) 和 [Austrian Post](carrier:austrian-post) 也使用 24 位数字。 |
| `SWR482917364058291736405` | SWR 加 21 位数字：旧版 nox 条码。 |
| `RA1482917364058482917364` | RA，后跟 1 或 2（取件类型）、12 位客户字母或数字及 9 位序列号：退件条码。 |
| `C48291736405829173640582917364` | C 加 29 位数字：寄件人自有条码，nox 查询页同样返回结果。 |
| `trackandtrace.app.nox.express/scannungen/SWR482917364058291736405` | 指向 nox 查询页单个货件的链接。可直接将完整链接粘贴到 Peek。 |

其他 nox 条码为 24 位数字，在 000 前带有不同的两位客户代码。在 Peek 中，空格不影响识别，小写字母也可正常使用。

## nox 物流状态中文解析

nox 查询页为每条扫描显示 `Status`（状态）、`Scanort`（扫描地）、`Bemerkung`（备注）、`Datum`（日期）和 `Uhrzeit`（时间）。在 nox 术语中，Collo 指货件中的一个包裹，Niederlassung 指 nox 分公司网点。

| nox 显示 | 对你的含义 | Peek 状态 |
| --- | --- | --- |
| `Collo durch Versender bereitgestellt zur Abholung` | 寄件人已备好包裹等待 nox 揽收。nox 尚未拿到包裹。 | “已生成面单” |
| `Collo in der nox Niederlassung eingetroffen` | 包裹已到达 nox 网点。 | “运输中” |
| `Collo von der nox Niederlassung weiterverladen` | 网点已装车转运至下一网点。 | “运输中” |
| `Collo steht am Lager in nox Niederlassung, Zustellung nicht im geplanten Zeitfenster` | 包裹暂存网点，未在原定时间窗内派送，将在后续夜间派送。 | “运输中” |
| `Collo in nox Zustellfahrzeug geladen` | 已装上派送车辆。 | “派送中” |
| `Collo von nox zugestellt` | 已签收：通常已免签放在约定投放点。 | “已签收” |

如果查询页提示 `Der von Ihnen angegebene Barcode ist uns nicht bekannt.`，表示 nox 不认识该条码，请向寄件人核对。如需查看更多详情或提交投诉，查询页会要求校验收件人邮编：点击 `PLZ validieren/Reklamation erfassen`。

## nox 如何派送：夜间送至约定投放点

**时间。** nox 通常在德国时间 14:00 至 18:00 之间向寄件人揽收。根据 nox 条款，NachtExpress 于次日送达（周二至周六，含法定节假日），原则上在德国时间 8:00 前完成。寄件人可预订 7:00 前或 6:00 前送达。nox 还将周末及节假日派送作为单独服务出售（WochenendService）。重量超过 100 公斤，或长度超过 3.20 米、宽度超过 1.20 米、高度超过 1.50 米的包裹，送达时间可能有所不同。发往北海和波罗的海岛屿的货件不承诺送达时间。

**地点。** nox 在许多客户仍在休息的夜间派送，因此通常免签放在事先约定的投放点。nox 给出的示例包括：

- 贵公司场地内的独立货箱；
- 维修车间、洗车房、休息室或车库；
- 维修技师服务车辆的后备箱；
- 由司机当面交给门卫；
- nox 的 24 小时服务站点之一，例如全天候营业的加油站。

**设置投放点。** 可随时在 nox 在线工具 [ready2nox](https://ready2nox.de/) 中附上照片和说明登记或更新投放点。按 nox 条款，这是唯一生效的设置方式，且在你再次修改前一直有效。包裹放入该投放点即视为已送达。

**未设置投放点。** 根据 nox 条款，nox 可将货件留在你的地址。若遗失风险明显过高，nox 可以不予派送并退回寄件人。

**网点自提。** 作为额外服务，你也可以选择到 nox 网点自提，由 nox 为你代管。

**送达证明。** 现场无人时，nox 会拍摄包裹及放置位置作为凭证保存。对于能够证明合法利益的请求方，nox 可按个案决定是否提供照片，但不承担法定提供义务。

**德国境外。** nox 通过姐妹公司和合作伙伴覆盖欧洲另外 20 个国家。跨境寄件需寄件人事先与 nox 达成协议，且各国投诉规则可能不同。

## nox 货件延误、破损或遗失处理

如需补发货物，请联系发货企业。

**没有动静。** 如果只有 `Collo durch Versender bereitgestellt zur Abholung` 一条记录，说明 nox 尚未揽收，请询问寄件人。如果暂存网点，将在后续夜间派送（见上表）。遇延误请使用 nox 查询页：校验邮编后选择 `Laufzeitverzug`（时效延误）或 `Sonstige Anliegen`（其他事项）。另见[物流轨迹为什么停止更新](guide:tracking-not-updating)。

**显示已签收但没收到。** 请先检查约定投放点，再查看公司使用的其他收货处，询问门卫或可能收件的技师车辆，并赶在下文时限前尽快通知 nox。更多见[显示已签收但未收到](guide:delivered-not-received)。

**破损。** 对于 NachtExpress，所有投诉和破损报告必须在派送当天德国时间 12:00 前书面提交并附说明；若当天为周六、周日或节假日，截止时间为下一个工作日 12:00。笼统的保留声明无效，超过期限 nox 条款将免除其责任。请保留货物及原包装以供 nox 查验和收回，否则 nox 不承担责任。可在查询页校验邮编后提交（破损表单为 `Reklamation einer Beschädigung`），或通过 nox 联系表单、客户门户申报。详见[包裹破损](guide:damaged-parcel)。

**清关。** nox 网页仅将清关作为面向客户的进出口服务提及。请咨询寄件人，并参考[海关扣留与清关指南](guide:customs)。

## nox 联系方式与客服

Peek 无法代你联系 nox 或寄件人。nox 官网公布的信息如下：

- **客户服务**：+49 (0) 4224 920 000，周一至周五德国时间 7:00 至 17:00，或发邮件至 customerservice@nox-nachtexpress.de（见 nox 查询页）。
- **联系表单**：[nox 联系表单](https://www.nox.eu/de/de/kontakt/kontaktformular/)，可用于咨询和投诉。
- **投诉申报**：在查询页校验邮编后提交。表单（延误、破损、其他）会询问你是收件人（Empfänger）、寄件人（Versender）还是下单运输的第三方。
- **公司信息**：nox Germany GmbH, Katzbergstr. 3, 40764 Langenfeld, Germany；welcome@nox.eu。

企业如需统一追踪名下全部货件，需在 nox 客户门户开设账号，可通过联系表单申请。

## 用 Peek 追踪 nox 货件

Peek 无法仅凭单号确认归属 nox：其 22000 条码与 Ciblex、InPost、bpost 和 Austrian Post 长度相同，且 Peek 不按格式自动匹配其余 nox 条码。请照常粘贴：Peek 支持超过 5,500 家快递公司。添加 22000 条码时，Peek 会询问使用该格式的承运商，优先询问你所在国家的公司（“正在查询物流服务…”），当 nox 查询页查到记录时显示“nox 有这个包裹的记录。”如果多家同时查到，由你选择。

如果暂未查到，包裹会显示“暂无物流记录”并继续查询；手动选择 nox 后会显示“等待 nox 更新”。手动选择时，请点“更换”选择 nox：对于 22000 条码，它列在“符合这个单号”下；对于 SWR、RA 或 C 条码，请直接搜索（搜索 NOX Nachtexpress、Innight Express 或 TNT Innight 也可找到）。对于已添加的包裹，使用“更换快递公司”。如果你为其他格式的单号选择 nox，Peek 会提示它“不使用这种格式的单号”且不会向 nox 查询：添加后除非有第三方物流查询服务查到记录，否则会显示“请检查运单号”。来自 trackandtrace.app.nox.express 或 tcs.app.nox.express 的查询链接会立刻归属 nox。

Peek 会读取状态、每条扫描的德语原文及时间（按德国时间解读）和送达时间。它省略扫描地点和备注，也不要求输入邮编，因此不展示校验邮编后查询页才显示的内容。Peek 不显示预计送达日、重量、投放点、送达照片或签收人姓名。

无论昼夜，只要你在 Peek 中打开货件页面，或在派送当天开启通知，Peek 最高每 10 分钟查询一次；在 nox 扫描货件进入派送当天，自德国时间 6:00 起，只要 nox 官网查询页正常响应，Peek 每 2 分钟查询一次（仅通过第三方物流查询服务时每小时一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次）。两天没有新动态（停留在“已生成面单”或“已揽收”满 12 小时）后，Peek 改为每小时查询一次；停留在“已生成面单”满七天后改为每 6 小时查询一次。如果该货件已关闭通知，且过去一小时内无人打开 Peek 或该货件的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当最新扫描已过去四天且货件仍处于“已生成面单”、“已揽收”或“运输中”时，Peek 会标出最新扫描日期，例如“自10月12日周一起没有物流更新”。离开“已生成面单”阶段后，页面还会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”由于 Peek 未录入 nox 帮助页，不会附带帮助链接。超过三周没有新扫描时，会提示“已超过三周没有新动态。如果还没收到，请联系卖家。”

Peek 支持按“每次扫描”、“重要环节”或“仅派送当天”发送通知。它无法代你设置投放点或提交投诉。

## nox 查询常见问题

### 什么是 nox NachtExpress？

位于 Langenfeld 的 nox Germany GmbH 提供的夜间急件快递服务。傍晚前揽收的货物会在下一个工作日上班前送达收件人。其核心行业为汽车、商用车、工程机械和农业，并提供医疗行业专项方案。

### nox 什么时候派送？

在夜间派送，原则上于德国时间 8:00 前送达，周二至周六（含法定节假日）。寄件人可预订 7:00 前或 6:00 前送达。

### nox 会把货件放在哪里？

放在你在 nox 的 ready2nox 工具中为地址约定的投放点。如果未设置投放点，nox 可直接留在你的地址。

### nox 需要签收吗？

通常不需要：nox 采用免签派送，常在现场无人时完成，并对放置后的包裹拍照存证。若有门卫，司机则会当面移交。

### 收到破损的 nox 货件如何申报？

NachtExpress 货件须在派送当天德国时间 12:00 前，通过 nox 查询页或联系表单书面申报，并保留货物及原包装。如派送日恰逢周末或法定节假日，截止时间顺延至下一个工作日 12:00。

:::sources
- [nox: Sendungsverfolgung/Reklamation erfassen](https://www.nox.eu/de/de/kundenbereich/sendungsverfolgung/) – 打开 nox 查询页的条码表单、查看全部货件的客户门户
- [nox: Track & Trace](https://trackandtrace.app.nox.express/scannungen) – 查询页字段、未知条码、邮编校验、投诉表单、客服电话/时间/邮箱、ready2nox
- [nox: Hinweise zum Nachtversand](https://www.nox.eu/de/de/kundenbereich/hinweise-zum-nachtversand/) – 14:00 至 18:00 揽收、8:00 前送达、投放点、超大件、另 20 国网络、表单投诉、破损时限
- [nox: NachtExpress](https://www.nox.eu/de/de/leistungen/nachtexpress/) – 8:00/7:00/6:00 前送达、免签派送、投放点示例、网点自提、清关服务
- [nox: Abstellplatzmanagement](https://www.nox.eu/de/de/leistungen/abstellplatzmanagement/) – 投放点示例、附照片与说明的 ready2nox
- [nox: Über uns](https://www.nox.eu/de/de/ueber-uns/) – 上班前送达、客户休息时段派送、核心行业
- [nox: Allgemeine Geschäftsbedingungen, from 1 September 2026 (PDF)](https://cms.nox.eu/de/wp-content/uploads/sites/4/2026/09/Allgemeine-Geschaftsbedingungen-fur-Geschaftskunden-nox-DE-Sept-2026-Final.pdf) – nox 面单、派送日、ready2nox 约定投放点、无投放点处理、拍照留证、岛屿、国际寄递、投诉时限、各国差异
- [nox: Allgemeine Geschäftsbedingungen](https://www.nox.eu/de/de/agb/) – 现行条款
- [nox: Kontakt](https://www.nox.eu/de/de/kontakt/kontaktformular/) – 联系表单
- [nox: Impressum](https://www.nox.eu/de/de/impressum) – nox Germany GmbH、Langenfeld、电话、邮箱
- [Universal Parcel Scraper: nox](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/nox) – 条码格式、查询链接、扫描文案与阶段、德国时间、Peek 读取内容
:::
