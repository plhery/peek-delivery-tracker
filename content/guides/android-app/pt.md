---
title: Peek para Android no Google Play e no F-Droid
description: O Peek para Android está no Google Play e no F-Droid, e também no repositório F-Droid do próprio Peek e no GitHub. Sem conta. Adiciona o widget e partilha ligações.
slug: app-seguimento-encomendas-android
picture: Um telemóvel Android com o widget Encomendas no ecrã principal, e o Pip, a encomenda com cara, a espreitar por cima do telemóvel.
published: 2026-11-19
updated: 2026-12-25
---

O Peek para Android está no [Google Play](https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker) e no [F-Droid](https://f-droid.org/packages/com.plhery.peekdeliverytracker/), e também no repositório F-Droid do próprio Peek e no GitHub. Precisa do Android 12 ou posterior, não pede conta e acrescenta um widget «Encomendas» ao ecrã principal e «Adicionar ao Peek» ao menu de partilha.

Segue encomendas de mais de 5500 transportadoras: cola um número de seguimento, a ligação de uma transportadora ou um e-mail de envio inteiro, e o [Peek](/) descobre a transportadora e mostra o percurso num mapa. Se um texto tiver vários números de seguimento, o Peek adiciona até 10 encomendas de uma vez. É grátis, sem compras integradas nem anúncios. Para um iPhone, iPad ou Mac, vê [o Peek para iPhone, iPad e Mac](guide:iphone-app).

## O Peek está no Google Play?

Sim. No teu telemóvel Android, abre [o Peek no Google Play](https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker) e instala-o. O botão «Instalar o Peek» de [peektracker.com/android](https://peektracker.com/android), «Peek para Android», também leva lá, e a mesma página explica como o instalar sem o Google Play.

### Como instalo o Peek sem o Google Play?

Instala-o a partir do F-Droid, a loja de apps livres e de código aberto: abre [o Peek no F-Droid](https://f-droid.org/packages/com.plhery.peekdeliverytracker/) no telemóvel ou procura «Peek» na app F-Droid. O botão «Abrir o F-Droid» de [peektracker.com/android](https://peektracker.com/android), por baixo de «Sem o Google Play», também leva lá.

O F-Droid compila ele próprio cada versão a partir do código-fonte do Peek, por isso uma versão nova chega lá mais tarde do que ao repositório do próprio Peek e ao GitHub. Para receberes cada uma assim que sai, adiciona o repositório do Peek à app F-Droid:

:::steps
- Copia o endereço | Em [peektracker.com/android](https://peektracker.com/android), por baixo de «Sem o Google Play», toca em «Copiar o endereço».
- Adiciona o repositório | Na app F-Droid, vai a **Definições** › **Repositórios** › **+** e cola o endereço completo.
- Instala o Peek | Toca no repositório novo para ver as apps dele e instala «Peek». O F-Droid não instala nada até tu escolheres.
:::

Ou toca em «Abrir o GitHub» na mesma página: na versão mais recente das [versões do Peek no GitHub](https://github.com/plhery/peek-delivery-tracker/releases), toca no ficheiro .apk e deixa o teu navegador instalá-lo. Lá, a versão mais recente está marcada como «Latest».

Esta versão é assinada pelo Peek, não pela Google, por isso não pode atualizar por cima de uma cópia do Google Play, nem o contrário: se tens o Peek do Google Play, ou uma cópia antiga do repositório ou do GitHub, desinstala-a primeiro. O F-Droid, o repositório do Peek e o GitHub têm a mesma app assinada, por isso uma cópia de um atualiza-se a partir dos outros.

### Qual é a diferença entre a versão do Google Play e a do F-Droid?

| O quê | Versão do Google Play | Versão do F-Droid e do GitHub |
| --- | --- | --- |
| Serviços da Google | Firebase, ML Kit, Play Integrity | Nenhum |
| Leitor de códigos de barras | Sim | Não, e não pede autorização para a câmara |
| «Avaliar o Peek» nas Definições | Sim, abre a página do Peek no Google Play | Não |
| Notificações | Através dos serviços do Google Play | Através de uma app UnifiedPush como o ntfy, ou o Peek procura novidades mais ou menos de 15 em 15 minutos |
| Assinada e atualizada por | Google, através do Google Play | Peek, através do F-Droid, ou mais cedo através do seu próprio repositório |

As notificações de cada versão estão explicadas em [notificações de entrega de encomendas](guide:parcel-notifications).

## De que versão do Android precisa o Peek?

Android 12 ou posterior, nas duas versões. Um dispositivo sem câmara traseira também a pode instalar, só que sem o leitor.

Está disponível em onze idiomas: inglês, alemão, francês, italiano, espanhol, português, português do Brasil, polaco, russo, ucraniano e chinês simplificado. Escolhe um em «Definições» › «Preferências» › «Idioma» (as definições abrem-se a partir do botão Conta, no topo de Entregas) ou na definição de idioma por app do próprio Android. Se o escolheres nas definições do Peek, «Adicionar ao Peek», o nome do widget no seletor e o atalho «Adicionar uma encomenda» ficam no idioma do telemóvel; os textos do próprio widget seguem o do Peek.

## Posso usar o Peek no Android sem conta?

Podes. Cola um número de seguimento no primeiro ecrã e o Peek segue-o, listado só nesse telemóvel; o widget e o atalho para a próxima encomenda também funcionam. Entregas mostra «Todas as tuas encomendas num só lugar», com «Em todos os teus dispositivos e no ChatGPT, adicionadas a partir dos teus e-mails, e muito mais.» e um botão «Iniciar sessão».

O Peek esquece uma encomenda procurada 30 dias depois da entrega; a app guarda então a última resposta, marcada «Já não é atualizada», até a apagares. «Definições» › «Neste dispositivo» › «Esquecer todas» esquece-as todas de uma vez. As cópias de segurança do próprio telemóvel guardam as encomendas que ele segue e as preferências do Peek.

Uma conta acrescenta a mesma lista em todos os teus dispositivos e em peektracker.com, os Amigos, os e-mails de entrega e «Adicionar encomendas por e-mail» ([como adicionar encomendas por e-mail](guide:add-parcels-by-email)). Inicia sessão com «Continuar com o Google», «Iniciar sessão com e-mail» ou «Continuar com a Apple», que passa pelo site do Peek. Com sessão iniciada, «Definições» › «Entregas» › «Assistentes» liga o Peek a um assistente de IA: vê [o guia dos assistentes](guide:ai-assistants). «Explorar a demonstração», no ecrã de início de sessão, não precisa de conta. [Usar o Peek sem conta](guide:account-or-guest) compara as duas opções.

## Como adiciono o widget do Peek ao ecrã principal?

Adiciona «Encomendas», o único widget do Peek, a partir do seletor de widgets, onde aparece com a descrição «Vê num relance as encomendas a caminho, a próxima primeiro.» Os passos da Google:

:::steps
- Abre os widgets | Num ecrã principal, toca sem largar num espaço vazio e depois toca em **Widgets**.
- Procura o Peek | Toca no Peek para veres o widget dele, «Encomendas».
- Coloca-o | Toca sem largar no widget, arrasta-o para onde quiseres e levanta o dedo.
:::

A Google avisa que alguns destes passos só funcionam no Android 14 e em versões posteriores.

«Encomendas» começa com quatro células por duas e pode encolher até duas por duas. Lista as encomendas a caminho e depois as entregues no último dia, pela ordem do Peek. Cada encomenda abre a sua página; o resto do widget abre a tua lista. É redesenhado pelo menos de 20 em 20 minutos, e os dias mudam à meia-noite mesmo com a app fechada. Quando o [Peek IA](guide:peek-ai) tem uma estimativa para uma encomenda, o widget acrescenta «✦ Peek IA» e algumas palavras ao lado da data, onde couberem; «Definições» › «Preferências» › «Peek IA» desliga-o.

| O widget mostra | O que significa |
| --- | --- |
| «Não há encomendas a caminho» | Nenhuma encomenda está a caminho: «Adiciona um número ou ligação de seguimento para começar.» |

«Encomendas» é só para o ecrã principal: não há widget para o ecrã bloqueado, nem nada parecido com as Atividades em direto.

### O Peek tem atalhos no ícone da app?

Tem. Toca sem largar no ícone do Peek para veres «Adicionar uma encomenda», que abre o ecrã de adicionar, e um atalho com o nome da tua próxima encomenda a caminho, que a abre. Para fixar um no ecrã principal, toca nele sem largar e arrasta-o para o sítio. O Peek não tem frases de voz no Android: estes atalhos fazem as vezes das ações da Siri no iPhone.

## Como partilho uma ligação de seguimento com o Peek no Android?

Partilha-a e escolhe «Adicionar ao Peek», que aceita qualquer texto ou ligação partilhada.

:::steps
- Partilha | Partilha o número de seguimento, a ligação ou a página a partir de qualquer app e escolhe «Adicionar ao Peek».
- Guarda | No cartão que se abre, toca em «Guardar dados de seguimento». Diz «Guardado. Abre o Peek nos próximos 10 minutos para reveres e adicionares a tua encomenda.»
- Abre o Peek | Dentro desses 10 minutos, o ecrã de adicionar abre com os dados já preenchidos.
:::

As ligações de encomendas do Peek (peektracker.com/p/…) abrem na app depois de instalada. Para enviar uma encomenda a outra pessoa, vê [como partilhar o seguimento de uma encomenda](guide:share-parcel).

### O Peek consegue ler um código de barras no Android?

Só a versão do Google Play. Toca no ícone de código de barras no fim do campo de seguimento (lido em voz alta como «Ler código de barras»), no primeiro ecrã ou no ecrã de adicionar; com a lista vazia, há também um botão «Ler código de barras». «Ler um código de barras de seguimento» abre com a câmara traseira e segue o código de barras mais perto do centro. Se recusares a câmara, o leitor desaparece até a permitires nas definições do Android. Não sabes qual é o número de seguimento? Vê [onde encontrar o número de seguimento](guide:find-tracking-number).

:::sources
- [Peek: Peek para Android](https://peektracker.com/android) – o Google Play, o F-Droid, Android 12, o repositório F-Droid, o GitHub, a assinatura
- [Google Play: Peek](https://play.google.com/store/apps/details?id=com.plhery.peekdeliverytracker) – a ficha da app
- [F-Droid: Peek](https://f-droid.org/packages/com.plhery.peekdeliverytracker/) – a ficha da app no catálogo do F-Droid
- [Peek: app para Android (em inglês)](https://github.com/plhery/peek-delivery-tracker/blob/main/android/README.md) – as duas versões, a compilação do F-Droid a partir do código-fonte com a assinatura do Peek, conteúdo e atualização do widget, atalhos, chaves de assinatura, versões marcadas como Latest
- [Peek: entrada no F-Droid (em inglês)](https://github.com/plhery/peek-delivery-tracker/blob/main/android/fdroid/com.plhery.peekdeliverytracker.yml) – nome, que cópias anteriores desinstalar
- [F-Droid: How to Add a Repo to F-Droid (em inglês)](https://f-droid.org/en/tutorials/add-repo/) – Settings › Repositories › +, e depois escolher as apps a instalar
- [Peek: versões no GitHub](https://github.com/plhery/peek-delivery-tracker/releases) – os ficheiros .apk, a versão mais recente marcada como Latest
- [Peek: textos em português](https://github.com/plhery/peek-delivery-tracker/blob/main/shared/locales/pt.json) – cada etiqueta do Peek citada aqui
- [Peek: manifesto Android](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/AndroidManifest.xml) – Adicionar ao Peek, ligações de encomendas, câmara, cópias de segurança
- [Peek: o widget Encomendas](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/res/xml/parcels_widget.xml) – só no ecrã principal, os tamanhos
- [Peek: Peek IA no widget](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/kotlin/com/plhery/peekdeliverytracker/widget/WidgetPeekAi.kt) – «✦ Peek IA» ao lado da data de uma encomenda, onde couber
- [Peek: Definições](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/main/kotlin/com/plhery/peekdeliverytracker/ui/settings/SettingsSheet.kt) – Esquecer todas, Idioma, sem Atividades em direto, Peek IA
- [Peek: o leitor da versão do Google Play](https://github.com/plhery/peek-delivery-tracker/blob/main/android/app/src/play/kotlin/com/plhery/peekdeliverytracker/platform/CameraLabelScanner.kt) – códigos de barras, autorização da câmara
- [Peek: Support (em inglês)](https://peektracker.com/support.html) – sem conta, Forget all
- [Android Help: Add apps, shortcuts and widgets to your Home screens (em inglês)](https://support.google.com/android/answer/9450271?hl=en) – adicionar um widget, fixar um atalho, Android 14
:::
