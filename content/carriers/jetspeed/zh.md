---
title: 捷速达国际快运（JETSPEED）物流查询：JSD单号与状态
description: 查询捷速达国际快运（JETSPEED）跨境包裹：JSD加12位数字单号格式、英文轨迹状态含义、未来计划节点说明、参考时效与客服联系方式。
slug: jetspeed-jiesuda-wuliu-chaxun
published: 2026-11-28
updated: 2026-11-28
---

捷速达国际快运有限公司（JETSPEED / Jetspeed Express，成立于 2012 年）承接跨境电商小包、国际快递、国际空运、国际海运、中港专线及仓储配送，在深圳和上海设有集货与出口操作节点。查询捷速达包裹时，把 15 位 `JSD` 开头的运单号直接粘贴到上方查询框即可，也可以前往 [捷速达订单查询页](https://www.jetspeed-express.com/cms/c/orders) 自助查件。Peek 会直接读取捷速达的轨迹页面，把北京时间节点换算成你设备的本地时区，并将尚未到点的未来计划节点与已发生的扫描分开显示。

## 捷速达（JETSPEED）单号格式：单号长什么样

Peek 自动归入 JETSPEED 的单号格式固定为 `JSD` 加 12 位数字，共 15 位字符。以下示例数字均为虚构：

| 单号（虚构） | 格式说明 |
| --- | --- |
| `JSD482917360514` | `JSD` 加 12 位数字：捷速达标准运单格式，Peek 会直接自动识别为 JETSPEED。 |
| `JSD48291736051` | `JSD` 后只有 11 位数字：长度不符，请检查是否漏掉了一位数字。 |
| 其他字母数字单号 | 6 至 40 位字母和数字：Peek 不会按格式自动归入 JETSPEED，但你可以手动选择 JETSPEED 查询（见下文）。 |

在 Peek 中粘贴单号时，空格、连字符和字母大小写都不影响识别。在捷速达自己的订单查询页上，输入多个单号并用分号（`;`）分隔可以一次批量查询。

**单号在哪里找。** 据 [捷速达订单查询页](https://www.jetspeed-express.com/cms/c/orders) 说明，运单号通常位于寄件凭证、发货通知或电商订单详情中。如果一直找不到单号，可参考 [如何找到你的快递单号](guide:find-tracking-number) 和 [快递单号格式指南](guide:tracking-number-formats)。

## 捷速达（JETSPEED）物流状态是什么意思

捷速达查询系统按时间倒序返回英文轨迹节点。按线路不同，轨迹分两类英文措辞：一类使用完整句子并带目的国代码，另一类在方括号中标注起运枢纽或目的国。Peek 会原样保留英文原文并归纳到对应阶段：

| 捷速达显示原文 | 对你的实际含义 | Peek 显示阶段 |
| --- | --- | --- |
| `Order information received by the carrier.` | 卖家已提交电子订单信息，捷速达尚未实际扫描包裹。 | “已生成面单” |
| `[Example Hub] The order information has been sent` | 方括号枢纽线路上的同类电子预报记录，尚未揽收。 | “已生成面单” |
| `Consignment received at the local warehouse in …` | 包裹在起运地仓库完成首次实物入仓扫描。 | “已揽收” |
| `[Example Hub] Consignment received at transit point` | 方括号线路上包裹在起运中转点完成首次实物扫描。 | “已揽收” |
| `Export customs/release [Example]` | 起运地出口报关放行，并非目的国进口海关查验。 | “运输中” |
| `Shipment is ready for transfer to the departure airport.` | 货物已备齐，准备转运至起运机场。 | “运输中” |
| `Shipment arrived at the departure airport cargo facility.` | 已抵达起运机场货运场站。 | “运输中” |
| `Shipment handed over to the air carrier at the departure airport.` | 已交接给航空公司安排国际航班。 | “运输中” |
| `Shipment departed the origin airport; international line-haul transit is in progress.` | 航班已离港，处于国际干线空运途中（部分线路写作 `Departure international airport` 或 `In air transportation`）。 | “运输中” |
| `Shipment arrived at FR Airport` / `Shipment arrived at UNITED KINGDOM Airport` | 已降落目的国机场（部分线路写作 `Arrive at airport [Example]`）。 | “运输中” |
| `During the panel removal process` | 空运货物正在目的国机场拆板（从航空集装板卸下）。 | “运输中” |
| `The panel has been removed and is awaiting customs inspection.` | 拆板完成，等待目的国海关查验。 | “清关中” |
| `Customs clearance is in progress` / `Inspection documents are being submitted` / `The customs clearance is in good condition` | 目的国进口清关与单证提交正在进行中。 | “清关中” |
| `Customs clearance pending: required paperwork not received.` / `Import clearance failed: insufficient documentation submitted.` / `Customs clearance failed: incomplete documentation provided.` / `Customs clearance delayed: incomplete shipping documents.` | 进口清关在等待尚未收到的单证，或因单证不足而暂停；包裹仍扣在海关，并未退回。 | “清关中” |
| `Clearance in the destination country has been completed` | 目的国进口清关已完成，准备转交当地处理。 | “运输中” |
| `Shipment arrived at the FR destination processing facility.` / `Arrival processing is in progress.` / `Destination processing completed.` | 包裹已在目的国处理中心完成到达与分拣操作。 | “运输中” |
| `Shipment transferred to the carrier.` | 目的国处理完毕，已交接给当地派送商。 | “运输中” |
| `Shipment arrived at the local warehouse; inbound processing is in progress.` / `Shipment entered the local delivery network.` | 已进入当地派送商仓库及末端派送网络。 | “运输中” |
| `Arrived at [France] warehouse, sorting in progress` / `Arrived at the delivery station …` | 已到达目的国仓库分拣或当地末端派送站。 | “运输中” |
| `Delivery has been scheduled with the carrier.` | 当地快递已排定派送班次，尚未实际出门派送。 | “运输中” |
| `… Out for Delivery` | 捷速达按计划路线写出的派送步骤。 | 提前写好的步骤，不是扫描 |
| `…,Delivered …` | 捷速达按计划路线写出的签收步骤。 | 提前写好的步骤，不是扫描 |

**时间显示。** 捷速达轨迹页上的每条时间都不带时区，全部按中国时间（深圳/北京时间，UTC+8）记录，包括目的国境内的节点。Peek 按中国时间解析后再换算为你设备的本地时间。

**提前写好的步骤。** 捷速达查询页有时会列出晚于当前查询时刻的计划步骤。Peek 会将按捷速达时钟尚未到点的未来步骤暂存在“查看”下方，待到点后再作为动态展示，不会提前触发状态变化或推送通知。此外，Peek 从不把捷速达的派送（`Out for Delivery`）和签收（`Delivered`）行算作扫描：即使时间已过，它们仍是按计划路线提前写好的步骤。包裹保持最近一次真实扫描的阶段，这些步骤折叠在物流记录顶部。

## 参考时效、末端派送与清关说明

根据 [捷速达运营项目页](https://www.jetspeed-express.com/cms/c/services)，常规参考时效为：**国际快递 2–7 个工作日**、**国际空运 3–8 天**、**中港专线（珠三角往返中国香港）当日或次日达**、国际海运（整柜/拼箱）按航线排期。捷速达注明，参考时效一般从货物入仓并完成揽收记录起算，不含目的国法定节假日、口岸查验及收件方原因造成的等待时间。

**目的国谁来派送。** 捷速达在东南亚、中东、欧洲和美洲通过海外代理网点协同清关与末端派送，但网站和轨迹记录均未写明具体的当地尾程快递商名称，也不附带尾程单号。因此派送次数、改派和自提保管天数均取决于当地实际承运商。建议直接向卖家询问目的国由哪家快递派送以及是否有当地尾程单号。

**海关与税费。** 跨境包裹进入目的国时可能面临海关查验、关税、增值税或清关处理费，具体规则视收件国政策与卖家申报方式而定，详情见 [包裹海关扣留与清关指南](guide:customs)。

## 捷速达包裹查不到、停滞或未收到怎么办

- **查询提示查无此单。** 捷速达系统未查到订单时会显示 `未查询到对应订单，请确认您输入的单号无误。` 请核对 `JSD` 后的 12 位数字是否完整准确；如果是刚下的单，卖家可能还未交仓，若超过两天仍查不到请联系卖家核实。
- **一直停在 `Order information received by the carrier.` 或 `[Example Hub] The order information has been sent`。** 仅有电子预报，包裹尚未在起运仓完成实扫；若数日无进展，请找卖家确认是否已实际发货。
- **连续几天没有更新。** 国际干线航班、机场拆板（`During the panel removal process`）及进口清关阶段经常出现数日静默。参见 [物流为什么停止更新](guide:tracking-not-updating) 和 [中国直邮包裹跟踪指南](guide:tracking-from-china)。
- **因单证不足被扣。** `Customs clearance pending: required paperwork not received.` 和 `Import clearance failed: insufficient documentation submitted.` 表示海关在等单证。据捷速达说明，寄件方通常需要提供商业发票、装箱单与报关委托，请告知卖家补齐。
- **其他网站显示的步骤比 Peek 多。** 多出的部分若日期晚于当前中国时间，属于尚未到点的预测步骤，Peek 会先扣留而不算作真实扫描。`Out for Delivery`（派送中）和 `Delivered`（已签收）行是按计划路线提前写好的，即使时间已过，Peek 也不会把它们算作扫描。
- **显示已签收却没收到，或包裹丢件、破损、退回。** 先检查门廊、物业、快递柜及邻居代收情况，再联系卖家索取当地派送商名称与单号。由于发货合同由卖家与捷速达签订，查件与理赔均需由卖家或电商平台发起。参见 [显示已签收但未收到](guide:delivered-not-received)、[包裹丢失怎么办](guide:lost-parcel)、[包裹破损怎么办](guide:damaged-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## 捷速达客服电话与联系方式

截至 2026 年 11 月 28 日查阅，[捷速达联系我们页面](https://www.jetspeed-express.com/cms/c/contactus) 列出以下信息：

- **服务热线**：`（852）26681868`（中国内地或海外拨打 `+852 2668 1868`），周一至周六 09:00–18:00。
- **业务邮箱**：`jetspeed-express@126.com`（网站的需求表单会调用本地邮件客户端发往该邮箱；工作日 09:00–18:00 收到的咨询通常在当日或次一个工作日回复）。
- **操作网点**：华南深圳（周一至周六 09:00–18:00）及华东上海（周一至周五 09:00–18:00），另设海外代理网络。
- **在线查件**：[jetspeed-express.com/cms/c/orders](https://www.jetspeed-express.com/cms/c/orders)，全天可查询。

捷速达网站面向企业和跨境卖家，没有针对海外个人收件人的自助通道；网站说明异常件会由操作人员在一个工作日内跟进反馈，网购收件人请优先联系卖家或购物平台。

## 用 Peek 跟踪捷速达（JETSPEED）包裹

- **`JSD` 单号**：把 15 位单号（如虚构单号 `JSD482917360514`）粘贴到 [Peek](/)，Peek 会立即自动识别 JETSPEED，并显示“识别出的快递公司”。
- **捷速达查询链接**：粘贴 `jetspeed-express.com/search_kuai_di/search/orderid/…` 形式的查询链接同样会直接归入 JETSPEED。
- **其他格式单号**：也照样可以粘贴——Peek 跟踪 5,500 多家快递公司。如需将 6 至 40 位字母数字单号手动归入 JETSPEED，添加时点击“更换”（或在包裹详情页点击“更换快递公司”），搜索 `JETSPEED`、`Jetspeed Express` 或“捷速达”即可。

Peek 直接读取捷速达的轨迹页面，将节点归纳为标准阶段（“已生成面单”“已揽收”“运输中”“清关中”），保留英文节点原文，提取文字或方括号中的地点，并在目的国处理中心节点给出国家代码时显示目的国。所有时间按中国时间读取并换算为你设备的本地时区。由于捷速达查询页不提供预计送达日期和当地尾程单号，Peek 不显示预计送达时间，也不会自动转交目的国本地快递；如果卖家给了尾程单号，请作为新包裹单独添加。

当捷速达页面包含按中国时间晚于当前时刻的未来步骤时，Peek 会先暂存这些步骤，并在物流记录顶部提示“其他网站可能显示更多步骤，但那些只是预测。”，点击旁边的“查看”可展开灰显步骤及其预计日期（例如“预计：10月12日周一”）；这些预测步骤不算真实扫描，不会改变状态或触发通知。一旦捷速达列出派送或签收行，这行提示会改为“JETSPEED 的网站会提前列出整条路线，包括签收。这些步骤并非真实扫描。”，时间已过的步骤显示为“预设：……”。如果是 `Delivered` 行且没有任何扫描表明包裹已到达，Peek 会在状态下方显示“JETSPEED 显示的是预估信息，而非真实扫描。如有疑问，请联系卖家或 JETSPEED。”

当捷速达查不到该单号时，Peek 会显示“等待 JETSPEED 更新”并持续查询；如果两天后仍查不到，会提示“请检查运单号”。你在查看包裹时，Peek 最快每 10 分钟查询一次，其余时间通常每小时一次。连续两天无新动态后（包裹仍显示“已生成面单”或“已揽收”时为 12 小时），Peek 改为每小时检查一次；停在“已生成面单”七天无新动态后每 6 小时一次。仅通过物流查询服务时，每小时检查一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。如果处于“已生成面单”“已揽收”或“运输中”的包裹连续四天没有新扫描，Peek 会标注最近扫描日期（如“自10月12日周一起没有物流更新”）；除“已生成面单”外，还会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”并提供“向 JETSPEED 寻求帮助”链接。面单生成一天后仍停在“已生成面单”的包裹则改为显示“寄件人还没有把包裹交给 JETSPEED。”。“打开 JETSPEED 官网”会在捷速达查询页打开你的包裹。超过三周无新动态时，Peek 会提示“已超过三周没有新动态。如果还没收到，请联系卖家。”

你可以按需选择“每次扫描”“重要环节”或“仅派送当天”通知。Peek 只负责跟踪物流动态，无法替你联系捷速达或卖家。

## 关于捷速达（JETSPEED）物流查询的常见问题

### 捷速达国际快运（JETSPEED）是什么公司？

捷速达国际快运有限公司（JETSPEED / Jetspeed Express）成立于 2012 年，在深圳、上海设有集货与出口节点，主营国际快递、国际空运、国际海运、中港专线与跨境电商物流。其常见跨境小包单号为 `JSD` 加 12 位数字。

### 为什么捷速达 `JSD` 单号查不到记录？

捷速达系统查无记录时会提示 `未查询到对应订单，请确认您输入的单号无误。` 请核对 `JSD` 后是否恰好为 12 位数字；若刚下单不久，请等待 1–2 天待仓库扫描，仍查不到请联系卖家核对单号。

### 轨迹里的 `During the panel removal process` 是什么意思？

这是货物抵达目的国机场后、从航空集装板卸下（拆板）准备交海关查验的步骤，随后通常会出现 `The panel has been removed and is awaiting customs inspection.`（拆板完成，等待海关查验）。

### 捷速达包裹在目的国由哪家快递派送？

捷速达依靠海外代理网络完成清关与末端派送，但官网和轨迹页均未公开具体的当地尾程快递名称或尾程单号。如需确认派送商，请直接询问卖家。

### 怎么联系捷速达客服？

网购订单建议先找卖家或购物平台处理。捷速达联系页面公布的服务热线为 `（852）26681868`（周一至周六 09:00–18:00），业务邮箱为 `jetspeed-express@126.com`。

:::sources
- [捷速达国际快运：首页](https://www.jetspeed-express.com/) – 公司全称、2012 年成立、六类运输服务、上海/香港/海外枢纽与轨迹查询说明
- [捷速达国际快运：关于捷速达](https://www.jetspeed-express.com/cms/c/aboutus) – 企业简介、六个作业节点、区域枢纽分工及异常件一个工作日内反馈说明
- [捷速达国际快运：运营项目](https://www.jetspeed-express.com/cms/c/services) – 国际快递 2–7 个工作日、空运 3–8 天、珠三角往返香港当日/次日参考时效、起算口径及分号批量查询
- [捷速达国际快运：订单查询](https://www.jetspeed-express.com/cms/c/orders) – 在线查件页、`JSD` 加 12 位数字格式说明及单号获取位置
- [捷速达国际快运：联系我们](https://www.jetspeed-express.com/cms/c/contactus) – 热线 `（852）26681868`、邮箱 `jetspeed-express@126.com`、深圳/上海网点服务时间及回复时效
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `JSD` + 12 位数字高置信识别规则、链接规则、英文轨迹原文与阶段映射、北京时间解析、`plannedScans` 暂存机制、未查到订单报错原文及地点提取逻辑
:::
