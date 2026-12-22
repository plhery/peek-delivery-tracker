---
title: Seguimento YYpost: códigos YY…CN, estados e entrega
description: Segue uma encomenda YYpost (远邮) da China para Portugal: código YY…CN, significado dos estados, prazos anunciados, alfândega e garantia.
slug: seguimento-yypost
published: 2026-12-22
updated: 2026-12-22
---

A **YYpost** (`深圳市远邮国际物流有限公司`, Shenzhen Yuanyou International Logistics) é uma transportadora transfronteiriça de Shenzhen que envia encomendas da China para a Europa — destacando Reino Unido, França, Alemanha, Itália, Espanha, **Portugal**, Países Baixos, Bélgica e países nórdicos (Suécia, Dinamarca, Noruega, Finlândia) — por linhas próprias e redes postais como [PostNL](carrier:postnl), [Swiss Post](carrier:swiss-post), [Australia Post](carrier:australia-post), [Singapore Post](carrier:singapore-post) e [China Post](carrier:china-post) (ePacket, EMS, ETK). Cola o código `YY…CN` acima no [Peek](/) ou procura-o em `yypostal.com`, cuja página de seguimento está em chinês. Sem código? Vê [como encontrar um número de seguimento](guide:find-tracking-number).

## Como é um número de seguimento YYpost

Um código YYpost tem 13 caracteres, como os números postais internacionais: `YY`, nove dígitos e `CN`. O último dígito calcula-se a partir dos outros oito, o que permite descobrir um erro de escrita. Exemplos inventados:

:::anatomy YY 48291736 7 CN
- YY | Prefixo YYpost
- 48291736 | Série de oito dígitos
- 7 | Dígito de controlo
- CN | Origem (China)
:::

| Número (inventado) | O que é |
| --- | --- |
| `YY482917367CN` | `YY` + 9 dígitos + `CN`: o formato habitual. |
| `YY482917360CN` | O mesmo código com um erro de escrita: o último dígito (`0` em vez de `7`) não condiz com os outros. |

O código vem no e-mail do vendedor ou nos detalhes da compra. Vê [formatos de números](guide:tracking-number-formats).

## O que significam os estados da YYpost

O seguimento da YYpost está em inglês. Cobre o armazém de Shenzhen, o voo via Hong Kong e a alfândega, e depois repete as linhas de quem entrega quando é a [EcoScooting](carrier:ecoscooting) (Portugal e Espanha), a [iMile](carrier:imile) ou a GOFO (Estados Unidos):

| A YYpost mostra | Significado | O Peek mostra |
| --- | --- | --- |
| `Has been put into storage` | Primeira leitura física em Shenzhen. | «Aceite pela transportadora» |
| `create, Shipment order created` | A transportadora local recebeu os dados da encomenda, muitas vezes já depois da saída de Shenzhen: a encomenda não voltou atrás. | «Etiqueta criada» se for a única linha; senão, o estado não muda |
| `Has left the warehouse`, `Export customs clearance completed`, `Handover to airline`, `Flight departure`, `Flight arrival` | Saída de Shenzhen, exportação e voo internacional. | «Em trânsito» |
| `Import clearance start`, `Waiting for import clearance` | Em desalfandegamento ou a aguardar controlo. | «Na alfândega» |
| `Import customs clearance completed`, `Shipment been picked up by the destination partner`, `Package departed from sorting center` | Desalfandegada e em trânsito no parceiro local. | «Em trânsito» |
| `Out of delivery` | Em distribuição local (na [EcoScooting](carrier:ecoscooting), a 1.ª linha conta como «Em trânsito»). | «Em distribuição» |
| `Delivery Exception, …` / `Delivery Failed, …` | Tentativa falhada do estafeta local. | «Tentativa de entrega» |
| `Address Corrected` | Morada corrigida; volta a circular. | «Em trânsito» |
| `Delivered` | Entregue. | «Entregue» |

A YYpost regista cada leitura na hora do local onde foi feita. O Peek converte-as para a tua hora.

## Entrega em Portugal, prazos e alfândega

**Prazos anunciados.** A YYpost dá tempos de referência, sem garantia: **6 a 12 dias** para um pequeno pacote postal registado até Portugal e **6 a 8 dias úteis** pela sua linha europeia.

**Quem entrega.** O site da YYpost não diz quem entrega em Portugal. Se o seguimento mostrar um código que começa por `CNPRT`, é a [EcoScooting](carrier:ecoscooting), a empresa de entregas da Cainiao em Portugal e Espanha: o Peek passa a segui-la assim que ela lê a encomenda. Sem outro código, o Peek pergunta também aos [CTT](carrier:ctt), porque `YY…CN` tem a forma de um número postal. O histórico da YYpost fica sempre guardado.

**Morada errada.** Na linha europeia, a YYpost não faz devoluções nem segunda entrega, salvo acordo com o vendedor. Se a tua morada tiver um erro, avisa já o vendedor.

**Alfândega e IVA na UE.** Uma compra vinda de fora da UE paga IVA e, até 150 €, um direito aduaneiro de **3 € por «adição de mercadorias»** (de 1 de julho de 2026 até 1 de julho de 2028, mesmo que o IVA seja pago na compra através do IOSS). Desde 1 de novembro de 2026 soma-se uma taxa de tratamento da UE de **2 € por adição**, seja qual for o valor. Uma «adição» junta os produtos com o mesmo código aduaneiro e o mesmo país de origem: duas t-shirts contam como uma, uma t-shirt e umas calças como duas. O vendedor pode já ter incluído estes valores no preço; se não, é a transportadora que os pede. Vê [alfândega](guide:customs) e [encomendas da China](guide:tracking-from-china).

## Encomenda YYpost parada, atrasada, perdida ou danificada

**Parada.** Alguns dias sem leituras depois do voo ou na alfândega são normais ([seguimento parado](guide:tracking-not-updating)). Em `Delivery Exception` ou `Delivery Failed`, lê o motivo depois da vírgula e contacta o vendedor e, havendo código local, a transportadora que entrega.

**Atraso, extravio ou «Entregue» sem encomenda.** Contacta primeiro o **vendedor ou a plataforma**: o cliente da YYpost é o vendedor, e só ele pode reclamar junto dela. Não esperes, porque a YYpost recusa reclamações mais de 50 dias depois de um pacote registado entrar no seu armazém, e mais de 60 dias na linha europeia. Segundo o *Your Europe*, na UE o vendedor deve entregar em **30 dias** após a compra (salvo outro acordo); em atraso, dá um prazo suplementar razoável e depois podes rescindir com reembolso rápido (sem prazo extra se recusar ou se a data era crucial e avisada antes). O vendedor responde por danos até à receção e tem de provar a entrega.

**Garantia de 3 anos em Portugal.** Segundo o [gov.pt](https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal) (Decreto-Lei n.º 84/2021), bens móveis comprados a profissionais têm garantia legal de **3 anos** a partir da entrega (presunção do defeito nos primeiros 2 anos; no 3.º ano o comprador prova-o; reparação ou substituição gratuita, em regra até 30 dias, ou redução/resolução; usados podem baixar para 18 meses por acordo, mas não recondicionados; excluem-se mau uso, defeitos aceites antes e vendas entre particulares). Vê [entregue mas não recebida](guide:delivered-not-received), [danificada](guide:damaged-parcel), [perdida](guide:lost-parcel) e [devolvida](guide:returned-to-sender).

## Seguir YYpost com o Peek

Cola o código no [Peek](/). Se a YYpost não for sugerida, toca em «Alterar» (ou em «Alterar transportadora» numa encomenda já adicionada) e procura `Yuanyou` ou `远邮`.

O Peek mostra o estado atual, as leituras com o respetivo local, o país de destino e o código da transportadora local quando a YYpost o indica. Não há data prevista de entrega, porque a YYpost não a publica. «Abrir o site de YYpost» mostra a encomenda no site de origem. Podes receber alertas de cada leitura, dos passos importantes ou apenas da entrega. O Peek não pode mudar a morada nem contactar o vendedor por ti.

## Perguntas frequentes sobre a YYpost

### O que faço se o código YYpost não for encontrado?

Compara primeiro os nove dígitos com os da mensagem do vendedor. Se o código estiver certo, é provável que o vendedor ainda não tenha entregado a encomenda à YYpost. Sem nenhuma leitura ao fim de alguns dias, pergunta-lhe se a encomenda foi mesmo enviada.

### Quanto paga a YYpost por uma encomenda perdida?

A ti, nada: a YYpost indemniza o vendedor, até 100 RMB (cerca de 14 €) por um pacote registado perdido. O teu reembolso não depende desse valor: se a encomenda não chegar, é o vendedor que te deve o preço pago.

### Como contacto a YYpost?

Através da loja ou plataforma onde compraste. O site da YYpost não mostra telefone nem e-mail para quem recebe.

:::sources
- [YYpost: Início](http://www.yypostal.com/) – razão social `深圳市远邮国际物流有限公司`, países (incl. Portugal), canais postais
- [YYpost: 邮政挂号小包 (pacote postal registado)](http://www.yypostal.com/productandservice/registration/general) – 6 a 12 dias, reclamação até 50 dias, máximo de 100 RMB
- [YYpost: 专线 (linhas próprias)](http://www.yypostal.com/productandservice/special/aucommon) – linha europeia: 6 a 8 dias úteis, sem devolução nem segunda entrega, reclamação até 60 dias
- [YYpost: Seguimento](http://www.yypostal.com/track.html) – página oficial de seguimento
- [YYpost: Contactos](http://www.yypostal.com/aboutus/relation) – sem contactos verificados para destinatários
- [Comissão Europeia: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € (≤ 150 €, até 1 de julho de 2028) e 2 € (desde 1 de novembro de 2026)
- [Comissão Europeia: Guidance PDF](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € qualquer valor; 3 € com IOSS
- [Your Europe: Envio](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pt.htm) – 30 dias, prazo suplementar, exceções, danos, 3 € por adição
- [Your Europe: FAQ Envio](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_pt.htm) – prova de entrega
- [gov.pt: Garantia em Portugal](https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal) – 3 anos, presunção 2 anos, usados 18 meses, exclusões
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formato `YY…CN`, significado dos estados, transportadoras locais
:::
