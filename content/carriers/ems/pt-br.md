---
title: Rastreamento EMS: códigos S10, status e ajuda postal
description: Rastreie um pacote internacional EMS (Express Mail Service): códigos S10 de 13 caracteres com prefixo E, status UPU, alfândega, atrasos e correio local.
slug: rastreamento-ems
published: 2026-11-29
updated: 2026-12-26
---

**EMS** (*Express Mail Service*) é o serviço postal expresso internacional para documentos e mercadorias. A **União Postal Universal (UPU)** criou a **EMS Cooperative** ([ems.post](https://www.ems.post/en)) para desenvolvê-lo; a cooperativa contava com 179 membros em junho de 2026. Em vez de operar aeronaves ou vans próprias, o EMS conecta operadores postais nacionais designados no mundo todo — como [Japan Post](carrier:japan-post), [China Post](carrier:china-post), [Korea Post](carrier:korea-post), [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [La Poste](carrier:la-poste), [Poste Italiane](carrier:poste-italiane) e [Australia Post](carrier:australia-post) — para que documentos e mercadorias expressas circulem sob um único identificador padronizado de 13 caracteres. Você pode consultar um item no rastreador global do EMS em [items.ems.post](https://items.ems.post/) ou colar seu código EMS no campo acima.

## Códigos de rastreamento EMS (formato UPU S10 de 13 caracteres)

Toda remessa EMS possui um código de barras UPU S10 de 13 caracteres começando com a letra **`E`** (de Express), seguida por uma segunda letra de serviço, 8 dígitos seriais, 1 dígito verificador S10 e o código ISO de 2 letras do país de origem:

| Formato (inventado) | O que é |
| --- | --- |
| `EA482917367JP` | Item EMS de 13 caracteres despachado do Japão (prefixo `EA` + 9 dígitos com dígito verificador S10 válido + `JP`). |
| `EE739184627CN` | Item EMS de 13 caracteres despachado da China (prefixo `EE` + 9 dígitos com dígito verificador S10 válido + `CN`). |

Note que as duas últimas letras sempre identificam o **operador postal de origem**, não o país de destino. Um pacote enviado via EMS de Tóquio para Paris termina em `JP` durante toda a viagem, mesmo depois que a [La Poste](carrier:la-poste) assume a entrega final na França. Códigos postais que não começam com `E` (como cartas registradas `RR...` ou encomendas padrão `CP...`) são rejeitados pelo rastreador do EMS por não designarem um item EMS. Veja [formatos de código de rastreamento](guide:tracking-number-formats).

## O que significam os status de rastreamento do EMS

A tabela pública de rastreamento da EMS Cooperative em [items.ems.post](https://items.ems.post/) traduz os eventos EDI dos operadores postais participantes para descrições padronizadas em inglês:

| O EMS diz | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `Posted` | Aceito no balcão ou coletado pelo operador postal de origem. | "Recebida pela transportadora" |
| `Arrived at export office`, `Departed from export office` | Processado no centro de permuta internacional do país de origem e despachado para o exterior. | "Em trânsito" |
| `Presented to export customs and security`, `Held for export customs inspection` | Passando pela alfândega de exportação ou inspeção de segurança aérea no país de origem. | "Na alfândega" |
| `Released from export customs and security` | Liberado da inspeção de exportação e pronto para despacho internacional. | "Em trânsito" |
| `Export cancelled` | O despacho de exportação foi cancelado ou devolvido antes de deixar o país de origem; contate o remetente. | "Precisa de atenção" |
| `Arrived at destination import office`, `Departed from destination import office` | Chegou ao centro de permuta internacional do país de destino ou saiu dele para triagem doméstica. | "Em trânsito" |
| `Held at destination import office`, `Presented to import customs` | Retido no centro de permuta de fronteira ou apresentado à alfândega de importação no destino. | "Na alfândega" (`Held at destination import office`: "Em trânsito") |
| `Released from import customs` | Liberado pela alfândega de destino e entregue à rede postal nacional. | "Em trânsito" |
| `Arrived at sorting center`, `Arrived at post office` | Circulando pelos hubs domésticos do correio de destino ou chegou à agência postal de entrega local. | "Em trânsito" |
| `Out for delivery` | Saiu com o carteiro local ou entregador EMS para entrega final. | "Saiu para entrega" |
| `Delivery attempted` | Houve tentativa de entrega sem sucesso; procure aviso de tentativa ou comunicado da agência postal local. | "Tentativa de entrega" |
| `Returned to sender` | Devolvido rumo ao país de origem após falha na entrega, recusa ou rejeição alfandegária. | "Devolvida ao remetente" |
| `Delivered` | Entregue ao destinatário ou a um ponto de retirada autorizado pelo operador de destino. | "Entregue" |

## Como funcionam repasses internacionais e alfândega no EMS

Como o EMS é uma rede cooperativa de correios nacionais listados no [diretório de operadores EMS](https://www.ems.post/en/global-network/ems-operators), duas organizações postais diferentes lidam com cada item internacional:

- **Correio de origem vs. correio de destino:** o operador postal de origem cuida da coleta, liberação de exportação e despacho internacional; assim que `Arrived at destination import office` aparece, o operador postal nacional do seu país (ou seu braço expresso, como a Parcelforce no Reino Unido) controla o desembaraço de importação, tentativas de entrega, reentrega e prazos de guarda na agência.
- **Consulte tanto o EMS quanto seu correio local:** o feed global do EMS repassa marcos EDI padronizados, enquanto a página de rastreamento do correio de destino costuma trazer detalhes domésticos mais ricos, como links de pagamento aduaneiro, endereço da agência de retirada, janelas de entrega ou agendamento de reentrega.
- **Impostos aduaneiros e IVA de importação:** pacotes EMS internacionais estão sujeitos às regras alfandegárias do destino, IVA de importação, taxas de despacho postal e direitos aduaneiros (incluindo cobranças da UE sobre importações de fora da UE). Se o rastreamento pausar em `Presented to import customs` ou `Held at destination import office`, acompanhe carta oficial, e-mail ou aviso no portal do seu correio local. Veja [encomendas retidas na alfândega](guide:customs).

## Pacote EMS atrasado, parado ou desaparecido

- **Intervalo sem leituras entre exportação e importação:** despachos aéreos internacionais frequentemente passam vários dias sem leitura entre `Departed from export office` e `Arrived at destination import office`, especialmente em épocas de pico ou na fila de entrada alfandegária. Veja [por que o rastreamento para de atualizar](guide:tracking-not-updating).
- **Quem ajuda é seu correio local, não a UPU:** conforme declarado em [EMS Tracking](https://www.ems.post/en/global-network/tracking), a EMS Unit e a UPU não fornecem rastreamento por telefone nem intervêm em disputas de serviço entre operadores postais e clientes. Para um item EMS desaparecido, a [página de contatos](https://www.ems.post/en/about-us/contacts-0) do EMS direciona você ao atendimento ou central do EMS local, que pode responder dúvidas gerais, ajudar a encontrar seu código e localizar o item. Veja [encomendas perdidas](guide:lost-parcel), [encomendas danificadas](guide:damaged-parcel), [consta como entregue, mas não recebi](guide:delivered-not-received) e [devolvida ao remetente](guide:returned-to-sender).

## Atendimento EMS e diretório oficial de operadores

Como o serviço EMS de cada país é operado por seu correio nacional designado, [EMS Contact Us](https://www.ems.post/en/about-us/contacts-0) publica um diretório pesquisável de A a Z com páginas de atendimento e centrais telefônicas nacionais filtradas por região (África, Países Árabes, Ásia-Pacífico, Caribe, Europa, América Latina e América do Norte):

- **Encontre o telefone e atendimento do operador EMS local:** [ems.post/en/about-us/contacts-0](https://www.ems.post/en/about-us/contacts-0) e [ems.post/en/global-network/ems-operators](https://www.ems.post/en/global-network/ems-operators).
- **Rastreador público global:** [items.ems.post](https://items.ems.post/) (instruções em [ems.post/en/global-network/tracking](https://www.ems.post/en/global-network/tracking)).
- **Sem suporte telefônico central da UPU:** nem a EMS Unit nem a União Postal Universal resolvem consultas individuais de pacotes por telefone.

> Cuidado com mensagens de texto falsas afirmando que um "pacote EMS" está bloqueado até você pagar uma pequena taxa por um link desconhecido. Sempre verifique taxas alfandegárias diretamente no site oficial do operador postal do seu país usando seu código EMS de 13 caracteres. Veja [golpes de SMS de entrega](guide:delivery-scam-texts).

## Rastreie um pacote EMS com o Peek

Quando você insere um código S10 de 13 caracteres iniciado por `E` (`EA482917367JP` ou `EE739184627CN`, inventados) no [Peek](/), o Peek normalmente o encaminha primeiro ao operador postal de origem identificado pelas duas últimas letras (como [Japan Post](carrier:japan-post) ou [China Post](carrier:china-post)), pois o EMS não tem regra independente de detecção automática. Para consultar o rastreador global da **EMS** Cooperative, toque em "Trocar" ao adicionar ou em "Trocar transportadora" na tela da encomenda e selecione **EMS** (pesquisar "Express Mail Service" ou "EMS Post" também encontra). O Peek também reconhece diretamente como EMS links colados de `items.ems.post/api/publicTracking/track?itemId=`.

O Peek lê `items.ems.post` diretamente depois de confirmar que o código é um número S10 iniciado por `E` com dígito verificador válido, e exibe a etapa ("Recebida pela transportadora", "Em trânsito", "Na alfândega", "Saiu para entrega", "Tentativa de entrega", "Precisa de atenção", "Devolvida ao remetente", "Entregue"), o texto da leitura e a agência. O EMS envia horários de leitura sem fuso horário: o Peek interpreta cada leitura pelo fuso horário da respectiva agência (o de Tóquio para `TOKYO INTERNATIONAL`, o de Paris para `ROISSY CDG`), e uma leitura sem local pelo fuso da leitura vizinha, exibindo tudo no relógio do seu aparelho. A tabela do EMS não traz data prevista de entrega, peso, nome de quem assinou nem horário separado de entrega.

Enquanto você está com a encomenda aberta no Peek, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos; no dia em que o EMS mostra `Out for delivery`, a cada 2 minutos a partir das 6h no relógio do local da leitura mais recente, enquanto o rastreador EMS responder. Caso contrário, o Peek verifica de hora em hora. Depois de 12 horas apenas em "Etiqueta criada" ou "Recebida pela transportadora", ou dois dias sem novidades, verifica de hora em hora, e a cada 6 horas após sete dias em "Etiqueta criada". Quando o rastreador EMS não responde e o Peek acompanha o pacote só por serviços de rastreamento, verifica de hora em hora, a cada 3 horas após um dia sem movimento e até a cada 15 minutos no dia em que sai para entrega. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a leitura mais recente tem quatro dias e a encomenda continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek destaca o dia daquela leitura, como "Sem atualizações desde Seg 12 Out". Depois de "Etiqueta criada", a página da encomenda também mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana.", com o link "Pedir ajuda a EMS" para o diretório de contatos do EMS. Depois de três semanas sem nova leitura, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

Você pode escolher alertas para "Cada movimentação", "Etapas importantes" ou "Só a entrega". O Peek acompanha apenas atualizações de rastreamento e não pode fazer desembaraço aduaneiro, pagar taxas de importação nem entrar em contato com seu operador postal local por você.

## Perguntas sobre o rastreamento EMS

### Como é um código de rastreamento EMS válido?

Um código de rastreamento EMS é um código UPU S10 de 13 caracteres começando com `E`, uma segunda letra, 9 dígitos (terminando em um dígito verificador) e o código ISO de 2 letras do país de origem — por exemplo `EA482917367JP` ou `EE739184627CN` (inventados).

### Quem entrega meu pacote EMS no meu país?

Pacotes EMS são entregues pelo operador postal nacional designado do seu país (ou seu braço expresso), como [USPS](carrier:usps) nos Estados Unidos, [Royal Mail](carrier:royal-mail) / Parcelforce no Reino Unido, [La Poste](carrier:la-poste) na França, [Poste Italiane](carrier:poste-italiane) na Itália ou [Australia Post](carrier:australia-post) na Austrália.

### Por que meu pacote EMS parou de atualizar após `Departed from export office`?

Após `Departed from export office`, o pacote está em transporte aéreo internacional ou na fila de entrada do centro postal internacional do país de destino. O rastreamento recomeça assim que o correio de destino escaneia `Arrived at destination import office`.

### Com quem entro em contato se um pacote EMS estiver parado ou perdido?

A UPU e a EMS Unit não fornecem rastreamento por telefone nem intervêm em disputas entre correios e clientes. Use [ems.post/en/about-us/contacts-0](https://www.ems.post/en/about-us/contacts-0) para encontrar o atendimento ou central telefônica do EMS local, que pode ajudar a localizar seu item.

:::sources
- [EMS Cooperative: Official Website](https://www.ems.post/en) – visão geral da UPU Express Mail Service Cooperative e rede postal global
- [EMS Cooperative: Tracking Guide](https://www.ems.post/en/global-network/tracking) – formato S10 de 13 caracteres, isenção de intervenção da UPU/EMS Unit e política de ausência de rastreamento telefônico
- [EMS Cooperative: Global Operator Contacts](https://www.ems.post/en/about-us/contacts-0) – diretório A–Z de atendimento nacional EMS por região (URL de ajuda vinculada pelo Peek)
- [EMS Cooperative: Operators A–Z](https://www.ems.post/en/global-network/ems-operators) – rede de operadores postais nacionais designados
- [EMS Public Tracking Portal](https://items.ems.post/) – consulta pública global de rastreamento EMS
- [Universal Parcel Scraper: ems](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ems) – validação do dígito verificador S10 com prefixo `E`, regra de link `items.ems.post`, mapeamento de 18 status da EMS Cooperative e datação de cada leitura no fuso horário da respectiva agência
:::
