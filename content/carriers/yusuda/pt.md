---
title: Seguimento Yusuda: códigos SYD…YQ, prazos e entrega
description: Segue uma encomenda Yusuda da China para Portugal: códigos SYD…YQ e XM, prazos indicativos, alfândega UE, etapas pré-escritas e contactos.
slug: seguimento-yusuda
published: 2026-12-22
updated: 2026-12-22
---

A Yusuda — oficialmente Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`, também designada YUSUDA Global Logistics e `裕速达`) — é uma transitária de Guangzhou (China). Envia encomendas de comércio eletrónico para a Europa (incluindo Alemanha, França, Itália, Espanha, Países Baixos e Reino Unido), Estados Unidos e Canadá, entregando-as a uma rede local após o desalfandegamento. Cola o teu código `SYD…YQ` ou referência `XM` acima, ou pesquisa-o na página inicial da Yusuda (`www.ysdhy.cn`). Ainda sem código? Consulta [como encontrar o número de seguimento](guide:find-tracking-number).

## Como é um código de seguimento Yusuda

As guias da Yusuda têm 15 caracteres: `SYD`, dez dígitos e `YQ`. A Yusuda também utiliza referências `XM` de 13 caracteres: `XM`, um dígito, quatro letras ou dígitos (com pelo menos uma letra) e seis dígitos finais.

| Formato | Exemplo inventado | O que é |
| --- | --- | --- |
| `SYD` + 10 dígitos + `YQ` | `SYD4829173605YQ` | Guia internacional Yusuda de 15 caracteres. |
| `XM` + 1 dígito + 4 letras ou dígitos (pelo menos uma letra) + 6 dígitos | `XM4A9K2738194` | Referência Yusuda de 13 caracteres. |
| `SYD` + 9 dígitos + `YQ` | `SYD482917360YQ` | Demasiado curto: falta um dígito entre `SYD` e `YQ`. |

Se os quatro caracteres após `XM` e o primeiro dígito forem apenas números (`XM41234738194`, inventado), esse formato pertence antes à [La Poste / Colissimo](carrier:la-poste) e não à Yusuda. O Peek ignora espaços, pontos e hífenes.

Quando o vendedor opta por um canal postal através da Yusuda — China Post EUB, EMS ou E-Express — recebes um código postal de 13 caracteres terminado em `CN`, da [China Post](carrier:china-post) ou da [EMS](carrier:ems). Após a alfândega no país de destino, uma encomenda `SYD…YQ` passa para uma transportadora local com um segundo código. Vê também [formatos de números de seguimento](guide:tracking-number-formats).

## O que significam os estados da Yusuda

A Yusuda assegura a recolha em Guangzhou, pesagem e triagem em armazém, exportação, transporte aéreo, desalfandegamento na importação e entrega à rede local. Como o site da Yusuda não publica uma lista de descrições de estados, o Peek agrupa as leituras nestas etapas:

| Etapa no Peek | O que acontece |
| --- | --- |
| «Etiqueta criada» | Guia registada; a Yusuda ainda não leu a encomenda no armazém em Guangzhou. |
| «Aceite pela transportadora» | Recebida, pesada e triada no armazém de origem da Yusuda. |
| «Em trânsito» | Exportada da China, em voo ou entre centros de triagem. |
| «Na alfândega» | Controlo aduaneiro no destino (declaração, IVA ou direitos). |
| «Em distribuição» | Em rota com o estafeta local para entrega hoje. |
| «Pronta para levantamento» | Disponível em estação postal, ponto de recolha ou cacifo do operador local. |
| «Tentativa de entrega» | O estafeta local não conseguiu efetuar a entrega. |
| «Precisa de atenção» | Incidente, morada incompleta ou retenção aduaneira. |
| «Entregue» | Entregue pela rede de distribuição local. |
| «Devolvida ao remetente» | Em devolução após falha de entrega ou de desalfandegamento. |

**Etapas escritas antecipadamente.** O rastreio da Yusuda usa a mesma plataforma da [GZYL](carrier:gzyl), onde todo o trajeto — incluindo a entrega — pode ser gerado de antemão antes de qualquer movimento real. Essas linhas são um calendário previsto e não leituras físicas: mesmo um «Delivered» escrito antecipadamente não prova que recebeste a encomenda. O Peek separa-as das leituras reais para que não alterem o estado.

## Linhas Yusuda e prazos indicativos

Na sua página de serviços em `ysdhy.cn`, a Yusuda apresenta médias indicativas desde a saída de armazém até à entrega, excluindo inspeções aduaneiras, feriados e meteorologia:

| Canal | Peso máximo | Prazo indicativo | Detalhes publicados |
| --- | --- | --- | --- |
| Linha Europa (`欧洲专线小包`) | 0,05–2 kg | 8–14 dias úteis (Europa Ocidental) | Mais de 20 países europeus (incluindo Alemanha, França, Itália, Espanha, Países Baixos, Reino Unido); apoio IVA / IOSS; entrega local |
| Linha EUA (`美国专线小包`) | 0,05–2 kg | 7–12 dias úteis | Voo direto de Guangzhou para os principais aeroportos dos EUA; entrega local |
| Linha Canadá (`加拿大专线小包`) | 0,05–2 kg | 9–15 dias úteis | Declarações para a CBSA (agência fronteiriça canadiana); entrega local |
| China Post EUB (`中邮EUB`) | Até 2 kg (lado ≤ 60 cm) | 10–20 dias úteis | Pequeno pacote registado económico (200+ destinos) |
| China Post EMS (`中邮EMS`) | Até 30 kg | 5–10 dias úteis (principais países desenvolvidos) | Desalfandegamento prioritário na rede postal (200+ destinos) |
| China Post E-Express (`中邮E特快`) | Até 2 kg | 6–12 dias úteis | Serviço postal com prazo mais definido (Europa, América do Norte, Ásia-Pacífico) |

## Entrega em Portugal e alfândega na União Europeia

Após o desalfandegamento, a página de serviços da Yusuda indica a entrega através de uma rede local no país de destino, sem nomear uma transportadora específica para Portugal. Assim que o seguimento da Yusuda indica esse parceiro e o respetivo número local, o Peek mostra-os; o Peek acompanha a encomenda nessa transportadora apenas depois de esta a ler, e se o Peek conseguir ler o seu rastreio. Avisos, novas tentativas e prazos de levantamento dependem depois desse operador local.

**Alfândega e IVA em Portugal.** Nas compras online fora da UE acrescem ao IVA dois encargos europeus: um direito aduaneiro temporário de 3 € por «adição de mercadorias» em encomendas até 150 € (em vigor de 1 de julho de 2026 até 1 de julho de 2028) e a taxa europeia de manuseamento de 2 € por artigo (desde 1 de novembro de 2026). Segundo o *Your Europe*, uma «adição de mercadorias» agrupa produtos com o mesmo código de mercadorias e o mesmo país de origem (duas t-shirts pagam 3 €, mas uma t-shirt e umas calças contam como duas adições, totalizando 6 €), cabendo ao vendedor ou à transportadora cobrar o direito de 3 €. Confirma na fatura se o IVA (IOSS) e os direitos já foram cobrados no pagamento. Consulta [encomendas na alfândega](guide:customs) e [seguir encomendas da China](guide:tracking-from-china).

## Encomenda Yusuda parada, atrasada, perdida ou marcada como entregue

**Sem leituras no início.** Segundo as FAQ da página de serviços da Yusuda, a primeira leitura surge habitualmente **24 a 48 horas** após a saída de armazém; se passarem **72 horas** sem dados, pede ao vendedor que confirme junto do seu consultor na Yusuda.

**Pausa a meio do percurso.** Vários dias sem atualizações são comuns durante o voo, a alfândega ou a transferência para a transportadora local. Consulta [por que o seguimento deixa de atualizar](guide:tracking-not-updating).

**Atraso, extravio, danos ou entregue sem receber.** A Yusuda serve comerciantes: contacta primeiro o vendedor ou a plataforma. Segundo o *Your Europe*, na UE o vendedor deve entregar em 30 dias (salvo outro prazo acordado); se falhar, dá-lhe um prazo adicional razoável e, se voltar a falhar, podes cancelar e ser reembolsado. Também responde por danos até à receção. Em Portugal, conforme o [gov.pt](https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal) (Decreto-Lei n.º 84/2021), bens móveis novos têm **3 anos de garantia legal** (nos primeiros 2 anos presume-se defeito de origem; em usados o prazo pode baixar para 18 meses por acordo, mas não em recondicionados), acima do mínimo europeu de 2 anos. Se constar como entregue sem a receberes, verifica caixa de correio e vizinhos e reclama ao vendedor. Vê [entregue mas não recebida](guide:delivered-not-received), [encomenda danificada](guide:damaged-parcel), [encomenda perdida](guide:lost-parcel) e [devolvida ao remetente](guide:returned-to-sender).

## Contactar a Yusuda

Começa pelo vendedor, que tem um consultor dedicado na Yusuda. Dados lidos a 22 de dezembro de 2026 na página de contactos de `ysdhy.cn` (em chinês, hora de Pequim):

- **Telefone:** `19919081024` (`+86 199 1908 1024` do estrangeiro)
- **E-mail:** 3971994207@qq.com
- **Horário:** segunda a sábado, das 09:00 às 18:00 (exceto feriados oficiais na China)
- **Localização:** Guangzhou, província de Guangdong (a página indica pedir a morada completa do escritório a um consultor)

Ignora o formulário dessa página: o site indica expressamente tratar-se de um formulário de demonstração (`当前为前端演示表单`) e remete para o telefone `19919081024`.

## Seguir uma encomenda Yusuda com o Peek

Cola o teu código `SYD…YQ` ou referência `XM` no [Peek](/). Se a Yusuda não surgir sozinha, toca em «Alterar» ao adicionar (ou «Alterar transportadora» depois) e seleciona Yusuda (a pesquisa por `YUSUDA` ou `裕速达` também funciona).

O Peek mostra a etapa, as leituras com os locais e a hora no teu fuso horário (convertida da hora de Pequim), o país de destino e — assim que a Yusuda o indicar — a transportadora local com o seu número, mantendo as etapas escritas antecipadamente separadas das leituras reais. O botão «Abrir o site de Yusuda» abre a encomenda no rastreio da Yusuda. O Peek não mostra data prevista de entrega, peso, assinatura ou prova de entrega e não pode contactar a Yusuda ou a loja por ti.

## Perguntas frequentes sobre a Yusuda

### A Yusuda é uma empresa real?

Yusuda é o nome comercial da Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`), cujo site apresenta o número ICP `粤ICP备2026171493号`. A página «Sobre nós» em `ysdhy.cn` refere a fundação em 2016 com canais China Post, a linha dos EUA em 2019, Europa e Canadá em 2022 e o rastreio online em 2024.

### Os prazos indicados pela Yusuda são garantidos?

Não. Nas FAQ da página de serviços, a Yusuda esclarece que os prazos publicados são médias indicativas em condições normais, excluindo inspeções aduaneiras, feriados e meteorologia extrema; apenas serviços postais com prazo mais definido, como o China Post E-Express, seguem normas próprias do canal.

### A Yusuda aceita baterias, líquidos ou pós?

Segundo as FAQ da Yusuda, artigos com bateria integrada podem ser declarados em certas linhas dedicadas mediante ficha MSDS ou documentação de bateria conforme as regras aéreas. Baterias avulsas, líquidos, pós e artigos magnéticos têm fortes restrições e exigem confirmação prévia.

:::sources
- [Yusuda: Página inicial](http://www.ysdhy.cn/) – denominação `广州裕速达货运代理有限公司`, canais, pesquisa, telefone `19919081024`, e-mail `3971994207@qq.com`, número ICP do site `粤ICP备2026171493号`
- [Yusuda: Sobre nós](http://www.ysdhy.cn/about.html) – fundação em 2016, linha EUA (2019), Europa e Canadá (2022), rastreio online (2024)
- [Yusuda: Produtos e serviços](http://www.ysdhy.cn/services.html) – prazos, limites de peso, mais de 20 países europeus, apoio IVA/IOSS, FAQ sobre prazos e baterias/líquidos/pós, janela 24–48 h e limiar 72 h
- [Yusuda: Contactos](http://www.ysdhy.cn/contact.html) – telefone `19919081024`, e-mail `3971994207@qq.com`, segunda–sábado 09:00–18:00 exceto feriados, Guangzhou (morada completa mediante consulta), aviso de formulário de demonstração
- [Comissão Europeia: Reforma Aduaneira da UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – direito de 3 € (≤ 150 €, até 1 de julho de 2028) e taxa europeia de 2 € (desde 1 de novembro de 2026)
- [Your Europe: Expedição e entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_pt.htm) – entrega em 30 dias, responsabilidade por danos, garantia mínima de 2 anos na UE e direito de 3 € por «adição de mercadorias»
- [gov.pt: Garantia de produtos comprados em Portugal](https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal) – garantia legal de 3 anos em bens móveis novos (2 anos de presunção; 18 meses por acordo em usados; Decreto-Lei n.º 84/2021)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formatos `SYD…YQ` e `XM`, espaços/pontos/hífenes, hora de Pequim, etapas pré-escritas, transferência para transportadora local
:::
