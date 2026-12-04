---
title: OMGO Express 单号查询：17位OMGO单号、状态含义与联系
description: 查询 OMGO Express 中国跨境包裹：17 位 OMGO 单号格式自动识别、常见英文节点含义、海外清关尾程衔接、查不到原因与客服邮箱。
slug: omgo-wuliu-chaxun
published: 2026-11-28
updated: 2026-11-28
---

把以 `OMGO` 开头的 17 位运单号粘贴到上方查询框，即可直接跟踪 **OMGO Express（OMGO）** 从中国发出的跨境包裹。OMGO Express（`omgoexpress.cn`）提供中国跨境电商包裹运输与全球物流查询服务，并与多家跨境和目的国承运商合作（包括云途物流、顺友、燕文、三态、CNE、递四方、中国邮政、联邦快递、万邦速运、华翰物流、USPS 和菜鸟）。你可以在 [omgoexpress.cn/track-package/](https://omgoexpress.cn/track-package/) 查件，也可以交给 Peek 自动更新状态。

## OMGO Express 单号格式：单号长什么样

OMGO Express 标准单号以 `OMGO` 开头，后接 13 位数字（共 17 位）。以下示例均为虚构：

| 单号（虚构） | 格式说明 |
| --- | --- |
| `OMGO4829173605142` | `OMGO` 加 13 位数字（共 17 位）：OMGO Express 标准格式，Peek 会直接识别为 OMGO。 |
| `OMGO482917360514` | `OMGO` 后仅 12 位数字：少了一位，请核对发货邮件中的完整单号。 |

粘贴单号时，空格、连字符和字母大小写都不影响识别。

**在哪里找单号。** 卖家或国内跨境仓打单发货后会在订单详情或邮件中提供 `OMGO…` 单号。如果暂时找不到单号，请参阅 [如何找到你的快递单号](guide:find-tracking-number) 和 [快递单号格式指南](guide:tracking-number-formats)。

## OMGO Express 英文物流状态是什么意思

OMGO Express 返回英文轨迹描述，覆盖打单预报、国内揽收、出口清关、起运港离港、目的港到港、进口清关及海外尾程转运。Peek 直接请求 OMGO 接口并按原文归纳到标准阶段：

| OMGO Express 显示原文 | 对你的实际含义 | Peek 显示阶段 |
| --- | --- | --- |
| `Shipment information received` / `shipping label created` | 电子运单信息已录入、面单已生成，承运商尚未扫描实物包裹。 | “已生成面单” |
| `Pickup Scan` | 已从寄件人或仓库完成实物揽收。 | “已揽收” |
| `Processing information input` / `Tendered for Delivery` | 揽收后完成信息录入并交接出口承运（注意：`Tendered for Delivery` 出现在出口前阶段，并非目的国末端派送）。 | “运输中” |
| `Port of departure - Received by carrier` / `International shipment release - Export` / `Arrived at domestic terminal station` / `Port of departure - Departure` | 已完成出口放行并从起运口岸离港。 | “运输中” |
| `Cleared Customs` / `Port of destination - Arrival` | 已抵达目的港口岸并完成进口清关。 | “运输中” |
| `Scanned arrived at FB Canada` / `Batch delivery to carrier` / `Received from Prior Carrier` / `Arrived at Terminal Location` / `Loaded on Truck` | 已整批交接给海外合作网络并在当地转运中心装车中转。 | “运输中” |
| `Completed Unloading at Delivery Location` | 已在目的站点完成卸货（尚未确认交到收件人手中）。 | “运输中” |

目的国合作商后续返回的派送、投递未成功或签收描述也会由 Peek 自动归类到“派送中”“派送未成功”或“已签收”。

**时间与顺序。** OMGO Express 按最新在前顺序返回轨迹，并在接口提供时一并返回目的国。由于跨境节点横跨多国且未必都带时区偏移，Peek 保留 OMGO 原始排序，带明确偏移的时间保留原偏移，其余保留当地墙钟时间。

## 跨境合作网络与清关提示

根据 OMGO Express [中文首页](https://omgoexpress.cn/zh/)、[服务条款](https://omgoexpress.cn/terms-of-service/) 与 [隐私政策](https://omgoexpress.cn/privacy-policy/)：

- **合作承运网络：** OMGO Express 连接中国跨境干线与全球物流伙伴，其网站首页同时提供 [云途物流](carrier:yunexpress)、[顺友](carrier:sunyou)、[燕文](carrier:yanwen)、[三态（SFC）](carrier:sfc)、[CNE](carrier:cne)、[递四方（4PX）](carrier:4px)、[中国邮政](carrier:china-post)、[联邦快递（FedEx）](carrier:fedex)、[万邦速运](carrier:wanbexpress)、[华翰物流](carrier:huahan)、[USPS](carrier:usps) 与 [菜鸟](carrier:cainiao) 的查件入口。
- **时效与清关：** 服务条款说明页面所示运输时效仅供参考，实际到达时间受海关查验、天气、公共假期、承运商延误及寄件信息错误或不完整影响。清关与跨境直邮说明见 [包裹海关扣留与清关指南](guide:customs) 与 [中国直邮包裹跟踪指南](guide:tracking-from-china)。

## OMGO Express 查不到、停滞或异常怎么办

- **提示 `Tracking Code not Found.`：** OMGO 系统目前还没有该单号的记录。请向卖家核对 `OMGO` 后的 13 位数字是否输入正确，或稍后再查。
- **停在 `Tendered for Delivery` 或 `Port of departure - Departure`：** `Tendered for Delivery` 是国内揽收后的出口交接记录，不是当地上门派送；国际干线与目的国清关期间常有数天静默，待 `Port of destination - Arrival` 或 `Cleared Customs` 后再继续更新。参见 [物流为什么停止更新](guide:tracking-not-updating)。
- **显示 `Completed Unloading at Delivery Location`、延迟或丢件：** 该节点仅代表在目的操作点完成卸货而非已签收。网购包裹若长期无更新、破损或丢失，请优先联系卖家处理，并参见 [显示已签收但未收到](guide:delivered-not-received)、[包裹破损怎么办](guide:damaged-parcel)、[包裹丢失怎么办](guide:lost-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## OMGO Express 客服邮箱与查询入口

截至 2026 年 11 月 28 日查阅，OMGO Express [服务条款](https://omgoexpress.cn/terms-of-service/)、[隐私政策](https://omgoexpress.cn/privacy-policy/) 与 [首页](https://omgoexpress.cn/zh/) 列出：

- **客服邮箱：** `support@omgoexpress.com`（列于服务条款与隐私政策；`omgoexpress.cn` 页脚联系按钮链接至 `support@omgoexpress.cn`）。
- **查件页面：** [omgoexpress.cn/track-package/](https://omgoexpress.cn/track-package/)（支持回车分隔一次查多个单号）。

如涉及网购订单延误、丢失或投递争议，请先联系购物的电商卖家，由卖家或承运方协助核查。

## 用 Peek 跟踪 OMGO Express 包裹

把 17 位 `OMGO` 单号（如虚构单号 `OMGO4829173605142`）粘贴到 [Peek](/)。Peek 会直接显示“识别出的快递公司”为 OMGO 并直连 `omgoexpress.cn` 查件。

Peek 展示当前阶段（“已生成面单”“已揽收”“运输中”“清关中”“派送中”“已签收”等）、最多 100 条按最新在前排列的扫描记录和目的国（若接口提供），并过滤内部发票参考号。OMGO 接口不提供预计送达日期。点击“打开 OMGO 官网”可打开 `omgoexpress.cn/track-package/`。

当 OMGO 尚未返回扫描记录时，Peek 显示“等待 OMGO 更新”并持续查询；两天后仍查不到则提示“请检查运单号”。你在查看包裹或派送当天开启通知时，Peek 最快每 10 分钟查询一次（当天进入派送中且在承运商时钟 06:00 之后最快每 2 分钟一次，前提是 OMGO 自己的追踪系统正常响应），其余时间每小时一次。连续两天无新动态后（包裹仍显示“已生成面单”或“已揽收”时为 12 小时），Peek 改为每小时检查一次；停在“已生成面单”七天无新动态后每 6 小时一次。仅通过物流查询服务时，每小时检查一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。若处于“已生成面单”“已揽收”或“运输中”的包裹连续四天没有新扫描，Peek 会提示“自10月12日周一起没有物流更新”及“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”；超过三周无新动态时则提示“已超过三周没有新动态。如果还没收到，请联系卖家。”仍停在“已生成面单”的包裹不显示这两条提示，而是显示“寄件人还没有把包裹交给 OMGO。”

通知选项支持“每次扫描”“重要环节”或“仅派送当天”。Peek 仅监测物流状态，无法替你更改地址或处理交易纠纷。

## 关于 OMGO Express 查询的常见问题

### OMGO Express 是什么快递？

OMGO Express（`omgoexpress.cn`）是一家中国跨境包裹运输与物流查询平台，联合多家国际与目的国承运商为全球电商包裹提供可追踪配送。

### 轨迹里的 `Tendered for Delivery` 是正在派送吗？

不是。在 OMGO Express 的轨迹里，`Tendered for Delivery` 出现在中国揽收之后、出口离港之前，指包裹已移交出口承运方，并非当地派送员上门派件，Peek 会将其归类为“运输中”。

### `Completed Unloading at Delivery Location` 代表已经签收了吗？

不代表。它只表示整批货物已在目的站点完成卸货，尚未确认交给收件人，因此 Peek 仍将其保持在“运输中”。

### 为什么查 `OMGO` 单号显示 `Tracking Code not Found.`？

说明 OMGO Express 目前还没有该单号的记录，或 `OMGO` 后的 13 位数字输入有误。请向卖家核对全部 17 位单号，或稍后再查。

### 怎么联系 OMGO Express 客服？

可发送邮件至 `support@omgoexpress.com`（见服务条款与隐私政策），或在 [omgoexpress.cn/track-package/](https://omgoexpress.cn/track-package/) 查件；网购订单请优先联系发货商家。

:::sources
- [OMGO Express: 首页与查件页 (ZH / EN)](https://omgoexpress.cn/zh/) – OMGO Express 跨境包裹跟踪入口、多单号查询及合作伙伴列表（云途、顺友、燕文、SFC、CNE、4PX、中国邮政、FedEx、万邦、华翰、USPS、菜鸟）
- [OMGO Express: 服务条款与隐私政策](https://omgoexpress.cn/terms-of-service/) – 物流查询说明、参考时效及延误因素、`support@omgoexpress.com`
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^OMGO\d{13}$` 高置信度规则、`omgoexpress.cn` 直连适配器、英文状态映射（`Tendered for Delivery` 与 `Completed Unloading at Delivery Location` 归为 `in_transit`）、目的国与渠道名提取、最新在前排序
:::
