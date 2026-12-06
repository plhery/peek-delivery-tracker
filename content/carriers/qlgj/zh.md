---
title: 琪林国际物流（QLGJ）单号查询：QL…YQ 格式、状态与尾程
description: 查询琪林国际物流（QLGJ / 广州市琪林国际物流）QL…YQ 跨境包裹：17 位单号格式、中英物流节点、德国 DHL 尾程衔接与联系说明。
slug: qilin-guoji-wuliu-chaxun
published: 2026-11-29
updated: 2026-11-29
---

把 17 位 `QL` 开头、`YQ` 结尾的运单号粘贴到上方查询框，即可跟踪 **琪林国际物流（QLGJ / 广州市琪林国际物流有限公司）** 发自中国的跨境包裹。琪林国际是一家集跨境电商小包、国际快递、空派、陆运、FBA 清关包税与仓储于一体的综合物流企业，同时提供中国邮政小包（挂号、平邮、EUB、EMS）与荷兰邮政小包等渠道。Peek 直连琪林国际查件系统（`http://www.qlgj168.com:8082/`），自动整理中英文轨迹，并在记录给出 Peek 能识别的合作承运商单号时自动衔接尾程跟踪。

## 琪林国际（QLGJ）单号格式与查找方式

琪林国际专线单号共 17 位：以 `QL` 开头，中间 13 位数字，结尾为 `YQ`。以下示例均为虚构：

:::anatomy QL 4829173605142 YQ
- QL | 琪林国际（Qilin）前缀
- 4829173605142 | 13 位运单序号
- YQ | 后缀
:::

| 单号示例 | 格式说明 | Peek 识别方式 |
| --- | --- | --- |
| `QL4829173605142YQ` | 17 位：`QL` + 13 位数字 + `YQ`。 | 高置信度自动识别为 Qilin International。 |
| `QL482917360514YQ` | 中间仅 12 位数字。 | 不符合 17 位 `QL…YQ` 格式。 |

粘贴单号时，空格、短横线和字母大小写不影响查询。

**在哪里找单号。** 卖家或跨境平台打单发货后，会在发货邮件或订单详情页提供 `QL…YQ` 单号。若尚未找到单号，可参考 [如何找到你的快递单号](guide:find-tracking-number) 和 [快递单号格式指南](guide:tracking-number-formats)。

## 琪林国际（QLGJ）物流状态含义

琪林国际的华磊查询系统混合输出英文分拣及航班节点、中文转运信息以及欧洲线路上回传的 [DHL](carrier:dhl) 记录。Peek 会把常见中文节点整理并映射为标准阶段：

| 琪林国际显示 | 实际含义 | Peek 显示 |
| --- | --- | --- |
| `shipment information received`，或法国合作方的预报（`your parcel will soon be handed over to us! it is being prepared by the sender.`） | 包裹数据已送达，尚未在深圳分拣中心首次扫描。 | “已生成面单” |
| `The instruction data for this shipment have been provided by the sender to DHL electronically` | [DHL](carrier:dhl) 的包裹数据记录，在琪林国际于德国交接后同步。 | DHL 那条线路显示“已生成面单”；包裹仍为“运输中” |
| `Inbound in sorting center` | 包裹在深圳分拣中心完成首次入仓扫描。 | “已揽收” |
| `SZX, START SITE TRANSPORT SHIPMENT`、`exit customs clearance complete`、`Domestic customs clearance completed`、`Wait for a flight`、`Cargo handed over to the airline`、`抵达航司已起飞`、`The flight has taken off`、`Arrived at … Airport`、`航班已抵达` | 完成中国出口清关、交航司排班并飞抵目的国机场。 | “运输中” |
| `Arrived at customs clearance warehouse` | 已抵达目的国清关仓等待或正在办理进口清关。 | “清关中” |
| `Customs clearance completed`、`清关完成，中转德国中`、`抵达德国，已交服务商`、`The international shipment has been processed in the parcel center of origin` | 清关完成，经德国中转并交由当地承运商（如 [DHL](carrier:dhl)）处理。 | “运输中” |

标注订舱预计起降日期的提示行——`Estimated departure is …` 与 `Estimated arrival date is …`——属于航班预报而非实际操作扫描，Peek 会在时间线中保留显示但不会因此改变当前阶段。

**时间显示。** 地点在中国（以中文书写的地点，或深圳、上海、广州、China、`CN`）或没有地点的扫描按北京时间（`Asia/Shanghai`）换算为你的设备本地时间；境外机场节点不带时区偏移，Peek 按当地墙钟时间原样显示；从 [DHL](carrier:dhl) 同步过来的扫描按所列城镇、德国或目的国的时区读取，并换算为你的本地时间。

## 渠道业务、欧洲交接与清关说明

据琪林国际网站（`qlgj168.com`）与公司介绍：

- **主要业务：** 涵盖跨境电商小包、国际快递、空派、陆运、仓储、FBA 清关包税，以及 [中国邮政](carrier:china-post) 小包（挂号、平邮、EUB、EMS）和 [PostNL](carrier:postnl) 荷兰邮政小包。
- **目的国由谁派送：** 琪林国际负责国内分拣、出口报关及国际空运干线，欧洲线路常经德国清关后转交 [DHL](carrier:dhl) 等当地快递派送。只要琪林国际转单号字段返回 Peek 能识别的合作承运商单号，Peek 就会自动衔接跟踪该尾程承运商；若未返回可识别单号，请直接向卖家询问当地派送商。
- **海关与税费：** 中国发出的跨境包裹在目的国均需办理进口清关（`Arrived at customs clearance warehouse` 至 `Customs clearance completed`），关税与增值税是否由收件人缴纳取决于目的地政策和卖家所选条款。详见 [包裹海关扣留与清关指南](guide:customs)。

## 琪林国际包裹查不到、停滞或异常怎么办

- **查不到单号。** 请核对 `QL` 与 `YQ` 中间的 13 位数字。卖家的订单信息传至琪林国际之前，系统查不到该单号；超过两天仍查不到请联系卖家核实。
- **停在 `Wait for a flight` 或 `Arrived at customs clearance warehouse`。** 等待航班舱位、长途飞行及欧洲口岸清关常有数天无新扫描。参见 [物流为什么停止更新](guide:tracking-not-updating) 和 [中国直邮包裹跟踪指南](guide:tracking-from-china)。
- **停在 `抵达德国，已交服务商`。** 交付德国当地承运商（如 [DHL](carrier:dhl)）后，后续扫描来自该承运商；若数日仍无新扫描，请向卖家索取其单号。
- **显示已签收但未收到，或丢件、破损、退回。** 先向同住人、门卫及邻居核实，查看 Peek 是否已展示尾程承运商，再联系下单网店或平台申请退款或补发。参见 [显示已签收但未收到](guide:delivered-not-received)、[包裹丢失怎么办](guide:lost-parcel)、[包裹破损怎么办](guide:damaged-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## 联系琪林国际物流

琪林国际网站（`http://www.qlgj168.com/`）主要面向商业寄件客户，只公布了一个号码，即全国统一客服电话 `13622809342`（境外拨打 `+86 136 2280 9342`），未注明服务时间，也没有客服邮箱。网购订单的查件、补发与退款请先联系下单网店或购物平台。

## 用 Peek 跟踪琪林国际包裹

Peek 直连琪林国际华磊查询系统（`qlgj168.com:8082`），展示当前阶段、带地点的扫描历史、目的国、标准运单号，以及在记录提供 Peek 能识别的合作单号时的尾程承运商与转单号。此时卡片显示“由 DHL 派送”；若 DHL 已列出该包裹但还没有自己的扫描，则显示“DHL 已收到预报，尚未收到包裹”。Peek 会丢弃件数、重量、客户参考号、寄收件人信息、邮编、签收人、签收凭证与付款信息，且因系统不提供预计送达日期而不展示预计时间。

当琪林国际尚未录入扫描记录时，Peek 显示“等待 Qilin International 更新”并持续查询；两天后仍查不到则提示“请检查运单号”。你在查看包裹或派送当天开启通知时，Peek 最快每 10 分钟查询一次，其余时间每小时一次。连续两天无新动态后（包裹仍显示“已生成面单”或“已揽收”时为 12 小时），Peek 改为每小时检查一次；停在“已生成面单”七天无新动态后每 6 小时一次。仅通过物流查询服务时，每小时检查一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。若处于“已生成面单”“已揽收”或“运输中”的包裹连续四天没有新扫描，Peek 会提示“自10月12日周一起没有物流更新”及“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”，并附“向 Qilin International 寻求帮助”链接，指向琪林国际的客服页面（Peek 跟踪到 DHL 后改为“向 DHL 寻求帮助”）；超过三周无新动态则提示“已超过三周没有新动态。如果还没收到，请联系卖家。”仍停在“已生成面单”的包裹不显示这两条提示，而是显示“寄件人还没有把包裹交给 Qilin International。”

你可以自由选择“每次扫描”、“重要环节”或“仅派送当天”通知。Peek 仅监控物流状态，无法帮你修改地址或联系琪林国际物流。

## 琪林国际物流（QLGJ）常见问题

### 琪林国际物流（QLGJ）是什么快递？

琪林国际即**广州市琪林国际物流有限公司**，从事跨境电商小包、国际快递、空派、陆运、仓储及 FBA 清关包税服务。

### 如何辨认琪林国际单号？

琪林国际标准单号共 17 位，以 `QL` 开头、中间 13 位数字、结尾为 `YQ`（例如虚构示例 `QL4829173605142YQ`），Peek 会高置信度自动识别。

### 琪林国际发往欧洲的包裹由谁派送？

欧洲线路常经德国清关后交由 [DHL](carrier:dhl) 等当地快递派送。只要轨迹返回 Peek 能识别的合作承运商单号，Peek 就会自动衔接尾程跟踪；否则请向卖家询问。

### 为什么 `Estimated departure is …` 没有改变包裹状态？

这类记录只是订舱后的预计起飞或抵达日期预报，并非实际走件扫描，因此 Peek 会保持包裹停留在上一条实际扫描的阶段。

### 如何联系琪林国际物流客服？

琪林国际网站只公布了一个号码，即全国统一客服电话 `13622809342`（境外拨打 `+86 136 2280 9342`），未注明服务时间，也没有客服邮箱。网购包裹遇到延误、丢件或破损时，请先联系下单卖家或电商平台。

:::sources
- [广州市琪林国际物流有限公司主页](http://www.qlgj168.com/) – 企业全称与备案号 `粤ICP备2021045176号`、FBA 清关包税、国际快递、专线及中国邮政/荷兰邮政小包业务、全国统一客服电话 `13622809342`
- [琪林国际公司介绍](http://www.qlgj168.com/about.aspx) – 跨境电商小包、快递、空派、陆运、仓储及自营物流管理系统说明
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^QL\d{13}YQ$` 高置信度检测规则、华磊查件接口（`qlgj168.com:8082`）、中英状态映射、航班预报非状态变更规则、DHL 尾程转单规则、北京与当地时钟规则及丢弃字段
:::
