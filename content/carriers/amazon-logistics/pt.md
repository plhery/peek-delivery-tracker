---
title: Amazon Logistics rastreio: onde seguir e o que fazer
description: Rastreio de uma encomenda Amazon Logistics em «Os meus pedidos» da Amazon.es: que número é, o que fazer se não chegar e como falar com a Amazon em português.
slug: amazon-logistics-rastreio
published: 2026-10-11
updated: 2026-12-23
---

A Amazon Logistics (também chamada AMZL) é a rede de entregas da própria Amazon. Não tem uma página de rastreio pública. Em Portugal compras na Amazon.es, e é aí que segues a encomenda: em «Os meus pedidos».

A Amazon.es também funciona em português. Segundo a Amazon, basta ires às definições, abrires a opção de país e idioma e escolheres Portugal. A navegação no site, incluindo a tua conta, passa a estar em português, e as mensagens sobre o pedido e o envio também chegam em português.

## Número de rastreio da Amazon Logistics

Estas são as formas que o Peek reconhece como Amazon Logistics (todos os números são inventados):

| Forma | O que é |
| --- | --- |
| `PT0000000000` | Um código de país europeu e 10 algarismos (`PT`, `ES`, `FR`, `DE` e outros). |
| `TBA000000000000` | `TBA` e 12 algarismos. |
| `TBC000000000000` | `TBC` e 12 algarismos. |
| `TBM000000000000` | `TBM` e 12 algarismos. |
| `TBAU000000000` | `TBAU` e 9 algarismos: um número da Amazon na Austrália. |
| `TBR482917364` | `TBR` e 9 algarismos: um número da Amazon no Brasil. |

Dois números que se confundem facilmente. Um número de pedido como `000-0000000-0000000` identifica a compra, não a entrega. E duas letras que não são um código de país europeu seguidas de 10 algarismos, como `US0000000000`, não têm a forma da Amazon Logistics. Não encontras número nenhum? Vê [onde encontrar o número de seguimento da encomenda](guide:find-tracking-number).

## O que significam os estados da Amazon Logistics

O estado da Amazon é quase sempre um dia. Estas são as palavras da página que abre com uma ligação partilhada a partir da app da Amazon, e o que o Peek mostra quando adicionas essa ligação:

| A Amazon escreve | O que significa para ti | O Peek mostra |
| --- | --- | --- |
| `Chega amanhã`, `Chega em domingo` | A encomenda está a caminho ou prestes a sair. O dia é uma estimativa e pode mudar. | «Em trânsito», ou «Etiqueta criada» antes de sair |
| `Chega hoje` | É esperada hoje. Só quando o Peek mostra «Em distribuição» é que a Amazon indicou que está com o estafeta. | «Em trânsito», depois «Em distribuição» |
| Entregue hoje (em inglês, `Delivered today`) | Para a Amazon, a encomenda está entregue. Não a tens? Vê [encomenda dada como entregue mas não recebida](guide:delivered-not-received). | «Entregue» |
| Entregue (`Delivered`), numa encomenda enviada para um Locker ou ponto de recolha | Chegou lá e está à tua espera. Levanta-a antes do fim do prazo. | «Pronta para levantamento» |
| Provavelmente entregue (em inglês, `Likely delivered`) | A Amazon já não consegue seguir a encomenda e apenas supõe que chegou. Se não a tens, contacta a Amazon. | A última etapa conhecida |
| Data de entrega indisponível (em inglês, `Delivery date currently unavailable`) | A encomenda está atrasada e a Amazon não tem uma nova data. Contacta a Amazon em vez de esperar. | «Precisa de atenção» |
| Cancelada (em inglês, `Cancelled`) | A encomenda volta para a Amazon, por exemplo porque foi recusada à porta. | «Precisa de atenção» |

A Amazon costuma escrever na língua do seu site: na amazon.es, `Llega hoy` é «Chega hoje». Uma ligação partilhada não mostra leituras nem locais, no máximo um intervalo de horas, e deixa de funcionar algumas semanas depois da entrega.

## Encomenda da Amazon Logistics atrasada ou não recebida

Começa por ver o estado em «Os meus pedidos». Se o seguimento não mexe, lê [porque é que o tracking não atualiza](guide:tracking-not-updating). Se a encomenda aparece como entregue e não a tens, segue os passos de [encomenda dada como entregue mas não recebida](guide:delivered-not-received).

Numa compra online, quem responde pela entrega é o vendedor, não a transportadora. Na Amazon.es, o vendedor pode ser a própria Amazon ou um vendedor independente; quem envia cada tipo de pedido está em [seguir uma encomenda da Amazon](guide:amazon-orders). As regras da UE, explicadas no portal Your Europe, valem também em Portugal:

- **Prazo.** Se não foi combinada uma data de entrega, o vendedor tem 30 dias para entregar.
- **Atrasada.** Avisa o vendedor e dá-lhe um prazo suplementar razoável. Se mesmo assim não entregar, podes rescindir o contrato e ser reembolsado o mais rapidamente possível. Se a data era essencial e o avisaste disso antes, não tens de lhe dar mais tempo.
- **Perdida.** Cabe ao vendedor contactar a transportadora e provar que a encomenda foi entregue. Se não o conseguir provar, tem de te enviar um artigo idêntico ou reembolsar-te.
- **Danificada.** O vendedor responde pelos danos desde a expedição até à entrega. Quando a encomenda chegar, vê o estado do artigo na presença de quem a entrega, como aconselha o Your Europe.
- **Sem resposta.** Se o vendedor estiver estabelecido na UE e não te der uma resposta satisfatória, podes dirigir-te ao Centro Europeu do Consumidor do teu país.

## Amazon Logistics contacto

Como é o vendedor quem responde pela entrega, as dúvidas sobre uma entrega vão para o serviço de apoio ao cliente da Amazon.es ou, se foi um vendedor independente que te vendeu, para esse vendedor. Segundo a Amazon, quem usa a Amazon.es em português tem apoio ao cliente em português, por telefone e por e-mail.

Recebeste um SMS ou um e-mail sobre uma entrega que não esperavas? Antes de carregares em qualquer link, vê [como reconhecer uma mensagem de entrega falsa](guide:delivery-scam-texts).

## Rastreio da Amazon Logistics no Peek

O [Peek](/) não consegue seguir uma encomenda da Amazon Logistics pelo número: a Amazon só mostra o histórico e a fotografia dentro da tua conta, e uma ligação partilhada a partir da app da Amazon só dá o estado e o dia previsto. Se colares um destes números ou um link do track.amazon, o Peek consulta primeiro o seguimento público da Amazon Shipping. Se a Amazon responder, a encomenda é da Amazon Shipping ou de uma venda feita fora da Amazon que a Amazon envia em nome do vendedor, e o Peek segue-a: «A Amazon Shipping disponibiliza seguimento público para esta encomenda. O Peek mantém esta entrega atualizada.» Se a Amazon já não disponibilizar o histórico, o Peek diz-te isso e podes guardá-la como referência.

Caso contrário, o Peek diz «O Peek não consegue acompanhar este número: a Amazon só mostra o seguimento na tua conta Amazon.» e «Na app da Amazon, abre o seguimento da encomenda, partilha-o e escolhe o Peek, ou cola a ligação no Peek.», e mostra o botão «Abrir os meus pedidos Amazon», que abre o histórico de pedidos do site que o número indica: a Amazon.es para `PT` e `ES`, a Amazon.com para `TBA`, a Amazon.ca para `TBC`, a Amazon.com.mx para `TBM`, a Amazon.com.au para `TBAU` e a Amazon.com.br para `TBR`. Se a consulta falhar, toca em «Tentar novamente». Com um número de pedido, vês «Parece um número de pedido da Amazon».

## Perguntas sobre a Amazon Logistics

### O que é a Amazon Logistics?

É a rede de entregas da própria Amazon, também chamada AMZL. Pelo número não tem rastreio público: a encomenda segue-se em «Os meus pedidos», na Amazon.es (a loja da Amazon onde compras a partir de Portugal e que podes usar em português), ou através de uma ligação partilhada a partir da app da Amazon, que o Peek consegue seguir.

### O que faço se a encomenda da Amazon não chegar?

Vê o estado em «Os meus pedidos» e fala com quem te vendeu: a Amazon ou o vendedor independente. Pelas regras da UE, se não foi combinada uma data, o vendedor tem 30 dias para entregar. Depois, dás-lhe um prazo suplementar razoável; se mesmo assim não entregar, podes rescindir o contrato e ser reembolsado.

### Qual é o telefone da Amazon Logistics?

As dúvidas sobre uma entrega da Amazon vão para o serviço de apoio ao cliente da Amazon.es. Segundo a Amazon, quem usa a Amazon.es em português tem apoio em português, por telefone e por e-mail.

:::sources
- [About Amazon (Europe): Amazon Prime now available to customers in Portugal](https://www.aboutamazon.eu/news/press-lounge/amazon-prime-now-available-to-customers-in-portugal) – Amazon.es para os clientes em Portugal, site em português, mensagens do pedido e apoio por telefone e e-mail em português
- [About Amazon (Europe): Portuguese Sellers explore growth opportunities](https://www.aboutamazon.eu/news/empowering-small-business/portuguese-sellers-explore-growth-opportunities-during-amazon-fulfilment-centre-tour-in-spain) – Amazon.es adaptada ao mercado português, vendedores independentes
- [Your Europe: Expedição e entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pt.htm) – 30 dias, prazo suplementar, rescisão e reembolso, data essencial, danos até à entrega
- [Your Europe: Perguntas frequentes sobre expedição e entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_pt.htm) – o vendedor responde pela entrega, artigo idêntico ou reembolso, verificar à entrega, Centro Europeu do Consumidor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek reconhece e consulta
:::
