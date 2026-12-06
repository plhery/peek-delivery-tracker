---
title: 远邮国际（YYpost）单号查询：YY…CN 格式、状态与尾程
description: 查询远邮国际（YYpost / 深圳市远邮国际物流）YY…CN 跨境包裹：13 位 S10 单号格式、常见英文物流状态、尾程派送衔接与客服说明。
slug: yypost-yuanyou-wuliu-chaxun
published: 2026-11-29
updated: 2026-11-29
---

把 13 位 `YY` 开头、`CN` 结尾的运单号粘贴到上方查询框，即可跟踪 **远邮国际（YYpost / 深圳市远邮国际物流有限公司）** 发自中国的跨境电商包裹。远邮国际主营英国、法国、德国、意大利、西班牙、葡萄牙、荷兰、比利时及北欧（瑞典、丹麦、挪威、芬兰）等线路，并对接荷邮、瑞邮、澳邮、新邮及中邮（E邮宝、EMS、ETK）等邮路，也承运发往美国等目的地的包裹。你也可以在 `http://www.yypostal.com/track.html` 查件，或交给 Peek 直接读取最新英文轨迹，并在记录给出 Peek 能识别的合作承运商单号时自动衔接尾程跟踪。

## 远邮国际（YYpost）单号格式与查找方式

远邮国际使用 13 位万国邮联 S10 标准单号：以 `YY` 开头，中间 9 位数字（第 9 位为 S10 校验位），结尾为 `CN`。以下示例为虚构单号：

:::anatomy YY 48291736 7 CN
- YY | 远邮国际（YYpost）前缀
- 48291736 | 8 位包裹序号
- 7 | 万国邮联 S10 校验位
- CN | 始发国代码（中国）
:::

| 单号示例 | 格式说明 | Peek 识别方式 |
| --- | --- | --- |
| `YY482917367CN` | 13 位：`YY` + 8 位序号 + S10 校验位 + `CN`。 | 高置信度自动识别为 YYpost。 |
| `YY482917360CN` | 校验位错误（`0` 而非 `7`）。 | 无法通过 S10 校验，不会自动匹配 YYpost。 |

粘贴单号时，空格、短横线和大小写均不影响查询。

**在哪里找单号。** 卖家或电商平台生成面单后，会在发货邮件或订单详情页提供 `YY…CN` 单号。若尚未找到单号，可参考 [如何找到你的快递单号](guide:find-tracking-number) 和 [快递单号格式指南](guide:tracking-number-formats)。

## 远邮国际（YYpost）物流状态含义

远邮国际查询接口返回英文轨迹，涵盖深圳仓入库、出口清关、经香港空运干线、目的国清关以及部分尾程承运商回传动态（如 [GOFO](carrier:gofo)、[iMile](carrier:imile) 或 [EcoScooting](carrier:ecoscooting)）：

| YYpost 显示 | 实际含义 | Peek 显示 |
| --- | --- | --- |
| `create, Shipment order created` | 尾程网络的电子运单，在包裹离开远邮仓库后才记录。 | 仅有这一条记录时为“已生成面单” |
| `Has been put into storage` | 包裹已在远邮深圳仓库入库扫描。 | “已揽收” |
| `Has left the warehouse`、`Export customs clearance completed`、`Handover to airline`、`Flight departure`、`Flight arrival` | 已离开发货仓、完成中国出口清关并交航司发往目的国。 | “运输中” |
| `Import clearance start`、`Waiting for import clearance` | 正在目的国办理或等待办理进口清关。 | “清关中” |
| `Import customs clearance completed`、`Shipment been picked up by the destination partner`、`Loaded on Vehicle`、`Departed GOFO Regional Hub`、`In Transit to Next Facility`、`Arrived at GOFO Regional Destination Facility`、`Arrived at GOFO Delivery Station`、`Sorting center outbound…`、`Package departed from sorting center` | 完成进口清关并进入当地合作快递分拨网络。 | “运输中” |
| `Out of delivery` | 当地快递员已安排派送（转交 [EcoScooting](carrier:ecoscooting) 时，Peek 会把首条接收性质的 `Out of delivery` 归为“运输中”，后续再归为“派送中”）。 | “派送中” |
| `Delivery Exception, …`（如 `Incorrect/Insufficient Address`） | 当地派送商回传的派送异常（地址错误或不完整等）。 | “派送未成功” |
| `Address Corrected` | 地址已更正，包裹重新进入转运。 | “运输中” |
| 签收扫描（可能附签收人姓名） | 已送达收件地址。 | “已签收” |

如果包裹已有其他扫描记录，尾程承运商的 `create, Shipment order created` 不会让状态退回“已生成面单”，包裹保持原有阶段；iMile 回传的预约派送日提示也不会改变当前阶段。

**时间显示。** 远邮国际接口返回不带时区偏移的当地时间，Peek 默认按原样显示；当记录带有高置信度的 [EcoScooting](carrier:ecoscooting) 转运单号且该条回传无远邮代码与地点时，Peek 会按西班牙时间（`Europe/Madrid`）换算为你的本地时间。

## 尾程派送、海关清关与联系说明

- **目的国由谁派送：** 远邮国际负责中国段收件、出口清关及国际航空干线，抵达目的国后交由当地快递或邮政网络完成派送（例如美国的 [GOFO](carrier:gofo)、[EcoScooting](carrier:ecoscooting)、[iMile](carrier:imile)，或 [PostNL](carrier:postnl)、[中国邮政](carrier:china-post) 等邮路）。当远邮接口返回合作单号（`channel_hawbcode`）且属于 Peek 能识别的承运商时，Peek 会向该承运商查询。若远邮未传回单号，或传回的是国际邮政格式的单号，Peek 会用该单号或 `YY…CN` 单号本身，向远邮显示的目的国邮政查询：例如寄往比利时的包裹会查询 [bpost](carrier:bpost)（荷兰的 PostNL 除外：Peek 只用 PostNL 自己的单号向它查询）。无论哪种情况，只有当该承运商出现不早于远邮最新记录的扫描时，Peek 才会转由它跟踪，远邮的记录仍保留在历史中。如果都不适用，请向卖家确认目的国派送商。
- **海关与税费：** 中国发出的跨境包裹需在目的国办理进口清关（`Import clearance start` 至 `Import customs clearance completed`），是否需要收件人缴税取决于目的地规定及卖家所选渠道。详见 [包裹海关扣留与清关指南](guide:customs)。
- **联系客服：** 远邮国际公开网站（`http://www.yypostal.com/`）未公布经核实的收件人客服电话或邮箱。遇到延误、丢件、破损或未收到等情况，请直接联系下单网店或平台处理——卖家作为远邮的签约寄件方负责发起查件、补发或退款。

## 远邮国际包裹查不到、停滞或异常怎么办

- **查不到单号。** 请核对 `YY` 与 `CN` 中间的 9 位数字（特别是第 9 位 S10 校验位）。卖家的订单信息传至远邮国际之前，系统查不到该单号；超过两天仍查不到请联系卖家核实。
- **停在 `Handover to airline`、`Flight departure` 或 `Import clearance start`。** 中国出境国际航班及目的国进口清关常有数天无新扫描。参见 [物流为什么停止更新](guide:tracking-not-updating) 和 [中国直邮包裹跟踪指南](guide:tracking-from-china)。
- **出现 `Delivery Exception`（如地址不完整）。** 请尽快联系卖家核对收件地址；若 Peek 已展示尾程承运商及转运单号，也可直接联系当地派送商更新地址。
- **显示已签收但未收到，或丢件、破损、退回。** 先向同住人、门卫及邻居核实，查看远邮查件页面上的签收人姓名，再联系卖家或购物平台申请退款或补发。参见 [显示已签收但未收到](guide:delivered-not-received)、[包裹丢失怎么办](guide:lost-parcel)、[包裹破损怎么办](guide:damaged-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## 用 Peek 跟踪远邮国际包裹

Peek 直连远邮国际查询接口（`szyy.rtb56.com`），展示当前阶段、最多 100 条轨迹记录及扫描地点、目的国，以及记录中带有 Peek 可识别单号时的尾程承运商单号。Peek 会丢弃卖家订单参考号和签收凭证链接，且因远邮接口不提供预计送达日期、重量或服务类型而不显示这几项。Peek 也不显示签收人姓名。

当远邮国际尚未录入扫描记录时，Peek 显示“等待 YYpost 更新”并持续查询；两天后仍查不到则提示“请检查运单号”。你在查看包裹或派送当天开启通知时，Peek 最快每 10 分钟查询一次（只要远邮国际自己的追踪系统正常响应，当天进入派送中且在承运商时钟 06:00 之后每 2 分钟一次），其余时间每小时查询一次。连续两天无新动态后（若仍停留在“已生成面单”或“已揽收”，则为 12 小时后），Peek 每小时检查一次，停在“已生成面单”七天无新动态后每 6 小时检查一次。仅通过物流查询服务时，每小时检查一次，最新扫描满一天后每 3 小时一次，派送当天在你打开包裹或开启通知时最高每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。若处于“已生成面单”“已揽收”或“运输中”的包裹连续四天无新扫描，Peek 会提示“自10月12日周一起没有物流更新”及“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”；超过三周无更新则提示“已超过三周没有新动态。如果还没收到，请联系卖家。”仍停在“已生成面单”的包裹不显示这两条提示，而是显示“寄件人还没有把包裹交给 YYpost。”

你可以自由选择接收“每次扫描”、“重要环节”或“仅派送当天”提醒。Peek 仅监控物流状态，无法帮你修改地址或联系远邮国际。

## 远邮国际（YYpost）常见问题

### 远邮国际（YYpost）是什么快递？

远邮国际即**深圳市远邮国际物流有限公司**，是一家从事跨境电商专线小包与国际邮政渠道的中国物流企业，主营发往欧洲、美国等地区的出口小包。

### 为什么远邮单号以 `CN` 结尾？

远邮国际采用 13 位万国邮联 S10 编码格式（`YY` + 9 位数字 + `CN`），末尾 `CN` 代表始发国为中国，第 9 位数字为 S10 校验码。

### 远邮包裹到达目的国后由谁派送？

包裹完成目的国清关后由当地合作快递或邮政网络派送（如 GOFO、iMile、EcoScooting 或各国邮政）。当远邮返回 Peek 能识别的尾程单号时，Peek 可以转由该承运商跟踪；没有这样的单号时，也可以转由目的国邮政跟踪，例如比利时的 bpost。否则请向卖家询问。

### 为什么轨迹后面又出现 `create, Shipment order created`？

尾程合作承运商往往在包裹已于中国仓处理后再生成当地预报单号。Peek 不会因此把阶段退回“已生成面单”，你的包裹状态仍会保持最新进度。

### 如何联系远邮国际客服？

远邮国际网站未公布经核实的收件人服务热线或邮箱。网购包裹遇到延误、丢件或地址问题，请直接联系下单卖家或购物平台协助核查与售后。

:::sources
- [深圳市远邮国际物流有限公司主页](http://www.yypostal.com/) – 企业全称与备案号 `ICP备2022023631号-1`、主营欧洲与北欧国家及荷邮/瑞邮/澳邮/新邮/中邮邮路
- [深圳远邮轨迹查询页](http://www.yypostal.com/track.html) – `深圳远邮 -轨迹查询` 查询页面
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^YY\d{9}CN$` S10 高置信度检测规则、`szyy.rtb56.com` 直连 JSONP 接口、英文状态映射、GOFO/iMile/EcoScooting 回传处理、签收人与尾程单号提取、转交尾程承运商或目的国邮政的规则及时间/字段规则
:::
