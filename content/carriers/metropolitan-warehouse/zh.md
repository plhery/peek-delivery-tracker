---
title: Metropolitan Warehouse（MWD）家具物流查询与状态说明
description: 查询 Metropolitan Warehouse & Delivery（MWD）家具配送订单：12 位单号、各条物流状态含义、预约派送、破损理赔时限及客服电话。
slug: metropolitan-warehouse-wuliu-chaxun
published: 2026-11-28
updated: 2026-11-28
---

Metropolitan Warehouse & Delivery（MWD）是一家家族经营的家具运输公司，1989 年创立于新泽西州珀斯安博伊（Perth Amboy）。它在美国本土 48 个州为网店、家具零售商和设计师提供家具入户配送服务。你可以用 12 位运单号在 [MWD 查件页面](https://www.gomwd.com/track-a-shipment)查询订单，也可以把单号粘贴到上方查询框中。

## MWD 运单号：12 位数字

MWD 查件页面只有一个输入框“Tracking #”，仅接受 12 位数字（以下数字为虚构）：

| 单号 | 说明 |
| --- | --- |
| `008492716304` | MWD 运单号。MWD 订单页面按每四位一组打印，即 `0084 9271 6304`。 |
| `POMS #`、`Client REF# 1`、`Client REF# 2`、`Carrier PRO #` | MWD 订单页面上的其他参考编号：分别是 MWD 内部编号、商家编号和合作承运商编号。不能用这些编号查件。 |

查件页面不要求邮编或手机号，但可能要求输入验证码。输入任何不是 12 位数字的内容都会提示“Please enter a valid tracking number of 12 digits.”，MWD 没有记录的单号则会提示“Tracking id does not exist.”。请对照商家邮件核对；如果完全没有单号，请询问商家（另见[如何查找运单号](guide:find-tracking-number)（英文））。MWD 也为商家提供定制品牌的查件页面，因此商家发给你的链接可能显示商家自己的名字。

## MWD 物流状态含义说明

MWD 查件系统以英文按最新在前列出历史记录，每条包含日期、说明文字以及城市和州。按通常出现的顺序排列如下：

| MWD 原文 | Peek 显示 | 对你的含义 |
| --- | --- | --- |
| `Order registered` | 已生成面单 | 订单已在 MWD 登记。 |
| `Pickup document attached` | 无变化 | 提货单据已附带，货物尚未移动。 |
| `Pickup scheduled for 11/02/2026` | 已生成面单 | MWD 已安排向供应商提货，但还没拿到你的家具。 |
| `Pickup completed, No exceptions` | 已揽收 | MWD 已完成提货，未发现异常。 |
| `Order enroute to Metro-Hub` | 运输中 | 正在发往 MWD 枢纽途中。 |
| `Furniture Received by Metro-Hub` | 运输中 | 已扫入 MWD 枢纽，并标明所在城市。 |
| `Reached Delivery Hub` | 运输中 | 已抵达负责向你派送的枢纽。 |
| `Delivery Scheduled for WEEK OF 11/09/2026` | 无变化 | 你的配送已安排在当周，尚未送出。 |
| `Delivery Rescheduled for WEEK OF 11/16/2026` | 无变化 | 配送已改期至另一周。 |
| `Delivery Appointment Canceled` | 无变化 | 预约已取消。通常会随后安排新预约；如果没有，请询问商家或 MWD。 |
| `Arrived at Delivery Location` | 派送中 | 配送团队已抵达你的地址。 |
| `Delivery Completed, No Exceptions` | 已签收 | 已完成配送，未记录异常（破损处理见下文）。 |

MWD 网页把枢纽写成 `Metro-<Warehouse>-Hub`（其中仓库名留空）；Peek 会显示为 `Metro-Hub`。Peek 已知的记录里没有写着“out for delivery”的状态：历史记录中配送当天的第一条状态就是 `Arrived at Delivery Location`，此时配送团队已经到你家门口了。

## MWD 配送：预约、服务级别与配送团队

**预约配送。** MWD 表示，客户可以通过自助预约系统选择配送时间段，并会收到自动提醒。配送当天，实时追踪链接会显示配送团队的位置和预计到达时间。其查件页面还会显示预约时间段和签收凭证。

**配送团队负责哪些工作。** 这取决于商家购买的服务级别。MWD 订单页面会在“Service Type”下注明服务类型，MWD 列出了以下级别：

| 服务级别 | 配送团队负责的内容 |
| --- | --- |
| Full White Glove | 搬入你指定的房间、完成轻度组装并带走全部包装材料。 |
| White Glove (No Assembly) | 适用于已预装好的家具和地毯，内容相同但不含组装。 |
| Room of Choice | 搬进室内放到你指定的房间，不含组装。 |
| Threshold Delivery | 放在住宅内第一处干燥区域（如门厅或车库），不含拆包或组装。 |
| Doorstep Delivery | 针对较轻货件，无需签收直接放在门外。 |
| Curbside Delivery | 卸在路边或车道上，其余由你自己搬运。 |

如果你的服务级别未包含组装或清理包装，相关问题请联系向你出售该服务的商家。

**配送时不在家。** MWD 网页未说明错过预约后如何重新预约，因此如果你当天无法在家，请提前联系 MWD 或商家。其条款涵盖了因拒收或托运人、收货人原因导致配送失败的情况：MWD 会按仓储方式暂存货物，并尝试通过电话或电子方式通知托运人或收货人。次个工作日起可能开始收取仓储费。若 48 小时内未收到指示，MWD 会发出第二次也是最后一次通知；若此后 10 天内仍无指示，MWD 可将货物公开拍卖。详见[错过派送怎么办](guide:missed-delivery)（英文）。

## MWD 配送破损、延误或丢失

**破损。** 请在配送团队离开前逐件检查。MWD 客户门户上的运输条款（提单条款）规定，丢失或破损须在送达后 72 小时内以书面形式提出索赔，并允许 MWD 选择维修或更换物品。除非另有书面合同约定，且除非托运人书面申报更高价值并支付了 MWD 的 Enhanced Valuation 费用，否则 MWD 每票货物的赔偿上限为 500 美元。对于托运人自行打包的货物，除非外包装存在不当搬运痕迹，否则 MWD 不对隐蔽破损承担责任。商家才是 MWD 的客户，请立即通知商家。详见[包裹破损怎么办](guide:damaged-parcel)（英文）。

**延误。** 只要记录停留在 `Pickup scheduled for`，说明 MWD 还没提货。美国联邦贸易委员会（FTC）以货物交付承运商作为已发货的标准。根据《邮购、网购或电话订购商品规则》（Mail, Internet, or Telephone Order Merchandise Rule），如果网购、电话或邮购卖家无法在承诺期限内发货（未说明期限的则为 30 天内），必须征求你对延期的同意，且通知中须写明你可以选择取消订单并立即获得全额退款。提货后多日没有新动态？请参见[为什么物流停止更新](guide:tracking-not-updating)（英文）。

**丢失或显示已送达但未收到。** 同一份条款规定，在合理配送时间过后，未送达的书面索赔须在 30 天内提出。若 MWD 书面拒绝理赔，必须在六个月内提起诉讼。请联系商家和 MWD，并参见[显示已签收但未收到](guide:delivered-not-received)（英文）和[包裹丢失怎么办](guide:lost-parcel)（英文）。

## MWD 联系方式与客服电话

来自 [MWD 联系页面](https://www.gomwd.com/contact-us)：

- **支持热线：** (800) 300-7417。MWD 表示团队在周一至周五提供服务，但未注明具体时段。
- **电子邮箱：** comments@gomwd.com，用于一般咨询。
- **公司办公室：** 310 Ramco Street, Suite 150, West Sacramento, CA 95691。MWD 总部位于其发源地新泽西州珀斯安博伊（Perth Amboy）。

联系页面上的“Info About My Order”通道面向客户，即使用 MWD 发货的商家：向你出售商品的商家可以与 MWD 的客户成功团队协同解决问题。

## 用 Peek 追踪 MWD 订单

[Peek](/) 无法仅凭单号识别出 MWD：12 位数字与许多承运商格式重叠（参见[为什么单号长度会重叠](guide:tracking-number-formats)（英文））。不过仍可直接粘贴：Peek 支持 4,500 多家快递公司。它会询问格式相符的承运商是否有这个单号的记录，当 MWD 查到记录时会显示“Metropolitan Warehouse & Delivery 有这个包裹的记录。”。在美国，MWD 属于最先被查询的承运商之一；在其他地区，Peek 会在所有其他可能的承运商都未查到后再询问 MWD。只要在本页查询框输入单号，无论你身处何地，Peek 都会优先查询 MWD。你也可以在添加包裹时点击“更换”选择 Metropolitan Warehouse & Delivery，或在已添加的包裹上点击“更换快递公司”（搜索“MWD”也能找到）。输入空格也没问题。请直接粘贴单号本身：Peek 不解析 MWD 的网页链接。

Peek 直接读取 MWD 自己的查件系统：展示物流阶段、MWD 原文历史记录、每条记录的城市和州在地图上的位置以及重量，并按你设备的本地时区换算时间。Peek 会省略你的城市和邮编、订单与客户参考号、合作承运商 PRO 号、件数与体积，以及 MWD 在历史记录上方绘制的进度条。它不显示预计送达日期、签收凭证或配送团队实时位置，也不追踪合作承运商。

当你打开包裹页面，或在派送当天开启通知时，Peek 最高每 10 分钟检查一次；一旦 MWD 显示 `Arrived at Delivery Location`，则自当地时间早上 6 点起，只要 MWD 自己的查件系统正常响应，就每 2 分钟检查一次。其余时间 Peek 每小时检查一次。若仅显示“已生成面单”或“已揽收”满 12 小时，或连续两天无新动态，无论你如何关注都会改为每小时检查一次；停留在“已生成面单”满七天后改为每 6 小时一次。当 MWD 查件系统无响应、Peek 仅通过第三方追踪服务跟进时，Peek 每小时检查一次，无新动态满一天后改为每 3 小时一次，在外出派送当天最高每 15 分钟检查一次。

当最新扫描已过去四天且包裹仍停留在“已生成面单”、“已揽收”或“运输中”时，Peek 会用该次扫描的日期加以标注，例如“自10月12日周一起没有物流更新”。包裹页面随后会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。Peek 会持续向 Metropolitan Warehouse & Delivery 查询。”，并附带“向 Metropolitan Warehouse & Delivery 寻求帮助”链接直达 MWD 联系页面。连续三周没有新扫描时，页面会提示“已超过三周没有新动态。如果还没收到，请联系卖家。Peek 会持续向 Metropolitan Warehouse & Delivery 查询。”

Peek 支持按“每次扫描”、“重要环节”或“仅派送当天”向你发送通知——对 MWD 而言，“仅派送当天”从 `Arrived at Delivery Location` 开始。Peek 无法代你预约或更改配送时间、提交理赔，也无法替你联系 MWD 或商家。

## 关于 Metropolitan Warehouse 追踪的常见问题

### Metropolitan Warehouse & Delivery 是什么公司？

一家自 1989 年起扎根新泽西州珀斯安博伊的家族经营家具运输与仓储公司。它由网店、家具品牌和设计师委托提供入户配送，个人无法自行下单预约。

### “Delivery Scheduled for WEEK OF”是什么意思？

说明 MWD 已将你的配送安排在该日期所在的那一周。目前尚未送出：具体日期和时间段会在你预约后确定。`Delivery Rescheduled for WEEK OF` 表示已改期到另一周。

### Metropolitan Warehouse 会帮忙组装家具吗？

只有 Full White Glove 级别包含轻度组装和清理包装。其他级别（包括 White Glove (No Assembly)）均不含组装。你可以在 MWD 订单页面的“Service Type”下查看自己的服务级别。

### 怎么改期我的 Metropolitan Warehouse 配送？

MWD 网页介绍了通过自助预约系统选定时间段，但未说明如何更改。请在周一至周五致电 MWD 支持热线 (800) 300-7417，或联系商家。

### 向 MWD 报告破损的期限有多久？

MWD 客户门户上的运输条款规定，丢失或破损的书面索赔须在送达后 72 小时内提交。商家是 MWD 的客户，请务必同时第一时间通知商家。

:::sources
- [Metropolitan Warehouse & Delivery: Home](https://www.gomwd.com/) – 创立于 1989 年、服务对象、支持热线、地址
- [MWD: About Us](https://www.gomwd.com/about-metropolitan) – 家族经营、总部位于珀斯安博伊、美国本土 48 州
- [MWD: Track a Shipment](https://www.gomwd.com/track-a-shipment) – 查件入口、预约时间段、签收凭证
- [MWD: Track Your Order](https://main.gomwd.com/client/wixtrackorder) – 查件工具：单一 12 位数字输入框、报错提示、验证码
- [MWD: White Glove Delivery](https://www.gomwd.com/services/white-glove-delivery) – 服务级别、自助预约、提醒、实时追踪链接
- [MWD: Services](https://www.gomwd.com/services) – Doorstep Delivery、配送当天实时追踪链接、品牌定制查件页
- [MWD: Contact Us](https://www.gomwd.com/contact-us) – 支持热线、周一至周五、邮箱、公司办公室、商家订单通道
- [MWD: Terms & Conditions](https://sso.gomwd.com/Account/TermsandConditions) – 运输条款：72 小时丢失或破损索赔、维修或更换、500 美元限额与 Enhanced Valuation、隐蔽破损、30 天未送达索赔、六个月诉讼期限、配送失败后的仓储与拍卖
- [FTC: Business Guide to the Mail, Internet, or Telephone Order Merchandise Rule](https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule) – 发货界定、30 天期限、延期同意、取消并退款
- [Universal Parcel Scraper: Metropolitan Warehouse & Delivery](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/metropolitan-warehouse) – 单号格式、未知单号提示、订单页字段、状态与阶段、Peek 保留的内容
:::
