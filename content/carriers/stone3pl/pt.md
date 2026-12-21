---
title: Seguimento Stone3PL: números, estados e contacto
description: Acompanha uma encomenda Stone3PL vinda da China: formato do número S, significado de cada linha, quem entrega no teu país e como contactar a Stone3PL.
slug: seguimento-stone3pl
published: 2026-11-22
updated: 2026-11-22
---

A Stone3PL é uma empresa de logística sediada em Shenzhen, China, integrada no grupo Stone. Expede mercadorias para vendedores online e empresas a partir da China para todo o mundo, em parceria com outras empresas de logística. Se uma loja enviou a tua encomenda com a Stone3PL, consulta o número na [página de seguimento da Stone3PL](https://stone3pl.com/?route=services/track) (em inglês) ou cola-o na caixa acima. O número é dado pelo vendedor nos dados de expedição da encomenda.

## Número de seguimento Stone3PL: como é

A Stone3PL não publica um formato de número. O Peek associa uma forma à Stone3PL: a letra `S` seguida de 18 dígitos. Ambos os exemplos abaixo são inventados:

| Número (inventado) | O que é |
| --- | --- |
| `S482917365428193642` | `S` e 18 dígitos. O Peek pergunta à Stone3PL por números com este formato. O formato por si só não garante que a encomenda esteja na Stone3PL. |
| `S48291736542819364` | Apenas 17 dígitos: não é o formato que o Peek associa à Stone3PL. Confirma se falta um dígito, ou cola-o na mesma. |

No Peek, minúsculas, espaços e hífenes não importam. O rastreador da Stone3PL aceita até 40 números de uma vez, um por linha; mantém apenas letras, dígitos e hífenes, e converte minúsculas em maiúsculas.

**Onde encontrar.** No e-mail de envio do vendedor ou na página do pedido. Se não estiver lá, consulta [como encontrar o teu número de seguimento](guide:find-tracking-number).

**Outros números.** A página de seguimento da Stone3PL lista as empresas que acompanha, como DHL Express, UPS, USPS, China Post e China EMS (ePacket). O resultado pode também indicar a empresa que entrega no teu país e o respetivo número, que podes acompanhar no site dessa transportadora.

## Estados de seguimento da Stone3PL explicados

As linhas de seguimento da Stone3PL estão em inglês, com data e hora mas sem local. A página de resultados mostra primeiro as linhas do país de destino e depois as do início do percurso. Estas são as linhas que o Peek reconhece:

| A Stone3PL diz | O que significa para ti | O Peek mostra |
| --- | --- | --- |
| `Order Submited.` | O vendedor enviou o pedido à Stone3PL. A Stone3PL pode ainda não ter a encomenda. A grafia é da própria Stone3PL. | «Etiqueta criada» |
| `Shipment information received` | A Stone3PL recebeu os dados da encomenda. | «Etiqueta criada» |
| `Processing information input` | A Stone3PL está a registar os dados da encomenda. | «Etiqueta criada», ou «Em trânsito» depois de `Pickup Scan` |
| `Pickup Scan` | A encomenda foi recolhida e registada. Já está a caminho. | «Aceite pela transportadora» |
| `facility - Outbound` | A encomenda saiu de um armazém ou centro de triagem. | «Em trânsito» |
| `Arrived at domestic terminal station` | Chegou a um terminal. A linha não diz em que país. | «Em trânsito» |
| `Port of departure` | Está no porto ou aeroporto de partida, antes de embarcar. | «Em trânsito» |
| `International shipment release - Export` | A alfândega de exportação libertou-a e segue viagem. | «Em trânsito» |
| `Port of departure - Departure` | Partiu desse porto ou aeroporto. | «Em trânsito» |
| `Port of destination - Arrival` | Chegou a um porto ou aeroporto do país de destino. | «Em trânsito» |
| `International shipment release - Import` | A alfândega de importação libertou-a e continua o trajeto. | «Em trânsito» |
| `Pick up by local carrier at destination port` | A transportadora que entrega no teu país recolheu-a no porto. Não tens de ir levantar nada. | «Em trânsito» |
| `Batch delivery to carrier` | A Stone3PL entregou-a, em lote com outras encomendas, à transportadora final. | «Em trânsito» |

As linhas do país de destino podem usar outras palavras. O Peek reconhece termos comuns como entrega ou alfândega. Uma linha que o Peek não reconheça fica no histórico e o estado permanece na última etapa compreendida.

**Estado geral.** O rastreador da Stone3PL dá também um estado global a cada encomenda. Quando esse estado indica pronta para levantamento, entregue ou problema, o Peek mostra «Pronta para levantamento», «Entregue» ou «Precisa de atenção», mesmo antes de uma linha o dizer.

**Horas.** A Stone3PL fornece horas sem fuso horário. O Peek data as linhas do início do percurso na hora da China (UTC+8), e as do país de destino e `International shipment release - Import` na hora desse país (num só dos seus fusos, se tiver vários), e apresenta as horas no teu fuso horário («Horas no teu fuso horário:»).

## Quem entrega as encomendas Stone3PL

A Stone3PL diz trabalhar em parceria com operadores logísticos globais de renome e dispõe de armazéns nas regiões NORAM, APAC e EMEA (América do Norte, Ásia-Pacífico, e Europa, Médio Oriente e África).

As páginas não dizem que empresa entrega em cada país: procura a transportadora final e o seu número na página de resultados da Stone3PL. Tentativas de entrega, avisos e pontos de levantamento seguem as regras dessa empresa. Vê [entregas falhadas](guide:missed-delivery).

**Direitos e alfândega.** A Stone3PL oferece aos vendedores envio DDP (Delivered Duty Paid), com desalfandegamento DDP. Só o vendedor pode dizer se a tua encomenda foi enviada assim.

**Na UE (Irlanda, por exemplo).** Bens comprados online fora da UE pagam 3 € de direitos aduaneiros por artigo em encomendas até 150 €, desde 1 de julho de 2026. Aplica-se também, desde 1 de novembro de 2026, uma taxa de gestão da União de 2 € por artigo, independentemente do valor. Um artigo corresponde aos bens que partilham classificação pautal, descrição e, quando exigido, origem. As páginas da Stone3PL não explicam como esses valores são pagos. No Reino Unido, EUA, Canadá ou Austrália, o que deves pagar depende das regras do teu país: vê [encomendas retidas na alfândega](guide:customs).

## Encomenda Stone3PL sem atualizar, perdida ou devolvida

A Stone3PL trabalha para as empresas que expedem consigo e não tem páginas de ajuda para destinatários; em caso de atraso, perda, dano ou devolução, contacta primeiro o vendedor.

**Ainda sem dados.** O Peek continua a verificar. Mostra «À espera de Stone3PL» se escolheste Stone3PL, e «Ainda sem histórico de seguimento» se nenhuma transportadora foi escolhida ao adicionar. Ao fim de dois dias sem nada, o Peek assinala uma encomenda adicionada sem transportadora com «À espera da primeira atualização da transportadora»: confirma o número com o vendedor. Se escolheste Stone3PL e dois dias depois continua sem reconhecer o número sem outra fonte a responder, o Peek indica-o e acrescenta que uma encomenda do estrangeiro pode demorar dias a aparecer. Numa conta Peek, o número só volta a ser verificado 3 e 7 dias depois de adicionado, e deixa de o ser ao fim de 14 dias, salvo se a encomenda for atualizada manualmente ou a sua ligação for aberta.

**Apenas `Order Submited.` ou `Shipment information received`.** A Stone3PL tem os dados do pedido, mas talvez ainda não tenha a encomenda. Se não mudar durante vários dias, pergunta ao vendedor se a entregou.

**Dias sem atualização.** Quando uma encomenda em «Etiqueta criada», «Aceite pela transportadora» ou «Em trânsito» passa quatro dias sem novas linhas, o Peek mostra a data do último registo («Sem atualizações desde …») e indica «É habitual uma encomenda ficar sem novidades em voos longos, na alfândega ou ao fim de semana.», com a ligação «Pede ajuda a Stone3PL» para a página de contactos. Vê [porque é que o seguimento para de atualizar](guide:tracking-not-updating) e [seguir encomendas da China](guide:tracking-from-china).

**«Precisa de atenção».** A Stone3PL assinalou um problema. Lê a linha mais recente e pergunta ao vendedor o que acontece a seguir.

**Entregue, mas não está cá.** Procura à volta de casa e pergunta aos vizinhos; depois avisa o vendedor. Vê [entregue mas não recebida](guide:delivered-not-received).

**Perdida, danificada ou devolvida.** O site da Stone3PL nada diz aos destinatários sobre reclamações ou devoluções; a página inicial oferece aos vendedores um serviço de devolução e reenvio. Pede ao vendedor reembolso ou novo envio. Vê [encomendas perdidas](guide:lost-parcel), [encomendas danificadas](guide:damaged-parcel) e [devolvida ao remetente](guide:returned-to-sender).

**Uma mensagem a pedir pagamento.** Antes de pagares qualquer taxa pedida por SMS ou e-mail, lê [SMS falsos de entrega](guide:delivery-scam-texts).

## Contacto Stone3PL

Na [página de contacto da Stone3PL](https://stone3pl.com/index.php?route=services/contact_us), para a sede em Shenzhen («STONE3PL Marketing Dpt»):

- **E-mail:** support@stone3pl.com. A política de privacidade da Stone3PL indica o mesmo endereço.
- **Telefone:** 86-0755-81466633, um número em Shenzhen, China. A Stone3PL não indica horários de atendimento nem os idiomas falados.
- **Morada:** Ground Floor, Building C5, Xin'an Industry Co., No.2 Industrial Zone, Gushu 2nd Rd., Baoan, Shenzhen, Guangdong Province, China.

Sobre a tua encomenda, pergunta primeiro ao vendedor: foi ele quem contratou a Stone3PL, não tu.

## Seguir uma encomenda Stone3PL com o Peek

O [Peek](/) acompanha encomendas Stone3PL, mas não consegue confirmar a Stone3PL apenas pelo formato do número. Quando colas um número com `S` e 18 dígitos, o Peek mostra «A verificar serviços de seguimento…» enquanto pergunta à Stone3PL. Se a Stone3PL tiver a encomenda, surge «Stone3PL tem esta encomenda.» e o Peek acompanha-a lá. Um link para o rastreador da Stone3PL com um número após `nums=` identifica logo a Stone3PL («Transportadora detetada»).

Para qualquer outro número, cola-o na mesma: o Peek acompanha mais de 5500 transportadoras. Quando um formato corresponde fracamente a algumas transportadoras, o Peek mostra «A verificar serviços de seguimento…» enquanto lhes pergunta; um número que não corresponde a nenhum formato é pesquisado após adicionares. Se o Peek não indicar a transportadora, toca em «Alterar» e escolhe Stone3PL em «Todas as transportadoras», ou usa «Alterar transportadora» numa encomenda já adicionada.

O Peek lê o estado global, cada linha com a hora, os países de origem e destino, o serviço de envio e a empresa que entrega com o respetivo número quando indicados. Remove números de telefone. A Stone3PL não fornece data prevista de entrega, peso, locais de registo nem comprovativo de entrega.

Quando a Stone3PL nomeia a empresa que entrega e dá o número, o Peek pergunta a essa empresa. Com um número postal (duas letras, nove dígitos, duas letras) sem empresa nomeada, o Peek pergunta aos correios do país de destino, como [USPS](carrier:usps) nos EUA, [Royal Mail](carrier:royal-mail) no Reino Unido, An Post na Irlanda, [Canada Post](carrier:canada-post) ou [Australia Post](carrier:australia-post). Com outro número, pergunta à única transportadora a que esse formato pertence, se existir. Assim que essa transportadora mostrar um registo pelo menos tão recente como o último da Stone3PL, o Peek segue a encomenda lá mantendo o histórico da Stone3PL. A empresa indicada pela Stone3PL surge mesmo antes disso («Entrega: USPS», por exemplo); enquanto tiver apenas o anúncio sem registo próprio, surge «Anunciada a …, ainda não recebida». Sem essa transportadora, o Peek continua no seguimento da Stone3PL.

Enquanto mantiveres a encomenda aberta no Peek — ou no dia da entrega com as notificações ligadas — o Peek consulta diretamente a Stone3PL até de 10 em 10 minutos, e até de 2 em 2 minutos a partir das 6:00 (hora do país de destino) no dia em que sai para distribuição, enquanto o rastreador da Stone3PL responder (só através de serviços de seguimento, de hora a hora, de 3 em 3 horas após um dia sem novidades e até de 15 em 15 minutos nesse dia); fora disso, e após dois dias sem novidades (12 horas enquanto continuar em «Etiqueta criada» ou «Aceite pela transportadora»), verifica de hora em hora; após sete dias sem novidades em «Etiqueta criada», de 6 em 6 horas. Quando outra transportadora assume a entrega, o Peek segue o ritmo da transportadora que entrega a encomenda. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Podes receber alertas para «Todos os registos», «Passos importantes» ou «Só a entrega». Não consegue contactar a Stone3PL nem o vendedor por ti.

## Perguntas sobre o seguimento Stone3PL

### A Stone3PL é fidedigna?

A Stone3PL diz fazer parte do grupo Stone, com sede em Shenzhen, mais de 10 anos de experiência e mais de 8.000 clientes contratuais. Publica morada, telefone e e-mail. Trabalha para vendedores, pelo que questões sobre o teu pedido seguem para a loja.

### Onde posso acompanhar uma encomenda Stone3PL?

Na [página de seguimento da Stone3PL](https://stone3pl.com/?route=services/track) ou no Peek. Se o resultado da Stone3PL indicar a empresa que entrega no teu país, também podes acompanhar esse número no site dela.

### O que significa «Pick up by local carrier at destination port»?

A transportadora que entrega no teu país recolheu a encomenda no porto ou aeroporto onde chegou. Não significa que tenhas de ir levantá-la.

### Quanto tempo demora a Stone3PL a entregar?

A Stone3PL não publica prazos de entrega. Guia-te pela estimativa do vendedor e contacta-o se a encomenda estiver atrasada.

### Como contactar a Stone3PL?

Por e-mail para support@stone3pl.com ou por telefone para 86-0755-81466633 (número em Shenzhen, China). Sobre a tua encomenda, pergunta primeiro ao vendedor.

:::sources
- [Stone3PL: Home](https://stone3pl.com/) – logística e-commerce da China para o mundo para vendedores, desalfandegamento DDP e Delivered Duty Paid, serviço de devolução e reenvio, armazéns em NORAM, APAC e EMEA
- [Stone3PL: Logistics tracking](https://stone3pl.com/?route=services/track) – rastreador em inglês, até 40 números um por linha, letras, dígitos e hífenes em maiúsculas, empresas acompanhadas
- [Stone3PL: About us](https://stone3pl.com/index.php?route=services/about_us) – Stone Group, sede em Shenzhen, mais de 10 anos de experiência, mais de 8.000 clientes contratuais, parceiros logísticos globais
- [Stone3PL: Contact us](https://stone3pl.com/index.php?route=services/contact_us) – sede em Shenzhen, e-mail, telefone, morada
- [Stone3PL: Privacy Policy](https://stone3pl.com/index.php?route=services/privacy) – e-mail de apoio
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – direitos de 3 € por artigo até 150 € desde 1 de julho de 2026, taxa de gestão da União de 2 € desde 1 de novembro de 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € por artigo qualquer que seja o valor, definição de artigo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formato do número, textos e etapas, estado global, hora da China, transportadora final e transferência
:::
