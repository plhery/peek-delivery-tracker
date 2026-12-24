---
title: TIPSA rastreio: número, estados, agências e contactos
description: Rastreio TIPSA em Portugal: o número de 22 algarismos, os estados em espanhol explicados, entregas falhadas, levantamento na agência e contactos.
slug: tipsa-rastreio
published: 2026-10-26
updated: 2026-12-25
---

A TIPSA (Transporte Integral de Paquetería) é uma transportadora espanhola de encomendas urgentes, da rede Geopost, com agências em Espanha, Portugal e Andorra. Para seguir a encomenda, escreve o número de 22 algarismos e o código postal de destino no [localizador de envios](https://www.tip-sa.com/pt/localizador-envios) do site português da TIPSA ou cola-o na caixa acima. Quem te dá o número é o remetente, por exemplo, a loja onde compraste. Se não o tens, pede-o à loja ou à delegação da TIPSA que entrega na tua zona, que encontras escrevendo a tua morada no [localizador de agências](https://www.tip-sa.com/pt/agencias-de-transporte). É também com essa delegação que combinas a entrega se o seguimento disser `Ausente`, ou o levantamento se preferires ir lá buscá-la; se a encomenda se perder ou chegar danificada, avisa a loja.

## Número de rastreio TIPSA: 22 algarismos

O localizador pede o «número de envio composto por 22 dígitos». O número junta dois códigos de agência e o albarán, o nome espanhol da guia do envio:

:::anatomy 028145 028145 4829105736
- 028145 | Primeiro código de agência: uma agência TIPSA ligada ao envio
- 028145 | Segundo código de agência: a agência de origem
- 4829105736 | Albarán: o número do próprio envio
:::

| Número (inventado) | O que é |
| --- | --- |
| `0281450281454829105736` | Os 22 algarismos completos. É este que serve. |
| `028145 028145 4829105736` | O mesmo número com espaços. O Peek lê-o assim; no localizador da TIPSA, cujo campo só leva 22 carateres, escreve-o sem espaços. |
| `4829105736` | Só o albarán, com 10 algarismos. O localizador pede os 22, e o Peek não o toma por um número da TIPSA. |

Sem número, também podes ligar para a TIPSA ou escrever para info@tip-sa.com. O localizador de envios pesquisa ainda pela «Referência» do envio, mas pede então um «Identificador» (agência + cliente), que terias de pedir ao remetente. Mais sítios onde procurar em [onde encontrar o número de seguimento](guide:find-tracking-number).

Os 22 algarismos também têm a forma dos números da Austrian Post, da USPS e da Estafeta, e um número em que os dois códigos de agência começam por `00` tem a forma de um número da [CTT Express](carrier:ctt-express), outra transportadora espanhola. Confirma no email da loja qual é a transportadora.

## Estados TIPSA: o que querem dizer

Segundo a FAQ da TIPSA, a página do envio a que o localizador te leva mostra o estado e a data prevista de entrega. O Peek lê o seguimento da TIPSA em espanhol. Estes são os estados que já registou:

| Estado TIPSA | O que quer dizer para ti |
| --- | --- |
| `PENDIENTE DE ENTREGAR A TIPSA` | A loja registou o envio, mas a TIPSA ainda não tem a encomenda: é o estado de [etiqueta criada](guide:tracking-statuses). |
| `TRANSITO` | A caminho entre agências e plataformas da TIPSA. |
| `LECTURA EN HUB BAILEN` | Lida numa plataforma de intercâmbio da TIPSA; o nome da plataforma muda (`LECTURA EN HUB BARBERA`, por exemplo). |
| `Pendiente de llegada` | A caminho entre plataformas, antes de chegar à agência que entrega. |
| `LEIDO EN DESTINO` | Lida no destino. |
| `LECTURA EN AGENCIA DESTINO` | Lida na agência que faz a entrega; o nome dela vem a seguir. |
| `REPARTO` | Saiu para entrega. |
| `Ausente` | O estafeta não te encontrou e não conseguiu entregar. |
| `Faltan Datos / Datos incorrectos` | Faltam dados na morada ou estão errados. Fica anotado na volta de entrega, antes de nova tentativa. |
| `Cerrado` | Quando foram entregá-la, encontraram a morada fechada. Fica anotado na volta de entrega, depois de `REPARTO`. |
| `Solicitada en otra dirección` | Foi pedida a entrega noutra morada e a encomenda é reencaminhada. |
| `DISPONIBLE` ou `Pendiente de recoger en Tipsa` | Depois de uma entrega falhada, ficou guardada na agência à tua espera. |
| `Devolver a Origen` | Vai voltar ao remetente. |
| `ENTREGADO` | Entregue. |

As 13 plataformas de intercâmbio da TIPSA ficam todas em Espanha, por isso o histórico de uma encomenda para Portugal pode mostrar nomes de cidades espanholas. Depois de um `Ausente`, de um `Cerrado` ou de `Faltan Datos / Datos incorrectos`, fala com a agência indicada em `LECTURA EN AGENCIA DESTINO`.

## Entrega TIPSA em Portugal: agência, pontos e entrega falhada

A TIPSA diz ter estrutura própria de distribuição em toda a Península Ibérica, Portugal incluído. As suas [agências em Portugal](https://www.tip-sa.com/pt/agencias-de-transporte/portugal) vão do Porto, Braga e Vila Real a Coimbra, Viseu, Leiria, Lisboa (Prior Velho), Setúbal, Évora e Faro.

**Entrega falhada.** As páginas portuguesas da TIPSA não dizem quantas tentativas faz em Portugal; a página espanhola 360º eCommerce diz que a tarifa paga pela loja inclui duas, ou três com o serviço Premium para lojas online. Depois de um `Ausente`, a encomenda pode ficar na agência, com `DISPONIBLE` ou `Pendiente de recoger en Tipsa`; para a ires buscar ou saberes o que vem a seguir, fala com a delegação que faz a entrega. Vê também [entrega falhada](guide:missed-delivery).

**Levantar na delegação.** Se não fores estar em casa no dia previsto ou preferires ir buscá-la, a FAQ da TIPSA diz que a encomenda fica 15 dias na delegação mais próxima do teu código postal, a contar da saída do envio e não da chegada; depois, volta ao remetente. Leva o teu documento de identificação ou o passaporte; quem for por ti leva uma fotocópia do teu. Com o serviço RECOLHA NA AGÊNCIA, a loja manda a encomenda diretamente para uma delegação, onde a levanta quem ela autorizar.

**Pontos de recolha e cacifos.** A TIPSA diz que completa a entrega em casa com pontos de recolha e cacifos em Espanha, Portugal e no resto da Europa, com cacifos abertos 24 horas por dia, 7 dias por semana. Mas as páginas portuguesas não explicam como funcionam em Portugal: a página dos pontos de recolha descreve a rede espanhola, partilhada com a [SEUR](carrier:seur), onde a encomenda espera 7 dias, a do serviço PORTUGAL não os lista e o [localizador de pontos](https://aplicaciones.tip-sa.com/puntospickup/) está só em espanhol.

**Mudar a entrega.** Só o remetente pode autorizar uma mudança de morada ou dos dados do envio; se és o destinatário, pede-a à loja. Mais em [mudar a morada de entrega](guide:change-delivery-address).

**Pagar na entrega.** Com o CONTRA REEMBOLSO, a TIPSA cobra-te no destino, contra a entrega, o valor que a loja fixou, até 1000 euros por envio. Com PORTES A PAGAR, cobra-te o transporte, também no destino. A TIPSA não diz se pagas em dinheiro ou com cartão: pergunta à loja ou à delegação.

## Avisos da TIPSA e mensagens falsas

Se a loja contratar o PRÉ-ALERTA, a TIPSA avisa-te por SMS ou email do dia em que a encomenda chega ao destino e de como vai ser a entrega. Com o serviço Premium, podes ainda escolher a faixa horária da entrega, com uma hora de margem; a TIPSA não explica onde se escolhe, por isso pergunta à delegação que faz a entrega.

> A TIPSA não publica avisos sobre SMS ou emails falsos. Os únicos pagamentos que descreve para quem recebe são o CONTRA REEMBOLSO e os PORTES A PAGAR, cobrados no destino, contra a entrega. Uma mensagem «da TIPSA» que te manda pagar portes ou uma nova entrega através de uma ligação não corresponde a nada disto: não pagues e procura o número no localizador do tip-sa.com. Mais em [SMS falsos de entregas](guide:delivery-scam-texts).

## Encomenda TIPSA parada, perdida ou devolvida

As páginas da TIPSA não falam de um seguimento que deixa de avançar. Se o estado não muda há dias, fala com a delegação que faz a entrega ou com a loja; [encomenda parada](guide:tracking-not-updating) explica quando te deves preocupar.

**Perda ou danos.** A FAQ da TIPSA só diz isto: contacta o remetente e informa-o. A TIPSA não publica procedimento nem prazos de reclamação para quem recebe: é a loja, que contratou o transporte, quem trata do assunto com a TIPSA. O mesmo vale para um `ENTREGADO` que não recebeste. Vê [encomenda perdida](guide:lost-parcel), [encomenda danificada](guide:damaged-parcel) e [entregue mas não recebida](guide:delivered-not-received).

**Devolvida.** Uma encomenda que ninguém levanta nos 15 dias em que fica na delegação volta ao remetente, e o seguimento pode mostrar `Devolver a Origen`. Combina com a loja um novo envio ou o reembolso; mais em [encomenda devolvida ao remetente](guide:returned-to-sender).

**Devolver uma compra.** Numa compra à distância podes desistir no prazo de 14 dias a contar da entrega, sem dar justificação; os portes da devolução ficam por tua conta, a não ser que a loja se ofereça para os pagar ou não te tenha avisado deles antes da compra, segundo o Your Europe. A loja diz-te como devolver; para enviares tu, a FAQ da TIPSA indica a MANDALOXTIPSA ou uma delegação.

## Reclamar em Portugal: Livro de Reclamações e arbitragem

Tenta primeiro resolver com a TIPSA ou com a loja: o Livro de Reclamações diz que não é obrigatório, mas que deves tentar sempre uma solução amigável.

- **Livro de Reclamações.** O livro físico é obrigatório nos estabelecimentos fixos com atendimento ao público; o eletrónico, em [livroreclamacoes.pt](https://www.livroreclamacoes.pt/Inicio/), também nas empresas com atividade através de um site. Reclamar é grátis e basta um email válido, sem registo. A empresa tem 15 dias úteis para te responder por email, e a reclamação segue também para a entidade reguladora. O site português da TIPSA não tem ligação para o livro; se a TIPSA não estiver na plataforma, reclama no livro físico ou diretamente à entidade reguladora ou fiscalizadora.
- **Arbitragem.** Os organismos de resolução alternativa de litígios ajudam a custo reduzido e procuram uma solução em 90 dias, diz o Your Europe; em Portugal, são os centros de arbitragem de conflitos de consumo. Segundo o CNIACC, nos serviços públicos essenciais e nos conflitos de consumo até 5000 € a arbitragem é necessária, e a empresa não a pode recusar; entre 5000 € e 30 000 €, só fica obrigada se tiver aderido plenamente ao centro ou se aceitar a arbitragem nesse conflito. O [CNIACC](https://www.cniacc.pt/pt), de âmbito nacional, atua onde os outros centros não têm competência, com mediação, conciliação e arbitragem.

## Encomendas de fora da UE: alfândega

As páginas da TIPSA não falam de alfândega nem de quem te cobra os impostos. As regras gerais:

- Desde 1 de julho de 2026 acabou a isenção de direitos aduaneiros para remessas até 150 €: numa compra online a uma empresa, pagas 3 € por adição, além do IVA, devido desde julho de 2021. No exemplo da Autoridade Tributária, uma remessa de 100 € com uma camisa e um chapéu tem duas adições: 6 €. Acima de 150 €, aplica-se a taxa de direitos de cada mercadoria.
- Desde 1 de novembro de 2026, a UE aplica também uma taxa de tratamento de 2 € por adição, como os 3 €, às compras online importadas, seja qual for o valor, segundo a Comissão Europeia.

Mais em [alfândega e taxas](guide:customs).

## Contactos TIPSA em Portugal

Como as páginas portuguesas da TIPSA os indicam:

- **Telefone:** 902 10 10 47 ou 900 10 10 47. A TIPSA não indica horário nem custo da chamada.
- **Formulário** em [tip-sa.com/pt/contacto](https://www.tip-sa.com/pt/contacto), com o motivo «Tenho um problema com o meu envio» e o «Número da remessa».
- **Email:** info@tip-sa.com, que a FAQ indica a quem não tem o número.
- **A delegação que faz a entrega**, que encontras pela tua morada no localizador de agências.

## Rastrear uma encomenda TIPSA com o Peek

Cola os 22 algarismos, com ou sem espaços, e o [Peek](/) consulta ao mesmo tempo a TIPSA e a Austrian Post: vês «a consultar …» e depois «TIPSA tem esta encomenda.» quando a TIPSA a conhece. Se os dois códigos de agência começarem por `00` e o segundo for uma das agências que constam para a CTT Express, o Peek toma o número pela CTT Express; se a loja disse TIPSA, carrega em «Alterar» e escolhe a TIPSA. Com os outros números em que os dois códigos começam por `00`, consulta ao mesmo tempo a TIPSA, primeiro, a CTT Express e a Austrian Post. Não precisas de código postal.

Um albarán de 10 algarismos não dá para seguir na TIPSA, nem com «Alterar» nem numa ligação. O Peek não sugere a TIPSA para 10 algarismos nem a consulta sobre eles; se escolheres a TIPSA, avisa que a TIPSA «não emite números como este» e consulta serviços de seguimento. Procura os 22 algarismos, ou a ligação de seguimento, no e-mail ou SMS de envio, ou pede-os à loja. Uma ligação do tip-sa.com com `id=` (`datos_env.php`, `datos_prestashop.php` ou `datos.php`) serve; as do localizador ou do tipsa-dinapaq.com não.

O Peek mostra o estado, o histórico com a localidade de cada leitura no mapa, o remetente quando a TIPSA não o esconde com asteriscos e o «Peso». Lê todas as horas como hora de Madrid, também as das agências portuguesas, e mostra-as no teu fuso horário: no peektracker.com e nas apps para iPhone e Android, uma linha no fim do histórico lembra-o («Horas no teu fuso horário: …»). Não mostra o comprovativo de entrega nem a data prevista de entrega, e não segue a encomenda se ela passar para outra transportadora.

Enquanto tens a encomenda aberta no ecrã, ou no dia da entrega com as notificações ativas, e o próprio seguimento da TIPSA responde, consulta a TIPSA até de 10 em 10 minutos, e até de 2 em 2 quando a encomenda está em `REPARTO` («Em distribuição»): só no dia dessa leitura, a partir das 6h de Madrid (5h em Lisboa); caso contrário, de hora a hora. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Quando só respondem serviços de seguimento, consulta de hora a hora, de 3 em 3 horas quando o último registo já tem um dia, e até de 15 em 15 minutos no dia da distribuição enquanto a tens aberta ou com notificações ativas. Pode avisar-te conforme escolheres: «Todos os registos», «Passos importantes» ou «Só a entrega». Depois de dois dias sem novidades, ou de 12 horas se a encomenda ainda estiver em «Etiqueta criada» ou «Aceite pela transportadora», o Peek passa a consultar apenas uma vez por hora, e de 6 em 6 horas após sete dias sem novidades em «Etiqueta criada». Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Com `DISPONIBLE` ou `Pendiente de recoger en Tipsa`, mostra «Pronta para levantamento»; com `Ausente`, `Cerrado` ou `Faltan Datos / Datos incorrectos`, «Tentativa de entrega»; com `Devolver a Origen`, «Precisa de atenção». Não muda a entrega nem reclama por ti.

## Perguntas sobre o rastreio TIPSA

### O que é a TIPSA?

É a Transporte Integral de Paquetería, S.A., uma empresa de encomendas urgentes com sede em San Fernando de Henares (Madrid), da rede Geopost. A página «Sobre a TIPSA» fala de mais de 330 agências em Espanha, Portugal e Andorra, a página inicial de mais de 300. Para o estrangeiro, envia através do DPDgroup.

### Quanto tempo demora a TIPSA a entregar em Portugal?

Depende do serviço que a loja contratou. O serviço PORTUGAL entrega em 24 horas nas principais localidades e em 24 a 48 horas no resto do país.

### Posso seguir uma encomenda TIPSA com 10 algarismos?

Não. O localizador da TIPSA pede o número de 22 algarismos, e os 10 do fim são só o albarán; o Peek também não toma 10 algarismos por um número da TIPSA. Se só tens esses, pede o número completo à loja.

### A TIPSA tem pontos de recolha em Portugal?

Diz que sim, com pontos e cacifos, mas não diz onde ficam em Portugal nem quanto tempo lá espera a encomenda; na rede espanhola são 7 dias. Na delegação mais próxima do teu código postal, a encomenda fica 15 dias a contar da saída do envio.

:::sources
- [TIPSA: Rastrear o meu envio](https://www.tip-sa.com/pt/localizador-envios) – 22 algarismos, campo de 22 carateres, pesquisa pela referência com identificador (agência + cliente)
- [TIPSA: Perguntas Frequentes](https://www.tip-sa.com/pt/recursos/faqs) – número em falta, estado e data prevista na página do envio, 15 dias, documentos, morada, perda, telefones, DPDgroup
- [TIPSA: Contacto](https://www.tip-sa.com/pt/contacto) – telefones, formulário
- [TIPSA: Página inicial](https://www.tip-sa.com/pt) – mais de 300 agências
- [TIPSA: Sobre a TIPSA](https://www.tip-sa.com/pt/tipsa) – Geopost, 330 agências, plataformas, cacifos
- [TIPSA: Portugal](https://www.tip-sa.com/pt/servicos/portugal) – prazos e serviços em Portugal
- [TIPSA: Pontos de recolhas](https://www.tip-sa.com/pt/servicos/pontos-recolhas) – rede de pontos em Espanha
- [TIPSA: Pré-alerta](https://www.tip-sa.com/pt/servicos/pre-alerta) – aviso por SMS e email
- [TIPSA: FAQs eTIPSA (em espanhol)](https://www.tip-sa.com/es/faqs-etipsa) – faixa horária com o eTIPSA Premium
- [TIPSA: 360º eCommerce (em espanhol)](https://www.tip-sa.com/es/envios-de-paquetes/360o-ecommerce) – duas tentativas, três com o Premium
- [TIPSA: Contra reembolso](https://www.tip-sa.com/pt/servicos/reembolso) – até 1000 euros por envio
- [TIPSA: Portes a pagar](https://www.tip-sa.com/pt/servicos/portes-pagar) – transporte cobrado no destino
- [TIPSA: Recolha na agência](https://www.tip-sa.com/pt/servicos/recolha-na-agencia) – envio para uma delegação
- [TIPSA: Agências de transporte](https://www.tip-sa.com/pt/agencias-de-transporte) – localizador de agências
- [TIPSA: Agências de transporte em Portugal](https://www.tip-sa.com/pt/agencias-de-transporte/portugal) – agências em Portugal
- [TIPSA: Puntos Pickup](https://aplicaciones.tip-sa.com/puntospickup/) – localizador só em espanhol
- [TIPSA: Nota legal](https://www.tip-sa.com/pt/tipsa-nota-legal) – nome e sede
- [Livro de Reclamações: Perguntas frequentes](https://www.livroreclamacoes.pt/Inicio/PerguntasFrequentes) – livro físico e eletrónico, 15 dias úteis
- [Your Europe: Devoluções](https://europa.eu/youreurope/citizens/consumers/shopping/returns/index_pt.htm) – desistência em 14 dias a contar da entrega, portes da devolução
- [Your Europe: Resolução extrajudicial de litígios](https://europa.eu/youreurope/citizens/consumers/consumers-dispute-resolution/informal-alternative-dispute-resolution/index_pt.htm) – custo reduzido, solução em 90 dias
- [CNIACC: O que é a adesão plena](https://www.cniacc.pt/pt/o-que-e-adesao-plena) – arbitragem necessária até 5000 € e nos serviços públicos essenciais; adesão plena ou arbitragem voluntária até 30 000 €
- [CNIACC: Competências](https://www.cniacc.pt/pt/competencias-cniacc) – centro nacional supletivo
- [Portal das Finanças: Mercadorias eCommerce – Alterações para 1 de julho de 2026](https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Mercadorias_eCommerce.aspx) – 3 € por adição, IVA
- [Comissão Europeia: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxa de 2 € desde novembro
- [Comissão Europeia: Guidance on the EUR 3 customs duty and the Union handling fee (PDF, em inglês)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – taxa de 2 € por adição, como os 3 €, a qualquer valor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê, estado `Cerrado`
:::
