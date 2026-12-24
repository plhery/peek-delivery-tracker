---
title: Segue as tuas encomendas no ChatGPT, no Claude ou no Gemini
description: Liga o Peek ao ChatGPT, Claude ou Gemini e pergunta onde estão as tuas encomendas, ou pede-lhe que adicione os números de seguimento dos e-mails. Quem pode e como.
slug: seguir-encomendas-chatgpt-claude-gemini
picture: O Pip, a encomenda com cara, a espreitar de uma janela de conversa num portátil, onde uma pergunta sobre as encomendas desta semana recebe uma lista curta como resposta.
published: 2026-11-19
updated: 2026-12-25
---

Podes seguir as tuas encomendas no Claude, no ChatGPT ou no Gemini se os ligares ao [Peek](/), um serviço gratuito de seguimento de encomendas: o assistente pode então dizer-te onde estão as tuas encomendas e adicionar os números de seguimento que lhe deres. Precisas de uma conta Peek, e cada assistente decide quem pode: o Claude em qualquer plano, o ChatGPT no chatgpt.com e nas suas apps (com qualquer plano, Free e Go incluídos, apps de iPhone e Android incluídas), o Gemini em inglês (nos EUA para adultos com uma conta Google pessoal, noutros países através do seu «Developer Mode»), e o OpenClaw para quem o executa.

## O ChatGPT, o Claude ou o Gemini podem seguir as minhas encomendas?

Sim, depois de os ligares ao Peek. Cada assistente define as suas próprias condições:

| Assistente | Onde funciona | Quem pode adicionar o Peek |
| --- | --- | --- |
| Claude | claude.ai e as apps do Claude para computador, iPhone e Android | Qualquer plano. Num plano Team ou Enterprise, primeiro um proprietário adiciona o Peek |
| ChatGPT | No chatgpt.com e nas apps do ChatGPT | Qualquer plano, Free e Go incluídos. Num espaço de trabalho, pode ser preciso um administrador permitir o Peek primeiro |
| Gemini | Liga-se em gemini.google.com e depois funciona também na app Gemini | Em inglês. Nos EUA: 18 anos ou mais, com uma conta Google pessoal e o histórico ativado. Noutros países: através do «Developer Mode» do Gemini |
| OpenClaw | O computador ou servidor onde o executas, nas conversas dos agentes dele | Quem o executa, a partir de um terminal nessa máquina |
| Outro assistente | Qualquer um que deixe adicionar um conector personalizado ou um servidor MCP | Quem lá puder adicionar um |

Do lado do Peek, qualquer conta pode ligar um (um convidado não), e o Peek é grátis.

O Home Assistant liga-se de outra forma, através da integração do próprio Peek: vê o guia [Segue as tuas encomendas no Home Assistant](guide:home-assistant).

## Como adiciono o Peek ao Claude, ao ChatGPT ou ao Gemini?

Adicionas o Peek no assistente, a partir do seu diretório ou com o endereço do Peek para assistentes: `https://peektracker.com/mcp`. Os passos abaixo são [os do próprio Peek](https://peektracker.com/pt/assistants); com sessão iniciada no site ou nas apps do Peek, também estão em «Definições» → «Entregas» → «Assistentes», com um botão «Copiar endereço».

### Claude

:::steps
- Abre «Peek Parcel Tracker» | No [diretório de conectores do Claude](https://claude.ai/directory/peek-parcel-tracker) ou, no Claude, abre «Customize › Connectors», seleciona «+» e procura Peek.
- Seleciona «Connect» | O Claude pede-te então que inicies sessão no Peek.
- Inicia sessão no Peek | Escolhe o que o Claude pode fazer e seleciona «Permitir».
- Ativa o Peek numa conversa | Seleciona «+» em baixo à esquerda, depois «Connectors», e ativa o Peek.
:::

Num plano Team ou Enterprise, primeiro um proprietário adiciona o Peek: «Organization settings › Connectors», «Browse connectors» e depois «Add to your team».

Se o Claude não mostrar «Peek Parcel Tracker», adiciona o Peek como conector personalizado no claude.ai ou na app para computador (o plano Free permite um):

:::steps
- Abre «Customize › Connectors» | Seleciona «+ Add» e depois «Add custom connector».
- Dá-lhe o nome Peek | Cola `https://peektracker.com/mcp` e seleciona «Continue».
- Mantém as definições de início de sessão que o Claude encontrar | Seleciona «Continue» e depois «Add».
:::

### ChatGPT

:::steps
- Abre «Peek Parcel Tracker» | No [diretório de plugins do ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) ou, no ChatGPT, abre «Plugins» na barra lateral e procura Peek.
- Seleciona «Install plugin» | Depois «Connect».
- Inicia sessão no Peek | Escolhe o que o ChatGPT pode fazer e seleciona «Permitir».
- Escolhe o Peek numa conversa | Escreve @ numa nova conversa e escolhe o Peek.
:::

### Gemini

A página de ajuda da Google diz que, para ligar uma app personalizada como o Peek, tens de ter 18 anos ou mais e estar nos EUA, usar uma conta Google pessoal, e não uma do trabalho ou da escola, e ter o histórico («History») ativado. Ligas a app em gemini.google.com, e depois funciona também na app Gemini para telemóvel, só em inglês. A Google não menciona nenhum plano pago. A página da Google e a do Peek dizem ambas para adicionares o endereço do Peek nas «Settings» do Gemini, depois em «Connected Apps», em «Custom apps».

Fora dos EUA, as «Settings» do Gemini não têm «Connected Apps». Aí, adicionas o Peek através do «Developer Mode»: a Google criou-o para testar apps como o Peek, e depois o Peek funciona nas tuas conversas e na app Gemini, tal como nos EUA.

:::steps
- Abre «Developer Mode» | Nas «Settings» do Gemini em gemini.google.com, ou em gemini.google.com/devmode. Seleciona «Create new».
- Cola o endereço do Peek | Cola `https://peektracker.com/mcp` e seleciona «Next». Marca a caixa para aceitar os riscos e seleciona «Connect» e depois «Agree and continue».
- Inicia sessão no Peek | O Peek chama-lhe «Google»: escolhe o que pode fazer e seleciona «Permitir».
- Seleciona «Connect» outra vez | O Gemini guarda o Peek. Depois escreve @ numa conversa e escolhe o Peek.
:::

### OpenClaw

O OpenClaw é um assistente que tu próprio executas, no teu computador ou servidor. Adicionas o Peek a partir de um terminal nessa máquina, e os agentes dele passam a usar a tua conta do Peek em todas as conversas, seja com quem for.

:::steps
- Adiciona o Peek | Executa `openclaw mcp set peek '{"url":"https://peektracker.com/mcp","transport":"streamable-http","auth":"oauth"}'`.
- Inicia sessão no Peek | Executa `openclaw mcp login peek` e abre a ligação que o comando mostra. O Peek chama-lhe «OpenClaw MCP»: escolhe o que pode fazer e seleciona «Permitir».
- Pergunta ao teu agente | Envia-lhe uma mensagem sobre as tuas encomendas. Não é preciso reiniciar o Gateway.
:::

Se o teu navegador estiver noutro dispositivo, a página que ele abre depois de iniciares sessão não carrega: copia o endereço completo dela e executa `openclaw mcp login peek --callback-url '<endereço>'`.

Antes do OpenClaw v2026.12.1, `openclaw mcp set` e `openclaw mcp login` não funcionam enquanto o Gateway estiver ligado: para primeiro o Gateway com `openclaw gateway stop` e volta a iniciá-lo com `openclaw gateway start` depois de iniciares sessão.

## O que lhe posso pedir?

Pede com as tuas palavras, por exemplo:

- «Vê os meus e-mails e adiciona os números de seguimento que encontrares». Isto funciona quando o assistente consegue ler o teu correio por si, por exemplo através do seu próprio conector do Gmail: o Peek nunca lê o teu e-mail.
- «O que chega esta semana?»
- «Onde está a minha encomenda da IKEA?»
- «Arquiva tudo o que já foi entregue».
- «Qual foi a minha última encomenda entregue?»

Também consegue encontrar as encomendas que precisam de ti, como uma à espera num ponto de levantamento ou uma cuja transportadora precisa do código postal de entrega, e as previstas para hoje, no teu fuso horário. Se o deixares alterar as tuas encomendas, dá-lhe o código postal e o Peek guarda-o para essa encomenda e volta a verificar; o Peek nunca lhe devolve um código postal.

Para adicionar encomendas, dá-lhe um número de seguimento ou a parte do e-mail sobre o envio: o Peek segue cada número de seguimento que encontrar, até 20 de cada vez, e guarda só os números, o nome indicado e as ligações de que precisa, nunca o texto. Uma ligação para a página de seguimento ou de encomenda da própria loja, como o «Follow package» da H&M ou a ligação para ver a encomenda na confirmação de uma loja Shopify, adiciona as encomendas que essa página indica, ou faz o Peek esperar até a loja a enviar. Uma ligação de seguimento partilhada a partir da app da Amazon também adiciona a sua encomenda. Um número de pedido não é um número de seguimento: [vê como os distinguir](guide:find-tracking-number).

### Encomendas da Amazon

Os e-mails da Amazon normalmente não trazem número de seguimento. Por isso o assistente tem de conseguir abrir páginas e clicar num navegador onde tens sessão iniciada na Amazon. O mais fiável é o teu, num computador: o Claude in Chrome ou uma conversa Work na app do ChatGPT para computador com a extensão de navegador do ChatGPT. Um assistente com navegador próprio na nuvem, como um dot do ChatGPT, pode pedir-te que inicies sessão na Amazon nesse navegador; a Amazon pode recusá-lo, e é-lhe indicado que pare nesse caso em vez de contornar o bloqueio. A partir de uma conversa sem navegador, ou de uma em que só consegue ler os teus separadores abertos, não chega aos teus pedidos, e é-lhe indicado que to diga em vez de tentar, e que te diga onde podes copiar os números. Se um assistente conseguir navegar no site da Amazon onde tens sessão iniciada, é-lhe indicado que abra «Os meus pedidos», depois «Track package», e que envie a transportadora e o «Tracking ID», nunca o número do pedido. Aí só pode ler: nunca comprar, cancelar, devolver ou alterar nada, nem iniciar sessão por ti. Caso contrário, procura tu o número: [o nosso guia da Amazon](guide:amazon-orders) mostra onde. Uma encomenda que a própria Amazon entrega, sem ID de seguimento, só se segue na tua conta Amazon.

## O assistente pode apagar ou alterar as minhas encomendas?

Só apaga uma encomenda de vez, com o histórico, quando lho pedes: é-lhe indicado que te pergunte antes, dizendo qual é a encomenda, e que a arquive em vez disso quando só a queres tirar da tua lista. Um pedido ainda por enviar, que não tem número de seguimento, pode tirá-lo da tua lista. O resto depende de ti: quando o ligas, o ecrã do Peek («Ligar Claude ao Peek?», por exemplo) mostra o teu endereço de e-mail e uma caixa de seleção para cada permissão que o assistente pede:

| Permissão no ecrã do Peek | O que o assistente pode então fazer |
| --- | --- |
| «Ver as tuas encomendas: onde está cada uma, quando está prevista, o seu histórico, a tua nota e o que o Peek guardou dos teus e-mails» | Listar as tuas encomendas, os pedidos ainda por enviar e as lojas de que o Peek está à espera, abrir uma com as suas leituras, a tua nota, o que o Peek guardou dos teus e-mails, se está partilhada e se tem as notificações ligadas, pedir já notícias à transportadora, e avisar o Peek quando o site de seguimento da transportadora mostra uma encomenda de outra forma |
| «Adicionar encomendas a partir dos números de seguimento que lhe deres» | Adicionar encomendas |
| «Alterar o nome, a nota, a loja, a transportadora ou as notificações das tuas encomendas, partilhá-las, arquivá-las, restaurá-las ou eliminá-las, e remover pedidos ainda por enviar» | Mudar o nome de uma encomenda ou de um pedido ainda por enviar, escrever a sua nota, juntar-lhe ou tirar-lhe fotos e PDF e tirar o que o Peek guardou de um e-mail, mudar a sua loja ou transportadora, mudar a data e o estado de um pedido, desligar ou ligar as notificações dela ou os e-mails do Peek, partilhá-la por um link, arquivá-la ou restaurá-la, seguir dois números da mesma encomenda como um só ou mantê-los separados, deixar de esperar por uma loja, apagar uma encomenda de vez, e tirar da tua lista um pedido ainda por enviar |

Desmarca o que não quiseres; «Permitir» fica a cinzento até haver pelo menos uma caixa marcada. Se mais tarde pedires algo que não permitiste, o assistente recebe a indicação de ligar o Peek outra vez com essa permissão.

## O que vê o assistente e como o desligo?

Recebe o que permitiste: nomes, remetentes, transportadoras, números de seguimento, estados, dias previstos, pontos de levantamento e leituras das tuas encomendas, e a tua nota sobre uma encomenda com os nomes das fotos e PDF dela, nunca os ficheiros. Quando abre uma encomenda, recebe também o que o Peek guardou dos teus e-mails reencaminhados sobre ela: os artigos, o número do pedido, o código de levantamento ou de devolução e os dias para devolver (vê [como adicionar encomendas por e-mail](guide:add-parcels-by-email)). Nunca o nome do destinatário, nem o código postal ou os dígitos do telefone que indicaste: uma leitura que nomeia o destinatário, quem assinou, um código ou uma porta só lhe chega como a sua etapa, por exemplo «Entregue». O local de uma leitura fica como a transportadora o escreveu, por isso pode indicar a localidade de entrega e o seu código postal. Aplicam-se depois as regras de privacidade do fornecedor do assistente. O [aviso de privacidade](https://peektracker.com/privacy.html) do Peek diz o que o Peek guarda sobre cada assistente que ligas. Quando avisa o Peek de que o site de seguimento da transportadora mostra uma encomenda de outra forma, a equipa do Peek lê o aviso para corrigir o seguimento; o Peek guarda-o com o número de seguimento e o que o Peek mostrava, não com a tua conta.

Para desligar um assistente, no site do Peek ou na app:

:::steps
- Abre «Definições» | A partir do botão redondo no topo, com a primeira letra do teu endereço de e-mail.
- Seleciona «Assistentes» | Em «Entregas». Cada assistente mostra o que pode fazer e quando foi usado pela última vez.
- Seleciona «Desligar» | Ao lado do assistente.
:::

Também podes remover o Peek nas definições do próprio assistente. Uma ligação sem uso durante 60 dias termina sozinha, e apagar a tua conta Peek apaga os assistentes ligados a ela.

## Porque é que não consigo adicionar o Peek ao meu assistente?

Normalmente é o plano, o país ou a conta:

- **O teu plano ou o teu país.** Vê a tabela acima e, num plano de equipa ou de espaço de trabalho, pergunta ao proprietário ou ao administrador.
- **Não tens conta Peek.** Inicia sessão quando o assistente pedir, com um código de seis dígitos que o Peek te envia por e-mail, ou com Google ou Apple, quando o ecrã o oferecer. O teu primeiro início de sessão cria a conta.
- **O Peek pede-te que inicies sessão outra vez.** Permitir um assistente exige um início de sessão recente, mesmo com a sessão já iniciada: inicia sessão e depois seleciona «Permitir».
- **«Esta ligação não serve para ligar um assistente».** Volta a ligar a partir do teu assistente.

Há mais casos em «Se algo correr mal», na [página dos assistentes do Peek](https://peektracker.com/pt/assistants), e a [página de ajuda](https://peektracker.com/support.html) do Peek diz como contactar o Peek.

:::sources
- [Peek: Ligar o Peek ao Claude, ao ChatGPT ou ao Gemini](https://peektracker.com/pt/assistants) – quem pode, os passos de cada assistente, o que lhe pedir, o que o Peek partilha, se algo correr mal
- [Peek no GitHub: a configuração de cada assistente](https://github.com/plhery/peek-delivery-tracker/blob/main/src/assistants/setups.tsx) – passos e nomes dos menus, iniciar sessão antes do último passo
- [Peek no GitHub: textos em português](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/pt.json) – planos e locais, permissões, se algo correr mal
- [Peek no GitHub: as ferramentas dos assistentes](https://github.com/plhery/peek-delivery-tracker/blob/main/src/server/assistants/tools.ts) – o que um assistente pode listar, adicionar, editar e apagar, Amazon
- [ChatGPT: Meet dots (em inglês)](https://learn.chatgpt.com/docs/dots) – o navegador próprio de um dot na nuvem e o seu pedido de início de sessão
- [Peek no GitHub: o ecrã de consentimento](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/AssistantConsentScreen.tsx) – caixas de seleção, Permitir, início de sessão recente
- [Peek no GitHub: Definições, Assistentes](https://github.com/plhery/peek-delivery-tracker/blob/main/src/components/Assistants.tsx) – endereço, assistentes ligados, Desligar
- [Peek: Privacy notice (em inglês)](https://peektracker.com/privacy.html) – o que um assistente recebe, o que o Peek guarda, 60 dias, eliminação da conta
- [Peek no GitHub: Terms (em inglês)](https://github.com/plhery/peek-delivery-tracker/blob/main/TERMS.md) – grátis, sem taxas nem assinatura
- [Peek: Help (em inglês)](https://peektracker.com/support.html) – iniciar sessão com um código de seis dígitos
- [Claude Help Center: Get started with custom connectors using remote MCP (em inglês)](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) – passos do conector personalizado, um só no plano Free
- [Peek Parcel Tracker no diretório de plugins do ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31) – a página do Peek, «Install plugin»
- [OpenAI Help Center: Plugins in ChatGPT (em inglês)](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) – «Plugins» na barra lateral, na web, no computador e no telemóvel, «Install plugin», @ para usar um, disponibilidade consoante o plano, o espaço de trabalho e a região
- [OpenAI Help Center: Connecting and managing app accounts in ChatGPT (em inglês)](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) – «Connect», o início de sessão, «Settings > Plugins» para desligar
- [Gemini Apps Help: Connect & manage custom apps for Gemini Apps (em inglês)](https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop) – quem pode ligar uma app personalizada, histórico ativado, inglês, ligação na web
- [Google for Developers: Test, debug, and evaluate in Gemini Apps Developer Mode (em inglês)](https://developers.google.com/connected-apps/mcp/dev-mode/usage) – abrir o Developer Mode, adicionar um servidor como app personalizada, as suas janelas e botões
- [OpenClaw: Transports and OAuth (em inglês)](https://docs.openclaw.ai/cli/mcp/transports) – guardar um servidor com OAuth, `openclaw mcp login` com o Gateway ligado, `--callback-url`, um início de sessão partilhado
- [OpenClaw: Connect MCP servers (em inglês)](https://docs.openclaw.ai/tools/mcp) – os agentes usam as ferramentas de um servidor guardado a partir da mensagem seguinte
- [OpenClaw no GitHub: os comandos MCP e o Gateway (em inglês)](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-state-owner.ts) – `mcp set` guardado através do Gateway ligado
- [OpenClaw no GitHub: o início de sessão em servidores MCP (em inglês)](https://github.com/openclaw/openclaw/blob/v2026.12.1/src/cli/mcp-cli-oauth.ts) – `mcp login` com o Gateway ligado, e `--callback-url`
:::
