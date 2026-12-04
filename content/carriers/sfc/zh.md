---
title: SFC Service（三态速递）单号查询：SFC单号、状态与联系
description: 查询三态速递（SFC Service）中国发往全球的跨境包裹：SFC单号格式识别、英文物流节点含义、尾程快递衔接、清关提示及深圳客服联系方式。
slug: sfc-santai-sudi-wuliu-chaxun
published: 2026-11-28
updated: 2026-11-29
---

把以 `SFC` 开头的运单号粘贴到上方查询框，即可跟踪 **SFC Service（三态速递 / SendFromChina）** 跨境包裹。三态速递由深圳三态现代物流有限公司（三态股份，创业板代码 `301558`）自 2007 年起运营，拥有 100 多条自建渠道与 30 多个国家专线，可将中国发出的电商、众筹及代发包裹送达全球 220 多个国家和地区。你可以在 [sendfromchina.com/track](https://www.sendfromchina.com/track)（支持一次查询最多 100 个单号）或 [sfcservice.com](https://www.sfcservice.com/) 查件，也可以交给 Peek 跟踪国内出口段，并在记录给出 Peek 能识别的合作承运商与单号时衔接海外尾程快递。

## 三态速递（SFC Service）单号格式：单号长什么样

三态速递常见两类以 `SFC` 开头的运单号，部分渠道也会使用合作方纯数字单号。以下示例均为虚构：

| 单号（虚构） | 格式说明 |
| --- | --- |
| `SFC4AA4829173605142` | `SFC` 加 1 位数字、2 位字母和 13–14 位数字（共 19–20 位）：SFC 标准运单格式，Peek 会直接识别为 SFC Service。 |
| `SFCEU4829173605YQ` | `SFC` 加 2 位字母、10 位数字和 `YQ`（共 17 位）：三态跨境 / 速卖通常见格式，Peek 会直接识别为 SFC Service。 |
| `SFC4AA4829173605` | `SFC4AA` 后仅 10 位数字：长度不足，请核对发货邮件中是否漏掉数字。 |
| 10–30 位纯数字单号 | 部分合作渠道的纯数字单号；如果订单明确写明由三态速递发出，可在 Peek 中手动选择 SFC Service。 |

粘贴单号时，空格、连字符和字母大小写都不影响识别。

**在哪里找单号。** 卖家或平台（如速卖通、Shopify、亚马逊、eBay、沃尔玛、SHEIN、Allegro 或众筹项目方）向三态速递提交发货信息后会把 `SFC` 单号发到你的订单页或发货邮件。如果暂时找不到单号，请参阅 [如何找到你的快递单号](guide:find-tracking-number) 和 [快递单号格式指南](guide:tracking-number-formats)。

## SFC Service 英文物流状态是什么意思

SFC Service 的查询接口返回英文节点，覆盖深圳入仓、中国出口清关、国际空运、目的国进口清关与当地派送。Peek 按原文解析并归纳到对应阶段：

| SFC Service 显示原文 | 对你的实际含义 | Peek 显示阶段 |
| --- | --- | --- |
| `Shipment information sent to SFC` | 电子订单信息已传给三态速递，仓库尚未扫描实物包裹。 | “已生成面单” |
| `SFC driver pick-up` / `Arrived at SFC warehouse` | 三态司机已揽收，或包裹已抵达三态中国操作仓。 | “已揽收” |
| `Departured from SFC warehouse` | 已离开三态仓库发往出口口岸（原文拼作 `Departured`）。 | “运输中” |
| `Last mile courier=>[courier]. Tracking No.: [number]` | 已分配目的国尾程承运商与尾程单号；当 Peek 能识别该承运商且单号与订单记录一致时，会自动跟进末端行程。 | “运输中” |
| `Shipment started the customs clearance process at origin` | 正在中国起运口岸办理出口清关，并非目的国海关扣留。 | “运输中” |
| `In transit to the international airport to abroad` / `Cargo have been handed over to line-haul` / `Arrive at international airport` / `Flight departure from international airport to abroad` | 正在发往国际机场、交付干线并搭乘国际航班离境。 | “运输中” |
| `Arrived at Destination Airport` / `Collected from airport terminal` | 航班已抵达目的国机场并完成提货。 | “运输中” |
| `Start import customs clearance` | 已进入目的国进口海关查验或清关流程。 | “清关中” |
| `Released by customs` | 目的国海关已放行，准备转入当地派送。 | “运输中” |
| `Shipment ready for onward transportation to local delivery hub` / `Shipment handed over to local ground transport for delivery hub transfer` / `Transfered to local courier` | 准备或已经转交目的国干线或本地快递（原文拼作 `Transfered`）。 | “运输中” |
| `Local courier warehouse, received and ready for processing` / `Arrived at RDC centre` / `In transit` / `Processing at facility` | 已到达当地快递仓库或分拨中心处理转运。 | “运输中” |
| `Item out for delivery` | 当地快递员正在派送，预计今天送达。 | “派送中” |
| `Delivered` | 当地快递已完成签收投递。 | “已签收” |

如果 SFC 汇总状态标为 `Pick Up`（代码 5）、`Returned`（代码 4）或 `Delivered`（代码 3），Peek 会对应归入“待取件”“已退回寄件人”或“已签收”。轨迹中偶尔附带的航班预计起降行（`Estimated Time of International Flight Departure`、`Estimated Time of International Flight Arrival`）并非真实扫描，Peek 会自动过滤；`Delivery notice` 通知行只展示在记录中，不会单独改变当前阶段。

**时间标准。** 每条记录采用扫描地的本地墙钟时间——出境前为中国时间，抵达海外后为当地操作节点时间。

## 服务网络、尾程转交与清关说明

根据三态速递 [中文主页及关于我们](https://www.sfcservice.com/) 与 [英文站](https://www.sendfromchina.com/) 公布的信息：

- **仓储与航线规模：** 自 2007 年起运营，仓库总面积 **71,649.88 ㎡**，日处理能力超 **50 万件**，注册会员超 **10 万**，拥有 **100+** 自建物流渠道及覆盖北美、拉美、欧洲、亚洲、澳新、中东与南非 **30+** 国家的专线，通达全球 **220+** 国家和地区。
- **合作平台与业务：** 为亚马逊、Shopify、沃尔玛、速卖通、eBay、Allegro、Kaufland.de 等平台认可或推荐承运商，并设有 SHEIN、Fnac、Cdiscount、Mercado Libre 等平台专区，同时提供国内仓储（英文站标明 30 天免仓租）、一件代发、桌游及众筹履约以及 [DHL Express](carrier:dhl-express)、[UPS](carrier:ups) 商业快递渠道。
- **尾程衔接：** 包裹出境清关后由目的国当地邮政或快递完成末端投递。当 SFC 返回 `Last mile courier=>[courier]. Tracking No.: [number]` 且其中承运商和单号与订单记录一致、可被 Peek 识别时，Peek 会同步追踪末端行程。
- **海关与税费：** 税费是否已预缴取决于卖家所选渠道及目的国规定。清关查验与税费规则见 [包裹海关扣留与清关指南](guide:customs) 与 [中国直邮包裹跟踪指南](guide:tracking-from-china)。

## 三态速递包裹停滞、查不到或异常怎么办

- **停在 `Shipment information sent to SFC`：** 仅有电子预报，包裹尚未到达三态深圳仓；若数日仍无 `Arrived at SFC warehouse`，请联系卖家核实发货进度。
- **航班离境或清关后多日无更新：** 国际空运合单、目的国清关及移交尾程网点期间出现数天静默很常见。参见 [物流为什么停止更新](guide:tracking-not-updating)。
- **显示 `Delivered` 却未收到，或破损、退件：** 先核对尾程快递详情、邻居或自提点；网购及众筹订单的查件、理赔或补发需联系卖家或发起方处理。参见 [显示已签收但未收到](guide:delivered-not-received)、[包裹破损怎么办](guide:damaged-parcel)、[包裹丢失怎么办](guide:lost-parcel) 和 [包裹退回寄件人](guide:returned-to-sender)。

## 三态速递（SFC Service）客服电话与联系方式

截至 2026 年 11 月 28 日查阅，三态速递 [中文首页](https://www.sfcservice.com/) 与 [英文联系页面](https://www.sendfromchina.com/contact-us) 列出：

- **客服电话（深圳）：** `0755-2639 3003` 转分机 `2`（海外拨打 `+86 (755) 2639-3003`，英文页另列分机 `810` / `802`）。
- **联系邮箱：** `sales.sfc@sfcservice.com`（销售部）、`market@sfcservice.com`（市场部）。
- **在线咨询表单：** [sendfromchina.com/contact-us](https://www.sendfromchina.com/contact-us)。
- **微信公众号：** `三态速递`。
- **查询入口：** [sendfromchina.com/track](https://www.sendfromchina.com/track)（支持批量查 100 单）与 [sfcservice.com](https://www.sfcservice.com/)。
- **总部地址：** 深圳市南山区粤海街道滨海社区海天二路 25 号深圳湾创业投资大厦 38–39 楼。

若你是网购收件人，建议先联系卖家核实订单，因为三态速递的寄件账户归属卖家。

## 用 Peek 跟踪三态速递（SFC Service）包裹

- **`SFC` 开头单号：** 把单号（如虚构单号 `SFC4AA4829173605142` 或 `SFCEU4829173605YQ`）粘贴到 [Peek](/)，Peek 会立即显示“识别出的快递公司”为 SFC Service 并直接查询。
- **纯数字合作单号：** 直接粘贴即可，Peek 会显示“正在查询物流服务…”并排查常见承运商；也可点击“更换”（或详情页“更换快递公司”）手动选择 SFC Service。

Peek 直接查询 SFC Service 接口，将扫描整理为标准阶段（“已生成面单”“已揽收”“运输中”“清关中”“派送中”“待取件”“已签收”“已退回寄件人”），展示最多 100 条英文扫描记录与目的国，并在出现 `Last mile courier=>…` 且承运商与单号与订单记录一致、可被 Peek 识别时衔接海外尾程（显示“由 …… 派送”或“…… 已收到预报，尚未收到包裹”）。Peek 会自动过滤航班预计时间占位行、剔除转发记录括号中的电话号码和派送员/收件人联系信息，并合并重复的 `Delivery notice`；由于 SFC 接口不返回预计送达日期，Peek 不显示预计送达时间。点击“向 SFC Service 寻求帮助”可打开 SFC 联系页面，或直接前往 [sendfromchina.com/track](https://www.sendfromchina.com/track) 查看。

当三态速递尚未录入扫描记录时，Peek 显示“等待 SFC Service 更新”并持续查询；两天后仍查不到则提示“请检查运单号”。你在查看包裹或派送当天开启通知时，Peek 最快每 10 分钟查询一次（当天进入派送中且在承运商时钟 06:00 之后最快每 2 分钟一次，前提是三态速递自己的追踪系统正常响应），其余时间每小时一次。连续两天无新动态后（包裹仍显示“已生成面单”或“已揽收”时为 12 小时），Peek 改为每小时检查一次；停在“已生成面单”七天无新动态后每 6 小时一次。仅通过物流查询服务时，每小时检查一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。若处于“已生成面单”“已揽收”或“运输中”的包裹连续四天没有新扫描，Peek 会提示“自10月12日周一起没有物流更新”及“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”；超过三周无新动态时则提示“已超过三周没有新动态。如果还没收到，请联系卖家。”仍停在“已生成面单”的包裹不显示这两条提示，而是显示“寄件人还没有把包裹交给 SFC Service。”

通知选项支持“每次扫描”“重要环节”或“仅派送当天”。Peek 仅监测物流状态，无法替你改派地址或向三态速递发起理赔。

## 关于三态速递（SFC Service）查询的常见问题

### SFC Service（三态速递）是什么快递？

三态速递（SFC Service / SendFromChina）是深圳三态现代物流有限公司（三态股份 `301558`）自 2007 年运营的跨境电商物流与仓储履约服务商，服务覆盖全球 220 多个国家和地区。

### 三态速递包裹到了目的国由谁派送？

三态速递负责国内仓储、出口清关与国际干线，抵达目的国后交由当地邮政或合作快递完成尾程派送。当轨迹出现 `Last mile courier=>[courier]. Tracking No.: [number]` 且其中承运商与单号与订单记录一致、可被 Peek 识别时，Peek 会同步跟进该尾程快递。

### `Shipment started the customs clearance process at origin` 是目的国海关扣件吗？

不是。这句话指的是中国起运口的出口清关流程，属于正常离境步骤；抵达目的国后的进口清关会显示 `Start import customs clearance` 和 `Released by customs`。

### 为什么 Peek 时间线里没有航班预计起降时间？

三态页面有时会在记录中穿插 `Estimated Time of International Flight Departure` 等航班预估行。Peek 会过滤这些非真实扫描条目，只保留实际物流扫描记录。

### 怎么联系三态速递客服？

可拨打 `0755-2639 3003` 转分机 `2`（海外 `+86 (755) 2639-3003`），发送邮件至 `sales.sfc@sfcservice.com`，或在 [sendfromchina.com/contact-us](https://www.sendfromchina.com/contact-us) 提交表单。网购或众筹收件人请优先联系卖家。

:::sources
- [三态速递：中文首页](https://www.sfcservice.com/) – 深圳三态现代物流有限公司（三态股份 `301558`）、71,649.88 ㎡ 仓储、日处理超 50 万件、10 万+ 会员、100+ 自建渠道、30+ 国家专线、220+ 国家和地区、主流平台合作、DHL/UPS 国际快递、`0755-2639 3003 转分机2`、`sales.sfc@sfcservice.com`、`market@sfcservice.com`、微信公众号 `三态速递`
- [SFC Service: About (EN)](https://www.sendfromchina.com/about) – 自 2007 年运营、SFC Holdings Co., Ltd.（`301558`）、深圳总部地址
- [SFC Service: Track (EN)](https://www.sendfromchina.com/track) – 批量查询最多 100 单
- [SFC Service: Contact Us (EN)](https://www.sendfromchina.com/contact-us) – 30 天免仓租、`+86 (755) 2639-3003`（分机 810/802）、深圳南山总部地址及在线咨询表
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^SFC\d[A-Z]{2}\d{13,14}$` 与 `^SFC[A-Z]{2}\d{10}YQ$` 识别规则、10–30 位纯数字手动查询、英文节点及汇总码映射、`Last mile courier=>` 尾程提取、预计航班过滤、联系方式剔除与本地时钟
:::
