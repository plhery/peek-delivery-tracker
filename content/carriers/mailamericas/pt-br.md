---
title: Rastreio MailAmericas: códigos ML/MMXQP, alfândega e ajuda
description: Rastreie sua encomenda internacional MailAmericas no Brasil e América Latina: códigos ML, MMXQP, DOMC e MH, status, impostos alfandegários e suporte.
slug: mailamericas-rastreamento
published: 2026-11-29
updated: 2026-12-25
---

Faça o rastreio da sua encomenda internacional da **MailAmericas** colando o código de rastreamento ou um link de `mailamericas.com/tracking` no campo acima. A MailAmericas transporta compras internacionais de origens na China, Europa e Estados Unidos para mais de 80 destinos na América Latina, África e Oriente Médio, combinando transporte aéreo, desembaraço aduaneiro integrado e entrega local. Você pode consultar seu pedido em [mailamericas.com/en/tracking](https://mailamericas.com/en/tracking) ou acompanhar pelo Peek para reunir cada movimentação, aviso alfandegário e previsão de entrega em um único cartão.

## Código de rastreio MailAmericas: formato e exemplos

A MailAmericas emite vários formatos de código conforme a origem, o país de destino e o serviço contratado. Com exemplos inventados:

:::anatomy ML BR 482917360 R
- ML | Prefixo internacional da MailAmericas
- BR | Código de duas letras do destino ou rota
- 482917360 | Sequência de nove dígitos da encomenda
- R | Sufixo (`R` ou `EX`)
:::

| Código ou link | O que é | Como o Peek reconhece |
| --- | --- | --- |
| `MLBR482917360R`, `MLAR482917360EX` | 14–15 caracteres: `ML`, duas letras, nove dígitos e `R` ou `EX`. | Detectado automaticamente como MailAmericas. |
| `MMXQP482917360E` | 15 caracteres: `MMXQP`, nove dígitos e `E`, `N` ou `R`. | Detectado automaticamente como MailAmericas. |
| `DOMC482917360R` | 14 caracteres: `DOMC`, nove dígitos e `R`. | Detectado automaticamente como MailAmericas. |
| `MLCO4829173R` | 12 caracteres: `ML`, duas letras, sete dígitos e `R`. | O Peek consulta a MailAmericas primeiro automaticamente. |
| `UN482917367MH` | Padrão postal UPU S10 de 13 caracteres terminado em `MH` (com dígito verificador válido). | O Peek consulta a MailAmericas primeiro, antes da [Chronopost](carrier:chronopost). |
| `https://mailamericas.com/tracking?number_id=MLBR482917360R` | Link de rastreamento da MailAmericas (`number_id=` ou `tracking=`, com ou sem `/en/`, `/es/` ou `/pt/`). | Detectado automaticamente como MailAmericas; o Peek extrai o código. |

Espaços, hífens e letras minúsculas não interferem ao colar no Peek. Se faltar um dígito — como `MLAR48291736EX` (8 dígitos em vez de 9) — o reconhecimento automático para de funcionar. O rastreador da MailAmericas aceita códigos alfanuméricos de 8 a 40 caracteres com pelo menos um dígito; se a loja enviou outro padrão, toque em "Trocar" e escolha **MailAmericas**, ou cole o link completo de `mailamericas.com`.

**Onde encontrar o código.** A loja ou marketplace envia o código da MailAmericas ou o link de rastreio no e-mail de confirmação de envio ou na página do pedido assim que a etiqueta é emitida. Veja [como encontrar seu código de rastreamento](guide:find-tracking-number) e [formatos de número de rastreio](guide:tracking-number-formats) (em português de Portugal).

## O que significam os status de rastreamento da MailAmericas

A MailAmericas marca cada movimentação com um código de etapa e número (como `WH-1`, `AD-2` ou `LM-2`), um título de trecho e uma descrição. O Peek converte esses códigos para as suas etapas padrão e mantém a descrição original em inglês da MailAmericas (removendo números de telefone inseridos no texto):

| Código da MailAmericas | O que acontece com a encomenda | O Peek mostra |
| --- | --- | --- |
| `OC-1` | Etiqueta gerada; o vendedor ainda não entregou a encomenda. | "Etiqueta criada" |
| `WH-1` | Recebida no armazém de origem. | "Recebida pela transportadora" |
| `WH-2`, `WH-3`, `HB-1`–`HB-4`, `TD-1`, `TD-3`, `TD-4` | Processada ou despachada do armazém de origem ou centro de trânsito, a caminho do aeroporto ou em voo. | "Em trânsito" |
| `TD-2`, `AR-2`, `AD-1`, `AD-2` | Desembaraço de exportação na origem, apresentada à alfândega de destino, recebida pela alfândega ou retida para fiscalização. | "Na alfândega" |
| `AR-1`, `AD-3`, `AD-7`, `WI-2`–`WI-4`, `RC-0`–`RC-4`, `LM-0`, `LM-1`, `LM-12` | Entrega pela companhia aérea, liberação alfandegária, transferência para armazém intermediário ou transportadora local e triagem na unidade de entrega. | "Em trânsito" |
| `LM-2` | Saiu com o entregador ou carteiro para entrega final. | "Saiu para entrega" |
| `LM-4` | Disponível na unidade local aguardando retirada. | "Pronta para retirada" |
| `LM-3`, `LM-7`, `LM-9` | Tentativa de entrega sem sucesso — destinatário ausente ou problema no endereço. | "Tentativa de entrega" |
| `PF-1` | Entregue ao destinatário ou no ponto de entrega. | "Entregue" |
| `LM-5`, `PF-2`, `RT-1`, `RT-3` | Devolvida após tentativas sem sucesso, recebida de volta no armazém de devolução ou marcada ali para descarte em vez de devolução (`RT-3`, que a MailAmericas continua resumindo como devolvida). | `LM-5`, `RT-1`: a caminho de volta ao remetente; `PF-2`: "Devolvida ao remetente"; `RT-3`: "Precisa de atenção" |
| `Claim`, `Cancelled`, retenção na origem ou intervenção aduaneira | Sinistro aberto por perda ou dano, cancelada, retida na origem ou em intervenção aduaneira. | "Precisa de atenção" |

Códigos administrativos e informativos — verificações do CPF/documento fiscal e dos dados do comprador (`SM-1`, `SM-2`, `SM-4`, `SM-9`), registro de imposto pré-pago (`AD-4`), avisos (`AV-1`) e entrega movida para outra rota (`LM-11`) — aparecem no histórico sem alterar a etapa atual da encomenda.

**Horários das movimentações.** A MailAmericas envia datas e horas sem fuso horário. O Peek converte para o horário do seu aparelho as movimentações de destino em países e regiões com fuso inequívoco (Argentina, Colômbia, Peru e estados ou regiões mapeadas do México e do Chile) e as do armazém de origem quando o país de origem difere do destino. As demais movimentações, incluindo Brasil, permanecem no horário local informado.

## Prazos de entrega, impostos na alfândega e tentativas sem sucesso

Segundo o [site oficial da MailAmericas](https://mailamericas.com/en) e a [Central de ajuda em português](https://mailamericas.com/pt/help-center):

- **Prazo médio de entrega:** Envios internacionais costumam levar de **7 a 21 dias úteis**, variando conforme o país de destino e o serviço contratado.
- **Cobertura e entrega local:** A MailAmericas envia a partir de centros na China, Europa e Estados Unidos para 30 países nas Américas (incluindo Brasil, Argentina, Chile, Colômbia, Costa Rica, El Salvador, Equador, México, Peru, República Dominicana e Uruguai), 44 na África e 14 no Oriente Médio e Ásia, usando operações próprias e parceiros locais. A resposta de rastreamento da MailAmericas não fornece um código separado da transportadora local, portanto o Peek acompanha todo o trajeto diretamente pelo histórico da MailAmericas.
- **Alfândega e tributos:** Cada país segue seu próprio regime simplificado de importação, limites de valor e regras tributárias. Se a encomenda ficar retida na alfândega ou tiver impostos pendentes, a MailAmericas envia uma notificação com o link para pagamento e mostra as instruções na página de rastreio. Veja [alfândega e taxas de importação](guide:customs) (em português de Portugal).
- **Destinatário ausente e mudança de endereço:** Se não houver ninguém em casa, a transportadora tenta entregar novamente ou deixa um aviso com instruções para reagendar ou retirar em um ponto de coleta. Em alguns casos é possível alterar o endereço entrando em contato com o suporte da MailAmericas informando o código de rastreamento.
- **Encomendas não entregues:** Quando a entrega não é concluída após as tentativas, o remetente escolhe previamente entre devolução à origem, retenção no destino para nova tentativa ou descarte (`RT-3`).

## Encomenda MailAmericas parada, não encontrada ou atrasada

- **Código não encontrado na MailAmericas.** Confira todas as letras e números do código `ML`, `MMXQP`, `DOMC` ou `MH`. Enquanto os dados do pedido do vendedor não chegarem à MailAmericas, o rastreador não tem registro daquele código; se nada aparecer após dois dias, peça à loja para confirmar o número.
- **Parada em `OC-1` (Etiqueta criada).** A loja gerou a etiqueta eletrônica, mas a MailAmericas ainda não registrou a entrada no armazém de origem (`WH-1`). Fale com o vendedor se vários dias se passarem sem movimentação.
- **Dias sem atualização em voo ou alfândega (`TD-4`, `AD-1`, `AD-2`).** Voos intercontinentais e fiscalizações aduaneiras na América Latina frequentemente passam vários dias sem nova leitura. Verifique na página de rastreio se há link para pagamento de imposto ou solicitação de dados fiscais (`SM-*`). Veja [por que o rastreio para de atualizar](guide:tracking-not-updating) e [rastrear uma encomenda da China](guide:tracking-from-china) (em português de Portugal).
- **Entregue (`PF-1`) sem receber, perdida, danificada ou devolvida.** Confira antes com familiares, portaria ou vizinhos; depois acione a loja onde comprou para reembolso ou reenvio e abra um chamado pela [Central de ajuda da MailAmericas](https://mailamericas.com/pt/help-center). Veja [entregue mas não recebido](guide:delivered-not-received), [encomenda perdida](guide:lost-parcel), [encomenda danificada](guide:damaged-parcel) e [devolvida ao remetente](guide:returned-to-sender) (em português de Portugal).

## Como falar com o suporte da MailAmericas

A MailAmericas oferece atendimento aos destinatários em português, espanhol e inglês pela [Central de ajuda](https://mailamericas.com/pt/help-center):

- **Como abrir atendimento:** Pesquise primeiro seu código de rastreamento na [Central de ajuda](https://mailamericas.com/pt/help-center) e, em seguida, use a opção de contato vinculada a essa encomenda.
- **Prazo de resposta:** A Central de ajuda da MailAmericas informa um prazo de resposta da equipe de Experiência do Cliente de **até 72 horas**.
- **Compras online:** Para reembolsos, trocas, cancelamentos ou itens faltando, fale diretamente com a loja ou marketplace onde fez o pedido.

## Acompanhar a MailAmericas pelo Peek

O Peek consulta o rastreamento da MailAmericas diretamente (recorrendo a uma verificação de navegador quando o firewall da MailAmericas retém consultas simples) e mostra a etapa atual, o histórico completo com os locais, o país de destino, a previsão de entrega quando a MailAmericas informa uma (descartando datas fictícias de 1970) e o horário de entrega. O Peek omite país de origem, nome do remetente, documento do destinatário, nome do parceiro local, fotos de comprovante e dados de pagamento, além de remover telefones do texto das movimentações. Toque em "Abrir o site de MailAmericas" para acessar links de pagamento ou abrir suporte em `mailamericas.com`.

Enquanto a MailAmericas ainda não exibe registros para o código, o Peek mostra "Aguardando MailAmericas" e continua verificando; após dois dias sem resultado, exibe "Confira o código de rastreamento". O Peek verifica até a cada 10 minutos enquanto você mantém o pacote aberto ou no dia da entrega com notificações ligadas (a cada 2 minutos quando saiu para entrega hoje a partir das 6h no relógio da transportadora, ou a cada 5 minutos quando uma consulta abre um navegador, enquanto o próprio rastreador da MailAmericas responder), e de hora em hora nos demais momentos. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Após dois dias sem novidades (12 horas enquanto a encomenda ainda mostrar "Etiqueta criada" ou "Recebida pela transportadora"), o Peek verifica de hora em hora, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Só por serviços de rastreamento, verifica de hora em hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos no dia da entrega. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Se uma encomenda em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito" ficar quatro dias sem nova leitura, o Peek destaca a data da última movimentação — como "Sem atualizações desde seg., 12 de out." — e mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana." Após mais de três semanas sem atualização, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor." Uma remessa que ainda está em "Etiqueta criada" não recebe nenhuma das duas notas: o Peek diz "O remetente ainda não entregou a encomenda a MailAmericas."

Você pode escolher alertas para "Cada movimentação", "Etapas importantes" ou "Só a entrega". O Peek apenas acompanha o rastreamento e não pode pagar taxas alfandegárias, alterar seu endereço de entrega nem falar com a MailAmericas por você.

## Perguntas frequentes sobre o rastreio MailAmericas

### Quanto tempo demora uma entrega da MailAmericas?

De acordo com a Central de ajuda da MailAmericas, envios internacionais geralmente levam entre **7 e 21 dias úteis**, dependendo do país de destino e do serviço contratado.

### Como pagar impostos alfandegários de uma encomenda MailAmericas?

Quando há impostos pendentes, a MailAmericas envia uma notificação com um link para realizar o pagamento, e você também pode conferir o status e as instruções diretamente na página de rastreamento da MailAmericas.

### O que significam códigos como `WH-1`, `AD-2` e `LM-2`?

A MailAmericas organiza os códigos por trecho: `OC` é a criação do pedido, `WH` é o armazém de origem, `HB` e `TD` cobrem centros de trânsito e voos, `AD` é a alfândega de destino (`AD-2` retida para análise, `AD-3` liberada), `RC` e `LM` representam a entrega local (`LM-2` saiu para entrega, `LM-4` pronta para retirada) e `PF-1` indica entrega concluída.

### Posso alterar o endereço de entrega na MailAmericas?

A MailAmericas informa que em alguns casos é possível alterar o endereço de entrega. Pesquise o código de rastreamento na [Central de ajuda da MailAmericas](https://mailamericas.com/pt/help-center) e fale com o suporte para verificar se a alteração ainda está disponível para o seu envio.

### Como entrar em contato com o suporte da MailAmericas?

Primeiro consulte o seu código na [Central de ajuda da MailAmericas](https://mailamericas.com/pt/help-center) para liberar o canal de atendimento desse envio. A MailAmericas atende em português, espanhol e inglês com prazo de resposta divulgado de até 72 horas.

:::sources
- [MailAmericas: Página inicial (EN)](https://mailamericas.com/en) – vinte anos em logística internacional, mais de 80 destinos (30 nas Américas, 44 na África, 14 no Oriente Médio e Ásia), origens na China, Europa e Estados Unidos, suporte em português, espanhol e inglês e opções para pacotes não entregues
- [MailAmericas: Central de ajuda (PT)](https://mailamericas.com/pt/help-center) – portal oficial de ajuda em português com prazo geral de 7 a 21 dias úteis, retenção na alfândega e pagamento de impostos, alteração de endereço, nova tentativa ou retirada e resposta em até 72 horas
- [MailAmericas: Rastreamento (EN)](https://mailamericas.com/en/tracking) – portal oficial de rastreamento em tempo real
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – regras de detecção e reconhecimento HTTP `ML`, `MMXQP`, `DOMC` e S10 `MH`, regras de link `mailamericas.com/tracking`, consulta direta e por navegador, mapa de códigos `OC`/`WH`/`HB`/`TD`/`AR`/`AD`/`WI`/`RC`/`LM`/`PF`/`RT`, avisos sem mudança de etapa (`SM-*`, `AD-4`, `AV-1`, `LM-11`), conversão horária, remoção de telefones e campos descartados
:::
