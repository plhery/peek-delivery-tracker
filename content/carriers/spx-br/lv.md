---
title: SPX Express Brazīlija izsekošana: Shopee un statusi
description: Izsekojiet SPX Express (Shopee Xpress) sūtījumu Brazīlijā: BR numuri, statusi portugāļu valodā, 3 piegādes mēģinājumi, Agência Shopee un atmaksas.
slug: spx-express-brazil-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) ir pašas Shopee loģistikas tīkls Brazīlijā, kas piegādā Entrega Padrão pasūtījumus līdz Jūsu durvīm (līdz 3 mēģinājumiem) vai uz Agência Shopee saņemšanas punktu (glabā 7 darba dienas). Izsekojiet savu `BR` izsekošanas numuru Shopee lietotnē („Eu“ > „Minhas Compras“ > „Status de Envio“), vietnē spx.com.br vai ielīmējot to augstāk esošajā laukā.

## SPX Express izsekošanas numurs: kur to atrast

Shopee lietotnē dodieties uz „Eu“ (Es) > „Minhas Compras“ (Mani pirkumi), izvēlieties pasūtījumu sadaļā „A Caminho“ (Ceļā; dažos Shopee rakstos to sauc par „A Receber“, Saņemšanai), tad pieskarieties „Status de Envio“ (sūtījuma statuss), lai redzētu katru atjauninājumu. Shopee pievieno izsekošanas numuru tur automātiski, tiklīdz tas izveidots, kopā ar paredzamo piegādes datumu.

Šīs ir formas, ko pazīst Peek (cipari izdomāti):

| Forma | Kas tas ir |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 cipari un pēdējais cipars. |
| `BR482910573649X` | SPX Express: `BR`, 12 cipari un pēdējais burts. |
| `BR482910573649XSPXLM48291057` | SPX Express: tāds numurs, kam seko `SPXLM` un 8 cipari, kā uz tirgus platformas etiķetes. |
| `EA482910576BR` | Divi burti, deviņi cipari un `BR`: [Correios](carrier:correios-br) kods, nevis SPX. |

Pasūtījuma ID („ID do pedido“) nav izsekošanas numurs, taču Shopee to var pieprasīt, kad sazināties ar klientu apkalpošanu.

Ne katrs Shopee pasūtījums ceļo ar SPX. Shopee uzskaita Entrega Padrão (Shopee Xpress), Entrega Correios, kuras kods darbojas arī Correios vietnē, un Entrega do Vendedor, kur pārdevējs piegādā un atjaunina statusu pats. Pasūtījumiem no ārzemēm Shopee min Correios, ar vietējo izsekošanas numuru lietotnē, vai savu partneri Anjun Courier. Tomēr pašas SPX izsekošanā ir rindas arī daļai paku no ārzemēm (zemāk).

## Ko nozīmē SPX izsekošanas statusi

SPX savu izsekošanu raksta portugāļu valodā; dažas rindas beidzas ar vietu aiz kola.

| SPX rinda | Ko tā nozīmē Jums | Peek rāda |
| --- | --- | --- |
| `Pedido em preparação` | „Pasūtījums tiek gatavots“: pārdevējs to sagatavo. | „Label created“ |
| `Pedido postado …` | „Pasūtījums nodots“: pārdevējs to atstāja nodošanas punktā (spx.com.br pievieno pilsētu); SPX to paņem no turienes. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Jūsu pasūtījums tika paņemts“: SPX to ir saņēmis. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Nonāca loģistikas centrā. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Izbrauca no loģistikas centra. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Tiek šķirots; SPX norāda gaidīt jaunus atjauninājumus līdz 1 dienas laikā. | „In transit“ |
| `Pedido em trânsito` | Ceļā starp centriem. Starp štatiem vai attālām pilsētām, saka Shopee, paka pavada dienas pārvadājumu kravas auto, un nākamā rinda parādās tikai pēc izkraušanas un noskenēšanas Jūsu štata izplatīšanas centrā. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Piegādes maršrutā uz Jūsu adresi tuvākajās stundās. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Piegādi tajā dienā nevarēja pabeigt; SPX saka, ka mēģinās vēlreiz Jūsu adresē, cik drīz vien varēs. Skatīt mēģinājumus zemāk. | „Delivery attempted“ |
| `Pedido entregue` | Piegādāts. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Dodas atpakaļ pie pārdevēja; garākā rinda pievieno tikai „lūdzu, uzgaidiet“. | Ceļā atpakaļ pie sūtītāja |
| `Pedido devolvido` | Atgriezts pārdevējam. | „Returned to sender“ |
| `Pedido descartado` | Pēc neveiksmīgas piegādes paka tika likvidēta: tā netika ne piegādāta, ne atgriezta pārdevējam. Jautājiet par to Shopee. | „Needs attention“ |

Dažas pakas tā vietā saņem pašas SPX piegādes autoparka rindas, kas sākas ar `Seu pacote`, tostarp `Seu pacote foi recebido pelo centro de triagem` (šķirošanas centrā), `Seu pacote foi recebido pelo centro de distribuição` (centrā, kas piegādā Jums), `Seu pacote está sendo entregue pelo entregador` (nodots piegādei, vispirms ar tā mezglu; atsevišķi, nosūtīts pasūtījuma izveides dienā, tiek lasīts kā ceļā) un `Seu pacote foi entregue` (piegādāts). Peek tām rāda tos pašus posmus, piemēram, „Out for delivery“.

**Pakas no ārzemēm.** Rindas, kas sākas ar `[China]`, ir skenēšanas Ķīnā, piemēram, `[China]O pedido foi liberado na alfândega de exportação` (izgāja eksporta muitu). Pēc tam nāk `Pedido chegou no Brasil` (ieradās Brazīlijā), `Pedido está na alfândega de importação` (Brazīlijas importa muitā), `Pedido em inspeção na alfândega de importação` (pārbaudē) un angļu valodā `Import Customs Cleared`: muita to atbrīvoja. Abām muitas rindām Peek rāda „At customs“, pēc tam atkal „In transit“ pēc `Import Customs Cleared`.

Viena rinda ir sliktas ziņas: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Muita noraidīja importu, un paka tiks atgriezta vai konfiscēta; Peek rāda „Needs attention“. Jautājiet Shopee: atmaksas pasūtījumiem no ārzemēm notiek ierastajā kārtībā (zemāk).

## SPX piegāde: mēģinājumi, atslēgvārds un Agência Shopee

**Termiņi.** Ne Jūs, ne pārdevējs nevarat rezervēt piegādes datumu vai laiku. Shopee norāda 1 līdz 25 darba dienas pasūtījumiem no pārdevējiem Brazīlijā, skaitot no paņemšanas, un parasti 30 līdz 50 kalendārās dienas starptautiskiem pasūtījumiem. Pasūtījuma lapā redzams Jūsu paredzamais datums.

**Mēģinājumi.** Shopee piegādes partneri veic 3 mēģinājumus, pirms pasūtījums dodas atpakaļ pārdevējam, un par neveiksmīgu piegādi nauda tiek atmaksāta automātiski. Adresi var mainīt tikai vienu reizi, pirms maksājums ir apstiprināts. Pēc tam Shopee risinājums ir ļaut mēģinājumiem beigties un saņemt atmaksu.

**Atslēgvārds (palavra-chave).** Daži pasūtījumi saņem nejaušu paroli, ko pasakāt šoferim pie durvīm; paku var saņemt tikai tas, kurš to zina. Tā atrodama pasūtījuma lapā, kā arī Shopee e-pastā un paziņojumā. Ja nebūsiet mājās, nododiet to uzticamai personai, piemēram, kaimiņam vai ēkas porteiro (dežurantam). Nekad neizpaudiet to, pirms paka ir Jūsu rokās, un atsakieties no piegādes uz citu vārdu vai adresi.

**Saņemšana Agência Shopee („Retire Fácil“).** Kur tā pieejama, izvēlieties to apmaksas brīdī sadaļā „Opção de Envio“ (piegādes iespēja) > „Ver mais“ (skatīt vairāk) > „Retire Fácil“ (ērta saņemšana); vēlāk nevar pārslēgties uz piegādi mājās. Kad paka ierodas, Shopee nosūta PIN kodu WhatsApp, e-pastā vai lietotnē, kur pasūtījuma lapā redzama arī pēdējā saņemšanas diena. Parādiet PIN kodu un izsekošanas numuru pie letes; ikviens ar abiem var saņemt Jūsu vietā. Jums ir 7 darba dienas, tad SPX paņem paku atpakaļ. Ja punkts īslaicīgi nav pieejams, Shopee tā vietā var piegādāt uz Jūsu noklusējuma adresi. [SPX karte](https://spx.com.br/service-point) atrod punktus: izvēlieties „Retirar um pacote“ (saņemt paku).

## Pakas no ārzemēm: Remessa Conforme un nodokļi

Receita Federal iekļauj Shopee starp veikaliem, kas sertificēti programmā Remessa Conforme (PRC). Sertificētā veikalā importa muita un ICMS nodoklis tiek samaksāti pie apmaksas. Pārbaudiet, vai nodokļi parādās apmaksas ekrānā: ja ne, Receita norāda, ka tie tiks iekasēti, pakai ierodoties, un Jūs zaudējat samazināto muitas likmi.

Likmes Receita lapā (atjaunināts 2026. gada 12. jūnijā):

- **Importa muita** sertificētā veikalā, pakai privātpersonai, deklarācijām, kas reģistrētas no 2026. gada 12. maija: 0 % līdz US$50 muitas vērtībai (preces, pārvadājums un apdrošināšana); virs US$50 — 60 %, no muitas atskaitot US$30 ekvivalentu.
- **ICMS**, štata nodoklis: pašlaik 17 % līdz 20 % atkarībā no štata, neatkarīgi no tā, vai veikals ir sertificēts.

Shopee norāda, ka nesakārtots CPF (nodokļu maksātāja numurs) var bloķēt starptautisku pirkumu, un importa nodokļi netiek atmaksāti. Ja muita aiztur pasūtījumu, ko piegādā Anjun Courier, Shopee lūdz maksājuma un cenas apliecinājumu, personu apliecinoša dokumenta kopiju un Receita vērtības veidlapu (RCV). Correios pakai pārbaudiet, vai Correios izsekošanā nav neizpildītu darbību; skatīt [Correios Brazil](carrier:correios-br). Receita nesūta maksājuma kvītis (boletos), nezvana un nesūta e-pastus šo nodokļu iekasēšanai.

## SPX paka neatjauninās, kavējas vai nav saņemta

**Dienām nav atjauninājumu.** Shopee saka, ka tas ir ierasti: izsekošana mainās tikai tad, kad paka tiek noskenēta jaunā centrā, tāpēc garie pārbraucieni starp štatiem, nedēļas nogales un rindas mezglos atstāj to nemainīgu. Arī maršruts, kas šķietami attālinās no Jums, ir daļa no plāna. Parasti vairāki posmi parādās vienlaikus, kad paka dodas piegādē. Skatīt [izsekošana neatjauninās](guide:tracking-not-updating).

**Numurs nedarbojas.** Paka, iespējams, vēl nav paņemta, vai numurs var būt kļūdains vai vēl nav sistēmā. Jautājiet pārdevējam Shopee tērzēšanā; Shopee saka, ka tas nenozīmē, ka paka ir pazudusi.

**Kavējas.** Pagaidiet, līdz paredzamais datums ir pagājis. Pēc tam varat pieprasīt atmaksu: „Eu“ > „A Caminho“ > pasūtījums > „Pedido de Reembolso“ (atmaksas pieprasījums), iemesls „Não recebi o pedido“ (Nesaņēmu pasūtījumu). Pārdevējam ir 2 dienas laika atbildēt, pretējā gadījumā atmaksa notiek automātiski. Shopee saka, ka lielākā daļa kavēto pasūtījumu pienāk 5 dienu laikā pēc paredzamā datuma.

**Piegādāts, bet nav saņemts.** Pārbaudiet pie kaimiņiem, ģimenes un ēkas reģistratūrā vai pie porteiro (dežuranta), tad pieprasiet atmaksu lietotnē: Entrega Padrão gadījumā 7 dienu laikā no piegādes. Shopee var lūgt pārvadātājam veikt izmeklēšanu („acareação“): ar Jums var sazināties WhatsApp vai e-pastā, vai šoferis var atgriezties. Vairāk ceļvedī [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Atgriezts.** Pēc `Pedido será devolvido ao vendedor` paka ir ceļā atpakaļ. Shopee automātiski atmaksā par neveiksmīgu piegādi; skatīt [atgriezts sūtītājam](guide:returned-to-sender).

## SPX Express kontakti: vērsieties caur Shopee

Shopee norāda, ka nevarat tieši sazināties ar pārvadātāju par izsekošanu vai piegādi: to kārto Shopee saskaņā ar Garantia Shopee (Shopee garantiju). Kā sasniegt Shopee:

- **Chat Shopee**: lietotnē „Eu“ > „Central de Ajuda“ (Palīdzības centrs), ritiniet līdz „Atendimento ao Cliente“ (Klientu apkalpošana) un izvēlieties „Chat Shopee“. Pirmdien–piektdien 8:00–22:00, brīvdienās 8:00–20:00 pēc Brazīlijas laika.
- **Pieprasījuma veidlapa**: jebkurā laikā no [klientu apkalpošanas darba laika lapas](https://help.shopee.com.br/portal/4/article/141507). Sagatavojiet pasūtījuma ID.
- **Šoferis ar nepieņemamu uzvedību**, piemēram, pieprasot papildu naudu: ziņojiet par to caur Chat Shopee.
- **Joprojām neatrisināts?** Shopee Brasil ir valdības sūdzību platformā [consumidor.gov.br](https://www.consumidor.gov.br). Uzņēmumi tur apņemas atbildēt 10 dienu laikā. Nepieciešams sudraba vai zelta līmeņa gov.br konts.

> Shopee ar Jums sazinās tikai pa oficiāliem kanāliem, piemēram, lietotni, verificētiem sociālo tīklu kontiem vai e-pastiem, kas beidzas ar shopee.com. Piegāde vienmēr tiek apmaksāta lietotnē: ziņa, kas lūdz maksāt par piegādi citur, ir krāpšana. Skatīt [krāpnieciskas piegādes īsziņas](guide:delivery-scam-texts).

## Izsekojiet SPX Express paku ar Peek

[Peek](/) uzreiz atpazīst SPX Express Brazil pēc `BR` numura ar 12 cipariem un pēdējo ciparu vai burtu. Izsekošanas saite no spx.com.br (`/track?` vai `/detail/` ar numuru) arī atpazīst SPX, pat ja īsziņā tā norādīta bez `https://`. Peek SPX meklēšana pieņem tikai `BR` numurus, nevis Shopee pasūtījumu ID.

Peek lasa to pašu izsekošanu ko spx.com.br un rāda statusu, pašas SPX rindas (portugāļu valodā, dažas angļu valodā), vietu, ko SPX norāda skenēšanām savos centros, mezglos un ostās, un piegādes laiku. Tas parāda arī dažas rindas, ko SPX lapa slēpj, piemēram, `Seu pedido chegou ao último centro logístico` (nonāca pēdējā loģistikas centrā) vai neveiksmīgu paņemšanu pie pārdevēja („Label created“). Kad neveiksmīgā paņemšana seko pēc `Pedido postado …`, tā notika nodošanas punktā: paka paliek tur un Peek rāda „Received by carrier“, ja vien SPX nenorāda, ka pārdevējs nebija sagatavojis pasūtījumu („Label created“). Nav paredzamā piegādes datuma, svara, saņemšanas punkta vai piegādes partnera. Koplietotā saitē piegādes rinda rāda tikai „Delivered“, bez saņēmēja vārda. Pasūtījums, tā atslēgvārds, Agência PIN un atmaksas paliek Shopee lietotnē.

Kamēr SPX numuru vēl nepazīst, Peek rāda „Waiting for SPX Express Brazil“ un turpina pārbaudīt. Ja SPX to vēl arvien nepazīst divas dienas vēlāk un nekas cits uz to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Peek kontā numurs pēc tam tiek atkārtoti pārbaudīts tikai 3 un 7 dienas pēc pievienošanas, bet pēc 14 dienām vairs ne, ja vien sūtījumu neatsvaidzina vai neatver tā saiti. Ja paka vēl ir ceļā un paiet 4 dienas bez jaunas skenēšanas, Peek rāda „Get help from SPX Express Brazil“, kas atver Shopee klientu apkalpošanas darba laika lapu.

Kamēr turat paku atvērtu vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm vai ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad SPX noskenē paku kā nodotu piegādei, kamēr atbild pašas SPX izsekošana; citādi katru stundu. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Tikai caur izsekošanas pakalpojumiem: katru stundu, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm tajā dienā, kamēr turat to atvērtu vai paziņojumi ir ieslēgti. Pēc divām dienām bez ziņām (12 stundām, kamēr paka vēl rāda „Label created“ vai „Received by carrier“) Peek pārbauda katru stundu, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot ar „Every scan“, „Important steps“ vai „Delivery only“. Tas nevar sazināties ar SPX vai Shopee Jūsu vietā.

## Jautājumi par SPX Express Brazil izsekošanu

### Vai SPX Express ir tas pats, kas Shopee Brazīlijā?

Jā, tas ir pašas Shopee oficiālais loģistikas tīkls Brazīlijā, ko pārvalda SPX Express Brasil Ltda. vairāk nekā 100 loģistikas mezglos un 11 izplatīšanas centros.

### Kā izsekot SPX Express BR pakas numuru?

Atveriet Shopee lietotni („Eu“ > „Minhas Compras“ > Jūsu pasūtījums > „Status de Envio“), ievadiet `BR` izsekošanas numuru vietnē spx.com.br vai ielīmējiet to Peek augstāk.

### Ko nozīmē „Pedido em rota de entrega para seu endereço“?

Paka ir piegādes maršrutā uz Jūsu adresi, un SPX norāda to gaidīt tuvākajās stundās. Ja pasūtījumam ir piegādes atslēgvārds (palavra-chave), sagatavojiet to šoferim.

### Cik ilgu laiku aizņem SPX Express piegāde un cik mēģinājumu tā veic?

Shopee norāda 1 līdz 25 darba dienas no paņemšanas pasūtījumiem Brazīlijā un parasti 30 līdz 50 kalendārās dienas starptautiskiem pasūtījumiem. Partneri veic 3 piegādes mēģinājumus pirms pakas atgriešanas automātiskai atmaksai; Agência Shopee saņemšanas punkti glabā pakas 7 darba dienas.

### Vai varu tieši sazināties ar SPX Express Brazil?

Shopee saka nē: tā kārto visu izsekošanu, piegādes problēmas un atmaksas caur Chat Shopee (pirmdien–piektdien 8:00–22:00, brīvdienās 8:00–20:00 pēc Brazīlijas laika) vai klientu apkalpošanas pieprasījuma veidlapu.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – Shopee integrētā loģistika Brazīlijā, mezgli un izplatīšanas centri, izsekošanas lauks, Agência Shopee meklētājs, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – izsekošana Shopee lietotnē
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – punktu karte, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – pašas Shopee oficiālā loģistika Brazīlijā
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – nosaukums, paņemšana, izplatīšanas centrs, partneri
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – piegādes veidi, izsekošana lietotnē, bez tieša kontakta ar pārvadātāju, 3 mēģinājumi
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios kodi
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – izsekošanas numurs pievienots automātiski
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – paredzamais datums, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – pasūtījuma ID
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – pārdevēja piegāde un izsekošanas saite
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios pasūtījumiem no ārzemēm
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios vai Anjun Courier, dokumenti, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 līdz 25 darba dienas, 30 līdz 50 dienas
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – bez ieplānošanas, mēģinājumi, automātiska atmaksa
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – adreses izmaiņas
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – atslēgvārds, 3 mēģinājumi, atmaksa
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – uzticama persona
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – atteikšanās no nepareizas piegādes
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, paziņojumi, PIN, termiņš
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN un izsekošanas numurs, 7 darba dienas, SPX to paņem atpakaļ, nevar pārslēgt, pārvirzīšana
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – nav ikdienas atjauninājumu, dienas kravas auto starp štatiem, 5 dienas pēc paredzamā datuma
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – maršruta maiņas
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – iemesli, jautāt pārdevējam
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – atmaksas soļi, 2 dienas pārdevējam
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – pārbaudes, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dienas pēc piegādes
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, darba laiks
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – darba laiks, pieprasījuma veidlapa
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – ziņošana par šoferi
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – oficiāli kanāli, piegāde apmaksāta lietotnē
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – nesakārtots CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – tie paši atmaksas soļi, importa nodokļi netiek atmaksāti
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – likmes no 2026. gada 12. maija, ICMS, maksājums, krāpšanas
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – nodokļi pie apmaksas
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee sertificēta
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dienas, gov.br konta līmenis
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX statusa rindas, numuru formas, saites, ko rāda Peek
:::
