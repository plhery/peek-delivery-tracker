---
title: Rastreamento BYHD: códigos BYHD, etapas e quem entrega
description: Rastreie um pacote BYHD (博益弘达) da China: formato BYHD + 9 dígitos, etapas em inglês e chinês, como achar o código local e com quem falar.
slug: rastreamento-byhd
published: 2026-11-29
updated: 2026-11-29
---

A BYHD (博益弘达, Bo Yi Hong Da em pinyin) é a 深圳市博益弘达物流有限公司, uma empresa de logística de Shenzhen, na China, que envia pacotes internacionais para vendedores online. Cole sua guia `BYHD` + 9 dígitos no campo acima ou insira-a no campo 快递查询 (consulta de encomendas) em byhd56.com. Espere apenas poucas leituras iniciais da BYHD e um segundo código no rastreador dela: o código usado pela empresa que entrega seu pacote.

## Código de rastreamento BYHD: como ele é

A BYHD não publica um formato de código. As guias pelas quais seu rastreador encontra pedidos são BYHD seguidas de nove dígitos. Com dígitos inventados:

| Código | O que é |
| --- | --- |
| `BYHD482917365` | BYHD e nove dígitos: uma guia da BYHD. |
| `BYHD48291736` | Apenas oito dígitos: não é o formato da BYHD. Veja se faltou um dígito. |
| `RR482917367CN` | Duas letras, nove dígitos e CN: um código da [China Post](carrier:china-post), não da BYHD. |

Letras minúsculas e espaços não fazem diferença quando você cola no Peek.

**Onde encontrar.** A BYHD trabalha para vendedores (seu site oferece login, cadastro e consulta de preços para eles), portanto o código vem da loja onde você comprou, junto com os dados de envio. Se não encontrar, veja [como encontrar seu código de rastreamento](guide:find-tracking-number).

**Um segundo código no rastreador da BYHD.** O rastreador da BYHD localiza seu pedido pelo código BYHD, mas não exibe esse código de volta. O código sob 跟踪号码 (número de rastreamento) é o que a empresa entregadora atribuiu ao pacote, e 参考号 (referência) é o do próprio vendedor. A BYHD não diz de quem é esse código, mas o formato geralmente indica: veja [formatos de código de rastreamento](guide:tracking-number-formats).

**Referência da loja.** O rastreador da BYHD também localiza um pedido pela referência do vendedor, digitada exatamente como o vendedor escreveu, incluindo hifens.

## Status de rastreamento da BYHD explicados

A BYHD não publica lista de status, e seu rastreador mistura inglês e chinês. As linhas conhecidas até agora, na ordem em que o pacote passa por elas:

| A BYHD diz | O que significa para você |
| --- | --- |
| `The electronic cargo information has been received` | O vendedor criou o pedido e enviou os dados à BYHD. A BYHD ainda não escaneou o pacote. |
| `到达收货点` | "Chegou ao ponto de recebimento": a BYHD já está com o pacote. |
| `Goods leaving the operation center` | O pacote saiu do centro operacional da BYHD. |

A primeira linha não é uma leitura física: a Hualei (华磊), plataforma de agentes de carga por trás do rastreador da BYHD, assim como dos de [Lingdong](carrier:lingdong) e [Yilong Logistics](carrier:yilong-logistics), gera essa linha automaticamente para pedidos ainda sem leituras.

Os horários da BYHD não trazem fuso horário. Eles seguem o horário de Pequim, então uma linha às 08:00 lá aconteceu na noite anterior pelo relógio de Nova York.

## Quem entrega pacotes da BYHD

O rastreador da BYHD exibe o código da empresa que entrega no seu país, mas não o nome dela, e o site não diz qual parceiro entrega em cada país. A BYHD não publica prazos de entrega nem regras para tentativas de entrega, pontos de retirada ou tempo de guarda: isso pertence à empresa que entrega. Se o formato do código não indicar qual empresa é, pergunte ao vendedor. Cobraram taxas de importação? Veja [encomendas retidas na alfândega](guide:customs).

## Pacote da BYHD não chega ou rastreamento parado

**Apenas `The electronic cargo information has been received`.** O vendedor registrou o pacote, mas a BYHD ainda não o escaneou. Se nada seguir após alguns dias, pergunte ao vendedor se ele realmente foi enviado.

**Parado em `Goods leaving the operation center`.** Esse é o limite das linhas conhecidas da BYHD, portanto o silêncio depois disso não significa que o pacote parou. Rastreie pelo código da empresa entregadora exibido no rastreador da BYHD, ou peça-o ao vendedor. Veja mais em [rastrear uma encomenda da China](guide:tracking-from-china) e [por que o rastreamento para de atualizar](guide:tracking-not-updating).

**Nada encontrado.** Para um código desconhecido, o rastreador da BYHD mostra um resultado com o código em 参考号 (referência) e todos os outros campos vazios. O Peek trata essa resposta como código desconhecido: mostra "Aguardando BYHD" e continua verificando e, dois dias após a primeira resposta assim, pede para conferir o código, escolher outra transportadora ou excluir a encomenda. Compare o código também com a mensagem do vendedor, caractere por caractere.

**Extraviado, danificado ou devolvido.** A BYHD não publica processo de reclamação e sua página de aviso legal está vazia. O vendedor contratou o envio com a BYHD, então peça reembolso ou novo envio ao vendedor ou ao marketplace. Veja [encomendas perdidas](guide:lost-parcel), [devolvida ao remetente](guide:returned-to-sender) e [consta como entregue, mas não recebi](guide:delivered-not-received).

## Telefone de contato e atendimento da BYHD

A BYHD não lista linha de atendimento ao cliente. Seu site, apenas em chinês, informa um número de celular para uma pessoa de contato nomeada, sem horários, e um endereço no distrito de Longhua, em Shenzhen (深圳市龙华区). Não lista endereço de e-mail, formulário de contato nem escritório fora da China. Para qualquer questão sobre seu pedido, fale com o vendedor.

## Rastreie um pacote da BYHD com o Peek

Cole um código BYHD no [Peek](/) e ele vai direto para a BYHD: nenhuma outra transportadora no catálogo do Peek usa esse formato. Não há link de rastreamento da BYHD para colar, pois o rastreador funciona por formulário. A referência de um vendedor não tem formato próprio, mas o Peek acompanha mais de 4.500 transportadoras: adicione-a mesmo assim, toque em "Trocar" e escolha BYHD (digitar 博益弘达 ou Boyi Hongda também encontra), ou use "Trocar transportadora" em uma encomenda já adicionada. O Peek remove hifens, porém, então consulte referências com hifens no campo próprio da BYHD.

O Peek lê o rastreador próprio da BYHD e mostra cada linha nas palavras da BYHD com seu local quando existe, e o país de destino quando o registro da BYHD o traz. `The electronic cargo information has been received` aparece como "Etiqueta criada", `到达收货点` como "Recebida pela transportadora" e `Goods leaving the operation center` como "Em trânsito". Os horários são lidos no relógio de Pequim e exibidos no fuso horário do seu aparelho. Uma linha datada após o momento da consulta do Peek aguarda até lá, e uma linha que o registro da BYHD mostra ter sido gravada mais de doze horas antes do horário exibido — ou mais de seis horas antes no mesmo segundo que uma linha assim — fica retida como previsão, não como movimentação. O Peek informa então "O site de BYHD mostra todo o trajeto com antecedência, entrega incluída. Essas etapas não são movimentações reais." e lista essas linhas em cinza sob "Ver", cada uma com "Registrado com antecedência para" e o dia. Nomes, endereço, códigos postais, peso, taxas, referência do vendedor, assinatura e comprovante de entrega ficam fora do Peek, e não há data prevista de entrega: a BYHD não fornece nenhuma.

**O código da empresa entregadora.** Para um pedido ainda não escaneado pela BYHD, o Peek lê esse código na página de rastreamento da BYHD e consulta uma empresa para saber se ela está com o pacote: o correio do país de destino, como [USPS](carrier:usps) ou [Royal Mail](carrier:royal-mail), quando for um código postal internacional (duas letras, nove dígitos e duas letras); caso contrário, a única transportadora cujo formato corresponde ao código, se o Peek a rastrear diretamente. Assim que essa empresa mostrar uma leitura pelo menos tão recente quanto a última linha da BYHD, o Peek passa a acompanhar lá e mantém as linhas da BYHD no histórico.

Quando a BYHD já lista leituras próprias, o Peek permanece na BYHD e não consulta outra empresa. Um segundo código no registro da BYHD, que pode ser o da empresa entregadora, aparece nos detalhes da encomenda em "BYHD rastreia com o código": adicione-o como uma encomenda separada para acompanhar a entrega.

Enquanto você está com a encomenda aberta, ou no dia da entrega com as notificações ativadas, o Peek consulta a BYHD até a cada 10 minutos; caso contrário, e quando a BYHD fica sem movimentação, de hora em hora: após 12 horas sem passar da primeira linha ou primeira leitura, ou dois dias sem novidades depois disso, e a cada 6 horas após sete dias sem novidades em "Etiqueta criada". Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega. Se o registro da BYHD continuar só com a primeira linha após dois dias, o Peek também consulta serviços de rastreamento e mostra o histórico deles se avançar mais. As linhas conhecidas da BYHD são todas etapas iniciais, então apenas "Cada movimentação" alerta sobre elas; "Etapas importantes" (entrega, retirada, alfândega, tentativas perdidas e devoluções) e "Só a entrega" aguardam etapas posteriores.

## Perguntas sobre o rastreamento BYHD

### O que é o envio BYHD (博益弘达)?

A BYHD é a 深圳市博益弘达物流有限公司, uma empresa de logística de Shenzhen no distrito de Longhua (byhd56.com) que oferece transporte aéreo e marítimo internacional, transporte de primeira etapa para Amazon FBA e dropshipping para vendedores online com destino à Europa, América, Sudeste Asiático e Oriente Médio. Suas guias são `BYHD` mais nove dígitos.

### Por que o rastreador da BYHD mostra um código de rastreamento diferente?

O rastreador da BYHD localiza seu pedido pela guia `BYHD`, mas exibe o código da empresa entregadora local sob 跟踪号码 (número de rastreamento) e o código do vendedor sob 参考号 (referência). Rastreie esse segundo código diretamente na transportadora entregadora ou adicione-o no Peek como uma encomenda separada.

### Por que meu rastreamento BYHD parou em "Goods leaving the operation center"?

`Goods leaving the operation center` é a última linha que o rastreador da BYHD costuma registrar. O silêncio depois dela não significa que o pacote parou: passe a usar o código de rastreamento da empresa entregadora local mostrado no rastreador da BYHD (ou peça-o ao vendedor).

### Quem entrega pacotes da BYHD e quanto tempo leva?

A BYHD não nomeia seus parceiros de destino nem publica prazos de entrega. Identifique a transportadora entregadora pelo formato do segundo código em 跟踪号码 (ou pergunte ao vendedor) e siga a estimativa de entrega da loja.

### Com quem entro em contato sobre um pacote da BYHD desaparecido?

Fale com o vendedor ou marketplace onde você comprou. A BYHD trabalha para remetentes, não publica processo de reclamação nem endereço de e-mail e lista apenas um celular de uma pessoa de contato e um endereço em Shenzhen em chinês.

:::sources
- [BYHD: 深圳市博益弘达物流有限公司 (página inicial)](http://www.byhd56.com/) – nome da empresa, caixa 快递查询 e o rastreador que ela abre, login, cadastro e consulta de preços para remetentes, endereço no rodapé
- [BYHD: 公司介绍 (perfil da empresa)](http://www.byhd56.com/about.html) – sede em Shenzhen, serviços internacionais para vendedores online, linhas marítimas e aéreas, regiões atendidas
- [BYHD: 联系我们 (contato)](http://www.byhd56.com/contact.html) – número de celular para uma pessoa de contato nomeada, sem horários
- [BYHD: 法律声明 (aviso legal)](http://www.byhd56.com/legal.html) – a página não tem conteúdo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – plataforma Hualei, formato do código BYHD, código da empresa entregadora e referência do vendedor no rastreador da BYHD, busca por referência com hifens, textos das leituras e como o Peek as exibe, linha da plataforma para pedido sem leituras, horário de Pequim, resposta para código desconhecido, o que o Peek mostra, retém, omite e repassa
:::
