---
title: Seguimento JCEX: números JCZ, estados e quem entrega
description: Segue uma encomenda JCEX da China: formato do número de guia JCZ, significado de cada estado, quem entrega no teu país e a quem perguntar se parar.
slug: seguimento-jcex
published: 2026-11-29
updated: 2026-11-29
---

A JCEX (佳成国际, Jiacheng International Logistics) é uma empresa de logística de Hangzhou, China, que envia encomendas para o estrangeiro por conta de vendedores online e as entrega a uma transportadora do teu país para o último troço, como a [USPS](carrier:usps) nos Estados Unidos ou a Colissimo em França. Segue o número no rastreador da JCEX, [track.jcex.com](https://track.jcex.com/), ou na caixa acima. A loja fornece-o juntamente com os dados de envio da tua encomenda.

## Número de seguimento da JCEX: como é

A JCEX não publica um formato de número. Os seus números de guia começam por JCZ e terminam em DH ou IN. Com dígitos inventados:

| Número | O que é |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 dígitos e DH (ou IN, como em `JCZ1234567890IN`): uma guia da JCEX. |
| `JCZ123456789DH` | Apenas 9 dígitos: um número mal escrito, não segue o formato da JCEX. |

Minúsculas e espaços não fazem diferença no Peek. O rastreador da JCEX aceita até 100 números de cada vez, separados por vírgulas.

**Onde encontrar.** Nenhuma página da JCEX explica como recebes o número. O vendedor regista a encomenda e indica o número no e-mail de envio ou na página do pedido. Se não o encontrares, consulta [como encontrar o teu número de seguimento](guide:find-tracking-number).

**Um segundo número.** O rastreador da JCEX pode mostrar um segundo número, `跟踪单号` (número de seguimento), ao lado da guia quando a JCEX o preenche. O Peek não o lê: quando a USPS ou a Colissimo fazem a entrega, os seus registos aparecem no histórico da JCEX.

## Estados de seguimento da JCEX explicados

O rastreador da JCEX existe apenas em chinês, mas o texto de cada linha pode estar em inglês, em chinês ou em ambos, após um desvio UTC, uma hora e um local. As linhas mais habituais, pela ordem em que costumam surgir, com o que o Peek mostra enquanto cada uma é a mais recente:

| A JCEX diz | O que significa para ti | O Peek mostra |
| --- | --- | --- |
| `Shipment order info received` | O vendedor enviou o pedido à JCEX. A JCEX ainda não tem a encomenda. | "Etiqueta criada" |
| `Arrive at the delivery point` | O armazém da JCEX na China recebeu a encomenda. Não é o teu ponto de entrega local. | "Em trânsito" |
| `Item outbound in sorting center` | Saiu do centro de triagem da JCEX. | "Em trânsito" |
| `Departed from origin facility to airport` | A caminho do aeroporto. | "Em trânsito" |
| `Flight dispatched（航班已飞）` | O voo partiu. | "Em trânsito" |
| `Flight arrived（航班已落地）` | Aterrou no país de destino. | "Em trânsito" |
| `Customs held（清关中）` | Alfândega de importação. A parte em chinês diz "em desalfandegamento": não significa necessariamente um problema. | "Na alfândega" |
| `Clearance processing complete（清关完成）` | Passou pela alfândega. | "Em trânsito" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | À espera do camião para a transportadora que entrega. | "Em trânsito" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Entregue no depósito da transportadora final, não a ti. | "Em trânsito" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | A transportadora final já tem a encomenda. | "Em trânsito" |
| `out for delivery` | Em distribuição. | "Em distribuição" |
| `Delivered` | Entregue a ti. | "Entregue" |

`The order information has been sent` e `货物电子信息已经收到` significam o mesmo que a primeira linha, e `到达收货点(包裹已入库)` indica que um ponto de recolha da JCEX deu entrada à encomenda. `under clearance` corresponde à alfândega de importação e `CUSTOMS CLEARANCE COMPLETE` ao seu fim. `InTransit_Arrival` e `InTransit_Departure` assinalam um centro em Hong Kong, e `turck transferring（卡车运输中）` (ortografia da JCEX) uma encomenda num camião. Após a entrega à transportadora final surgem as linhas próprias dessa transportadora: as da USPS em inglês, como `Departed USPS Regional Facility`, `In Transit to Next Facility` e `ARRIVAL AT POST OFFICE` (todas "Em trânsito"), e as da Colissimo em francês. A linha da Colissimo `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (no centro de distribuição local, em preparação para a rota) aparece como "Em distribuição", e `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` como "Tentativa de entrega". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` é apenas a etiqueta da transportadora final, antes de receber a encomenda: "Etiqueta criada".

Por cima das linhas, o rastreador da JCEX classifica cada encomenda com uma etiqueta de resumo, explicada numa nota: `收到信息` (a aguardar recolha), `运输中` (em trânsito), `到达待取` (a aguardar num ponto de entrega), `派送途中` (em distribuição), `投递失败` (tentativa de entrega falhada), `可能异常` (possível problema), `运输过久` (demasiado tempo em trânsito sem entrega) ou `查询不到` (sem seguimento encontrado).

Dois pormenores causam confusão. A JCEX regista a entrega no depósito da transportadora final como entregue, pelo que a sua página pode assinalar uma encomenda como `已签收` (assinada) enquanto essa transportadora ainda a tem: lê as linhas mais recentes. E `Arrive at the delivery point` surge no início, na China, não perto de ti.

## Quem entrega as encomendas da JCEX

A JCEX não faz a entrega diretamente no teu país. As suas páginas referem que as encomendas pequenas (até 2 kg, por via aérea) são entregues pelos correios, e as encomendas expresso mais pesadas pelos correios ou por uma transportadora comercial. Nos históricos lidos no rastreador da JCEX, a USPS entregou nos Estados Unidos e a Colissimo, o serviço de encomendas da [La Poste](carrier:la-poste), em França.

A JCEX não publica regras sobre tentativas de entrega, avisos, pontos de levantamento ou prazos de guarda: essas regras pertencem à transportadora final, e as suas linhas no histórico da JCEX mostram o que aconteceu. Num histórico francês, a Colissimo indicou que não conseguiu entregar a encomenda e voltaria a colocá-la em distribuição no dia seguinte (exceto domingos e feriados). O Peek não mostra o número próprio dessa transportadora, pelo que deves pedi-lo ao vendedor caso precises de reagendar uma entrega.

## Encomenda da JCEX não chega ou seguimento parado

**Quem resolve.** Os clientes da JCEX são os vendedores que enviam através dela. A JCEX não publica qualquer via de reclamação para destinatários, por isso, em caso de atraso, extravio, dano ou devolução, contacta o vendedor ou o marketplace onde compraste.

**Ainda sem seguimento.** O rastreador da JCEX mostra `查询不到` sem linhas tanto para uma guia nova ainda sem registos como para um número que desconhece; entretanto, o Peek mostra "À espera de JCEX". Se a resposta da JCEX listar a guia, esse estado mantém-se até ao primeiro registo, sem pedir que verifiques o número. Se a JCEX continuar a não reconhecer o número dois dias depois e nenhum outro serviço responder por ele, o Peek indica-o e acrescenta que uma encomenda do estrangeiro pode demorar dias a aparecer. Numa conta Peek, o número só volta a ser verificado 3 e 7 dias depois de adicionado, e deixa de o ser ao fim de 14 dias, salvo se a encomenda for atualizada manualmente ou a sua ligação for aberta. Em qualquer caso, se nada mudar, confirma o número com o vendedor. Se `Shipment order info received` continuar a ser a única linha um dia depois, o Peek assinala que o vendedor ainda não entregou a encomenda à JCEX: pergunta ao vendedor quando o fará.

**Sem atualizações.** A JCEX não indica ao fim de quanto tempo uma encomenda passa a `运输过久`. Se nada mexer, pergunta ao vendedor, que contratou o envio e pode contactar a JCEX. Sabe mais em [porque o seguimento deixa de atualizar](guide:tracking-not-updating) e [seguir encomendas da China](guide:tracking-from-china); para retenções aduaneiras ou encargos de importação, que na UE incluem agora uma taxa de tratamento de 2 € por tipo de produto (em vigor desde 1 de novembro de 2026), consulta [encomendas retidas na alfândega](guide:customs).

**Entregue mas não chegou.** Verifica se a linha de entrega vem da transportadora final e não da passagem da JCEX. Se vier dela, consulta [entregue mas não recebida](guide:delivered-not-received).

## Número de contacto e apoio ao cliente da JCEX

Tal como verificado a 21 de outubro de 2026, a JCEX apresenta um único conjunto de canais, todos na China:

- **Linha direta**: 400-887-1083, número de atendimento na China, das 9:00 às 18:00 hora da China, de segunda a sexta-feira. Encerrado aos fins de semana e feriados.
- **E-mail**: cs@jcex.com.cn, indicado no rodapé do site como endereço para reclamações.
- **WeChat**: conta de apoio ao cliente, indicada no rodapé do site com o mesmo horário.
- **Sede**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

A sua página de contacto lista ainda delegações por toda a China, destinadas a vendedores, sem contacto para destinatários no estrangeiro. Para a encomenda, pergunta ao vendedor; para a entrega final, à transportadora que entrega.

## Segue uma encomenda da JCEX com o Peek

O [Peek](/) identifica logo a JCEX a partir de um número `JCZ…DH` ou `JCZ…IN`, um formato que nenhuma outra transportadora no catálogo partilha. Também podes colar uma ligação de track.jcex.com com `?nums=` e o número. O Peek segue apenas números de guia JCZ da JCEX: para um número de pedido, pede a guia ao vendedor.

O Peek lê o seguimento próprio da JCEX e mostra o estado, o histórico com o local de cada registo num mapa, a hora da entrega e o país de destino. Mostra o texto em inglês de cada linha quando a JCEX o fornece e as linhas da transportadora final tal como esta as escreveu, exceto correspondências exatas como `Delivered`, que surgem nas palavras do Peek. `Arrive at the delivery point` e a entrega no depósito contam como em trânsito, não como pronta para levantamento ou entregue. A hora de cada registo é lida no relógio indicado pela JCEX, o da China ou o do teu país, e apresentada no teu fuso horário. As linhas datadas após a consulta e o calendário que a JCEX por vezes escreve antecipadamente até à passagem não são registos: o Peek deixa-as de fora dos registos e mostra apenas uma vez uma linha que a JCEX repita. Uma linha escrita antecipadamente pela JCEX nunca conta como registo: não altera nenhum estado nem data prevista e não envia alertas. O histórico abre então com "O site de JCEX mostra todo o percurso antecipadamente, entrega incluída. Esses passos não são registos reais." até a encomenda ser entregue ou devolvida, e "Ver" lista essas linhas, a cinzento, cada uma com "Previsto para" e o respetivo dia enquanto esse dia não chega, e "Escrito antecipadamente para" depois de passar. Se uma delas for uma entrega cuja hora já chegou e nenhum registo indicar entrega ou devolução, o Peek acrescenta por baixo do estado: "JCEX mostra estimativas em vez de registos reais. Se tiveres alguma dúvida, contacta o vendedor ou JCEX."

Como a JCEX não identifica a transportadora final e o Peek não lê o segundo número, o Peek segue o número da JCEX até ao fim em vez de mudar para a USPS ou a Colissimo, cujos registos chegam pelo histórico da JCEX. Não mostra data prevista de entrega, serviço nem comprovativo de entrega para a JCEX.

Enquanto tens a encomenda aberta, ou no dia da entrega com as notificações ligadas, verifica até de 10 em 10 minutos, ou de 2 em 2 minutos a partir das 6:00 hora local no dia em que a encomenda sai para distribuição, enquanto o próprio rastreador da JCEX responder (só através de serviços de seguimento, de hora a hora, de 3 em 3 horas após um dia sem novidades e até de 15 em 15 minutos nesse dia); caso contrário, de hora a hora. Pode notificar-te de todos os registos, apenas passos importantes ou "Só a entrega". Após dois dias sem novidades (12 horas enquanto a encomenda continuar a mostrar "Etiqueta criada" ou "Aceite pela transportadora"), o Peek verifica de hora a hora, e de 6 em 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Não pode contactar a JCEX nem o vendedor por ti.

## Perguntas sobre o seguimento da JCEX

### A JCEX é fidedigna?

Sim. A JCEX é a marca da Jiacheng International Logistics, fundada em 2000 em Hangzhou, China, na qual a Huamao Logistics, cotada em Xangai, detém uma participação desde 2021. Declara-se prestadora logística designada para plataformas como Alibaba.com, Cainiao e DHgate.

### O que significa "Arrive at the delivery point" na JCEX?

Significa que o armazém da JCEX na China recebeu a encomenda. Surge perto do início do histórico, antes do voo, e não tem nada a ver com um ponto de entrega perto de ti.

### Porque é que a JCEX diz entregue se eu não tenho a minha encomenda?

A JCEX regista a entrega no depósito da transportadora final como entregue: a linha `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` significa que a transportadora local já a tem. Aguarda as linhas dessa transportadora, que terminam em `Delivered`.

### Quem entrega encomendas da JCEX nos EUA?

Nos históricos para os EUA lidos no rastreador da JCEX, a entrega foi feita pela USPS. As suas linhas, como `ARRIVAL AT POST OFFICE` e `out for delivery`, aparecem no histórico da JCEX.

### Quanto tempo demora a JCEX a entregar?

Na sua linha de pequenas encomendas, a JCEX indica aos vendedores 13 a 16 dias úteis para os Estados Unidos, 8 a 11 para o Reino Unido e 9 a 13 para a Europa. A referência a seguir é a estimativa que a loja deu para a tua encomenda.

:::sources
- [JCEX: 全球轨迹查询平台 (seguimento)](https://track.jcex.com/) – rastreador apenas em chinês, até 100 números, etiquetas de resumo e notas, textos dos registos, transportadoras finais observadas, segundo número vazio, passagem registada como entregue
- [JCEX: 联系我们 (contacto)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linha direta, e-mail, horário, sede, delegações
- [JCEX: 佳成国际物流 (página inicial)](https://www.jcex.com/) – e-mail de reclamações, apoio ao cliente no WeChat, horário, participação da Huamao
- [JCEX: 佳成介绍 (sobre)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – fundada em 2000, vendedores de comércio eletrónico transfronteiriço, Huamao 2021
- [JCEX: site em inglês](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, plataformas servidas, e-mail de reclamações
- [JCEX: 国际小包 (pequenas encomendas)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – até 2 kg, por via aérea, entregue pelos correios, prazos de entrega
- [JCEX: 国际快递与快运 (expresso e carga)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – entregue pelos correios ou transportadoras comerciais
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxa de tratamento da União de 2 € desde 1 de novembro de 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € por tipo de produto vendido à distância, qualquer que seja o valor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek mostra, formato do número, linhas de armazém e passagem, textos dos registos, linhas retransmitidas da USPS e da Colissimo, linhas escritas antecipadamente
:::
