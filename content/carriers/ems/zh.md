---
title: EMS 国际快递查询：E 开头 S10 单号、状态与各国邮政
description: 查询国际 EMS 特快专递包裹：13 位 E 开头万国邮联 S10 单号格式、清关与派送状态含义、延误处理及各国邮政客服目录。
slug: ems-guoji-kuaidi-chaxun
published: 2026-11-29
updated: 2026-12-26
---

**EMS**（*Express Mail Service*，国际特快专递）是用于寄递文件和商品的国际邮政特快服务。**万国邮政联盟（UPU）**设立了 **EMS 合作组织（EMS Cooperative）**（[ems.post](https://www.ems.post/en)）推动该项业务，截至 2026 年 6 月共有 179 个成员。EMS 本身不运营飞机或派送车队，而是连接世界各地的指定国家邮政运营商——例如[日本邮政（Japan Post）](carrier:japan-post)、[中国邮政（China Post）](carrier:china-post)、[韩国邮政（Korea Post）](carrier:korea-post)、[USPS](carrier:usps)、[Royal Mail](carrier:royal-mail)、[La Poste](carrier:la-poste)、[Poste Italiane](carrier:poste-italiane) 和 [Australia Post](carrier:australia-post)——使跨国特快件能够使用统一的 13 位标准编号流转。你可以在全球 EMS 查询网站 [items.ems.post](https://items.ems.post/) 查询邮件，或将 EMS 单号粘贴到上方输入框中。

## EMS 运单号格式（13 位万国邮联 S10 标准）

每件 EMS 邮件都带有 13 位万国邮联 S10 条码，以字母 **`E`**（代表 Express）开头，后跟第二位业务字母、8 位顺序数字、1 位 S10 校验位以及 2 位寄出国家 ISO 代码：

| 格式（虚构） | 说明 |
| --- | --- |
| `EA482917367JP` | 从日本寄出的 13 位 EMS 邮件（`EA` 前缀 + 含有效 S10 校验位的 9 位数字 + `JP`）。 |
| `EE739184627CN` | 从中国寄出的 13 位 EMS 邮件（`EE` 前缀 + 含有效 S10 校验位的 9 位数字 + `CN`）。 |

请注意，最后两位字母始终代表**寄出地邮政运营商**，而非目的地国家。一件通过 EMS 从东京寄往巴黎的包裹在全程都会以 `JP` 结尾，即便在法国已由 [La Poste](carrier:la-poste) 接手末端派送。非 `E` 开头的邮政单号（如 `RR...` 挂号信或 `CP...` 普通包裹）会被 EMS 查询系统拒收，不属于 EMS 邮件。详见[运单号格式指南](guide:tracking-number-formats)。

## EMS 物流状态含义说明

EMS 合作组织在 [items.ems.post](https://items.ems.post/) 提供的公共查询表会将各成员邮政的 EDI 事件统一译为标准英文描述：

| EMS 显示 | 对你的含义 | Peek 显示 |
| --- | --- | --- |
| `Posted` | 寄出地邮政运营商在柜台收寄或上门揽收。 | “已揽收” |
| `Arrived at export office`, `Departed from export office` | 已在寄出地国际互换局处理并发往境外。 | “运输中” |
| `Presented to export customs and security`, `Held for export customs inspection` | 正在寄出地接受出口海关或航空安检查验。 | “清关中” |
| `Released from export customs and security` | 已通过出口查验，准备发运出境。 | “运输中” |
| `Export cancelled` | 出口发运在离境前被取消或退回；请联系寄件人。 | “需要留意” |
| `Arrived at destination import office`, `Departed from destination import office` | 已抵达目的地国家国际互换局，或已离开互换局进入国内分拣。 | “运输中” |
| `Held at destination import office`, `Presented to import customs` | 暂留边境互换局或已提交目的地进口海关。 | “清关中”（`Held at destination import office`：“运输中”） |
| `Released from import customs` | 已通过目的地清关并交由本国邮政网络。 | “运输中” |
| `Arrived at sorting center`, `Arrived at post office` | 正在目的地邮政国内枢纽转运，或已到达本地投递邮局。 | “运输中” |
| `Out for delivery` | 已由本地邮递员或 EMS 派送员带出进行最终派送。 | “派送中” |
| `Delivery attempted` | 派送尝试未成功；请查看未妥投通知卡或本地邮局通知。 | “派送未成功” |
| `Returned to sender` | 因派送失败、拒收或清关未通过而退回寄出国家。 | “已退回寄件人” |
| `Delivered` | 已由目的地运营商送达收件人或指定自提点。 | “已签收” |

## EMS 国际交接与清关流程

由于 EMS 是由[EMS 运营商目录](https://www.ems.post/en/global-network/ems-operators)所列各国国家邮政组成的合作网络，每件跨境邮件均由两家不同的邮政机构分段处理：

- **寄出邮政与目的地邮政**：寄出地邮政运营商负责揽收、出口清关与国际发运；一旦出现 `Arrived at destination import office`，即由你本国的国家邮政运营商（或其特快部门，例如英国的 Parcelforce）负责进口清关、派送尝试、重新派送及邮局代保管期限。
- **同时查看 EMS 与本国邮政**：全球 EMS 数据流同步的是标准 EDI 节点，而目的地邮政官网通常提供更详细的本国信息，如关税缴费链接、自提邮局地址、派送时段或重新派送预约。
- **关税与进口增值税**：跨境 EMS 包裹须遵守目的地海关规定，并可能产生进口增值税、邮政清关代理费和关税（包括欧盟对非欧盟进口商品的收费）。如果轨迹停在 `Presented to import customs` 或 `Held at destination import office`，请留意本国邮政发出的正式信函、邮件或门户通知。详见[海关扣留与清关指南](guide:customs)。

## EMS 包裹延误、停滞或遗失怎么办

- **出口与进口之间的静默期**：国际航空邮包在 `Departed from export office` 和 `Arrived at destination import office` 之间常会出现数天无扫描记录，尤其是在旺季或等待海关入库期间。详见[物流轨迹为什么停止更新](guide:tracking-not-updating)。
- **由本国邮政协助，而非万国邮联**：如 [EMS Tracking](https://www.ems.post/en/global-network/tracking) 所述，EMS Unit 和万国邮联（UPU）不提供电话查件服务，也不介入邮政运营商与客户之间的服务纠纷。遇到 EMS 邮件遗失，EMS 的[联系页面](https://www.ems.post/en/about-us/contacts-0)会引导你联系本地 EMS 客服或呼叫中心，由其解答一般咨询、查找运单号并协助寻件。详见[包裹遗失](guide:lost-parcel)、[包裹破损](guide:damaged-parcel)、[显示已签收但未收到](guide:delivered-not-received)和[退回寄件人](guide:returned-to-sender)。

## EMS 客服与官方运营商目录

因为各国 EMS 业务均由当地指定邮政运营，[EMS Contact Us](https://www.ems.post/en/about-us/contacts-0) 发布了按地区（非洲、阿拉伯地区、亚太、加勒比、欧洲、拉丁美洲及北美）筛选的 A–Z 国家 EMS 客服页面和呼叫中心目录：

- **查找本地 EMS 运营商电话与客服**：[ems.post/en/about-us/contacts-0](https://www.ems.post/en/about-us/contacts-0) 与 [ems.post/en/global-network/ems-operators](https://www.ems.post/en/global-network/ems-operators)。
- **全球公共查询门户**：[items.ems.post](https://items.ems.post/)（查询说明见 [ems.post/en/global-network/tracking](https://www.ems.post/en/global-network/tracking)）。
- **万国邮联无集中电话客服**：EMS Unit 与万国邮政联盟均不通过电话处理单个包裹查询。

> 请警惕谎称“EMS 包裹”因未付小额费用而被扣留并附陌生链接的诈骗短信。请务必使用 13 位 EMS 单号直接在本国国家邮政官网核实关税。详见[快递诈骗短信防范指南](guide:delivery-scam-texts)。

## 用 Peek 追踪 EMS 包裹

在 [Peek](/) 输入以 `E` 开头的 13 位 S10 单号（如虚构示例 `EA482917367JP` 或 `EE739184627CN`）时，Peek 通常会优先按末尾两位国家代码交由寄出地邮政运营商查询（例如[日本邮政（Japan Post）](carrier:japan-post)或[中国邮政（China Post）](carrier:china-post)），因为 EMS 本身没有独立的自动识别规则。若想改查全球 **EMS** 合作组织查询页，请在添加时点“更换”或在包裹页面点“更换快递公司”选择 **EMS**（搜索“Express Mail Service”或“EMS Post”也可找到）。粘贴 `items.ems.post/api/publicTracking/track?itemId=` 查询链接时，Peek 会直接识别为 EMS。

在校验该单号确为 `E` 开头且校验位有效的 S10 编码后，Peek 会直连读取 `items.ems.post`，并显示阶段（“已揽收”、“运输中”、“清关中”、“派送中”、“派送未成功”、“需要留意”、“已退回寄件人”、“已签收”）、每条扫描和经办邮局。EMS 提供的扫描时间不带时区：Peek 会按经办邮局所在时区标注时间（如 `TOKYO INTERNATIONAL` 按东京时间，`ROISSY CDG` 按巴黎时间），无地点的扫描则沿用相邻扫描的时区，并全部换算为你设备的本地时间显示。EMS 查询表不提供预计送达日期、重量、签收人姓名或单独的送达时间。

当你打开 Peek 中的包裹页面，或在派送当天开启通知时，Peek 最高每 10 分钟查询一次；在 EMS 显示 `Out for delivery` 当天，自最新扫描地点时间早上 6 点起，只要 EMS 查询页正常响应，Peek 每 2 分钟查询一次。其他时间每小时查询一次。停留在“已生成面单”或“已揽收”满 12 小时，或两天没有任何新动态后，改为每小时查询一次；停留在“已生成面单”满七天后改为每 6 小时查询一次。当 EMS 查询页无响应而 Peek 仅通过第三方物流查询服务追踪时，每小时查询一次，满一天无新扫描后每 3 小时一次，派送当天最高每 15 分钟查询一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当最新扫描已过去四天且包裹仍处于“已生成面单”、“已揽收”或“运输中”时，Peek 会标出最新扫描日期，例如“自10月12日周一起没有物流更新”。离开“已生成面单”阶段后，包裹页面还会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”，并提供指向 EMS 联系目录的“向 EMS 寻求帮助”链接。超过三周没有新扫描时，页面会提示“已超过三周没有新动态。如果还没收到，请联系卖家。”

你可以选择“每次扫描”、“重要环节”或“仅派送当天”的通知预设。Peek 仅监控物流更新，无法代你清关、缴纳进口税费或联系本地邮政运营商。

## EMS 查询常见问题

### 有效的 EMS 运单号长什么样？

EMS 运单号是 13 位万国邮联 S10 编码，以 `E` 开头，后接第二位字母、9 位数字（末位为校验位）和 2 位寄出国家 ISO 代码——例如虚构示例 `EA482917367JP` 或 `EE739184627CN`。

### 在我的国家谁负责派送 EMS 包裹？

EMS 包裹由你所在国家的指定国家邮政运营商（或其特快部门）负责派送，例如美国的 [USPS](carrier:usps)、英国的 [Royal Mail](carrier:royal-mail) / Parcelforce、法国的 [La Poste](carrier:la-poste)、意大利的 [Poste Italiane](carrier:poste-italiane) 或澳大利亚的 [Australia Post](carrier:australia-post)。

### 为什么我的 EMS 包裹在 `Departed from export office` 之后停止更新？

出现 `Departed from export office` 后，包裹正处于国际航空运输途中，或在目的地国家国际邮件互换局排队等候处理。待目的地邮政扫描 `Arrived at destination import office` 后，轨迹便会恢复更新。

### EMS 包裹停滞或遗失该联系谁？

万国邮联（UPU）与 EMS Unit 不提供电话查件，也不介入邮政与客户之间的纠纷。请通过 [ems.post/en/about-us/contacts-0](https://www.ems.post/en/about-us/contacts-0) 查找本地 EMS 客服或呼叫中心协助寻件。

:::sources
- [EMS Cooperative: Official Website](https://www.ems.post/en) – 万国邮联 EMS 合作组织概况与全球邮政网络
- [EMS Cooperative: Tracking Guide](https://www.ems.post/en/global-network/tracking) – 13 位 S10 邮件格式、UPU/EMS Unit 不介入声明及无电话查询政策
- [EMS Cooperative: Global Operator Contacts](https://www.ems.post/en/about-us/contacts-0) – 按地区分类的 A–Z 国家 EMS 客服目录（Peek 链接的帮助网址）
- [EMS Cooperative: Operators A–Z](https://www.ems.post/en/global-network/ems-operators) – 指定国家邮政运营商网络
- [EMS Public Tracking Portal](https://items.ems.post/) – 全球 EMS 公共查询入口
- [Universal Parcel Scraper: ems](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ems) – S10 `E` 前缀校验位验证、`items.ems.post` 链接规则、18 种 EMS 合作组织状态映射及按经办邮局时区标注扫描时间
:::
