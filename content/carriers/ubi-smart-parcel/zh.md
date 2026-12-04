---
title: UBI Smart Parcel（利通智能包裹）单号查询：AU单号、状态与联系
description: 查询 UBI 利通智能包裹中国发往澳洲、加拿大、英国、美国等 206 个国家和地区的跨境包裹：AU 单号识别、英文状态含义、尾程衔接与客服电话。
slug: ubi-litong-zhineng-baoguo-wuliu-chaxun
published: 2026-11-28
updated: 2026-11-28
---

把以 `AU` 开头的运单号或 `ubismartparcel.com` 查询链接粘贴到上方查询框，即可跟踪 **UBI Smart Parcel（利通智能包裹）** 跨境包裹。利通智能包裹由利通物流集团与全球数十家物流伙伴共同搭建，面向跨境电商提供直达全球 206 个国家和地区的 B2C 端到端包裹派送（主覆盖澳大利亚、新西兰、加拿大、英国、美国及欧洲等方向），搭配商业清关和目的国尾程派送。你可以在 [shipper.ubismartparcel.com/#/ubi](https://shipper.ubismartparcel.com/#/ubi) 查件，也可以交给 Peek 跟踪中国起运扫描，并在 UBI 给出 Peek 可识别的尾程承运商及单号时衔接目的国快递。

## UBI 利通智能包裹单号格式：单号长什么样

UBI 利通智能包裹最具辨识度的单号以 `AU` 开头加 13 位数字（共 15 位），其系统同时支持查询 6–40 位字母数字的合作承运商单号。以下示例均为虚构：

| 单号（虚构） | 格式说明 |
| --- | --- |
| `AU4829173605142` | `AU` 加 13 位数字（共 15 位）：UBI Smart Parcel 标准单号格式，Peek 会优先向 UBI Smart Parcel 核验。 |
| `AU482917360514` | `AU` 后仅 12 位数字：少了一位，请核对发货邮件中的完整单号。 |
| 尾程合作单号 | UBI 查询页面同样支持 6–40 位字母或数字的合作单号（如 [Australia Post（澳大利亚邮政）](carrier:australia-post)、[Canada Post（加拿大邮政）](carrier:canada-post) 或 [Aramex Australia](carrier:aramex-au) 单号）；粘贴完整 `shipper.ubismartparcel.com/#/ubi?trackingNos=…` 链接或在 Peek 中手动选择 UBI Smart Parcel 均可查询。 |

粘贴单号时，空格、连字符和字母大小写都不影响识别。

**在哪里找单号。** 卖家或国内跨境仓发货后会在订单详情或发货邮件中提供 `AU` 单号（或对应的尾程单号）。如果暂时找不到单号，请参阅 [如何找到你的快递单号](guide:find-tracking-number) 和 [快递单号格式指南](guide:tracking-number-formats)。

## UBI Smart Parcel 英文物流状态是什么意思

UBI 查询接口使用简短事件代码（`INF`、`RCV`、`SCN`、`CCD-EXP`、`LHL`、`ARR`、`CCD`、`BSE`、`HDD`、`INF-OFD`、`DLD`）配英文大写说明，覆盖国内集货枢纽以及目的国转发节点。Peek 按原文解析并归纳到标准阶段：

| UBI Smart Parcel 显示原文 | 对你的实际含义 | Peek 显示阶段 |
| --- | --- | --- |
| `SHIPPING INFORMATION RECEIVED`（`INF`） | 寄件人电子预报数据已到达 UBI，仓库尚未收到实物包裹。 | “已生成面单” |
| `RECEIVED SHIPMENT`（`RCV`） | 包裹已送达 UBI 中国操作仓并完成实物揽收扫描。 | “已揽收” |
| `PROCESSED AT ORIGIN HUB` / `ITEM DESPATCHED TO TRANSSHIPMENT HUB`（`SCN`） | 已在起运枢纽处理并发往出口中转枢纽。 | “运输中” |
| `EXPORT CUSTOMS CLEARED`（`CCD-EXP`） | 已完成中国出口清关。 | “运输中” |
| `UPLIFTED FROM TRANSSHIPMENT HUB`（`LHL`） | 航班已从中转枢纽起飞（UBI 会提前写入订舱计划，Peek 会等到起飞时间到达后再展示该节点）。 | “运输中” |
| `ARRIVED AT DESTINATION AIRPORT`（`INF`）/ `COLLECTED FROM AIRPORT TERMINAL`（`ARR`） | 已抵达目的国机场并从航站楼提货。 | “运输中” |
| `CLEARED BY CUSTOMS`（`CCD`） | 已完成目的国进口清关放行。 | “运输中” |
| `ARRIVED AT FACILITY IN DESTINATION COUNTRY`（`BSE`） | 已到达目的国当地操作中心。 | “运输中” |
| `RECEIVED BY AUSTRALIA POST FOR TRANSPORTATION TO PROCESSING FACILITY`（`HDD`） | 已交接给当地尾程承运商（例如澳大利亚邮政）进入本土转运。 | “运输中” |
| `ITEM PROCESSED AT POST FACILITY` / `PROCESSED THROUGH AUSTRALIA POST FACILITY` / `TRANSFERRED`（`SCN`） | 正在目的国邮政或快递分拨网点处理中转。 | “运输中” |
| `WITH AUSTRALIA POST FOR DELIVERY TODAY`（`INF-OFD`） | 当地派送员已装车，预计今日投递。 | “派送中” |
| `DELIVERED` / `DELIVERED - LEFT IN A SAFE PLACE`（`DLD`） | 已签收投递或放置于安全地点。 | “已签收” |

**尾程预报与非位移提示。** 包裹在途时，目的国承运商常会转发电子预报（如 `SHIPPING INFORMATION RECEIVED BY AUSTRALIA POST`、`SHIPPING INFORMATION APPROVED BY AUSTRALIA POST`、`ELECTRONIC INFORMATION SUBMITTED BY SHIPPER`）。Peek 不会因为后到的尾程预报而把阶段倒退回“已生成面单”。诸如 `EXPECTED DELIVERY DATE UPDATED` 这类非位移通知也会留在记录中而不改变当前阶段。

**时间与地点。** UBI 国内操作节点保留中国时间（`+08:00`），带有核实时区信息的尾程节点保留当地偏移，其余按当地墙钟时间展示；为保护隐私，Peek 会自动过滤包含数字的地址片段（如门牌号或邮编）。

## 参考时效、航线网络与尾程衔接

根据利通智能包裹 [关于我们](https://www.ubismartparcel.com/about.html) 与 [跨境包裹服务](https://www.ubismartparcel.com/service.html) 页面：

- **全球 206 个国家和地区：** UBI 面向跨境电商提供 B2C 跨境包裹端到端派送，同时配套北美、欧洲和大洋洲 FBU 海外仓履约、海运定期拼箱（LCL）和空派端到端全链路（UAF），支持普货（多数线路亦支持带电货品，日本线路仅标注普货）、商业清关与全程跟踪。
- **跨境包裹参考时效（中国发出）：** 澳大利亚、新西兰均 **6–8 工作日**；波兰 **5–8 工作日**，英国、比利时 **5–9 工作日**，德国 **6–9 工作日**，爱尔兰 **7–9 工作日**，法国、西班牙、葡萄牙 **8–10 工作日**，意大利 **5–10 工作日**，荷兰 **5–11 工作日**；加拿大 **5–9 工作日**，美国 **7–12 工作日**，墨西哥 **6–15 工作日**，智利 **7–19 工作日**，巴西 **11–27 工作日**；新加坡 **3–6 工作日**，马来西亚 **3–7 工作日**，韩国、日本 **4–8 工作日**，阿联酋、沙特阿拉伯 **6–8 工作日**。
- **衔接目的国尾程：** 清关后由当地邮政或快递完成派送（例如 [Australia Post](carrier:australia-post)、[Canada Post](carrier:canada-post) 或 [Aramex Australia](carrier:aramex-au)）。当 UBI 返回单一且 Peek 可识别的目的国承运商链接及一个尾程单号时，Peek 会自动读取并跟进当地快递。
- **清关与税费：** 各国进口增值税、关税及清关规则因目的国与卖家发运条款而异，详情见 [包裹海关扣留与清关指南](guide:customs) 与 [中国直邮包裹跟踪指南](guide:tracking-from-china)。

## UBI 利通智能包裹停滞、查不到或异常怎么办

- **停在 `SHIPPING INFORMATION RECEIVED`：** 仅有电子打单记录，实物尚未送到 UBI 仓库；若数个工作日仍无 `RECEIVED SHIPMENT`，请联系卖家核实发货。
- **出口清关或航班起飞后多日无更新：** 国际空运合单与目的国清关期间常有数天静默，待 `ARRIVED AT DESTINATION AIRPORT` 或尾程网点入库后才会继续更新。参见 [物流为什么停止更新](guide:tracking-not-updating)。
- **显示 `DELIVERED - LEFT IN A SAFE PLACE` 未收到，或破损、丢件：** 先检查门口安全处、邻居及目的国尾程承运商的投递记录，再联系网购卖家申请查件或退款。参见 [显示已签收但未收到](guide:delivered-not-received)、[包裹破损怎么办](guide:damaged-parcel)、[包裹丢失怎么办](guide:lost-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## UBI Smart Parcel 客服电话与联系方式

截至 2026 年 11 月 28 日查阅，利通智能包裹 [中文联系页面](https://www.ubismartparcel.com/contact.html) 与 [英文联系页面](https://en.ubismartparcel.com/contact.html) 列出：

- **中国客服热线：** `+86 400-017-6662`（`400-017-6662`）。
- **客服与监督邮箱：** 客服邮箱 `ubics-dlc@gotoubi.com`；服务质量监督邮箱 `service.feedback@ubismartparcel.com`。
- **海外及香港站点电话：** 澳大利亚 `+61 2 9355 3888`，加拿大 `+1 905 678 2257`，美国 `+1 310 961 9060`，香港 `+852 2743 7010`。
- **查询与联系页面：** [shipper.ubismartparcel.com/#/ubi](https://shipper.ubismartparcel.com/#/ubi) 与 [ubismartparcel.com/contact.html](https://www.ubismartparcel.com/contact.html)。

网购收件人如遇查件或理赔问题，请优先联系卖家——UBI 的寄件合约面向发货商家。

## 用 Peek 跟踪 UBI Smart Parcel 包裹

- **`AU` 开头的 15 位单号：** 把单号（如虚构单号 `AU4829173605142`）粘贴到 [Peek](/)。Peek 会显示“正在查询物流服务…”并优先向 UBI Smart Parcel 核验，查到记录后即确认“UBI Smart Parcel 有这个包裹的记录。”。如果暂时还没有扫描，可点击“更换”并在“符合这个单号”下选择 UBI Smart Parcel（或稍后在详情页点击“更换快递公司”）。
- **UBI 查询链接：** 粘贴 `shipper.ubismartparcel.com/#/ubi?trackingNos=…` 链接会直接选定 UBI Smart Parcel。
- **尾程单号：** 也可直接粘贴——Peek 可直接跟进目的国尾程承运商，必要时也可手动选择 UBI Smart Parcel。

Peek 直接请求 UBI Smart Parcel 接口，将扫描归纳为标准阶段（“已生成面单”“已揽收”“运输中”“派送中”“已签收”），展示最多 100 条英文扫描记录和目的国，并在 UBI 返回单一且 Peek 可识别的目的国承运商和一个尾程单号时自动衔接（显示“由 …… 派送”或“…… 已收到预报，尚未收到包裹”）。Peek 会暂缓展示尚未到达起飞时间的预排航班（`LHL`），避免尾程电子预报导致状态倒退，过滤含数字的地址片段，且因接口无预计送达日期而不显示预计送达时间。点击“打开 UBI Smart Parcel 官网”可在 `shipper.ubismartparcel.com` 查看，或点击“向 UBI Smart Parcel 寻求帮助”打开 UBI 联系页面。

当 UBI 尚未录入扫描记录时，Peek 显示“等待 UBI Smart Parcel 更新”并持续查询；两天后仍查不到则提示“请检查运单号”。你在查看包裹或派送当天开启通知时，Peek 最快每 10 分钟查询一次（当天进入派送中且在承运商时钟 06:00 之后最快每 2 分钟一次，前提是 UBI 自己的追踪系统正常响应），其余时间每小时一次。连续两天无新动态后（包裹仍显示“已生成面单”或“已揽收”时为 12 小时），Peek 改为每小时检查一次；停在“已生成面单”七天无新动态后每 6 小时一次。仅通过物流查询服务时，每小时检查一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。若处于“已生成面单”“已揽收”或“运输中”的包裹连续四天没有新扫描，Peek 会提示“自10月12日周一起没有物流更新”及“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”；超过三周无新动态时则提示“已超过三周没有新动态。如果还没收到，请联系卖家。”仍停在“已生成面单”的包裹不显示这两条提示，而是显示“寄件人还没有把包裹交给 UBI Smart Parcel。”

通知选项支持“每次扫描”“重要环节”或“仅派送当天”。Peek 仅监测物流状态，无法替你改派地址或向 UBI 提交理赔。

## 关于 UBI Smart Parcel 查询的常见问题

### UBI Smart Parcel（利通智能包裹）是什么快递？

利通智能包裹（UBI Smart Parcel）是利通物流集团联合全球物流伙伴打造的跨境电商包裹网络，可将中国电商包裹送达全球 206 个国家和地区。

### UBI Smart Parcel 包裹到目的国后由哪家快递派送？

包裹清关后由当地邮政或合作快递完成末端派送，例如澳大利亚的 Australia Post 或 Aramex、加拿大的 Canada Post。当 UBI 公布单一且 Peek 可识别的尾程承运商链接及一个尾程单号时，Peek 会自动提取并跟进。

### UBI 利通智能包裹从中国发往澳洲、英国、美国大概要几天？

UBI 跨境包裹服务页公布的参考时效为：澳大利亚与新西兰 **6–8 工作日**，加拿大与英国 **5–9 工作日**，德国 **6–9 工作日**，美国 **7–12 工作日**。

### 为什么运输途中会出现 `SHIPPING INFORMATION RECEIVED BY AUSTRALIA POST`？

这是目的国承运商提前收到电子预报单时转发的记录，并不代表包裹倒退；Peek 不会因此把当前状态退回“已生成面单”。

### 怎么联系 UBI Smart Parcel 客服？

可拨打中国热线 `400-017-6662`（海外 `+86 400-017-6662`，澳大利亚 `+61 2 9355 3888`、加拿大 `+1 905 678 2257`、美国 `+1 310 961 9060`），或发邮件至 `ubics-dlc@gotoubi.com`（服务质量监督邮箱 `service.feedback@ubismartparcel.com`）。网购收件人请优先联系卖家。

:::sources
- [UBI 利通智能包裹：关于我们 (ZH / EN)](https://www.ubismartparcel.com/about.html) – 利通物流集团跨境电商包裹网络、通达 206 个国家和地区、FBU 海外仓、LCL 海运拼箱与 UAF 空派
- [UBI 利通智能包裹：跨境包裹服务 (ZH / EN)](https://www.ubismartparcel.com/service.html) – 美洲、大洋洲、欧洲、亚洲与非洲参考工作日时效、普货及带电货品与商业清关
- [UBI 利通智能包裹：联系我们 (ZH / EN)](https://www.ubismartparcel.com/contact.html) – 热线 `+86 400-017-6662`、`ubics-dlc@gotoubi.com`、`service.feedback@ubismartparcel.com` 及澳洲/加拿大/美国/香港站点电话
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^AU\d{13}$` 优先识别规则、6–40 位字母数字手动查询、`shipper.ubismartparcel.com/#/ubi?trackingNos=` 链接规则、事件代码与英文节点映射、预排航班（`LHL`）过滤、尾程提取、地址数字过滤及时间解析
:::
