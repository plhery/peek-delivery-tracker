---
title: Rastreamento Planzer: status, lojas parceiras e contato
description: Rastreie um pacote Planzer na Suíça: onde está o código, por que Shipped significa entregue, pontos de retirada, entregas perdidas e como falar com a Planzer.
slug: rastreamento-planzer
published: 2026-11-29
updated: 2026-12-26
---

A Planzer Paket (Planzer Parcel em suas páginas em inglês) é o serviço de encomendas do grupo suíço Planzer, entregando pacotes de até 30 kg na Suíça e em Liechtenstein. Seu código de rastreamento está no e-mail ou SMS intitulado "A delivery is on its way to you", enviado pela loja ou pela Planzer. O link dele abre o portal do destinatário da Planzer, ou você pode colar o código no campo acima.

## Onde encontrar seu código de rastreamento da Planzer

Em alemão essa mensagem diz "Eine Sendung ist unterwegs für Sie", em francês "Un colis est en chemin pour vous", e em italiano "A breve riceverà una spedizione". Não recebeu nada? Verifique sua pasta de spam e pergunte ao remetente: alguns não enviam notificação, ou enviam sem o código. Veja [como encontrar seu código de rastreamento](guide:find-tracking-number).

Dois outros códigos não servem para rastrear: o Reference number no site de rastreamento da Planzer é do próprio remetente, e o delivery code em um aviso de entrega perdida abre o portal. Digitar o código mostra apenas o status; para alterar a entrega, use o link da mensagem.

A Planzer não publica um formato de código. O Peek conhece estes formatos (dígitos inventados):

| Código | A quem pertence |
| --- | --- |
| `9134 6097 4829 1736 4058` | Planzer: 20 a 22 dígitos, 91 e depois o número de cliente do remetente, com seis dígitos. |
| `999.90.48291736` | Uma remessa compartilhada da Planzer: 13 dígitos começando com 99990. |
| `448291736405829173` | Quickpac, parte da Planzer Paket: 18 dígitos começando com 44. |
| `99.60.482917.36405829` | [Swiss Post](carrier:swiss-post): 18 dígitos, mais longo que o formato com pontos da Planzer. |

Copie o código em vez de digitá-lo: com um dígito a mais ou a menos, ele pode parecer de outra transportadora, como a [SEUR](carrier:seur) com 21 dígitos ([tamanhos se sobrepõem entre transportadoras](guide:tracking-number-formats)).

## Status de rastreamento da Planzer explicados

O portal do destinatário da Planzer (tracking.app.planzer.ch) segue o idioma do seu navegador entre inglês, alemão, francês e italiano, usando inglês como padrão. Seus status em inglês:

| Status | O que significa para você |
| --- | --- |
| `Recorded` | [Etiqueta criada](guide:tracking-statuses): a Planzer recebeu os dados da remessa. |
| `Delivery day unknown`, `Expected` | Ainda sem dia definido, ou o dia em que a Planzer espera vir. |
| `Transferred`, `Shipment on the way` | Está circulando pela rede da Planzer. |
| `In delivery`, `Shipment out for delivery` | Está com o motorista para entrega. |
| `Not delivered – A delivery card has been deposited`, `Not delivered` | O motorista não encontrou você: procure um cartão na sua caixa de correio. |
| `New delivery released` | Uma nova entrega foi agendada após a tentativa perdida. |
| `Collection at`, `Collected at` | Pronto para retirada no Planzer Parcel shop indicado, ou já retirado lá. |
| `Shipped` | Entregue, não "a loja enviou". |
| `Shipment delivered`, `Delivered`, `Parcel delivered` | Entregue. |

`Shipped` pega muita gente de surpresa: no rastreamento em inglês da Planzer significa entregue. Se aparecer e nada tiver chegado, siga os passos para pacote desaparecido abaixo. Em alemão, francês e italiano, encomendas entregues exibem `Ausgeliefert`, `Livré` ou `Consegnato`.

No catálogo do Peek, códigos começando com 99990 são remessas compartilhadas, lidas em trackandtrace.planzergroup.com, que abre em alemão. Os registros do Peek mostram cinco etapas lá: `Erfasst` (etiqueta criada), `Abholung` (coletado do remetente, não por você), `Umschlaglager` (no depósito de transbordo), `In Auslieferung` (saiu para entrega) e `Ausgeliefert` (entregue).

## Entrega Planzer, pontos de retirada e entregas perdidas

**Quando chega.** Normalmente no dia útil seguinte, de segunda a sexta, embora os termos da Planzer não garantam prazo. O dia da entrega aparece na notificação e no portal.

**Onde fica.** Por padrão, o motorista deixa sem assinatura e tira uma foto com GPS como comprovante. Se o remetente permitir, escolha um local seguro (caixa de correio, dentro do prédio ou abrigado perto da porta) ou um novo dia em "Manage the delivery" no link da mensagem; se estiver acinzentado, o remetente não liberou. A Planzer não entrega em caixas postais, My Post 24 nem PickPost.

**Entrega sem sucesso.** A Planzer Paket faz uma tentativa, depois deixa um cartão na caixa de correio e envia um e-mail ou SMS. O delivery code do cartão agenda uma nova entrega ou mostra qual Planzer Parcel shop está com seu pacote: um pacote que o motorista não consegue entregar nem deixar vai automaticamente para uma loja próxima. Os termos permitem uma segunda tentativa somente se você ou o remetente pedirem em até sete dias corridos; caso contrário, o pacote pode voltar ao remetente após pelo menos sete dias úteis.

**Parcel shops**, gratuitos para você, são lojas parceiras ou caixas de retirada, algumas abertas 24 horas. Encontre um por código postal na [página de parcel shops da Planzer Paket](https://www.planzer-paket.ch/en/parcel-shop/), ou redirecione seu pacote para um antes da primeira tentativa em "Shipment information" no portal. A loja costuma guardar por sete dias: leve o código de retirada do portal e seu documento de identidade. Alguém cujo nome completo você informar lá pode retirar com o próprio documento.

## Pacote Planzer atrasado, extraviado ou danificado

O remetente detém o contrato com a Planzer Paket, então extravio, avaria e devoluções passam pelo remetente.

**Dias sem atualização.** Verifique o dia da entrega no portal e depois pergunte ao remetente ou use o formulário de contato da Planzer Paket: ele atende remessas desaparecidas e reclamações sobre entregas atrasadas ou janelas pagas não cumpridas. [Rastreamento que não atualiza](guide:tracking-not-updating) explica os motivos habituais.

**Consta como entregue, mas não está lá.** Confirme se o status diz `Parcel delivered` e olhe em "Delivery confirmation" no portal para ver o comprovante e a foto, caso o remetente exiba esses dados. Ainda não achou? Use o formulário de contato e veja [consta como entregue, mas não recebi](guide:delivered-not-received). Se você deu permissão à Planzer para deixar pacotes sem assinatura, o formulário informa que o risco de perda passa a ser seu.

**Danificado ou extraviado.** A Planzer encaminha você ao remetente, que pedirá fotos dos produtos, do pacote e da etiqueta. Aja rápido: o contrato do remetente exige relatar dano oculto por escrito em até oito dias úteis após a entrega e limita a responsabilidade da Planzer a CHF 500 por ocorrência.

**Devoluções.** Pergunte ao remetente. Onde o portal oferecer "Return a shipment", imprima a etiqueta e entregue o pacote em um Planzer Parcel shop, sem custo.

## Atendimento ao cliente e telefone da Planzer

Conforme listado nas páginas da Planzer Paket e da Quickpac:

- **Central de Atendimento:** 0848 00 19 36, de segunda a sexta das 8h às 18h no horário da Suíça, CHF 0,08 por minuto de telefones fixos suíços. Tenha seu código de rastreamento em mãos.
- **Formulário de contato:** na [página de contato da Planzer Paket](https://www.planzer-paket.ch/en/contact/), para pacote perdido, reentrega, nova data, alteração de endereço, avaria ou reclamações, com opção de retorno telefônico.
- **Outras linhas:** a página inicial da Quickpac indica 044 438 50 40, 021 821 02 02 e 091 611 54 84 para o atendimento da Planzer Paket, um por idioma, e o campo de rastreamento em planzer-paket.ch exibe +41 44 438 50 40 em sua mensagem de erro. Nenhuma página explica como essas linhas se relacionam com o 0848. Se um item grande for entregue pela [Planzer Homeservice](https://planzer-homeservice.ch/de/kontakt/), ligue para +41 44 744 68 56 (alemão e inglês), de segunda a sexta das 8h às 17h no horário da Suíça, ou escreva para service@planzer-homeservice.ch.
- **Do exterior:** nenhuma página informa se o 0848 funciona fora da Suíça nem dá uma versão +41 dele, então use o formulário de contato.
- **E-mail:** nenhum para destinatários. O aviso legal lista info@planzer-paket.ch.
- **Endereço:** Planzer Paket, Lerzenstrasse 14, 8953 Dietikon.

> A Planzer alerta sobre e-mails e SMS falsos pedindo para confirmar um pacote por meio de um link. Envie mensagens suspeitas como anexo para security@planzer.ch e a Planzer informará se são autênticas.

## Rastreando encomendas da Planzer com o Peek

O [Peek](/) reconhece um código de 20 dígitos começando com 91346097, ou um link de tracking.app.planzer.ch com `deliveryNumber=`, e exibe o status, histórico, previsão de entrega, horário de entrega e país de destino, além do peso total quando cada volume informa um e as dimensões de um volume único. Quando a Planzer informa o destinatário, você também vê esse nome em "Destinatário" e, enquanto o pacote está a caminho, a cidade de destino no mapa; quem recebe o link compartilhado da encomenda não vê nenhum dos dois. `Shipped` aparece como entregue. O Peek também consulta a Planzer sobre outros códigos de 20 a 22 dígitos que começam com 91: na hora na Suíça, em outros países só se nenhuma outra transportadora os conhecer.

Para um código de 13 dígitos começando com 99990, o Peek pede o link compartilhado completo (trackandtrace.planzergroup.com/shared/…, incluindo sua accessKey), e então lê as etapas alcançadas até o momento com seus horários e uma data prevista.

Enquanto você está com a encomenda aberta no Peek, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos; no dia em que a Planzer escaneia o pacote como saiu para entrega, a partir das 6h no horário da Suíça, a cada 2 minutos enquanto o próprio rastreamento da Planzer responder. Caso contrário, verifica de hora em hora. Depois de 12 horas apenas em "Etiqueta criada" ou "Recebida pela transportadora", ou dois dias sem novidades, verifica de hora em hora, e a cada 6 horas após sete dias em "Etiqueta criada". Quando apenas serviços de rastreamento respondem, o Peek verifica de hora em hora, a cada 3 horas após passar um dia sem nova leitura e, no dia em que sai para entrega, até a cada 15 minutos enquanto a encomenda estiver aberta no Peek ou com notificações ativadas. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a leitura mais recente tem quatro dias e a encomenda continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek destaca o dia daquela leitura, como "Sem atualizações desde Seg 12 Out". Depois de "Etiqueta criada", a página da encomenda também mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana.", com o link "Pedir ajuda a Planzer" para a página de contato da Planzer Paket (em alemão). Depois de três semanas sem nova leitura, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

O Peek pode notificar você em "Cada movimentação", "Etapas importantes" ou "Só a entrega". O rastreamento da Planzer não informa o local das leituras, então nenhuma leitura aparece no mapa. O Peek não pode entrar em contato com a Planzer por você.

## Perguntas sobre o rastreamento Planzer

### O que é a Planzer Paket?

É a divisão de encomendas da Planzer Transport AG em Dietikon, parte do grupo suíço Planzer. Seus pacotes viajam à noite de trem de carga até a respectiva região, e a Quickpac faz parte dela desde 2024.

### Em que horário a Planzer entrega?

A Planzer não publica horários fixos de entrega. Ela informa aos remetentes que pacotes sem horário contratado chegam no máximo até a noite do dia útil seguinte, mas seus termos não oferecem garantia. Remetentes podem pagar por entrega até 8h, 10h ou meio-dia no horário da Suíça onde o código postal permitir.

### A Planzer entrega aos sábados?

Via de regra, não: os termos da Planzer descrevem entregas de segunda a sexta. Entrega aos sábados aparece apenas entre os serviços extras que o remetente pode contratar, portanto pergunte ao remetente.

:::sources
- [Planzer Paket: Contact](https://www.planzer-paket.ch/en/contact/) – código, cartão, portal, problemas, telefone
- [Planzer Paket: Parcel shop](https://www.planzer-paket.ch/en/parcel-shop/) – lojas, sete dias, devoluções
- [Planzer Paket: Terms & Conditions](https://cms.planzer.ch/doc/agb-pp/?lang=en) – área, tentativas, comprovante, responsabilidade
- [Planzer: Parcels](https://www.planzer.ch/en/transport-en/parcels/) – 30 kg, ferrovia, próximo dia útil, janelas de horário
- [Planzer: Security tips](https://www.planzer.ch/en/phishing-2/) – mensagens falsas
- [Planzer Paket: Receiving](https://www.planzer-paket.ch/en/receiving/) – campo de rastreamento, +41 44 438 50 40
- [Planzer: Tracking](https://tracking.app.planzer.ch/) – idiomas, códigos, rótulos
- [Planzer Paket: Kontakt](https://www.planzer-paket.ch/de/kontakt/) – assuntos do formulário, risco de entrega sem assinatura, sábado
- [Planzer Paket: Impressum](https://www.planzer-paket.ch/de/impressum/) – operadora, endereço, e-mail
- [Quickpac: Home](https://quickpac.ch/de) – parte da Planzer Paket desde 2024, linhas telefônicas
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê
:::
