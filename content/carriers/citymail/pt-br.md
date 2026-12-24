---
title: Rastreio CityMail: códigos, status e entregas na Suécia
description: Rastreie encomendas CityMail na Suécia: formato do código BCM, significado dos status em sueco, prazos de entrega, pontos de retirada e contato.
slug: citymail-tracking
published: 2026-11-27
updated: 2026-12-25
---

A CityMail é uma empresa sueca que entrega encomendas e correspondências. Fundada em 1991, conta com 1.200 funcionários, 104 escritórios locais e quatro terminais. Lojas virtuais usam a CityMail para encomendas, enquanto empresas enviam cartas, material publicitário e revistas. Rastreie sua encomenda na [página de rastreio da CityMail](https://www.citymail.se/spara-paket/) (Spåra paket), pelo link no SMS da CityMail ou colando o código na caixa acima. O código de rastreio está no SMS ou e-mail que a CityMail enviou sobre o pacote.

## Formato do código de rastreio CityMail

A página de rastreio da CityMail pede o número de rastreamento (*spårningsnummer*), cujo exemplo começa com `BCM`. Veja os formatos que o Peek conhece (dígitos inventados):

| Código (inventado) | O que é |
| --- | --- |
| `BCMKP48291037` | `BCM`, duas letras e oito dígitos: referência de encomenda CityMail. |
| `BCMK4829103`, `BCMKPR482910375` | O mesmo padrão com uma a três letras e sete a nove dígitos. |
| `BCMKP4829103756182CN` | `BCM`, duas letras, 13 dígitos e `CN`: referência CityMail mais longa. |
| Outra referência | O código do Peek também aceita referências próprias do remetente para a CityMail: de 8 a 35 letras e dígitos (veja abaixo). |

Sem código? Pergunte à loja ou empresa remetente. Se o e-mail mencionar [PostNord](carrier:postnord) ou [Bring](carrier:bring), o código pertence a elas, não à CityMail. Veja mais em [como encontrar seu código de rastreio](guide:find-tracking-number).

## Significado dos status CityMail em português

O rastreador da CityMail mostra os status em sueco. Na página de rastreio, a atualização mais recente aparece sob "senaste händelse" (último evento). Veja as mensagens conhecidas pelo código do Peek, em ordem aproximada:

| A CityMail exibe | O que significa para você |
| --- | --- |
| `Vi har fått beställning på en leverans till dig och väntar på ditt paket` | O remetente registrou uma entrega para você. A CityMail aguarda receber o pacote. |
| `Vi har fått en beställning på en leverans och väntar på paketet` | O mesmo significado, em frase mais curta. |
| `Paketet har aviserats, men ännu inte lämnats in till CityMail` | O remetente anunciou o pacote, mas ainda não o entregou à CityMail. |
| `Paketet har ankommit till terminal`, `Paket har ankommit till vår terminal` | A encomenda chegou a um terminal da CityMail. |
| `Paketet har levererats hem till dig` | Entregue em sua residência. |
| `Paketet är utdelat, vid dörr/finns i påse på brevlåda` | Entregue na porta ou em um saco preso à caixa de correio. |
| `Paketet har levererats till din brevlåda/postfack` | Entregue na sua caixa de correio ou caixa postal. |
| `Namn saknades på adressen - leveransen kunde inte genomföras` | Não entregue: faltava o seu nome no endereço. |
| `Paketet är på väg till ombud` | A caminho de um ponto de retirada (*ombud*). |
| `Paketet har levererats till ombud` | Chegou ao ponto de retirada. Você já pode retirar. |
| `Paketet hämtades inte ut i tid och skickas tillbaka till avsändaren` | Ninguém retirou dentro do prazo, então está voltando ao remetente. |

As três primeiras linhas indicam que o pacote ainda não chegou à CityMail. Se a entrega falhou por falta do nome, confira se o seu nome consta na caixa de correio ou na porta.

## Entregas CityMail na Suécia

**Quando.** As páginas de ajuda da CityMail informam que as entregas de encomendas ocorrem em dias úteis que não sejam feriados, entre 08h00 e 17h00 no horário da Suécia. A lista de serviços para lojas também inclui entrega noturna na porta (*Hemleverans kväll*). A data prevista está no link de rastreio do SMS ou e-mail da CityMail; se a data mudar, ela avisa pelo mesmo canal. O prazo depende do serviço escolhido pela loja: entrega residencial em 1–2 dias ou 1–4 dias. Entregas em armário inteligente ou ponto de retirada chegam no dia seguinte ao recebimento do pacote pela CityMail junto à loja.

**Onde.** Os próprios entregadores da CityMail deixam o pacote na caixa de correio ou caixa postal, junto à porta de entrada ou em um saco pendurado na caixa de correio. Não é preciso estar em casa, assinar nem mostrar documento.

**Se não for possível entregar no seu endereço.** Você pode optar por retirar em um armário iBoxen ou em um ponto de retirada DHL (*DHL-ombud*). Se não escolher nada, a CityMail envia uma nova data para entrega residencial. Quando um armário ou ponto estiver disponível para o seu envio, você também pode alterar pelo link no SMS da CityMail. A CityMail não redireciona encomendas para um novo endereço. Veja [como mudar um endereço de entrega](guide:change-delivery-address).

**Em um ponto de retirada DHL.** A CityMail usa a rede de pontos da DHL. Você recebe um SMS com o número da remessa, um link para identificação com BankID e o nome do ponto. Leve documento válido. Outra pessoa pode retirar apresentando o seu documento e o dela. Se ninguém buscar a tempo, o pacote volta ao remetente; as páginas da CityMail não informam o prazo de guarda. Veja [encomendas não retiradas](guide:uncollected-parcel).

**Em um armário iBoxen.** Você recebe um SMS e uma mensagem no aplicativo iBoxen, onde "Hitta boxen" mostra o armário no mapa. Diante do armário, toque em "Hämta ut paket", confirme com BankID e toque em "Öppna lucka". Para autorizar outra pessoa a retirar, informe o telefone dela no app iBoxen; ela precisa ter o app e o Mobilt BankID.

**Correspondências.** A CityMail entrega cartas em dias úteis sem feriado, mas não visita todos os códigos postais diariamente: ela divide a área em quatro partes e passa em cada endereço num rodízio de quatro dias úteis. Para saber quando haverá entrega na sua rua, pesquise seu código postal na página "När kommer posten?" em citymail.se. O horário depende da sua posição na rota.

## Encomenda CityMail atrasada, sumida, danificada ou devolvida

- **Atraso ou nova data.** A CityMail procura entregar na data prevista, mas quando não consegue atualiza o link de rastreio com uma nova previsão. Em algumas entregas, o link também permite redirecionar para armário ou ponto de retirada. Veja [rastreio sem atualização](guide:tracking-not-updating).
- **Consta como entregue, mas não apareceu.** Verifique primeiro a caixa de correio ou caixa postal, a porta e eventual saco preso à caixa de correio. Se continuar sumida, fale com o Mottagarservice da CityMail (abaixo). Saiba mais em [entregue mas não recebida](guide:delivered-not-received).
- **Danificada.** Confira se o dano atingiu o conteúdo ou apenas a embalagem. Se o produto estiver danificado, contate a loja para que ela solicite investigação à CityMail. Veja [encomendas danificadas](guide:damaged-parcel).
- **Item errado ou pedido cancelado.** Fale com a loja. A CityMail não pode interromper uma entrega em andamento.
- **Carta desaparecida.** Pergunte primeiro ao remetente se a carta foi realmente postada — segundo a CityMail, costuma ser o caminho mais rápido. Se não conseguir falar com o remetente, acione o Mottagarservice. Veja [encomendas perdidas](guide:lost-parcel).
- **Devolvida.** Encomendas não retiradas a tempo no ponto de retirada voltam ao remetente. Peça reembolso ou novo envio à loja. Veja [devolvida ao remetente](guide:returned-to-sender).

## Contato e atendimento CityMail

O Peek não pode contatar a CityMail ou a loja por você. Em citymail.se:

- **Mottagarservice (atendimento a destinatários de cartas e encomendas):** telefone 0771-40 60 40, e-mail mottagarservice@citymail.se. Atendimento de segunda a sexta, das 08h30 às 17h00 no horário da Suécia.
- **Assuntos comerciais:** central 08-709 43 00.
- **On-line:** [páginas de ajuda](https://www.citymail.se/hjalp/) e [perguntas e respostas](https://www.citymail.se/hjalp/fragor-och-svar/) da CityMail, em sueco. A CityMail também oferece um web app para acompanhar entregas, redirecionar, agendar devoluções e receber atualizações.

## Acompanhe sua encomenda CityMail no Peek

- **Código `BCM`.** Cole no [Peek](/): o Peek identifica a CityMail na hora em "Transportadora detectada". Espaços, hifens e letras minúsculas não importam.
- **Link do rastreador CityMail.** Um link de tracking.citymail.se com `?search=` e sua referência também identifica a CityMail imediatamente, qualquer que seja a referência.
- **Outra referência.** O Peek não consegue identificar a CityMail apenas por esse formato nem consulta a CityMail sozinho. Mesmo assim, cole o código: o Peek acompanha mais de 5.500 transportadoras. Depois toque em "Trocar" e escolha CityMail, mesmo se o Peek estiver mostrando "Consultando serviços de rastreamento…" para outras empresas ou tiver escolhido outra. Para uma encomenda já adicionada, use "Trocar transportadora". Para a CityMail, o Peek aceita de 8 a 35 letras e dígitos com pelo menos um dígito; fora disso, avisa que a CityMail "não emite códigos como este".
- **Ainda não encontrado.** Enquanto a CityMail não listar o código, o pacote exibe "Aguardando CityMail" e o Peek continua consultando. Se após dois dias continuar assim, o Peek avisa e acrescenta que uma encomenda do exterior pode levar dias para aparecer.

**O que o Peek mostra.** O status da CityMail e cada registro com horário e local nos textos originais em sueco. Como o rastreador não informa fuso horário, o Peek lê os horários no fuso da Suécia. Registro e aviso prévio aparecem como "Etiqueta criada". Chegada ao terminal e trajeto ao ponto aparecem como "Em trânsito": nenhuma mensagem da CityMail no código do Peek corresponde a "Saiu para entrega". `Paketet har levererats till ombud` aparece como "Pronta para retirada", com o nome do ponto. As mensagens de entrega mostram "Entregue". A falha de entrega aparece como "Tentativa de entrega", com o texto da CityMail em "O que CityMail diz". A devolução aparece como "Enviada de volta".

O Peek também mostra o nome do remetente e, durante o trajeto, a data estimada de entrega da CityMail. Ele omite o seu código postal e o comprovante de entrega: para vê-los, use "Abrir o site de CityMail", que abre seu código no rastreador da CityMail.

Enquanto o pacote estiver aberto no Peek, ou no dia da entrega com notificações ligadas, o Peek consulta até a cada 10 minutos enquanto o próprio rastreador da CityMail responder (só por serviços de rastreamento, de hora em hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos no dia da entrega). Nos demais casos, e após dois dias sem novidades (12 horas enquanto ainda mostrar "Etiqueta criada" ou "Recebida pela transportadora"), consulta a cada hora, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Se ficar quatro dias sem nova linha em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek mostra "Sem atualizações desde seg 12 out", com a data dessa linha, e o link "Pedir ajuda a CityMail". As notificações podem acompanhar "Cada movimentação", "Etapas importantes" ou "Só a entrega".

## Perguntas sobre o rastreio CityMail

### Por que meu código de rastreio CityMail não funciona?

Confirme se copiou toda a referência do SMS ou e-mail da CityMail. Quando o rastreador não reconhece uma referência, exibe o aviso iniciado por `Ingen spårningsinformation hittades för den angivna referensen`, indicando que nenhuma informação foi encontrada. Se continuar assim, fale com o remetente que contratou o envio.

### Em que horário a CityMail faz entregas?

Encomendas são entregues em dias úteis sem feriado, das 08h00 às 17h00 no horário da Suécia, embora a CityMail também ofereça às lojas entrega noturna na porta. A data prevista aparece no link do SMS ou e-mail. Cartas são entregues durante o dia, mas não em todos os códigos postais todos os dias.

### Preciso estar em casa para receber uma entrega da CityMail?

Não. A CityMail deixa o pacote na caixa de correio ou caixa postal, na porta ou em um saco preso à caixa de correio, sem assinatura. Se não puder entregar no endereço, você pode escolher um armário iBoxen ou um ponto de retirada DHL.

### Posso rastrear uma carta da CityMail?

A página de rastreio da CityMail se chama Spåra paket (rastrear encomenda) e exige o código de um pacote. A página de ajuda sobre cartas desaparecidas não cita rastreamento: consulte o remetente primeiro e depois o Mottagarservice da CityMail.

### A CityMail é confiável?

Sim. A CityMail entrega correspondências na Suécia desde 1991 e possui licença da Post- och Telestyrelsen para operar serviços postais. Se um SMS em nome dela parecer suspeito, leia [golpes por SMS de entrega](guide:delivery-scam-texts).

:::sources
- [CityMail: Spåra paket](https://www.citymail.se/spara-paket/) – página de rastreio, campo de código e exemplo BCM
- [CityMail: Var är mitt paket?](https://www.citymail.se/hjalp/var-ar-mitt-paket/) – SMS com link de rastreio, último evento, código no SMS ou e-mail
- [CityMail: När kommer mitt paket?](https://www.citymail.se/hjalp/nar-kommer-mitt-paket/) – dias e horários de entrega, 1–2 ou 1–4 dias
- [CityMail: Frågor och svar](https://www.citymail.se/hjalp/fragor-och-svar/) – locais de entrega, sem assinatura, armários e pontos de retirada, documento, danos, atrasos, rodízio de cartas, licença, horário do Mottagarservice
- [CityMail: Hjälp & kontakt](https://www.citymail.se/hjalp/) – telefone, e-mail e horário do Mottagarservice, central telefônica
- [CityMail: Ombud](https://www.citymail.se/paket/ombud/) – pontos DHL, SMS com link BankID, documento na retirada, entrega noturna
- [CityMail: Var är mitt brev?](https://www.citymail.se/hjalp/var-ar-mitt-brev/) – carta desaparecida: perguntar primeiro ao remetente
- [CityMail: Om CityMail](https://www.citymail.se/om-citymail/) – fundação em 1991, equipe, escritórios, terminais, entregadores próprios, web app
- [CityMail: Integritetspolicy](https://www.citymail.se/integritetspolicy/) – pontos DHL, armários iBoxen, sem redirecionamento de pacotes
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê, mensagens de status da CityMail, formatos de código
:::
