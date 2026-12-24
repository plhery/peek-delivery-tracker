---
title: Rastreio Lietuvos paštas (Correios da Lituânia)
description: Rastreia uma encomenda Lietuvos paštas ou LP Express: número de seguimento, estados em português, cacifos Unisend, alfândega e contactos.
slug: rastreio-lietuvos-pastas
published: 2026-11-22
updated: 2026-12-25
---

A Lietuvos paštas é o serviço postal nacional da Lituânia e a LP Express é a sua marca para cacifos de encomendas, estafetas e envios self-service. Podes rastrear uma encomenda em [lpexpress.lt/track](https://lpexpress.lt/track), que tem opção em inglês, ou colando o número na caixa acima. O número aparece no SMS ou email enviado pela Lietuvos paštas, ou no talão se foste tu a expedir.

## Número de seguimento da Lietuvos paštas

Um número dos Correios da Lituânia tem 13 caracteres no [formato postal internacional](guide:tracking-number-formats): duas letras, nove dígitos e `LT`. As regras da Lietuvos paštas referem dois prefixos LP Express, `CC` e `CH`.

| Formato (inventado) | O que é |
| --- | --- |
| `RR482917367LT` | Envio postal expedido na Lituânia. |
| `CC482917367LT` | Encomenda LP Express destinada a um cacifo. |
| `CH482917367LT` | Encomenda LP Express entregue por estafeta numa morada na Lituânia ou no estrangeiro. |

Quando uma encomenda chega ao cacifo, a Lietuvos paštas envia SMS e/ou email com o número, a morada do cacifo e o código PIN.

As mensagens verdadeiras chegam do remetente `LPASTAS` ou `LP_EXPRESS`, nunca de um número de telefone.

Outras letras finais correspondem a outros correios: `…LV` é Latvijas Pasts e `…EE` é Omniva. Um envio do estrangeiro mantém o código atribuído pelo correio de origem. A Venipak, outra transportadora na Lituânia, usa um formato diferente (`V48291E7365428`). Perdeste-o? Vê [como encontrar um número de seguimento](guide:find-tracking-number).

## O que significam os estados da Lietuvos paštas

O site lpexpress.lt/track apresenta cada etapa em inglês, lituano, letão ou estónio; post.lt, o site principal, existe apenas em lituano. Cada passo tem um título curto e uma linha detalhada. Eis as linhas em inglês, por ordem:

| Estado Lietuvos paštas | O que significa para ti |
| --- | --- |
| `The label for the parcel has been created` | O remetente criou a etiqueta. A Lietuvos paštas ainda não tem a encomenda. |
| `Parcel received` | A Lietuvos paštas aceitou-a do remetente. |
| `The parcel is at the distribution center` | Num centro de distribuição; a etapa indica a localidade. |
| `The parcel is transported to another distribution center` | Em transporte entre centros de distribuição. |
| `The parcel has been sent abroad` | Saiu da Lituânia. |
| `The parcel was received at the distribution center of the recipient's (or transit) country` | Chegou a um centro de distribuição no estrangeiro. |
| `The parcel has been forwarded for delivery` | Em distribuição: a caminho da tua morada ou do cacifo. |
| `The parcel was delivered to the UNISEND parcel locker` | Pronta a levantar no cacifo indicado. |
| `The parcel has been delivered to the recipient` | Entregue ou levantada no cacifo. |
| `Sent to receiver` | É um título, não um evento concreto: em trânsito ou a aguardar no cacifo. |

Dois pontos confundem frequentemente. O título `Sent to receiver` permanece também durante todo o tempo em que a encomenda espera no cacifo — apenas a linha de evento confirma que está pronta. Além disso, a linha do cacifo menciona UNISEND mesmo em cacifos na Lituânia com a marca LP EXPRESS: Unisend é o nome na Letónia e na Estónia.

Se surgir `Your parcel could not be found`, confirma o código; `Without tracking` indica envio sem seguimento. Dentro da Lituânia só envios registados mostram percurso. Mais em [o que significam os estados de seguimento](guide:tracking-statuses).

## Cacifos LP Express, estações de correios e entregas falhadas

**Cacifos.** Existem cerca de 1.500 cacifos LP EXPRESS e Unisend na Lituânia, Letónia e Estónia, abertos 24 horas por dia. No ecrã seleciona «Atsiimti siuntą» (levantar encomenda) e introduz o PIN do SMS ou email. Tens 72 horas desde a chegada. Depois disso um estafeta retira-a e recebes um SMS com ligação: no prazo de 4 dias podes enviá-la uma vez e sem custos de volta ao mesmo cacifo ou a outro; caso contrário regressa ao remetente. Se não couber no cacifo, aguarda 15 dias num posto de atendimento da Lietuvos paštas.

**Redirecionamento.** Para desviar uma encomenda ainda em caminho para outro cacifo, abre a página de seguimento, introduz o número e escolhe outro em «To parcel locker» (existe também «To home address»). Se for tarde demais, surge `Redirection is not possible` ou aviso de prazo expirado.

**Estafeta ao domicílio.** O estafeta não é obrigado a esperar mais de 10 minutos; assinas no terminal dele. Se ninguém atender, recebes aviso por SMS ou email e a encomenda fica guardada gratuitamente no centro logístico durante 7 dias seguidos a contar do primeiro dia em que saiu para entrega.

**Envios na estação de correios.** Encomendas registadas são levadas uma vez à morada; se não estiveres, chega aviso por caixa do correio, email ou SMS. Leva-o com documento de identificação. Segundo as regras TAI-16 aguardam 30 dias a partir do dia seguinte ao aviso; as perguntas frequentes em post.lt referem um mês civil, salvo contrato diferente do remetente. Segundo as mesmas perguntas, os envios económicos (`Ekonomiška siunta`) e os expresso nacionais aguardam só 7 dias, e os expresso internacionais 15.

**De fora da UE.** Dá à Lietuvos paštas os dados para declarar a encomenda, ou escolhe declará-la tu, no prazo de 14 dias após o primeiro SMS ou email (21 se só tiver a tua morada e deixar um aviso em papel); caso contrário, volta ao remetente. A Lietuvos paštas pede o pagamento dos encargos de importação no self-service LP EXPRESS no prazo de 7 dias seguidos após o aviso de pagamento, ou a encomenda volta ao remetente. Pago o valor, segue para estação ou cacifo sem nada mais a pagar lá. Para declarar por ti, a Lietuvos paštas cobra 6,99 € até 150 € e 30 € acima desse valor ou para declaração normal, acrescidos de 21% de IVA de importação sobre bens e envio. Se declarares tu ou a loja tiver cobrado o IVA na compra (IOSS), a taxa é 2 €. Desde 1 de julho de 2026, compras online fora da UE pagam um direito aduaneiro temporário da UE de 3 € por artigo em encomendas até 150 €; desde 1 de novembro de 2026, aplicam-se também 2 € de taxa de tratamento da União por artigo, qualquer que seja o valor. A Lietuvos paštas soma-a ao que pagas, 2 € por categoria de produto, mas não em prendas até 45 €. Um artigo corresponde aos bens da encomenda com a mesma classificação pautal, descrição e, quando exigida, origem. Ver [encomendas retidas na alfândega](guide:customs).

## Encomenda Lietuvos paštas atrasada, perdida ou devolvida

A Lietuvos paštas pede para comunicar envios registados ou segurados perdidos ou atrasados pelo 1842. A reclamação cabe ao remetente até 6 meses após a expedição, pelo que numa compra online deves escrever primeiro à loja. Nada é pago depois de assinares a receção.

Num envio feito do estrangeiro, a Lietuvos paštas remete para o remetente. Se detetares danos na entrega por estafeta, pede que fique registado no terminal ou documento enquanto o estafeta estiver presente; sem isso a Lietuvos paštas não assume responsabilidade.

**Enviada da Lituânia para o estrangeiro.** Depois de `The parcel has been sent abroad`, um operador no país de destino faz a entrega, e nas reclamações a Lietuvos paštas baseia-se no que esse operador confirmar. O Peek também pergunta ao correio de destino (ver abaixo). O remetente mantém 6 meses após o envio para reclamar e a Lietuvos paštas paga indemnizações internacionais no prazo de 90 dias seguidos após a reclamação.

Se o rastreio parou há dias, vê [rastreio que não atualiza](guide:tracking-not-updating).

## Contacto e apoio ao cliente Lietuvos paštas

Canais oficiais em post.lt (as páginas de contacto estão em lituano):

- **Telefone a partir da Lituânia:** 1842 ou +370 700 554 00, ao tarifário da operadora mais custo de ligação.
- **Telefone do estrangeiro:** +370 5 233 3060.
- **Horário:** dias úteis das 8h às 19h, sábados das 9h às 16h, hora da Lituânia.
- **Email:** info@post.lt.
- **Formulário web:** «Rašykite mums» (escreve-nos) em post.lt, com separadores para reclamações e pesquisas internacionais; o site tem ainda chat.

> A Lietuvos paštas alerta para SMS falsos sobre moradas incorretas, encomendas retidas e devoluções. As mensagens legítimas vêm de `LPASTAS` ou `LP_EXPRESS`, nunca pedem em SMS dados de cartão ou dados pessoais e nunca incluem ligações de pagamento direto. Denuncia fraudes para prevencija@post.lt; se inseriste o cartão, liga ao teu banco.

## Seguir Lietuvos paštas com o Peek

O [Peek](/) reconhece imediatamente um código terminado em `LT` com dígito de controlo válido se começar por `C`, `E` ou `HC`, mostrando Lietuvos paštas como «Transportadora detetada». O Peek também pergunta à Lietuvos paštas por um número `CC`, `CH` ou `HC` cujo dígito de controlo não bate certo, e mostra «Lietuvos paštas tem esta encomenda.» quando o número lhe é conhecido. Para qualquer outro número postal em `LT` com dígito válido, o Peek pergunta à Lietuvos paštas, exceto aos que começam por `PZ`, `XR`, `XT`, `XU`, `XW` e `XY`, que vão para a [Chronopost](carrier:chronopost) pelo formato. A Chronopost é perguntada ao mesmo tempo só ao consultar a partir de França ou quando o Peek não conhece o seu país; de qualquer outro lado, só se a Lietuvos paštas e os serviços de rastreio não encontrarem o número. A Lietuvos paštas prevalece se outra transportadora perguntada também a conhecer, mostrando «Lietuvos paštas tem esta encomenda.» assim que a confirma. Também funcionam ligações de seguimento de lpexpress.lt e post.lt.

Uma encomenda vinda do estrangeiro em formato postal internacional é acompanhada primeiro no correio expedidor. Quando esse correio indica a Lituânia como destino — ou nenhum país e pesquisas a partir da Lituânia — o Peek pergunta também à Lietuvos paštas e passa a segui-la aí assim que surgirem novos passos, mantendo os anteriores. Caso contrário escolhe «Lietuvos paštas» manualmente. Um número [DHL Paket](carrier:dhl) começado por `C` e terminado em `DE` nunca é passado à Lietuvos paštas.

O mesmo acontece num envio expedido na Lituânia com dígito de controlo válido: o Peek pergunta também ao correio de destino assim que a Lietuvos paštas mostrar um centro de triagem no país de destino ou de trânsito (ou, antes disso, ao correio do país onde pesquisas, se não for a Lituânia). Em alguns países de destino, como a Rússia, o Cazaquistão ou a China, o Peek não consulta o correio local.

O Peek lê o serviço de lpexpress.lt/track em inglês. Enquanto mantiveres a encomenda aberta no ecrã — ou no dia da entrega com as notificações ligadas — o Peek verifica até de 10 em 10 minutos, e a partir das 6h da Lituânia até de 2 em 2 minutos no dia em que a Lietuvos paštas a coloca em distribuição na Lituânia, enquanto o seu rastreio responder (só através de serviços de seguimento, de hora a hora, de 3 em 3 horas após um dia sem novidades e até de 15 em 15 minutos nesse dia). Fora disso, e após dois dias sem novidades (12 horas em «Etiqueta criada» ou «Aceite pela transportadora»), verifica de hora em hora, e de 6 em 6 horas após sete dias sem novidades em «Etiqueta criada». No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Quando outra transportadora assume a entrega, o Peek adota o ritmo dessa transportadora: de hora a hora para a Royal Mail, até de 30 em 30 minutos para a PostNL e a USPS (também em distribuição) e até de 30 em 30 minutos para a Poste Italiane (até de 10 em 10 minutos em distribuição). Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Nas notificações, escolhe «Todos os registos», «Passos importantes» ou «Só a entrega». Após quatro dias sem registos em trânsito, o Peek mostra na tua lista o dia do último registo («Sem atualizações desde …») e no ecrã da encomenda «É habitual uma encomenda ficar sem novidades em voos longos, na alfândega ou ao fim de semana.», com a ligação «Pede ajuda a Lietuvos paštas» para os contactos apenas nesse aviso.

Cada etapa aparece no mapa com cidade, centro de triagem ou país, passos alfandegários, hora de entrega e o nome e localidade do cacifo ou estação (sem rua nem código postal). As horas na Lituânia são lidas na hora de Vilnius e convertidas para o teu fuso horário (o histórico termina com «Horas no teu fuso horário:» seguido do nome); as etapas no estrangeiro são lidas na hora do respetivo país (num dos fusos nos países com vários fusos) e mostradas no teu fuso. Não há dia estimado nem peso. Uma devolução mostra «Precisa de atenção» e, ao regressar, «Devolvida ao remetente».

## Perguntas sobre o rastreio Lietuvos paštas

### O que é a LP Express?

É o nome que a Lietuvos paštas usa na Lituânia para cacifos, estafetas e envios self-service. Na Letónia e na Estónia o mesmo serviço chama-se Unisend.

### Há rastreio da Lietuvos paštas em inglês?

Sim, em lpexpress.lt/track mudando o idioma para inglês. O site post.lt está em lituano; o botão EN só mostra a tradução automática do Google.

### Posso rastrear uma encomenda internacional nos Correios da Lituânia?

Sim, se tiver sido enviada com seguimento: a partir da Lituânia corresponde a um serviço «Su sekimu» (com seguimento). Para envios do estrangeiro, pergunta ao remetente.

### Quanto tempo demora uma encomenda LP Express?

A Lietuvos paštas refere que uma encomenda para cacifo na Lituânia costuma chegar no dia útil seguinte ou ao sábado se for entregue antes da recolha. Para encomendas de estação postal na Lituânia, post.lt indica uma meta de qualidade de 97% entregues em 4 dias úteis; para correio prioritário para outros países da UE, 85% em 3 dias úteis e 97% em 5.

:::sources
- [Lietuvos paštas: Siuntų sekimas](https://www.post.lt/lt/siuntu-sekimas) – formato do número, talão, visibilidade do percurso, 1842, reclamações, envios internacionais, 6 meses, 90 dias, metas de qualidade
- [LP Express: Parcel tracking](https://lpexpress.lt/track) – página em inglês, idiomas, títulos, mensagens e redirecionamento
- [Lietuvos paštas: Dažniausiai užduodami klausimai](https://www.post.lt/duk) – FAQ de cacifos, levantamento na estação, guarda
- [Lietuvos paštas: Siuntos](https://www.post.lt/lt/duk/siuntos) – prazos de guarda, regras de levantamento
- [Lietuvos paštas: LP EXPRESS paštomatai](https://www.post.lt/lt/duk/lp-express-pastomatai) – 72 horas, redirecionamento em 4 dias, 15 dias se for grande demais, pagamento prévio de importação
- [Lietuvos paštas: Siuntų siuntimas paštomatu](https://www.post.lt/lt/lp-express-pastomatai) – nomes LP EXPRESS e Unisend, cerca de 1.500 cacifos, aviso com PIN, dia útil seguinte
- [Lietuvos paštas: Pašto paslaugų teikimo nesutartiniams naudotojams taisyklės TAI-16](https://www.post.lt/sites/default/files/Dokumentai/PA%C5%A0TO%20PASLAUG%C5%B2%20TEIKIMO%20TAISYKL%C4%96S.pdf) – `CC` e `CH`, regras de estafeta, guarda de 7 dias, 30 dias na estação, documento, danos, pagamento em 7 dias
- [Lietuvos paštas: Siuntų deklaravimas](https://www.post.lt/lt/siuntu-deklaravimas) – 14 ou 21 dias para dar os dados, taxas de declaração, IVA, 7 dias para pagar, taxa de tratamento não cobrada em prendas até 45 €
- [Lietuvos paštas: Kontaktai](https://www.post.lt/lt/kontaktai) – telefones, horários, custo, email, chat
- [Lietuvos paštas: Rašykite mums](https://www.post.lt/rasykite-mums) – formulário e separadores de reclamações e pesquisas
- [Lietuvos paštas: Būkite atsargūs, Lietuvos paštu apsimetantys sukčiai](https://www.post.lt/lt/apie-mus/naujienos/bukite-atsargus-lietuvos-pastu-apsimetantys-sukciai-gviesiasi-pinigu-ir-duomenu) – aviso contra SMS falsos, remetentes, prevencija@post.lt
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxa de tratamento de 2 € desde 1 de novembro de 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 3 € e 2 € por artigo, definição de artigo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê e mostra
:::
