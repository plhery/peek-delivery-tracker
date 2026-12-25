---
title: Planzer 快递查询：状态含义、自提点与瑞士客服
description: 查询瑞士 Planzer Paket 包裹：单号查找方法、为何 Shipped 表示已签收、Parcel shop 自提、未妥投改约及官方联系方式。
slug: planzer-kuaidi-chaxun
published: 2026-11-29
updated: 2026-12-26
---

Planzer Paket（英文页面称 Planzer Parcel）是瑞士 Planzer 集团旗下的包裹服务，在瑞士和列支敦士登派送单件最高 30 公斤的包裹。你的运单号位于商家或 Planzer 发来的标题为“A delivery is on its way to you”的邮件或短信中。点击其中的链接可打开 Planzer 收件人门户，也可以直接将单号粘贴到上方输入框查询。

## 在哪里查找 Planzer 运单号

德语版通知标题为“Eine Sendung ist unterwegs für Sie”，法语版为“Un colis est en chemin pour vous”，意大利语版为“A breve riceverà una spedizione”。没有收到？请先检查垃圾邮件箱，再联系寄件人：部分寄件人不发通知，或通知中不含单号。详见[如何查找你的运单号](guide:find-tracking-number)。

另外两个号码无法用于查询：Planzer 查询网站上的 Reference number 是寄件人自用参考号，而未妥投通知卡上的 delivery code 仅用于打开收件人门户。手动输入单号只能查看状态；如需更改派送，请使用通知消息中的链接。

Planzer 未公布单号格式。Peek 识别以下格式（数字为虚构）：

| 单号 | 归属 |
| --- | --- |
| `9134 6097 4829 1736 4058` | Planzer：20 至 22 位数字，以 91 开头，后接寄件人的六位客户号。 |
| `999.90.48291736` | Planzer 共享货件（shared shipment）：以 99990 开头的 13 位数字。 |
| `448291736405829173` | Quickpac（隶属 Planzer Paket）：以 44 开头的 18 位数字。 |
| `99.60.482917.36405829` | [Swiss Post](carrier:swiss-post)：18 位数字，比 Planzer 带小数点的格式更长。 |

建议直接复制单号而非手动输入：多打或少打一位，单号就可能看起来像其他承运商的，例如 21 位时像 [SEUR](carrier:seur)（[不同承运商的单号长度会重叠](guide:tracking-number-formats)）。

## Planzer 物流状态含义说明

Planzer 收件人门户（tracking.app.planzer.ch）会根据你的浏览器语言在英语、德语、法语和意大利语之间切换，默认回退到英语。英文状态含义如下：

| 状态 | 对你的含义 |
| --- | --- |
| `Recorded` | [已生成面单](guide:tracking-statuses)：Planzer 已收到货件信息。 |
| `Delivery day unknown`, `Expected` | 尚未确定派送日，或 Planzer 预计上门的日期。 |
| `Transferred`, `Shipment on the way` | 正在 Planzer 网络中转运。 |
| `In delivery`, `Shipment out for delivery` | 已由司机带出派送。 |
| `Not delivered – A delivery card has been deposited`, `Not delivered` | 司机未找到你：请查看信箱里的通知卡。 |
| `New delivery released` | 未妥投后已安排新的派送。 |
| `Collection at`, `Collected at` | 已到达指定的 Planzer Parcel shop 待取件，或已从该店取走。 |
| `Shipped` | 已签收送达，并非“商家刚发货”。 |
| `Shipment delivered`, `Delivered`, `Parcel delivered` | 已签收送达。 |

`Shipped` 最容易误导收件人：在 Planzer 英文页面中它代表已签收。如果显示该状态但未收到包裹，请见下文的遗失处理步骤。德语、法语和意大利语页面的已签收文案分别为 `Ausgeliefert`、`Livré` 和 `Consegnato`。

在 Peek 目录中，以 99990 开头的单号为共享货件，通过默认以德语打开的 trackandtrace.planzergroup.com 读取。Peek 记录了其中的五个步骤：`Erfasst`（已生成面单）、`Abholung`（从寄件人处揽收，并非由你自提）、`Umschlaglager`（在中转仓）、`In Auslieferung`（派送中）和 `Ausgeliefert`（已签收）。

## Planzer 派送、自提点与未妥投处理

**派送时间。** 通常为下一个工作日（周一至周五），但 Planzer 条款不对此作保证。预计派送日会显示在通知和收件人门户中。

**放置位置。** 默认情况下，司机会免签放置并拍摄带 GPS 定位的照片作为签收凭证。若寄件人允许，你可通过通知链接下的“Manage the delivery”选择安全放置点（信箱、楼内或门边遮雨处）或改约日期；若选项呈灰色，则表示寄件人未开启。Planzer 不向邮政信箱（PO box）、My Post 24 或 PickPost 派送。

**未妥投处理。** Planzer Paket 仅尝试派送一次，随后会在信箱留卡并发送邮件或短信。通知卡上的 delivery code 可用于预约重派，或查看哪个 Planzer Parcel shop 暂存了包裹：司机既无法当面交付也无法放置的包裹会自动转至附近自提点。条款规定仅当你或寄件人在 7 个自然日内提出要求时才会进行第二次派送；否则包裹在至少 7 个工作日后可能退回寄件人。

**Parcel shops（自提点）** 对收件人免费，包括合作门店和自提柜（部分 24 小时开放）。可在 [Planzer Paket 自提点页面](https://www.planzer-paket.ch/en/parcel-shop/)按邮编查询，或在首次派送前于门户的“Shipment information”中改投至自提点。门店通常保管 7 天：领取时请出示门户中的取件码和身份证件。你在门户填写了全名的代领人也可凭本人证件代取。

## Planzer 包裹延误、遗失或破损

与 Planzer Paket 签订合同的是寄件人，因此遗失、破损和退货均须通过寄件人处理。

**多日无更新。** 请先在门户核对派送日，随后询问寄件人或填写 Planzer Paket 联系表单（可处理包裹遗失、延误投诉或未兑现付费时段）。[物流轨迹不更新怎么办](guide:tracking-not-updating)解释了常见原因。

**显示已签收但没收到。** 确认状态显示为 `Parcel delivered`，然后在门户的“Delivery confirmation”下查看签收凭证和照片（若寄件人开放查看）。仍找不到？请提交联系表单并查看[显示已签收但未收到](guide:delivered-not-received)。如果你曾授权 Planzer 免签放置包裹，其表单写明遗失风险随之转移给你。

**破损或遗失。** Planzer 会引导你联系寄件人，寄件人需要商品、包裹和面单的照片。请尽快处理：寄件人合同要求隐蔽破损须在签收后 8 个工作日内书面报告，且 Planzer 的赔付上限为每次事件 500 瑞士法郎。

**退货。** 请询问寄件人。若门户提供“Return a shipment”选项，打印面单后即可免费交寄至 Planzer Parcel shop。

## Planzer 客服与联系电话

根据 Planzer Paket 和 Quickpac 网页公布的信息：

- **客户服务中心**：0848 00 19 36，周一至周五瑞士时间 8:00 至 18:00，瑞士座机拨打每分钟 0.08 瑞士法郎。请准备好运单号。
- **联系表单**：见 [Planzer Paket 联系页面](https://www.planzer-paket.ch/en/contact/)，可处理遗失、重派、改期、改址、破损或投诉，支持预约回电。
- **其他热线**：Quickpac 首页按语言列出了 Planzer Paket 客服电话 044 438 50 40、021 821 02 02 和 091 611 54 84，planzer-paket.ch 查询框的错误提示中也给出了 +41 44 438 50 40。但官网未说明这些号码与 0848 热线的关系。大件商品若由 [Planzer Homeservice](https://planzer-homeservice.ch/de/kontakt/) 配送，请致电 +41 44 744 68 56（德语和英语），周一至周五瑞士时间 8:00 至 17:00，或发邮件至 service@planzer-homeservice.ch。
- **境外拨打**：官网未说明 0848 是否支持瑞士境外拨打，也未提供对应的 +41 格式号码，请使用联系表单。
- **电子邮箱**：无面向收件人的邮箱。法律声明页列出了 info@planzer-paket.ch。
- **地址**：Planzer Paket, Lerzenstrasse 14, 8953 Dietikon。

> Planzer 提醒警惕要求点击链接确认包裹的诈骗邮件和短信。可将可疑邮件作为附件发送至 security@planzer.ch，Planzer 会为你核实真伪。

## 用 Peek 追踪 Planzer 包裹

[Peek](/) 会自动识别以 91346097 开头的 20 位数字，或带有 `deliveryNumber=` 的 tracking.app.planzer.ch 链接，并显示状态、历史记录、预计派送日、送达时间、目的地国家，以及每件均有重量时的总重和单件尺寸。当 Planzer 提供收件人姓名时，你会在“收件人”下看到该姓名，包裹在途时还会在地图上看到目的地城镇；分享包裹链接给他人时对方看不到这两项。`Shipped` 会直接显示为已签收。对于其他以 91 开头的 20 至 22 位单号，Peek 也会询问 Planzer：在瑞士立即询问，在其他国家则在没有其他承运商认得时才询问。

对于以 99990 开头的 13 位单号，Peek 会要求提供完整的共享链接（trackandtrace.planzergroup.com/shared/…，须包含其 accessKey），随后读取已到达的步骤、时间及预计日期。

当你打开 Peek 中的包裹页面，或在派送当天开启通知时，Peek 最高每 10 分钟查询一次；在 Planzer 扫描包裹进入派送当天，自瑞士时间早上 6 点起，只要 Planzer 官网查询正常响应，Peek 每 2 分钟查询一次。其他时间每小时查询一次。停留在“已生成面单”或“已揽收”满 12 小时，或两天没有任何新动态后，每小时查询一次；停留在“已生成面单”满七天后每 6 小时查询一次。当仅由第三方物流查询服务响应时，每小时查询一次，满一天无新扫描后每 3 小时一次，派送当天在打开页面或开启通知时最高每 15 分钟查询一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当最新扫描已过去四天且包裹仍处于“已生成面单”、“已揽收”或“运输中”时，Peek 会标出最新扫描日期，例如“自10月12日周一起没有物流更新”。离开“已生成面单”阶段后，包裹页面还会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”，并提供指向 Planzer Paket 联系页面（德语）的“向 Planzer 寻求帮助”链接。超过三周没有新扫描时，页面会提示“已超过三周没有新动态。如果还没收到，请联系卖家。”

Peek 支持按“每次扫描”、“重要环节”或“仅派送当天”发送通知。Planzer 的轨迹不包含扫描地点，因此不会在地图上标出扫描位置。Peek 无法代你联系 Planzer。

## Planzer 查询常见问题

### 什么是 Planzer Paket？

它是位于 Dietikon 的 Planzer Transport AG 旗下的包裹业务部门，隶属瑞士 Planzer 集团。包裹在夜间通过货运列车运往各地区，Quickpac 也自 2024 年起并入其中。

### Planzer 几点派送？

Planzer 未公布固定派送时段。它向寄件人表示未预约时段的包裹最晚在下一个工作日傍晚前送达，但条款不作保证。在邮编支持的情况下，寄件人可付费预订瑞士时间上午 8 点、10 点或中午 12 点前送达。

### Planzer 周六派送吗？

通常不派送：Planzer 条款说明常规派送时间为周一至周五。周六派送仅列在寄件人可预订的服务中，请向寄件人确认。

:::sources
- [Planzer Paket: Contact](https://www.planzer-paket.ch/en/contact/) – 单号、通知卡、门户、问题处理、电话
- [Planzer Paket: Parcel shop](https://www.planzer-paket.ch/en/parcel-shop/) – 自提点、7 天保管、退货
- [Planzer Paket: Terms & Conditions](https://cms.planzer.ch/doc/agb-pp/?lang=en) – 覆盖地区、派送尝试、签收凭证、赔付责任
- [Planzer: Parcels](https://www.planzer.ch/en/transport-en/parcels/) – 30 公斤、铁路运输、次工作日、时段选项
- [Planzer: Security tips](https://www.planzer.ch/en/phishing-2/) – 诈骗消息防范
- [Planzer Paket: Receiving](https://www.planzer-paket.ch/en/receiving/) – 查询框、+41 44 438 50 40
- [Planzer: Tracking](https://tracking.app.planzer.ch/) – 支持语言、单号、状态标签
- [Planzer Paket: Kontakt](https://www.planzer-paket.ch/de/kontakt/) – 表单主题、免签放置风险、周六派送
- [Planzer Paket: Impressum](https://www.planzer-paket.ch/de/impressum/) – 运营方、地址、邮箱
- [Quickpac: Home](https://quickpac.ch/de) – 2024 年起隶属 Planzer Paket、电话热线
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Peek 读取的内容
:::
