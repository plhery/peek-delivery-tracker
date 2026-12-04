---
title: Purolator 快递查询：PIN 单号、状态与未签收处理
description: 使用 PIN 单号查询加拿大 Purolator 包裹：解析派送状态含义、5 个工作日自提期限、美加跨境清关规则及官方客服电话。
slug: purolator-kuaidi-chaxun
published: 2026-11-29
updated: 2026-11-29
---

Purolator 是加拿大邮政（Canada Post）控股的加拿大包裹与货运快递公司。你可以在 [purolator.com](https://www.purolator.com/en/shipping/tracker) 输入你的 Purolator PIN（包裹识别号，通常为 12 位数字或 3 位字母加 9 位数字）或寄件人设置的最多 15 位参考号进行查询，也可以直接将 PIN 粘贴到上方输入框中。PIN 来自寄件人的发货确认通知，可从 `Shipper created a label`、经由 `On vehicle for delivery` 全程追踪到自提或签收。

## Purolator 运单号：什么是 PIN 以及长什么样

Purolator 将自己的运单号称为 PIN，即 Package Identification Number（包裹识别号）的缩写。每件货件都会分配一个 PIN，Purolator 也明确说明它是你每次联系 Purolator 咨询该货件时使用的参考编号。因此，PIN 和运单号指的是同一个号码。

| 示例（虚构） | 说明 |
| --- | --- |
| `482917364051` | 12 位数字。Peek 会将最后一位作为校验位读取。 |
| `BKM482917364` | 3 位字母加 9 位数字。Purolator 的查询页面同样将其标为 PIN。 |

如果寄件人设置了最多 15 个字符的追踪参考号（例如订单号、代码甚至一句话），Purolator 官网查询页也支持用它查询，作用与 PIN 相同。

12 位数字是非常常见的单号长度。DPD France、Mondial Relay、Colis Privé、BRT、FedEx 以及多家中国物流商也会使用 12 位数字，因此请核对商家发货邮件中写明的快递公司。16 位数字绝不是 Purolator（通常是 [Canada Post](carrier:canada-post)），而以 `CA` 结尾的 13 位单号属于 Canada Post。更多说明请见[运单号格式指南](guide:tracking-number-formats)。

包裹在途中也有可能换发新的 PIN：届时轨迹中会出现一条带有新单号的扫描记录。

## Purolator 物流状态含义说明

Purolator 官网查询页会在扫描列表上方显示一条主状态标题（如 `Shipment Created`，之后是 `Delivered`）。以下为英文版网站的扫描文案；Purolator 法文网站会显示对应的法文文案。

| Purolator 状态 | 对你的含义 |
| --- | --- |
| `Shipper created a label` | 寄件人已创建面单。Purolator 尚未拿到包裹。 |
| `Label information electronically submitted` | 含义相同：面单信息已传给 Purolator，但包裹还未交寄。 |
| `Picked up by Purolator` | Purolator 已揽收包裹。 |
| `Arrived at sort facility` | 到达 Purolator 分拣中心；地点显示该分拣中心所在的城镇和省份。 |
| `Departed sort facility` | 已离开该分拣中心，前往下一站或本地网点。 |
| `Delayed in transit due to missed connection` | Purolator 内部转运衔接延误，包裹仍在继续运输。 |
| `Cleared customs` | 境外寄来包裹已通过海关放行，恢复派送行程。 |
| `On vehicle for delivery` | 今天已装车派送。 |
| `Attempted delivery - receiver unavailable` | 派送员上门但无人签收。 |
| `Address correction required - missing entry code` | 派送员无法进入你的大楼（缺少门禁密码）。 |
| `Available for pickup for 5 business days from arrival date at the counter` | 包裹已在柜台等待你前往自提。 |
| `Shipment delivered` | 已送达给你，或你已在柜台取走。 |

`Delayed in transit due to rail delay` 与错过转运衔接类似：属于 Purolator 自身网络延误，并非你的包裹出了问题。`Address correction required - resolution in progress` 表示 Purolator 正在核实修正地址；随后往往会出现 `Shipment scheduled for delivery next business day`，说明包裹已恢复正常安排。

`Shipment unavailable - En route to Purolator pickup location` 表示包裹正运往代保管的柜台。需等到出现 `Available for pickup…` 扫描记录后才能去取件。

## Purolator 派送尝试、柜台自提与签收要求

家中无人时，轨迹通常会依次显示 `Attempted delivery - receiver unavailable`、同一城镇的 `Available for pickup for 5 business days from arrival date at the counter`，待你取走后变为 `Shipment delivered`。这 5 个工作日的保管期限直接写在 Purolator 的状态文案里，请勿拖太久。

Purolator 用于暂存包裹的柜台包括 Purolator Shipping Centres、授权寄递代理点（authorized shipping agents）和 PostNet 门店。Purolator《服务指南》列明全加拿大拥有超过 130 家 Shipping Centres 和超过 550 家授权代理点，可通过其[网点查询页面](https://www.purolator.com/fr/expedition/trouver-un-centre-dexpedition)查找。

是否需要签收取决于寄件人的选择：

- **无需签收（No signature）** 是住宅派送的默认方式。“Signature required”（需要签收）由寄件人主动勾选。
- **需成人签收（Adult signature required）**：收件人须在门口出示带照片和年龄证明的政府证件。无法出示时包裹不会交付，而是转存至 Shipping Centre 或代理点，领取时须出示带照片且载有有效地址的政府证件。此类包裹绝不会放在门口。

寄件人也可以选择“Hold for pickup”（网点自提），让包裹直接送到 Purolator 网点而不派送至你的地址。

## Purolator 轨迹不更新、延误或遗失怎么办

完全查不到结果通常意味着 Purolator 尚未扫描包裹。Purolator 帮助文档指出，只有当 Purolator 实际收到并扫描包裹后，查询页才会显示详情。另外请核对数字：哪怕输错一位，也会显示查无结果。

延误会在轨迹中以独立扫描记录显示（如错过转运衔接、铁路延误）；Purolator 较早期的帮助文档还提到天气和机械故障延误。延误之后包裹会继续运输。更多见[物流轨迹不更新怎么办](guide:tracking-not-updating)。

如果包裹遗失、破损，或显示已签收却未收到，请先联系商家：与 Purolator 签订运输合同的是寄件人，商家会告知理赔流程。

根据加拿大边境服务局（CBSA）规定，通过快递从美国或墨西哥寄往加拿大的商品，货值在 150 加元及以下时可能免征关税，40 加元及以下时可能免征销售税和消费税。不得将一笔订单拆分为多个包裹以规避限额。关税与税费由进口人承担，且 CBSA 不监管清关代理费，该费用由快递公司自行定价。更多见[海关扣留与清关指南](guide:customs)。

## Purolator 客服电话

根据自 2026 年 6 月 30 日起生效的《服务指南》，Purolator 在加拿大的客服电话为 **1 888 SHIP-123（1 888 744-7123）**。拨打前请准备好你的 PIN：Purolator 在每次咨询货件时都会要求提供该号码。

收到附带链接的派送失败短信？请勿点击链接，而是自己前往 Purolator 官网查询页手动输入 PIN。加拿大政府建议将垃圾短信转发至 7726（SPAM）。

## 用 Peek 追踪 Purolator 包裹

对于 3 位字母加 9 位数字的单号（少数属于其他快递公司的字母前缀除外），[Peek](/) 会向 Purolator 查询，但不会仅凭格式就判定归属：TNT Australia 的国内托运单号以及部分 Colis Privé 单号外观相同，因此 Peek 也会同时询问 TNT Australia 和 Colis Privé，并以查到记录的那一家为准。当 Purolator 查到该单号时，Peek 会显示“Purolator 有这个包裹的记录。”12 位数字同样被多家共用：如果首位为 0 至 6 且校验位通过，Peek 会询问 Purolator、BRT、Colis Privé、Sending、Paquetexpress 和 Metropolitan Warehouse（先同时问 5 家，若均无记录再问第 6 家；位于加拿大的读者会优先询问 Purolator），并指明查到记录的快递公司。如果不同品牌的快递公司都查到记录，或者都没有查到，请在添加时点“更换”选择 Purolator，或在已添加的包裹上点“更换快递公司”。purolator.com 上带 `pin=`、`pins=` 或 `searchValue=` 参数的查询链接也可直接粘贴。

Peek 会显示包裹状态、每条扫描的城镇、省份和国家并在地图上标出，同时显示预计送达日期、目的地国家，以及单件货件的重量。轨迹文案保持 Purolator 原文英文。Peek 会隐藏收件人姓名，不会显示暂存柜台的具体名称（仅保留 `Available for pickup…` 原文），也无法代为修改派送安排。

扫描时间会按你设备的时区显示。在跨境货件上，Purolator 返回的时间不带时区：此时 Peek 会按扫描所在城镇的当地时间解读，并继续展示 Purolator 自身的轨迹。Purolator 官网有时会向 Peek 返回验证页面而非数据；遇到这种情况时，会由第三方物流查询服务补全轨迹。

当你打开包裹页面查看，或在派送当天开启了通知时，Peek 最高每 10 分钟查询一次；在 Purolator 扫描包裹装车派送的当天，自最新扫描地点当地时间早上 6 点起，只要 Purolator 官方查询页正常响应，Peek 会每 2 分钟查询一次。其他时间则每小时查询一次。若停留在“已生成面单”或“已揽收”满 12 小时，或两天没有任何新动态，改为每小时查询一次；停留在“已生成面单”满七天后改为每 6 小时查询一次。当 Purolator 官网返回验证页而仅由物流查询服务响应时，Peek 会每小时查询一次，满一天无新扫描后改为每 3 小时一次，派送当天在打开页面或开启通知时最高每 15 分钟查询一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当最新扫描已过去四天且包裹仍处于“已生成面单”、“已揽收”或“运输中”时，Peek 会标注最后更新日期，例如“自10月12日周一起没有物流更新”。包裹页面会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”，并提供指向 Purolator 联系页面的“向 Purolator 寻求帮助”链接。超过三周没有新扫描时，页面会提示“已超过三周没有新动态。如果还没收到，请联系卖家。”

Peek 支持按“每次扫描”、“重要环节”或“仅派送当天”发送通知。

## Purolator 查询常见问题

### Purolator 的“On vehicle for delivery”是什么意思？

意思是你的包裹今天已经装上 Purolator 派送车准备送达。如果无人签收，轨迹通常会显示 `Attempted delivery - receiver unavailable`，接着变为 `Available for pickup for 5 business days from arrival date at the counter`；若司机进不了楼门，则会显示 `Address correction required - missing entry code`。

### Purolator PIN 和运单号是同一个东西吗？

是的。PIN 是 Purolator 对运单号的叫法，通常为 12 位数字或 3 位字母加 9 位数字。

### 为什么我的 Purolator 运单号查不到信息？

最常见的原因是 Purolator 尚未扫描包裹：只有在 Purolator 实际收到包裹后才会开始显示轨迹。此外请检查是否输错字符、向商家确认是否确实由 Purolator 承运，或留意历史轨迹中是否换发了新的 PIN。

### Purolator 会为自提包裹保留多久？

自包裹到达柜台之日起保留 5 个工作日，正如 Purolator 状态 `Available for pickup for 5 business days from arrival date at the counter` 所写。如果包裹需要成人签收，取件时请携带带照片的政府身份证件。

### 没有运单号可以查询 Purolator 包裹吗？

只有寄件人设置了追踪参考号时才可以：Purolator 官网查询页支持像输入 PIN 一样使用该参考号。否则请向商家索取 PIN。

:::sources
- [Purolator: Tracker](https://www.purolator.com/en/shipping/tracker) – PIN 格式、状态文案、主状态标题、5 个工作日保管期限（经由其查询服务读取）
- [Purolator: Guide des services de Purolator](https://web.purolator.com/app/guides/pdf/fr/Purolator_Service_Guide_French.pdf) – 客服电话、Shipping Centres 与代理点、网点自提、签收与成人签收规则
- [Purolator: Tracking Details](https://eshiponline.purolator.com/ShipOnline/Help/Default/trackingdetails_E.htm) – 揽收前无扫描记录、新 PIN、天气与机械延误
- [Purolator: Tracking - By PIN / By Reference](https://eshiponline.purolator.com/ShipOnline/Help/Default/trackingRef_E.htm) – 按 PIN 查询、15 位参考号
- [Purolator: Preparing a Shipment - Shipment Confirmation](https://eshiponline.purolator.com/ShipOnline/Help/Default/shipstep3_E.htm) – PIN 定义
- [CBSA: Memorandum D8-2-16](https://www.cbsa-asfc.gc.ca/publications/dm-md/d8/d8-2-16-eng.html) – 快递 150 加元和 40 加元免税门槛、禁止拆单
- [CBSA: Step 4, import guide](https://www.cbsa-asfc.gc.ca/import/guide-4-eng.html) – 进口人缴税、清关代理费不受监管
- [Government of Canada: Mobile spam](https://ised-isde.canada.ca/site/canada-anti-spam-legislation/en/hung-mobile-spam) – 垃圾短信转发至 7726
- [Wikipedia: Purolator Inc.](https://en.wikipedia.org/wiki/Purolator_Inc.) – Canada Post 控股关系
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Peek 读取的内容
:::
