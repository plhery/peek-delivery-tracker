---
title: Rastreamento HYWL: códigos TRK Huiyi Logistics e etapas
description: Rastreie uma encomenda HYWL (Huiyi Logistics, 汇一物流) da China: formato dos códigos TRK, significado das etapas em inglês e chinês e a quem recorrer.
slug: rastreamento-hywl
published: 2026-11-29
updated: 2026-11-29
---

A Huiyi Logistics (HYWL, 汇一物流) é a 深圳市汇一物流有限公司, uma empresa de logística de Shenzhen, na China, que envia pacotes para o exterior para vendedores online. Se uma loja enviou seu pedido pela HYWL, o código tem TRK seguido de doze caracteres, ou quatro letras, dois dígitos, D, quatro dígitos e quatro letras: cole-o no campo acima. O rastreador da própria HYWL fica no site dela, em chinês, e as etapas aparecem em inglês, em chinês ou nos dois idiomas. A HYWL não informa qual empresa faz a entrega no seu país.

## Código de rastreamento HYWL: como ele é

Os códigos da HYWL têm dois formatos, ambos com 15 caracteres. Com caracteres inventados:

| Código | O que é |
| --- | --- |
| `TRK000000000000` | TRK e doze caracteres, cada um sendo um dígito ou uma letra de A a F: o formato que o site da HYWL traz como exemplo. |
| `AAAA00D0000AAAA` | Quatro letras, dois dígitos, D, quatro dígitos e quatro letras: o outro formato da HYWL. |
| `TRK00000000000` | Apenas onze caracteres depois de TRK: não é o formato da HYWL. Veja se faltou algum caractere. |

Nenhuma outra transportadora do catálogo do Peek usa qualquer um desses formatos, mas ambos são apenas correspondências fracas, então o Peek consulta o rastreador da HYWL antes de considerar o código como dela (veja abaixo). Espaços, hifens e letras minúsculas não importam no Peek. Já o rastreador da HYWL lê o código exatamente como digitado, portanto digite lá em maiúsculas.

**Onde encontrar.** O vendedor contrata o envio com a HYWL e repassa o código no e-mail de envio ou na página do pedido. Se não encontrar, veja [como encontrar seu código de rastreamento](guide:find-tracking-number).

**Um link de rastreamento.** Um link para o rastreador da HYWL terminado em `?number=` ou `?trackingNumber=` seguido de um código abre aquele pacote específico. Cole o link inteiro no Peek: ele lê o código e associa o pacote à Huiyi Logistics na hora.

## Status de rastreamento da HYWL explicados

O registro da HYWL traz um status e uma descrição para cada etapa. O rastreador mostra o status do pacote no topo e depois o horário, a descrição e o local de cada etapa, da mais antiga para a mais recente. Os status:

| Status da HYWL | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `Picked Up` | A HYWL está com o pacote. | "Recebida pela transportadora" |
| `In Transit` | Tudo desde a saída do ponto de coleta da HYWL na China até o trajeto dentro do seu país. | "Em trânsito" |
| `Customs` | Uma etapa alfandegária. As presentes no código do Peek dizem que a alfândega de exportação da China terminou. | "Em trânsito" para essas, "Na alfândega" para qualquer outra |
| `Out for Delivery` | Saiu para entrega. | "Saiu para entrega" |
| `Delivered` | Entregue. | "Entregue" |

As descrições explicam melhor. Na ordem em que um pacote as recebe:

| A HYWL diz | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | A HYWL (SZHYWL) recebeu o pacote. É a primeira etapa, com uma cidade e um código de unidade. | "Recebida pela transportadora" |
| `Departed Pickup Point`, `离开收寄点` | Saiu do ponto onde a HYWL o recebeu. | "Em trânsito" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Em um centro de processamento na China e depois saindo dele. | "Em trânsito" |
| `邮件到达处理中心`, `邮件离开处理中心` | Chegou a um centro de processamento e depois saiu dele. | "Em trânsito" |
| `Received by Carrier`, `承运商接收` | A transportadora da rota da HYWL recebeu o pacote da HYWL. Não é um envio novo. | "Em trânsito" |
| `Departure from`, `启运` | Saiu do local informado entre parênteses. | "Em trânsito" |
| `In Transit`, `快件在该国内转运中, 干线中转` | A caminho. O chinês diz que está circulando dentro da China, no transporte principal. | "Em trânsito" |
| `Customs Clearance Completed`, `出口清关完成` | Alfândega de exportação na China concluída. Não é a alfândega do seu país. | "Em trânsito" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Saiu de um centro internacional e chegou a um centro de trânsito no caminho. | "Em trânsito" |
| `Arrival at` | Chegou ao país de destino, indicado pelo código entre parênteses. | "Em trânsito" |
| `邮件在该国内转运中` | Circulando dentro do país de destino. | "Em trânsito" |
| `Arrival at Processing Center`, `Departure from Processing Center` | Em um centro de processamento no seu país e depois saindo dele, com a sua cidade entre parênteses. | "Em trânsito" |
| `Dispatching`, `出门投递` | Saiu para entrega. | "Saiu para entrega" |
| `Delivered`, `已妥投` | Entregue. | "Entregue" |

**Locais.** As etapas da HYWL no seu país informam sua cidade e código postal, e a primeira etapa traz uma cidade e um código de unidade. O Peek dá a cada etapa apenas a cidade como local, mas o texto da etapa mantém o código postal e qualquer nome depois de "signed by" ou 签收人, como a HYWL os escreve. Um link compartilhado mostra a entrega como "Entregue" e omite as outras etapas que citam sua cidade e seu código postal.

**Etapas em dois idiomas.** Quando a HYWL escreve uma etapa em inglês e depois em chinês com o mesmo local (`Dispatching` e em seguida `出门投递`, por exemplo), o Peek mantém apenas a parte em inglês, com o local entre colchetes.

**Horários.** O rastreador da HYWL imprime cada horário sem fuso horário. Etapas cujo local está em chinês, ou em Shenzhen, Guangzhou, Dongguan, Huizhou ou Hong Kong, seguem o horário de Pequim: no inverno do hemisfério norte, 20h lá são 12h em Londres e 7h em Nova York.

**Etapas datadas no futuro.** A página de rastreamento da HYWL diz que a equipe cria os pedidos e mantém o rastreamento em um sistema interno. O registro pode conter etapas datadas depois do momento em que você consulta, e o rastreador da HYWL exibe essas etapas mesmo assim, sob um status que também pode estar adiantado. O Peek segura cada etapa dessas do rastreador da HYWL até o horário passar: uma etapa na China pelo horário de Pequim, e qualquer outra pelo horário lido como UTC. O Peek se baseia nas etapas mantidas, não no status da HYWL. Uma etapa datada no futuro ainda não aconteceu, mesmo que seja `Delivered`.

## Quem entrega pacotes da HYWL

O site da HYWL diz que oferece linhas com entrega no exterior, mas não cita nenhuma empresa que faça essas entregas, e o rastreador da HYWL não traz a empresa nem o código dela para o pacote. O código do Peek também não traz nenhuma, para país nenhum. Por isso, o Peek não sabe quem entrega pacotes da HYWL nos EUA, no Reino Unido, na Irlanda, no Canadá ou na Austrália, e não pode transferir o pacote para elas.

As próprias etapas da HYWL vão até a entrega: `Dispatching` e depois `Delivered`. O Peek não encontrou prazos de entrega da HYWL nem regras para tentativas de entrega, avisos, pontos de retirada ou tempo de guarda: isso depende da empresa que entrega. Se a entrega der errado, pergunte ao vendedor qual empresa entrega o seu pedido e peça o código de rastreamento dela; depois veja [tentativa de entrega sem sucesso](guide:missed-delivery).

## Pacote da HYWL não chega ou rastreamento parado

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** O rastreador da HYWL mostra essa mensagem quando não encontra o código ou não consegue responder: "não é possível obter o rastreamento no momento, confira se o código está certo ou tente novamente mais tarde". Confira o código caractere por caractere, em maiúsculas. Se nada aparecer depois de alguns dias, pergunte ao vendedor se o pacote foi realmente enviado.

**"已查到单号，暂无更多轨迹节点。"** "Código encontrado, sem mais etapas de rastreamento no momento": o pedido existe, mas a HYWL ainda não lançou nenhuma etapa nele. Pergunte ao vendedor quando o pacote foi entregue à transportadora.

**O rastreador da HYWL mostra mais que o Peek.** O Peek segura as etapas do rastreador da HYWL datadas após o momento da consulta, então a página da HYWL pode mostrar etapas que o Peek não exibe. Confira os horários delas: uma etapa datada no futuro ainda não aconteceu. Siga a previsão de entrega informada pela loja e pergunte ao vendedor quando ela passar. Veja mais em [por que o rastreamento para de atualizar](guide:tracking-not-updating) e [rastrear uma encomenda da China](guide:tracking-from-china).

**Nada após `Arrival at`.** O pacote chegou ao seu país. Na Irlanda e no restante da UE, um pedido online de fora da UE paga um imposto aduaneiro de € 3 por tipo de produto quando vale € 150 ou menos (desde 1º de julho de 2026) e, desde 1º de novembro de 2026, uma taxa de manuseio da UE de € 2 por tipo de produto, qualquer que seja o valor. A HYWL não diz quem paga esses valores. Se cobrarem taxas de importação, veja [encomendas retidas na alfândega](guide:customs). Se ficar parado por dias, pergunte ao vendedor qual empresa entrega e sob qual código.

**`Delivered`, mas não chegou nada.** Confira primeiro o horário da etapa: se ainda está no futuro, a etapa não aconteceu. Se já passou, avise o vendedor e pergunte qual empresa entregou. Veja [consta como entregue, mas não recebi](guide:delivered-not-received).

**Perdido ou devolvido.** O vendedor contratou o envio com a HYWL, então é ao vendedor, ou ao marketplace, que você deve pedir reembolso ou um novo pacote. Veja [encomendas perdidas](guide:lost-parcel) e [devolvida ao remetente](guide:returned-to-sender).

## Telefone de contato e atendimento da HYWL

Conforme consultado em 30 de outubro de 2026, o site da HYWL está em chinês e voltado a vendedores que contratam envios. Ele informa um endereço no distrito de Yantian, em Shenzhen, e 待补充 ("a adicionar") onde deveriam estar o telefone e o e-mail.

O vendedor contratou o pacote com a HYWL e é a ele que você deve perguntar sobre seu pedido, ou ao marketplace caso o vendedor não responda.

## Rastreie um pacote da HYWL com o Peek

O [Peek](/) não consegue ter certeza de um código da HYWL apenas pelo formato. Cole-o mesmo assim: o Peek acompanha mais de 4.500 transportadoras. Enquanto você adiciona o código, o Peek consulta o rastreador da HYWL ("Consultando serviços de rastreamento…") e mostra "Huiyi Logistics está com esta encomenda." quando o rastreador conhece o código. Caso contrário, toque em "Trocar" e escolha Huiyi Logistics em "Compatível com este código" (digitar HYWL ou 汇一物流 também encontra), ou use "Trocar transportadora" em uma encomenda já adicionada.

Se você adicionar um código TRK sem escolher transportadora e a HYWL ainda não o listar, o Peek mostra "Provavelmente Huiyi Logistics" e "Aguardando a primeira movimentação de Huiyi Logistics", e continua consultando. Depois de uma semana, ele pede para você conferir o código ou escolher outra transportadora.

O Peek mostra o status, cada etapa com o local e o país de destino quando o registro da HYWL traz essa informação. Ele lê as etapas na China pelo horário de Pequim, calcula o fuso horário das demais pelo local ou pelo trecho em que o pacote estava e exibe cada horário no fuso horário do seu aparelho, da etapa mais recente para a mais antiga; em peektracker.com e nos apps para iPhone e Android, o histórico termina com "Horários no seu fuso horário:" e o nome dele. Ele omite o país de origem. Enquanto a encomenda está a caminho, a rota no seu próprio mapa pode terminar na sua cidade; os links compartilhados não a mostram. A HYWL não fornece data prevista de entrega, peso, empresa entregadora nem o código dela, nome do remetente ou do destinatário nem comprovante de entrega, então o Peek não mostra nenhum deles.

Quando o rastreador da HYWL não pode ser acessado, o Peek consulta serviços de rastreamento e mostra o histórico que eles guardam, nas palavras deles. As cópias deles podem mostrar etapas datadas no futuro, mas uma etapa datada mais de uma hora após a consulta do Peek nunca vira o status do pacote. Por isso, confira o horário de cada etapa.

O Peek permanece no rastreador da HYWL: se o vendedor passar o código da empresa que faz a entrega, adicione-o como uma encomenda separada. Enquanto você está com a encomenda aberta, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos. Com `Dispatching` ou `出门投递`, a encomenda mostra "Saiu para entrega" e, nas mesmas condições, o Peek verifica até a cada 2 minutos, mas só enquanto o próprio rastreador da HYWL responder, no dia dessa etapa e a partir das 6h no horário local; enquanto serviços de rastreamento responderem, é de hora em hora, a cada 3 horas após um dia sem novidades, e até a cada 15 minutos naquele dia, somente enquanto você estiver com a encomenda aberta ou com notificações ativadas. Caso contrário, e depois de dois dias sem novidades (12 horas enquanto a encomenda continuar em "Etiqueta criada" ou "Recebida pela transportadora"), o Peek verifica de hora em hora, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Ele pode notificar você a cada movimentação, apenas etapas importantes ou só a entrega: "Etapas importantes" cobre `Dispatching` e `Delivered`, não a alfândega de exportação nem a triagem da HYWL. O Peek não pode entrar em contato com a HYWL nem com o vendedor por você.

## Perguntas sobre o rastreamento HYWL

### O que é HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), uma empresa de logística de Shenzhen, na China. Ela afirma ter sido fundada em 2013 e enviar pacotes para o exterior para vendedores online internacionais e empresas comerciais. Seus códigos começam com TRK ou trazem um D entre dígitos.

### Onde posso rastrear um pacote da HYWL?

No campo acima, ou no rastreador da HYWL em szhywl.it.com, em chinês: digite o código em maiúsculas e aperte 官网查询. O outro botão, 17TRACK 查询, abre o mesmo código no 17TRACK, um serviço de rastreamento.

### O que significam 出门投递 e 已妥投 no rastreamento da HYWL?

出门投递 é saiu para entrega, `Dispatching` na redação em inglês da HYWL. 已妥投 é entregue: `Delivered`. Confira o horário da etapa: o rastreador da HYWL também mostra etapas datadas no futuro, e essas ainda não aconteceram.

### Quem entrega pacotes da HYWL no meu país?

A HYWL não informa, e o rastreador dela não mostra empresa entregadora nem código; o código do Peek também não indica nenhuma. Pergunte ao vendedor qual empresa entrega o seu pedido.

### Com quem entro em contato sobre um pacote da HYWL desaparecido?

Com o vendedor de quem você comprou: foi ele quem contratou o envio com a HYWL. O site da HYWL não traz telefone nem e-mail, apenas 待补充 ("a adicionar").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (página inicial)](https://www.szhywl.it.com/) – nome da empresa, Shenzhen, 2013, clientes e serviços, entrega no exterior, os dois botões do rastreador, endereço em Yantian, telefone e e-mail "a adicionar"
- [Huiyi Logistics: 物流轨迹查询 (rastreamento)](https://www.szhywl.it.com/track.html) – rastreador público, pedidos e rastreamento mantidos no sistema interno, mensagens dele, horários impressos como armazenados, link que abre um pacote
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – imposto de € 3 por tipo de produto até € 150 desde 1º de julho de 2026, taxa de manuseio de € 2 desde 1º de novembro de 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nomes, formatos de código e correspondência fraca, links, códigos, redações e status, metade em inglês de etapas bilíngues, locais e códigos postais, horário de Pequim, etapas datadas no futuro retidas, sem empresa entregadora, o que o Peek mostra e omite
:::
