---
title: SPX Express Brasiilia jälgimine: Shopee ja staatused
description: Jälgi SPX Express (Shopee Xpress) pakki Brasiilias: BR-numbrid, portugalikeelsed staatused, 3 tarnekatset, Agência Shopee ja raha tagastamine.
slug: spx-express-brazil-paki-jalgimine
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) on Shopee enda logistikavõrgustik Brasiilias, mis toimetab Entrega Padrão tellimused sinu ukseni (kuni 3 katset) või Agência Shopee kättesaamispunkti (hoitakse 7 tööpäeva). Jälgi oma `BR`-jälgimisnumbrit Shopee rakenduses („Eu“ > „Minhas Compras“ > „Status de Envio“), aadressil spx.com.br või kleepides selle ülalolevasse kasti.

## SPX Expressi jälgimisnumber: kust selle leiad

Shopee rakenduses ava „Eu“ (Mina) > „Minhas Compras“ (Minu ostud), vali tellimus jaotises „A Caminho“ (Teel; mõned Shopee artiklid nimetavad seda „A Receber“, Kättesaamiseks) ning puuduta iga uuenduse nägemiseks „Status de Envio“ (saadetise staatus). Shopee lisab jälgimisnumbri sinna automaatselt kohe, kui see on olemas, koos eeldatava tarnekuupäevaga.

Need on kujud, mida Peek tunneb (numbrid on välja mõeldud):

| Kuju | Mis see on |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 numbrit ja viimane number. |
| `BR482910573649X` | SPX Express: `BR`, 12 numbrit ja viimane täht. |
| `BR482910573649XSPXLM48291057` | SPX Express: selline number, millele järgneb `SPXLM` ja 8 numbrit, nagu turuplatsi sildil. |
| `EA482910576BR` | Kaks tähte, üheksa numbrit ja `BR`: [Correiosi](carrier:correios-br) kood, mitte SPX-i oma. |

Tellimuse ID („ID do pedido“) ei ole jälgimisnumber, kuid Shopee võib seda küsida, kui võtad ühendust klienditoega.

Kõik Shopee tellimused ei liigu SPX-iga. Shopee loetleb Entrega Padrão (Shopee Xpress), Entrega Correios, mille kood töötab ka Correiosi saidil, ning Entrega do Vendedor, kus müüja toimetab kohale ja uuendab staatust ise. Välismaalt tulevate tellimuste puhul nimetab Shopee Correiosi (kohaliku jälgimisnumbriga rakenduses) või oma partnerit Anjun Courieri. Siiski sisaldab SPX-i enda jälgimine ridu ka osade välismaalt tulevate pakkide jaoks (allpool).

## Mida SPX-i jälgimisstaatused tähendavad

SPX kirjutab oma jälgimise portugali keeles; mõned read lõpevad asukohaga kooloni järel.

| SPX-i rida | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Pedido em preparação` | „Tellimus ettevalmistamisel“: müüja paneb seda valmis. | „Label created“ |
| `Pedido postado …` | „Tellimus üle antud“: müüja jättis selle äraandmispunkti (spx.com.br lisab linna); SPX võtab selle sealt peale. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Sinu tellimus on peale võetud“: see on SPX-i käes. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Jõudis logistikakeskusesse. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Lahkus logistikakeskusest. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Sorteerimisel; SPX ütleb, et uusi uuendusi võib oodata kuni 1 päeva jooksul. | „In transit“ |
| `Pedido em trânsito` | Teel keskuste vahel. Osariikide või kaugete linnade vahel veedab see Shopee sõnul päevi ümberveoveokis ning järgmine rida ilmub alles pärast mahalaadimist ja skaneerimist sinu osariigi jaotuskeskuses. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Kohaletoimetamisel sinu aadressile lähimate tundide jooksul. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Tarnet ei õnnestunud sel päeval lõpule viia; SPX ütleb, et proovib sinu aadressil uuesti esimesel võimalusel. Vaata katseid allpool. | „Delivery attempted“ |
| `Pedido entregue` | Kohale toimetatud. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Läheb müüjale tagasi; pikem rida lisab vaid „palun oota“. | Teel tagasi saatja juurde |
| `Pedido devolvido` | Müüjale tagastatud. | „Returned to sender“ |
| `Pedido descartado` | Pärast ebaõnnestunud tarnet pakk kõrvaldati: seda ei toimetatud kohale ega tagastatud müüjale. Küsi selle kohta Shopeelt. | „Needs attention“ |

Mõned pakid saavad selle asemel SPX-i enda tarnepargi read, mis algavad `Seu pacote`, sealhulgas `Seu pacote foi recebido pelo centro de triagem` (sorteerimiskeskuses), `Seu pacote foi recebido pelo centro de distribuição` (sulle kohale toimetavas keskuses), `Seu pacote está sendo entregue pelo entregador` (kulleri käes koos oma sõlmpunktiga ees; üksinda, tellimuse loomise päeval saadetuna, loetakse seda teel olevaks) ja `Seu pacote foi entregue` (kohale toimetatud). Peek näitab neile samu etappe, näiteks „Out for delivery“.

**Pakid välismaalt.** Read algusega `[China]` on skaneeringud Hiinas, näiteks `[China]O pedido foi liberado na alfândega de exportação` (läbis eksporditolli). Seejärel tulevad `Pedido chegou no Brasil` (saabus Brasiiliasse), `Pedido está na alfândega de importação` (Brasiilia imporditollis), `Pedido em inspeção na alfândega de importação` (kontrollimisel) ja ingliskeelne `Import Customs Cleared`: toll vabastas selle. Kahe tollirea puhul näitab Peek „At customs“ ning pärast `Import Customs Cleared` jälle „In transit“.

Üks rida on halb uudis: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Toll keeldus impordist ning pakk tagastatakse või konfiskeeritakse; Peek näitab „Needs attention“. Küsi Shopeelt: välismaalt tehtud tellimuste tagasimaksed käivad tavapäraste sammude järgi (allpool).

## SPX tarne: katsed, võtmesõna ja Agência Shopee

**Ajakava.** Ei sina ega müüja ei saa broneerida tarnekuupäeva ega kellaaega. Shopee annab Brasiilia müüjate tellimustele 1 kuni 25 tööpäeva alates pealevõtmisest ning rahvusvahelistele tellimustele üldiselt 30 kuni 50 kalendripäeva. Tellimuse leht näitab sinu eeldatavat kuupäeva.

**Katsed.** Shopee tarnepartnerid teevad 3 katset, enne kui tellimus läheb müüjale tagasi, ja ebaõnnestunud tarne eest tagastatakse raha automaatselt. Aadressi saab muuta ainult üks kord enne makse kinnitamist. Pärast seda on Shopee vastus lasta katsetel otsa saada ja võtta tagasimakse.

**Võtmesõna (palavra-chave).** Mõned tellimused saavad juhusliku parooli, mille ütled ukse juures juhile; paki saab vastu võtta ainult keegi, kes seda teab. See on tellimuse lehel ning Shopee e-kirjas ja teavituses. Kui sa ei ole kodus, anna see usaldusväärsele inimesele, näiteks naabrile või oma maja porteiro’le (uksehoidjale). Ära anna seda kunagi enne, kui pakk on sinu kätes, ning keeldu teisele nimele või aadressile tehtud tarnest.

**Kättesaamine Agência Shopeest („Retire Fácil“).** Seal, kus seda pakutakse, vali see kassas jaotises „Opção de Envio“ (saatmisviis) > „Ver mais“ (vaata veel) > „Retire Fácil“ (lihtne kättesaamine); hiljem ei saa kodutarnele üle minna. Kui pakk kohale jõuab, saadab Shopee PIN-koodi WhatsAppis, e-postiga või rakenduses, kus tellimuse leht näitab ka viimast kättesaamise päeva. Näita letis PIN-koodi ja jälgimisnumbrit; igaüks, kellel on mõlemad, saab paki sinu eest kätte. Sul on 7 tööpäeva, siis võtab SPX paki tagasi. Kui punkt on ajutiselt kättesaamatu, võib Shopee selle asemel toimetada sinu vaikeaadressile. [SPX-i kaart](https://spx.com.br/service-point) leiab punktid: vali „Retirar um pacote“ (võta pakk vastu).

## Pakid välismaalt: Remessa Conforme ja maksud

Receita Federal loetleb Shopee oma Remessa Conforme programmis (PRC) sertifitseeritud poodide seas. Sertifitseeritud poes makstakse imporditollimaks ja ICMS-maks kassas. Kontrolli, et maksud kuvatakse makseekraanil: kui neid seal pole, ütleb Receita, et need nõutakse sisse paki saabumisel ja jääd vähendatud tollimaksust ilma.

Määrad Receita lehel (uuendatud 12. juunil 2026):

- **Imporditollimaks** sertifitseeritud poes eraisikule mõeldud pakile, deklaratsioonidel, mis on registreeritud alates 12. maist 2026: 0% kuni US$50 tolliväärtuseni (kaubad, vedu ja kindlustus); üle US$50 on määr 60%, kusjuures tollimaksust arvatakse maha US$30 ekvivalent.
- **ICMS**, osariigimaks: praegu 17% kuni 20% olenevalt osariigist, olenemata sellest, kas pood on sertifitseeritud.

Shopee ütleb, et korrastamata CPF (maksukohustuslase number) võib rahvusvahelise ostu blokeerida ja impordimakse ei tagastata. Kui toll peab kinni Anjun Courieri toimetatava tellimuse, küsib Shopee makse- ja hinnatõendit, isikut tõendava dokumendi koopiat ning Receita väärtusvormi (RCV). Correiosi paki puhul vaata Correiosi jälgimisest, kas midagi on ootel; vt [Correios Brazil](carrier:correios-br). Receita ei saada nende maksude kogumiseks maksekviitungeid (boletos), ei helista ega saada e-kirju.

## SPX pakk ei uuene, hilineb või pole saabunud

**Päevi ilma uuenduseta.** Shopee ütleb, et see on tavaline: jälgimine muutub alles siis, kui pakki skaneeritakse uues keskuses, seega pikad sõidud osariikide vahel, nädalavahetused ja järjekorrad sõlmpunktides jätavad selle paigale. Ka marsruut, mis paistab sinust kaugenevat, kuulub plaani. Tavaliselt ilmub mitu sammu korraga, kui pakk läheb kohaletoimetamisele. Vt [jälgimine ei uuene](guide:tracking-not-updating).

**Number ei tööta.** Pakk ei pruugi veel olla peale võetud või võib number olla vale või mitte veel süsteemis. Küsi müüjalt Shopee vestluses; Shopee ütleb, et see ei tähenda paki kadumist.

**Hilineb.** Oota, kuni eeldatav kuupäev on möödas. Sealt alates saad taotleda raha tagastamist: „Eu“ > „A Caminho“ > tellimus > „Pedido de Reembolso“ (tagasimaksetaotlus), põhjus „Não recebi o pedido“ (Ma ei saanud tellimust kätte). Müüjal on vastamiseks 2 päeva, vastasel juhul läheb tagasimakse läbi automaatselt. Shopee sõnul jõuab enamik hilinenud tellimusi kohale 5 päeva jooksul pärast eeldatavat kuupäeva.

**Kohale toimetatud, kuid kätte saamata.** Uuri naabritelt, perelt ning oma maja vastuvõtust või porteiro’lt, seejärel taotle rakenduses raha tagastamist: Entrega Padrão puhul 7 päeva jooksul alates tarnest. Shopee võib paluda vedajal asja uurida („acareação“): sinuga võidakse ühendust võtta WhatsAppi või e-posti teel või võib juht tagasi tulla. Rohkem juhendis [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Tagastatud.** Pärast rida `Pedido será devolvido ao vendedor` on pakk teel tagasi. Shopee tagastab ebaõnnestunud tarne eest raha automaatselt; vt [saatjale tagastatud](guide:returned-to-sender).

## SPX Expressi kontakt: pöördu Shopee poole

Shopee ütleb, et sa ei saa jälgimise ega tarne asjus otse vedajaga ühendust võtta: sellega tegeleb Shopee oma Garantia Shopee (Shopee garantii) raames. Kuidas Shopeeni jõuda:

- **Chat Shopee**: rakenduses „Eu“ > „Central de Ajuda“ (Abikeskus), keri jaotiseni „Atendimento ao Cliente“ (Klienditeenindus) ja vali „Chat Shopee“. Esmaspäevast reedeni 8:00–22:00, nädalavahetustel 8:00–20:00 Brasília aja järgi.
- **Päringuvorm**: igal ajal [klienditeeninduse lahtiolekuaegade lehelt](https://help.shopee.com.br/portal/4/article/141507). Hoia tellimuse ID käepärast.
- **Ebaväärikalt käitunud juht**, näiteks lisaraha küsimine: teata sellest Chat Shopee kaudu.
- **Ikka lahendamata?** Shopee Brasil on valitsuse kaebuste platvormil [consumidor.gov.br](https://www.consumidor.gov.br). Ettevõtted kohustuvad seal vastama 10 päeva jooksul. Vaja on hõbe- või kuldtaseme gov.br kontot.

> Shopee võtab sinuga ühendust ainult ametlike kanalite kaudu, nagu rakendus, kinnitatud sotsiaalmeediakontod või shopee.com lõpuga e-kirjad. Saatmiskulu makstakse alati rakenduses: sõnum, mis palub maksta tarne eest mujal, on pettus. Vt [tarnepettuse SMS-id](guide:delivery-scam-texts).

## Jälgi SPX Expressi pakki Peekiga

[Peek](/) tuvastab SPX Express Brazili kohe `BR`-numbri järgi, millel on 12 numbrit ja viimane number või täht. Ka spx.com.br jälgimislink (`/track?` või `/detail/` koos numbriga) tuvastab SPX-i, isegi kui tekstisõnum näitab seda ilma `https://`-ita. Peeki SPX-i otsing võtab vastu ainult `BR`-numbreid, mitte Shopee tellimuse ID-sid.

Peek loeb sama jälgimist mida spx.com.br ning näitab staatust, SPX-i enda ridu (portugali keeles, mõned inglise keeles), asukohta, mille SPX annab skaneeringutele oma keskustes, sõlmpunktides ja sadamates, ning tarneaega. See näitab ka mõningaid ridu, mida SPX-i leht peidab, nagu `Seu pedido chegou ao último centro logístico` (jõudis viimasesse logistikakeskusesse) või ebaõnnestunud pealevõtmine müüja juures („Label created“). Kui ebaõnnestunud pealevõtmine tuleb pärast `Pedido postado …`, toimus see äraandmispunktis: pakk jääb sinna ja Peek näitab „Received by carrier“, välja arvatud juhul, kui SPX teatab, et müüja polnud tellimust ette valmistanud („Label created“). Puuduvad eeldatav tarnekuupäev, kaal, kättesaamispunkt ja tarnepartner. Jagatud lingil näitab tarnerida ainult „Delivered“, ilma paki vastu võtnud isiku nimeta. Tellimus, selle võtmesõna, Agência PIN ja tagasimaksed jäävad Shopee rakendusse.

Kuni SPX numbrit veel ei tunne, näitab Peek „Waiting for SPX Express Brazil“ ja jätkab kontrollimist. Kui SPX ei tunne seda ka kaks päeva hiljem ja ükski teine teenus pole sellele vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peeki kontol kontrollitakse numbrit seejärel uuesti ainult 3 ja 7 päeva pärast lisamist ning pärast 14 päeva enam mitte, kui just pakki ei värskendata või selle linki ei avata. Kui pakk on endiselt teel ja möödub 4 päeva ilma uue skaneeringuta, näitab Peek „Get help from SPX Express Brazil“, mis avab Shopee klienditeeninduse lahtiolekuaegade lehe.

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel või iga 2 minuti järel alates kella 6:00 kohaliku aja järgi päeval, mil SPX skaneerib paki kohaletoimetamisele, seni kuni SPX-i enda jälgimine vastab; muul ajal kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel, kuni hoiad seda lahti või teavitused on sisse lülitatud. Pärast kaht uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis, ja iga 6 tunni järel pärast seitset uudisteta päeva staatuses „Label created“. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See saab sind teavitada valikutega „Every scan“, „Important steps“ või „Delivery only“. See ei saa sinu eest SPX-i ega Shopeega ühendust võtta.

## Küsimused SPX Express Brazili jälgimise kohta

### Kas SPX Express on sama mis Shopee Brasiilias?

Jah, see on Shopee enda ametlik logistikavõrgustik Brasiilias, mida haldab SPX Express Brasil Ltda. enam kui 100 logistikasõlmpunkti ja 11 jaotuskeskuse kaudu.

### Kuidas jälgida SPX Expressi BR-pakinumbrit?

Ava Shopee rakendus („Eu“ > „Minhas Compras“ > sinu tellimus > „Status de Envio“), sisesta `BR`-jälgimisnumber aadressil spx.com.br või kleebi see ülal Peeki.

### Mida tähendab „Pedido em rota de entrega para seu endereço“?

Pakk on kohaletoimetamisel sinu aadressile ja SPX ütleb, et seda võib oodata lähimate tundide jooksul. Kui tellimusel on tarnevõtmesõna (palavra-chave), hoia see juhi jaoks valmis.

### Kui kaua SPX Express aega võtab ja mitu katset teeb?

Shopee annab Brasiilia-sisestele tellimustele 1 kuni 25 tööpäeva alates pealevõtmisest ja rahvusvahelistele tellimustele üldiselt 30 kuni 50 kalendripäeva. Partnerid teevad 3 tarnekatset enne paki tagastamist automaatseks tagasimakseks; Agência Shopee kättesaamispunktid hoiavad pakke 7 tööpäeva.

### Kas saan SPX Express Braziliga otse ühendust võtta?

Shopee ütleb ei: see haldab kogu jälgimist, tarneprobleeme ja tagasimakseid Chat Shopee kaudu (esmaspäevast reedeni 8:00–22:00, nädalavahetustel 8:00–20:00 Brasília aja järgi) või klienditeeninduse päringuvormi kaudu.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – Shopee integreeritud logistika Brasiilias, sõlmpunktid ja jaotuskeskused, jälgimiskast, Agência Shopee otsija, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – jälgimine Shopee rakenduses
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – punktide kaart, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – Shopee enda ametlik logistika Brasiilias
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – nimi, pealevõtmine, jaotuskeskus, partnerid
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – tarneliigid, jälgimine rakenduses, vedajaga otsekontakt puudub, 3 katset
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correiosi koodid
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – jälgimisnumber jagatakse automaatselt
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – eeldatav kuupäev, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – tellimuse ID
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – müüja tarne ja jälgimislink
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios välismaalt tulevatele tellimustele
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios või Anjun Courier, dokumendid, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 kuni 25 tööpäeva, 30 kuni 50 päeva
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – ajastamine puudub, katsed, automaatne tagasimakse
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – aadressimuudatused
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – võtmesõna, 3 katset, tagasimakse
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – usaldusväärne isik
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – valest tarnest keeldumine
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, teavitused, PIN, tähtaeg
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN ja jälgimisnumber, 7 tööpäeva, SPX võtab tagasi, vahetada ei saa, ümbersuunamine
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – igapäevaseid uuendusi pole, päevad ümberveoveokis osariikide vahel, 5 päeva pärast eeldatavat kuupäeva
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – marsruudimuudatused
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – põhjused, küsi müüjalt
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – tagasimakse sammud, 2 päeva müüjale
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – kontrollid, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 päeva pärast tarnet
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, lahtiolekuajad
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – lahtiolekuajad, päringuvorm
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – juhist teatamine
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – ametlikud kanalid, saatmiskulu makstakse rakenduses
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – korrastamata CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – samad tagasimakse sammud, impordimakse ei tagastata
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – määrad alates 12. maist 2026, ICMS, tasumine, pettused
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – maksud kassas
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee sertifitseeritud
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 päeva, gov.br konto tase
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX-i staatuseread, numbrikujud, lingid, mida Peek näitab
:::
