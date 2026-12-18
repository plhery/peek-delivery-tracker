---
title: GLS 法国（GLS France）快递查询：单号、状态与自提
description: 查询法国 GLS（GLS France）包裹：8/11/12 位单号、英文物流状态对照、派送未成功怎么办、Relais GLS 自提点与客服联系。
slug: gls-faguo-kuaidi-chaxun
published: 2026-11-25
updated: 2026-11-25
---

GLS 法国（GLS France）隶属于 GLS 集团，仅面向企业客户承运，因此你的包裹来自商家或公司。你可以在 [GLS 法国查件页面](https://gls-group.com/FR/en/parcel-tracking/)输入包裹单号（无需邮编）查询，或直接把单号粘贴到上方查询框。单号位于卖家的订单确认邮件中，或由 GLS 在派送出发前通过邮件或短信发送给你。

## GLS 法国单号格式及查找位置

请先查看卖家的购买确认邮件。如果寄件人预订了 GLS 的 FlexDeliveryService，包裹发出派送时，GLS 也会通过邮件或短信向你发送单号以及预计派送日期和时间段。

| 单号（虚构示例） | 说明 |
| --- | --- |
| `00K4829M` | 8 位字母与数字组合：包裹单号。 |
| `48291057362` | 11 位数字：另一种包裹单号形态。 |
| `004829105730` | 12 位数字：印在面单上的 11 位单号加 1 位校验位。 |
| 5 或 6 位字符 | GLS 派送通知单上的参考码。 |

派送未成功后，GLS 会留下纸质通知单（avis de passage）或通过短信、邮件发送通知，其中包含 GLS 法国称为 Track-ID 的参考码，可在 GLS 查件页面用于跟踪包裹或改期。请注意，GLS 德国用 “Track ID” 指代 8 位单号，两者不同。

8 位单号同样适用于 [GLS 德国](carrier:gls-de)和 [GLS 瑞士](carrier:gls-ch)；11 位数字同样适用于它们以及 PostLogistics 和 [DHL eCommerce 波兰](carrier:dhl-ecommerce-pl)；12 位数字则还适用于 [Colis Privé](carrier:colis-prive)、[Mondial Relay](carrier:mondial-relay)、BRT、DPD 法国等多家快递公司。如果商家邮件写明了另一家承运商，请以邮件为准。详见[快递单号格式说明](guide:tracking-number-formats)（英文）。

## GLS 法国物流状态含义

GLS 查件页面默认以法语打开，页面顶部提供 EN 英文切换按钮。以下为其英文总状态，按包裹经历的顺序排列：

| GLS 显示状态 | 对你的含义 |
| --- | --- |
| `Your parcel is being processed` | GLS 仅收到寄件人数据，尚未拿到实体包裹。 |
| `Your parcel is on its way` | 包裹正在 GLS 网络中转运。 |
| `Your parcel is in GLS Depot` | 已抵达负责派送的网点仓库，并非自提点。 |
| `Your parcel is out for delivery` | 已装上派送车，预计今日送达。 |
| `Your parcel is delivered` | 已签收送达，历史记录行会说明签收方式。 |
| `Your parcel will be available shortly at the Relais GLS` | 正送往代收自提店途中。 |
| `Your parcel is now available at the Relais GLS` | 已到达代收店，可以前往领取。 |
| `Your parcel is now available at the Locker GLS` | 已存入 GLS 自提柜，可以取件。 |
| `Your parcel is waiting for you at the GLS Depot` | 包裹暂存于网点仓库，你可以前往自提。 |
| `Delivery of your parcel has been delayed` | 改期派送，或地址信息缺失导致延误。 |
| `Your parcel cannot be delivered due to an address problem` | 因地址问题无法派送。 |
| `Your parcel has been returned to shipper` | 正在退回或已退回寄件人。 |

`Your parcel is being processed` 听起来像已在运输，但其实 GLS 只有寄件人预报的数据。`Delivery of your parcel has been delayed` 既可能表示改期，也可能是地址信息不全；`Your parcel could not be delivered` 同样涵盖无人签收和运输异常。处于清关中的包裹仍可能显示 `Your parcel is on its way`。在 `Your parcel is delivered` 下方，若历史记录写着 `Parcel has been delivered to a third party.`，则表示已由邻居或门卫代收。

## GLS 派送时段、Relais GLS 与派送未成功

**派送时间。** 周一至周五 8:00 至 18:00，不提供预约上门时间。GLS 给出的参考时效为法国大部分地区 24 小时，邻国 24 至 96 小时，更远地区 72 至 120 小时。

**家中无人。** 司机首先会尝试让门卫或邻居签收，并在通知单上注明代收人。若无人代收，包裹可能转送至附近的 Relais GLS 自提点，或带回网点安排再次派送。两次派送未成功后，包裹会暂存网点，随后退回寄件人；GLS 帮助页面同时写有 5 个工作日和 10 个工作日两种保管期，建议尽快领取或联系 GLS 确认。

**修改派送方式。** 在 GLS 查件页面输入通知单上的参考码，即可选择新日期、改址、允许放置在安全位置或前往网点自提。使用 FlexDeliveryService 时，GLS 邮件还会提供转至 Relais GLS 的选项，派送当天发送的链接也可变更选择（生效可能需要最多 24 小时）。具体可选项目取决于寄件人预订的服务。

**自提点与自提柜。** GLS 法国在全法拥有 10,000 多个网点，包括 Relais GLS 代收店、GLS 自提柜、“Voisins Relais”（Pickme 网络中的个人代收邻居，会主动联系你），以及 Mondial Relay 和 [Relais Colis](carrier:relais-colis) 网点。包裹保管 8 天（在 Mondial Relay 网点为 5 天），3 天后会发送提醒，超期后退回寄件人。取件时请携带有效身份证件和通知单；他人代领需提供你的书面授权书及代领人身份证件。如果没收到自提柜取件码，请致电 09 74 910 910，按 2 再按 2。

## GLS 法国包裹延误、丢失或破损

GLS 法国的合同对象是寄件人，因此理赔、退款和投诉都必须通过商家办理。

**无更新。** GLS 法国网站未就物流停滞给出专项说明。请联系寄件人，并参考[物流长时间不更新怎么办](guide:tracking-not-updating)（英文）。

**显示已签收但未收到。** 先查看是否有注明邻居代收的通知单，随后向商家提交索赔并附上未收货声明书（GLS 帮助页提供表格），写明包裹单号、姓名、电话、邮箱并签名。更多排查见[显示已签收但未收到包裹](guide:delivered-not-received)（英文）。

**破损。** 外箱明显破损时请直接拒收，包裹会退回网点并通知寄件人。如系内物破损，请在 72 小时内以挂号信书面通知寄件人，并尽量附照片。如果签收破损件，务必在签收单上准确写明破损情况：GLS 明确表示“待开箱查验（subject to unpacking）”无效。在结案前请保留完整包裹和包装。

## GLS 法国客服电话与联系方式

以下渠道来自 GLS 法国网站：

- **客服电话：** 09 74 910 910（收件人专线，按普通市话计费）。GLS 未公布服务时间，且仅列出该法国本地号码格式。
- **在线联系表单：** [Nous contacter](https://gls-group.com/FR/fr/a-propos-de-gls/nous-contacter/) 页面上的收件人联系表单。
- **智能客服：** 查件页面内置虚拟助手。不向收件人提供客服邮箱。

> GLS 法国绝不会通过普通短信或邮件要求付款或填写个人信息，并指出来自 06 或 07 号段、诱导点击链接的短信或 WhatsApp 消息均为诈骗。可转发举报至 securite-informatique@gls-france.com 或法国政府 33700 平台。不过，来自欧盟以外的包裹可能会收到 GLS 或其授权代理发出的真实关税和税费缴款通知。

## 使用 Peek 追踪 GLS 法国包裹

对于以 `00` 开头且混合字母与数字的 8 位单号，[Peek](/) 会优先向 GLS 法国连同 GLS 德国、GLS 瑞士一起查询。对于其他含至少一个字母的 8 位单号、11 位数字，以及通过 GLS 校验位的 12 位数字，Peek 会向可能的快递公司查询（你在法国时先问 GLS 法国），GLS 法国有记录时即认定为 GLS 法国（“GLS France 有这个包裹的记录。”），全程无需邮编。来自 moncolis.gls-france.com、gls-france.com 以及含 `/FR/` 的 gls-group 链接也可直接粘贴；但通知单参考码不行。

Peek 会显示当前状态、完整轨迹、预计派送日（在包裹进入派送中、到达自提点待取或出现异常前）、寄件人名称、签收时间，以及待取件时自提店、自提柜或网点仓库的名称和地址。由于 GLS 的扫描仅附带诸如 `FR0012` 的设施代码而非城市名，地图上不会标注节点位置。GLS 法国仅返回状态代码，因此页面文案由 Peek 自行表述。你的姓名、地址、联系方式、签名和派送说明均会被过滤，也不提供重量信息。Peek 大约每小时向 GLS 查询一次，派送当天同样如此（查询失败后间隔 4 小时），手动刷新不会提前触发；停在“已生成面单”七天无新动态后，改为每 6 小时检查一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。它可在每次状态变化时发送提醒。较旧的包裹会从 GLS 系统中清除，且 Peek 不会把包裹转交给其他承运商继续追踪。

## GLS 法国查询常见问题

### 我的 GLS 包裹现在在哪里？

输入包裹单号即可在 GLS 查件页查看：`Your parcel is out for delivery` 表示今天已在派送车上，而 `Your parcel is being processed` 表示 GLS 尚未收到实体包裹。

### GLS 会帮我保管包裹多久？

Relais GLS、自提柜和 Relais Colis 网点保管 8 天，Mondial Relay 网点保管 5 天。在 GLS 网点仓库，官方同时给出了 5 至 10 个工作日的说法。

### GLS 在法国派送一般要多久？

GLS 法国给出的法国大部分地区参考时效为 24 小时，周一至周五 8:00 至 18:00 派送。

### GLS 法国是正规快递公司吗？

是的：其主体为注册在图卢兹的 General Logistics Systems France SAS，隶属 GLS 集团。但有诈骗短信冒用其名义，请留意上方的防骗提醒。

:::sources
- [GLS France: Help](https://gls-group.com/FR/en/receive-parcel/help/) – 单号、通知单、派送、保管期、经由寄件人索赔、电话与防骗提示
- [GLS France: Aide](https://gls-group.com/FR/fr/recevoir-colis/aide/) – 法语版帮助解答与改期说明
- [GLS France: Parcel tracking](https://gls-group.com/FR/en/parcel-tracking/) – 单号格式、Track-ID 与客服电话
- [GLS France: Suivi colis](https://gls-group.com/FR/fr/suivi-colis/) – 查件表单与虚拟助手
- [GLS France: Parcel Tracking](https://moncolis.gls-france.com/fr/) – 状态文案、EN 切换与取件天数
- [GLS France: In relay, locker](https://gls-group.com/FR/en/in-relay-locker/) – 8 天保管期、提醒与身份证件要求
- [GLS France: Recevoir un colis](https://gls-group.com/FR/fr/recevoir-colis/) – 收件人改投选项
- [GLS France: Nous contacter](https://gls-group.com/FR/fr/a-propos-de-gls/nous-contacter/) – 收件人联系表单
- [GLS France: Conseils sécurité anti-fraude](https://gls-group.com/FR/fr/actualites/conseil-securite/) – 诈骗短信、33700 举报与关税通知
- [GLS France: Modalités et traitement des réclamations](https://aide.gls-france.com/reclamations) – 未收货声明书与签收保留条款
- [GLS France: Conditions générales](https://gls-group.com/FR/media/downloads/conditions_generales_2026_fr_fr.pdf) – 公司主体及与寄件人的承运合同
- [GLS France: About GLS](https://gls-group.com/FR/en/about-gls/) – GLS 集团与 ParcelShop 网点
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Peek 读取的信息
:::
