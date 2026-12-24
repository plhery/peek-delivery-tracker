---
title: UPS tracking: número 1Z, estados e entregas em Portugal
description: Rastreio UPS em Portugal (UPS tracking): número 1Z de 18 caracteres, estados Exception e Access Point em português, direitos aduaneiros e direitos do comprador.
slug: ups-tracking
published: 2026-10-13
updated: 2026-12-25
---

Para fazer o rastreio de uma encomenda UPS em Portugal (UPS tracking), cola o teu número, que normalmente começa por `1Z` (18 caracteres), ou um link de seguimento do ups.com, na caixa acima ou em ups.com. Encontras o número no e-mail de envio ou na página da encomenda da loja. O Peek mostra cada leitura da UPS (`Exception`, `Out For Delivery Today`, `Delivered to UPS Access Point™`) com a etapa em português e o local; esta página explica também a alfândega e como reclamar na UE.

## Número de seguimento UPS: onde está e que formato tem

Quem te dá o número é a loja que envia a encomenda, normalmente no e-mail de envio ou na página da encomenda. Um link de seguimento do ups.com também o traz, a seguir a `tracknum=`. Não encontras nada? Vê [onde encontrar o número de seguimento da encomenda](guide:find-tracking-number).

| Número (inventado) | O que é |
| --- | --- |
| `1Z1234567812345674` | O número de encomenda da UPS: `1Z` seguido de 16 letras e algarismos, 18 caracteres ao todo. O último é um algarismo de controlo calculado a partir dos 15 anteriores. |

## Estados do UPS tracking: o que quer dizer «Exception»

A página de seguimento da UPS em inglês tem uma barra de progresso (`Label Created`, `We Have Your Package`, `On the Way`, `Out for Delivery`, `Delivered`) e, por baixo, as leituras. O Peek lê essas leituras em inglês e mostra por cima o estado em português. As principais, mais ou menos pela ordem em que a encomenda passa por elas:

| A UPS escreve | O Peek mostra | O que quer dizer para ti |
| --- | --- | --- |
| `Shipper created a label, UPS has not received the package yet.` | Etiqueta criada | O remetente criou a etiqueta. A UPS ainda não tem a encomenda. |
| `Drop-Off`, `Pickup Scan` | Aceite pela transportadora | A UPS já a tem: o remetente deixou-a num Access Point ou a UPS foi buscá-la. A leitura de origem da UPS, também com o texto `Arrived at Facility`, conta aqui. |
| `Arrived at Facility`, `Departed from Facility`, `Processing at UPS Facility` | Em trânsito | Circula na rede da UPS. `Export Scan` e `Import Scan` marcam a passagem de uma fronteira. |
| `Your package is prepared for clearance.` | Na alfândega | Está a ser desalfandegada. |
| `Your package is pending release from a Government Agency. We'll notify the receiver or sender if information is needed.` | Na alfândega | Uma entidade pública retém-na, entre a leitura de exportação e a de importação. Se for precisa alguma informação, a UPS avisa-te a ti ou ao remetente. |
| `Your package has been released by a government agency.` | Em trânsito | A entidade libertou-a. |
| `Duties or taxes are due on this package.` | Na alfândega | Tens de pagar encargos de importação antes de a UPS a entregar (ver abaixo). |
| `Loaded on Delivery Vehicle`, `Out For Delivery Today` | Em distribuição | Vai com um estafeta. |
| `Delivery instructions have been provided by the receiver.` | Sem alteração | O destinatário deu instruções de entrega à UPS. É um aviso, não uma leitura: o Peek mantém o estado anterior, por exemplo «Em distribuição». |
| `The receiver was not available at the time of the final delivery attempt.` | Tentativa de entrega | Também a última tentativa de entrega falhou. |
| `Delivered to UPS Access Point™`, `UPS Access Point™ possession` | Pronta para levantamento | Está à tua espera num UPS Access Point. |
| `DELIVERED` | Entregue | Entregue, ou levantada por ti num Access Point. |
| `Return to Sender` | Devolvida ao remetente | Vai voltar ao remetente. |

`Exception` é o estado genérico da UPS e pode indicar só um atraso. O que conta é a leitura por baixo: `We're sorry this package may experience a temporary delay.` é isso mesmo, enquanto `The company or receiver name is incorrect. This will delay delivery.` quer dizer que a entrega depende dos teus dados (o Peek mostra «Precisa de atenção»). O Peek guia-se pela leitura mais recente, não pelo estado genérico.

## Entrega UPS falhada e Access Point

Quando o estafeta não consegue entregar, a leitura diz que o destinatário não estava ou que o estabelecimento estava fechado, e a UPS tenta outra vez. Depois da última tentativa, uma nova leitura mostra o que acontece: a UPS guarda a encomenda, leva-a a um Access Point ou devolve-a ao remetente. Mais em [encomenda não entregue](guide:missed-delivery).

A UPS também pode levar a encomenda a um UPS Access Point. Aí as leituras dizem `Delivered to UPS Access Point™` e depois `UPS Access Point™ possession`, e o Peek mostra o nome e a morada do ponto. Não esperes demasiado: quando uma encomenda que ninguém levantou volta para trás, a leitura diz `The UPS Access Point™ location has prepared the package for return to UPS or pickup by UPS.` Se um Access Point fechar, a UPS recolhe as encomendas e a leitura indica que a entrega noutro ponto está pendente. Vê [quanto tempo tens para levantar uma encomenda](guide:uncollected-parcel).

## Alfândega: o que pagas numa encomenda UPS

Uma encomenda que chega de fora da UE pode ter encargos de importação a pagar antes de a UPS a entregar; o seguimento mostra então `Duties or taxes are due on this package.` e `Your package is being held until duties and taxes are paid. Awaiting customer action.` O Peek mostra «Na alfândega» com o aviso «Direitos ou impostos a pagar».

Se a alfândega precisar do teu número fiscal, a leitura da UPS diz `Importer's consumer or business Identification number is required for clearance. Awaiting information from the customer.`: o desalfandegamento espera pelo número de identificação do importador, particular ou empresa, e és tu, como destinatário, quem o tem de dar. O Peek mostra «Na alfândega» com o aviso «A alfândega precisa do teu número fiscal».

Segundo a Autoridade Tributária e Aduaneira, desde 1 de julho de 2026 as compras online importadas numa remessa até 150 € pagam, além do IVA, 3 € de direitos aduaneiros por adição, ou seja, por tipo de produto: uma remessa de 100 € com uma camisa e um chapéu paga 6 €. Encomendas feitas e enviadas em separado contam como remessas distintas, mesmo que cheguem no mesmo dia. Segundo o portal Your Europe da UE, cobrar este direito cabe ao vendedor ou à transportadora, e pode já vir incluído no que pagas online. Desde 1 de novembro de 2026 soma-se, nas vendas à distância de fora da UE, a taxa de tratamento da União (Union handling fee), de 2 € por tipo de produto, seja qual for o valor. Mais em [encomenda retida na alfândega](guide:customs).

## Encomenda UPS parada, atrasada ou perdida

Se o seguimento parou, vê [porque é que o tracking não atualiza](guide:tracking-not-updating).

Se compraste numa loja, é ela que responde pela entrega, mesmo que seja a UPS a levar a encomenda. Segundo o Your Europe, o vendedor é responsável por qualquer dano desde a expedição até à entrega. Salvo acordo para outro prazo, tem 30 dias para entregar; se não entregar, avisa-o e dá-lhe um prazo suplementar razoável. Se também não o cumprir, podes rescindir o contrato e ser reembolsado o mais rapidamente possível.

Para reclamar, o Your Europe aconselha a tentar primeiro resolver o problema diretamente com a empresa, com documentos que sustentem o pedido, como recibos ou faturas. Se não chegares a acordo, podes recorrer a um organismo de resolução alternativa de litígios: em Portugal, um centro de arbitragem de conflitos de consumo.

**Diz entregue mas não está cá?** A página da UPS pode mostrar onde a encomenda ficou (`Left at: Front Door`, por exemplo) e uma prova de entrega, que o Peek não guarda. Vê no ups.com e depois fala com a loja. Mais em [encomenda dada como entregue mas não recebi](guide:delivered-not-received) e [encomenda extraviada ou perdida](guide:lost-parcel).

## Seguir uma encomenda UPS com o Peek

O [Peek](/) reconhece logo a UPS num número `1Z` cujo último algarismo passa no controlo da UPS. Se não passar, propõe só a UPS, que o recusa por estar mal escrito. Na UPS, o Peek procura números `1Z`, os de 18 algarismos começados por `80` e os de 26 começados por `9261`: outras formas ficam para serviços de seguimento, mesmo depois de «Alterar transportadora». Também podes colar um link do ups.com ou qualquer link com um número `1Z`.

O servidor do Peek abre a página de seguimento do ups.com num navegador e lê a resposta: com a encomenda aberta ou no dia da entrega com as notificações ligadas, até de 10 em 10 minutos, e de 5 em 5 minutos a partir das 6h00, hora local, no dia em que a UPS regista a encomenda em distribuição, enquanto for o próprio seguimento da UPS a responder (só através de serviços de seguimento, de hora a hora, de 3 em 3 horas após um dia sem novidades e até de 15 em 15 minutos nesse dia); caso contrário, de hora a hora. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência, a não ser que haja uma janela horária. Depois de dois dias sem novidades, ou de 12 horas se a encomenda ainda estiver em «Etiqueta criada» ou «Aceite pela transportadora», o Peek passa a consultar apenas uma vez por hora, e de 6 em 6 horas após sete dias sem novidades em «Etiqueta criada». Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Se a UPS recusar, ou se só der para ler o estado, serviços de seguimento preenchem o histórico. Vês o estado, cada leitura num mapa com o local e a hora exata, o dia de entrega previsto (nunca uma janela horária), a hora da entrega e, enquanto a encomenda espera, o nome e a morada do Access Point. As notificações escolhes tu: «Todos os registos», «Passos importantes» ou «Só a entrega».

Não vês a prova de entrega, onde ficou a encomenda nem a fotografia; peso e remetente, a UPS não os dá. A maioria das leituras aparece no inglês da UPS, mas as mais comuns surgem em português: `Shipper created a label, UPS has not received the package yet.` como «Etiqueta de envio criada», `Arrived at Facility` como «Chegou a uma instalação da transportadora» (a leitura de origem da UPS, com o mesmo texto, como «Aceite pela transportadora»), `Processing at UPS Facility` como «Em processamento numa instalação da transportadora» e `DELIVERED` como «Entregue». Nos Estados Unidos, quando a UPS passa uma encomenda Ground Saver ao correio americano (USPS) e indica o número, o Peek segue-a lá assim que o USPS mostra progresso e indica que é o USPS a entregar.

## Perguntas sobre o UPS tracking

### Como fazer o rastreio de uma encomenda UPS em Portugal?

Copia o número, normalmente `1Z` e 18 caracteres, do e-mail de envio ou da página da encomenda (ou um link ups.com com `tracknum=`) e cola-o em ups.com, ou no Peek para acompanhar o estado em português, o mapa das leituras e a morada do UPS Access Point.

### Quantos caracteres tem um número de seguimento UPS?

O formato habitual tem 18 caracteres: `1Z` seguido de 16 letras e algarismos (o último é um algarismo de controlo). Um erro de cópia costuma fazer a UPS recusar o número; confirma também na loja se a transportadora é mesmo a UPS.

### Quanto tempo demora a aparecer o seguimento da UPS?

A primeira leitura (`Shipper created a label, UPS has not received the package yet.`) aparece assim que a etiqueta é criada, mas o rastreio só avança depois de a encomenda ser entregue num Access Point ou recolhida pela UPS (`Drop-Off`, `Pickup Scan`).

### Posso alterar a entrega UPS no Peek?

Não: o Peek apenas lê o seguimento da UPS. As alterações pedidas diretamente à UPS aparecem depois nas leituras, como `The package will be delivered to the UPS Access Point™ location requested by the receiver.`

### Uma SMS a pedir para pagar uma encomenda UPS é verdadeira?

Desconfia: o Gabinete Cibercrime da Procuradoria-Geral da República alertou, em julho de 2023, para mensagens falsas em nome dos CTT sobre encomendas pendentes, que pedem uma taxa de 2 ou 3 euros através de um link para roubar os dados do cartão. Apaga a mensagem, confirma sempre o estado diretamente em ups.com ou no Peek e, se já inseriste o cartão, cancela-o no banco. Mais em [SMS ou e-mail falso: como saber se é burla](guide:delivery-scam-texts).

:::sources
- [Autoridade Tributária e Aduaneira: Mercadorias eCommerce](https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Mercadorias_eCommerce.aspx) – 3 € por adição desde 1 de julho de 2026, remessas até 150 €, exemplo de 6 €, encomendas separadas
- [Your Europe: Expedição e entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pt.htm) – 30 dias, prazo suplementar, rescisão e reembolso, responsabilidade do vendedor, quem cobra os 3 €
- [Your Europe: Resolução extrajudicial de litígios](https://europa.eu/youreurope/citizens/consumers/consumers-dispute-resolution/informal-alternative-dispute-resolution/index_pt.htm) – resolver primeiro com a empresa, com documentos; depois resolução alternativa de litígios
- [CNIACC: Rede de arbitragem de consumo](https://www.cniacc.pt/pt/rede-de-arbitragem-de-consumo) – os centros de arbitragem de conflitos de consumo
- [Comissão Europeia: EU Customs Reform (em inglês)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxa de tratamento da União de 2 € desde 1 de novembro de 2026
- [Comissão Europeia: The temporary EUR 3 customs duty and the Union handling fee (em inglês)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € por tipo de produto nas vendas à distância, seja qual for o valor
- [Ministério Público, Gabinete Cibercrime: alerta de 5 de julho de 2023](https://cibercrime.ministeriopublico.pt/sites/default/files/documentos/pdf/2023.07.05_alerta_phishing_ctt_visa_4.pdf) – mensagens falsas de encomenda pendente, taxa de 2 ou 3 euros, o que fazer
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – formatos do número, algarismo de controlo, leituras da UPS (retenção e libertação por uma entidade pública, instruções de entrega do destinatário, pedido do número de identificação do importador), o que o Peek lê da UPS
:::
