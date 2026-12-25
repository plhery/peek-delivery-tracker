---
title: Como saber qual é a transportadora pelo número de seguimento
description: Como saber qual é a transportadora pelo número de seguimento: formatos dos CTT, CTT Express, DPD, GLS, InPost, DHL, UPS (1Z) e o formato postal S10.
slug: como-saber-qual-e-a-transportadora
picture: Três etiquetas de seguimento divididas em partes coloridas, uma lupa sobre o código de país CH e o Pip, curioso.
published: 2026-10-09
updated: 2026-12-26
---

As letras e o comprimento de um número de seguimento revelam muitas vezes qual é a transportadora: `1Z` + 16 caracteres é UPS, 13 caracteres no formato postal S10 levam duas letras, nove algarismos e o país no fim (`PT` nos CTT, `CN` na China Post), e 22 ou 25 algarismos apontam para os CTT ou a CTT Express. Já os números só com 8, 10, 12 ou 14 algarismos (como InPost, DHL Express, DPD ou SEUR) são partilhados entre várias empresas — escreve o teu código abaixo para ver a que transportadoras corresponde.

:::checker
:::

## Como descobrir a transportadora pelo número de seguimento?

Quatro passos, por esta ordem:

:::steps
- Olha para as letras | São a melhor pista. `1Z` no início é UPS; duas letras no fim costumam ser de um operador postal, como os [CTT](carrier:ctt).
- Conta os caracteres | O comprimento raramente decide sozinho, mas põe transportadoras de parte. Não contes os espaços: estão lá só para facilitar a leitura e não fazem parte do número.
- Vê o e-mail | O e-mail ou o SMS de envio da loja costuma dizer qual é a transportadora, ou trazer uma ligação para a página de seguimento dela. Vale mais do que qualquer palpite.
- Experimenta nos sites | Introduz o número no site de cada transportadora possível. A que mostrar leituras desse número é a que tem a tua encomenda.
:::

Se não te apetecer fazer de detetive, [cola o número, uma ligação da transportadora ou o e-mail de envio inteiro](guide:track-without-carrier) no [Peek](/): ele encontra o número e deteta a transportadora entre mais de 5500. Os outros serviços que juntam várias transportadoras estão em [como seguir todas as encomendas num só lugar](guide:universal-tracker).

Quando a forma do número serve a mais do que uma transportadora, o verificador acima responde «Pode ser» e mostra as candidatas. No Peek, mal colas o número, ou sais do campo depois de o escreveres, a linha da transportadora mostra «A verificar serviços de seguimento…» enquanto o Peek pergunta às mais prováveis, até cinco de cada vez. Só conta a resposta sobre uma encomenda recente, porque as transportadoras voltam a usar números antigos. Se só uma conhecer o número, aparece o nome dela e «tem esta encomenda». Se forem várias, aparece, por exemplo, «3 transportadoras conhecem este número» e «escolhe a tua»: escolhe a que a mensagem de envio indica. Se nenhuma o conhecer ainda, lês «ainda não encontrada · o Peek continua a verificar».

## Como é o número de seguimento dos CTT, DPD, GLS, InPost, DHL e UPS?

Eis o que as transportadoras, e a norma postal, dizem sobre os números que mais vais encontrar em Portugal:

| Transportadora | Como é o número |
| --- | --- |
| CTT | os CTT chamam-lhe «código de envio»: normalmente 2 letras, 9 algarismos e 2 letras, como `RR000000005PT`; alguns envios têm um número só com algarismos, 22 ou 25, também a forma da [CTT Express](carrier:ctt-express) |
| CTT Express | «código de envio» de 22 algarismos: `00`, quatro algarismos, `00` e mais 14; com um contador de volume no fim, 25 algarismos. Não confundas com o CTT Expresso, o serviço expresso dos CTT em Portugal, que usa códigos dos CTT com letras (`DA`, `EA`, `EN` e outras) |
| DPD | «número de encomenda» de 14 algarismos; o Track & Trace da DPD também aceita o teu número de referência |
| GLS | «número de encomenda» ou «ID de Rastreamento», que vem em cada cartão de notificação; a GLS não indica o comprimento |
| [InPost](carrier:inpost) | «número de expedição»; o exemplo da página de seguimento tem 8 caracteres |
| [Mondial Relay](carrier:mondial-relay) | número de expedição de 8 algarismos; o site belga aceita também 10 e 12 algarismos, que nos dados de transportadoras que o Peek usa são um código da loja e o número de expedição, mais o número de ordem do volume nos de 12; o código de barras da etiqueta tem 26 algarismos; em Portugal, segue-se agora no inpost.pt |
| DHL | [DHL Express](carrier:dhl-express): 10 algarismos, nunca letras |
| [UPS](carrier:ups) | `1Z` + 16 letras e algarismos, 18 caracteres no total, como `1Z999AA10123456784`, um exemplo com um dígito de controlo UPS válido |
| [Correos Express](carrier:correos-express) | a Correos Express não publica um formato; nos dados de transportadoras que o Peek usa, 16 algarismos (também DHL eCommerce, Canada Post, TNT e Evri UK) ou 23 algarismos, ambos terminados num dígito de controlo; com 000 nas posições 15 a 17, o Peek toma um número de 23 algarismos por um da Australia Post |
| [SEUR](carrier:seur) | nos dados de transportadoras que o Peek usa, costuma ter 14 ou 21 algarismos, e um código de 7 também funciona; os de 14 são partilhados com a DPD, a BRT e outras |
| [MRW](carrier:mrw) | «Núm. expedição»; na etiqueta de exemplo da MRW, 12 algarismos por baixo do código de barras e, ao lado de «N.º Etiqueta», 5 algarismos, uma barra e 7 algarismos: tira a barra antes de o seguir. Cinco algarismos, uma letra e seis algarismos é uma forma vista em encomendas MRW, embora as páginas da MRW não a mostrem |
| [NACEX](carrier:nacex) | a caixa de seguimento da NACEX mostra `0000/00000000`: quatro algarismos da agência de onde a encomenda partiu, uma barra e oito algarismos do «Nº expedição»; a NACEX não fixa o comprimento |
| [Paack](carrier:paack) | número de pedido da loja ou código de barras da etiqueta, com o código postal de entrega; nos dados de transportadoras que o Peek usa, a maior parte destes números não tem forma fixa, por isso podem parecer de outra transportadora; as exceções são `PK` + 18 algarismos, que é da Paack (encomendas que entrega para a Evri International), `5340` + 14 algarismos e `94501369` + 15 algarismos, que o Peek dá logo à Paack, e três números de lojas que podem ser da Paack: o número de encomenda da SHEIN (`C` ou `E`, uma data de seis algarismos e mais 8), os 29 algarismos do El Corte Inglés começados por `00100909` e os 16 algarismos da Nike começados por `9451162004` |
| Ecoscooting | a página de seguimento não indica um formato; nos dados de transportadoras que o Peek usa, `CNPRT` + 20 algarismos é Ecoscooting |
| Amazon | nos dados de transportadoras que o Peek usa, `TBA` + 12 algarismos ou `PT` + 10 algarismos; explicados mais abaixo |
| [Cainiao](carrier:cainiao) (AliExpress) | a Cainiao não descreve os seus números; nos dados de transportadoras que o Peek usa, `LP` + 14 algarismos é provavelmente Cainiao, e `CNG` + 14 algarismos ou `DOFR` ou `CNFR` + 13 algarismos + `HD` é Cainiao |
| [YunExpress](carrier:yunexpress) | `YT` + 16 algarismos (`YT` + 13 algarismos é a YTO Express) |
| [Yanwen](carrier:yanwen) | `BYS` + 9 algarismos, ou duas letras, 9 algarismos e `YP` (`UL` e `UK` são os inícios mais comuns); a Yanwen não publica nenhum número de exemplo. `YW`, três letras e 12 algarismos é o seu serviço de entrega nos Estados Unidos |
| [4PX](carrier:4px) | `4PX` + 13 algarismos + `CN`; a 4PX não publica nenhum número de exemplo, e o site aceita de 5 a 50 letras e algarismos. `LP` + 13 algarismos + `CN` é provavelmente 4PX |
| [China Post](carrier:china-post), EMS | o formato postal terminado em `CN`; os números EMS internacionais começam por `E` |

### O que significam as letras de um código de envio dos CTT?

Segundo os CTT, o prefixo representa a solução de envio, ou seja, o produto que o remetente contratou, e o sufixo é geralmente o país de origem do envio ou o país que criou o código. Na ajuda dos CTT, os códigos estão separados pela primeira letra, porque é ela que decide o que podes mudar na entrega:

- `DA`, `DB`, `DC`, `DW`, `DX`, `DY` ou `DZ`: podes seguir a entrega e, no site ou na App CTT, mudar a morada ou o Ponto de Contacto CTT, escolher outra data ou pedir uma nova tentativa de entrega.
- `DS` ou `DT`: as alterações dependem do que o remetente contratou e só se pedem pela Linha de Apoio dos CTT.
- `DD`, `DE` e `DF`: só o remetente, cliente contratual dos CTT, pode pedir alterações; se quiseres mudar alguma coisa, fala com quem fez o envio. A mesma página põe também `DZ` nesta lista, apesar de o ter incluído na primeira.
- `C`, `G`, `L`, `O`, `R` ou `V`: consoante o que te enviaram, podes seguir a entrega, pedir um SIGA (nova tentativa, outra morada ou outra Loja ou Ponto CTT) ou, numa encomenda postal, prolongar o prazo de levantamento.

## Quantos algarismos tem um número de seguimento?

Não há um comprimento único. Estes são os comprimentos que as transportadoras indicam nas suas próprias páginas, e as sobreposições mostram porque é que um número só com algarismos pode ser de várias:

| Comprimento | Quem o usa |
| --- | --- |
| 8 caracteres | InPost, no exemplo da sua página de seguimento; Mondial Relay (8, 10 ou 12 algarismos) |
| 10 algarismos | DHL Express; [DHL eCommerce Iberia](carrier:dhl-ecommerce-es); Mondial Relay |
| 12 algarismos | MRW, na sua etiqueta de exemplo; Mondial Relay; [FedEx](carrier:fedex), nos dados de transportadoras que o Peek usa |
| 13 caracteres | o formato postal dos CTT e dos outros operadores postais |
| 14 algarismos | DPD; SEUR e La Poste (em França), nos dados de transportadoras que o Peek usa |
| 22 algarismos | CTT e CTT Express, só algarismos; USPS, nos EUA |
| 25 algarismos | CTT e CTT Express, só algarismos |

## Número que começa por TBA ou PT: é da Amazon?

Se tiver o comprimento certo, sim. Nos dados de transportadoras que o Peek usa, `TBA`, `TBC` ou `TBM` seguido de 12 algarismos é [Amazon Logistics](carrier:amazon-logistics), o serviço de entregas da própria Amazon, e o mesmo vale para um código de país como `PT` ou `ES` seguido de 10 algarismos. Em Portugal compras na Amazon.es, e é aí que segues a encomenda, em *Os meus pedidos*.

Não confundas com um código de envio dos CTT que *termina* em `PT`: esse tem 13 caracteres, duas letras no início e duas no fim.

## O formato postal: duas letras, nove algarismos, duas letras

Os operadores postais partilham um formato de 13 caracteres, definido pela União Postal Universal (UPU) na norma S10. Aqui fica ele, peça a peça:

:::anatomy RR 00000000 5 CH
- RR | Tipo de envio: R para correio registado
- 00000000 | Número de série, oito algarismos
- 5 | Dígito de controlo, calculado a partir do número de série
- CH | País que emitiu o número: a Suíça
:::

Na correspondência que atravessa uma fronteira, a primeira letra indica o tipo de envio. Dentro do próprio país, cada operador pode usar as letras à sua maneira, e é o que fazem os CTT com os códigos de envio começados por `D`.

- `E`: EMS, o serviço expresso dos correios
- `C`: encomenda postal
- `R`: correio registado
- `L`: carta com seguimento
- `V`: carta com valor declarado
- `U`: mercadoria enviada como carta, sem seguimento para ti

As duas últimas letras nem sempre são o país de partida. A UPU diz que o código de país não é um indicador fiável da origem geográfica de um envio: os correios suíços usam `CH` nos envios que expedem dos seus escritórios no estrangeiro, e os CTT dão números criados em Portugal, terminados em `PT`, a envios que os seus clientes contratuais expedem de Espanha, da China e de outros países.

O dígito de controlo serve para apanhar erros de escrita. Para testar um número:

1. Multiplica os oito algarismos do número de série por 8, 6, 4, 2, 3, 5, 9 e 7, e soma os resultados.
2. Divide por 11 e subtrai o resto a 11.
3. Se der 10, o dígito é 0; se der 11, é 5.

Para `RR000000005CH`, os oito algarismos do número de série são 0: a soma dá 0, que dividido por 11 deixa resto 0, e 11 − 0 = 11, por isso o dígito é 5. Se um número neste formato que copiaste à mão falhar o teste, procura um algarismo mal escrito ou dois trocados.

### Número que começa por UL ou UU: de quem é?

Se tiver 13 caracteres e acabar em duas letras, como `CN`, está no formato postal e é da série `U`: mercadoria enviada como carta. As duas últimas letras mostram que operador postal o emitiu. Um número mais comprido que comece por `UU` não está neste formato: procura a transportadora no e-mail de envio.

> Na correspondência que vem do estrangeiro, um número no formato postal começado por `U` (de `UA` a `UZ`) não é para seguires. A UPU reserva essa série para mercadoria enviada como carta, sem seguimento pensado para o cliente, e os correios belgas bpost dizem claramente que uma encomenda assim não se pode seguir. Não esperes que comece a atualizar mais tarde.

## Que números não são números de seguimento (encomenda, PIN e contentores)?

O número da encomenda na loja não funciona no site da transportadora (atenção: na DPD, o «número de encomenda» é o próprio número de seguimento, de 14 algarismos), e o PIN de um cacifo Locky ou de um Locker InPost só serve para o abrir. Onde está o número certo, e o que fazer se não tens nenhum: [onde encontrar o número de seguimento](guide:find-tracking-number).

O número de um contentor marítimo também não é um número de seguimento: três letras do proprietário, um `U`, seis algarismos e um algarismo de controlo, como `TEMU1234565` (inventado). Identifica um contentor de carga, não uma encomenda, e nenhuma transportadora segue uma encomenda por ele. No registo de códigos de proprietários de contentores mantido pelo Bureau International des Containers (BIC), `TEMU` é da Textainer, uma empresa de aluguer de contentores, e não da loja Temu. Se adicionares um e nenhuma transportadora responder, o Peek diz «Isto parece o número de um contentor marítimo. O número de seguimento está no e-mail de envio ou na página do pedido.» e propõe «Escolher a transportadora».

## Porque é que o número de seguimento muda em envios do estrangeiro?

Uma encomenda que atravessa uma fronteira muda muitas vezes de mãos, e cada empresa pode imprimir a sua etiqueta. A UPU permite que o operador postal que a recebe acrescente o seu próprio código de barras ao lado do original, desde que não seja no formato postal de 13 caracteres.

:::journey
- shop | Vendedor | Imprime a etiqueta e o primeiro número
- plane | Voo | Viaja com esse primeiro número
- customs | Alfândega | Controlo no teu país
- handover | Transportadora local | Pode pôr etiqueta e número próprios
- home | A tua porta | As últimas leituras podem aparecer só no número novo
:::

- **Os envios postais** são o caso fácil: a UPU só permite um número S10 por envio, por isso esse número costuma funcionar nos sites dos dois operadores postais.
- **Nos envios que os CTT mandam para fora**, depois de saírem de Portugal o Seguir objeto só mostra o que os países de trânsito e de destino passam aos CTT, e essa informação pode chegar tarde ou nem chegar.
- **Nos envios económicos do AliExpress**, a Cainiao diz que o seguimento acaba na entrega à transportadora local, e que o vendedor te pode dizer como contactar essa transportadora. Mais em [como seguir uma encomenda da China](guide:tracking-from-china).

Um número que não dá resultados nem sempre está mal escrito. Os CTT dão duas razões: o número pode servir apenas para [fins aduaneiros](guide:customs), ou o envio pode ser entregue em Portugal por outra empresa. Em qualquer dos casos, dizem para contactares o remetente. Em peektracker.com, se nenhuma transportadora responder a um número `1Z` de 17 caracteres, menos um do que os da UPS, o Peek diz «Começa como um número de seguimento de UPS, mas falta-lhe um carácter: pode estar mal escrito. Compara-o com a tua mensagem de envio.» Se o número está certo mas ainda não mostra novidades, lê [porque é que o tracking não atualiza](guide:tracking-not-updating).

:::sources
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – o formato postal, as letras, o dígito de controlo, o código de país, o código acrescentado no destino
- [CTT: Encontrar o código do envio](https://www.ctt.pt/ajuda/particulares/seguir-ou-alterar-entrega/seguir/encontrar-o-codigo-de-envio) – 2 letras, 9 algarismos e 2 letras, 22 ou 25 algarismos, o prefixo e o sufixo, números PT de envios do estrangeiro, números sem resultados, o PIN dos cacifos Locky
- [CTT: Tenho um código que começa por D](https://www.ctt.pt/ajuda/particulares/seguir-ou-alterar-entrega/alterar/tenho-um-codigo-que-comeca-por-d-o-que-posso-fazer) – o que se pode alterar consoante o prefixo D
- [CTT: Tenho um código que começa por C, G, L, O, R ou V](https://www.ctt.pt/ajuda/particulares/seguir-ou-alterar-entrega/alterar/tenho-um-codigo-que-comeca-por-c-g-l-o-r-u-ou-v-o-que-posso-fazer) – seguir, pedir um SIGA ou prolongar o levantamento
- [CTT: Objetos enviados para outros países que deixaram de ter informação](https://www.ctt.pt/ajuda/particulares/seguir-ou-alterar-entrega/seguir/objetos-enviados-para-outros-paises-pelos-ctt-e-que-deixaram-de-ter-informacao-no-seguir-objeto) – a informação depende dos países de trânsito e de destino
- [DPD Portugal: Track & Trace](https://www.dpd.com/pt/pt/receber-encomenda/track-trace/) – número de encomenda de 14 dígitos ou número de referência
- [GLS Portugal: Seguir um envio](https://gls-group.com/PT/pt/receber-envios/seguir-envio/) – números de encomenda ou ID de Rastreamento do cartão de notificação
- [InPost Portugal: Rastrear encomenda](https://www.inpost.pt/seguimento-do-envio/) – o número de expedição, o exemplo de 8 caracteres
- [InPost Portugal: Contactos e Apoio ao Cliente](https://www.inpost.pt/fala-connosco) – o PIN que abre o cacifo
- [Ecoscooting: seguimento](https://ecoscooting.com/) – o campo pede o número de seguimento, sem indicar formato
- [DHL Express Netherlands: DHL Express or DHL eCommerce number](https://www.dhlexpress.nl/en/consumer/faq/express-account-zendingsnummer/my-shipment-number-dhl-express-or-dhl-ecommerce) – 10 algarismos, nunca letras
- [Universal Parcel Scraper: UPS](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ups) – os números 1Z e o seu dígito de controlo
- [About Amazon EU: Amazon Prime now available to customers in Portugal](https://www.aboutamazon.eu/news/press-lounge/amazon-prime-now-available-to-customers-in-portugal) – em Portugal compra-se na Amazon.es, também em português
- [Universal Parcel Scraper: carrier catalog](https://github.com/plhery/universal-parcel-scraper/blob/main/data/catalog.json) – os formatos TBA, PT, ES, CNPRT, YT, LP, CNG, DOFR e CNFR, e os 16 e 23 algarismos da Correos Express, as formas 4PX e LP da 4PX, as formas BYS, YP e YW da Yanwen, os 22 e 25 algarismos da CTT Express, os 12 algarismos da FedEx e os 14 algarismos da SEUR e da La Poste, nos dados de transportadoras do Peek
- [NACEX Portugal: Página inicial](https://www.nacex.pt/) – a forma 0000/00000000 na caixa «Seguimento de envio»
- [NACEX Portugal: Seguimento](https://www.nacex.pt/irSeguimiento.do) – Agência e Nº expedição
- [YunExpress: YunTrack](https://www.yuntrack.com/) – números que começam por YT
- [Cainiao: Help centre](https://global.cainiao.com/helpDoc.htm) – sem seguimento depois da entrega à transportadora local nos envios económicos
- [bpost: Can I follow my parcel online? (em inglês)](https://www.bpost.be/en/faq/can-i-follow-my-parcel-online) – os códigos começados por U não se podem seguir
- [Mondial Relay Belgium: Suivi de colis](https://www.mondialrelay.be/fr-be/suivi-de-colis/) – 8, 10 ou 12 algarismos
- [Universal Parcel Scraper: Mondial Relay](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/mondial-relay) – o número de expedição de 8 algarismos, o código da loja e o número de ordem do volume, o código de barras de 26 algarismos, o seguimento no inpost.pt
- [InPost: Empresa de Encomendas InPost](https://www.inpost.pt/) – o mondialrelay.pt leva ao inpost.pt
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/blob/main/carriers/paack/README.md) – número de pedido ou código de barras da etiqueta, código postal, números sem forma fixa, exceto `PK`, `5340` e números de encomenda da SHEIN
- [MRW: ¿Cómo localizar su número de envío?](https://www.mrw.es/includes/numero_de_envio.html) – a etiqueta de exemplo, 12 algarismos e a forma com barra
- [4PX: Global Order Tracking](https://track.4px.com/) – 5 a 50 letras e algarismos
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – o seguimento da Yanwen, sem número de exemplo
- [CTT Express: Localizador de envíos](https://www.cttexpress.com/localizador-de-envios/) – o código de envio
- [USPS: Publication 199, Intelligent Mail package barcode](https://postalpro.usps.com/pub199) – 22 algarismos
- [Peek: Routing (em inglês)](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – como o Peek confirma a transportadora de um número ambíguo: até cinco de cada vez, só encomendas recentes, escolha tua quando várias o conhecem; número de contentor sem resposta de nenhuma transportadora: onde está o número de seguimento, escolher a transportadora; número com um carácter a menos ou a mais: talvez mal escrito
- [BIC: Container Identification Number (em inglês)](https://www.bic-code.org/identification-number/) – código do proprietário, U para os contentores de carga, número de série de seis algarismos e algarismo de controlo
- [BIC: Registered BIC Code TEMU (em inglês)](https://www.bic-code.org/bic-codes/temu/) – Textainer Equipment Management
- [Textainer (em inglês)](https://www.textainer.com/) – aluguer de contentores
:::
