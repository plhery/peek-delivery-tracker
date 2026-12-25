---
title: Seguimento Planzer: significado dos estados e contacto
description: Segue uma encomenda Planzer na Suíça e Liechtenstein: onde está o número, porque Shipped significa entregue, Parcel shops, ausências e contactos.
slug: seguimento-planzer
published: 2026-11-23
updated: 2026-12-26
---

A Planzer Paket (Planzer Parcel nas páginas em inglês) é o serviço de encomendas do grupo suíço Planzer, que entrega volumes até 30 kg na Suíça e no Liechtenstein. O teu número de seguimento consta no e-mail ou SMS com o título «A delivery is on its way to you», enviado pela loja ou pela Planzer. A ligação abre o portal de destinatários da Planzer, ou podes colar o número na caixa acima.

## Onde encontrar o número de seguimento Planzer

Em alemão essa mensagem lê-se «Eine Sendung ist unterwegs für Sie», em francês «Un colis est en chemin pour vous» e em italiano «A breve riceverà una spedizione». Não recebeste nada? Verifica o spam e pergunta ao remetente: alguns não enviam aviso ou enviam sem número. Vê [como encontrar um número de seguimento](guide:find-tracking-number).

Dois outros códigos não servem para seguir: o «Reference number» no site da Planzer é a referência própria do remetente, e o código de entrega no cartão de ausência serve para abrir o portal. Digitar o número mostra apenas o estado; para alterar a entrega usa a ligação da mensagem.

A Planzer não publica um formato oficial. O Peek reconhece estas formas (dígitos inventados):

| Número | A quem pertence |
| --- | --- |
| `9134 6097 4829 1736 4058` | Planzer: 20 a 22 dígitos, 91 e depois o número de cliente do remetente, com seis dígitos. |
| `999.90.48291736` | Envio partilhado Planzer: 13 dígitos a começar por `99990`. |
| `448291736405829173` | [Quickpac](carrier:quickpac), parte da Planzer Paket: 18 dígitos a começar por `44`. |
| `99.60.482917.36405829` | [Swiss Post](carrier:swiss-post): 18 dígitos, mais longo do que a forma com pontos da Planzer. |

Copia o número em vez de o digitares: com um dígito a mais ou a menos, pode parecer de outra transportadora, como a [SEUR](carrier:seur) com 21 dígitos ([porque os comprimentos se sobrepõem](guide:tracking-number-formats)).

## Estados de seguimento da Planzer explicados

O portal de destinatários (tracking.app.planzer.ch) segue o idioma do navegador entre inglês, alemão, francês e italiano, usando inglês por omissão. Os estados em inglês:

| Estado | O que significa para ti |
| --- | --- |
| `Recorded` | [Etiqueta criada](guide:tracking-statuses): a Planzer recebeu os dados do envio. |
| `Delivery day unknown`, `Expected` | Ainda sem dia definido, ou o dia previsto de entrega. |
| `Transferred`, `Shipment on the way` | Em trânsito na rede da Planzer. |
| `In delivery`, `Shipment out for delivery` | Em distribuição com o motorista. |
| `Not delivered – A delivery card has been deposited`, `Not delivered` | O motorista não te encontrou: procura um cartão na caixa de correio. |
| `New delivery released` | Foi agendada nova entrega após a ausência. |
| `Collection at`, `Collected at` | Pronta para levantamento na Planzer Parcel shop indicada, ou já levantada lá. |
| `Shipped` | Entregue — não «enviada pela loja». |
| `Shipment delivered`, `Delivered`, `Parcel delivered` | Entregue. |

`Shipped` baralha facilmente: no seguimento inglês da Planzer significa entregue. Se surgir sem teres recebido nada, segue os passos de encomenda em falta abaixo. Em alemão, francês e italiano, os envios entregues surgem como `Ausgeliefert`, `Livré` ou `Consegnato`.

No catálogo do Peek, os números iniciados por `99990` são envios partilhados lidos em trackandtrace.planzergroup.com, que abre em alemão com cinco etapas: `Erfasst` (etiqueta criada), `Abholung` (recolhida ao remetente, não por ti), `Umschlaglager` (no armazém de transbordo), `In Auslieferung` (em distribuição) e `Ausgeliefert` (entregue).

## Entregas Planzer, Parcel shops e ausências

**Quando chega.** Habitualmente no dia útil seguinte, de segunda a sexta, embora os termos da Planzer não garantam prazo. O dia de entrega aparece na notificação e no portal.

**Onde é deixada.** Por padrão o motorista deixa a encomenda sem assinatura e tira uma foto com GPS como prova. Se o remetente permitir, podes escolher local seguro (caixa de correio, interior do edifício ou espaço abrigado à porta) ou novo dia em «Manage the delivery» através da ligação da mensagem; a cinzento significa que o remetente bloqueou a opção. A Planzer não entrega em apartados, My Post 24 nem PickPost.

**Ausência.** A Planzer Paket faz uma tentativa, deixa cartão na caixa de correio e envia e-mail ou SMS. O código de entrega do cartão marca nova entrega ou mostra que Planzer Parcel shop guarda a encomenda: um volume que o motorista não consiga entregar nem deixar vai automaticamente para uma loja próxima. Os termos permitem segunda tentativa apenas mediante pedido teu ou do remetente em 7 dias de calendário; caso contrário pode voltar ao remetente após pelo menos 7 dias úteis.

**Parcel shops.** Gratuitas para ti, são lojas parceiras ou cacifos de recolha, alguns abertos 24 horas. Encontra uma por código postal na [página de Parcel shops da Planzer Paket](https://www.planzer-paket.ch/en/parcel-shop/), ou redireciona antes da primeira tentativa em «Shipment information» no portal. A loja guarda normalmente 7 dias: leva o código de levantamento do portal e documento de identificação. Outra pessoa cujo nome completo indiques ali pode levantar com o próprio documento.

## Encomenda Planzer atrasada, perdida ou danificada

O contrato da Planzer Paket é com o remetente, pelo que perdas, danos e devoluções passam pelo remetente.

**Dias sem atualizações.** Verifica o dia de entrega no portal, depois pergunta ao remetente ou usa o formulário da Planzer Paket (trata encomendas em falta e queixas por atraso ou faixas horárias pagas não cumpridas). Vê [seguimento que não atualiza](guide:tracking-not-updating).

**Entregue mas não recebida.** Confirma que o estado diz `Parcel delivered` e consulta «Delivery confirmation» no portal para ver a prova e a foto, se o remetente as disponibilizar. Continua desaparecida? Usa o formulário de contacto e vê [entregue mas não recebida](guide:delivered-not-received). Se autorizaste deixar sem assinatura, o formulário indica que o risco de perda passa a ser teu.

**Danificada ou perdida.** A Planzer encaminha-te para o remetente, que precisa de fotos do produto, da caixa e da etiqueta. Age rápido: o contrato exige comunicar danos ocultos por escrito em 8 dias úteis após a entrega e limita a responsabilidade da Planzer a 500 CHF por sinistro.

**Devoluções.** Pergunta ao remetente. Onde o portal mostrar «Return a shipment», imprime a etiqueta e entrega a encomenda gratuitamente numa Planzer Parcel shop.

## Apoio ao cliente e telefone da Planzer

Canais publicados nas páginas da Planzer Paket e da Quickpac:

- **Centro de Apoio ao Cliente:** 0848 00 19 36, segunda a sexta das 8h00 às 18h00 (hora suíça), 0,08 CHF por minuto a partir de redes fixas suíças. Tem o número de seguimento à mão.
- **Formulário de contacto:** na [página de contacto da Planzer Paket](https://www.planzer-paket.ch/en/contact/) para extravios, nova entrega, nova data, alteração de morada, danos ou queixas, com opção de devolução de chamada.
- **Outras linhas:** a página inicial da Quickpac apresenta 044 438 50 40, 021 821 02 02 e 091 611 54 84 por idioma para a Planzer Paket, e a caixa de seguimento em planzer-paket.ch mostra +41 44 438 50 40 na mensagem de erro. Nenhuma página explica como se articulam com o 0848. Se um artigo volumoso for entregue pela [Planzer Homeservice](https://planzer-homeservice.ch/de/kontakt/), liga para o +41 44 744 68 56 (alemão e inglês), segunda a sexta das 8h00 às 17h00 (hora suíça), ou escreve para service@planzer-homeservice.ch.
- **Do estrangeiro:** nenhuma página indica se o 0848 funciona fora da Suíça nem dá formato +41, por isso usa o formulário de contacto.
- **E-mail:** nenhum para destinatários; o aviso legal indica info@planzer-paket.ch.
- **Morada:** Planzer Paket, Lerzenstrasse 14, 8953 Dietikon.

> A Planzer alerta para e-mails e SMS falsos a pedir confirmação de encomenda através de uma ligação. Reencaminha qualquer mensagem suspeita em anexo para security@planzer.ch para a Planzer confirmar se é genuína.

## Seguir uma encomenda Planzer com o Peek

O [Peek](/) reconhece de imediato um número de 20 dígitos iniciado por `91346097` ou uma ligação de tracking.app.planzer.ch com `deliveryNumber=`, mostrando estado, histórico, entrega prevista, hora de entrega, país de destino, peso total (quando todos os volumes indicam peso) e dimensões para volume único. Quando a Planzer indica o destinatário, o Peek mostra-te também o nome, em «Destinatário», e, enquanto a encomenda está a caminho, a localidade de destino no mapa; quem recebe de ti a encomenda partilhada não vê nenhum dos dois. `Shipped` surge como entregue. O Peek também pergunta à Planzer por outros números de 20 a 22 dígitos começados por 91: logo na Suíça, noutros países só se nenhuma outra transportadora os conhecer.

Para um código de 13 dígitos iniciado por `99990`, o Peek pede a ligação partilhada completa de trackandtrace.planzergroup.com (incluindo o parâmetro `accessKey`) e lê os passos já atingidos com horas e data prevista.

Enquanto mantiveres a encomenda aberta no Peek, ou no dia da entrega com as notificações ligadas, o Peek verifica até de 10 em 10 minutos — e a cada 2 minutos a partir das 6h00 (hora suíça) no dia em que a Planzer a regista em distribuição, enquanto o seguimento próprio da Planzer responder. Caso contrário, verifica de hora a hora. Após dois dias sem novidades (12 horas enquanto continuar em «Etiqueta criada» ou «Aceite pela transportadora»), verifica de hora a hora, e a cada 6 horas após sete dias em «Etiqueta criada». Quando apenas os serviços de seguimento respondem, o Peek verifica de hora a hora, a cada 3 horas após um dia sem novos registos e, no dia em que sai para distribuição, até de 15 em 15 minutos enquanto a encomenda estiver aberta no Peek ou com as notificações ligadas. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Se uma encomenda em «Etiqueta criada», «Aceite pela transportadora» ou «Em trânsito» passar quatro dias sem novos registos, o Peek mostra «Sem atualizações há quatro dias» (ou «Sem atualizações desde…» com a data) e, depois de «Etiqueta criada», também «É habitual uma encomenda ficar sem novidades em voos longos, na alfândega ou ao fim de semana.» e a ligação «Pede ajuda a Planzer». O Peek pode avisar-te com «Todos os registos», «Passos importantes» ou «Só a entrega». Como a Planzer não indica localidades nos registos, quase nada aparece no mapa, e o Peek não pode contactar a Planzer por ti.

## Perguntas sobre o seguimento Planzer

### O que é a Planzer Paket?

É a divisão de encomendas da Planzer Transport AG em Dietikon, parte do grupo suíço Planzer. As encomendas viajam de noite em comboio de mercadorias para a respetiva região, e a Quickpac integra o grupo desde 2024.

### A que horas entrega a Planzer?

A Planzer não publica horário fixo de entrega. Informa os remetentes de que encomendas sem faixa horária contratada chegam o mais tardar ao fim do dia útil seguinte, sem garantia contratual. Os remetentes podem contratar entrega até às 8h00, 10h00 ou 12h00 (hora suíça) consoante o código postal.

### A Planzer entrega ao sábado?

Em regra não: os termos da Planzer descrevem entregas de segunda a sexta. A entrega ao sábado surge apenas como opção extra que o remetente pode contratar; confirma com a loja.

:::sources
- [Planzer Paket: Contact](https://www.planzer-paket.ch/en/contact/) – número, cartão, portal, problemas, telefone
- [Planzer Paket: Parcel shop](https://www.planzer-paket.ch/en/parcel-shop/) – lojas, sete dias, devoluções
- [Planzer Paket: Terms & Conditions](https://cms.planzer.ch/doc/agb-pp/?lang=en) – área, tentativas, prova, responsabilidade
- [Planzer: Parcels](https://www.planzer.ch/en/transport-en/parcels/) – 30 kg, comboio, dia útil seguinte, faixas horárias
- [Planzer: Security tips](https://www.planzer.ch/en/phishing-2/) – mensagens falsas e security@planzer.ch
- [Planzer Paket: Receiving](https://www.planzer-paket.ch/en/receiving/) – caixa de seguimento, +41 44 438 50 40
- [Planzer: Tracking](https://tracking.app.planzer.ch/) – idiomas, números, etiquetas
- [Planzer Paket: Kontakt](https://www.planzer-paket.ch/de/kontakt/) – tópicos do formulário, risco de depósito, sábado
- [Planzer Paket: Impressum](https://www.planzer-paket.ch/de/impressum/) – entidade, morada, e-mail legal
- [Quickpac: Home](https://quickpac.ch/de) – integração na Planzer Paket desde 2024, telefones
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formatos, ligação partilhada e leitura do Peek
:::
