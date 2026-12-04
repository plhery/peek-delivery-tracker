---
title: Rastreio Mandaê (Rastreaê): código, status e ajuda
description: Rastreio Mandaê (Nuvem Envio / Rastreaê) no Brasil: como consultar o código, significado de cada status em português, entregas parceiras e suporte.
slug: rastreio-mandae
published: 2026-11-28
updated: 2026-11-28
---

Faça o rastreio da sua encomenda **Mandaê (Nuvem Envio / Rastreaê)** no Brasil colando o código de rastreamento ou o link do `rastreae.com.br` no campo acima. Fundada em 2014 e parte do grupo **Nuvemshop** desde 2021, a Mandaê Serviços de Consultoria em Logística LTDA coleta pedidos em mais de 1.000 cidades com centros de cross-docking em São Paulo e Minas Gerais e entrega em mais de 5.500 municípios brasileiros selecionando transportadoras parceiras — incluindo [Correios](carrier:correios-br) e [Jadlog](carrier:jadlog) pelo Nuvem Envio. Você pode consultar seu pedido no **Rastreaê** em [rastreae.com.br/busca](https://rastreae.com.br/busca) ou acompanhar automaticamente pelo Peek.

## Código de rastreio Mandaê: formato e onde encontrar

O rastreador Rastreaê aceita códigos alfanuméricos de 6 a 40 caracteres — tanto o código próprio da Mandaê (geralmente letras da loja seguidas de números, ou uma sequência numérica) quanto o código da transportadora parceira que realiza a entrega. Com exemplos inventados:

| O que colar | O que é |
| --- | --- |
| `MND48291736` | Código alfanumérico da Mandaê (6 a 40 letras e números). Como os códigos variam conforme a loja e a parceira, o Peek não atribui códigos soltos automaticamente à Mandaê — toque em "Trocar" e escolha Mandaê, ou cole o link completo do Rastreaê. |
| `https://rastreae.com.br/resultado/MND48291736` | Link completo do Rastreaê (links antigos `app.mandae.com.br/rastreamento/…` também funcionam): o Peek seleciona a Mandaê na hora e extrai o código automaticamente. |

Espaços, hífens e letras minúsculas não importam ao colar o código no Peek.

**Onde encontrar o código.** A loja online (muitas vezes uma loja Nuvemshop com Nuvem Envio) envia o link do Rastreaê ou o código de rastreio por e-mail ou na página do pedido assim que o envio é gerado. Se você consultar usando o código da transportadora parceira, o sistema da Mandaê retorna também o código próprio da encomenda. Veja [como encontrar o número de rastreio](guide:find-tracking-number) e [formatos de número de rastreio](guide:tracking-number-formats) (em português de Portugal).

## O que significam os status da Mandaê / Rastreaê

O Rastreaê mostra títulos curtos em português (`descricao`) junto com a situação geral da encomenda (`situacaoEncomenda`). O Peek mantém os títulos originais da Mandaê e resume cada passo na etapa correspondente:

| A Mandaê / Rastreaê mostra | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `Nova` / `Aguardando postagem` | Encomenda cadastrada na Mandaê, aguardando coleta na loja ou postagem. | "Etiqueta criada" |
| `Recebida na Mandaê` / `Coletada` | Coletada na loja ou recebida no centro de cross-docking da Mandaê. | "Recebida pela transportadora" |
| `Encomenda encaminhada` / `Enviada` | Postada e entregue à transportadora parceira escolhida (no site do Rastreaê, o texto complementar informa o nome da parceira e o código dela). | "Em trânsito" |
| `Encomenda processada` | Processada em uma unidade da transportadora parceira. | "Em trânsito" |
| `Recebida na unidade da transportadora` / `Encomenda recebida na unidade da transportadora` | Chegou ao centro de distribuição ou unidade da transportadora parceira. | "Em trânsito" |
| `Encomenda em rota` | Em transferência entre unidades de distribuição rumo à sua região. | "Em trânsito" |
| `Encomenda em rota final` | Saiu na rota final de entrega para o seu endereço hoje. | "Saiu para entrega" |
| `Aguardando retirada` | Disponível aguardando retirada pelo destinatário. | "Pronta para retirada" |
| `Entrega realizada` / `Entregue` | Entregue no endereço informado. | "Entregue" |
| `Devolvida` / `Devolvida para remetente` | Devolvida ao remetente (loja). | "Devolvida ao remetente" |
| `Em devolução` / `Não coletada` / `Extraviada` / `Cancelada` / `Bloqueada` | Ocorrência na entrega — processo de devolução, não coletada, extraviada, cancelada ou bloqueada. Fale com a loja. | "Precisa de atenção" |

Situações finais, de retirada ou de ocorrência (`Entregue`, `Aguardando retirada`, `Devolvida`, `Devolvida para remetente`, `Em devolução`, `Não coletada`, `Extraviada`, `Cancelada`, `Bloqueada`) prevalecem mesmo quando nenhuma movimentação traz essa etapa; situações iniciais (`Nova`, `Aguardando postagem`, `Coletada`, `Enviada`) só definem a etapa quando nenhuma movimentação se encaixa em uma fase, e situações genéricas (`Pendente`, `Em Processamento`, `Expirada`) deixam a etapa para o histórico de movimentações.

**Horários.** A API do Rastreaê envia data e hora com fuso horário explícito (horário do Brasil), que o Peek exibe corretamente no horário do seu aparelho.

## Como funcionam a Mandaê e o Nuvem Envio

Segundo as páginas [Home](https://www.mandae.com.br/), [A Mandaê](https://www.mandae.com.br/a-mandae/) e [Serviços](https://www.mandae.com.br/servicos/) da Mandaê:

- **Hub multitransportadoras:** Fundada em 2014 e parte do grupo Nuvemshop desde 2021, a Mandaê realiza mais de **7 milhões de entregas por ano** (mais de 12.000 encomendas processadas por hora) com cobertura em mais de **5.500 cidades do Brasil** a partir de centros de cross-docking em **São Paulo e Minas Gerais**, usando algoritmos para selecionar a transportadora parceira com melhor prazo e custo para cada destino.
- **Modalidades Nuvem Envio:** Para lojas Nuvemshop, a Mandaê oferece **Nuvem Envio Correios** (postagem nas agências dos [Correios](carrier:correios-br)), **Nuvem Envio Com Coleta** (coleta em São Paulo e Minas Gerais roteirizada entre transportadoras parceiras) e **Nuvem Envio Jadlog** (envio expresso ou econômico com a [Jadlog](carrier:jadlog)).
- **Rastreamento Rastreaê:** Todos os envios ficam disponíveis em [rastreae.com.br](https://rastreae.com.br/), que usa inteligência artificial para prever a chegada das remessas e avisar sobre possíveis atrasos.

## Encomenda Mandaê parada, atrasada ou não recebida

- **Pedido cadastrado sem movimentações.** Se a encomenda aparece como `Nova` ou `Aguardando postagem` sem movimentações, a Mandaê ainda não registrou coleta nem postagem pela loja. Volte a consultar depois ou confirme o envio com a loja.
- **Dias sem atualização após `Encomenda encaminhada` ou `Encomenda em rota`.** Veja o guia sobre [rastreio que não atualiza](guide:tracking-not-updating) (em português de Portugal).
- **Status `Entrega realizada` sem receber, extravio (`Extraviada`), devolução ou bloqueio.** Verifique antes com vizinhos, familiares ou na portaria do prédio e entre em contato diretamente com a **loja onde você comprou** — o atendimento da Mandaê é voltado às lojas contratantes. Veja [entregue mas não recebido](guide:delivered-not-received), [encomenda danificada](guide:damaged-parcel), [encomenda perdida](guide:lost-parcel) e [devolvida ao remetente](guide:returned-to-sender) (em português de Portugal).

## Contato e atendimento da Mandaê

Consultado em 28 de novembro de 2026, o [site oficial da Mandaê](https://www.mandae.com.br/) (`Mandaê Serviços de Consultoria em Logística LTDA`, CNPJ `19.782.476/0001-50`) atende clientes lojistas por tickets e chat na área do cliente (`app.mandae.com.br/login`) e não divulga telefone público de SAC para destinatários finais:

- **Rastreamento para destinatários:** [rastreae.com.br/busca](https://rastreae.com.br/busca) — digite o código Mandaê ou o código da transportadora parceira para consultar o status e ver qual transportadora recebeu o pedido.
- **Problemas na entrega (atraso, endereço errado, devolução ou reembolso):** Fale diretamente com a **loja virtual** onde a compra foi feita para que o lojista abra um ticket de suporte junto à Mandaê.

## Rastrear uma encomenda Mandaê com o Peek

- **Com link do Rastreaê ou da Mandaê:** Cole o link `rastreae.com.br/resultado/…` ou `app.mandae.com.br/rastreamento/…` no [Peek](/). O Peek seleciona Mandaê automaticamente e extrai o código de rastreio.
- **Com apenas o código:** Cole o código (por exemplo `MND48291736`, inventado). Como os códigos da Mandaê não têm prefixo fixo único, o Peek não consulta nenhuma transportadora pelo código nem fixa a Mandaê automaticamente ("O Peek consulta depois que você adicionar.") — toque em "Trocar" (ou em "Trocar transportadora" na tela da encomenda) e selecione Mandaê.

O Peek consulta o Rastreaê diretamente em uma sessão de navegador e mostra a etapa ("Etiqueta criada", "Recebida pela transportadora", "Em trânsito", "Saiu para entrega", "Pronta para retirada", "Entregue", "Precisa de atenção", "Devolvida ao remetente"), os títulos originais em português com horário exato, a data prevista informada pela loja (`dataChegadaVendida`) enquanto a encomenda não foi entregue e o código próprio da Mandaê caso você tenha consultado pelo código da transportadora parceira. O Peek não mostra as frases complementares ao lado de cada título, a barra de etapas nem o nome da transportadora parceira — toque em "Abrir o site de Mandaê" para abrir seu pedido diretamente no `rastreae.com.br` quando quiser ver qual transportadora parceira assumiu a entrega.

Enquanto a Mandaê ainda não mostrar registros para o seu código, o Peek exibe "Aguardando Mandaê" e continua consultando; se após dois dias não houver resultado, mostra "Confira o código de rastreamento". Como as consultas à Mandaê usam navegador, o Peek consulta até a cada 10 minutos enquanto você mantém o pacote aberto ou no dia da entrega com alertas ligados (a cada 5 minutos quando saiu para entrega hoje, a partir das 6h no horário da transportadora, enquanto o próprio rastreador da Mandaê responder) e de hora em hora nos demais casos. Após dois dias sem novidades (12 horas enquanto a encomenda ainda mostrar "Etiqueta criada" ou "Recebida pela transportadora"), o Peek verifica de hora em hora, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Só por serviços de rastreamento, verifica de hora em hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos no dia da entrega. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Se uma encomenda em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito" ficar quatro dias sem nova movimentação, o Peek destaca a última data — por exemplo "Sem atualizações desde seg 12 out" — e mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana." Passadas mais de três semanas sem novidades, aparece "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor." Uma remessa que ainda está em "Etiqueta criada" não recebe nenhuma das duas notas: o Peek diz "O remetente ainda não entregou a encomenda a Mandaê."

Você pode escolher avisos para "Cada movimentação", "Etapas importantes" ou "Só a entrega". O Peek apenas acompanha o rastreio e não pode alterar o endereço de entrega nem abrir chamados na Mandaê.

## Perguntas sobre o rastreio Mandaê

### O que é a Mandaê (e o que é o Rastreaê)?

A Mandaê é uma plataforma brasileira de logística para e-commerce (parte do grupo Nuvemshop desde 2021) que coleta pedidos de lojas virtuais e os distribui por transportadoras parceiras para mais de 5.500 cidades do Brasil. O **Rastreaê** (`rastreae.com.br`) é o site de rastreamento da Mandaê.

### Qual transportadora faz a entrega final da Mandaê?

A Mandaê opera centros de cross-docking em São Paulo e Minas Gerais e escolhe a transportadora parceira com melhor prazo e custo para cada envio — incluindo Correios, Jadlog e transportadoras regionais. Quando aparece `Encomenda encaminhada` no `rastreae.com.br`, o texto detalhado informa o nome da parceira e o código dela.

### Qual a diferença entre `Encomenda em rota` e `Encomenda em rota final`?

`Encomenda em rota` significa que o pacote está em transferência entre unidades de distribuição ("Em trânsito"). Já `Encomenda em rota final` significa que saiu para entrega no seu endereço hoje ("Saiu para entrega").

### Posso rastrear um envio Mandaê usando o código da transportadora parceira?

Sim — tanto o Rastreaê quanto o Peek aceitam o código próprio da Mandaê ou o código da transportadora parceira e retornam o histórico completo e o código principal do pedido.

### Como falar com a Mandaê se minha encomenda atrasar ou extraviar?

O suporte da Mandaê (por tickets e chat) é exclusivo para as lojas contratantes, sem telefone público de SAC para destinatários no site. Entre em contato com a **loja onde você comprou** para que o lojista acione a Mandaê.

:::sources
- [Mandaê: Home](https://www.mandae.com.br/) – roteamento algorítmico multitransportadoras, +7 milhões de entregas/ano, +5.500 cidades, +1.000 cidades de coleta, cross-docking em SP e MG, Rastreaê, atendimento a lojistas por tickets/chat, CNPJ `19.782.476/0001-50`
- [Mandaê: A Mandaê](https://www.mandae.com.br/a-mandae/) – fundada em 2014, grupo Nuvemshop (2021), lançamento do Nuvem Envio (2022), ampliação de cross-docking em SP e MG
- [Mandaê: Serviços](https://www.mandae.com.br/servicos/) – Mandaê, Nuvem Envio Correios, Nuvem Envio Com Coleta e Nuvem Envio Jadlog
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – adaptador com navegador (`browser: true`), sem `detectionRules` fixas, códigos alfanuméricos de 6–40 caracteres (próprio ou parceira), regras de link `rastreae.com.br/resultado/` e `app.mandae.com.br/rastreamento/`, títulos em português (`descricao`), situações (`situacaoEncomenda`), previsão (`dataChegadaVendida`) e fusos horários explícitos
:::
