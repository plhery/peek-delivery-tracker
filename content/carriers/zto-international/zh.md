---
title: 中通国际（ZTO International）查询：771 单号与状态
description: 查询中通国际（ZTO Global）发往东南亚或进口中国包裹：771 开头 14 位单号、中英文状态含义、清关身份证与各国客服电话。
slug: zto-international-tracking
published: 2026-11-27
updated: 2026-12-24
---

中通国际（ZTO International，英文自称 ZTO Global Logistics）是中国快递企业中通快递旗下的国际业务板块，同时经营双向跨境运输：既从中国发往东南亚（在当地运营自有派送公司），也从海外仓发运进口至中国。你可以在 [中通国际移动端查询页](https://m.ztoglobal.com/?path=Search&lang=en)或上方输入框查询，同一单号通常会全程跟踪至送达。

## 中通国际单号是什么格式的

中通国际运单号为 `771` 后接 11 位数字（共 14 位）。以下以虚构数字举例：

| 单号 | 含义 |
| --- | --- |
| `77148291736542` | `771` 加 11 位数字：中通国际运单号。 |
| `73482917365428` | 以 7 开头但并非 `771` 的 14 位数字：不是中通国际，中国境内中通快递（ZTO Express）单号常呈此类格式。 |

仅凭 14 位数字无法确定一定属于中通国际：中通快递、DPD 等快递公司同样使用 14 位单号。找不到单号？请参阅[如何查找快递单号](guide:find-tracking-number)（英文）。如果你手上只有该包裹的前序单号，中通国际查询页会据此找到对应运单并给出 `771` 单号，在 Peek 中使用该 `771` 单号查询即可。

## 中通国际物流状态含义

每条扫描通常同时包含中文记录和英文记录，Peek 展示英文版。

**从中国发出的包裹。** 出口清关之后的记录来自中通柬埔寨派送网络：

| 中通显示状态 | Peek 显示 | 对你的含义 |
| --- | --- | --- |
| `The order has been reviewed` | 已生成面单 | 订单已审核建单，中通尚未拿到实物包裹。 |
| `Receipt has been scanned` | 已揽收 | 中通国际广州仓已扫描收件。 |
| `Package is clearing customs at the China port` | 清关中 | 正在中国口岸办理出口清关。 |
| `The shipment is loaded at … and is being sent to …` | 运输中 | 已在仓库或中通枢纽装车发往下一站。 |
| `The parcel has arrived at …` | 运输中 | 已抵达目的国的中通枢纽或网点。 |
| `The parcel has been scanned` | 派送中 | 中通派送员已扫描出库派送。 |
| `Dispatch Signed for` | 已签收 | 已签收。 |

发往欧洲的包裹上，中通查询页会转发部分当地快递公司的扫描：`Express shipment / transshipment`（运输中：已转运交接）、`clearance completed, customs`（运输中：目的国清关完成）以及 `Parcel with exceptions`（需要留意：派送环节后出现异常，具体原因未在文中写明）。

**发往中国境内的进口包裹：**

| 中通显示状态 | Peek 显示 | 对你的含义 |
| --- | --- | --- |
| `Parcel entered the warehouse` | 已揽收 | 已入库中通海外仓（如美国、日本、韩国或中国香港仓）。 |
| `Packed into shipping bag`、`Parcel left the warehouse`、`Flight take off`、`Flight arrived`、`Ship departure`、`Ship arrived` | 运输中 | 已装袋出库，正通过空运或海运发往中国。 |
| `Line-haul has departed`、`Line-haul has arrived` | 运输中 | 正通过陆运干线从香港运往中国内地海关监管仓。 |
| `Pick up for custom clearance`、`Import customs in progress.` | 清关中 | 正在办理中国进口清关。 |
| `Customs inspection` | 清关中 | 被中国海关抽查检验。 |
| `clearance finish` | 运输中 | 清关放行，继续在中国境内转运。 |
| `Parcel scanned by site` | 已揽收 | 中通网点已扫描入站。 |
| `Departure from inward office of exchange.`、`Arrival at inward office of exchange.` | 运输中 | 并非海关环节：这是中通对离开或抵达其境内任意网点及分拨中心的固定英文表述。 |
| `Physical delivery scheduled.` | 派送中 | 快递员已安排派送。 |
| `Delivered` | 已签收 | 已签收或已取件。 |

部分中国境内包裹会出现两次 `Delivered`：第一次对应的中通中文轨迹说明由快递驿站或他人代收，Peek 会将其显示为“已代收”并归为“待取件”；第二次 `Delivered` 才是你凭驿站取件码实际取走签收。

## 中通国际东南亚派送与关税

中通官网亚洲页列出两个自营派送网络，均覆盖所在国全境：柬埔寨中通有近 400 家网点，老挝中通有 230 多家。据中通介绍，柬埔寨金边市内最快 3 小时送达，其他城市最快次日送达。该页未提及泰国、越南、新加坡或缅甸。若错过派送，参阅[错过快递派送](guide:missed-delivery)（英文）。

**关税。** 如海关要求缴纳关税或核实身份而你拒绝配合，根据中通国际用户协议，由此产生的损失由你自行承担。更多见[包裹卡在海关怎么办](guide:customs)（英文）。

## 进口发往中国：清关与身份证上传

跨境电商订单（海关监管代码 9610、1210）单票货值上限为人民币 5,000 元。个人行邮物品需要收件人身份证号码及正反面照片，免税额为人民币 50 元以内；中通网站设有专门的身份证上传页面。另有经香港邮政渠道发运的第三条路线，全程使用 EMS 单号，由[中国邮政（China Post）](carrier:china-post)追踪。

## 中通国际无记录、丢失或显示已签收未收到怎么办

**查无扫描。** 中通说明包裹须在仓库扫描入库后才可查询，未知单号在其查询页上完全不显示任何信息：请与寄件人核对单号。另见[物流长期不更新](guide:tracking-not-updating)（英文）和[从中国寄出的包裹查询](guide:tracking-from-china)（英文）。

**丢失或破损。** 中通国际用户协议未规定固定赔偿金额，具体由中通与使用其服务的客户协商确定。如轨迹显示已签收而你并未收到包裹，自签收日起 3 个工作日后，中通不再接受索赔。请尽快联系商家，另见[包裹丢失](guide:lost-parcel)（英文）。

**显示已签收但未收到。** 中国境内包裹的中通中文轨迹会写明网点及代签人（例如家人或驿站）。根据中国内地《快递市场管理办法》，未经收件人同意不得擅自将快件投递至智能快件箱或快递服务站；如向企业投诉后未在规定时限内得到满意处理，可向邮政管理部门申诉。另见[显示已签收但未收到](guide:delivered-not-received)（英文）。

## 中通国际客服电话与联系方式

中通国际公布的联系方式：

- **中国内地：** 95311（语音提示后按指引转接国际件查询），商务热线 021-59804505，服务时间为周一至周日北京时间 8:30 至 17:30。
- **柬埔寨：** [柬埔寨中通](https://kh.zto.com/kh/contents/82/615.html) 066666088 或 0236715000，服务时间为柬埔寨时间 8:30 至 17:30。
- **老挝：** [老挝中通](https://laos.zto.com/la/contents/119/781.html) 020-52452001 或 020-76596666。
- **韩国（发往中国包裹）：** 服务热线 010-5729-1681。

www.ztoglobal.com 页脚还提供“Online Customer Service”在线客服入口。

## 使用 Peek 追踪中通国际包裹

直接将单号粘贴到 [Peek](/)（它跟踪 5,500 多家快递公司）。面对同格式单号时，Peek 会优先询问中通国际，查到后即显示“ZTO International 有这个包裹的记录。”若这些快递公司均未查到，Peek 会继续询问追踪服务，并可能显示“物流查询服务暂未找到。添加后 Peek 会继续查询。”如果实际上是中国国内中通快递（ZTO Express）包裹，请点击“更换”并在“符合这个单号”下选择 ZTO Express。带有 `inputNo=` 的 m.ztoglobal.com 链接也会让 Peek 识别出中通国际。

Peek 读取中通国际自己的查询页：每条记录的地点取自中通中文轨迹，可识别地名时显示为城镇名，否则保留中通中文原文。中通所有扫描时间戳（包括境外扫描）均按中国时间记录（比泰国、越南、柬埔寨和老挝快 1 小时），Peek 会将其全部换算为你设备的本地时区显示。Peek 不显示预计送达日期、重量或签收证明，全程跟踪 `771` 单号而不切换第二家快递公司。

当你打开包裹页面或在派送日开启通知时，只要中通自己的查询页正常响应，Peek 最高每 10 分钟检查一次，出库派送当天自北京时间早上 6 点起每 2 分钟检查一次（仅通过物流查询服务时，每小时一次，静默一天后每 3 小时一次，派送当天最高每 15 分钟一次）；其余时间每小时一次。连续两天无新动态后（处于“已生成面单”或“已揽收”状态时为 12 小时）改为每小时一次；停留在“已生成面单”七天无新动态后每 6 小时一次。如果该包裹已关闭通知，且过去一小时内无人打开 Peek 或该包裹的链接，Peek 会改为每 6 小时检查一次，即使正在派送中也是如此。通知可选“每次扫描”、“重要环节”或“仅派送当天”。Peek 无法代你上传身份证、缴纳税费或联系中通与商家。

## 中通国际快递查询常见问题

### 中通国际（ZTO International）正规吗？

正规。它成立于 2014 年，是中通快递（2016 年在纽约上市、2020 年在香港上市）的国际业务板块，并在柬埔寨和老挝设有自营派送网络。

### 中通国际一般需要几天送到？

中通出口页按产品列出时效，均以工作日计。电商小包：英国和法国 6 至 9 天，德国 7 至 10 天，美国 6 至 15 天，加拿大 10 至 15 天，澳大利亚 4 至 7 天。集运包裹：广州仓发往越南 5 至 9 天、泰国 8 至 11 天、柬埔寨和老挝 9 至 11 天；深圳仓发往新加坡 5 至 8 天。追踪系统不提供预计送达日期，请以发货商家给出的预计时效为准。

### “Departure from inward office of exchange” 是什么意思？

表示包裹已离开中通某一网点或分拨中心。它并非海关节点：中通在英文轨迹中将旗下网点发件统一写成此句，到站统一写成 `Arrival at inward office of exchange.`。

### 中通国际的客服电话是多少？

中国内地请拨打 95311，听语音提示后转接国际件查询；柬埔寨、老挝及韩国的号码均列于上方联系方式部分。

:::sources
- [ZTO Global Logistics: Home](https://www.ztoglobal.com/) – ZTO Express 的国际业务窗口、2014 年成立
- [ZTO Global Logistics: About Us](https://www.ztoglobal.com/#/en/cn/about/aboutUs) – ZTO Express 的国际业务窗口、纽约与香港上市
- [ZTO Global Logistics: Business in Southeast Asia](https://www.ztoglobal.com/#/en/cn/product/outLocal/asia), [ZTO Cambodia: 联系我们](https://kh.zto.com/kh/contents/82/615.html), [ZTO Laos: 联系我们](https://laos.zto.com/la/contents/119/781.html) – 柬埔寨与老挝派送网络及电话、韩国服务热线；95311
- [ZTO Global Logistics: Export](https://www.ztoglobal.com/#/en/cn/product/crossBorder/export) – 各产品发往各国的时效（工作日）
- [ZTO Global Logistics: Import](https://www.ztoglobal.com/#/en/cn/product/crossBorder/import) – 9610 与 1210、个人物品与身份证、免税额度、EMS 渠道
- [ZTO Global Logistics: Warehousing](https://www.ztoglobal.com/#/en/cn/product/crossBorder/store) – 中国内地、香港及海外仓库
- [ZTO Global Logistics: 中通国际用户注册服务协议](https://www.ztoglobal.com/#/zh/cn/policy-detail/service) – 2026 年 9 月 29 日版本：海关配合、索赔、赔偿
- [ZTO Global Logistics: Upload the information for custom clearance](https://www.ztoglobal.com/#/en/cn/sendServe/customClearance/uploadIDCard) – 清关身份证上传
- [ZTO Global Logistics: Complaints & Suggestions](https://www.ztoglobal.com/#/en/cn/policy/suggest) – 95311、商务热线、服务时间
- [ZTO: Express Tracking](https://m.ztoglobal.com/?path=Search&lang=en) – 手机版查询页
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – 快递柜与驿站、申诉
- [Universal Parcel Scraper: ZTO International](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto-international) – 单号格式、早期单号、扫描文案及阶段、北京时间、Peek 保留的内容
:::
