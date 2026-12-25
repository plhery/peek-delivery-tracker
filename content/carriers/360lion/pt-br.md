---
title: Rastreamento 360Lion: códigos WSH e AR, status e contato
description: Rastreie sua encomenda 360Lion Express da China para o Brasil e América Latina: códigos WSH e AR, status WSO/WSD, entrega local, alfândega e suporte.
slug: rastreamento-360lion
published: 2026-11-24
updated: 2026-12-26
---

A 360Lion (*360Lion Express*, em chinês *纬狮物流 / 纬狮物联网*) é uma operadora chinesa de logística para comércio eletrônico transfronteiriço fundada em 2015 e sediada em Shenzhen, com filiais e centros operacionais em Xangai, Guangzhou, Dongguan, Yiwu e Hong Kong. A empresa é especializada em rotas aéreas dedicadas para pequenos pacotes, frete FBA/FBM e armazéns no exterior ligando a China à América Latina e aos Estados Unidos (atendendo Brasil, México, Chile, Peru, Colômbia, Equador, Argentina, Uruguai, Bolívia, Paraguai, El Salvador, Costa Rica, Guatemala, Venezuela, Panamá e EUA) para lojistas de plataformas como Mercado Livre, Amazon, AliExpress, Shopee, SHEIN, Temu, TikTok Shop, Walmart e Falabella. Você pode consultar envios no [portal de rastreamento da 360Lion](https://toms.360lion.com/track) ou em [360lion.com/pt/](https://www.360lion.com/pt/) (até 50 códigos por vez), ou colar seu código na caixa acima.

## Códigos de rastreamento 360Lion: formatos WSH e AR

Confira o código de rastreamento na página do seu pedido ou no e-mail de confirmação de envio. Os códigos da 360Lion costumam ter um destes três formatos (dígitos inventados):

| Formato (inventado) | O que é |
| --- | --- |
| `WSHMX4829173640YQ` | Código de linha dedicada da 360Lion: `WSH`, duas letras do país de destino (como `MX` para México), 10 dígitos e `YQ`. |
| `AR4829173640` | `AR` seguido de 10 dígitos (usado em encomendas enviadas para a Argentina). O formato é o mesmo de [Colis Privé](carrier:colis-prive), [Aramex Australia](carrier:aramex-au) e [Aramex New Zealand](carrier:aramex-nz). |
| `JTC482917364058` | `JTC` seguido de 12 dígitos (usado em encomendas enviadas para a Colômbia). |

Se o seu pedido segue para o Brasil ou o México com o código de barras de outra transportadora — como `AJ` da [Anjun Logistics](carrier:anjun), `8880` da [J&T Express Brasil](carrier:j-and-t-br) ou `JMX` da J&T Express Mexico — consulte [formatos de códigos de rastreamento](guide:tracking-number-formats).

## O que significam os status de rastreamento da 360Lion

A 360Lion agrupa as remessas em status gerais (`Processing`, `Pre-alert`, `In transit.`, `Returned`, `Delivered`) e dá um código a cada movimentação (`WSO*` na origem na China, `WSD*` no destino). Quando a encomenda chega à transportadora de última milha no país de destino, o rastreador pode repassar os textos da própria transportadora local.

| A 360Lion informa (código / grupo) | O que significa para você | O Peek exibe |
| --- | --- | --- |
| `Processing` (`PRECESSING`) | O vendedor criou o envio na 360Lion; o transporte ainda não começou. | "Etiqueta criada" |
| Etapa `HUB` da barra de progresso | Pacote recebido no centro de triagem de origem da 360Lion na China. | "Recebida pela transportadora" |
| `departed from airport` (`WSO04`), `arrived at airport` (`WSD00`), `In transit.` (`IN_TRANSIT`) | Saiu da China de avião (com código de aeroporto, como PVG) ou já pousou no aeroporto de destino. | "Em trânsito" |
| Etapa `CUSTOMS` da barra de progresso | Em desembaraço aduaneiro de exportação ou importação no destino. | "Na alfândega" |
| `handover to lastmile` (`WSD02`), `Arrived at sorting center` (`WSD051`), `package on the way to delivery office` (`WSD050`) | Já está com a transportadora local do país de destino, foi triado e segue para a unidade de entrega. | "Em trânsito" |
| `Returned` (`RETURNED_BACK`) | Está voltando para o remetente ou para o armazém de origem. | "Enviada de volta" |
| `Delivered` (`DELIVERED`) | Entregue ao destinatário pela transportadora local. | "Entregue" |

O status `Pre-alert` (`WARNING` / *预警*) da 360Lion pode ser tanto um aviso antecipado quanto um alerta; por isso, o Peek define a etapa pelas movimentações, sem tratar `Pre-alert` sozinho como falha.

## Como funciona a entrega internacional da 360Lion

Em [360lion.com/pt/](https://www.360lion.com/pt/) e [360lion.com](https://www.360lion.com/), a 360Lion se apresenta como empresa de logística internacional e agente geral de vendas e serviços de companhias aéreas (GSSA), com voos fretados regulares da China para a América Latina com apoio de armazéns no Brasil, México, Chile, Colômbia e Estados Unidos.

**Entrega de última milha.** Após o aeroporto de destino (`WSD00`) e a alfândega de importação, a 360Lion repassa a encomenda (`WSD02`) a uma transportadora local no seu país, que realiza a entrega final no endereço.

**Regras para o destinatário e alfândega.** Como a 360Lion atende empresas, e não consumidores, o site não publica limite de tentativas de entrega, prazo de guarda em pontos de retirada nem garantia de prazo para pequenos pacotes (a [página de Termos e Perguntas Frequentes](https://www.360lion.com/?m=home&c=Lists&a=index&tid=82) trata de regras comerciais para vendedores, como frete aéreo SEND, itens proibidos e prazo de 30 dias para reclamações de lojistas). Tributos e tarifas de importação seguem as regras aduaneiras do país de destino. Veja [encomendas retidas na alfândega](guide:customs).

## Encomenda 360Lion parada, sem atualização ou não entregue

Como a 360Lion mantém contrato com a loja ou o marketplace, e não com o comprador, fale sempre primeiro com o vendedor ou a plataforma em caso de atraso, erro de endereço ou pedido de reembolso.

**Sem atualizações entre a China e o destino.** Voos de longa distância da China para a América Latina e filas na fiscalização aduaneira podem gerar intervalos de vários dias sem leituras entre `departed from airport` (`WSO04`) e `arrived at airport` (`WSD00`). Veja [por que o rastreamento para de atualizar](guide:tracking-not-updating).

**Repasse à transportadora local.** O Peek acompanha a transportadora local pelo rastreador da 360Lion, com seu código `WSH` ou `AR`, e mostra o código dela quando a 360Lion o informa, como no Brasil, no México e no Chile. Se a entrega falhar e você precisar do contato ou do código da transportadora local, peça ao vendedor ou à 360Lion, em `info@360lion.com`.

**Consta como entregue, avariada ou extraviada.** Se o rastreio mostrar `Delivered` sem que o pacote tenha chegado, verifique com moradores, vizinhos e portaria; em caso de extravio ou avaria, guarde as provas e abra uma disputa com a loja ou marketplace antes de vencer a proteção ao comprador. Veja [entregue, mas não recebido](guide:delivered-not-received), [encomenda danificada](guide:damaged-parcel), [encomenda perdida](guide:lost-parcel) e [devolvida ao remetente](guide:returned-to-sender).

## Atendimento ao cliente e contatos da 360Lion

Contatos divulgados na [página Fale Conosco da 360Lion](https://www.360lion.com/?m=home&c=Lists&a=index&tid=79) (em chinês) e em [360lion.com/pt/](https://www.360lion.com/pt/):

- **E-mail:** `info@360lion.com`.
- **Telefone da sede em Shenzhen:** `+86 755 2360 1325` (Xangai `+86 21 6142 1360`, Guangzhou `+86 20 8653 4133`).
- **Endereço da sede:** 7/F, Block A, Star River World, No. 1 Yabao Road, Bantian Street, Longgang District, Shenzhen, Guangdong, China.

> Desconfie de mensagens falsas por SMS ou WhatsApp exigindo pagamento imediato em um link desconhecido para "liberar" uma compra internacional na alfândega. Antes de pagar, confira na página do pedido ou no portal oficial dos correios ou da Receita do seu país se a taxa existe mesmo. Veja [golpes por SMS de entrega](guide:delivery-scam-texts).

## Rastrear uma encomenda 360Lion com o Peek

O [Peek](/) consulta a 360Lion automaticamente quando você informa um código `WSH...YQ` (como `WSHMX4829173640YQ`, dígitos inventados) — em que a 360Lion é a única candidata — ou um código `AR` + 10 dígitos (como `AR4829173640`), em que, no Brasil, o Peek consulta primeiro a 360Lion e deixa [Colis Privé](carrier:colis-prive), [Aramex Australia](carrier:aramex-au) e [Aramex New Zealand](carrier:aramex-nz) por último. Se a 360Lion conhece o código, aparece "360Lion está com esta encomenda." Com um código `JTC`, o Peek indica a J&T Express Colombia, a menos que você escolha a 360Lion. Colar um link `toms.360lion.com/track?trackNumber=` seleciona a 360Lion na hora; caso contrário, toque em "Trocar" ao adicionar ou em "Trocar transportadora" na tela da encomenda e escolha 360Lion (você também a encontra buscando "360Lion Express", "WSH" ou "纬狮物流").

O Peek lê diretamente o rastreador da 360Lion e exibe a etapa ("Etiqueta criada", "Recebida pela transportadora", "Em trânsito", "Na alfândega", "Saiu para entrega", "Tentativa de entrega", "Precisa de atenção", "Enviada de volta" ou "Entregue"), o texto de cada movimentação (o da transportadora local, quando a 360Lion o repassa, ou o da 360Lion; os mais comuns aparecem em português), o local como cidade, nome de país ou sigla de aeroporto de três letras, o país de destino e a hora da entrega. Cada leitura vem com a diferença do local em relação ao UTC, como `+8` na China e `-3` na Argentina, e aparece no horário do seu aparelho. O rastreador da 360Lion não informa data prevista de entrega, nome do serviço nem peso.

Enquanto você mantém a encomenda aberta no Peek, ou no dia da entrega com as notificações ativadas, o Peek verifica atualizações até a cada 10 minutos; no dia em que a 360Lion mostra `out for delivery`, a cada 2 minutos a partir das 6h, no horário do lugar da movimentação mais recente, enquanto o rastreador da 360Lion responde. Fora dessas situações, verifica a cada hora. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Após 12 horas apenas em "Etiqueta criada" ou "Recebida pela transportadora", ou dois dias sem novidades, passa a checar a cada hora, e a cada 6 horas após sete dias em "Etiqueta criada". Quando o rastreador da 360Lion não responde e o Peek acompanha o pacote apenas por serviços de rastreamento, ele verifica a cada hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos no dia da entrega enquanto o pacote estiver aberto ou com as notificações ativadas. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a leitura mais recente completa quatro dias e a encomenda continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek destaca o dia dessa leitura, como "Sem atualizações desde seg 12 out". Se já passou de "Etiqueta criada", a tela da encomenda também mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana.", com o link "Pedir ajuda a 360Lion", que leva à página de contato da empresa, em chinês. Após três semanas sem novas leituras, aparece "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

Você pode escolher notificações para "Cada movimentação", "Etapas importantes" ou "Só a entrega". O Peek apenas acompanha o rastreamento e não pode liberar pacotes na alfândega nem contatar a 360Lion ou a transportadora local em seu nome.

## Perguntas frequentes sobre o rastreamento 360Lion

### O que é a 360Lion Express?

A 360Lion (fundada em 2015 em Shenzhen, China) é uma operadora de logística transfronteiriça focada em rotas aéreas de pequenos pacotes da China para a América Latina e os Estados Unidos, usada por vendedores do Mercado Livre, Amazon, AliExpress, Shopee, SHEIN e Temu.

### O que significam os códigos `WSH...YQ` e `AR...`?

`WSH` mais duas letras do país, 10 dígitos e `YQ` (por exemplo `WSHMX4829173640YQ`, dígitos inventados) é o formato de linha dedicada internacional da 360Lion, enquanto `AR` mais 10 dígitos (`AR4829173640`) é usado em encomendas da 360Lion com destino à Argentina.

### Quem faz a entrega local das encomendas da 360Lion?

A 360Lion transporta os pacotes de avião da China até o aeroporto do seu país e os repassa (`handover to lastmile`) a um serviço postal ou transportadora local para entrega no endereço. As movimentações da transportadora local aparecem no histórico da 360Lion.

### Como entrar em contato com a 360Lion sobre uma encomenda perdida?

Procure primeiro o vendedor ou o marketplace para pedir o reembolso ou usar a proteção ao comprador. Você também pode escrever para a 360Lion em `info@360lion.com` ou ligar para a sede em Shenzhen no `+86 755 2360 1325`.

:::sources
- [360Lion Express: Página inicial em português](https://www.360lion.com/pt/) – fundada em 2015, filiais em Shenzhen/Xangai/Guangzhou/Yiwu/Dongguan/Hong Kong, rastreador para 50 códigos e endereço da sede
- [360Lion: Página inicial em chinês](https://www.360lion.com/) – rotas dedicadas de pequenos pacotes para 15 países da América Latina e EUA, marketplaces parceiros, capacidade aérea fretada e armazéns no exterior
- [360Lion: Fale conosco (em chinês)](https://www.360lion.com/?m=home&c=Lists&a=index&tid=79) – `info@360lion.com`, telefones de Shenzhen/Guangzhou/Xangai e endereços (URL de ajuda vinculada pelo Peek)
- [360Lion: Perfil da empresa](https://www.360lion.com/pt/index.php?m=home&c=Lists&a=index&tid=78) – visão geral da empresa
- [360Lion: Pacotes B2C](https://www.360lion.com/pt/index.php?m=home&c=Lists&a=index&tid=90) – serviço internacional B2C de encomendas
- [360Lion: Perguntas frequentes e termos (em chinês)](https://www.360lion.com/?m=home&c=Lists&a=index&tid=82) – regras comerciais de transporte, itens proibidos e prazo de 30 dias para reclamações de lojistas
- [360Lion: Portal de rastreamento](https://toms.360lion.com/track) – página pública de consulta de rastreio
- [Universal Parcel Scraper: 360lion](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/360lion) – detecção dos formatos `WSH`, `AR` e `JTC`, regras de link `toms.360lion.com`, códigos `WSO`/`WSD`, fusos explícitos, campos omitidos e URL de ajuda
:::
