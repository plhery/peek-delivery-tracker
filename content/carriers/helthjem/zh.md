---
title: Helthjem 物流查询：挪威夜间派送、状态与取件点
description: 查询挪威 Helthjem 包裹：18 位单号查找方法、挪威语物流状态中文含义、夜间上门投递、取件点与 PostNord 交接及客服联系方式。
slug: helthjem-wuliu-chaxun
published: 2026-11-26
updated: 2026-12-25
---

Helthjem 是一家面向网店的挪威包裹配送服务商：它把包裹放在你的门垫上或投进信箱（包括夜间班次），或送至取件点。把单号粘贴到上方输入框即可查询；Helthjem 网站 helthjem.no 也提供查询页面。Helthjem 的物流文案为挪威语，下文为你逐条翻译说明。

## Helthjem 运单号在哪里找

寄件网店会提供运单号，通常在发货邮件或订单页里。没看到的话请联系商家，也可参见[如何查找运单号](guide:find-tracking-number)（英文）。

以下是 Peek 关联到 Helthjem 的单号形态（以下数字为虚构），并列对比外形相近的 Bring 单号：

| 单号 | 属于哪家 |
| --- | --- |
| `370724764829173648` | Helthjem：以 `37072476` 开头的 18 位数字。 |
| `00370724764829173648` | 前面加上 `00` 的同一单号（即条码下方印的形式）：共 20 位。 |
| `370748291736482919` | [Bring](carrier:bring)：其自有 18 位单号也以 `370` 或 `373` 开头。 |
| `RR482917367NO` | Bring：以 `NO` 结尾的邮政单号。 |

这类单号的最后一位是校验位。Helthjem 网站搜索也接受其 17 位货件号（前面带或不带 `401` 均可）。

Helthjem 单号[外形与 Bring 的 `370` 号段十分相似](guide:tracking-number-formats)（英文）；Peek 通过 `37072476` 前缀和校验位加以区分。如果 Helthjem 查不到某个单号或不再保留记录，搜索会返回空结果：请核对数字，再试试 Bring 或问商家实际发的是哪家快递。

## Helthjem 物流状态中文解释

Helthjem 查询页会显示包裹状态、带地点的扫描记录、预计送达日、寄件网店，以及适用时的取件点地址和投递照片。Helthjem 把包裹和每条扫描归入十二种挪威语（书面挪威语 Bokmål）状态，按流转顺序如下：

| 状态 | 对你的含义 |
| --- | --- |
| `Nettbutikken har meldt at en pakke er på vei!` | 网店已[预报包裹](guide:tracking-statuses)（英文），Helthjem 尚未收到实物。 |
| `Vi har mottatt pakken din, og gjør den klar for veien videre.` | 扫描所列 Helthjem 场站已收到包裹，正在准备发往下一程。 |
| `Pakken er under transport.` | 运输中：场站或分拣机扫描。 |
| `Planlagt levering natt til 8. oktober!` | 已排入指向该日期清晨的夜间派送班次，此时尚未交给派送员，会在当晚出发。 |
| `Budet fikk ikke med seg pakken din ut i natt.` | 夜间派送员当晚未能带上你的包裹，将等待后续班次。 |
| `Pakken er levert på dørmatten din!` | 已放在你的门垫上。 |
| `Pakken er levert i postkassen din!` | 已投进你的信箱。 |
| `På vei til hentested`、`Leveres til hentested` | 改送至取件点，而非你家门口。 |
| `Klar til henting` | 已到达 Helthjem 页面所列取件点，等待自提。 |
| `Pakken er hentet` | 已从取件点取走。 |
| `Pakke ikke hentet` | 超期未取，退回网店。 |
| `Returneres` | 正在退回网店，或已退回。 |
| `Pakken er kansellert` | 运单已取消。 |

**地点看起来不对。** 在 `Vi har mottatt pakken din…` 和 `Pakken er under transport.` 中，地点是处理包裹的 Helthjem 场站或分拣机，而非你的地址。2023 年 Helthjem 在奥斯陆郊外 Vestby 运营自有包裹场站，企业登记册至今仍列有该分支机构，因此 Vestby 扫描表示分拣地，不代表收件目的地。

## Helthjem 派送：夜间班次、门垫与取件点

**谁来派送。** 2023 年 Helthjem 向网店销售包裹配送服务，并把包裹交由 Helthjem 网络内的报刊发行商每周六天派送；无法放在门口的大件包裹则交给 [PostNord](carrier:postnord)。

**夜间班次。** 上门派送前一天，Helthjem 会把包裹排入夜间班次并提示：`Planlagt levering natt til 8. oktober!` 表示在进入 10 月 8 日的那个夜间送出，此时尚未交给派送员。

**放置位置。** 放在门垫上（`Pakken er levert på dørmatten din!`）或信箱里（`Pakken er levert i postkassen din!`）。派送员通常会拍照记录放置位置，用 Vipps 登录 Helthjem 查询页即可查看；Peek 不展示照片。

**取件点（hentested）。** 2023 年 Helthjem 通过门店发放包裹，适用于大件、选择自提的收件人以及发行商不覆盖的区域。改送取件点的包裹会显示 `På vei til hentested`，Helthjem 会贴上带新单号的新面单，但用原单号仍能查到。到店可取时状态变为 `Klar til henting`，Helthjem 网站会写明取件点及地址。逾期未取则出现 `Pakke ikke hentet` 并退回网店。

**PostNord 包裹。** 当 Helthjem 把包裹标为 PostNord 产品时，其查询页会凭货件号引导你前往 PostNord 查询。

**经 4PX 从中国发出的包裹。** 4PX 历史记录中的 `Parcel arrival notified` 就是 4PX 交接后以英文转达的 Helthjem 网店预报通知。

## Helthjem 包裹延误、丢失或破损

**没有更新。** 排入夜间班次或出现 `Budet fikk ikke med seg pakken din ut i natt.` 后，包裹正在等待夜间班次。如果多天没动静，请问商家，并参见[物流为什么停止更新](guide:tracking-not-updating)（英文）。

**显示已签收但没收到。** 最后一条扫描会写明放在门垫还是信箱。如有投递照片请先在 Helthjem 网站查看，检查这两处并询问同住人；仍找不到请联系商家，详见[显示已签收但未收到](guide:delivered-not-received)（英文）。

**丢失、破损或延误。** 商家才是 Helthjem 的合同客户，请先找商家。挪威消费者委员会（Forbrukerrådet）说明，网购商品未送达时应先联系卖家；若是挪威网店，后续可提交消费者管理局（Forbrukertilsynet）调解。使用信用卡付款且未收到所购商品时，你依法有权向发卡银行申请退款。参见[包裹丢失](guide:lost-parcel)（英文）。

**退回或取消。** 出现 `Pakke ikke hentet`、`Returneres` 或 `Pakken er kansellert` 后，请联系商家办理退款或补发。

## Helthjem 客服与联系方式

可用挪威语致电 Helthjem：400 64 009（挪威时间周一至周五 8:00–16:00），或使用 [helthjem.no/kontakt-oss](https://helthjem.no/kontakt-oss) 上的在线聊天：人工客服周一至周五 8:00–16:00、周六 8:00–13:00，聊天机器人全天在线。联系前请备好运单号或取件码。在派送前连续四天没有新扫描时，Peek 的提示会以“向 Helthjem 寻求帮助”链接到该页面。涉及订单本身、退款或理赔，请联系向 Helthjem 下单的商家。

> Helthjem 声明绝不会通过短信或邮件索要银行卡信息，收到你的包裹后也不会再加收费用。挪威通信管理局（Nkom）提醒警惕短信里的所有链接，即使你正好在等包裹通知：这类链接往往指向索要银行卡信息的假页面，自称挪威公司但域名不以 `.no` 结尾的链接尤其要小心。警方建议自行搜索网站访问，不要点击短信链接。更多见[快递诈骗短信识别](guide:delivery-scam-texts)（英文）。

## 用 Peek 跟踪 Helthjem 包裹

对于以 `37072476` 开头的 18 位数字（或前面加 `00` 的 20 位数字），只要校验位正确，[Peek](/) 会立刻识别为 Helthjem。其他以 `370` 或 `373` 开头的 18 位数字可能是 Bring 的：GS1 校验位有效时 Peek 会询问 Bring（`373` 同时问 Matkahuolto），多家查到时由你选择。Helthjem 的 17 位货件号及其他 20 位条码需要点“更换”选择，或直接粘贴 Helthjem 查询页链接。

Peek 会显示当前状态、每次扫描的地点（包括 Helthjem 网站隐藏的分拣机扫描）、签收时间、寄件网店，以及待取或已取时的取件点名称。当 Helthjem 为取件点重新贴标时，Peek 也会显示新面单号。状态保留 Helthjem 的挪威语原文，扫描时间与 Helthjem 一致。当 Helthjem 排入夜间班次时，Peek 会把 `Planlagt levering natt til …` 中的日期显示为预计送达日。Helthjem 网站上的其他预计日期、取件点地址、照片和邮编会被略去。

当 Helthjem 将包裹标为由 PostNord 派送时，卡片会显示“由 PostNord 派送”，Peek 也会凭货件号继续在 PostNord 跟进；在 PostNord 仅收到预报、尚无自身扫描期间，卡片显示“PostNord 已收到预报，尚未收到包裹”。当你打开包裹页，或在派送当天开启通知时，Peek 最多每 10 分钟查询一次；在 Helthjem（或交接后的 PostNord）扫描包裹进入派送的当天，只要该承运商自己的查件系统正常响应，自奥斯陆时间早上 6 点起每 2 分钟查询一次（仅通过物流查询服务时，每小时一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次）。其余时间，以及连续两天无新动态（在“已生成面单”或“已揽收”状态下为 12 小时）后改为每小时查询一次，在“已生成面单”下连续七天无新动态后改为每 6 小时一次。派送当天如果连续几小时没有新动态，Peek 会降低检查频率。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。Peek 可以在状态变化时通知你，但无法替你联系 Helthjem。

## 关于 Helthjem 物流查询的常见问题

### Helthjem 是正规公司吗？

是的。Helthjem Netthandel AS 是在奥斯陆注册的邮政与快递公司；挪威媒体集团 Polaris Media 在其 2025 年股东大会上披露持有该公司 34% 的股份。2023 年其包裹由自 2015 年起启用 Helthjem 品牌的报刊发行商承运。但请警惕冒用其名义索要银行卡信息的短信链接。

### Helthjem 几点派送？

送货上门可能安排在夜间班次。Helthjem 排入班次时，前一天物流会显示 `Planlagt levering natt til …` 并标明次日清晨的日期，Peek 会将该日期显示为预计送达日。

### “Budet fikk ikke med seg pakken din ut i natt”是什么意思？

意思是夜间派送员当晚没能带上你的包裹。包裹仍在 Helthjem 处，等待后续夜间班次派送。

### 为什么 Helthjem 查不到我的运单号？

可能是 Helthjem 没有这个单号、不再保留该记录，或单号属于其他快递：Bring 的单号也以 `370` 或 `373` 开头。请核对数字、试试 Bring，或问商家发的是哪家快递。

### 怎么联系 Helthjem？

致电 400 64 009（挪威时间周一至周五 8:00–16:00），或使用 [helthjem.no/kontakt-oss](https://helthjem.no/kontakt-oss) 上的在线聊天。退款和理赔请联系发货的网店。

:::sources
- [Brønnøysund Register Centre: Helthjem Netthandel AS](https://virksomhet.brreg.no/nb/oppslag/enheter/914919010) – 奥斯陆注册、邮政与快递业务
- [Brønnøysund Register Centre: Helthjem Netthandel AS avd Vestby](https://virksomhet.brreg.no/nb/oppslag/underenheter/925669946) – Vestby 站点
- [Konkurransetilsynet: Schibsted Delivery's notice of its acquisition of Amedia Distribusjon (23 October 2023)](https://konkurransetilsynet.no/wp-content/uploads/2023/10/2023_0474-1-OFF-Schibsted-Delivery-AS-Amedia-Distribusjon-AS-1.pdf) – 2015 年起 Helthjem 网络、每周六天派送、网店配送、PostNord 承运大件、门店自提、Vestby 场站
- [Polaris Media: Annual general meeting 2025](https://www.polarismedia.no/wp-content/uploads/2025/05/Presentasjon-ordin%C3%A6r-generalforsamling-2025-1.pdf) – 持有 Helthjem Netthandel 34% 股份
- [Forbrukerrådet: Netthandel](https://www.forbrukerradet.no/forside/okonomi-og-betaling/netthandel-misfornoyd/) – 先联系卖家、调解、信用卡拒付退款
- [Nkom: Slik kan du avsløre SMS-svindel](https://nkom.no/aktuelt/slik-kan-du-avslore-sms-svindel) – 包裹短信链接、假银行卡页面、.no 域名
- [Politiet: Beskytt deg mot svindel og ID-tyveri](https://www.politiet.no/rad/beskytt-deg-mot-svindel-og-id-tyveri) – 自行搜索访问其网站
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 单号格式、Helthjem 查询与帮助页、十二种状态与文案、夜间班次、取件点与新面单、PostNord、4PX、其网站展示与 Peek 读取范围
:::
