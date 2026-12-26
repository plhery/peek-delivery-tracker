---
title: Rastreamento BUFFALO: códigos BUFZA, alfândega e suporte
description: Rastreie encomendas BUFFALO da China à África do Sul: códigos BUFZA...YQ, taxas SARS, horários de entrega e contatos de suporte.
slug: buffalo-ex-tracking
published: 2026-11-26
updated: 2026-12-27
---

A **BUFFALO** (*BUFFALO International Logistics*, conhecida também como *Buffaloex* ou *Buffalo Express*) é uma transportadora de e-commerce internacional entre a China e a África em operação desde abril de 2017 ([buffaloex.com](https://www.buffaloex.com/)). Com sede em Xangai e filial africana em Joanesburgo, opera armazéns integrados de 35.000 m² (incluindo um armazém alfandegado de 6.500 m²) e frota própria de 300 veículos. A BUFFALO afirma ter sistemas integrados à alfândega e aos bancos da África do Sul e liderar o mercado de pequenos pacotes de e-commerce da China para a África do Sul. Você pode consultar um envio em [buffaloex.com/tracks.html](https://www.buffaloex.com/tracks.html) ou colar seu código `BUFZA` na caixa acima.

## Códigos de rastreamento BUFFALO (formato `BUFZA...YQ`)

Encomendas de e-commerce transportadas da China para a África do Sul pela BUFFALO levam um código de barras de 17 caracteres começando com `BUFZA` e terminando com `YQ`:

| Formato (inventado) | O que é |
| --- | --- |
| `BUFZA6482917305YQ` | Código padrão de 17 caracteres China–África do Sul da BUFFALO (`BUFZA` + 10 dígitos + `YQ`). |
| `BUFZA4SK73918BUYQ` | Variante de 17 caracteres no padrão `BUFZA...BU...YQ`. |

A página de contato da BUFFALO direciona códigos de pedido iniciados por `BUFEX-` para a ZA-BUFFALO. Se você perdeu seu código de rastreamento, o FAQ da BUFFALO orienta pedir ao fornecedor ou acessar sua conta BUFFALO. Veja [formatos de código de rastreamento](guide:tracking-number-formats).

## O que significam os status de rastreamento da BUFFALO

Segundo [Suporte BUFFALO](https://www.buffaloex.com/support.html) e o histórico da transportadora, as remessas passam pelo armazém na China, voo de exportação, pagamento de tributos aduaneiros sul-africanos, depósitos em Joanesburgo/regiões e entrega local:

| A BUFFALO diz | O que significa para você | O Peek mostra |
| --- | --- | --- |
| `Order Confirmed` | Pedido criado enquanto a encomenda ainda está com o fornecedor a caminho do armazém da BUFFALO na China. | "Etiqueta criada" |
| `Enter Warehouse` | O pacote chegou ao armazém da BUFFALO na China. | "Recebida pela transportadora" |
| `Out of Warehouse`, `Air Shipping`, `International Shipping` | Saiu do armazém na China e embarcou para a África do Sul por via aérea ou marítima. | "Em trânsito" |
| `Clearance`, `At Destination`, `Arrival at South Africa customs`, `Customs VAT and duty can be paid now, please pay in time`, `Tax Paid`, `Clearance finished` | Desembaraço de exportação na China enquanto aguarda voo, ou alfândega de importação na África do Sul; IVA e imposto de importação precisam ser pagos antes da liberação. | "Na alfândega" (`Clearance finished`: "Em trânsito") |
| `Inbound`, `AIR DC Received the parcel`, `BUFFALO Airport Warehouse received`, `Transit the parcel from AIRDC to JHBDC`, `JHB DC Received the parcel`, `Dispatching`, `WAYBILL IMPORTED`, `Transit to thirdparty Express`, `RETURNS` | Liberada pela alfândega e circulando pelos depósitos da BUFFALO no aeroporto (`AIR DC`) e Joanesburgo (`JHB DC`), repassada a uma transportadora parceira sul-africana ou retornando ao depósito entre rotas de entrega. | "Em trânsito" (`RETURNS`: "Tentativa de entrega") |
| `Driver Pick the Order`, `SCAN VEHICLE DEPARTURE` | Carregada com um motorista da BUFFALO ou parceiro local para entrega hoje. | "Saiu para entrega" |
| `Returned to BUFFALO warehouse[...]` | Recolhida de volta pelo depósito BUFFALO indicado entre colchetes após uma entrega não realizada pelo parceiro local; siga o SMS ou e-mail da BUFFALO ou contate o atendimento. | "Precisa de atenção" |
| `Client Received` | Entregue no seu endereço ou retirada em balcão. | "Entregue" |

## IVA/imposto aduaneiro sul-africano, horários e alterações de endereço

Conforme [Suporte BUFFALO](https://www.buffaloex.com/support.html) e [Sobre a BUFFALO](https://www.buffaloex.com/about.html):

- **IVA e imposto de importação:** quando aparecer `Customs VAT and duty can be paid now, please pay in time`, há IVA e imposto pendentes para liberação na alfândega sul-africana. Os vídeos da BUFFALO explicam o pagamento on-line ou por transferência bancária com envio de comprovante, e o formulário de atendimento recebe dúvidas sobre impostos, documento de identidade ou código de importador. Veja [encomendas retidas na alfândega](guide:customs).
- **Horário e prazo de entrega:** a BUFFALO entrega na África do Sul de **segunda a sábado, das 08:00 às 17:00** (sem entregas aos domingos nem feriados). Assim que o rastreamento indica trânsito, a BUFFALO estima entrega em **1–5 dias**, conforme o endereço.
- **Alteração de endereço, telefone ou valor aduaneiro:** pelo FAQ da BUFFALO, valor declarado, quantidade e código HS **não** podem ser alterados depois que o pacote entra no armazém doméstico de trânsito, e o endereço ou telefone de contato **não** podem ser mudados após a chegada à África do Sul.

## Encomenda BUFFALO atrasada, devolvida ao depósito ou extraviada

- **Rastreamento sem atualizar:** o FAQ da BUFFALO esclarece que o pacote segue em trânsito e ainda não alcançou o próximo ponto de controle; o atendimento pode dar mais detalhes. Veja [por que o rastreamento para de atualizar](guide:tracking-not-updating).
- **Registro noturno `RETURNS`:** em movimentações de parceiros locais repassadas por serviços de rastreamento, `RETURNS` já apareceu à noite, depois de um `SCAN VEHICLE DEPARTURE` do mesmo dia: o volume voltou ao depósito após a rota e saiu novamente na manhã seguinte. Já `Returned to BUFFALO warehouse[...]` ocorre após uma entrega não realizada e pede acompanhamento.
- **Marcada como `Client Received` sem recebimento:** a BUFFALO orienta verificar primeiro com familiares, vizinhos e portaria/segurança do condomínio e depois contatar o atendimento sul-africano (`support@buffaloex.com`). Veja [entregue mas não recebida](guide:delivered-not-received), [encomenda extraviada](guide:lost-parcel), [encomenda danificada](guide:damaged-parcel) e [devolvida ao remetente](guide:returned-to-sender).

## Atendimento e contatos da BUFFALO

Contatos oficiais publicados em [Contato BUFFALO](https://www.buffaloex.com/contact.html):

- **Atendimento África do Sul:** `support@buffaloex.com`, telefone `+27-10-510-9307`, WhatsApp `+27-67-758-6614`.
- **Atendimento China (e-mail e telefone):** `service@bufflogistics.com`, `+86-400-921-9066`.
- **Formulário on-line e FAQ de status:** [buffaloex.com/contact.html](https://www.buffaloex.com/contact.html) e [buffaloex.com/support.html](https://www.buffaloex.com/support.html).
- **Escritórios:** sede em Xangai (Room 301, Building A, Lane 1156, Shenbin South Road, Minhang District, Shanghai), escritório em Guangzhou (Room 401, Building 3, Site 5, Greenland Airport International Center, Huadu District, Guangzhou) e filial em Joanesburgo, África do Sul.

> Desconfie de SMS falsos imitando a alfândega sul-africana ou a BUFFALO com links parecidos. Confira sempre qualquer cobrança de IVA/imposto no seu rastreamento em [buffaloex.com/tracks.html](https://www.buffaloex.com/tracks.html) antes de pagar. Veja [golpes de entrega por SMS](guide:delivery-scam-texts).

## Acompanhe uma encomenda BUFFALO com o Peek

O [Peek](/) detecta BUFFALO automaticamente como única candidata quando você insere um código `BUFZA...YQ` de 17 caracteres (`BUFZA6482917305YQ` ou `BUFZA4SK73918BUYQ`, inventados) e também reconhece links colados de `buffaloex.com/tracks.html?order=`, `buffaloex.com/track.html?order=` e `buffaloex.com/express/record?order=`. Se precisar selecionar manualmente, toque em "Trocar" ao adicionar ou "Trocar transportadora" na tela da encomenda (buscar por "Buffaloex", "Buffalo Express" ou "BUFFALO International" também encontra).

O rastreador da BUFFALO só mostra uma encomenda com os últimos quatro dígitos do telefone do destinatário. Digite-os em "Últimos 4 dígitos do número de telefone" ao adicionar a encomenda, ou toque em "Adicionar os dígitos" na página dela: o Peek então lê o rastreador da BUFFALO e envia os dígitos só à BUFFALO. Sem eles, o Peek consulta serviços de rastreamento. Um `RETURNS` noturno aparece como "Tentativa de entrega", `SCAN VEHICLE DEPARTURE` aparece como "Saiu para entrega" e `Returned to BUFFALO warehouse[...]` aparece como "Precisa de atenção"; cada registro traz sua etapa ("Etiqueta criada", "Recebida pela transportadora", "Em trânsito", "Na alfândega", "Saiu para entrega", "Precisa de atenção", "Entregue").

Com os dígitos do telefone, enquanto a encomenda estiver aberta ou no dia da entrega com notificações ligadas, o Peek verifica o rastreador da BUFFALO até a cada 10 minutos, e até a cada 5 minutos a partir das 06:00 (horário da África do Sul) no dia em que ela sai para entrega; fora disso, de hora em hora. Só por serviços de rastreamento, verifica de hora em hora, a cada 3 horas após um dia sem nova movimentação e até a cada 15 minutos no dia em que a encomenda sai para entrega. Após sete dias sem novidades em "Etiqueta criada", verifica a cada 6 horas. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a movimentação mais recente completa quatro dias e a encomenda continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek sinaliza com a data desse registro, como "Sem atualizações desde seg 12 out". Depois de "Etiqueta criada", a página também mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana.", com um link "Pedir ajuda a BUFFALO" para a página de contato da BUFFALO. Após três semanas sem novidade, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

Você pode escolher alertas para "Cada movimentação", "Etapas importantes" ou "Só a entrega". O Peek apenas acompanha o rastreamento e não paga taxas aduaneiras da SARS, não envia códigos de importador nem contata a BUFFALO por você.

## Perguntas sobre o rastreamento da BUFFALO

### Como é um código de rastreamento da BUFFALO?

Os códigos da BUFFALO da China para a África do Sul têm 17 caracteres, começando com `BUFZA` e terminando com `YQ` — por exemplo `BUFZA6482917305YQ` ou `BUFZA4SK73918BUYQ` (inventados).

### Quando a BUFFALO faz entregas na África do Sul?

Segundo [buffaloex.com/support.html](https://www.buffaloex.com/support.html), a BUFFALO entrega de segunda a sábado, das **08:00 às 17:00** (exceto domingos e feriados), com estimativa de **1–5 dias** assim que o rastreamento indica trânsito.

### Por que minha encomenda BUFFALO está parada na alfândega da África do Sul?

Se o rastreamento mostrar `Customs VAT and duty can be paid now, please pay in time`, é necessário quitar o IVA e o imposto de importação antes da liberação pela alfândega. O formulário da BUFFALO esclarece dúvidas sobre pagamento, identidade e código de importador.

### Como entro em contato com o suporte da BUFFALO na África do Sul?

Envie e-mail para `support@buffaloex.com` com seu número `BUFZA...YQ` ou preencha o formulário em [buffaloex.com/contact.html](https://www.buffaloex.com/contact.html) (linha na China `+86-400-921-9066`).

:::sources
- [BUFFALO International Logistics: Official Website](https://www.buffaloex.com/) – rede de logística internacional da China para a África
- [BUFFALO: About Us](https://www.buffaloex.com/about.html) – em operação desde abril de 2017, sede em Xangai, filial em Joanesburgo, 35.000 m² de armazéns (6.500 m² alfandegados), 300 veículos, integração com alfândega e bancos
- [BUFFALO: Support & Tracking FAQ](https://www.buffaloex.com/support.html) – significado oficial dos status (de `Order Confirmed` a `Client Received`), entregas de segunda a sábado das 08:00 às 17:00, trânsito de 1–5 dias e prazos para alterar o endereço
- [BUFFALO: Contact Us](https://www.buffaloex.com/contact.html) – `support@buffaloex.com`, `service@bufflogistics.com`, `+86-400-921-9066` e endereços de escritórios e armazéns (link de ajuda usado pelo Peek)
- [BUFFALO: Parcel Tracker](https://www.buffaloex.com/tracks.html) – página oficial de rastreamento
- [Universal Parcel Scraper: buffalo-ex](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/buffalo-ex) – regra de reconhecimento de `BUFZA...YQ`, regras de links de `buffaloex.com`, catálogo de status (`RETURNS`, `SCAN VEHICLE DEPARTURE`, `Returned to BUFFALO warehouse`), rastreador da BUFFALO com os dígitos do telefone, serviços de rastreamento e link de ajuda
:::
