---
title: Seguimento YYpost: códigos YY…CN, estados e entrega
description: Segue uma encomenda YYpost (远邮) da China para Portugal: formato YY…CN (UPU S10), significado dos estados, alfândega UE, garantia em Portugal e ajuda.
slug: seguimento-yypost
published: 2026-12-22
updated: 2026-12-22
---

A **YYpost** (`深圳市远邮国际物流有限公司`, Shenzhen Yuanyou International Logistics) é uma transportadora transfronteiriça de Shenzhen que envia encomendas da China para a Europa — destacando Reino Unido, França, Alemanha, Itália, Espanha, **Portugal**, Países Baixos, Bélgica e países nórdicos (Suécia, Dinamarca, Noruega, Finlândia) — por linhas próprias e redes postais como [PostNL](carrier:postnl), [Swiss Post](carrier:swiss-post), [Australia Post](carrier:australia-post), [Singapore Post](carrier:singapore-post) e [China Post](carrier:china-post) (ePacket, EMS, ETK). Cola o código `YY…CN` acima no [Peek](/) ou consulta `www.yypostal.com/track.html`. Sem código? Vê [como encontrar um número de seguimento](guide:find-tracking-number).

## Como é um número de seguimento YYpost

Os códigos YYpost seguem o padrão postal UPU S10 de 13 caracteres (`YY`, nove dígitos com dígito de controlo e `CN`). Exemplos inventados:

:::anatomy YY 48291736 7 CN
- YY | Prefixo YYpost
- 48291736 | Série de oito dígitos
- 7 | Dígito de controlo UPU S10
- CN | Origem (China)
:::

| Número ou ligação (inventado) | O que é |
| --- | --- |
| `YY482917367CN` | `YY` + 9 dígitos (controlo válido) + `CN`: detetado de imediato. |
| `YY482917360CN` | Dígito de controlo errado (`0` em vez de `7`): verifica o código. |
| `http://www.yypostal.com/track.html?c=YY482917367CN` | Ligação YYpost: o Peek extrai o número e escolhe a YYpost. |

Espaços, hífenes e minúsculas são ignorados. O código vem no e-mail do vendedor. Vê [formatos de números](guide:tracking-number-formats).

## O que significam os estados da YYpost

O seguimento YYpost mostra linhas em inglês desde Shenzhen, exportação, voo via Hong Kong e alfândega até leituras de parceiros locais ([GOFO](carrier:gofo), [iMile](carrier:imile), [EcoScooting](carrier:ecoscooting)):

| A YYpost mostra | Significado | O Peek mostra |
| --- | --- | --- |
| `Has been put into storage` | Primeira leitura física em Shenzhen. | «Aceite pela transportadora» |
| `create, Shipment order created` | Registo do parceiro local (não recua o estado se já há leituras). | «Etiqueta criada» só se isolado |
| `Has left the warehouse`, `Export customs clearance completed`, `Handover to airline`, `Flight departure`, `Flight arrival` | Saída de Shenzhen, exportação e voo internacional. | «Em trânsito» |
| `Import clearance start`, `Waiting for import clearance` | Em desalfandegamento ou a aguardar controlo. | «Na alfândega» |
| `Import customs clearance completed`, `Shipment been picked up by the destination partner`, `Package departed from sorting center` | Desalfandegada e em trânsito no parceiro local. | «Em trânsito» |
| `Out of delivery` | Em distribuição local (na [EcoScooting](carrier:ecoscooting), a 1.ª linha conta como «Em trânsito»). | «Em distribuição» |
| `Delivery Exception, …` / `Delivery Failed, …` | Tentativa falhada do estafeta local. | «Tentativa de entrega» |
| `Address Corrected` | Morada corrigida; volta a circular. | «Em trânsito» |
| `Delivered` | Entregue. | «Entregue» |

Um aviso da iMile com dia marcado mantém a fase anterior. **Horários:** a YYpost devolve horas locais sem fuso; o Peek calcula o fuso pelo local (ou leituras vizinhas / país de destino / Pequim) e mostra na tua hora; linhas EcoScooting sem código nem local usam hora de Madrid.

## Entrega em Portugal, alfândega da UE e direitos

**Quem entrega em Portugal.** O site YYpost não indica uma transportadora única para Portugal. Quando a YYpost devolve um código de parceiro reconhecido — por exemplo `CNPRT` (Cainiao em Portugal), [EcoScooting](carrier:ecoscooting), [iMile](carrier:imile), [GOFO](carrier:gofo) ou [PostNL](carrier:postnl) — o Peek consulta esse parceiro; sem número (ou com código postal S10), consulta os correios do destino (como os [CTT](carrier:ctt) em Portugal). Em ambos os casos, o Peek só muda para essa transportadora quando ela mostra uma leitura pelo menos tão recente como a última da YYpost e se o Peek puder ler o seu seguimento, mantendo o histórico YYpost.

**Alfândega e IVA na UE.** Nas compras online fora da UE aplicam-se sobre o IVA um direito aduaneiro temporário de **3 € por «adição de mercadorias»** até 150 € (de 1 de julho de 2026 até 1 de julho de 2028, mesmo com IOSS) e a taxa UE (*Union handling fee*) de **2 € por artigo**, independentemente do valor (desde 1 de novembro de 2026). Segundo o *Your Europe*, «adição de mercadorias» agrupa mesmo código e país de origem (duas t-shirts = 3 €; t-shirt e calças = 6 €), cobrados pelo vendedor ou transportadora. Vê [alfândega](guide:customs) e [encomendas da China](guide:tracking-from-china).

## Encomenda YYpost parada, atrasada, perdida ou danificada

**Parada ou sem atualização.** Confirma os nove dígitos entre `YY` e `CN`. Pausas de dias após voo ou alfândega são normais ([seguimento parado](guide:tracking-not-updating)). Em `Delivery Exception`, contacta o vendedor e, havendo código local, o estafeta.

**Atraso, extravio ou «Entregue» sem encomenda.** Contacta primeiro o **vendedor ou plataforma** (`yypostal.com` não publica telefone nem e-mail verificado para destinatários). Segundo o *Your Europe*, na UE o vendedor deve entregar em **30 dias** após a compra (salvo outro acordo); em atraso, dá um prazo suplementar razoável e depois podes rescindir com reembolso rápido (sem prazo extra se recusar ou se a data era crucial e avisada antes). O vendedor responde por danos até à receção e tem de provar a entrega.

**Garantia de 3 anos em Portugal.** Segundo o [gov.pt](https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal) (Decreto-Lei n.º 84/2021), bens móveis comprados a profissionais têm garantia legal de **3 anos** a partir da entrega (presunção do defeito nos primeiros 2 anos; no 3.º ano o comprador prova-o; reparação ou substituição gratuita, em regra até 30 dias, ou redução/resolução; usados podem baixar para 18 meses por acordo, mas não recondicionados; excluem-se mau uso, defeitos aceites antes e vendas entre particulares). Vê [entregue mas não recebida](guide:delivered-not-received), [danificada](guide:damaged-parcel), [perdida](guide:lost-parcel) e [devolvida](guide:returned-to-sender).

## Seguir YYpost com o Peek

Cola `YY482917367CN` (inventado) ou a ligação `yypostal.com/track.html?c=…` no [Peek](/): a YYpost é detetada automaticamente. Também podes selecioná-la manualmente em «Alterar» durante a adição (ou «Alterar transportadora» mais tarde, procurando `Yuanyou` ou `远邮`).

O Peek consulta a YYpost diretamente e mostra o estado atual, até 100 leituras com locais no teu fuso horário, o país de destino e o código do parceiro local quando reconhecido; omite referências do vendedor, ligações POD, peso, nome do serviço e data prevista de entrega porque o sistema da YYpost não os fornece. «Abrir o site de YYpost» abre a encomenda em `yypostal.com/track.html`. Podes escolher alertas para cada leitura, passos importantes ou apenas entrega. O Peek não altera moradas nem contacta o vendedor.

## Perguntas frequentes sobre a YYpost

### O que é a YYpost?

É a **Shenzhen Yuanyou International Logistics Co., Ltd.** (`深圳市远邮国际物流有限公司`), operadora chinesa de pequenas encomendas e canais postais para a Europa (incluindo Portugal) e outros destinos.

### Quem entrega uma encomenda YYpost em Portugal?

O site da YYpost não nomeia uma transportadora fixa para Portugal. Quando o registo da YYpost inclui um número reconhecido (como um código `CNPRT` ou parceiro local), ou através dos [CTT](carrier:ctt) quando não há número de parceiro, o Peek só acompanha a encomenda nessa transportadora quando ela regista uma leitura recente e se o Peek conseguir lê-la. Caso contrário, confirma com o vendedor.

### Porque é que o seguimento voltou a `create, Shipment order created`?

O parceiro local cria muitas vezes o registo após o envio em Shenzhen. O Peek ignora essa linha na fase para o estado não recuar.

### Como contacto a YYpost sobre uma encomenda perdida?

A YYpost não publica apoio ao destinatário no site público. Contacta a loja ou plataforma onde compraste.

:::sources
- [YYpost: Início](http://www.yypostal.com/) – razão social `深圳市远邮国际物流有限公司`, países (incl. Portugal), canais postais
- [YYpost: Seguimento](http://www.yypostal.com/track.html) – página oficial de seguimento
- [YYpost: Contactos](http://www.yypostal.com/aboutus/relation) – sem contactos verificados para destinatários
- [Comissão Europeia: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € (≤ 150 €, até 1 de julho de 2028) e 2 € (desde 1 de novembro de 2026)
- [Comissão Europeia: Guidance PDF](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € qualquer valor; 3 € com IOSS
- [Your Europe: Envio](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pt.htm) – 30 dias, prazo suplementar, exceções, danos, 3 € por adição
- [Your Europe: FAQ Envio](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_pt.htm) – prova de entrega
- [gov.pt: Garantia em Portugal](https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal) – 3 anos, presunção 2 anos, usados 18 meses, exclusões
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `^YY\d{9}CN$` S10, ligação, estados, relógios locais, parceiros e CTT
:::
