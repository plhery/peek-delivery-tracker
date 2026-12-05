---
title: Seguimento HYWL: números TRK Huiyi Logistics e registos
description: Segue uma encomenda HYWL (Huiyi Logistics, 汇一物流) da China: formato dos números TRK, significado dos registos em inglês e chinês e a quem perguntar.
slug: seguimento-hywl
published: 2026-11-29
updated: 2026-11-29
---

A Huiyi Logistics (HYWL, 汇一物流) é a 深圳市汇一物流有限公司, uma empresa de logística de Shenzhen, China, que envia encomendas para o estrangeiro para vendedores online. Se uma loja enviou o teu pedido com a HYWL, o teu número é TRK e mais doze caracteres, ou quatro letras, dois dígitos, D, quatro dígitos e quatro letras: cola-o na caixa acima. O rastreador da HYWL está no seu site, em chinês, e os seus passos surgem em inglês, em chinês ou em ambos. A HYWL não indica o nome da empresa que entrega no teu país.

## Número de seguimento da HYWL: como é

Os números da HYWL existem em dois formatos, ambos com 15 caracteres. Com caracteres inventados:

| Número | O que é |
| --- | --- |
| `TRK000000000000` | TRK e doze caracteres, cada um um dígito ou uma letra de A a F: o formato que o site da HYWL dá como exemplo. |
| `AAAA00D0000AAAA` | Quatro letras, dois dígitos, D, quatro dígitos e quatro letras: o outro formato da HYWL. |
| `TRK00000000000` | Apenas onze caracteres após TRK: não é o formato da HYWL. Verifica se falta algum carácter. |

Nenhuma outra transportadora no catálogo do Peek usa qualquer destes formatos, mas ambos são apenas correspondências fracas, pelo que o Peek consulta o rastreador da HYWL antes de considerar o número como sendo da HYWL (mais abaixo). Espaços, hífenes e minúsculas não importam no Peek. O rastreador da HYWL lê o número exatamente como é escrito, por isso escreve-o lá em maiúsculas.

**Onde encontrar.** O vendedor regista a encomenda com a HYWL e transmite o número, no e-mail de envio ou na página do pedido. Se não o encontrares, consulta [como encontrar o teu número de seguimento](guide:find-tracking-number).

**Uma ligação de seguimento.** Uma ligação para o rastreador da HYWL que termine em `?number=` ou `?trackingNumber=` e um número abre essa encomenda. Cola a ligação inteira no Peek: ele lê o número e associa logo a encomenda à Huiyi Logistics.

## Estados de seguimento da HYWL explicados

O registo da HYWL atribui a cada passo um estado e uma descrição. O rastreador mostra o estado da encomenda no topo e, depois, a hora, a descrição e o local de cada passo, do mais antigo para o mais recente. Os estados:

| Estado da HYWL | O que significa para ti | O Peek mostra |
| --- | --- | --- |
| `Picked Up` | A HYWL tem a encomenda. | "Aceite pela transportadora" |
| `In Transit` | Tudo desde a saída do ponto de recolha da HYWL na China até ao percurso dentro do teu país. | "Em trânsito" |
| `Customs` | Um passo aduaneiro. Os que constam do código do Peek dizem que a alfândega de exportação da China terminou. | "Em trânsito" para esses, "Na alfândega" para qualquer outro |
| `Out for Delivery` | Em distribuição. | "Em distribuição" |
| `Delivered` | Entregue. | "Entregue" |

As descrições dizem mais. Pela ordem em que a encomenda as recebe:

| A HYWL diz | O que significa para ti | O Peek mostra |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | A HYWL (SZHYWL) recebeu a encomenda. É o primeiro passo, com uma cidade e um código de posto. | "Aceite pela transportadora" |
| `Departed Pickup Point`, `离开收寄点` | Saiu do ponto onde a HYWL a recebeu. | "Em trânsito" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Num centro de processamento na China e depois a sair dele. | "Em trânsito" |
| `邮件到达处理中心`, `邮件离开处理中心` | Chegou a um centro de processamento e depois saiu dele. | "Em trânsito" |
| `Received by Carrier`, `承运商接收` | A transportadora da linha da HYWL recebeu a encomenda da HYWL. Não é um envio novo. | "Em trânsito" |
| `Departure from`, `启运` | Saiu do local indicado entre parênteses. | "Em trânsito" |
| `In Transit`, `快件在该国内转运中, 干线中转` | A caminho. O texto em chinês diz que circula dentro da China, no transporte principal. | "Em trânsito" |
| `Customs Clearance Completed`, `出口清关完成` | A alfândega de exportação na China está concluída. Não é a alfândega do teu país. | "Em trânsito" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Saiu de um centro internacional e chegou a um centro de trânsito no percurso. | "Em trânsito" |
| `Arrival at` | Chegou ao país de destino, indicado pelo respetivo código entre parênteses. | "Em trânsito" |
| `邮件在该国内转运中` | A circular dentro do país de destino. | "Em trânsito" |
| `Arrival at Processing Center`, `Departure from Processing Center` | Num centro de processamento do teu país e depois a sair dele, com a tua cidade entre parênteses. | "Em trânsito" |
| `Dispatching`, `出门投递` | Em distribuição. | "Em distribuição" |
| `Delivered`, `已妥投` | Entregue. | "Entregue" |

**Locais.** Os passos da HYWL no teu país indicam a tua localidade e código postal, e o primeiro passo indica uma cidade e um código de posto. O Peek dá a cada passo apenas a localidade como local, mas o texto do passo mantém o código postal e qualquer nome após "signed by" ou 签收人, tal como a HYWL os escreve. Uma ligação partilhada mostra a entrega como "Entregue" e omite os outros passos que indicam a tua localidade e código postal.

**Passos em duas línguas.** Quando a HYWL escreve um passo em inglês e depois em chinês com o mesmo local (`Dispatching`, seguido de `出门投递`, por exemplo), o Peek mantém apenas a metade em inglês, com o local entre parênteses retos.

**Horas.** O rastreador da HYWL imprime cada hora sem fuso horário. Os passos cujo local aparece em chinês, ou em Shenzhen, Guangzhou, Dongguan, Huizhou ou Hong Kong, estão na hora de Pequim: no inverno, 20:00 lá são 12:00 em Londres e 7:00 em Nova Iorque.

**Passos datados no futuro.** A página de seguimento da HYWL indica que a sua equipa cria os pedidos e mantém o respetivo seguimento num sistema interno. O seu registo pode incluir passos datados depois do momento em que consultas, e o rastreador da HYWL mostra-os mesmo assim, sob um estado que também pode estar adiantado. O Peek retém cada um desses passos do rastreador da HYWL até a respetiva hora passar: um passo na China pela hora de Pequim, qualquer outro pela hora lida como UTC. O Peek rege-se pelos passos que mantém, não pelo estado da HYWL. Um passo datado no futuro ainda não aconteceu, nem mesmo `Delivered`.

## Quem entrega as encomendas da HYWL

O site da HYWL diz que oferece linhas com entrega no estrangeiro, mas não nomeia nenhuma empresa que as entregue, e o rastreador da HYWL não indica nem a empresa nem o respetivo número para a encomenda. O código do Peek também não nomeia nenhuma, para país algum. Assim, o Peek não sabe quem entrega as encomendas da HYWL nos EUA, no Reino Unido, na Irlanda, no Canadá ou na Austrália, e não pode transferir a encomenda para elas.

Os próprios passos da HYWL vão até à entrega: `Dispatching` e depois `Delivered`. O Peek não encontrou prazos de entrega da HYWL nem regras para tentativas de entrega, avisos, pontos de levantamento ou prazos de guarda: pertencem à empresa que faz a entrega. Se uma entrega correr mal, pergunta ao vendedor qual é a empresa que entrega a tua encomenda e pede o número de seguimento dela; depois consulta [entrega falhada](guide:missed-delivery).

## Encomenda da HYWL não chega ou seguimento parado

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** O rastreador da HYWL mostra isto quando não encontra o número ou não consegue responder: "não é possível obter o seguimento de momento, verifica se o número está certo ou tenta mais tarde". Confere o número carácter a carácter, em maiúsculas. Se não surgir nada após alguns dias, pergunta ao vendedor se a encomenda foi mesmo enviada.

**"已查到单号，暂无更多轨迹节点。"** "Número encontrado, sem mais passos de seguimento de momento": o pedido existe, mas a HYWL ainda não adicionou nenhum passo. Pergunta ao vendedor quando a encomenda foi entregue à transportadora.

**O rastreador da HYWL mostra mais do que o Peek.** O Peek retém os passos do rastreador da HYWL datados depois do momento em que verifica, pelo que a página da HYWL pode mostrar passos que o Peek não mostra. Confere as horas deles: um passo datado no futuro ainda não aconteceu. Guia-te pela estimativa de entrega dada pela loja e pergunta ao vendedor quando passar. Mais em [porque o seguimento deixa de atualizar](guide:tracking-not-updating) e [seguir uma encomenda da China](guide:tracking-from-china).

**Nada após `Arrival at`.** A encomenda chegou ao teu país. Na Irlanda e no resto da UE, uma encomenda online de fora da UE paga um direito aduaneiro de 3 € por tipo de produto quando vale 150 € ou menos (desde 1 de julho de 2026) e, desde 1 de novembro de 2026, uma taxa de tratamento da UE de 2 € por tipo de produto qualquer que seja o valor. A HYWL não indica quem os paga. Se te pedirem encargos de importação, consulta [encomendas retidas na alfândega](guide:customs). Se ficar parada vários dias, pergunta ao vendedor que empresa a entrega e com que número.

**`Delivered`, mas não chegou nada.** Confere primeiro a hora do passo: se ainda está no futuro, o passo não aconteceu. Se já passou, avisa o vendedor e pergunta que empresa entregou. Consulta [entregue mas não recebida](guide:delivered-not-received).

**Perdida ou devolvida.** O vendedor contratou o envio com a HYWL, por isso é ao vendedor, ou ao marketplace, que deves pedir reembolso ou uma nova encomenda. Consulta [encomendas perdidas](guide:lost-parcel) e [devolvida ao remetente](guide:returned-to-sender).

## Número de contacto e apoio ao cliente da HYWL

Tal como verificado a 30 de outubro de 2026, o site da HYWL está em chinês e destina-se a vendedores que contratam envios. Indica uma morada no distrito de Yantian, em Shenzhen, e 待补充 ("por adicionar") onde deviam constar o telefone e o e-mail.

O vendedor contratou a encomenda com a HYWL e é a ele que deves perguntar pelo teu pedido, ou ao marketplace se o vendedor não responder.

## Segue uma encomenda da HYWL com o Peek

O [Peek](/) não pode ter certeza de um número da HYWL apenas pelo formato. Cola-o mesmo assim: o Peek segue mais de 5 500 transportadoras. Enquanto o adicionas, o Peek pergunta ao rastreador da HYWL ("A verificar serviços de seguimento…") e mostra "Huiyi Logistics tem esta encomenda." quando o rastreador conhece o número. Caso contrário, carrega em "Alterar" e escolhe Huiyi Logistics em "Corresponde a este número" (escrever HYWL ou 汇一物流 também a encontra), ou usa "Alterar transportadora" numa encomenda que já adicionaste.

Se adicionares um número TRK sem escolher transportadora e a HYWL ainda não o listar, o Peek mostra "Provavelmente Huiyi Logistics" e "À espera do primeiro registo de Huiyi Logistics", e continua a perguntar. Ao fim de uma semana, pede-te que verifiques o número ou escolhas outra transportadora.

O Peek mostra o estado, cada passo com o seu local e o país de destino quando o registo da HYWL o indica. Lê os passos na China na hora de Pequim, calcula o fuso horário dos restantes a partir do local ou do troço em que a encomenda seguia e mostra todas as horas no fuso horário do teu dispositivo, das mais recentes para as mais antigas; em peektracker.com e nas apps para iPhone e Android, o histórico termina com "Horas no teu fuso horário:" e o respetivo nome. Omite o país de origem. Enquanto a encomenda está a caminho, o percurso no teu próprio mapa pode terminar na tua localidade; as ligações partilhadas não o mostram. A HYWL não indica data prevista de entrega, peso, empresa entregadora nem o seu número, nome do remetente ou destinatário nem comprovativo de entrega, pelo que o Peek não mostra nenhum deles.

Quando o rastreador da HYWL não está acessível, o Peek pergunta antes a serviços de seguimento e mostra o histórico que estes têm, nas suas próprias palavras. As cópias deles podem mostrar passos datados no futuro, mas um passo datado mais de uma hora após a verificação do Peek nunca se torna o estado da encomenda. Portanto, verifica a hora de cada passo.

O Peek mantém-se no rastreador da HYWL: se o vendedor te der o número da empresa que entrega, adiciona-o como uma encomenda separada. Enquanto tens a encomenda aberta, ou no dia de entrega com notificações ligadas, o Peek verifica até de 10 em 10 minutos. Com `Dispatching` ou `出门投递`, a encomenda mostra "Em distribuição" e, nas mesmas condições, o Peek verifica até de 2 em 2 minutos, mas apenas enquanto o próprio rastreador da HYWL responder, no dia desse passo e a partir das 6:00 hora local; enquanto os serviços de seguimento responderem, é de hora a hora, de 3 em 3 horas após um dia sem novidades, e até de 15 em 15 minutos nesse dia, apenas enquanto tiveres a encomenda aberta ou as notificações ligadas. Caso contrário, e após dois dias sem novidades (12 horas enquanto a encomenda continuar a mostrar "Etiqueta criada" ou "Aceite pela transportadora"), o Peek verifica de hora a hora, e de 6 em 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Pode notificar-te de todos os registos, apenas passos importantes ou só a entrega: "Passos importantes" abrange `Dispatching` e `Delivered`, não a alfândega de exportação nem a triagem da HYWL. O Peek não pode contactar a HYWL nem o vendedor por ti.

## Perguntas sobre o seguimento da HYWL

### O que é a HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), uma empresa de logística de Shenzhen, China. Diz ter sido fundada em 2013 e enviar encomendas para o estrangeiro para vendedores online transfronteiriços e empresas comerciais. Os seus números começam por TRK ou têm um D entre dígitos.

### Onde posso seguir uma encomenda da HYWL?

Na caixa acima, ou no rastreador da HYWL em szhywl.it.com, em chinês: escreve o número em maiúsculas e carrega em 官网查询. O outro botão, 17TRACK 查询, abre o mesmo número no 17TRACK, um serviço de seguimento.

### O que significam 出门投递 e 已妥投 no seguimento da HYWL?

出门投递 significa em distribuição, `Dispatching` na formulação inglesa da HYWL. 已妥投 significa entregue: `Delivered`. Confere a hora do passo: o rastreador da HYWL também mostra passos datados no futuro, e esses ainda não aconteceram.

### Quem entrega encomendas da HYWL no meu país?

A HYWL não indica, e o seu rastreador não mostra empresa entregadora nem número; o código do Peek também não nomeia nenhuma. Pergunta ao vendedor que empresa entrega a tua encomenda.

### Quem contacto sobre uma encomenda da HYWL desaparecida?

O vendedor a quem compraste: foi ele que contratou o envio com a HYWL. O site da HYWL não apresenta telefone nem e-mail, apenas 待补充 ("por adicionar").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (página inicial)](https://www.szhywl.it.com/) – nome da empresa, Shenzhen, 2013, clientes e serviços, entrega no estrangeiro, os dois botões do rastreador, morada em Yantian, telefone e e-mail "por adicionar"
- [Huiyi Logistics: 物流轨迹查询 (seguimento)](https://www.szhywl.it.com/track.html) – rastreador público, pedidos e seguimento mantidos no sistema interno, as suas mensagens, horas impressas tal como guardadas, a ligação que abre uma encomenda
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – direito aduaneiro de 3 € por tipo de produto até 150 € desde 1 de julho de 2026, taxa de tratamento de 2 € desde 1 de novembro de 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nomes, formatos de número e a sua correspondência fraca, ligações, códigos, formulações e estados, metade inglesa de passos bilingues, locais e códigos postais, hora de Pequim, passos datados no futuro retidos, sem empresa entregadora, o que o Peek mostra e omite
:::
