---
title: Rastreamento nox NachtExpress: status e entrega noturna
description: Rastreie uma remessa nox NachtExpress: formato do código de barras, status alemães, entrega noturna no local combinado, prazos de avaria e contato.
slug: rastreamento-nox-nachtexpress
published: 2026-11-29
updated: 2026-11-29
---

A nox (nox NachtExpress) é uma empresa alemã de entregas expressas noturnas, nox Germany GmbH, sediada em Langenfeld. Ela transporta peças de reposição e outras mercadorias urgentes para empresas, coletando à tarde e entregando durante a noite — geralmente antes das 8:00 no horário da Alemanha — em um local combinado com o destinatário: um cofre, uma garagem, uma oficina ou o porta-malas de uma van de serviço. Rastreie uma remessa pelo código de barras no [rastreador da nox](https://trackandtrace.app.nox.express/scannungen) ou cole o código no campo acima. O rastreador está em alemão: as tabelas abaixo explicam o significado.

## Código de barras nox: como ele é e onde encontrar

A nox chama seu código de rastreamento de código de barras (barcode). Cada volume precisa levar uma etiqueta da nox, criada pelo remetente ao contratar o envio, portanto o remetente também tem esse código. Sem código? Pergunte ao remetente ou veja [como encontrar seu código de rastreamento](guide:find-tracking-number). Os formatos no código do Peek:

| Código de barras (inventado) | O que é |
| --- | --- |
| `220004829173640715482917` | 24 dígitos começando com 22000: código de cliente, 000, número de cliente do remetente, data de impressão da etiqueta e número serial. O catálogo do Peek reconhece esse formato. [Ciblex](carrier:ciblex), [InPost](carrier:inpost), [bpost](carrier:bpost) e [Austrian Post](carrier:austrian-post) também usam 24 dígitos. |
| `SWR482917364058291736405` | SWR e 21 dígitos: um código de barras mais antigo da nox. |
| `RA1482917364058482917364` | RA, depois 1 ou 2 (tipo de coleta), 12 letras ou dígitos dos clientes e um serial de 9 dígitos: código de barras de devolução. |
| `C48291736405829173640582917364` | C e 29 dígitos: código de barras próprio de um remetente, também respondido pelo rastreador da nox. |
| `trackandtrace.app.nox.express/scannungen/SWR482917364058291736405` | Link para uma remessa no rastreador da nox. Cole o link inteiro no Peek. |

Outros códigos de barras da nox têm 24 dígitos com outro código de cliente de dois dígitos antes do 000. No Peek, espaços não importam e letras minúsculas funcionam bem.

## Status de rastreamento da nox traduzidos

O rastreador da nox mostra cada leitura com `Status`, `Scanort` (local), `Bemerkung` (observação), `Datum` (data) e `Uhrzeit` (hora). Na terminologia da nox, Collo significa um volume da sua remessa e Niederlassung significa uma filial da nox.

| A nox diz | O que significa para você | Status no Peek |
| --- | --- | --- |
| `Collo durch Versender bereitgestellt zur Abholung` | O remetente preparou o volume para a nox coletar. A nox ainda não está com ele. | "Etiqueta criada" |
| `Collo in der nox Niederlassung eingetroffen` | O volume chegou a uma filial da nox. | "Em trânsito" |
| `Collo von der nox Niederlassung weiterverladen` | A filial o carregou adiante, para outra filial. | "Em trânsito" |
| `Collo steht am Lager in nox Niederlassung, Zustellung nicht im geplanten Zeitfenster` | Aguarda na filial e não foi entregue na janela planejada. Sairá em uma noite posterior. | "Em trânsito" |
| `Collo in nox Zustellfahrzeug geladen` | Está no veículo de entrega. | "Saiu para entrega" |
| `Collo von nox zugestellt` | Entregue: geralmente deixado no local combinado de entrega, sem assinatura. | "Entregue" |

Se o rastreador exibir `Der von Ihnen angegebene Barcode ist uns nicht bekannt.`, a nox não conhece esse código de barras: confira com o remetente. Para mais detalhes ou para registrar reclamação, o rastreador pede a validação do código postal do destinatário: clique em `PLZ validieren/Reklamation erfassen`.

## Como a nox entrega: à noite, no local combinado

**Quando.** A nox geralmente coleta no remetente entre 14:00 e 18:00 no horário da Alemanha. Pelos termos da nox, o NachtExpress entrega no dia seguinte, de terça a sábado, incluindo feriados, em regra até 8:00 no horário da Alemanha. O remetente pode contratar entrega antes das 7:00 ou antes das 6:00. A nox também vende entrega em fins de semana e feriados como serviço separado (WochenendService). Para volumes acima de 100 kg, ou mais longos que 3,20 m, mais largos que 1,20 m ou mais altos que 1,50 m, o horário de entrega pode variar. Remessas para ilhas no Mar do Norte e no Mar Báltico não têm promessa de horário de entrega.

**Onde.** A nox entrega enquanto muitos clientes ainda dormem, deixando a remessa em um local combinado previamente, geralmente sem assinatura. A nox cita estes exemplos:

- uma caixa separada no terreno da sua empresa;
- a oficina, área de lavagem, copa ou garagem;
- o porta-malas do veículo de um técnico de serviço;
- o porteiro, que recebe pessoalmente do motorista;
- um dos postos de atendimento da nox com acesso 24 horas, como um posto de combustível aberto o tempo todo.

**Definir seu local de entrega.** Cadastre ou atualize-o, com fotos e descrição, na ferramenta online [ready2nox](https://ready2nox.de/) a qualquer momento. Pelos termos da nox, esta é a única forma de defini-lo, e o local permanece válido até que você o altere lá. Assim que o volume é deixado nesse local, considera-se entregue.

**Sem local combinado.** Pelos termos da nox, a nox pode então deixar a remessa no seu endereço. Se o risco de perda for claramente alto demais, a nox pode não entregar e devolver ao remetente.

**Retirada.** Como serviço extra, você pode retirar remessas na filial da nox, onde ela as guarda para você.

**Comprovante.** Quando não há ninguém, a nox fotografa o volume e o local onde foi deixado, guardando as fotos como prova. A nox pode compartilhar uma foto caso a caso com quem demonstrar interesse legítimo, mas não há direito legal a ela.

**Fora da Alemanha.** A nox atua em outros 20 países europeus por meio de empresas irmãs e parceiros. Envios ao exterior exigem acordo prévio do remetente com a nox, e as regras de reclamação podem variar por país.

## Remessa da nox atrasada, danificada ou desaparecida

Para substituição, a empresa que enviou a mercadoria é seu ponto de contato.

**Sem movimento.** Se `Collo durch Versender bereitgestellt zur Abholung` ainda for a única leitura, a nox ainda não coletou o volume: pergunte ao remetente. Se estiver aguardando na filial, sairá em uma noite posterior (veja a tabela acima). Em caso de atraso, use o rastreador da nox: valide seu código postal e escolha `Laufzeitverzug` (atraso) ou `Sonstige Anliegen` (outros). Veja também [por que o rastreamento para de atualizar](guide:tracking-not-updating).

**Entregue, mas não está lá.** Verifique primeiro o local combinado e depois outros locais usados pela sua empresa. Pergunte ao porteiro ou ao técnico cujo veículo possa ter recebido. Depois avise a nox rapidamente, antes do prazo abaixo. Mais em [consta como entregue, mas não recebi](guide:delivered-not-received).

**Danificada.** Para NachtExpress, a nox deve receber toda reclamação e relato de avaria até as 12:00 no horário da Alemanha no dia da entrega, por escrito e com descrição. Se esse dia for sábado, domingo ou feriado, o prazo vai até 12:00 do próximo dia útil. Uma ressalva genérica não basta, e após o prazo os termos da nox excluem sua responsabilidade. Guarde a mercadoria na embalagem original para a nox inspecionar e recolher, ou ela não se responsabiliza. Relate no rastreador após validar o código postal (o formulário de avaria é `Reklamation einer Beschädigung`), pelo formulário de contato da nox ou no portal de clientes da nox. Veja [encomendas danificadas](guide:damaged-parcel).

**Alfândega.** As páginas da nox mencionam alfândega apenas como serviço oferecido aos seus clientes, para importações e exportações. Pergunte ao remetente e veja [encomendas retidas na alfândega](guide:customs).

## Contato e atendimento ao cliente da nox

O Peek não pode entrar em contato com a nox ou o remetente por você. Dos sites da nox:

- **Atendimento ao cliente:** +49 (0) 4224 920 000, de segunda a sexta das 7:00 às 17:00 no horário da Alemanha, ou customerservice@nox-nachtexpress.de, como indicado no rastreador da nox.
- **Formulário de contato:** [formulário de contato da nox](https://www.nox.eu/de/de/kontakt/kontaktformular/), para dúvidas e reclamações.
- **Reclamações:** no rastreador, após validar o código postal. Os formulários (atraso, avaria, outros) perguntam se você é o destinatário (Empfänger), o remetente (Versender) ou um terceiro que contratou o transporte.
- **Empresa:** nox Germany GmbH, Katzbergstr. 3, 40764 Langenfeld, Alemanha; welcome@nox.eu.

Para acompanhar todas as suas remessas, uma empresa precisa de conta no portal de clientes da nox: solicite pelo formulário de contato.

## Rastreie uma remessa da nox com o Peek

O Peek não consegue identificar a nox apenas pelo código: seus códigos de barras 22000 compartilham o tamanho com Ciblex, InPost, bpost e Austrian Post, e o Peek não associa os outros códigos de barras à nox só pelo formato. Cole-o mesmo assim: o Peek acompanha mais de 5.500 transportadoras. Enquanto você adiciona um código 22000, o Peek consulta as transportadoras que usam esse formato, começando pelas do seu país ("Consultando serviços de rastreamento…"), e exibe "nox está com esta encomenda." quando o rastreador da nox o reconhece. Se várias reconhecerem, você escolhe.

Se nenhuma reconhecer ainda, a encomenda mostra "Ainda sem histórico de rastreamento" enquanto o Peek continua verificando, ou "Aguardando nox" depois que você escolhe nox. Para escolher manualmente, toque em "Trocar" e selecione nox: ela aparece em "Compatível com este código" para códigos 22000; para códigos SWR, RA ou C, faça uma busca (NOX Nachtexpress, Innight Express e TNT Innight também a encontram). Em uma encomenda já adicionada, use "Trocar transportadora". Se você escolher nox para um código de outro formato, o Peek avisa que ela "não emite códigos como este" e não consulta a nox: após adicionar, salvo se um serviço de rastreamento encontrar a encomenda, aparecerá "Confira o código de rastreamento". Um link do rastreador da nox, em trackandtrace.app.nox.express ou tcs.app.nox.express, atribui a remessa à nox na hora.

O Peek lê o status, o texto em alemão e o horário (no horário da Alemanha) de cada leitura, além do horário de entrega. Ele omite o local da leitura e a observação, e não pede código postal, portanto não exibe o que o rastreador mostra após validar o código postal. O Peek não mostra dia previsto de entrega, peso, local combinado de entrega, foto da entrega nem nome de quem assinou.

Dia e noite, enquanto você está com a remessa aberta no Peek, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos, ou a cada 2 a partir das 6:00 no horário da Alemanha no dia em que a nox escaneia a remessa como saiu para entrega, enquanto o próprio rastreador da nox responder (só por serviços de rastreamento, de hora em hora, a cada 3 horas após um dia sem novidades e até a cada 15 minutos nesse dia). Depois de dois dias sem novidades (12 horas enquanto a remessa continuar em "Etiqueta criada" ou "Recebida pela transportadora"), o Peek verifica de hora em hora, e a cada 6 horas depois de sete dias em "Etiqueta criada". Quando as notificações do envio estão desativadas e ninguém abriu o Peek nem o link dele na última hora, o Peek o verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a leitura mais recente tem quatro dias e a remessa continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek destaca o dia daquela leitura, como "Sem atualizações desde Seg 12 Out". Depois de "Etiqueta criada", a página da remessa também mostra "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana." A nox não tem página de ajuda no Peek, então o aviso não traz link de ajuda. Depois de três semanas sem nova leitura, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

O Peek pode notificar você em "Cada movimentação", "Etapas importantes" ou "Só a entrega". Ele não pode configurar seu local de entrega nem abrir reclamação por você.

## Perguntas sobre o rastreamento nox

### O que é a nox NachtExpress?

É o serviço expresso noturno da nox Germany GmbH, de Langenfeld. Mercadorias coletadas até o início da noite chegam ao destinatário antes do início do expediente no dia útil seguinte. Seus principais setores são a indústria automotiva, veículos comerciais, máquinas de construção e agricultura, além de soluções especiais para saúde.

### Quando a nox entrega?

Durante a noite, em regra até as 8:00 no horário da Alemanha, de terça a sábado, incluindo feriados. O remetente pode contratar entrega antes das 7:00 ou das 6:00.

### Onde a nox deixa minha remessa?

No local de entrega combinado para o seu endereço, configurado na ferramenta ready2nox da nox. Sem local configurado, a nox pode deixar no seu endereço.

### A nox exige assinatura?

Geralmente não: a nox entrega sem recibo, muitas vezes quando não há ninguém presente, e fotografa o volume no local onde foi deixado. Quando há porteiro, o motorista entrega pessoalmente.

### Como relato uma entrega danificada da nox?

Para entregas NachtExpress, até as 12:00 no horário da Alemanha no dia da entrega, por escrito, pelo rastreador ou formulário de contato da nox. Guarde a mercadoria e a embalagem original. Se o dia da entrega cair em fim de semana ou feriado, o prazo vai até as 12:00 do próximo dia útil.

:::sources
- [nox: Sendungsverfolgung/Reklamation erfassen](https://www.nox.eu/de/de/kundenbereich/sendungsverfolgung/) – formulário de código de barras que abre o rastreador da nox, portal de clientes para todas as remessas
- [nox: Track & Trace](https://trackandtrace.app.nox.express/scannungen) – colunas do rastreador, código desconhecido, validação de código postal, formulários de reclamação, telefone, horário e e-mail do atendimento, ready2nox
- [nox: Hinweise zum Nachtversand](https://www.nox.eu/de/de/kundenbereich/hinweise-zum-nachtversand/) – coleta das 14:00 às 18:00, entrega antes das 8:00, locais de entrega, volumes grandes, 20 outros países, reclamações pelo formulário, prazo de avarias
- [nox: NachtExpress](https://www.nox.eu/de/de/leistungen/nachtexpress/) – antes das 8:00, 7:00 ou 6:00, entrega sem recibo, exemplos de locais de entrega, retirada na filial, serviço aduaneiro
- [nox: Abstellplatzmanagement](https://www.nox.eu/de/de/leistungen/abstellplatzmanagement/) – exemplos de locais de entrega, ready2nox com fotos e descrições
- [nox: Über uns](https://www.nox.eu/de/de/ueber-uns/) – entrega antes do início do trabalho, clientes dormindo, setores principais
- [nox: Allgemeine Geschäftsbedingungen, from 1 September 2026 (PDF)](https://cms.nox.eu/de/wp-content/uploads/sites/4/2026/09/Allgemeine-Geschaftsbedingungen-fur-Geschaftskunden-nox-DE-Sept-2026-Final.pdf) – etiquetas nox, dias de entrega, local definido no ready2nox, entrega sem local, fotos, ilhas, envios internacionais, prazo de reclamação, regras por país
- [nox: Allgemeine Geschäftsbedingungen](https://www.nox.eu/de/de/agb/) – termos vigentes
- [nox: Kontakt](https://www.nox.eu/de/de/kontakt/kontaktformular/) – formulário de contato
- [nox: Impressum](https://www.nox.eu/de/de/impressum) – nox Germany GmbH, Langenfeld, telefone, e-mail
- [Universal Parcel Scraper: nox](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/nox) – formatos de código de barras, links do rastreador, textos e fases das leituras, horário da Alemanha, o que o Peek lê
:::
