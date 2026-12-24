---
title: 澳洲邮政（Australia Post）物流查询：单号、状态与快递柜
description: 澳洲邮政（Australia Post）物流查询：快递单号在哪里、各状态什么意思、邮局和快递柜怎么自提、包裹延误或没收到时怎么办，以及客服电话。
slug: aozhou-youzheng-wuliu-chaxun
published: 2026-11-03
updated: 2026-12-25
---

澳洲邮政（Australia Post，也叫 AusPost）是澳大利亚的国家邮政，在全国有 4,100 多家邮局（Post Office）。你可以在 [auspost.com.au/mypost/track](https://auspost.com.au/mypost/track) 或 AusPost App 里查询物流，不用注册账号；也可以把快递单号粘贴到上方的查询框。单号由寄件人提供。

## 澳洲邮政快递单号在哪里、长什么样

澳洲邮政把单号叫作“tracking number, or article ID”。一般在这些地方：

- **网购**：商家的订单确认邮件或发票上。如果寄件人把你的邮箱给了澳洲邮政，澳洲邮政会直接发邮件告诉你单号和物流进度。
- **在邮局柜台寄件**：很多情况下印在收据上。
- **预付费快递袋（prepaid satchel）**：在包裹的条形码上，或者可撕下的贴纸上。

澳洲邮政不能按姓名或地址查包裹，没有单号的话，请向寄件人要。寄件人填了你注册 MyPost 用的邮箱或手机号的包裹，会自动出现在你的 MyPost 账号和 App 里。

澳洲邮政没有公布单号格式。Peek 认得的单号有以下几种（数字为虚构）：

| 单号 | 说明 |
| --- | --- |
| `ABC123456789000123452` | 物品编号（article ID），21 位：3 个字母或数字、9 位数字、`000`、6 位数字。 |
| `12ABC123456789000123455` | 同上，前面多 2 位数字，共 23 位。 |
| `94001234567890000123451` | 格式同上、全是数字的 23 位编号，即使以 `9400` 开头，也是澳洲邮政的。 |
| `12ABC1234567` | 托运单号（consignment number），12 位，前 2 位是数字。 |
| `ABC4829105` | 10 位的托运单号。 |
| `ABCZ48291057` | StarTrack 的托运单号：3 个字母或数字、`Z`、8 位数字。 |
| `0012345678901234567890` | 预付费产品的条形码：22 位数字，以 `00` 到 `03` 开头。 |
| `EE482910576AU` | 国际 EMS、包裹或可跟踪小件的单号：`C`、`E` 或 `L` 开头，再一个字母、9 位数字和 `AU`。 |
| `RR482910576AU` | 其他以 `AU` 结尾的国际邮政单号，比如挂号信。 |

容易混淆的单号：2 个字母加 10 位数字（`AB4829105736`），Peek 会当作 [Aramex Australia](carrier:aramex-au) 或 [Aramex New Zealand](carrier:aramex-nz) 的单号；以 `9400` 开头的 22 位数字，Peek 会当作美国邮政 USPS 等的单号。在 Peek 里，大小写和空格都不影响查询。澳洲邮政显示 `we couldn't find your tracking number` 或 `unconfirmed tracking number` 时，先核对单号，确认包裹确实是澳洲邮政寄的；也可能只是还没被扫描，24 小时后再查。

## 澳洲邮政物流状态是什么意思

澳洲邮政的查询页面是英文的，物流记录上方会显示一个简短的状态。常见的几条：

| 澳洲邮政的原文 | 是什么意思 |
| --- | --- |
| `Label created by sender` | 寄件人已经生成面单，澳洲邮政还没拿到包裹。 |
| `Pending` | 包裹还没被扫描进澳洲邮政的系统，一般 24 到 48 小时内会更新。 |
| `We've got it` | 澳洲邮政已经收到包裹。 |
| `It's on its way` | 寄件人已寄出，澳洲邮政已处理，包裹正在各个分拣中心之间转运。 |
| `International arrival - awaiting clearance` | 从海外寄来，正在等澳大利亚海关清关。 |
| `Possible delay` | 可能因为极端天气、突发公共事件、寄件人出错或海关而延误，但包裹还是会送到。 |
| `It's coming today` | 今天派送，包裹已经装上派送车。 |
| `Attempted delivery` | 派送员上门了，但没人收，或者进不去（比如有门禁的小区或公寓楼）。 |
| `Awaiting collection` | 包裹在邮局、邮政信箱或快递柜等你去取，取件地点和时间会通过邮件、App 或短信通知你。 |
| `Delivered` | 已送达，或者你已经从邮局、快递柜或邮政信箱取走。 |
| `Delivered - Left in a safe place` | 已放在收件地址的安全地点。 |
| `Returning to sender` | 没人取、地址上没有这个收件人、被拒收或者包裹破损，正在退回寄件人。 |

派送员一般在周一至周五早上 7 点到下午 5 点之间送货；下午 5 点还没送到的包裹，通常第二天优先派送。`It's coming today` 这天，在部分地区，澳洲邮政还会发短信告诉你 2 小时的派送时段。如果状态停在 `Pending` 或 `Ready for processing` 超过一周，请问问寄件人是不是真的寄出了。跨州的包裹会经过大型处理中心，比如新南威尔士州的 Chullora、维多利亚州的 Sunshine West 或昆士兰州的 Redbank，所以看到离你和寄件人都很远的扫描地点是正常的。

`Contact sender` 表示包裹已经退回寄件人：可能是寄件人填的信息有误或不完整，也可能是取件通知发出后 10 个工作日都没人取。请联系寄件人重新安排派送。

从海外寄来的包裹，单看 `It's on its way` 分不出包裹还在国外还是已经到了澳大利亚，要看扫描记录；装上派送车之前状态都不会变。澳洲邮政的记录里还可能看到这几条：`Received item from Sender (Outbound)`（寄出国的邮政收下了寄往澳大利亚的包裹）；`Flight landed`（航班落地）；`Item received into Customs for clearance`（交给海关清关）；`Cleared by Customs`（进口清关完成）；`Received by Australia Post for transportation to processing facility`（澳洲邮政收下包裹，准备送往处理中心）。

## 错过派送：去邮局或快递柜自提

如果没人在家，又没有能安全放包裹的地方，包裹会被送到附近的邮局；如果包裹上有你的手机号，也可能放进快递柜（24/7 Parcel Locker），你会收到取件码。用 MyPost 的人会收到邮件、App 或短信通知；包裹没能关联到 MyPost 账号的话，派送员仍会留一张“Sorry We Missed You”卡片。

邮局会保管 10 个工作日，没人取就退回寄件人。邮局不会重新派送；想改到另一家邮局取，可以在网上填转件申请（Transfer to another post office），转件费取件时到柜台付，澳洲邮政的帮助页面写的是 7.55 澳元，申请页面上仍写着 7.20 澳元；如果不清楚包裹为什么被送到这家邮局，可以通过派送问题表单（Delivery issue）反映，请澳洲邮政免收转件费。取件时带一张有照片的证件（外国护照也可以），或者两张没有照片、至少一张有你地址的证件；证件的照片或截图不算。别人代取的话，你可以在 App 里授权，或者填授权表格或卡片，代取的人还要带上自己的证件；有些寄件人要求只能收件人本人取。

快递柜免费，大多数地点 24 小时开放。包裹放进快递柜后，你有 2 个工作日（48 小时，不算周末和公共假日），用取件码或 App 里的二维码开柜；到期前 24 小时会收到提醒邮件。过期没取，包裹会转到附近提供取件服务的澳洲邮政网点，再保管 10 个工作日。

有了免费的 MyPost 账号，已关联到账号的包裹在装上派送车之前，可以免费改送到别的地址（要多等一个工作日），寄件人不允许改地址的除外。最晚在派送前一小时，还可以通过 App 或物流通知，要求把包裹放在安全地点（Safe Drop）。

## 澳洲邮政物流不更新、延误或显示已签收却没收到

一段时间没有新的扫描，不代表包裹停下了：澳洲邮政说，包裹仍在往收件地址走。有些扫描会因技术原因延迟，这时查询工具只显示最近、最相关的记录。大多数延误的包裹会在预计送达日期后 5 个工作日内送到。见 [物流不更新指南](guide:tracking-not-updating)（英文）。

澳洲邮政让收件人先找寄件人，由寄件人替你提交查询。寄件人帮不了，再联系澳洲邮政：国内包裹过了预计送达日期 10 个工作日，可以填延误或丢失表单（需要免费的 MyPost 账号和单号）。从海外寄来的包裹，在澳大利亚清关最多可能要 15 天；海关或检疫部门长时间扣留包裹时，会直接写信通知收件人，需要交税的也会直接告诉你，放行可能更晚。状态显示 `Possible delay`，也可能是海关扣着包裹。海外包裹延误很久的，要由寄件人向寄出国的邮政查询。

**显示已签收，但没收到。** 先看看信箱和门口附近，问问家里人，看看楼里的前台或收发室，再在表单或 App 里看有没有派送员拍的送达照片。没有照片或者送错了地址，就提交表单；照片显示送对了但包裹不见了，可以报警。同一个单号下有几个箱子的，可能分几天送到。

**包裹破损。** 把包裹和包装一起带到一家提供“Damaged parcel assessment”服务的邮局，只有收件人本人能带去鉴定。

**赔偿。** 大多数服务包含最高 100 澳元的丢失或损坏赔偿，另退邮费；国内丢失的包裹一般赔给寄件人，送到时已损坏或少了东西的赔给收件人。索赔要在寄出后 6 个月内提出。网购的包裹，先联系卖家。

## 澳洲邮政客服电话和联系方式

auspost.com.au 公布的联系方式：

- **电话**：澳大利亚境内 13 76 78（13POST），海外打 +61 3 8340 7239；澳大利亚东部时间周一至周五 08:00–18:00，全国性公共假日除外。
- **网上**：在 [auspost.com.au/help](https://auspost.com.au/help/) 填写延误或丢失表单（Late or missing item）、派送问题表单（Delivery issue），或者在帮助文章页面用在线聊天，由聊天机器人或人工客服解答。
- **邮局**：任何一家邮局都可以帮你提交投诉。
- **说中文**：澳洲邮政建议不会说英语的人通过 TIS 来电：在澳大利亚境内拨打政府的电话传译服务 TIS National 131 450（全年每天 24 小时），说出需要的语言（比如普通话或粤语），再报上澳洲邮政的名称和电话，接线员会帮你和传译员一起接通。

StarTrack 是澳洲邮政旗下的快递和货运公司，另有客服电话 13 23 45 和查询表单；它的包裹走同一个网络，也能在 AusPost App 里跟踪。

> 澳洲邮政绝不会打电话、发短信或发邮件，向你索要未经授权的个人或财务信息，也不会要你支付意料之外的费用，或者和你所订产品、服务无关的费用。常见的诈骗短信会要你付重新派送的费用、在 48 小时内验证邮编，或者自称是找不到安全地点放包裹的派送员；有的短信发件人还显示为 AusPost。可疑的短信或邮件请转发到 scams@auspost.com.au。2026 年 12 月 4 日，澳洲邮政发现有人未经授权访问了部分客户的姓名、地址和电子邮箱，不涉及银行或银行卡信息（[官方公告，英语](https://auspost.com.au/disruptions-and-updates/domestic-service-updates/cyber-security-incident)）。因此，索要钱款或个人信息的诈骗消息可能比平时更像真的。

## 用 Peek 跟踪澳洲邮政包裹

[Peek](/) 看到 21 位或 23 位的物品编号，会马上认出澳洲邮政，查询框里显示 Australia Post 和“识别出的快递公司”；以 `C`、`E` 或 `L` 开头、`AU` 结尾、校验位正确的国际单号也一样。托运单号、StarTrack 单号和预付费条形码，光看格式不能确定：Peek 会先问澳洲邮政（有的还会问别的快递公司）有没有这个包裹，显示“正在查询物流服务…”，有的话就选它，显示“查到了这个包裹”。10 位的托运单号例外：Peek 只问物流服务，不问澳洲邮政。如果没选出来，点“更换”，在“符合这个单号”下面选 Australia Post；搜索 StarTrack 也能找到它，显示“又名 StarTrack”。其他以 `AU` 结尾的国际邮政单号，Peek 先当作国际邮件，同时去问澳洲邮政。auspost.com.au 的查询链接（`/mypost/track/details/` 加单号，或带 `id=` 的链接，包括 `#/search?id=`）也可以直接粘贴，不管是哪种单号，Peek 都会认作澳洲邮政；其他旧版带 `#/` 的链接，只认得物品编号和以 `AU` 结尾的单号，别的单号请直接粘贴。

如果 Peek 的普通请求被澳洲邮政拒绝或没有回应，Peek 服务器上的浏览器会改为打开 auspost.com.au 读取；浏览器也读不到时，才改用第三方查询服务，而它们大多缺少澳洲邮政的记录。Peek 显示状态、每次扫描的地点（标在地图上）、送达时间、目的国，以及放着包裹的邮局或快递柜（“取件点”）。包裹还在路上时，会显示澳洲邮政给出的预计送达日期或日期范围，过了这个日期就不再显示；派送当天澳洲邮政给出派送时段的，也会显示这个时段。派送失败或出了问题，以及包裹签收、退回或等待领取后，Peek 不再显示日期。澳洲邮政没给日期的（比如投进街边邮筒或手写地址的包裹），Peek 也不显示；在澳洲邮政自己的查询工具里输入邮编，仍可得到一个估计日期。Peek 不能改派送地址或换快递柜。

包裹已经记在澳洲邮政名下、但澳洲邮政还查不到这个单号时，Peek 在 peektracker.com 上显示“等待 Australia Post 更新”。同一个托运单号下的几个包裹处在不同状态时，Peek 会提示“这个运单号对应多个包裹。请用每个包裹各自的单号分别添加。”

从中国等地通过邮政寄来的包裹，如果用的是国际邮政单号（2 个字母、9 位数字再加 2 个字母，校验位正确），只要寄出国的邮政显示目的地是澳大利亚，Peek 就会用同一个单号去问澳洲邮政；澳洲邮政有了带日期的新扫描后，Peek 就接着用它的记录跟踪，之前的记录照样保留。

你打开着这个包裹，或在派送当天开着通知时，Peek 最快每 10 分钟查询一次。澳洲邮政扫描包裹开始派送后，派送当天从当地时间早上 6 点起（澳洲邮政给出派送时段的，从时段开始前半小时起），只要澳洲邮政官方查询有结果，Peek 最快每 2 分钟查一次（需要用浏览器查询时每 5 分钟一次）；其他时候每小时一次。派送当天如果连续几小时没有新动态，Peek 会降低检查频率；已给出派送时段的包裹除外。仅通过第三方查询服务时每小时查询一次，静默一天后每 3 小时一次，派送当天你打开着包裹或开着通知时最快每 15 分钟一次。改由另一家快递公司派送时，Peek 按负责派送的那家公司的节奏查询。两天没有新记录（状态还是“已生成面单”或“已揽收”时为 12 小时），Peek 就改为每小时查询一次；停在“已生成面单”七天没有新记录后，改为每 6 小时查询一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。“通知范围”可以选“每次扫描”“重要环节”或“仅派送当天”。Peek 不能替你联系澳洲邮政或卖家。

## 关于澳洲邮政物流查询的常见问题

### 澳洲邮政物流显示 Pending 是什么意思？

包裹还没被扫描进澳洲邮政的系统：可能还没寄出，或者是投进了街边邮筒，扫描会晚一点。一般 24 到 48 小时内会更新。超过 3 个月没有动静的旧单号，也会显示 `Pending`。

### 澳洲邮政快递柜的包裹能放几天？

2 个工作日（48 小时，不算周末和公共假日）。过期后，包裹会转到附近提供取件服务的澳洲邮政网点，再保管 10 个工作日，之后退回寄件人。

### 澳洲邮政的包裹都能查物流吗？

不是。从澳大利亚寄出的 International Post Registered 和 International Economy（Air and Sea）默认不带跟踪。寄到澳大利亚的包裹能不能查，要看寄出国用的是哪家邮政或快递公司。

### 从中国寄到澳洲的包裹，能用澳洲邮政查吗？

要看寄出国用的是什么服务。中国邮政等邮政寄出、带跟踪的包裹，到了澳大利亚由澳洲邮政派送，澳洲邮政的记录里可能会有 `Received item from Sender (Outbound)` 这样的寄出国扫描。快递公司寄的，请向卖家要派送公司和单号。邮政的国际单号粘贴到 Peek 里即可，包裹交给澳洲邮政后，Peek 会接着跟踪。

:::sources
- [Australia Post：Lost tracking number（英文）](https://auspost.com.au/help/parcel-tracking/tracking-support/lost-tracking-number) – 单号在哪里、查不到时的提示、电话和在线聊天
- [Australia Post：Help with tracking（英文）](https://auspost.com.au/help/parcel-tracking/tracking-support/help-with-tracking) – 处理中心、只显示最近的记录
- [Australia Post：What your status means（英文）](https://auspost.com.au/help/parcel-tracking/tracking-support/what-your-status-means) – 各状态的意思、卡片、不带跟踪的服务、海外包裹的 It's on its way、2 小时派送时段
- [Australia Post：Tracking service（英文）](https://auspost.com.au/personal/receiving/tracking-service) – 不用账号也能查、处理中心
- [Australia Post：Taking longer than expected（英文）](https://auspost.com.au/help/parcel-tracking/taking-longer-than-expected) – 超过一周、5 个工作日
- [Australia Post：Delays and disruptions（英文）](https://auspost.com.au/help/parcel-tracking/delays-and-disruptions) – Possible delay、10 个工作日
- [Australia Post：Return to sender（英文）](https://auspost.com.au/help/delivered-parcel/return-to-sender) – 退回寄件人
- [Australia Post：Missed parcel deliveries（英文）](https://auspost.com.au/personal/receiving/parcel-deliveries/missed-parcel-deliveries) – 邮局和快递柜、证件、代取、转件费 7.55 澳元
- [Australia Post：Requested delivery but parcel at Post Office（英文）](https://auspost.com.au/help/delivered-parcel/parcel-at-post-office) – 保管 10 个工作日、转件费 7.55 澳元、申请免收
- [Australia Post：Transfer to another post office（英文）](https://helpandsupport.auspost.com.au/s/products-and-services?transfertoPO) – 转件申请，页面写的转件费 7.20 澳元
- [Australia Post：24/7 Parcel Lockers（英文）](https://auspost.com.au/help/collection-delivery/parcel-lockers) – 快递柜取件规则
- [Australia Post：Redirect parcel or change address（英文）](https://auspost.com.au/help/parcel-tracking/redirect-parcel-change-address) – 改送地址
- [Australia Post：Leave in a safe place (Safe Drop)（英文）](https://auspost.com.au/help/collection-delivery/safe-drop) – Safe Drop、派送时间（早上 7 点到下午 5 点）
- [Australia Post：AusPost app（英文）](https://auspost.com.au/personal/receiving/australia-post-app) – 纸质卡片
- [Australia Post：No recent update（英文）](https://auspost.com.au/help/parcel-tracking/no-recent-update) – 没有新扫描、先找寄件人
- [Australia Post：Lost or late items（英文）](https://auspost.com.au/personal/receiving/parcel-deliveries/lost-late-items) – 表单需要 MyPost 账号
- [Australia Post：Customs（英文）](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – 清关最多 15 天、交税时更久、来信通知、Possible delay、向寄出国邮政查询
- [Australia Post：International tracking（英文）](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – 海外寄来的包裹能否跟踪
- [Australia Post：Delivered status but parcel not received（英文）](https://auspost.com.au/help/delivered-parcel/parcel-not-received) – 显示已签收却没收到
- [Australia Post：Damaged parcel（英文）](https://auspost.com.au/help/delivered-parcel/damaged-parcel) – 破损鉴定
- [Australia Post：Compensation（英文）](https://auspost.com.au/personal/receiving/parcel-deliveries/compensation) – 赔偿金额、赔给谁、期限
- [Australia Post：Complaints and feedback（英文）](https://auspost.com.au/about-us/corporate-information/complaints-and-feedback) – 投诉、TIS、StarTrack 电话
- [Australia Post：Help & support（英文）](https://auspost.com.au/help/) – 表单、电话和服务时间、TIS
- [Australia Post：Expected delivery date（英文）](https://auspost.com.au/help/parcel-tracking/tracking-support/expected-delivery-date) – 预计送达日期或范围、没有日期的情况、按邮编估计
- [Australia Post：StarTrack tracking（英文）](https://auspost.com.au/help/startrack/tracking) – StarTrack 包裹也在 AusPost App 里跟踪
- [Australia Post：Scam alerts（英文）](https://auspost.com.au/about-us/about-our-site/online-security-scams-fraud/scam-alerts) – 诈骗短信、举报邮箱
- [Australia Post：About us（英文）](https://auspost.com.au/about-us) – 邮局数量
- [TIS National：联系我们](https://www.tisnational.gov.au/zh-CN/Contact-us) – 电话传译 131 450
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Peek 显示的内容、单号格式、状态原文、预计送达日期和派送时段、查询链接、第三方服务的覆盖情况
:::
