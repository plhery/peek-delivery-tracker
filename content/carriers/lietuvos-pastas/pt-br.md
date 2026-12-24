---
title: Rastreamento Lietuvos paštas: correio da Lituânia e lockers
description: Rastreie encomendas da Lietuvos paštas (Correio da Lituânia e LP Express): formatos LT, status explicados, lockers, taxas alfandegárias e atendimento.
slug: rastreamento-lietuvos-pastas
published: 2026-11-24
updated: 2026-12-25
---

A Lietuvos paštas (Correio da Lituânia) é o serviço postal nacional da Lituânia, e LP Express é sua marca para lockers de encomendas, entregas por entregador e postagem em autoatendimento. Você pode rastrear um pacote em [lpexpress.lt/track](https://lpexpress.lt/track), que tem opção de idioma em inglês, ou colar o código na caixa acima. O número chega por SMS ou e-mail da Lietuvos paštas, ou no comprovante se você mesmo postou o item.

## Código de rastreamento do Correio da Lituânia

Um código da Lietuvos paštas tem 13 caracteres no [padrão postal internacional](guide:tracking-number-formats): duas letras, nove dígitos e `LT` no final. As regras da Lietuvos paštas citam dois prefixos do LP Express: `CC` e `CH`.

| Formato (fictício) | O que é |
| --- | --- |
| `RR482917367LT` | Objeto postal postado na Lituânia. |
| `CC482917367LT` | Encomenda LP Express destinada a um locker. |
| `CH482917367LT` | Encomenda LP Express entregue por entregador em domicílio na Lituânia ou no exterior. |

Quando o volume chega a um locker, a Lietuvos paštas envia SMS e/ou e-mail com o código, o endereço do locker e um PIN.

Mensagens legítimas usam o remetente `LPASTAS` ou `LP_EXPRESS`, nunca de um número de telefone.

Outras letras finais indicam outro correio: `…LV` é da Latvijas Pasts (Letônia) e `…EE` é da [Omniva](carrier:omniva) (Estônia). Um pacote vindo do exterior mantém o código do país de origem. A [Venipak](carrier:venipak), outra transportadora na Lituânia, usa formato diferente (`V48291E7365428`). Perdeu o número? Veja [como encontrar seu código de rastreamento](guide:find-tracking-number).

## O que significam os status da Lietuvos paštas

O site lpexpress.lt/track exibe cada etapa em inglês, lituano, letão ou estoniano; o portal principal post.lt existe apenas em lituano. Cada passo traz um título curto e uma linha de evento mais detalhada. Estas são as mensagens em inglês, em ordem:

| Status da Lietuvos paštas | O que significa |
| --- | --- |
| `The label for the parcel has been created` | O remetente gerou a etiqueta; a Lietuvos paštas ainda não recebeu o pacote. |
| `Parcel received` | A Lietuvos paštas aceitou a postagem do remetente. |
| `The parcel is at the distribution center` | Num centro de triagem; a etapa informa a cidade. |
| `The parcel is transported to another distribution center` | Em trânsito entre centros de triagem. |
| `The parcel has been sent abroad` | Deixou a Lituânia rumo ao exterior. |
| `The parcel was received at the distribution center of the recipient's (or transit) country` | Chegou ao centro de triagem no país de destino ou trânsito. |
| `The parcel has been forwarded for delivery` | Saiu para entrega ao seu endereço ou locker. |
| `The parcel was delivered to the UNISEND parcel locker` | Disponível para retirada no locker indicado na linha. |
| `The parcel has been delivered to the recipient` | Entregue ou retirado do locker. |
| `Sent to receiver` | É apenas um título de bloco, não um evento: em trânsito ou aguardando no locker. |

Dois pontos confundem bastante. O título `Sent to receiver` permanece também durante todo o tempo em que o pacote aguarda no locker — só a linha de evento confirma que já está disponível. Além disso, a mensagem do locker menciona UNISEND mesmo em lockers dentro da Lituânia identificados como LP EXPRESS: Unisend é o nome da rede na Letônia e na Estônia.

Se a página mostrar `Your parcel could not be found`, revise o código; `Without tracking` indica envio sem rastreamento. Dentro da Lituânia, apenas objetos registrados exibem o percurso. Veja mais em [o que significam os status de rastreamento](guide:tracking-statuses).

## Lockers LP Express, agências postais e entregas sem sucesso

**Lockers.** Há cerca de 1.500 lockers LP EXPRESS e Unisend na Lituânia, Letônia e Estônia, abertos 24 horas. Na tela do locker, selecione "Atsiimti siuntą" (retirar encomenda) e digite o PIN recebido por SMS ou e-mail. O prazo é de **72 horas** desde a chegada. Passado esse tempo, o entregador retira o volume e você recebe um SMS com link: em até 4 dias dá para reenviar gratuitamente uma vez para o mesmo locker ou para outro; caso contrário, volta ao remetente. Pacotes grandes demais para o locker aguardam 15 dias num ponto de atendimento da Lietuvos paštas.

**Redirecionamento.** Para redirecionar uma encomenda ainda em trânsito para outro locker, abra o rastreamento, digite o código e escolha outro local em "To parcel locker" (há também "To home address"). Se já for tarde, aparece `Redirection is not possible` ou aviso de prazo expirado.

**Entrega em domicílio.** O entregador espera no máximo 10 minutos e colhe assinatura no dispositivo. Se não houver ninguém, você recebe SMS ou e-mail e o pacote fica guardado gratuitamente no centro logístico por 7 dias corridos desde o primeiro dia de tentativa.

**Agência postal.** Itens registrados têm uma tentativa em domicílio; se você estiver ausente, chega um aviso na caixa de correio, por e-mail ou SMS. Leve o aviso com documento de identidade. Pacotes e cartas aguardam 30 dias a partir do dia seguinte ao aviso pelas regras TAI-16 (o FAQ em post.lt fala em um mês corrido), salvo contrato diferente do remetente. Segundo o mesmo FAQ, itens econômicos (`Ekonomiška siunta`) e expressos nacionais aguardam só 7 dias, e expressos internacionais, 15.

**Compras de fora da UE.** Informe à Lietuvos paštas os dados para declarar o pacote, ou escolha declará-lo por conta própria, em até 14 dias após o primeiro SMS ou e-mail (21 se ela só tiver seu endereço e deixar um aviso em papel); caso contrário, ele volta ao remetente. A Lietuvos paštas pede o pagamento das taxas de importação no autoatendimento LP EXPRESS em até 7 dias corridos após o aviso de cobrança, sob pena de devolução ao remetente. Pago o valor, o pacote segue para a agência ou locker sem mais nada a pagar lá. Para declarar a encomenda por você, a Lietuvos paštas cobra €6,99 até €150 e €30 acima disso ou em declaração padrão, além de 21% de IVA sobre mercadorias e frete. Se você declarar por conta própria ou se a loja recolheu o IVA no checkout (IOSS), a taxa é de €2. Desde 1º de julho de 2026, compras online de fora da UE pagam direito aduaneiro de €3 por item em pacotes até €150; desde 1º de novembro de 2026, pagam também a taxa de manuseio da União de €2 por item, qualquer que seja o valor. A Lietuvos paštas soma essa taxa ao que você paga, €2 por categoria de produto, mas não em presentes de até €45. Um item é o conjunto de mercadorias com mesma classificação tarifária, descrição e, quando exigido, origem. Veja [encomendas retidas na alfândega](guide:customs).

## Encomenda atrasada, extraviada ou devolvida na Lietuvos paštas

A Lietuvos paštas orienta reportar extravio ou atraso de objetos registrados ou segurados pelo telefone 1842. A reclamação cabe ao remetente, em até 6 meses da postagem — em compras online, procure primeiro a loja. Nada é indenizado após a assinatura de recebimento.

Para encomendas postadas no exterior, a Lietuvos paštas orienta falar com o remetente. Se notar dano na entrega por entregador, peça para registrar na hora no aparelho ou documento dele; do contrário, a Lietuvos paštas não assume responsabilidade.

**Enviado da Lituânia para o exterior.** Após `The parcel has been sent abroad`, um operador do país de destino assume a entrega, e a Lietuvos paštas baseia a análise de reclamação no que esse operador confirmar. O Peek também consulta o correio de destino (veja abaixo). O remetente continua tendo 6 meses desde a postagem para reclamar, onde quer que o pacote tenha sumido, e a Lietuvos paštas paga indenização internacional em até 90 dias corridos após a reclamação.

Se o rastreamento parar por vários dias, veja [rastreamento que não atualiza](guide:tracking-not-updating).

## Atendimento e contato da Lietuvos paštas

Canais divulgados em post.lt (as páginas de contato estão em lituano):

- **Telefone na Lituânia:** 1842 ou +370 700 554 00, tarifa da operadora mais taxa de conexão.
- **Telefone do exterior:** +370 5 233 3060.
- **Horários:** dias úteis das 8h às 19h e sábados das 9h às 16h (horário da Lituânia).
- **E-mail:** info@post.lt.
- **Formulário web:** "Rašykite mums" (escreva para nós) em post.lt, com abas para reclamações e buscas internacionais; o site também oferece chat.

> A Lietuvos paštas alerta para SMS falsos sobre endereço errado, pacote retido ou devolução. Mensagens verdadeiras chegam apenas de `LPASTAS` ou `LP_EXPRESS`, nunca pedem dados de cartão ou pessoais e nunca trazem link de pagamento direto. Denuncie golpes em prevencija@post.lt; se informou dados do cartão, ligue ao seu banco.

## Como rastrear Lietuvos paštas no Peek

O [Peek](/) identifica pelo formato um código terminado em `LT` com dígito verificador válido se começar por `C`, `E` ou `HC`, exibindo Lietuvos paštas com "Transportadora detectada". O Peek também consulta a Lietuvos paštas sobre um código `CC`, `CH` ou `HC` cujo dígito verificador não confere, e mostra "Lietuvos paštas está com esta encomenda." quando ela conhece o número. Em qualquer outro número postal terminado em `LT` com dígito válido, o Peek consulta Lietuvos paštas, exceto os que começam por `PZ`, `XR`, `XT`, `XU`, `XW` e `XY`, que vão para a [Chronopost](carrier:chronopost) pelo formato. A Chronopost é consultada ao mesmo tempo só ao consultar a partir da França ou quando o Peek não sabe o seu país; de qualquer outro lugar, só se a Lietuvos paštas e os serviços de rastreamento não encontrarem o número. A Lietuvos paštas prevalece se outra transportadora consultada também o conhecer, e mostra "Lietuvos paštas está com esta encomenda." quando ela conhece o código; se ainda não existir, avisa que não foi encontrada e que continuará verificando após adicionar. Links de lpexpress.lt e post.lt também funcionam.

Um envio vindo do exterior com código no padrão postal internacional começa sendo acompanhado pelo correio de origem. Quando esse correio indica destino na Lituânia — ou não indica país e você consulta a partir da Lituânia —, o Peek consulta também a Lietuvos paštas e passa a acompanhar por lá assim que surgem novas movimentações, preservando o histórico anterior. Você também pode escolher "Lietuvos paštas" em "Trocar". Um código da [DHL Paket](carrier:dhl) começando por `C` e terminando em `DE` nunca é repassado à Lietuvos paštas.

O Peek faz o mesmo para envios da Lituânia ao exterior com dígito verificador válido: consulta também o correio de destino assim que a Lietuvos paštas registra chegada ao centro de triagem no país de destino ou trânsito (ou, antes disso, o correio do país de onde você consulta, se não for a Lituânia). Para destinos como Rússia, Cazaquistão, China e alguns outros países, o Peek não consulta o correio de destino.

O Peek lê o serviço por trás de lpexpress.lt/track em inglês e pode notificar mudanças de status. Enquanto o pacote está aberto no Peek, ou no dia da entrega com alertas ligados, verifica até a cada 10 minutos — e até a cada 2 minutos a partir das 6h da Lituânia no dia em que a Lietuvos paštas marca saída para entrega no país — enquanto o rastreador da própria Lietuvos paštas responde (só por serviços de rastreamento, de hora em hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos nesse dia). No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Quando outra transportadora assume a entrega, o Peek segue o ritmo dela: de hora em hora na Royal Mail, até a cada 30 minutos em PostNL e USPS (inclusive no dia da entrega) e até a cada 30 minutos na Poste Italiane (até a cada 10 minutos quando sai para entrega). Fora disso, e após dois dias sem novidades (ou 12 horas ainda em "Etiqueta criada" ou "Recebida pela transportadora"), verifica de hora em hora, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Cada etapa aparece no mapa com cidade, centro de triagem ou país, além de etapas aduaneiras, horário de entrega e o locker ou agência onde o volume aguarda com a cidade (sem rua nem código postal). Etapas lituanas são lidas no horário de Vilnius e exibidas no seu fuso horário. Não há previsão de chegada nem peso. Uma devolução mostra "Precisa de atenção" e depois "Devolvida ao remetente" quando retorna.

## Perguntas frequentes sobre rastreamento Lietuvos paštas

### O que é LP Express?

É a marca usada pela Lietuvos paštas na Lituânia para lockers, entregas por entregador e envio em autoatendimento. Na Letônia e na Estônia, o mesmo serviço se chama Unisend.

### Existe rastreamento do Correio da Lituânia em inglês?

Sim, em lpexpress.lt/track: basta trocar o idioma para inglês. O site principal post.lt é em lituano; o botão EN mostra só a tradução automática do Google.

### Posso rastrear uma encomenda internacional na Lietuvos paštas?

Sim, se foi postada com rastreamento: saindo da Lituânia, corresponde ao serviço "Su sekimu" (com rastreamento). Em pacotes postados no exterior, confirme com o remetente.

### Quanto tempo leva uma encomenda LP Express?

Segundo a Lietuvos paštas, pacotes para locker dentro da Lituânia costumam chegar no dia útil seguinte ou no sábado, se postados antes do horário de coleta. Para encomendas de agência na Lituânia, a meta divulgada em post.lt é de 97% entregues em até 4 dias úteis; para cartas prioritárias à UE, 85% em até 3 dias úteis e 97% em até 5.

:::sources
- [Lietuvos paštas: Siuntų sekimas](https://www.post.lt/lt/siuntu-sekimas) – formato, comprovante, visibilidade, 1842, reclamações, reenvio ao locker, busca internacional e metas de prazo
- [LP Express: Parcel tracking](https://lpexpress.lt/track) – rastreador em inglês, idiomas, títulos e redirecionamento
- [Lietuvos paštas: Dažniausiai užduodami klausimai](https://www.post.lt/duk) – FAQ de lockers, agência e guarda
- [Lietuvos paštas: Siuntos](https://www.post.lt/lt/duk/siuntos) – prazos de guarda e regras de retirada
- [Lietuvos paštas: LP EXPRESS paštomatai](https://www.post.lt/lt/duk/lp-express-pastomatai) – 72h, redirecionamento em 4 dias, 15 dias se grande demais e pagamento prévio de importação
- [Lietuvos paštas: Siuntų siuntimas paštomatu](https://www.post.lt/lt/lp-express-pastomatai) – LP EXPRESS e Unisend, cerca de 1.500 lockers, PIN e dia útil seguinte
- [Lietuvos paštas: Pašto paslaugų teikimo nesutartiniams naudotojams taisyklės TAI-16](https://www.post.lt/sites/default/files/Dokumentai/PA%C5%A0TO%20PASLAUG%C5%B2%20TEIKIMO%20TAISYKL%C4%96S.pdf) – CC e CH, regras de entrega, 7 e 30 dias de guarda, documento, danos e pagamento em 7 dias
- [Lietuvos paštas: Siuntų deklaravimas](https://www.post.lt/lt/siuntu-deklaravimas) – 14 ou 21 dias para informar os dados, taxas de declaração, IVA, 7 dias para pagar e taxa de manuseio não cobrada em presentes de até €45
- [Lietuvos paštas: Kontaktai](https://www.post.lt/lt/kontaktai) – telefones, horários, custo, e-mail e chat
- [Lietuvos paštas: Rašykite mums](https://www.post.lt/rasykite-mums) – formulário de contato, reclamações e busca internacional
- [Lietuvos paštas: Būkite atsargūs, Lietuvos paštu apsimetantys sukčiai](https://www.post.lt/lt/apie-mus/naujienos/bukite-atsargus-lietuvos-pastu-apsimetantys-sukciai-gviesiasi-pinigu-ir-duomenu) – alerta de SMS falsos, remetentes oficiais e prevencija@post.lt
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxa de manuseio de €2 desde 1º de novembro de 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €3 e €2 por item e definição de item
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê e mostra
:::
