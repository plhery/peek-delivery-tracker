---
title: China Post sledenje: številka, statusi in kdo dostavlja
description: Sledite paketu China Post ali EMS s končnico CN: vrste številk UPU S10 (L, R, C, E, U), prevod kitajskih skenov, lokalna pošta in 11183/11185.
slug: china-post-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

Sledite paketu China Post ali EMS, ki se konča s `CN` (dve črki, devet števk in `CN`, mednarodni poštni format UPU S10), na ems.com.cn ali v polju zgoraj. Ker UPU dovoljuje eno številko S10 na pošiljko, ga po odhodu iz Kitajske pod isto številko dostavi vaša nacionalna pošta — USPS v ZDA, Royal Mail ali Parcelforce v Združenem kraljestvu, An Post na Irskem, Canada Post v Kanadi ali Australia Post v Avstraliji; za uradne poizvedbe China Post zahteva, da pošiljatelj zaprosi na svoji lokalni pošti (liniji China Post: 8610 11183 za EMS, 8610 11185 za Postal Business).

## Sledilna številka China Post: kako je videti

Številka China Post ima dve črki, devet števk in `CN`: mednarodni poštni format, ki ga določa Svetovna poštna zveza (UPU). Prva črka pove, za kakšno pošiljko gre. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `LT000000005CN` | L: sledeni mali paket (pisemska pošiljka). |
| `RR000000005CN` | R: priporočena pisemska pošiljka. |
| `CP000000005CN` | C: paket. |
| `EA000000005CN` | E: EMS, hitra storitev China Post. |
| `UA000000005CN` | U: mali paket z blagom »without customer-oriented tracking«, po besedah UPU. Ne računajte na skene v vaši državi. |
| `ZS12345678501` | ZS, ZC ali ZA in 11 števk: nanje prav tako odgovarja sledenje China Post. |
| `LP12345678901234` | Ni China Post: logistična referenca [Cainiao](carrier:cainiao) (AliExpress). |
| `YT1234567890123456` | Ni China Post, temveč [YunExpress](carrier:yunexpress). |

Zadnja od devetih števk je kontrolna števka, zato zatipkana števka skoraj vedno naredi številko neveljavno. UPU dovoljuje le eno tako številko na pošiljko, zato ista številka deluje na strani vaše pošte takoj, ko paket prispe v vašo državo.

Pri nekaterih pošiljkah sledenje China Post zahteva zadnje štiri števke kontaktne telefonske številke na pošiljki.

## Razlaga statusov sledenja China Post

China Post piše svoje skene v kitajščini. Imena krajev so v oklepajih, tukaj prikazanih kot `【…】`: kitajski sortirni urad ali, v tujini, ime države v kitajščini, na primer `【英国】` za Združeno kraljestvo ali `【美国】` za ZDA. Po vrstnem redu, kot jih paket sreča:

| China Post zapiše | Kaj pomeni za vas |
| --- | --- |
| `已揽收` | Sprejeto: China Post ima paket. |
| `邮件到达【…】` | Prispel je na poštni urad ali v sortirni center China Post. |
| `邮件离开【…】，正在发往下一站` | Zapustil je ta urad proti naslednji postaji. |
| `【…】退回，备注:安检退回` | Sortirni center ga je vrnil na varnostnem pregledu in ga obravnava pred nadaljnjim pošiljanjem; ne vrača se pošiljatelju. Peek prikaže »Needs attention«. |
| `送交出口海关` | Predložen kitajski izvozni carini. |
| `出口海关/留存待验` | Izvozna carina ga zadržuje za pregled. |
| `出口海关/放行` | Izvozna carina ga je sprostila. |
| `【…】已出口直封` | Zaprt v izvozni zaključek na enem od kitajskih mednarodnih izmenjalnih uradov. |
| `已交承运商运输` | Izročen prevozniku za prevoz. |
| `航空公司接收`, `航空公司启运` | Letalska družba ga je sprejela, nato pa poletela z njim. |
| `飞机进港` | Let je pristal. |
| `到达寄达地处理中心` | Prispel je v obdelovalni center v vaši državi. |
| `送交境外进口海关` | Predložen carini v vaši državi. |
| `境外进口海关留存待验` | Tamkajšnja carina ga zadržuje za pregled. |
| `寄达地海关允许进口` | Carina ga je spustila v državo. |
| `离开【…】处理中心` | Zapustil je ta center. |
| `已到达【…】投递局` | Prispel je na vaš dostavni urad. |
| `【…】安排投递`, `邮件正在派送中` | V dostavi. |
| `已试投/投递失败` | Vaša pošta ga je poskusila dostaviti in ni uspela. |
| `【…】已妥投`, `已签收` | Dostavljeno. |
| `已退回` | Vrnjeno pošiljatelju. |

Zadnji skeni prihajajo od pošte vaše države, posreduje pa jih China Post, včasih šele po dostavi. Lastno sledenje vaše pošte z isto številko ima zadnji del poti iz prve roke.

## Kdo dostavlja pakete China Post v vaši državi

China Post pošlje paket z letalom; v vaši državi ga prevzame nacionalna pošta, skozi carino do vaših vrat:

- **Združene države**: [USPS](carrier:usps).
- **Združeno kraljestvo**: [Royal Mail](carrier:royal-mail). Pelje paket skozi britansko carino in vam sporoči, če je treba plačati DDV ali carino. Številke EMS (ki se začnejo z E) gredo namesto tega k [Parcelforce](carrier:parcelforce), britanskemu operaterju EMS.
- **Irska**: [An Post](carrier:an-post). Od 1. novembra 2026 EU dodaja pristojbino za obdelavo 2 € na vrsto izdelka; če je trgovina ni zaračunala na blagajni, jo An Post zahteva skupaj s carino in morebitnim DDV pred dostavo.
- **Kanada**: [Canada Post](carrier:canada-post). Poiščite številko v njenem orodju Track; če se ne prikaže nič, vas Canada Post prosi, naj pošiljatelj sproži poizvedbo pri pošti svoje države.
- **Avstralija**: [Australia Post](carrier:australia-post). Navaja, da je sledenje pošiljkam iz tujine odvisno od storitve, uporabljene v državi odpreme, ter da carina lahko traja do 15 dni.

Poskusi dostave, obvestila in rok hrambe paketa na pošti sledijo pravilom vaše pošte; glejte njeno stran in [neuspela dostava](guide:missed-delivery). Paket, ki ostane [neprevzet](guide:uncollected-parcel), se vrne pošiljatelju. Carine, davki in pristojbine za obdelavo za pakete iz tujine so v [paketi, zadržani na carini](guide:customs).

## Sledenje China Post se ne posodablja, paket je izgubljen ali vrnjen

**Še ni skenov.** China Post ne pokaže ničesar, dokler paketa ne skenira; pred tem je trgovina izdelala le nalepko. Vprašajte trgovino, kdaj je paket predala. Peek medtem prikazuje »Waiting for China Post«. Če China Post tudi dva dni pozneje ne pokaže ničesar za številko in zanjo ni odgovorilo nič drugega, Peek prikaže »After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.«

**Tišina po odhodu iz Kitajske.** Med letom in prvim skenom vaše pošte lahko minejo dnevi brez novic. Preverite sledenje lastne pošte z isto številko. Številka, ki se začne z U, morda nikoli ne dobi skenov v vaši državi. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Dostavljeno, a ga ni.** Dostavo je opravila vaša pošta, zato začnite pri njenem sledenju in dokazilu o dostavi, nato pri trgovini. Glejte [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Izgubljeno ali poškodovano.** China Post navaja, da »for formal inquiry of all international items, the sender shall go to local post office«. USPS, Canada Post in Australia Post prejemnike prav tako napotijo na pošiljatelja, ki se obrne na pošto v državi odpreme. Zato obvestite trgovino ali tržnico in zahtevajte vračilo kupnine ali nov paket; glejte [izgubljeni paketi](guide:lost-parcel).

**Vrnjeno.** `已退回` pomeni, da gre paket nazaj k pošiljatelju. Vprašajte trgovino, kaj bo storila; glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka China Post in podpora strankam

Po podatkih z angleške strani China Post z dne 10. novembra 2026 sta navedeni naslednji liniji:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post ne pove, katere jezike govorijo. Uradna poizvedba mora priti od pošiljatelja, zato je trgovina hitrejša. Za dostavo, ponovno dostavo ali carino stopite v stik s svojo pošto.

## Sledenje paketu China Post s Peekom

[Peek](/) takoj prepozna dve črki, devet števk in `CN` kot China Post, ko je kontrolna števka pravilna, razen če se začne z YY: to so številke YYpost. Pri napačni kontrolni števki je Peek ne šteje za China Post, in če izberete China Post, sporoči, da China Post »doesn’t issue numbers like this one«: preverite številko v e-pošti trgovine. Številka ZS, ZC ali ZA z 11 števkami se prav tako takoj prepozna kot China Post. Vseeno prilepite katerokoli drugo številko: Peek spremlja več kot 5.500 prevoznikov. Če izbere napačnega prevoznika, izberite China Post z gumbom »Change«.

Peek bere lastno sledenje China Post. Ko China Post zahteva števke telefonske številke, Peek namesto tega poskusi javni predogled na ems.com.cn; Peek vas nikoli ne prosi zanje. Če tudi predogled zavrne in nobena sledilna storitev nima paketa, Peek pove, da je potrebnih več informacij: poiščite številko na strani China Post s štirimi števkami. China Post obiskovalcem pokaže le svoje tri najnovejše skene, zato Peek doda datum sprejema, ko ga China Post poda, in vzame popolnejšo zgodovino iz sledilnih storitev, ko jo katera ima.

Prikazuje status, zgodovino z uradom vsakega skena (urad, zapisan v kitajščini, poimenovan po svojem mestu ali tako, kot je zapisan, kjer ga Peek ne more umestiti) in ciljno državo. Skeni se prikažejo v angleščini, kjer Peek pozna besedilo China Post, sicer v kitajščini. China Post svoje lastne skene časovno beleži po kitajskem času, tudi prihod v vašo državo; poznejši skeni, ki jih kopira od vaše nacionalne pošte, običajno ohranijo lokalni čas te pošte. Peek prikaže vsak sken v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in imenom časovnega pasu. China Post ne daje pričakovanega datuma dostave, teže ali prevzemnega mesta, Peek pa izpusti ime storitve, kontakte, podatke pošiljatelja in prejemnika, imena in telefonske številke kurirjev ter koordinate zemljevida.

Za številko, ki se konča s `CN`, takoj ko China Post imenuje vašo državo, Peek z isto številko vpraša tudi vašo nacionalno pošto (USPS, Royal Mail, An Post, Canada Post ali Australia Post; Parcelforce za številke EMS v Združeno kraljestvo) in preklopi nanjo, ko pokaže sveže skene, pri čemer ohrani zgodovino China Post. Če China Post ne imenuje nobene države, se Peek ravna po vaši: v aplikacijah za iPhone in Android po regiji, nastavljeni v telefonu; na peektracker.com po državi, iz katere ste dodali paket.

Peek preverja China Post vsako uro, tudi med dostavo, ročna osvežitev pa čaka enako dolgo (samo prek storitev sledenja vsako uro in po mirnem dnevu vsake 3 ure); po sedmih dneh brez novosti pri »Label created« preverja vsakih 6 ur. Ko dostavo prevzame vaša pošta, Peek sledi ritmu prevoznika, ki paket dostavlja. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Peek vas lahko obvešča za »Every scan«, »Important steps« ali »Delivery only«. Namesto vas ne more stopiti v stik s China Post, vašo pošto ali trgovino.

## Vprašanja o sledenju China Post

### Kje je moj paket China Post?

Preverite zadnji sken: kitajski sortirni urad v oklepajih (`【…】`) pomeni, da je še na Kitajskem; ko se pojavi `到达寄达地处理中心`, je prispel v vašo državo in isti številki `CN` lahko sledite na strani vaše nacionalne pošte.

### Zakaj se moje sledenje China Post ne posodablja?

Sledenje običajno zastane med mednarodnim letom ali uvozno carino med izvoznim skenom China Post in prvim skenom vaše nacionalne pošte. Upoštevajte, da so številke, ki se začnejo z `U` (`UA…CN`), mali paketi UPU brez sledenja za stranke in v tujini morda nimajo skenov.

### Kako dolgo traja dostava s China Post?

Roki dostave so odvisni od izbrane storitve (hitra EMS proti običajni pisemski pošiljki ali paketu) in ciljne države, zato sledite oceni, prikazani pri naročilu v trgovini ali na tržnici.

### Kaj pomeni 已妥投 pri sledenju China Post?

Pomeni dostavljeno (na primer `【英国】已妥投` = dostavljeno v Združenem kraljestvu). Ker je končno dostavo opravila vaša lokalna nacionalna pošta, najprej preverite njeno sledenje in dokazilo o dostavi, če ni prišlo nič: glejte [dostavljeno, a ne prejeto](guide:delivered-not-received).

### Kdo dostavlja pakete China Post v ZDA, Združenem kraljestvu, na Irskem, v Kanadi ali Avstraliji?

Vaša nacionalna pošta pod popolnoma isto številko `CN`: USPS v ZDA, Royal Mail v Združenem kraljestvu (Parcelforce za `E…CN` EMS pošiljke), An Post na Irskem, Canada Post v Kanadi in Australia Post v Avstraliji.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – državna nacionalna pošta
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – blagovna znamka EMS
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – sledilne strani, uradne poizvedbe pošiljatelja
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – številki za Logistics and EMS in Postal Business
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – oblika številke, črke storitev, serija U brez sledenja, ena številka na pošiljko
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail vodi blago skozi britansko carino in sporoči, ali je treba plačati DDV ali carino
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € na vrsto izdelka od 1. novembra 2026, plačano na blagajni ali poštni službi pred dostavo
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – paketi za Kanado, pošiljatelj razišče, roki
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – sledenje odvisno od storitve v državi odpreme
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – do 15 dni
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – pošiljke iz tujine: poizvedba prek pošte pošiljatelja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – besedila skenov China Post, preverjanje telefonskih števk, javni predogled v brskalniku in kaj prikazuje Peek
:::
