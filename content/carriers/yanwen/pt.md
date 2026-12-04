---
title: Yanwen tracking: rastrear encomenda, estados e contactos
description: Rastrear uma encomenda Yanwen em Portugal: como é o número, o que quer dizer cada estado em inglês, quem faz a entrega e a quem perguntar quando fica parada.
slug: rastrear-encomenda-yanwen
published: 2026-10-11
updated: 2026-11-17
---

A Yanwen é uma empresa chinesa de logística, fundada em Pequim em 1998, que envia para o estrangeiro as encomendas de vendedores online e as entrega a uma transportadora local para o último troço. Para rastrear a encomenda, escreve o número no site de seguimento da Yanwen, o [track.yw56.com.cn](https://track.yw56.com.cn/en/index), ou cola-o na caixa acima. O número vem da loja ou do marketplace onde compraste, nos detalhes de envio da encomenda.

## Número de tracking Yanwen: como é

A Yanwen não publica nenhum número de exemplo nem páginas de ajuda para quem recebe. As formas que as encomendas Yanwen trazem, com algarismos inventados:

| Número | De quem é |
| --- | --- |
| `BYS123456789` | BYS e 9 algarismos: Yanwen. |
| `UL000000005YP` | Duas letras, 9 algarismos e YP no fim: Yanwen. Nas encomendas lidas, UL e UK são os inícios mais comuns. |
| `YWABC123456789012` | YW, três letras e 12 algarismos: o número de última milha de uma encomenda entregue nos Estados Unidos. |
| `RR000000005CN` | A mesma forma postal, mas a acabar em CN: [Correios da China](carrier:china-post), não a Yanwen. |
| `RR000000005PT` | A acabar em PT: um número dos [CTT](carrier:ctt), não da Yanwen. |
| `YT1234567890123456` | Não é Yanwen: é da [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Não é Yanwen: é uma referência logística do AliExpress, vê a página da [Cainiao](carrier:cainiao). |

Um número Yanwen com forma postal acaba sempre em YP; qualquer outro fim pertence a outro correio. A página de resultados da Yanwen mostra dois números: o «Tracking Number», que é o da Yanwen, e o «Last Mile Tracking», que é o da transportadora que entrega no teu país. Nas encomendas para Portugal que foram lidas, esse número local começava por CNPRT. Se a loja te deu o número local, o site da Yanwen também responde a ele. Se não encontras número nenhum, pede-o à loja.

O site da Yanwen aceita até 100 números de uma vez, mas a pesquisa por conta própria só cobre guias do último ano. Não segue produtos dos Correios da China: esses procuram-se nos sites dos Correios da China.

## Estados Yanwen: o que quer dizer cada um

O site de seguimento da Yanwen só existe em inglês e em chinês, e as linhas das leituras da própria Yanwen aparecem em inglês nas duas versões: não há versão em português. As que vês mais, pela ordem em que a encomenda as encontra:

| A Yanwen escreve | O que quer dizer para ti |
| --- | --- |
| `Order processed by shipper` | O vendedor registou o envio. A Yanwen ainda não tem a encomenda. |
| `Yanwen Pickup Scan` | A Yanwen já tem a encomenda, na China. |
| `Yanwen facility - Outbound` | Saiu do centro de triagem da Yanwen. |
| `Tendered for Delivery` | Entregue para a viagem para o estrangeiro, minutos depois de sair do centro de triagem da Yanwen e antes da alfândega de exportação. Apesar das palavras, ainda não é a entrega. |
| `International shipment release - Export` | Passou a alfândega de exportação, na China. |
| `Port of departure - Departure` | Foi entregue à companhia aérea e partiu. |
| `Port of destination - Arrival` | Chegou ao país de destino ou perto dele. |
| `International shipment release - Import` | A alfândega de importação libertou-a. |
| `Batch delivery to carrier` | Foi entregue à transportadora local. A seguir vêm as leituras dela. |
| `Your shipment has arrived at sorting center` | Chegou ao centro de triagem da transportadora local. |
| `Your shipment is out for delivery` | Saiu para entrega. |
| `Your shipment has been delivered successfully` | Entregue. |

`Order Submited.` (com o erro de ortografia da Yanwen) e `Waybill Generated` querem dizer o mesmo que a primeira linha: só existe a etiqueta, e a encomenda pode ainda nem ter saído do vendedor. `Shipping Order Created.` é o aviso de encomenda de um parceiro: o Peek mantém o estado que a encomenda já tinha. `Pick up by local carrier at destination port` quer dizer o mesmo que `Batch delivery to carrier`. Daí em diante, as linhas são da transportadora local, também em inglês: nas encomendas para Portugal, `Shipment order created` é o registo dela, e `Your shipment has been accepted by delivery carrier` quer dizer que já recebeu a encomenda, ainda não que a entregou. Uma transportadora escreve em maiúsculas e sem se identificar: `ARRIVE TRANSITHUB` (o seu centro de trânsito), `TASK ASSIGNED` (a entrega atribuída) e `ORDER SORTED` (a triagem), todas «Em trânsito» no Peek. Em Itália, `First parcel scan along Poste Italiane’s logistic network` é a primeira leitura da Poste Italiane depois da passagem pela Yanwen, não uma nova recolha («Em trânsito»). A linha da DHL `The recipient has selected a Packstation as the new delivery address.` pode aparecer quando a encomenda ainda está na China: só regista que escolheste uma Packstation da DHL como nova morada de entrega, por isso o Peek mantém o estado que a encomenda já tinha e não lhe atribui nenhum local.

Algumas encomendas passam para os Correios da China depois de `Yanwen facility - Outbound`. A Yanwen mostra então as leituras dos Correios da China em chinês, explicadas na página dos [Correios da China](carrier:china-post); `中国邮政已收取邮件` é essa passagem. `【…】退回，备注:安检退回` quer dizer que o controlo de segurança de um centro de triagem recusou a encomenda, e o centro resolve o problema antes de a reenviar: não volta para o vendedor. O Peek mostra-a como «Problema reportado».

Por cima das leituras, a Yanwen arruma cada encomenda numa categoria. `Info_Received` é a fase da etiqueta. `In_Transportation` cobre tudo, do voo à alfândega e ao troço local. `End_of_Tracking` quer dizer que a Yanwen deixou de seguir a encomenda: não diz onde ela está, e não é nem uma entrega nem uma perda. `Not_Found`, com a linha `No information was found`, quer dizer que a Yanwen não tem nada com esse número. Uma encomenda entregue mostra os dias que demorou, por exemplo «Delivered（7d）».

## Quem entrega a Yanwen em Portugal

A Yanwen não entrega na Europa: diz que trabalha «with local carriers to fulfill the last mile package delivery». Quando nomeia essa transportadora, a página de resultados mostra uma caixa de notas com «Distributor», «Distributor Website» e «Contact Number». Nas encomendas para Portugal que foram lidas, essa caixa estava vazia, e a Yanwen não diz em lado nenhum quem entrega cá. Quem tem a tua, dizem-no as linhas depois de `Batch delivery to carrier` e o número do «Last Mile Tracking».

Quem entrega depende do país e do serviço que a loja escolheu. Na lista de produtos da Yanwen, em chinês, há uma linha para as ilhas de Espanha e de Portugal, e linhas noutros países com transportadoras como a Colissimo em França ou a DHL na Alemanha. São nomes de produtos para vendedores, não dizem quem entrega uma encomenda concreta. Na Austrália, a Yanwen entrega as encomendas em lotes à J&T Express Australia, no porto de chegada; as leituras da J&T aparecem depois no histórico da Yanwen, e o Peek mostra a recolha pela J&T como «Em trânsito».

As tentativas de entrega, os avisos, a mudança de dia e o tempo que a encomenda fica à espera seguem as regras da transportadora local: a Yanwen não publica nenhuma. `Available_For_Pick_Up` quer dizer que a encomenda está à tua espera num ponto de levantamento; `Undelivered`, que a entrega falhou. Para pedir uma nova entrega, usa o número do «Last Mile Tracking» com a transportadora que o seguimento mostrar.

Na página de resultados, cada leitura mostra o seu fuso horário GMT.

## Encomenda Yanwen parada, perdida ou devolvida

**Ainda sem seguimento.** Enquanto a encomenda está em `Info_Received`, o vendedor criou a etiqueta mas pode ainda não a ter entregue à Yanwen. Pergunta à loja quando a enviou.

**Parada há dias.** Quando já está com a transportadora local, vê o seguimento dela com o número do «Last Mile Tracking». Mais em [porque é que o tracking não atualiza](guide:tracking-not-updating).

**Retida na alfândega.** Na linha da Yanwen para a UE, segundo a ficha do produto, todos os impostos e taxas ficam a cargo do remetente, ou seja, do vendedor. Desde 1 de julho de 2026, estas compras pagam 3 € de direitos por tipo de produto até 150 €, e desde 1 de novembro de 2026 a UE junta uma taxa de tratamento de 2 € por tipo de produto, seja qual for o valor. As fichas da Yanwen não dizem quem paga esses 2 €. Se te pedirem para pagar, confirma com a loja e lê [encomenda retida na alfândega](guide:customs).

**Dada como entregue e não a tens.** Quem fez a entrega foi a transportadora local, por isso começa por ela e depois fala com a loja. Se o site da transportadora a der como entregue, a Yanwen ajuda a loja a procurá-la, mas não a indemniza. Vê [encomenda dada como entregue mas não recebi](guide:delivered-not-received).

**Perdida, danificada ou devolvida.** A Yanwen não publica processo de reclamação, prazo nem indemnização para quem recebe. Os sites dela são para vendedores, e é a loja ou o marketplace que tem o contrato com a Yanwen: pede-lhe o reembolso ou um novo envio. Avisa-a depressa: a loja pode pedir uma pesquisa a partir de 10 dias depois do envio, e nenhuma passados 60. Se a encomenda não puder ser entregue no destino e a loja não pedir nova entrega, é destruída por defeito. `Exception` e `Returned` são as categorias da Yanwen para estes casos.

**Encomendas mais antigas.** As guias deixam de aparecer na pesquisa por conta própria ao fim de um ano; segundo um aviso da Yanwen, uma pessoa da linha de apoio ainda as consegue procurar.

## Yanwen contacto: telefone e e-mail

A Yanwen indica estes canais:

- **Linha de apoio:** 400-108-5656, de segunda a sábado, das 9:00 às 18:00, segundo a página de contacto em chinês. Um número 400 é um número de serviço chinês; a Yanwen não diz se funciona a partir do estrangeiro nem em que línguas atende.
- **E-mail:** marketing@yw56.com.cn, o único endereço do site em inglês. A Yanwen não diz que é um endereço de apoio.
- **Outros canais:** um chat no canto inferior direito do yw56.com.cn, um portal de clientes e uma conta WeChat, tudo em chinês e pensado para vendedores.

A Yanwen não publica nenhum contacto para Portugal nem para outro país europeu. Para a compra, a loja ou o marketplace responde mais depressa; para a entrega, usa a transportadora e o número que o seguimento mostrar.

## Rastrear encomenda Yanwen com o Peek

O [Peek](/) reconhece logo os números BYS, os números YP e os números YW dos Estados Unidos. Um número YP com o algarismo de controlo errado não é reconhecido como Yanwen: escolhe a Yanwen em «Alterar». Uma ligação do track.yw56.com.cn com `nums=` é lida como Yanwen seja qual for o número, por isso também serve para o número local.

Mostra o estado, o histórico com a cidade ou região de cada leitura num mapa, a hora da entrega, o país de destino e a transportadora local com o número dela («Entrega:» seguido do nome, ou «Anunciada a …, ainda não recebida» enquanto o Peek encontrar a encomenda apenas anunciada a essa transportadora, sem nenhuma leitura dela). Quando a Yanwen nomeia uma transportadora local que o Peek conhece e o número lhe corresponde, ou quando o número local tem uma forma que o Peek reconhece com certeza, o Peek pergunta a essa transportadora e passa para ela assim que ela mostra novidades mais recentes. Um número YP para Portugal nunca passa para os CTT só por ter forma postal. A Yanwen não dá data prevista de entrega; o Peek não mostra ponto de levantamento e deixa de fora as referências de encomenda, os contactos e os códigos postais.

As horas são lidas no fuso GMT da Yanwen e mostradas no fuso horário do teu dispositivo; as leituras repetidas desaparecem. As linhas aparecem como a Yanwen as escreve, salvo umas poucas que o Peek conhece tal e qual, como «Delivered», que mostra em português. Qualquer leitura com o código de entrega da Yanwen conta como entregue. Enquanto tens a encomenda aberta, ou no dia da entrega com as notificações ativas, o Peek verifica até de 10 em 10 minutos e até de 2 em 2 minutos quando a encomenda sai para entrega: só nesse dia, a partir das 6h, hora local, e enquanto o próprio seguimento da Yanwen responder; caso contrário, de hora a hora. Apenas através de serviços de seguimento, verifica de hora a hora, de 3 em 3 horas após um dia sem movimento e até de 15 em 15 minutos no dia da entrega nas mesmas condições. Quando outra transportadora fica com a entrega, o Peek segue o ritmo próprio dessa transportadora. Pode enviar-te notificações: «Todos os registos», «Passos importantes» ou «Só a entrega». Depois de dois dias sem novidades, ou de 12 horas se a encomenda ainda estiver em «Etiqueta criada» ou «Aceite pela transportadora», o Peek passa a consultar apenas uma vez por hora, e de 6 em 6 horas após sete dias sem novidades em «Etiqueta criada». Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Não pode contactar a Yanwen nem a loja por ti.

## Perguntas sobre o tracking Yanwen

### Yanwen, o que é?

É uma empresa de logística chinesa, fundada em Pequim em 1998, que leva encomendas de vendedores online para 214 países, diz ela. Segundo o seu perfil, tornou-se em 2015 transportadora recomendada de plataformas como o AliExpress e o eBay.

### O que quer dizer Yanwen Pickup Scan?

Quer dizer que a Yanwen já recebeu a encomenda do vendedor, na China. Seguem-se `Yanwen facility - Outbound`, a alfândega de exportação e o voo.

### Quanto tempo demora uma encomenda Yanwen?

A Yanwen não publica prazos de entrega para quem recebe, por isso guia-te pela estimativa que a loja ou o marketplace mostra para a tua encomenda. Para encomendas da China em geral, vê [rastrear encomendas da China](guide:tracking-from-china).

### A Yanwen tem contacto em Portugal?

Não: a Yanwen não publica telefone, e-mail nem morada em Portugal. Fala com a loja sobre a compra e com a transportadora local sobre a entrega.

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – site de seguimento, línguas, colunas dos resultados, categorias, caixa de notas, linha de apoio
- [Yanwen: 燕文追踪 (seguimento, em chinês)](https://track.yw56.com.cn/) – leituras em inglês, aviso sobre os Correios da China
- [Yanwen: YANWEN EXPRESS, página inicial](https://www.yw56.com.cn/en/) – empresa, Pequim em 1998, último troço por transportadoras locais, linha de apoio, e-mail
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress e eBay, 214 países
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – linha de apoio, e-mail
- [Yanwen: 联系我们 (contactos)](https://www.yw56.com.cn/webfile/联系我们/) – horário da linha de apoio, linhas de produtos (ilhas de Espanha e Portugal, Colissimo, DHL)
- [Yanwen: 燕文TemuY2欧盟快线 (ficha da linha para a UE, em chinês)](https://www.yw56.com.cn/cn/wishDetail.html?productCode=1938&productName=燕文TemuY2欧盟快线-普货) – impostos e taxas a cargo do remetente, pesquisa dos 10 aos 60 dias, entregue segundo a transportadora: ajuda sem indemnização, destruição sem nova entrega
- [Comissão Europeia: EU Customs Reform (em inglês)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € de direitos por tipo de produto até 150 € desde 1 de julho de 2026, taxa de 2 € desde 1 de novembro de 2026
- [Comissão Europeia: Guidance on EUR 3 customs duty (PDF, em inglês)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – taxa de 2 € por tipo de produto, como os 3 €, seja qual for o valor
- [Yanwen: 关于官方快件查询入口及服务的通告 (canais oficiais de seguimento)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 números, limite de um ano, pesquisa por telefone, chat, portal, WeChat
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê e mostra, leituras da J&T Express Australia depois da entrega em lotes, aviso da DHL sobre a Packstation, leituras de uma transportadora em maiúsculas, primeira leitura da Poste Italiane
:::
