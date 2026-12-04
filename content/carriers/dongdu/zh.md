---
title: 东渡供应链单号查询：DDGYL 单号格式、拉美专线与状态说明
description: 查询东渡供应链（东渡物流 / DDGYL）发往拉丁美洲的跨境小包：15 位 DDGYL…YQ 单号识别、英文节点含义、海外仓渠道与深圳联系方式。
slug: dongdu-wuliu-danhao-chaxun
published: 2026-11-29
updated: 2026-11-29
---

把以 `DDGYL` 开头、以 `YQ` 结尾的 15 位单号或 `ddgyl.vip/index/tracknumber/track` 链接粘贴到上方查询框，即可跟踪 **东渡供应链（东渡物流 / DDGYL，深圳东渡供应链国际物流有限公司）** 发往拉丁美洲的跨境包裹。东渡供应链成立于 2022 年，总部位于中国深圳市南山区，专注拉美专线小包、海外仓一件代发、拉美空海运、FBA 空派及 DDU/DDP 服务。你可以直接在 [ddgyl.vip/index/tracknumber/track](https://www.ddgyl.vip/index/tracknumber/track) 查询近 2 个月内的包裹，或交给 [Peek](/) 直连自动跟踪。

## 东渡物流单号格式：DDGYL 单号长什么样

Peek 自动识别的东渡物流运单号为 15 位：以 `DDGYL` 开头，中间为 8 位数字，结尾为 `YQ`。如果手动选择 Dongdu Logistics，东渡查询接口也接受其他 8 至 40 位包含至少一位数字的字母数字单号。以下示例均为虚构：

| 运单号（虚构） | 格式说明 |
| --- | --- |
| `DDGYL48291736YQ` | `DDGYL` + 8 位数字 + `YQ`（共 15 位）：东渡供应链标准单号格式，Peek 会自动查询 **Dongdu Logistics**。 |
| `https://www.ddgyl.vip/index/tracknumber/track?nos=DDGYL48291736YQ` | 东渡查件链接（含 `nos=` 参数）：Peek 会直接锁定 **Dongdu Logistics**。 |
| `DDGYL4829173YQ` | 中间仅 7 位数字（共 14 位）：位数不足，请核对订单详情或发货邮件。 |

粘贴时空格、连字符和大小写均不影响识别。

**在哪里找单号。** 在电商平台订单页或发货邮件中查找 `DDGYL…YQ` 运单号——东渡页面注明其服务覆盖 **Mercado Libre（美客多）**、**Linio** 与 **B2W** 等拉美平台渠道。注意东渡查件页面仅支持查询 **2 个月内** 的包裹，且单次最多查询 20 条。找不到单号可参阅 [如何找到你的快递单号](guide:find-tracking-number)、[快递单号格式指南](guide:tracking-number-formats) 和 [中国直邮包裹跟踪指南](guide:tracking-from-china)。

## 东渡物流轨迹状态是什么意思

东渡查件接口返回英文轨迹描述（不带数字状态码）以及中文或英文汇总状态（例如 `运输途中` / `In transit`，查无记录时为 `查询不到` / `Not Found`）。Peek 直连读取接口 JSON，并按以下规则映射阶段：

| 东渡英文节点原文 | 对你的实际含义 | Peek 显示阶段 |
| --- | --- | --- |
| `Order information received` | 已接收电子订单预报数据，包裹尚未实物交寄入库。 | “已生成面单” |
| `Arrive at the cross border receiving point` / `Arrive at the receiving point` | 包裹已送达中国国内跨境揽收点。 | “已揽收” |
| `Goods leave the operation center` | 已离开国内操作中心发往机场。 | “运输中” |
| `Arrival at domestic internationality airport` / `Departure from the airport of origin domestic` | 已抵达国内起运国际机场并搭乘国际航班离境。 | “运输中” |
| `Arrive at the destination international airport` | 已抵达目的地国家国际机场。 | “运输中” |
| `Import customs clearance` | 正在目的地办理进口清关（尚未放行）。 | “清关中” |
| `Leave the … processing center` / `Accepted at logistics carrier regional destination facility` | 离开处理中心并进入目的地尾程承运商网络。 | “运输中” |
| `Arrive at the last mile sorting and distribution center` / `Leaving the sorting center` | 正在目的地尾程分拣与配送中心流转。 | “运输中” |
| `Delivered` | 包裹已签收送达。 | “已签收” |

**时间与字段说明。** 东渡系统把每一条国内外轨迹时间都按北京时间（`Asia/Shanghai`）输出，Peek 会自动换算为你所在时区，并在轨迹末尾注明“时间按你所在的时区显示：”。Peek 还会根据接口中的中文目的国家名称识别目的国家，并清理轨迹中的 HTML 标签；东渡查件页面不提供预计送达日期或包裹重量。

## 东渡供应链拉美专线服务与清关

根据 [ddgyl.vip](https://www.ddgyl.vip/) 页面说明：

- **拉美小包：** 面向拉丁美洲跨境贸易与电商客户，提供空海运、专线小包和海外仓一件代发等全流程跨境物流方案。
- **海外仓与拉美平台线路：** 拥有多条拉丁美洲自营渠道线路，合作覆盖 **Mercado Libre**、**Linio** 与 **B2W** 平台。
- **空海运与头程服务：** 提供拉美综合空海运、拉美 FBA 空派、大件空派以及 **DDU**（未完税交货）和 **DDP**（完税后交货）服务。
- **目的地清关提示：** 发往拉美及其他地区的跨境包裹均需在目的地办理进口清关（`Import customs clearance`）。采用 **DDP** 渠道时关税由发货方安排；采用 **DDU** 时收件人可能需先缴纳当地增值税或关税。若包裹发往 **欧盟**，欧盟委员会说明自 2026 年 7 月 1 日起价值 150 欧元及以下的非欧盟包裹按商品品类每类征收 3 欧元关税，自 2026 年 11 月 1 日起同时适用 2 欧元的欧盟处理费；发往 **英国** 的应税包裹由英国承运商寄发账单并通常留存约 3 周。详见 [包裹海关扣留与清关指南](guide:customs)。

## 查不到单号、轨迹停滞与联系东渡供应链

- **显示 `查询不到` / `Not Found`：** 可能是卖家刚打单尚未交仓、15 位 `DDGYL…YQ` 单号漏输一位，或包裹发货已超过 **2 个月**（东渡查询页明确提示只保留近 2 个月记录，一次最多查 20 条）。
- **起运离境或清关期间多日无更新：** 中国发往拉丁美洲的长途国际航班与目的地海关查验常会出现数天扫描空白，详见 [物流为什么停止更新](guide:tracking-not-updating)。
- **未收到件、破损或退件：** 请先联系下单店铺或平台卖家，由签约发货方对接东渡核查。另可参阅 [显示已签收但未收到](guide:delivered-not-received)、[包裹丢失怎么办](guide:lost-parcel)、[包裹破损怎么办](guide:damaged-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## 联系东渡供应链

2026 年 11 月 29 日查自 [ddgyl.vip](https://www.ddgyl.vip/)：

- **联系邮箱：** `service@ddgyl.vip`
- **公司地址：** 深圳市南山区招商街道沿山社区沿山路 43 号创业壹号大楼 A 栋 107 室
- **在线查件入口：** [ddgyl.vip/index/tracknumber/track](https://www.ddgyl.vip/index/tracknumber/track)（近 2 个月包裹，单次最多 20 条）

## 用 Peek 跟踪东渡物流包裹

- **15 位 `DDGYL…YQ` 单号（`DDGYL48291736YQ`）：** 粘贴到 [Peek](/) 后，Peek 会自动查询 **Dongdu Logistics**，查到记录后显示“Dongdu Logistics 有这个包裹的记录。”
- **`ddgyl.vip` 链接：** 直接粘贴 `https://www.ddgyl.vip/index/tracknumber/track?nos=…` 会立即选中 **Dongdu Logistics**。
- **其他单号：** 若单号不是 `DDGYL…YQ` 格式，粘贴 8–40 位字母数字单号后点击“更换”（或在包裹页点击“更换快递公司”），选择 **Dongdu Logistics**（搜索 `DDGYL` 或 `东渡物流` 即可找到）。

Peek 直连东渡查询接口（`ddgyl.vip/index/tracknumber/getTrackingByNos`），显示当前阶段（“已生成面单”“已揽收”“运输中”“清关中”“已签收”）、去重后的最新轨迹（已换算至你的本地时区）和目的国家。点击“打开 Dongdu Logistics 官网”可直接打开东渡页面核对。

如果东渡暂时查不到 `DDGYL…YQ` 单号，添加时会显示“暂未找到 · Peek 会继续查询”；照样添加后，包裹会先显示“可能是 Dongdu Logistics”和“等待 Dongdu Logistics 的首次扫描”并持续查询，满一周仍查不到时，Peek 会建议与寄件人核对单号或换一家快递。已归入 Dongdu Logistics 的包裹则显示“等待 Dongdu Logistics 更新”；两天后仍查不到则会提示“两天过去了，快递公司仍查不到这个单号。请检查单号、更换快递公司，或删除这个包裹。”你在查看包裹或派送当天开启通知时，Peek 最快每 10 分钟直连查询一次（进入派送中且在中国时间 06:00 之后最快每 2 分钟一次），其余时间以及连续两天无新动态后（停留在“已生成面单”或“已揽收”时为 12 小时）每小时查询一次（停在“已生成面单”7 天无新动态时每 6 小时一次）。仅通过第三方查询服务时，每小时查询一次，静默一天后每 3 小时一次，派送当天在你查看包裹或开启通知时最快每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。若处于“已生成面单”“已揽收”或“运输中”的包裹连续四天没有新动态，Peek 会显示“自10月12日周一起没有物流更新”及“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”；超过三周无更新则提示“已超过三周没有新动态。如果还没收到，请联系卖家。”仍停在“已生成面单”的包裹不显示这两条提示，而是显示“寄件人还没有把包裹交给 Dongdu Logistics。”

通知支持“每次扫描”“重要环节”或“仅派送当天”。Peek 仅负责同步轨迹，无法代为清关、修改地址或发起丢件理赔。

## 关于东渡供应链查询的常见问题

### `DDGYL` 开头、`YQ` 结尾的 15 位单号是哪家物流？

`DDGYL` 加 8 位数字再加 `YQ`（共 15 位，例如虚构单号 `DDGYL48291736YQ`）是 **东渡供应链（东渡物流，深圳东渡供应链国际物流有限公司）** 的跨境运单号，常用于中国发往拉丁美洲的电商小包。

### 为什么东渡查件页面查不到两个月前的包裹？

东渡在 [ddgyl.vip/index/tracknumber/track](https://www.ddgyl.vip/index/tracknumber/track) 上注明，查询结果仅限 **2 个月内** 的包裹，且每次最多查询 20 条。卖家的电子预报信息送达东渡之前，单号也会暂时显示 `查询不到`。

### `Order information received` 是已经发出去了吗？

不是。该节点表示卖家已把电子预报信息发给东渡，东渡还未实物揽收，Peek 会显示为“已生成面单”，直到出现 `Arrive at the cross border receiving point` 等节点才表示已实物揽收。

### 东渡供应链主要支持哪些电商平台和路线？

东渡主页介绍其专注拉丁美洲方向，涵盖拉美小包、海外仓、拉美空海运、FBA 空派及 DDU/DDP 服务，并列明合作平台包括 **Mercado Libre**、**Linio** 与 **B2W**。

### 东渡包裹一直没更新或丢失该怎么联系？

请先携带 `DDGYL` 单号联系网购卖家或下单平台，同时也可发邮件至 `service@ddgyl.vip` 向东渡供应链核实包裹进展。

:::sources
- [东渡供应链物流有限公司：主页](https://www.ddgyl.vip/) – 深圳东渡供应链国际物流有限公司（2022 年成立、深圳南山区）、拉美小包、海外仓、Mercado Libre/Linio/B2W 合作、拉美 FBA 空派、DDU/DDP、邮箱 `service@ddgyl.vip` 与深圳地址
- [东渡供应链：快件跟踪](https://www.ddgyl.vip/index/tracknumber/track) – 2 个月查询期限与单次最多 20 条限制
- [欧盟委员会：欧盟海关改革](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2026 年 7 月 1 日起 150 欧元及以下 3 欧元关税与 2026 年 11 月 1 日起 2 欧元欧盟处理费
- [GOV.UK：境外寄入商品税费](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – 英国承运商税费账单与约 3 周留存期
- [Universal Parcel Scraper: Dongdu Logistics](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/dongdu) – `^DDGYL\d{8}YQ$` 识别规则、`ddgyl.vip/index/tracknumber/track?nos=` 链接规则、直连 `getTrackingByNos` 接口、状态映射与北京时间换算
:::
