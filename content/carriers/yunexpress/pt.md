---
title: YunExpress rastreio: código YT, estados e contactos
description: Rastreio YunExpress em Portugal: o código YT, o que quer dizer cada estado em inglês, a ligação aos CTT e a quem perguntar quando a encomenda para.
slug: yunexpress-rastreio
published: 2026-10-10
updated: 2026-11-17
---

A YunExpress, também escrita Yun Express, é uma empresa de logística de Shenzhen que envia pequenas encomendas da China para vendedores online, incluindo os da Amazon, da Temu e da SHEIN. Para rastrear a encomenda, escreve o número que começa por YT no [yuntrack.com](https://www.yuntrack.com/), o site de seguimento da YunExpress, ou cola-o na caixa acima. O site da YunExpress não fala de SMS ou e-mails para quem recebe: procura o número no e-mail de envio da loja ou na página da tua encomenda.

## Número de rastreio YunExpress: YT e 16 algarismos

O yuntrack pede «your YunExpress tracking number (starting with YT)» e não diz quantos algarismos tem. O Peek reconhece como YunExpress as letras YT seguidas de 16 algarismos. Com números inventados:

| Número | O que é |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT e 16 algarismos). |
| `YT1234567890123` | YTO Express, outra transportadora (YT e 13 algarismos): vê [como saber qual é a transportadora](guide:tracking-number-formats). |
| `YT123456789012345` | Não é YunExpress (YT e 15 algarismos): vê se falta um algarismo. |
| `LP12345678901234` | Uma referência logística do AliExpress (LP e 14 algarismos): vê a página da [Cainiao](carrier:cainiao). |

Não encontras o número? Vê [onde encontrar o número de seguimento da encomenda](guide:find-tracking-number). Se pagaste com PayPal e o vendedor partilha o seguimento com o PayPal, a app do PayPal também mostra o estado da encomenda e envia notificações, segundo a YunExpress.

Quando uma transportadora local fica com a encomenda, a coluna «Last Mile Tracking» do yuntrack pode mostrar o número dela. Se o yuntrack responder `Not Found`, confirma o YT e os 16 algarismos e pede à loja que te confirme o número.

## Estados YunExpress: o que quer dizer cada um

O yuntrack só existe em inglês: não tem seletor de idioma nem versão em português. Cada encomenda aparece num separador, `Processing` (em processamento), `Transit` (em trânsito), `Delivered` (entregue), `Not Found` (não encontrada), `Alert` (alerta) ou `Returned` (devolvida), e por baixo vêm as leituras, também em inglês. As mais comuns, mais ou menos pela ordem em que a encomenda as encontra:

| A YunExpress escreve | O que quer dizer para ti |
| --- | --- |
| `Shipment information received` | A loja enviou os dados da encomenda; a YunExpress pode ainda não a ter. |
| `Shipment picked up` | A YunExpress recolheu-a no vendedor. |
| `The country of origin commences customs declaration.` | Alfândega de exportação no país de origem, ainda não a portuguesa. |
| `International flight has departed`, `Departed from AIRPORT` | Partiu no voo internacional. |
| `Start Customs Clearence` | Começou o desalfandegamento de importação no destino (o erro de ortografia é da YunExpress). |
| `Customs inspection - Import` | A alfândega escolheu-a para uma inspeção. |
| `Clearance processing completed - Import` | Desalfandegada: segue caminho. |
| `Delivered to local carrier` | Entregue à transportadora local que a vai distribuir, não a ti. |
| `Package accepted at courier partner`, `Item accepted` | A transportadora parceira recebeu-a: uma passagem de mãos, não a tua entrega. |
| `Your parcel is out for delivery.` | Linha da J&T Express na Austrália, para uma encomenda com destino lá: saiu para entrega. Pode acabar com o número do apoio ao cliente da J&T. |
| `Item is out for delivery` | Linha da transportadora de `Item accepted`: a encomenda já vai com o estafeta. |
| `Delivered by Mailbox` | Deixada na tua caixa do correio. |
| `Returned` | Encomenda devolvida. A YunExpress não publica regras de devolução para quem recebe. |

O que mais confunde é `Delivered to local carrier`, em português «entregue à transportadora local»: aqui, «delivered» quer dizer apenas que a YunExpress passou a encomenda à empresa que faz o último troço. Seguem-se as linhas dessa empresa, também em inglês. Se for a DPD, pode aparecer muito cedo `Sender goods issue`: é um registo de dados criado quando a encomenda ainda está na China, não um problema com a tua compra. Se a encomenda passar para a DHL na Alemanha, a YunExpress reproduz também as linhas dela: `The instruction data for this shipment have been provided by the sender to DHL electronically` é só o registo de dados na DHL, «Etiqueta criada» no Peek; `Pick-up was successful.`, a recolha pela DHL depois da passagem de mãos, não a do vendedor. Depois vêm `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (entre centros de triagem, ainda não a volta de entrega) e `The shipment has been processed in the destination parcel center`, o mais perto de ti, e `Movement / tour vehicle arrived`, o veículo já no centro de distribuição que faz a entrega, antes de ser carregado para a volta: no Peek, todas «Em trânsito». `Not delivered-Consignee could not be reached` é uma volta que não encontrou ninguém: «Tentativa de entrega».

O separador de cada encomenda segue o código da última leitura, por isso, em `Transit`, é essa leitura que diz em que passo está a encomenda. A YunExpress não explica o que entra em `Alert`, o separador das encomendas com algum problema: lê a linha por baixo e pergunta à loja se nada mudar. O código da página do yuntrack tem ainda uma barra de progresso (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`). O `Pickup` dessa barra é a recolha no vendedor, na China, não um ponto de levantamento para ti. Quando a encomenda passa para uma transportadora em Portugal, vê [o que quer dizer cada estado do seguimento](guide:tracking-statuses).

## YunExpress Portugal e CTT: quem entrega a encomenda

A YunExpress leva [as encomendas da China](guide:tracking-from-china) de avião, trata da alfândega no destino e depois entrega-as a uma transportadora local. Segundo a própria YunExpress, a sua linha Economy Express cobre Portugal, mas não diz quem entrega cá: as suas páginas falam de «premium global carrier networks» e de transportadoras de último troço sem nome. Quem tem a tua, dizem-no as linhas que vêm depois de `Delivered to local carrier` e a coluna «Last Mile Tracking».

Numa notícia de 6 de dezembro de 2021, os CTT descrevem a YunExpress como «parceira e cliente dos CTT, sendo um agregador de tráfego internacional proveniente da Ásia». Na mesma notícia, anunciam com ela uma joint venture para gerir uma rede de cacifos de encomendas em Portugal e Espanha, com 66% para os CTT e 34% para a YunExpress. A notícia não diz que os CTT entregam todas as encomendas YunExpress, e não está confirmado o que é hoje essa rede nem se a tua encomenda pode acabar num desses cacifos.

A YunExpress não explica a quem recebe as tentativas de entrega, os avisos, quanto tempo a encomenda fica à espera ou como mudar o dia. Se não estavas em casa, vê que transportadora aparece no seguimento: valem as regras dela para avisos, prazos e levantamento.

**Pontos de levantamento e cacifos.** Além da entrega em casa, um artigo sem data da YunExpress, em chinês, descreve duas linhas europeias com levantamento. Numa, a YunExpress escolhe o ponto ou o cacifo mais perto do comprador, num raio de 3 km (cerca de 500 m, diz o artigo), e trava a encomenda se não houver nenhum adequado; na outra, quem escolhe é o comprador. Em média, a encomenda demora 6 a 10 dias de calendário desde que entra na YunExpress até estar à espera no ponto, e o seguimento mostra a morada do ponto. O artigo não nomeia as redes de pontos que usa.

## Encomenda YunExpress parada, atrasada ou perdida

A YunExpress não dá a quem recebe passos, formulário nem prazo para uma encomenda parada, atrasada, perdida ou danificada. O cliente dela é a loja, que assina o contrato e lhe passa os teus dados, por isso qualquer reclamação é com a loja: escreve-lhe, ou ao marketplace, com o número da encomenda e o número YT. Se passam dias sem leituras, vê porque é que [o tracking não atualiza](guide:tracking-not-updating).

Parada em `Customs inspection - Import`? No seu blog para vendedores, a YunExpress diz que ser escolhida para inspeção não quer dizer, só por si, uma longa espera: o que conta é o nível da verificação. Uma verificação de documentos costuma levar de alguns dias úteis a cerca de uma semana; uma passagem por scanner ou uma inspeção física acrescenta muitas vezes uma a duas semanas, por vezes com custos de armazenagem ou de inspeção; uma recolha de amostras ou uma análise pelas autoridades, de semanas a mais de um mês.

Para a UE, a YunExpress informou a 18 de junho de 2026 que as encomendas até 150 € deixam de estar isentas de direitos aduaneiros a partir de 1 de julho de 2026 e passam a ter um direito provisório fixo de 3 € por tipo de produto («€3 per item»). Não diz quem o paga na tua encomenda. O que podes ter de pagar em Portugal está em [encomenda retida na alfândega](guide:customs).

Pagaste com PayPal? Segundo a YunExpress, o seguimento que partilha com o PayPal é uma base importante para o PayPal tratar as disputas e libertar fundos.

Dada como entregue e não a tens? A página de seguimento pode oferecer uma prova de entrega, que pede o nome do destinatário. Depois pergunta à transportadora local e à loja; o resto está em [encomenda dada como entregue mas não recebi](guide:delivered-not-received). `Returned` marca uma encomenda devolvida, mas a YunExpress não publica regras de devolução para quem recebe: pergunta à loja.

## YunExpress Portugal contactos: telefone e e-mail

A 10 de outubro de 2026, a YunExpress não publicava telefone, formulário nem escritório para quem recebe em Portugal, nem tinha site em português: o yunexpress.com só existe em inglês e em chinês, e o endereço yunexpress.pt não abre. O que publica:

- **E-mail:** info@yunexpress.com, como «Customer Service» no rodapé do yunexpress.com, das 8:00 às 23:00, sem fuso horário. Não diz se responde a destinatários, e a página inicial promete respostas em inglês e em chinês («EN/CN»).
- **Telefone:** 400-8575-500, no yunexpress.cn, um número de apoio da China continental. Não diz se funciona a partir do estrangeiro.
- **Contactos regionais:** só para países da Ásia e para a Austrália.

A caixa «Feedback» do yuntrack serve para comentar o site, não a tua encomenda. Começa pela loja, que tem o contrato com a YunExpress. Depois de `Delivered to local carrier`, fala com a transportadora que aparece no seguimento, pelos canais dela. Os CTT são parceiros da YunExpress, mas nenhuma das duas empresas diz que os CTT respondem por encomendas YunExpress: contacta-os só se o seguimento mostrar que a encomenda está com eles.

## Seguir encomenda YunExpress com o Peek

O [Peek](/) reconhece YT e 16 algarismos como YunExpress e aceita ligações do yuntrack.com. Enquanto tens a encomenda aberta, ou no dia da entrega com notificações ativas, verifica o seguimento até de 10 em 10 minutos (até de 5 em 5 minutos no dia em que a encomenda sai para entrega, a partir das 6h00, hora local, enquanto for o próprio seguimento da YunExpress a responder); caso contrário, de hora a hora. Através de serviços de seguimento, verifica de hora a hora (de 3 em 3 horas após um dia sem novidades), e até de 15 em 15 minutos no dia da entrega enquanto a tens aberta ou com notificações ativas. Põe cada leitura num mapa e pode enviar-te notificações de cada leitura, só dos passos importantes ou só no dia da entrega. Depois de dois dias sem novidades, ou de 12 horas se a encomenda ainda estiver em «Etiqueta criada» ou «Aceite pela transportadora», o Peek passa a consultar apenas uma vez por hora, e de 6 em 6 horas após sete dias sem novidades em «Etiqueta criada». Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Mostra o estado, o histórico, o local de cada leitura e, depois da entrega, a hora a que foi entregue. Data as leituras na China pela hora de Pequim; a chegada do voo e as linhas que terminam em `- Import`, quando não indicam cidade, pela hora do aeroporto de chegada indicado pela YunExpress; as leituras da J&T Express na Austrália de uma encomenda com destino lá, pela hora de Sydney, seja qual for o estado onde fica o centro de distribuição; e a maioria das outras, pela hora do seu local ou, se não o indicarem, pela das leituras de antes ou de depois. Depois mostra cada uma no fuso horário do teu dispositivo.

Quando a YunExpress indica a transportadora local e o número dela, pode seguir a encomenda nessa transportadora, mas não acontece com todas. Não mostra data prevista de entrega nem ponto de levantamento para as encomendas YunExpress, deixa de fora as referências de encomenda da loja e não pode contactar a YunExpress nem reclamar por ti.

## Perguntas sobre o rastreio YunExpress

### A YunExpress é confiável?

É uma empresa de logística real: a Shenzhen Qianhai YunExpress Logistics Co., Ltd., fundada em Shenzhen em 2014 e marca do grupo Zongteng. Os CTT chamam-lhe parceira e cliente, e, segundo a própria YunExpress, tornou-se parceira logística recomendada pela Amazon em 2017.

### Quanto tempo demora a YunExpress a chegar a Portugal?

Pelas estimativas da YunExpress para as lojas, 6 a 10 dias úteis na linha 全球专线挂号（特惠带电）, descrita numa página em chinês; para o Economy Express diz apenas que o prazo varia conforme a região. Raramente sabes que linha a loja escolheu, e uma inspeção na alfândega acrescenta tempo.

### A YunExpress trabalha com os CTT?

Sim: os CTT apresentam-na como parceira e cliente, e em 2021 anunciaram com ela uma rede de cacifos para Portugal e Espanha. Nenhuma das duas diz que os CTT entregam todas as encomendas YunExpress: quem tem a tua aparece no seguimento.

### Até que horas entrega a YunExpress?

O site da YunExpress não indica horários de entrega para Portugal. O último troço é feito pela transportadora local que aparece no seguimento, por isso vê os horários dela.

### A YunExpress tem sede em Portugal?

Não publica nenhuma morada em Portugal: a empresa está no distrito de Longgang, em Shenzhen, na China. Segundo a sua história, abriu em 2021 uma sede europeia que cobre 30 países, mas não indica onde.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – número YT, só em inglês, Feedback
- [YunExpress: código da página de resultados do Yuntrack](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – separadores, Last Mile Tracking, Not Found
- [YunExpress: código da página do Yuntrack](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – Alert, barra de progresso, prova de entrega
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – empresa, morada, e-mail e horário, EN/CN, redes de transportadoras
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, Amazon, sede europeia em 2021
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – a loja como cliente
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – plataformas
- [YunExpress: Economy Express](https://www.yunexpress.com/our-solutions/b2c/34) – Portugal coberto, prazo conforme a região
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – 6 a 10 dias úteis para Portugal
- [YunExpress: 最高省21%！云途自提服务上线，轻松破解末端签收难题！](https://www.yunexpress.com/newsroom/detail/3) – linhas com levantamento na Europa
- [YunExpress: 云途物流与PayPal打通轨迹信息对接](https://www.yunexpress.com/newsroom/detail/2) – app do PayPal, disputas e libertação de fundos
- [YunExpress: EU Customs Reform 2026 & YunExpress Service Updates](https://www.yunexpress.com/newsroom/detail/13) – direito provisório de 3 € desde 1 de julho de 2026
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – duração das inspeções na alfândega
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – número da China continental
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – contactos regionais
- [CTT: CTT e Zongteng Group estabelecem parceria para gerir rede de Cacifos em Portugal e Espanha](https://www.ctt.pt/grupo-ctt/media/noticias/ctt-e-zongteng-group-estabelecem-parceria-para-gerir-rede-de-cacifos-em-portugal-e-espanha) – parceira e cliente dos CTT, cacifos, 66% e 34% (lida a 10 de outubro de 2026)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê e mostra, linhas da DPD, hora das leituras
:::
