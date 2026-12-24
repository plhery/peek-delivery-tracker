---
title: GOFO Canada 加拿大快递查询：GFCA 单号、状态与延误
description: 查询加拿大 GOFO Canada 包裹：GFCA 单号格式、物流扫描状态说明、包裹延误、派送未成功或丢失时该怎么办，以及如何联系 GOFO。
slug: gofo-ca-tracking
published: 2026-11-24
updated: 2026-12-24
---

GOFO Canada 是多国快递网络 GOFO 在加拿大运营的分支，并与美国 GOFO 使用同一套物流跟踪系统。GOFO 表示其加拿大网络已在多伦多和温哥华上线，覆盖范围正在继续扩大。它的单号以 `GFCA` 开头：可在 gofo.com 的 GOFO 加拿大查询页查询，或直接把单号粘贴到上方查询框。还没有单号？请看[如何查找运单号](guide:find-tracking-number)（英文）。

## GOFO Canada 运单号格式

当单号符合以下格式（不区分大小写，带或不带空格）时，Peek 会归入 GOFO Canada：

| 格式（虚构） | 说明 |
| --- | --- |
| `GFCA48291736405829` | `GFCA` 加 14 位数字，即 GOFO Canada 运单号。若在 `GFCA` 后紧接着输入了字母 O，Peek 会当作数字 0 处理。 |

GOFO 还会为每个包裹提供一个跟踪编号，它要么重复 `GFCA` 运单号，要么是商家自己的参考号。Peek 仅跟踪 `GFCA` 运单号，因此请粘贴 `GFCA` 开头的号码。

**容易混淆的单号。** GOFO 的其他国家网络各有专属格式：`GFUS` 加 14 位数字、`GF` 加 13 位、`CR` 加 12 位或 `MGP` 加 13 位属于美国的 [GOFO Express](carrier:gofo)；`GFFR` 和 `CIFR` 单号属于 [GOFO France](carrier:gofo-fr)；`GFIT` 和 `CIIT` 单号属于 [GOFO Italy](carrier:gofo-it)；`GFNL` 和 `GFES` 单号分别属于 GOFO 荷兰和西班牙网络。它们都不是 GOFO Canada 单号。更多区分方法见[运单号格式指南](guide:tracking-number-formats)（英文）。

## GOFO Canada 物流状态说明

GOFO Canada 与美国 GOFO 共用同一套扫描代码，Peek 也用同一张映射表来解读。加拿大包裹通常会依次出现以下扫描：

| GOFO 扫描状态 | Peek 显示阶段 | 中文含义 |
| --- | --- | --- |
| `Shipping Label Created` | 已生成面单 | 商家已创建面单，GOFO 尚未拿到包裹。 |
| `Arrived at GOFO Regional Hub` | 运输中 | 已抵达 GOFO 区域分拨中心。 |
| `Loaded on Vehicle` | 运输中 | 已装车在 GOFO 站点间转运，正前往派送站。 |
| `Arrived at GOFO Delivery Station` | 运输中 | 已到达负责派送的 GOFO 站点。GOFO 表示通常会在 1–2 个自然日内派送。 |
| `Out for Delivery` | 派送中 | 快递员正在派送。 |
| `Delivered` | 已签收 | 已送达。 |

由于代码共用，美国 GOFO 包裹上出现过的扫描若出现在加拿大包裹上也会按同样方式显示。`Delivery Exception, Business Closed` 属于派送失败，显示为“派送未成功”，逗号后的具体原因会随情况变化。`Label Cancelled` 表示面单创建后已被作废，该单号下不会有包裹寄出，Peek 显示为“需要留意”。

GOFO 会在部分扫描文本里附上客服电话和邮箱，Peek 会像 GOFO 网站查询页一样去掉这行内容。签收扫描按 GOFO 的原文显示：`Delivered` 以及 GOFO 在逗号后附加的说明。

## GOFO Canada 包裹延误、派送未成功或丢失

**物流停滞。** 如果只显示 `Shipping Label Created`，说明 GOFO 还没有收到实物包裹，商家仍需交寄；从第二天起，Peek 会提示“寄件人还没有把包裹交给 GOFO Canada。”Peek 会持续向 GOFO 查询；如果包裹已在 GOFO 手中，并在进入派送前连续四天没有新扫描，Peek 包裹页面会作出提示。更多见[物流停止更新怎么办](guide:tracking-not-updating)（英文）。

**派送未成功。** 派送失败会显示“派送未成功”，并在扫描行中展示 GOFO 给出的原因。GOFO 表示已经派送过的包裹通常会在 24 小时内再次尝试派送；若存在地址问题（例如缺少公寓门牌号），包裹可能会先退回本地仓库核对地址。后续安排取决于 GOFO 和商家，排查步骤见[错过派送怎么办](guide:missed-delivery)（英文）。如果收到要求付费才能重新派送 GOFO 包裹的短信，在点击任何链接前请先看[快递诈骗短信指南](guide:delivery-scam-texts)（英文）。

**显示已签收但未收到。** Peek 会显示 GOFO 记录的签收时间及签收行逗号后的补充信息，但不展示 GOFO 的签收照片。你可以前往 GOFO 网站查询页 gofo.com/ca/track 查看签收证明（多数情况会附带包裹放置位置照片），查看时需输入下单使用的收件人姓名。先在住所周围检查一遍：信箱附近或公共收件区，并询问邻居、同住人或大楼前台/安保人员。如果依然找不到，请向 GOFO 报备（联系方式见下文），尽量附上房屋或大楼外观照片，同时带着订单号和 `GFCA` 单号联系商家。详见[显示已签收但未收到](guide:delivered-not-received)（英文）。

**延误或丢失。** 请联系发货商家：商家掌握订单和物流资料，GOFO 也表示可由寄件人代为向 GOFO 提交查件申请。沟通要点见[包裹丢失处理](guide:lost-parcel)（英文）。若包裹正在退回商家，请看[包裹退回寄件人](guide:returned-to-sender)（英文）：GOFO 表示退件无法中途拦截，请直接请商家补发或重新发货。

如果是 Temu 或 Shein 订单，可参考 [Temu 订单跟踪](guide:temu-orders)（英文）和 [Shein 订单跟踪](guide:shein-orders)（英文）。进口关税相关内容见[海关清关指南](guide:customs)（英文）。

## GOFO Canada 客服联系方式

订单延误、丢失或破损时，请先联系发货商家，并准备好 `GFCA` 单号和订单号。GOFO 加拿大网站页面位于 gofo.com。

针对派送问题或物流查询，GOFO 在其[加拿大客户服务页面](https://www.gofo.com/ca/customer-service)列出了以下渠道：

- **电子邮箱：** tracking@mail.gofo.com（包裹查询）、complaints@mail.gofo.com（投诉与反馈）；GOFO 常见问题中还列有 cs@mail.gofo.com
- **电话（收件人热线）：** +1 (949) 688-6032，周一至周五 9:00 至 21:00，周六、周日 11:00 至 19:00（GOFO 未注明时区）。
- **WhatsApp：** +1 (787) 469-5811，东部时间周一至周五 9:00 至 21:00，周六、周日 11:00 至 20:00。
- **在线渠道：** 同一页面提供需填写运单号的在线咨询表单以及在线聊天。

## 使用 Peek 跟踪 GOFO Canada 包裹

[Peek](/) 会按格式识别 GOFO Canada 单号：`GFCA` 加 14 位数字，不区分大小写，带或不带空格均可。也支持粘贴 gofo.com 上带 `searchID=` 和单号的 GOFO Canada 查询链接。Peek 仅跟踪 `GFCA` 运单号，不跟踪商家参考号。

Peek 直接读取 GOFO Canada 网站数据，展示包裹状态、每条扫描的时间及 GOFO 给出的城镇和省份、地图标记、签收时间以及目的地国家。扫描文本保留 GOFO 原文（去掉客服电话行）。在包裹进入派送、签收、退回或待自提前，Peek 会显示 GOFO 的预计送达日，但会省略签收照片、经纬度坐标和重量。

在你打开 Peek 页面时，或在派送当天开启提醒时，Peek 最高每 30 分钟检查一次，派送中亦同（仅通过物流查询服务时，每小时一次，静默一天后每 3 小时一次，直到进入派送）。其余时候每小时检查一次。查询失败后间隔 1 小时重试，手动刷新同样需要等待该间隔。若停留在“已生成面单”或“已揽收”超过 12 小时，或连续两天无新动态，改为每小时检查一次；若在“已生成面单”停留满七天，则改为每 6 小时检查一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当包裹仍停留在“已生成面单”、“已揽收”或“运输中”且最新一条扫描已过去四天时，Peek 会标出最后扫描日期（例如“自10月12日周一起没有物流更新”）。包裹页随后会提示：“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”并附上指向 GOFO 加拿大客服页的“向 GOFO Canada 寻求帮助”链接。如果超过三周仍无新扫描，页面会显示：“已超过三周没有新动态。如果还没收到，请联系卖家。”只显示 `Shipping Label Created` 的包裹不会收到这两条提示，而是显示“寄件人还没有把包裹交给 GOFO Canada。”

Peek 支持开启“每次扫描”、“重要环节”或“仅派送当天”通知，但无法代你预约重派或联系 GOFO 与商家。

## GOFO Canada 快递查询常见问题

### GOFO Canada 是正规公司吗？

加拿大联邦企业注册局（Corporations Canada）将 GOFO EXPRESS CANADA INC. 列为存续的联邦注册公司，编号 1807362-7，注册地址位于安大略省密西沙加（Mississauga）。该公司于 2026 年 7 月由安大略省转入《加拿大商业公司法》管辖。GOFO 在美国、法国、意大利、荷兰和西班牙也运营各自独立的网络，Peek 会分别跟踪。

### “Loaded on Vehicle” 是什么意思？

说明 GOFO 已将包裹装车，准备在两处 GOFO 站点之间转运，尚未抵达负责你片区的派送站。下一条扫描通常是 `Arrived at GOFO Delivery Station`，之后才是 `Out for Delivery`。

### 为什么我的 GOFO 单号查不到？

请先核对单号格式：GOFO Canada 单号必须是 `GFCA` 加 14 位数字。以 `GFUS`、`GFFR` 或 `GFIT` 开头的单号分别属于 GOFO 美国、法国或意大利网络，Peek 会按各自名称单独跟踪。如果 `GFCA` 单号依然查无记录，请对照商家发货邮件核对后再联系商家。

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – 存续联邦注册公司 1807362-7，2026 年 7 月 8 日自安大略省转入 CBCA，注册办公地位于密西沙加
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – 邮箱、收件人热线与时间、WhatsApp、表单与聊天、签收证明、排查位置、24 小时内重派、派送站后 1–2 天送达、寄件人发起延误/丢失查件及退件不可拦截
- [GOFO Canada](https://www.gofo.com/ca) – 已在多伦多和温哥华上线，覆盖持续扩展
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – 单号格式、链接、与美国 GOFO 共用的扫描文案及阶段、客服电话、Peek 保留和省略的内容、美国 GOFO 的 MGP 单号、GOFO Canada 的帮助链接
:::
