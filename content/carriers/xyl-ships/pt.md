---
title: Rastreio XYL-Ships: códigos NUDE e XLWL, estados e ajuda
description: Segue uma encomenda XYL-Ships (FXYL) da China: formatos NUDE e XLWL, significado dos estados de trânsito e entrega, pausas, alfândega UE e contacto.
slug: rastreio-xyl-ships
published: 2026-11-24
updated: 2026-11-29
---

A XYL-Ships (XYL-ships International Logistics, também apresentada como FXYL) é uma operadora chinesa de logística transfronteiriça com qualificações de agência de carga aérea reconhecidas pela Administração de Aviação Civil da China (CAAC) e pela IATA. Além do transporte comercial aéreo, marítimo, ferroviário e rodoviário, expede pequenas encomendas individuais de comércio eletrónico da China para destinos internacionais e entrega-as aos correios ou transportadoras locais para a distribuição final. Podes consultar uma encomenda na opção «Track Order» em [xylships.com](https://xylships.com/), ou colar o código de rastreio na caixa acima.

## Códigos de rastreio XYL-Ships: formatos NUDE e XLWL

Procura o código de rastreio no e-mail de envio da loja online ou no histórico de encomendas. As pequenas encomendas da XYL-Ships costumam ter um código alfanumérico de 16 ou 17 caracteres que começa por `NUDE`, `XLWL` ou `FXLP` e termina em `EX`, `EXP` ou `DH`:

| Formato (inventado) | O que é |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 dígitos e `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 dígitos e `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 dígitos e `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 dígitos e `DH`. |

Como estes códigos são exclusivos da XYL-Ships, não se confundem com códigos de barras postais nacionais. Se a loja te deu, em vez disso, um código postal internacional S10 (duas letras, nove dígitos e duas letras do país, como `CN`) ou o código de outra transportadora, consulta [formatos de números de rastreio](guide:tracking-number-formats) para saber a que operadora pertence.

## O que significam os estados de rastreio XYL-Ships

A XYL-Ships publica as etapas de rastreio em inglês, acompanhando a encomenda desde a triagem inicial na China até ao transporte internacional e à entrega ao parceiro local de distribuição no país de destino:

| A XYL-Ships mostra | O que significa para ti | O Peek mostra |
| --- | --- | --- |
| `Shipment inbound in sorting center` | A XYL-Ships recebeu e registou a encomenda no centro de triagem de origem. | «Em trânsito» |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Em circulação pelos armazéns de triagem na origem antes da entrega ao transporte principal. | «Em trânsito» |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Entregue à transportadora internacional, saiu da China e chegou ao centro de entrada do país de destino. | «Em trânsito» |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | O voo com a encomenda descolou e depois aterrou, antes da alfândega. | «Em trânsito» |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Na alfândega de fronteira do país de destino, com o desalfandegamento de importação em curso. | «Na alfândega» |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | A alfândega retém ou inspeciona a encomenda e ainda não a libertou (a primeira mensagem repete-se em cada dia em que continua retida). | «Na alfândega» |
| `Customs clearance delayed: … in duties pending payment` | A alfândega retém a encomenda até serem pagos os direitos indicados na mensagem (um montante e a respetiva moeda). | «Na alfândega» |
| `Arriving at the local sorting warehouse` | No armazém de triagem do país de destino, após o desalfandegamento. | «Em trânsito» |
| `Released and the package is being transferred`, `Package is being transferred locally` | Desalfandegada no país de destino e em transferência nacional. | «Em trânsito» |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Transferida para o departamento de tratamento do parceiro local e expedida para o respetivo centro de trânsito. | «Em trânsito» |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Triada no centro regional e transportada para a tua cidade de destino para entrega à rede local. | «Em trânsito» |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | O estafeta local recebeu a encomenda, mas a volta de distribuição ainda não começou. | «Em trânsito» |
| `Parcel currently being delivered` | Em distribuição hoje com o estafeta local. | «Em distribuição» |
| `Delivered` | Registada como entregue no destino. | «Entregue» |

Repara em duas mensagens fáceis de interpretar mal perto do fim do percurso. `Arriving at the destination city, about to distribute to the post office` indica que a encomenda está a ser entregue à rede postal ou ao parceiro local, não que já esteja pronta para levantares num balcão dos correios. Da mesma forma, `The courier has received this parcel for delivery and will set a delivery time shortly` continua em «Em trânsito» porque a distribuição ainda não começou — aguarda por `Parcel currently being delivered` para contar com entrega nesse dia.

## Como funciona a entrega transfronteiriça da XYL-Ships

Em [xylships.com](https://xylships.com/), a XYL-Ships apresenta carga aérea comercial (incluindo carga aérea doméstica urgente de 6 e 12 horas e consolidação FBA porta a porta), consolidação marítima em contentor, transporte ferroviário e rodoviário, além da expedição transfronteiriça de pequenas encomendas individuais de comércio eletrónico — referindo um caso de cliente com 99% de conclusão em 20 dias.

**Entrega local no último quilómetro.** Como mostram os próprios registos da XYL-Ships, assim que a encomenda chega ao país de destino é entregue a um parceiro de transporte local ou aos correios para a distribuição final.

**Regras de entrega não publicadas.** `xylships.com` não publica número de tentativas de entrega, regras de cacifos, prazos de guarda, garantias de prazo nem janelas de reclamação. Assim que a encomenda entra no teu país, os procedimentos concretos (entrega a um vizinho, local seguro ou dias de levantamento após aviso) dependem dos correios ou da transportadora local.

**Direitos de importação e alfândega.** Como os envios da XYL-Ships partem da China, as encomendas que entram na UE, no Reino Unido, nos Estados Unidos ou noutras regiões ficam sujeitas ao IVA de importação e às regras aduaneiras locais. Para encomendas que entram na União Europeia, aplica-se um direito aduaneiro fixo de 3 € por tipo de artigo até 150 € e uma taxa europeia de processamento de 2 € por tipo de artigo qualquer que seja o valor. Consulta [encomendas retidas na alfândega](guide:customs) para ver como o desalfandegamento afeta a entrega.

## Encomenda XYL-Ships parada, sem novidades ou não recebida

Quando compras numa loja online que expede pela XYL-Ships, o vendedor é a tua contraparte contratual e o contacto principal para atrasos, reembolsos ou reenvios.

**Longos silêncios em trânsito.** São frequentes pausas de vários dias entre `Departed from origin transportation center` e `Arrived at destination transportation center` enquanto as encomendas aguardam voos, desalfandegamento e registo de entrada no destino. Consulta [porque o rastreio deixa de atualizar](guide:tracking-not-updating).

**Sem código local no Peek.** O Peek acompanha a encomenda através do parceiro local sob o teu código `NUDE` ou `XLWL` e não mostra uma referência local separada. Se uma entrega falhar e precisares do nome ou número da transportadora local, pergunta ao vendedor.

**Marcada `Delivered` mas não aparece.** Verifica primeiro a caixa do correio, a entrada, a portaria e os vizinhos. Se continuar sem aparecer, informa logo o vendedor e pede comprovativo de entrega. Consulta [entregue mas não recebida](guide:delivered-not-received).

**Danificada, perdida ou devolvida.** Guarda fotografias da embalagem danificada e contacta a loja de imediato, ou abre disputa de proteção ao comprador na plataforma ou meio de pagamento antes de o prazo terminar. Consulta [encomenda danificada](guide:damaged-parcel), [encomenda perdida](guide:lost-parcel) e [devolvida ao remetente](guide:returned-to-sender).

## Contactar a XYL-Ships (e porque deves falar primeiro com o vendedor)

`xylships.com` é um site empresarial de transitário com contactos mínimos para consumidores:

- **E-mail:** `fzxyl9527@163.com` (único contacto indicado no rodapé de [xylships.com](https://xylships.com/)).
- **Telefone, morada e portal de reclamações:** nenhum publicado em `xylships.com`.

Como a XYL-Ships trabalha com expedidores empresariais e não com destinatários particulares, contacta primeiro a loja online ou o marketplace em caso de encomenda em falta, erro de morada ou reembolso — o comerciante tem acesso direto à sua conta de frete e aos processos de proteção ao comprador.

> Desconfia de SMS ou e-mails inesperados a pedir que cliques num link de pagamento para «desbloquear» ou «reagendar» uma encomenda XYL-Ships. Confirma qualquer pagamento aduaneiro legítimo diretamente junto dos correios ou da autoridade aduaneira do teu país, nunca através de uma mensagem não verificada. Consulta [SMS falsas de entregas](guide:delivery-scam-texts).

## Segue uma encomenda XYL-Ships com o Peek

O [Peek](/) reconhece automaticamente os códigos `NUDE` (`NUDE` + 10 dígitos + `EX`), `XLWL` (`XLWL` + 10 dígitos + `EX` ou `EXP`) e `FXLP` (`FXLP` + 10 dígitos + `DH`) como XYL-Ships, com elevada confiança. Como a XYL-Ships não usa URLs próprios de rastreio no Peek, cola diretamente o código em vez de um link; se precisares de escolher a transportadora manualmente, toca em «Alterar» ao adicionar ou em «Alterar transportadora» na página da encomenda e seleciona XYL-Ships (pesquisar «FXYL» também a encontra).

O Peek lê diretamente o feed JSON da XYL-Ships e mostra a etapa («Em trânsito», «Na alfândega», «Em distribuição» ou «Entregue»), as descrições em inglês da XYL-Ships, a localização quando o feed a inclui e as horas com fuso horário explícito (mostradas na hora do teu dispositivo). O Peek descarta a morada do remetente e referências internas de cliente. Não mostra data prevista, peso, número da transportadora local nem fotografia de entrega. Enquanto a encomenda está a caminho, o teu próprio mapa pode terminar o percurso na localidade do destinatário; as ligações partilhadas não a mostram.

Enquanto manténs a encomenda aberta no Peek, ou no dia da entrega com as notificações ativas, o Peek verifica até de 10 em 10 minutos; no dia em que a XYL-Ships mostra `Parcel currently being delivered`, de 2 em 2 minutos a partir das 6 h pela hora do registo mais recente da XYL-Ships, enquanto o sistema próprio da XYL-Ships responder. Nos restantes casos, verifica de hora em hora. Após 12 horas só em «Etiqueta criada» ou «Aceite pela transportadora», ou dois dias sem novidades, verifica de hora em hora, e de 6 em 6 horas após sete dias em «Etiqueta criada». Quando o rastreio da XYL-Ships não responde e o Peek acompanha a encomenda apenas por serviços de rastreio, verifica de hora em hora, de 3 em 3 horas após um dia sem novidades e até de 15 em 15 minutos no dia de distribuição enquanto a mantiveres aberta ou com notificações ativas. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição.

Quando o último registo tem quatro dias e a encomenda continua em «Etiqueta criada», «Aceite pela transportadora» ou «Em trânsito», o Peek assinala-o com a data desse registo, como «Sem atualizações desde seg 12 out». A página mostra então: «É habitual uma encomenda ficar sem novidades em voos longos, na alfândega ou ao fim de semana.» Após três semanas sem novos registos, mostra: «Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, contacta o vendedor.» Uma encomenda que continua em «Etiqueta criada» não recebe nenhuma das duas notas: o Peek mostra «O remetente ainda não a entregou a XYL-Ships.»

Podes escolher os alertas «Todos os registos», «Passos importantes» ou «Só a entrega». O Peek apenas acompanha o rastreio e não consegue indicar a transportadora local nem contactar a XYL-Ships por ti.

## Perguntas sobre o rastreio XYL-Ships

### O que é a XYL-Ships (FXYL)?

A XYL-Ships International Logistics é um transitário chinês e operador de encomendas transfronteiriças de comércio eletrónico com qualificações aéreas CAAC e IATA. As lojas usam-no para expedir pequenas encomendas da China antes da entrega às transportadoras locais no teu país.

### O que significam os códigos `NUDE...EX` e `XLWL...EX`?

Ambos os prefixos são formatos da XYL-Ships: `NUDE` ou `XLWL` seguidos de 10 dígitos e `EX` (ou `EXP` em algumas encomendas `XLWL`). Cola o código completo no Peek ou no campo Track Order em [xylships.com](https://xylships.com/).

### Porque diz o rastreio XYL-Ships `about to distribute to the post office`?

Significa que a encomenda chegou à tua cidade de destino e está a ser entregue aos correios ou ao parceiro local para o último quilómetro. Aguarda por `Parcel currently being delivered` antes de contar com entrega nesse dia.

### Quem entrega encomendas XYL-Ships no meu país?

A XYL-Ships transfere as encomendas para um parceiro local ou serviço postal após a entrada no país de destino, sem indicar o nome no rastreio; o Peek não apresenta um segundo código. Se a entrega falhar, pede os dados da transportadora local ao vendedor.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – qualificações CAAC e IATA de agência de carga aérea, frete aéreo/marítimo/ferroviário/rodoviário e pequenas encomendas transfronteiriças, opção Track Order e e-mail `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – deteção de formatos `NUDE`, `XLWL` e `FXLP`, alias FXYL, integração JSON, mapeamento de estados em inglês, campos descartados e frequência de atualização
:::
