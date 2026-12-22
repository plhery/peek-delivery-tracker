---
title: Rastreamento JETSPEED no Brasil: código JSD e alfândega
description: Rastreie encomenda JETSPEED (JSD) da China para o Brasil: formato do código, status em inglês, etapas pré-escritas, impostos da Receita e contato.
slug: rastreamento-jetspeed
published: 2026-12-22
updated: 2026-12-22
---

A JETSPEED (`捷速达国际快运有限公司`, Jetspeed Express, fundada em 2012) é uma operadora chinesa de logística internacional com polos em Shenzhen, Hong Kong e Xangai que atua em expresso internacional, frete aéreo e marítimo, rotas entre o Delta do Rio das Pérolas e Hong Kong e logística de e-commerce. Para acompanhar uma encomenda vinda da China para o Brasil, cole o código `JSD` de 15 caracteres (ou o link de `jetspeed-express.com`) no campo acima ou consulte na [página de rastreamento da JETSPEED](https://www.jetspeed-express.com/cms/c/orders). Ainda sem código? Veja [como encontrar o número de rastreio](guide:find-tracking-number).

## Como é o código de rastreamento JETSPEED

O código padrão da JETSPEED tem 15 caracteres: `JSD` seguido de doze dígitos. Exemplos com dígitos inventados:

| Código (inventado) | O que é |
| --- | --- |
| `JSD482917360514` | `JSD` e doze dígitos: formato padrão de conhecimento da JETSPEED. |
| `JSD48291736051` | Apenas onze dígitos após `JSD`: falta um dígito. |
| Outra referência do remetente | De 6 a 40 letras e dígitos: aceita no rastreador da JETSPEED escolhendo a transportadora manualmente no Peek. |

Espaços, pontos, hífens e letras minúsculas não fazem diferença no Peek. No site da JETSPEED, dá para consultar vários códigos juntos separados por ponto e vírgula (`;`). Segundo a [página de rastreamento da JETSPEED](https://www.jetspeed-express.com/cms/c/orders), o código aparece no comprovante de envio, no aviso de despacho ou nos detalhes do pedido. Veja também [formatos de código de rastreio](guide:tracking-number-formats).

## O que significam os status da JETSPEED

O rastreador da JETSPEED exibe linhas em inglês (da mais recente para a mais antiga), em frases completas ou com polos entre colchetes:

| O que a JETSPEED mostra | O que significa | Etapa no Peek |
| --- | --- | --- |
| `Order information received by the carrier.` / `[Example Hub] The order information has been sent` | O vendedor enviou os dados eletrônicos do pedido; a JETSPEED ainda não bipou o pacote. | "Etiqueta criada" |
| `Consignment received at the local warehouse in …` / `[Example Hub] Consignment received at transit point` | Primeira leitura física no armazém ou polo de origem da JETSPEED. | "Recebida pela transportadora" |
| `Export customs/release [Example]` | Liberação na alfândega de exportação na origem, ainda antes da chegada ao Brasil. | "Em trânsito" |
| `Shipment is ready for transfer to the departure airport.`, `Shipment arrived at the departure airport cargo facility.`, `Shipment handed over to the air carrier at the departure airport.` | Preparação, terminal de carga e entrega à companhia aérea na origem. | "Em trânsito" |
| `Shipment departed the origin airport; international line-haul transit is in progress.` / `Departure international airport` / `In air transportation` | Em voo internacional rumo ao destino. | "Em trânsito" |
| `Shipment arrived at … Airport` / `Arrive at airport [Example]` | Pouso no aeroporto de destino. | "Em trânsito" |
| `During the panel removal process` | Carga aérea sendo retirada do palete no aeroporto de destino. | "Em trânsito" |
| `The panel has been removed and is awaiting customs inspection.` | Aguardando inspeção aduaneira de importação. | "Na alfândega" |
| `Customs clearance is in progress` / `Inspection documents are being submitted` / `The customs clearance is in good condition` | Desembaraço de importação em andamento. | "Na alfândega" |
| `Customs clearance pending: required paperwork not received.` / `Import clearance failed: insufficient documentation submitted.` / `Customs clearance unsuccessful due to missing documents.` / `Clearance issue: documents required by customs are incomplete.` | Retido na alfândega por falta ou incompletude de documentos (não foi devolvido). | "Na alfândega" |
| `Clearance in the destination country has been completed` | Liberação alfandegária concluída. | "Em trânsito" |
| `Shipment arrived at the … destination processing facility.`, `Arrival processing is in progress.`, `Destination processing completed.` | Processamento no centro de destino. | "Em trânsito" |
| `Shipment transferred to the carrier.`, `Shipment arrived at the local warehouse; inbound processing is in progress.`, `Shipment entered the local delivery network.`, `Arrived at the delivery station …`, `Delivery has been scheduled with the carrier.` | Repasse ao operador local e agendamento da entrega. | "Em trânsito" |
| `… Out for Delivery` / `Out for delivery in …`, `…,Delivered …` | Etapas do plano de rota, não leituras reais (veja abaixo). | separadas das leituras reais |

**Fuso horário.** O rastreador da JETSPEED grava os horários no fuso da China (UTC+8); o Peek converte para o seu fuso no Brasil (e data leituras sem fuso vindas de serviços de rastreamento pelo local).

**Etapas escritas com antecedência.** A JETSPEED pode publicar etapas futuras no fuso da China, bem como `Out for Delivery` e `Delivered` gerados pelo plano da rota. Essas linhas não são leituras físicas: mesmo após a data passar, um `Delivered` pré-escrito não prova entrega. O Peek retém etapas futuras até vencerem e nunca conta `Out for Delivery` nem `Delivered` da JETSPEED como leituras reais, mantendo o estágio da última leitura verdadeira.

## Prazos, entrega no Brasil e impostos da Receita Federal

Na [página de serviços](https://www.jetspeed-express.com/cms/c/services), a JETSPEED informa prazos de referência contados a partir da entrada e coleta no armazém — sem feriados oficiais no país de destino, inspeções aduaneiras ou atrasos causados pelo destinatário:

| Serviço JETSPEED | Prazo de referência | Observações da página |
| --- | --- | --- |
| Expresso internacional (`国际快递`) | 2–7 dias úteis | Documentos, amostras e pequenos pacotes porta a porta |
| Frete aéreo (`国际空运`) | 3–8 dias | Inclui desembaraço e entrega final |
| Frete marítimo (FCL / LCL) | Conforme escala de navios | LCL tem taxas de desconsolidação no destino e prazo maior |
| Delta do Rio das Pérolas–Hong Kong (`中港专线`) | Mesmo dia / dia seguinte | Viagens diárias com desembaraço expresso |

**Quem entrega no Brasil.** A JETSPEED cita agentes parceiros no exterior (polos nas Américas em Los Angeles e Nova York) para desembaraço e entrega final, sem nomear uma transportadora fixa no Brasil em suas páginas; o Peek também não recebe transportadora nem código nacional do rastreador da JETSPEED. Pergunte ao vendedor quem fará a entrega e se há um código local.

**Impostos de importação no Brasil (Receita Federal).** Pelo manual [Tributação da Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao), remessas até **US$ 3.000** (valor aduaneiro = bens + frete + seguro) entram por padrão no Regime de Tributação Simplificada (RTS, isento de IPI, PIS e COFINS):

- **Sites certificados (pessoa física):** em lojas do [Programa Remessa Conforme (PRC)](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc), **0%** de Imposto de Importação até **US$ 50** e **60%** com **desconto de US$ 30** acima de US$ 50 (DIR a partir de 12/05/2026), pagos no ato da compra.
- **Fora do PRC ou pessoa jurídica:** **60%** de Imposto de Importação, pagos no site dos Correios ou courier em **até 20 dias** após a liberação (entrega condicionada ao pagamento).
- **ICMS e despacho:** **ICMS de 17% a 20%** conforme o Estado (dentro e fora do PRC), além de eventuais tarifas privadas de despacho aduaneiro cobradas por Correios ou couriers.

Veja mais em [encomendas na alfândega](guide:customs) e [rastrear encomendas da China](guide:tracking-from-china).

## Pacote parado, não encontrado ou atrasado — seus direitos no Brasil

- **Não encontrado.** Sem registro, a JETSPEED exibe `未查询到对应订单，请确认您输入的单号无误。` ("Pedido não encontrado"). Confirme os doze dígitos após `JSD` e aguarde dois dias antes de falar com a loja.
- **Falta de documentos.** Mensagens de `required paperwork not received` ou `insufficient documentation submitted` pedem papéis do remetente (fatura comercial, romaneio e autorização aduaneira): avise a loja. Para pausas em trânsito, veja [por que o rastreamento para de atualizar](guide:tracking-not-updating).
- **Atraso, extravio, avaria ou arrependimento (CDC).** Resolva reembolso ou reenvio com a loja ou marketplace. Pelo [Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm), se o fornecedor descumprir a oferta (art. 35), você pode exigir cumprimento forçado, produto equivalente ou rescisão com restituição atualizada; em compras fora do estabelecimento (art. 49), há **7 dias** do recebimento para desistir com devolução imediata; para vícios aparentes (art. 26), **30 dias** (não duráveis) ou **90 dias** (duráveis; vício oculto conta da descoberta). Veja [entregue, mas não recebido](guide:delivered-not-received), [encomenda danificada](guide:damaged-parcel) e [encomenda extraviada](guide:lost-parcel).

## Contato da JETSPEED

Para compras online, fale primeiro com o vendedor. Lido em 22 de dezembro de 2026 na [página de contato da JETSPEED](https://www.jetspeed-express.com/cms/c/contactus) (horário da China/Hong Kong):

- **Telefone:** `（852）26681868` (`+852 2668 1868` do Brasil), segunda a sábado, 09:00–18:00.
- **E-mail:** jetspeed-express@126.com (formulário abre seu app de e-mail; em dias úteis 09:00–18:00, resposta usual no mesmo dia ou dia útil seguinte).
- **Polos:** Shenzhen (seg.–sáb., 09:00–18:00), Xangai (seg.–sex., 09:00–18:00) e agentes no exterior em dias úteis locais.

## Rastrear uma encomenda JETSPEED com o Peek

Cole seu código `JSD` (`JSD482917360514`, inventado) ou link de `jetspeed-express.com` no [Peek](/). Para outra referência (6–40 letras e dígitos), toque em "Trocar" ao adicionar (ou "Trocar transportadora" depois) e escolha JETSPEED (`Jetspeed Express` ou `捷速达`).

O Peek lê o rastreador da JETSPEED diretamente, exibe estágio, local e país de destino em seu fuso horário e separa etapas pré-escritas das leituras reais. "Abrir o site de JETSPEED" abre o pacote no rastreador da JETSPEED. O Peek não exibe previsão de entrega, não recebe código local da JETSPEED (adicione o código nacional da loja como outra encomenda) e não contata a JETSPEED nem a loja por você.

## Perguntas sobre o rastreamento JETSPEED

### A JETSPEED (`捷速达国际快运`) é uma empresa real?

Sim. Segundo a página "Sobre", a `捷速达国际快运有限公司` foi fundada em 2012 com linhas do Sul da China para Hong Kong, adicionou frete aéreo em 2016, e-commerce internacional em 2019, rede global de agentes em 2022 e rastreamento digital unificado em 2025.

### O que significa `During the panel removal process` no rastreamento?

É o termo da JETSPEED para a retirada dos pacotes do palete aéreo no aeroporto de destino antes da inspeção aduaneira — em geral seguida por `The panel has been removed and is awaiting customs inspection.`

### Como a JETSPEED trata uma encomenda com exceção?

Segundo as páginas "Sobre" e "Serviços", remessas com exceção vão para acompanhamento dedicado por etapa, com retorno sobre o andamento em até um dia útil ao cliente contratante (o vendedor).

:::sources
- [JETSPEED: Página inicial](https://www.jetspeed-express.com/) – razão social `捷速达国际快运有限公司`, fundação em 2012, serviços e busca com `;`
- [JETSPEED: Sobre](https://www.jetspeed-express.com/cms/c/aboutus) – história desde 2012, polos (Shenzhen, Hong Kong, Xangai, Ningbo, Singapura, Bangkok, Dubai, Roterdã, Hamburgo, Los Angeles, Nova York), seis etapas e retorno de exceções em 1 dia útil
- [JETSPEED: Serviços](https://www.jetspeed-express.com/cms/c/services) – prazos (2–7 dias úteis expresso, 3–8 dias aéreo, mesmo/próximo dia Delta do Rio das Pérolas–Hong Kong), exclusões, documentos aduaneiros e busca em lote com `;`
- [JETSPEED: Consulta de pedidos](https://www.jetspeed-express.com/cms/c/orders) – busca online, dica de formato `JSD` e onde achar o número
- [JETSPEED: Contato](https://www.jetspeed-express.com/cms/c/contactus) – telefone `（852）26681868` (seg.–sáb. 09:00–18:00), e-mail `jetspeed-express@126.com`, horários de Shenzhen e Xangai, resposta em 1 dia útil
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – RTS até US$ 3.000, PRC 0% até US$ 50 e 60% com desconto de US$ 30 acima (DIR a partir de 12/05/2026), 60% fora do PRC, ICMS 17%–20%, prazo de 20 dias e tarifas privadas de despacho
- [Receita Federal: Empresas certificadas no PRC](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – lista oficial do Programa Remessa Conforme
- [Planalto: Código de Defesa do Consumidor (Lei nº 8.078/1990)](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) – art. 26 (30 e 90 dias para vícios), art. 35 (descumprimento da oferta) e art. 49 (7 dias de arrependimento)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formato `JSD` + 12 dígitos, referências de 6–40 caracteres, links `jetspeed-express.com`, status em inglês, fuso da China, etapas pré-escritas (`Out for Delivery` / `Delivered`) e erro `未查询到对应订单，请确认您输入的单号无误。`
:::
