---
title: Rastreamento JCEX: códigos JCZ, status e quem entrega
description: Rastreie uma encomenda JCEX da China: formato do código JCZ, significado de cada status, quem faz a entrega no seu país e a quem recorrer se parar.
slug: rastreamento-jcex
published: 2026-11-29
updated: 2026-11-29
---

A JCEX (佳成国际, Jiacheng International Logistics) é uma empresa de logística de Hangzhou, na China, que envia pacotes para o exterior para vendedores online e os entrega a uma transportadora do seu país no trecho final, como a [USPS](carrier:usps) nos Estados Unidos ou a Colissimo na França. Rastreie o código no rastreador da JCEX, [track.jcex.com](https://track.jcex.com/), ou no campo acima. A loja informa o código nos dados de envio do seu pedido.

## Código de rastreamento JCEX: como ele é

A JCEX não publica um formato oficial de código. Seus códigos de guia começam com JCZ e terminam com DH ou IN. Com dígitos inventados:

| Código | O que é |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 dígitos e DH (ou IN, como em `JCZ1234567890IN`): uma guia da JCEX. |
| `JCZ123456789DH` | Apenas 9 dígitos: código digitado errado, fora do formato da JCEX. |

Letras minúsculas e espaços não fazem diferença no Peek. O rastreador da JCEX aceita até 100 códigos por vez, separados por vírgulas.

**Onde encontrar.** Nenhuma página da JCEX explica como o código chega até você. O vendedor registra o envio e informa o código no e-mail de envio ou na página do pedido. Se não encontrar, veja [como encontrar seu código de rastreamento](guide:find-tracking-number).

**Um segundo código.** O rastreador da JCEX pode mostrar um segundo código, `跟踪单号` (código de rastreamento), ao lado da guia quando a JCEX o preenche. O Peek não lê esse campo: quando a USPS ou a Colissimo fazem a entrega, as movimentações delas aparecem dentro do histórico da JCEX.

## Status de rastreamento da JCEX explicados

O rastreador da JCEX existe apenas em chinês, mas o texto de cada linha pode aparecer em inglês, chinês ou ambos, depois de um fuso UTC, um horário e um local. As linhas mais comuns, na ordem em que costumam aparecer, junto com o que o Peek mostra enquanto cada uma é a mais recente:

| A JCEX diz | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `Shipment order info received` | O vendedor enviou o pedido à JCEX. A JCEX ainda não está com o pacote. | "Etiqueta criada" |
| `Arrive at the delivery point` | O depósito da JCEX na China recebeu o pacote. Não é o seu ponto de entrega local. | "Em trânsito" |
| `Item outbound in sorting center` | Saiu do centro de triagem da JCEX. | "Em trânsito" |
| `Departed from origin facility to airport` | A caminho do aeroporto. | "Em trânsito" |
| `Flight dispatched（航班已飞）` | O voo decolou. | "Em trânsito" |
| `Flight arrived（航班已落地）` | Chegou ao país de destino. | "Em trânsito" |
| `Customs held（清关中）` | Alfândega de importação. O trecho em chinês diz "em desembaraço aduaneiro": não significa necessariamente um problema. | "Na alfândega" |
| `Clearance processing complete（清关完成）` | Desembaraço aduaneiro concluído. | "Em trânsito" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Aguardando o caminhão até a transportadora que entrega. | "Em trânsito" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Entregue ao depósito da transportadora final, não a você. | "Em trânsito" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | A transportadora final já recebeu o pacote. | "Em trânsito" |
| `out for delivery` | Saiu para entrega. | "Saiu para entrega" |
| `Delivered` | Entregue a você. | "Entregue" |

`The order information has been sent` e `货物电子信息已经收到` significam o mesmo que a primeira linha, e `到达收货点(包裹已入库)` indica que um ponto de coleta da JCEX recebeu o pacote. `under clearance` é alfândega de importação e `CUSTOMS CLEARANCE COMPLETE` é o encerramento dela. `InTransit_Arrival` e `InTransit_Departure` marcam um centro em Hong Kong, e `turck transferring（卡车运输中）` (grafia da JCEX) um pacote em caminhão. Depois do repasse entram as linhas próprias da transportadora final: as da USPS em inglês, como `Departed USPS Regional Facility`, `In Transit to Next Facility` e `ARRIVAL AT POST OFFICE` (todas "Em trânsito"), e as da Colissimo em francês. A linha da Colissimo `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (no centro de distribuição local, em preparação para a rota) aparece como "Saiu para entrega", e `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` como "Tentativa de entrega". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` é apenas a etiqueta da transportadora final, antes de receber o pacote: "Etiqueta criada".

Acima das linhas, o rastreador da JCEX agrupa cada encomenda em um rótulo de resumo, explicado em uma nota: `收到信息` (aguardando coleta), `运输中` (em trânsito), `到达待取` (aguardando em um ponto de entrega), `派送途中` (saiu para entrega), `投递失败` (tentativa de entrega sem sucesso), `可能异常` (possível problema), `运输过久` (muito tempo em trânsito sem entrega) ou `查询不到` (sem rastreamento encontrado).

Dois pontos costumam gerar confusão. A JCEX marca o repasse ao depósito da transportadora final como entregue, então a página dela pode rotular um pacote como `已签收` (assinado) enquanto essa transportadora ainda está com ele: leia as linhas mais recentes. E `Arrive at the delivery point` surge logo no início, na China, não perto de você.

## Quem entrega pacotes da JCEX

A JCEX não faz a entrega diretamente no seu país. As páginas dela informam que pequenos pacotes (até 2 kg, por via aérea) são entregues pelos correios, e envios expressos mais pesados pelos correios ou por transportadora comercial. Nos históricos lidos no rastreador da JCEX, a USPS entregou nos Estados Unidos e a Colissimo, serviço de encomendas da [La Poste](carrier:la-poste), na França.

A JCEX não publica regras sobre tentativas de entrega, avisos de tentativa, pontos de retirada ou prazos de guarda: tudo isso segue as regras da transportadora final, e as linhas dela no histórico da JCEX mostram o que aconteceu. Em um histórico na França, a Colissimo informou que não conseguiu entregar o pacote e sairia novamente para entrega no dia seguinte (exceto domingos e feriados). O Peek não mostra o código próprio dessa transportadora, então peça ao vendedor caso precise reagendar uma entrega.

## Pacote da JCEX não chega ou rastreamento parado

**Quem resolve.** Os clientes da JCEX são os vendedores que enviam com ela. A JCEX não publica nenhum canal de reclamação para destinatários, então, em caso de atraso, extravio, avaria ou devolução, fale com o vendedor ou com o marketplace onde você comprou.

**Ainda sem rastreamento.** O rastreador da JCEX exibe `查询不到` sem linhas tanto para uma guia nova ainda sem leitura quanto para um código desconhecido; enquanto isso, o Peek mostra "Aguardando JCEX". Se a resposta da JCEX listar a guia, esse status continua até a primeira movimentação, sem pedir para conferir o código. Se dois dias depois a JCEX ainda não reconhecer o código e nenhum outro serviço tiver respondido por ele, o Peek avisa e acrescenta que uma encomenda do exterior pode levar dias para aparecer. Em uma conta Peek, o código só volta a ser verificado 3 e 7 dias depois de adicionado, e deixa de ser verificado após 14 dias, a menos que a encomenda seja atualizada manualmente ou o link dela seja aberto. De qualquer forma, se nada mudar, confira o código com o vendedor. Se `Shipment order info received` continuar sendo a única linha um dia depois, o Peek avisa que o vendedor ainda não entregou o pacote à JCEX: pergunte ao vendedor quando ele vai entregar.

**Sem atualização.** A JCEX não diz após quanto tempo um pacote entra em `运输过久`. Se nada avançar, fale com o vendedor, que contratou o frete e pode cobrar a JCEX. Veja mais em [por que o rastreamento para de atualizar](guide:tracking-not-updating) e [rastrear encomendas da China](guide:tracking-from-china); para retenções na alfândega ou taxas de importação, que na UE agora incluem uma taxa de manuseio de € 2 por tipo de produto (em vigor desde 1º de novembro de 2026), veja [encomendas retidas na alfândega](guide:customs).

**Entregue, mas não chegou.** Verifique se a linha de entrega veio da transportadora final e não do repasse da JCEX. Se veio dela, veja [consta como entregue, mas não recebi](guide:delivered-not-received).

## Telefone de contato e atendimento da JCEX

Conforme consultado em 21 de outubro de 2026, a JCEX lista um único conjunto de canais, todos na China:

- **Central telefônica**: 400-887-1083, número de atendimento na China, das 9h às 18h no horário da China, de segunda a sexta-feira. Fechada nos fins de semana e feriados.
- **E-mail**: cs@jcex.com.cn, indicado no rodapé do site como endereço de reclamações.
- **WeChat**: conta de atendimento ao cliente, listada no rodapé do site com o mesmo horário.
- **Sede**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

A página de contato também lista filiais por toda a China, voltadas a vendedores, e nenhum contato para destinatários no exterior. Sobre o pedido, fale com o vendedor; sobre a entrega final, com a transportadora que entrega.

## Rastreie um pacote da JCEX com o Peek

O [Peek](/) identifica a JCEX na hora por um código `JCZ…DH` ou `JCZ…IN`, formato que nenhuma outra transportadora no catálogo usa. Você também pode colar um link de track.jcex.com com `?nums=` e o código. O Peek rastreia somente códigos de guia JCZ da JCEX: se você tiver um número de pedido, peça o código de guia ao vendedor.

O Peek lê o próprio rastreamento da JCEX e mostra o status, o histórico com o local de cada movimentação no mapa, o horário da entrega e o país de destino. Ele mostra o texto em inglês de cada linha quando a JCEX o fornece e as linhas da transportadora final como ela as escreveu, exceto correspondências exatas como `Delivered`, que aparecem nas palavras do Peek. `Arrive at the delivery point` e o repasse ao depósito contam como em trânsito, não como pronta para retirada ou entregue. O horário de cada movimentação é lido no relógio que a JCEX informa, o da China ou o do seu país, e exibido no seu fuso horário. Linhas datadas depois da consulta e o cronograma que a JCEX às vezes grava antecipadamente até o repasse não são leituras reais: o Peek deixa essas linhas fora das movimentações e exibe apenas uma vez qualquer linha que a JCEX repita. Uma linha gravada antecipadamente pela JCEX nunca conta como movimentação: não muda status nem previsão e não dispara alertas. O histórico abre então com "O site de JCEX mostra todo o trajeto com antecedência, entrega incluída. Essas etapas não são movimentações reais." até o pacote ser entregue ou devolvido, e "Ver" lista essas linhas, em cinza, cada uma com "Previsto para" e o respectivo dia enquanto ele não chega, e "Registrado com antecedência para" depois que passa. Se uma delas for uma entrega cujo horário já chegou e nenhuma leitura indicar entrega ou devolução, o Peek acrescenta abaixo do status: "JCEX mostra estimativas, não movimentações reais. Se tiver alguma dúvida, fale com o vendedor ou com JCEX."

Como a JCEX não informa a transportadora final e o Peek não lê o segundo código, o Peek acompanha o código da JCEX até o fim em vez de trocar para USPS ou Colissimo, cujas leituras chegam pelo histórico da JCEX. Ele não mostra data prevista de entrega, serviço nem comprovante de entrega para a JCEX.

Enquanto você mantiver o pacote aberto, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos, ou a cada 2 minutos a partir das 6h no horário local no dia em que o pacote sai para entrega, enquanto o próprio rastreador da JCEX responder (só por meio de serviços de rastreamento, de hora em hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos nesse dia); caso contrário, de hora em hora. Ele pode notificar você a cada movimentação, apenas etapas importantes ou "Só a entrega". Depois de dois dias sem novidades (12 horas enquanto a encomenda continuar em "Etiqueta criada" ou "Recebida pela transportadora"), o Peek verifica de hora em hora, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Ele não pode entrar em contato com a JCEX nem com o vendedor por você.

## Perguntas sobre o rastreamento JCEX

### A JCEX é confiável?

Sim. JCEX é a marca da Jiacheng International Logistics, fundada em 2000 em Hangzhou, China, na qual a Huamao Logistics, listada em Xangai, detém participação desde 2021. Ela afirma ser provedora logística designada para plataformas como Alibaba.com, Cainiao e DHgate.

### O que significa "Arrive at the delivery point" na JCEX?

Significa que o depósito da JCEX na China recebeu o pacote. Essa linha aparece perto do início do histórico, antes do voo, e não tem relação com um ponto de entrega perto de você.

### Por que a JCEX diz entregue se ainda não recebi meu pacote?

A JCEX registra o repasse ao depósito da transportadora final como entregue: a linha `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` significa que a transportadora local agora está com ele. Aguarde as linhas próprias dessa transportadora, terminando com `Delivered`.

### Quem entrega pacotes da JCEX nos EUA?

Nos históricos para os Estados Unidos lidos no rastreador da JCEX, a entrega foi feita pela USPS. As linhas dela, como `ARRIVAL AT POST OFFICE` e `out for delivery`, aparecem no histórico da JCEX.

### Quanto tempo a JCEX leva para entregar?

Na linha de pequenos pacotes, a JCEX informa aos vendedores de 13 a 16 dias úteis para os Estados Unidos, 8 a 11 para o Reino Unido e 9 a 13 para a Europa. A referência a seguir é o prazo estimado pela loja para o seu pedido.

:::sources
- [JCEX: 全球轨迹查询平台 (rastreamento)](https://track.jcex.com/) – rastreador apenas em chinês, até 100 códigos, rótulos de resumo e notas, textos das movimentações, transportadoras finais observadas, segundo código vazio, repasse registrado como entregue
- [JCEX: 联系我们 (contato)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – central telefônica, e-mail, horário, sede, filiais
- [JCEX: 佳成国际物流 (página inicial)](https://www.jcex.com/) – e-mail de reclamações, atendimento no WeChat, horário, participação da Huamao
- [JCEX: 佳成介绍 (sobre)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – fundada em 2000, vendedores de comércio eletrônico internacional, Huamao 2021
- [JCEX: site em inglês](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, plataformas atendidas, e-mail de reclamações
- [JCEX: 国际小包 (pequenos pacotes)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – até 2 kg, por via aérea, entregue pelos correios, prazos de entrega
- [JCEX: 国际快递与快运 (expresso e carga)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – entregue pelos correios ou transportadoras comerciais
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxa de manuseio da União de € 2 desde 1º de novembro de 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – € 2 por tipo de produto vendido à distância, qualquer que seja o valor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek mostra, formato do código, linhas de depósito e repasse, textos das movimentações, linhas repassadas da USPS e da Colissimo, linhas gravadas antecipadamente
:::
