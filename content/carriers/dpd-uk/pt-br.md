---
title: Rastreamento DPD UK: status, lojas Pickup e contato
description: Rastreie um pacote da DPD UK no Reino Unido: código de 14 dígitos, significado dos status, opções Predict, lojas Pickup e atendimento.
slug: rastreamento-dpd-uk
published: 2026-11-24
updated: 2026-12-25
---

A DPD UK é uma transportadora britânica que entrega para muitas lojas online. Rastreie uma encomenda na [página de rastreamento da DPD](https://track.dpd.co.uk/) com o número do pacote e seu código postal, ou cole o número na caixa acima. O código vem da loja, do SMS ou e-mail da DPD ou do cartão "sorry we missed you".

## Onde está meu código de rastreamento DPD?

A loja que enviou o pacote tem o código. Você também pode tocar no link do e-mail ou SMS da DPD. Se o motorista deixou um cartão "sorry we missed you", o número fica ao lado do código de barras, e a página da DPD também aceita o número do cartão. Perdeu o código? Veja [como encontrar o código de rastreamento](guide:find-tracking-number).

As páginas da DPD não descrevem o formato oficial dos códigos. Os números vistos no rastreamento da DPD UK têm 14 dígitos, muitos começando com `1550` ou `1597`; a página da DPD pode exibir ainda um caractere verificador ao final.

| Código (inventado) | O que é |
| --- | --- |
| `15504829105730` | Código de pacote da DPD UK: 14 dígitos iniciados por `1550` (ou `1597`). |
| `15504829105730K` | O mesmo código com o caractere verificador da DPD ao final. |
| `48291736058419` | Outros 14 dígitos: pode ser DPD UK, DPD de outro país ou outra transportadora. |

Outros países da DPD também usam 14 dígitos, assim como [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR e BRT, então os dígitos sozinhos não provam quem está com seu pacote. As mensagens da DPD confirmam: seus SMS agora vêm como "DPD UK" (ou "DPD Local" ou "DPDgroup UK"), trazendo o nome da loja no texto. A DPD Local é marca irmã da DPD. Na Irlanda, as entregas seguem pela [DPD Ireland](carrier:dpd-ie), que tem códigos próprios.

## Status do rastreamento DPD explicados

O rastreamento da DPD UK está disponível apenas em inglês. Estas são as linhas mais comuns, em ordem:

| A DPD mostra | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | A loja registrou a entrega. A DPD ainda não está com o pacote. | "Etiqueta criada" |
| `We've received your order details, and we're expecting your parcel shortly` | A etiqueta foi emitida e a DPD espera o remetente deixar o pacote em uma DPD Pickup Shop. | "Etiqueta criada" |
| `Your parcel has been dropped off at a DPD Pickup Shop` | O pacote foi entregue em uma DPD Pickup Shop. | "Recebida pela transportadora" |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | A DPD coletou e leva para um depósito ou em direção a você. | "Em trânsito"; a linha do depósito mostra "Recebida pela transportadora" quando não houve entrega prévia em Pickup Shop |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | Em um depósito da DPD, em triagem. | "Em trânsito" |
| `Your parcel is at our depot ready for delivery` | No depósito, pronto para a rota. Depois a mesma linha muda para `Your parcel is at our depot`. | "Em trânsito" |
| `A notification has been sent to advise you when the delivery will take place` | A DPD enviou o SMS ou e-mail com o dia da entrega ou a janela de uma hora. | Mantém o status anterior |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Você escolheu outro dia de entrega, às vezes com horário. Dia e hora variam. | Mantém o status anterior |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Saiu para entrega hoje, com a faixa de horário prevista quando informada. Os horários variam. | "Saiu para entrega" |
| `As requested, your parcel will now be left in your selected safe place` | Você (ou as configurações do aplicativo DPD) definiu um local seguro, e o motorista deixará o pacote lá. | Mantém o status anterior |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | O motorista não conseguiu entregar e volta no dia indicado (o dia varia). A linha da DPD também informa o nome do motorista, que o Peek omite. | "Tentativa de entrega" |
| `Your parcel has been delivered` | Entregue. O destaque acrescenta hora e dia. | "Entregue" |
| `Your parcel is waiting for you at home (left in safe place)` | Entregue e deixado no seu local seguro. | "Entregue" |
| `Your delivery has been cancelled` | O remetente cancelou a entrega. A DPD orienta falar com a loja indicada. | "Precisa de atenção" |

`We have X-rayed your parcel as part of our normal security procedures` é uma verificação de rotina, sem nada a fazer ("Em trânsito" no Peek). Em pacotes que a DPD UK envia para fora do Reino Unido, `Your parcel has left our sortation facility and is on it's onwards journey` (grafia da própria DPD) indica saída do Reino Unido, seguida pelas linhas da parceira local: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` e `Duties and Taxes paid` ("Na alfândega" no Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` ("Saiu para entrega") e `The parcel has been delivered` ("Entregue"). As linhas sem etapa entre parênteses aparecem como "Em trânsito".

## Opções de entrega da DPD, lojas Pickup e entregas não realizadas

**Predict.** A DPD envia uma janela de entrega de uma hora por SMS e e-mail. Ela chega no dia assim que o motorista carrega a van, geralmente até o meio-dia. Um mapa ao vivo reduz depois essa janela para 15 minutos. Não é possível alterar o horário da janela em si.

**Alterar a entrega.** Na noite anterior e no próprio dia, o SMS, e-mail ou aplicativo DPD permitem escolher outro dia, um vizinho, um local seguro ou uma DPD Pickup Shop, ou fazer upgrade para entrega antes das 10h30, antes das 12h, à tarde, ou no sábado ou domingo. Se o remetente exigiu assinatura, parte dessas opções não aparece. Para enviar a [outro endereço](guide:change-delivery-address), fale com a loja.

**Se não houver ninguém.** A DPD tenta automaticamente um vizinho — seus termos definem vizinho como alguém que mora ou trabalha a até 50 metros a pé. Você pode indicar um vizinho preferido ou local seguro com antecedência. Caso contrário, o motorista deixa um cartão e você escolhe nova data, local seguro, vizinho ou Pickup Shop usando referência e código postal. As páginas da DPD não dizem quantas tentativas são feitas. Se você estava em casa e o motorista não veio, a página da DPD mostra onde o cartão "sorry we missed you" foi deixado e permite escolher nova entrega ou retirada; o motorista não pode voltar no mesmo dia. Aparece como entregue mas você não encontra? Confira seu local seguro e pergunte aos vizinhos primeiro — já que a DPD tenta um vizinho automaticamente — e veja [entregue, mas não recebido](guide:delivered-not-received).

**Lojas Pickup.** A DPD conta com mais de 6.000 lojas Pickup, incluindo unidades Sainsbury's, Post Office, Co-op, Morrisons, Argos e Matalan. Pacotes redirecionados para lá costumam ficar prontos no dia seguinte. Leve dois documentos: um com foto e um comprovante de endereço, como conta de consumo. A página da DPD mostra a data limite para retirada; a empresa não publica um número fixo de dias. O aplicativo DPD também oferece entrega em armários (lockers).

## Pacote DPD não entregue, atrasado ou avariado

**Atrasos.** Os prazos da DPD são estimativas. Quando há atraso na sua região, a página de rastreamento pode avisar com nova previsão, e a [página Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) consulta por código postal. Se ficar dias sem movimentação, leia [por que o rastreamento para de atualizar](guide:tracking-not-updating) e fale com a loja.

**Extraviado ou avariado.** A loja detém o contrato com a DPD, então ela abre a reclamação. Pelos termos da DPD, o remetente precisa reportar perda ou avaria em até 14 dias do despacho e formalizar o pedido em até um ano. Guarde a embalagem e tire fotos. Em extravios, a DPD pode pedir que você assine uma carta confirmando que o pacote não chegou.

**Não entregue.** A DPD pode devolver um pacote que não consegue entregar após pelo menos 5 dias corridos.

**Encargos de importação.** Pacotes vindos de fora do Reino Unido podem ter IVA ou imposto cobrado pela transportadora. Segundo GOV.UK, ela normalmente guarda o pacote por cerca de 3 semanas antes de devolvê-lo ao remetente se não houver pagamento.

> A DPD nunca pede para você pagar "taxa de reentrega" por link em e-mail, SMS ou iMessage. Mensagens vindas de um endereço de e-mail ou número aleatório em vez de "DPD" são golpe. Encaminhe SMS suspeitos para 7726. A DPD afirma que agora envia suas atualizações pelo WhatsApp, ou por SMS se você não usa WhatsApp — nunca por iMessage — e seus links usam apenas dpd.co.uk, dpdlocal.co.uk e dpdgroup.co.uk: grafias parecidas são golpe. Denuncie e-mails suspeitos em report@phishing.gov.uk.

## Telefone e atendimento da DPD UK

Canais divulgados em dpd.co.uk:

- **Telefone:** 0121 275 0500, de segunda a sexta-feira das 8h às 18h30, sábado das 8h às 16h e domingo das 9h às 15h, exceto feriados bancários. A DPD estima espera de 5 a 10 minutos; tenha em mãos o número do pacote e o código postal.
- **Chat:** na [página de contato](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), que informa funcionar 24 horas por dia, 7 dias por semana; digite a referência e o código postal de entrega para iniciar.
- **Aplicativo DPD:** chat ou ligação pelos botões abaixo do mapa de rastreamento; a DPD afirma que ligações pelo app vão para a frente da fila.
- **Correio:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Como rastrear encomendas da DPD UK no Peek

O [Peek](/) reconhece códigos DPD de 14 dígitos, mas como o formato é compartilhado, consulta as transportadoras que o utilizam: DPD UK primeiro quando começa com `1550` ou `1597`, ou as transportadoras do seu país primeiro nos demais casos. Quando a DPD UK reconhece o número, a linha exibe "DPD UK está com esta encomenda" e o Peek acompanha por lá. Se aparecer "ainda não encontrada · o Peek continua verificando" ou outra transportadora, toque em "Trocar" e escolha "DPD UK". Links de track.dpd.co.uk ou tracking.dpd.co.uk com `reference=` ou `parcelNumber=` identificam a DPD UK de imediato. Referências de pedido ou coleta que exigem código postal não são rastreadas.

As leituras da DPD UK não trazem fuso horário: o Peek as lê no horário do Reino Unido, converte para o seu fuso e exibe o histórico da própria DPD. Em peektracker.com e nos aplicativos para iPhone e Android, o histórico termina com "Horários no seu fuso horário:" e o nome dele. Entregas canceladas aparecem como "Precisa de atenção" e você pode ativar notificações de mudança de status.

A DPD não informa localidade nos eventos, e o Peek não lê o dia previsto nem a janela Predict da DPD. Ele omite seus dados, referências e fotos da entrega. O Peek mostra a loja que contratou o envio como "De …", conforme o nome na página da DPD, exceto em pacotes deixados pelo remetente em uma Pickup Shop (pois a conta que gerou a etiqueta não é quem enviou; em uma etiqueta de devolução, essa conta é a loja para onde o pacote volta). A DPD reutiliza códigos após alguns meses, então um número antigo pode exibir um pacote mais novo.

Enquanto o pacote estiver aberto, ou no dia da entrega com alertas ligados, o Peek verifica até a cada 10 minutos, ou até a cada 2 minutos (a cada 5 quando uma consulta abre o rastreador da DPD UK em um navegador) a partir das 6h no horário britânico no dia em que a DPD indica saída para entrega, enquanto o rastreador da DPD UK responder; fora disso, de hora em hora. Por serviços de rastreamento, é de hora em hora, a cada 3 horas após um dia sem movimentação e até a cada 15 minutos no dia da saída para entrega, na mesma condição. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Após dois dias sem novidade (12 horas enquanto ainda mostra "Etiqueta criada" ou "Recebida pela transportadora"), verifica de hora em hora, e a cada 6 horas após sete dias sem novidade em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Os alertas podem cobrir cada movimentação, só as etapas importantes (entrega, retirada, alfândega, tentativas sem sucesso e devoluções) ou só o dia da entrega. Ele não pode alterar a entrega por você: use a página ou o aplicativo da DPD.

## Perguntas sobre o rastreamento DPD UK

### A DPD faz parte da Royal Mail?

Não. A DPD UK é operada pela DPDgroup UK Ltd e pertence à Geopost, que integra o grupo francês [La Poste](carrier:la-poste).

### Quanto tempo a DPD leva para entregar no Reino Unido?

Depende do serviço escolhido pela loja. O DPD Next Day visa o próximo dia útil; Ilhas do Canal, Ilha de Man e Scilly têm prazo padrão de dois dias.

### Onde está o meu motorista da DPD?

No dia da entrega, o SMS ou e-mail do DPD Predict traz o nome do motorista, sua posição na fila dele e um mapa ao vivo acompanhando a entrega.

### Por quanto tempo a DPD guarda pacotes em uma loja Pickup?

A DPD UK não publica um prazo fixo. A página de rastreamento informa a data limite até a qual você deve retirar o pacote.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – número do pacote, cartão de ausência, janela de uma hora, vizinho, local seguro, lojas Pickup, documentos, entrega não realizada, onde o cartão foi deixado, mudança de endereço e empresa
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefone, horários, espera estimada, chat 24/7 e prioridade de ligações pelo app
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – janela de uma hora, faixa de 15 minutos, nome do motorista, opções de entrega, upgrades antes das 10h30 ou 12h, tarde, sábado ou domingo
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – campos de rastreamento, data limite de retirada, atrasos, encargos de importação e textos de status
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – remetentes de SMS, alerta de golpe, 7726, atualizações por WhatsApp ou SMS, domínios oficiais e report@phishing.gov.uk
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – redirecionamento em trânsito para ponto Pickup
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – opções no app e armários
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – pacotes DPD UK e DPD Local, ligação e chat no app
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – cliente e destinatário, vizinho, estimativas e prazos de reclamação
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – prazos de reclamação, horário do chat e endereço postal
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – devolução após 5 dias corridos
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10h30, 12h e prazos para ilhas
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – consulta de interrupções por código postal
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – cobrança pela transportadora e guarda por cerca de 3 semanas
- [Geopost: About us](https://www.geopost.com/en/about-us/) – parte do La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê: números iniciados por 1550 ou 1597, reconhecimento, textos de status e suas etapas, avisos e o nome da loja
:::
