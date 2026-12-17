---
title: 爱尔兰邮政（An Post）快递查询：状态、海关与客服
description: 查询爱尔兰邮政（An Post）国际包裹：IE 结尾单号规则、英文轨迹状态含义、英国及非欧盟包裹关税与 2 欧元处理费缴纳，以及投诉联系方式。
slug: an-post-kuaidi-chaxun
published: 2026-11-28
updated: 2026-11-29
---

An Post（爱尔兰邮政）是爱尔兰的国家邮政服务机构：邮政监管机构 ComReg 表示，An Post 被指定为爱尔兰的普遍邮政服务提供商，任期至 2029 年 8 月 1 日。你可以把运单号粘贴到上方查询框里，或者前往 An Post 网站 anpost.com 查询。运单号由发件人提供，通常写在网店的发货邮件里。

## An Post 运单号格式

An Post 自己签发的运单号遵循国际邮政格式：两位字母、九位数字，再加 `IE`。九位数字中的最后一位是校验位，哪怕输错一位字符，有效单号也会变成无效编号。

| 示例（虚构） | 说明 |
| --- | --- |
| `RR482917367IE` | An Post 自己签发的邮件，以 `IE` 结尾。Peek 也支持带空格或小写输入：`RR 482 917 367 IE`。 |
| `CP482917367IE` | 同样的格式，但开头字母不同（如 `CP`、`CE` 等）。 |
| `RR482917367GB` | 从国外寄来的包裹保留其原寄出国的单号。这个以 `GB` 结尾，属于 [Royal Mail](carrier:royal-mail)。 |

An Post 的查件系统也会使用外国原单号追踪其他国家邮政寄往爱尔兰的邮件。找不到单号？请查阅[如何查找运单号](guide:find-tracking-number)（英文）。

## An Post 物流状态含义说明

An Post 的物流状态以英文显示。下面按包裹通常经历的顺序，列出常见状态：

| An Post 原文 | 对你的含义 |
| --- | --- |
| `We have received information about your incoming item from the sender` | 发件人已向 An Post 传送了包裹信息。An Post 还没有收到实物。 |
| `Your item has been handed to An Post` | An Post 已经收到包裹。 |
| `We have your item and will process it for delivery` | 已纳入 An Post 邮件网络开始处理。 |
| `Your item is going to a sorting office for delivery in` | 正在前往负责派送的分拣局。后面的地名有时会留空。 |
| `Your item is being prepared for delivery` | 准备派送，接下来就会外出投递。 |
| `Your item is out for delivery` | 今天正在外出派送中。 |
| `We attempted to deliver your item` | 已尝试派送，但未能送达。 |
| `Your delivery is in …, POST OFFICE` | 包裹位于所列名称的邮局。 |
| `Your item is now available for collection` | 已备妥，你可以前往领取。 |
| `Your item has been delivered` | 已签收/已投递。 |
| `Your item has been delivered to your safe spot.` | 已投递并放在你的安全放置点。 |

An Post 查件系统对过期单号和不存在的单号回应完全相同（均无记录），因此旧单号看上去可能像是输错了。对于离开爱尔兰的邮件，`Your item is being sent internationally…` 表示正在发往国外，`Your item arrived abroad…` 表示已抵达目的国；An Post 自己的提示随后会建议前往收件国邮政网站继续追踪。之后可能还会出现从当地派送服务商转发回来的扫描，例如 `Your item is in the sorting office of the local delivery provider`。

## An Post 错过派送与邮局自提

ComReg 规定，作为普遍邮政服务提供商，An Post 必须在每个工作日至少向爱尔兰境内的每户住宅或营业场所收寄并投递一次。ComReg 不规定一天中的具体投递时段：这由 An Post 自行安排。投递失败时，追踪记录会显示 `We attempted to deliver your item`。

包裹也可能在邮局等你领取。`Your delivery is in …, POST OFFICE` 会写明具体邮局，而 `Your item is now available for collection` 表示可以前往取件。你到邮局领走后，追踪记录会更新为已签收。如果在规定时间内无人领取，则会显示 `Your item was not collected within the specified timeframe. This item will now be returned to sender.`。

## An Post 包裹延误、丢失或被海关扣留

**没有动静。** 如果从国外寄来的包裹抵达爱尔兰后出现延误，爱尔兰税务与海关总署（Revenue）建议向快递公司、邮政运营商或卖家询问进展。如果海关抽检该包裹，An Post 可能会联系你索要订单确认单或发票；如果缺少完成报关所需的足够信息，可能会将包裹退回发件人。另见[为什么物流停止更新](guide:tracking-not-updating)（英文）。

**海关税费。** 从欧盟以外地区（包括大不列颠）网购的商品，如果网店结账时没有代收税费，可能需要缴纳关税和增值税（VAT）。对于通过邮政寄达的商品，An Post 会通过短信、电子邮件和明信片通知你缴费，缴清后才会放行包裹；Revenue 表示，若拒绝缴费，包裹可能会被退回发件人。An Post 还会加收自己的清关行政费：Revenue 表示此类费用各不相同，而 An Post 的海关页面将其标准列为 6.95 欧元。如果网店结账时未代收，An Post 还会代收自 2026 年 11 月 1 日起施行的欧盟处理费（每项申报商品 2 欧元另加增值税或更高），以及价值不超过 150 欧元商品每项 3 欧元的关税。即便你之后把商品退回，欧盟处理费和 An Post 的行政费都不予退还。详见 Peek 的[海关指南](guide:customs)（英文）。

> Revenue 明确指出，An Post 绝不会在短信中附带链接：凡是自称来自 An Post、带可点击付款链接的海关短信均属诈骗。Revenue 本身也绝不会发邮件或短信让你点击链接缴纳关税。

**丢失或延误。** 属于网购订单？爱尔兰消费者保护机构 CCPC 表示，你下单的商家负有把商品送到你手中的责任，即便它使用了快递或派送公司也不例外：如果包裹在运输途中丢失或损坏，商家应当为你补发商品。如果是你自己寄出的，或者商家无法协助，请向 An Post 投诉（见下文）。ComReg 表示，根据所选邮件服务不同，丢失、损坏或延误的邮件可获得赔偿；标准邮政通常为邮费外加一小笔额外费用补偿。从国外寄往爱尔兰的邮件如需投诉，必须在寄出次日起六个月内提出。

## An Post 客服电话与投诉渠道

监管机构 ComReg 列出了向 An Post 客户服务部提交投诉的途径：

- **在线：** 丢失、损坏或延误邮件专用查询表单。
- **电话：** +353 1 705 7600。
- **邮寄：** An Post Customer Services, General Post Office, O'Connell Street Lower, Freepost, Dublin 1, D01 F5P2。

在 [An Post 联系页面](https://www.anpost.com/Help-Support/Contact-Us)上，电话服务时间为爱尔兰时间周一至周五上午 9:00 至下午 5:30、周六上午 9:00 至下午 2:00；同时也提供在线网页聊天（周一至周五上午 9:00 至下午 5:00、周六上午 9:00 至下午 2:00）和 WhatsApp（周一至周五上午 9:00 至下午 5:00）。涉及海关收费请按 3 号键，并提前准备好运单号和海关参考号。

An Post 应在 3 个工作日内确认收到投诉，并给你一个可能以 CS 或 WB 开头的参考编号。对于在爱尔兰境内寄出并投递的邮件，应在 30 天内解决；对于可通过电子方式处理的国际邮件为 40 天，其他国际投诉为 60 天。如果超过这些时限，你可能有权获得 15 欧元赔偿。

对最终答复仍不满意？可在 30 个日历日内通过网上或邮寄方式请求 An Post 客户申诉专员（Customer Advocate）进行独立审查；专员须在 30 个日历日内回复。之后你还可以请求 ComReg 协助调解争议：这是一项需要提交申请表并支付费用的正式程序，且部分服务（如快递类服务）不在其管辖范围内。

## 用 Peek 追踪 An Post 包裹

[Peek](/) 会立刻将校验位有效的“两位字母 + 九位数字 + `IE`”单号识别为 An Post。包含 `item=` 或 `barcode=` 参数的 anpost.com Track History 链接同样适用。如果发件人参考号以 `AIE` 开头并接八位数字，Peek 会自动向 An Post 查询；如果你拿到的是邮资标签上的其他发件人参考号，可在添加时点“更换”，或对已添加的包裹点“更换快递公司”来选择 An Post：随后 Peek 会显示该邮件本身的运单号。无需输入邮编。

An Post 的扫描时间不带时区信息。Peek 按爱尔兰时间读取这些时间；由 An Post 转发的境外派送合作伙伴扫描若标明了地点，则按该地点当地时间读取，紧随其后未标明地点的扫描也按同样时钟处理。Peek 会将每条扫描换算为你设备的本地时区，并呈现 An Post 自己的轨迹历史。物流状态保留 An Post 的英文原文。

当 An Post 提供收件人姓名时，你会在“收件人”栏下看到该姓名；你分享包裹链接的对象看不到该姓名，且签收人姓名始终保密，任何应用都不会显示。Peek 会省略发件人参考号和签收凭证，且 An Post 不提供预计送达日。以其他国家字母结尾的单号会先在该国邮政追踪；一旦该邮政标明目的地为爱尔兰，或未标明目的地而你正身处爱尔兰，Peek 也会向 An Post 查询，并在 An Post 出现新扫描时切换过去，同时保留此前记录。对于离开爱尔兰的邮件，An Post 转发的当地派送商扫描会保留在历史记录中；如果你身在爱尔兰境外，Peek 也可以用同一单号向你所在国家的邮政查询，并以同样方式切换过去。

当你打开包裹页面，或在派送当天开启通知时，Peek 最高每 10 分钟检查一次；在 An Post 扫出外出派送的当天，自爱尔兰时间早上 6 点起，只要 An Post 自己的查询系统正常响应，就每 2 分钟检查一次。其余时间每小时检查一次。若仅显示“已生成面单”或“已揽收”满 12 小时，或连续两天无新动态，会改为每小时检查一次；停留在“已生成面单”满七天后改为每 6 小时一次。当只有第三方追踪服务响应时，Peek 每小时检查一次，无新扫描满一天后改为每 3 小时一次；在派送当天打开页面或开启通知时最高每 15 分钟检查一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。

当最新扫描已过去四天且包裹仍停留在“已生成面单”、“已揽收”或“运输中”时，Peek 会用该次扫描的日期加以标注，例如“自10月12日周一起没有物流更新”。离开“已生成面单”阶段后，包裹页面还会提示“包裹在长途航班上、在海关或遇到周末时，常常暂时没有动静。”，并附带“向 An Post 寻求帮助”链接直达 An Post 联系页面。连续三周没有新扫描时，页面会提示“已超过三周没有新动态。如果还没收到，请联系卖家。”

Peek 支持按“每次扫描”、“重要环节”或“仅派送当天”向你发送通知。

## 关于 An Post 追踪的常见问题

### 我可以用 An Post 追踪来自英国的包裹吗？

可以，直接用原单号查询即可：An Post 的查件系统也会追踪其他国家邮政寄往爱尔兰的邮件，例如以 `GB` 结尾的 Royal Mail 邮件。

### 从英国寄来的包裹要交海关税费吗？

如果是网购并从大不列颠发出的商品，是的：Revenue 表示此类商品需要缴纳关税和增值税，以及自 2026 年 11 月 1 日起施行的 2 欧元欧盟处理费。网店可能在结账时代收；如果没有，你需要在投递前支付。下单时商品本身位于北爱尔兰或其他欧盟国家的，不收关税或处理费。

### “Your item arrived abroad”是什么意思？

说明邮件已经离开爱尔兰并抵达目的国。An Post 表示会尽量显示收件国邮政的追踪信息，但仍建议在对方邮政网站上继续追踪。

### 包裹丢失了，怎么向 An Post 投诉？

通过丢失、损坏或延误邮件查询表单、致电 +353 1 705 7600 或邮寄信件向 An Post 客户服务部投诉。如果对最终答复不满意，可在 30 个日历日内向客户申诉专员申请审查，之后再向 ComReg 申诉。

:::sources
- [ComReg: Postal overview](https://www.comreg.ie/advice-information/postal/) – 普遍邮政服务提供商任期至 2029 年 8 月 1 日、每工作日至少投递一次、不规定投递时段
- [ComReg: Make a complaint to your provider](https://www.comreg.ie/advice-information/postal/make-complaint-postal-service-provider/) – 查询表单、电话、邮寄、3 个工作日确认、参考编号、30/40/60 天时限、15 欧元、客户申诉专员
- [ComReg: Complaint resolution and compensation](https://www.comreg.ie/advice-information/postal/complaint-resolution-and-compensation/) – 丢失/损坏/延误赔偿、海外来件六个月投诉期限
- [ComReg: Dispute resolution](https://www.comreg.ie/advice-information/postal/dispute-resolution/) – 客户申诉专员之后的争议解决、申请表与费用、不在管辖范围内的服务
- [An Post: Contact Us](https://www.anpost.com/Help-Support/Contact-Us) – 电话、网页聊天与 WhatsApp 服务时间、海关选项 3
- [An Post: Customs Information](https://www.anpost.com/Post-Parcels/Receiving/Customs-Information) – 6.95 欧元行政费、每项 3 欧元关税与 2 欧元处理费、不予退还
- [Revenue: How to pay your import charges](https://www.revenue.ie/en/customs/individuals/buying-online-personal/pay-import-charges.aspx) – 短信、邮件与明信片通知、先缴费后放行、拒付退回发件人
- [Revenue: Buying goods online for personal use](https://www.revenue.ie/en/customs/individuals/buying-online-personal/index.aspx) – 清关行政费各不相同
- [Revenue: How to locate your goods](https://www.revenue.ie/en/customs/individuals/buying-online-personal/locate-your-goods.aspx) – 延误、索要发票、退回发件人
- [Revenue: Fraudulent emails, SMS and phone calls](https://www.revenue.ie/en/customs/individuals/buying-online-personal/fraudulent-requests.aspx) – An Post 短信不含链接、Revenue 不发付款链接
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 涵盖大不列颠、2026 年 11 月 1 日起 2 欧元处理费、结账或投递时缴纳、北爱尔兰与欧盟豁免
- [CCPC: Non-delivery of goods](https://www.ccpc.ie/consumer-advice/consumer-rights/buying-goods/non-delivery-of-goods) – 商家对商品送达与运输丢失负有责任
- [Universal Parcel Scraper: An Post](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/an-post) – 单号格式与校验位、外国邮政来件、状态原文、转发的合作伙伴扫描、过期单号及 Peek 读取的字段
:::
