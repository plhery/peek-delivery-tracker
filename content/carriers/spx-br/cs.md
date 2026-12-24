---
title: Sledování SPX Express Brazílie: objednávky Shopee a stavy
description: Sledujte zásilku SPX Express (Shopee Xpress) v Brazílii: čísla BR, portugalské stavy, 3 pokusy o doručení, Agência Shopee a vrácení peněz.
slug: spx-express-brazil-sledovani-zasilek
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) je vlastní logistická síť Shopee v Brazílii, která doručuje objednávky Entrega Padrão až ke dveřím (až 3 pokusy) nebo na výdejní místo Agência Shopee (uloženo 7 pracovních dnů). Sledujte své sledovací číslo `BR` v aplikaci Shopee („Eu“ > „Minhas Compras“ > „Status de Envio“), na webu spx.com.br nebo vložením do pole výše.

## Sledovací číslo SPX Express: kde ho najdete

V aplikaci Shopee přejděte na „Eu“ (Já) > „Minhas Compras“ (Moje nákupy), vyberte objednávku pod „A Caminho“ (Na cestě; některé články Shopee tomu říkají „A Receber“, K převzetí) a poté klepněte na „Status de Envio“ (stav zásilky) pro každou aktualizaci. Shopee tam sledovací číslo doplní automaticky, jakmile existuje, spolu s odhadovaným datem doručení.

Toto jsou tvary, které Peek zná (číslice jsou vymyšlené):

| Tvar | Co to je |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 číslic a jedna koncová číslice. |
| `BR482910573649X` | SPX Express: `BR`, 12 číslic a jedno koncové písmeno. |
| `BR482910573649XSPXLM48291057` | SPX Express: takové číslo následované `SPXLM` a 8 číslicemi, jako na štítku tržiště. |
| `EA482910576BR` | Dvě písmena, devět číslic a `BR`: kód [Correios](carrier:correios-br), nikoli SPX. |

ID objednávky („ID do pedido“) není sledovací číslo, ale Shopee si ho může vyžádat při kontaktu se zákaznickým servisem.

Ne každá objednávka ze Shopee jde přes SPX. Shopee uvádí Entrega Padrão (Shopee Xpress), Entrega Correios, jejíž kód funguje i na webu Correios, a Entrega do Vendedor, kde doručuje a stav aktualizuje sám prodejce. Pro objednávky ze zahraničí Shopee uvádí Correios, s lokálním sledovacím číslem v aplikaci, nebo svého partnera Anjun Courier. Přesto má vlastní sledování SPX řádky i pro část zásilek ze zahraničí (níže).

## Co znamenají sledovací stavy SPX

SPX píše své sledování v portugalštině; některé řádky končí místem za dvojtečkou.

| Řádek od SPX | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Pedido em preparação` | „Objednávka se připravuje“: prodejce ji chystá. | „Label created“ |
| `Pedido postado …` | „Objednávka podána“: prodejce ji odevzdal na podacím místě (spx.com.br přidává město); SPX si ji odtud vyzvedne. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Vaše objednávka byla vyzvednuta“: SPX ji má. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Dorazila do logistického centra. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Opustila logistické centrum. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Třídí se; SPX uvádí, že nové aktualizace lze čekat do 1 dne. | „In transit“ |
| `Pedido em trânsito` | Na cestě mezi centry. Mezi státy nebo vzdálenými městy, uvádí Shopee, stráví zásilka dny v přepravním kamionu a další řádek se objeví až po vyložení a naskenování v distribučním centru ve vašem státě. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | V rozvozu na vaši adresu během několika příštích hodin. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Doručení se ten den nepodařilo dokončit; SPX uvádí, že se na vaší adrese pokusí znovu co nejdříve. Viz pokusy níže. | „Delivery attempted“ |
| `Pedido entregue` | Doručeno. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Vrací se zpět prodejci; delší řádek jen přidává „prosím čekejte“. | Na cestě zpět k odesílateli |
| `Pedido devolvido` | Vráceno prodejci. | „Returned to sender“ |
| `Pedido descartado` | Po neúspěšném doručení byla zásilka zlikvidována: nebyla doručena ani vrácena prodejci. Zeptejte se na ni Shopee. | „Needs attention“ |

Některé zásilky místo toho dostávají řádky od vlastní rozvozové flotily SPX začínající na `Seu pacote`, mimo jiné `Seu pacote foi recebido pelo centro de triagem` (v třídicím centru), `Seu pacote foi recebido pelo centro de distribuição` (v centru, které doručuje k vám), `Seu pacote está sendo entregue pelo entregador` (v rozvozu nejprve s hubem; samotný řádek odeslaný v den vytvoření objednávky se vyhodnocuje jako na cestě) a `Seu pacote foi entregue` (doručeno). Peek u nich zobrazuje stejné fáze, například „Out for delivery“.

**Zásilky ze zahraničí.** Řádky začínající `[China]` jsou skeny v Číně, například `[China]O pedido foi liberado na alfândega de exportação` (prošla vývozní celnicí). Pak následují `Pedido chegou no Brasil` (dorazila do Brazílie), `Pedido está na alfândega de importação` (na brazilské dovozní celnici), `Pedido em inspeção na alfândega de importação` (při celní kontrole) a anglické `Import Customs Cleared`: celnice ji propustila. Peek ukazuje „At customs“ pro oba celní řádky a po `Import Customs Cleared` znovu „In transit“.

Jeden řádek je špatná zpráva: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Celnice dovoz zamítla a zásilka bude vrácena nebo zabavena; Peek zobrazuje „Needs attention“. Obraťte se na Shopee: vrácení peněz u objednávek ze zahraničí postupuje obvyklým způsobem (níže).

## Doručení SPX: pokusy, heslo a Agência Shopee

**Doba doručení.** Ani vy, ani prodejce nemůžete rezervovat datum nebo čas doručení. Shopee uvádí 1 až 25 pracovních dnů u objednávek od prodejců v Brazílii, počítáno od vyzvednutí, a obvykle 30 až 50 kalendářních dnů u mezinárodních objednávek. Stránka objednávky zobrazuje vaše odhadované datum.

**Pokusy.** Doručovací partneři Shopee provádějí 3 pokusy, než se objednávka vrátí prodejci, a za neúspěšné doručení se peníze vracejí automaticky. Adresu lze změnit pouze jednou před potvrzením platby. Poté Shopee radí nechat pokusy vypršet a přijmout vrácení peněz.

**Heslo (palavra-chave).** Některé objednávky dostanou náhodné heslo, které řeknete řidiči u dveří; zásilku může převzít jen ten, kdo ho zná. Je na stránce objednávky i v e-mailu a oznámení od Shopee. Pokud nebudete doma, předejte ho někomu, komu důvěřujete, například sousedovi nebo vrátnému (porteiro) vašeho domu. Nikdy ho neříkejte, dokud nemáte zásilku v rukou, a odmítněte doručení na jiné jméno nebo adresu.

**Vyzvednutí v Agência Shopee („Retire Fácil“).** Kde je to k dispozici, vyberte tuto možnost u pokladny pod „Opção de Envio“ (možnost dopravy) > „Ver mais“ (zobrazit více) > „Retire Fácil“ (snadné vyzvednutí); později nelze přepnout na doručení domů. Když zásilka dorazí, Shopee pošle PIN přes WhatsApp, e-mailem nebo v aplikaci, kde stránka objednávky uvádí i poslední den pro vyzvednutí. U přepážky ukažte PIN a sledovací číslo; kdokoli s obojím může zásilku vyzvednout za vás. Máte 7 pracovních dnů, pak ji SPX odveze zpět. Pokud je pobočka dočasně nedostupná, může Shopee doručit na vaši výchozí adresu. [Mapa SPX](https://spx.com.br/service-point) vyhledá pobočky: zvolte „Retirar um pacote“ (vyzvednout zásilku).

## Zásilky ze zahraničí: Remessa Conforme a daně

Receita Federal uvádí Shopee mezi obchody certifikovanými v programu Remessa Conforme (PRC). V certifikovaném obchodě se dovozní clo a daň ICMS platí při placení objednávky. Zkontrolujte, zda se daně zobrazují na obrazovce pokladny: pokud ne, Receita uvádí, že budou vyměřeny až po příchodu zásilky a přijdete o sníženou celní sazbu.

Sazby na stránce Receita (aktualizováno 12. června 2026):

- **Dovozní clo** v certifikovaném obchodě, pro zásilku soukromé osobě, u prohlášení registrovaných od 12. května 2026: 0 % do celní hodnoty US$50 (zboží, doprava a pojištění); nad US$50 pak 60 % s odečtením ekvivalentu US$30 ze cla.
- **ICMS**, daň jednotlivého státu: aktuálně 17 % až 20 % podle státu, bez ohledu na certifikaci obchodu.

Shopee uvádí, že nepravidelné daňové číslo CPF může zablokovat mezinárodní nákup a dovozní daně se nevracejí. Pokud celnice zadrží objednávku doručovanou přes Anjun Courier, Shopee vyžaduje doklad o platbě a ceně, kopii dokladu totožnosti a formulář hodnoty Receita (RCV). U zásilky Correios zkontrolujte případné nedořešené položky ve sledování Correios; viz [Correios Brazil](carrier:correios-br). Receita k výběru těchto daní neposílá složenky (boletos), nevolá ani neposílá e-maily.

## Zásilka SPX se neaktualizuje, má zpoždění nebo nedorazila

**Dny bez aktualizace.** Shopee uvádí, že je to běžné: sledování se změní až při naskenování zásilky v novém centru, takže dlouhé přesuny mezi státy, víkendy a fronty v hubech nechávají stav beze změny. Součástí plánu je i trasa, která se zdánlivě vzdaluje od vás. Obvykle se objeví několik kroků najednou, jakmile jde zásilka do rozvozu. Viz [sledování se neaktualizuje](guide:tracking-not-updating).

**Číslo nefunguje.** Zásilka možná ještě nebyla vyzvednuta, nebo je číslo chybné či zatím není v systému. Zeptejte se prodejce v chatu Shopee; Shopee uvádí, že to neznamená, že je zásilka ztracená.

**Zpoždění.** Počkejte, až uplyne odhadované datum. Od té chvíle můžete požádat o vrácení peněz: „Eu“ > „A Caminho“ > objednávka > „Pedido de Reembolso“ (žádost o vrácení peněz), důvod „Não recebi o pedido“ (Objednávku jsem neobdržel). Prodejce má 2 dny na odpověď, jinak vrácení peněz proběhne automaticky. Shopee uvádí, že většina opožděných objednávek dorazí do 5 dnů od odhadovaného data.

**Doručeno, ale neobdrženo.** Zeptejte se sousedů, rodiny a recepce či vrátného (porteiro) ve vašem domě, pak požádejte o vrácení peněz v aplikaci: u Entrega Padrão do 7 dnů od doručení. Shopee může nechat dopravce věc prověřit („acareação“): může vás kontaktovat přes WhatsApp nebo e-mailem, nebo se může vrátit řidič. Více v průvodci [doručeno, ale neobdrženo](guide:delivered-not-received).

**Vráceno.** Po řádku `Pedido será devolvido ao vendedor` je zásilka na cestě zpět. Shopee za neúspěšné doručení vrací peníze automaticky; viz [vráceno odesílateli](guide:returned-to-sender).

## Kontakt na SPX Express: řešte přes Shopee

Shopee uvádí, že dopravce nemůžete kontaktovat přímo ohledně sledování nebo doručení: vše řeší Shopee v rámci své Garantia Shopee (záruky Shopee). Jak kontaktovat Shopee:

- **Chat Shopee**: v aplikaci „Eu“ > „Central de Ajuda“ (Centrum nápovědy), sjeďte k „Atendimento ao Cliente“ (Zákaznický servis) a vyberte „Chat Shopee“. Pondělí až pátek 8:00 až 22:00, víkendy 8:00 až 20:00 času Brasília.
- **Formulář žádosti**: kdykoli ze [stránky provozní doby zákaznického servisu](https://help.shopee.com.br/portal/4/article/141507). Připravte si ID objednávky.
- **Nevhodné chování řidiče**, například žádost o peníze navíc: nahlaste to přes Chat Shopee.
- **Stále nevyřešeno?** Shopee Brasil je na vládní platformě pro stížnosti [consumidor.gov.br](https://www.consumidor.gov.br). Firmy se tam zavazují odpovědět do 10 dnů. Potřebujete účet gov.br na stříbrné nebo zlaté úrovni.

> Shopee vás kontaktuje pouze oficiálními kanály, jako je aplikace, ověřené účty na sociálních sítích nebo e-maily končící na shopee.com. Dopravné se vždy platí v aplikaci: zpráva žádající platbu dopravy jinde je podvod. Viz [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledování zásilky SPX Express s Peekem

[Peek](/) rozpozná SPX Express Brazil okamžitě podle čísla `BR` s 12 číslicemi a koncovou číslicí nebo písmenem. Sledovací odkaz ze spx.com.br (`/track?` nebo `/detail/` s číslem) určí SPX také, i když ho textová zpráva uvádí bez `https://`. Vyhledávání SPX v Peeku přijímá jen čísla `BR`, nikoli ID objednávek Shopee.

Peek čte stejné sledování jako spx.com.br a zobrazuje stav, vlastní řádky SPX (v portugalštině, pár v angličtině), místo udávané SPX pro skeny v jeho centrech, hubech a přístavech i čas doručení. Zobrazuje také některé řádky, které stránka SPX skrývá, například `Seu pedido chegou ao último centro logístico` (dorazila do posledního logistického centra) nebo neúspěšné vyzvednutí u prodejce („Label created“). Když neúspěšné vyzvednutí následuje po `Pedido postado …`, stalo se na podacím místě: zásilka tam zůstává a Peek zobrazuje „Received by carrier“, pokud SPX neuvádí, že prodejce objednávku nepřipravil („Label created“). Chybí odhadované datum doručení, hmotnost, výdejní místo i doručující partner. Na sdíleném odkazu zobrazuje řádek doručení jen „Delivered“ bez jména osoby, která zásilku převzala. Objednávka, její heslo, PIN pro Agência a vrácení peněz zůstávají v aplikaci Shopee.

Dokud SPX číslo ještě nezná, Peek zobrazuje „Waiting for SPX Express Brazil“ a dál kontroluje. Pokud ho SPX nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. Pokud je zásilka stále na cestě a 4 dny nepřibyde nový sken, Peek zobrazí „Get help from SPX Express Brazil“, což otevře stránku s provozní dobou zákaznického servisu Shopee.

Dokud máte zásilku otevřenou nebo v den jejího doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut, nebo každé 2 minuty od 6:00 místního času v den, kdy SPX naskenuje zásilku do rozvozu, dokud odpovídá vlastní sledování SPX; jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den, dokud ji máte otevřenou nebo máte zapnutá oznámení. Po dvou dnech bez zpráv (12 hodin, dokud zásilka stále ukazuje „Label created“ nebo „Received by carrier“) Peek kontroluje každou hodinu, a každých 6 hodin po sedmi dnech bez novinek ve stavu „Label created“. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat v režimech „Every scan“, „Important steps“ nebo „Delivery only“. Nemůže za vás kontaktovat SPX ani Shopee.

## Otázky ke sledování SPX Express Brazil

### Je SPX Express totéž co Shopee v Brazílii?

Ano, je to vlastní oficiální logistická síť Shopee v Brazílii, kterou provozuje SPX Express Brasil Ltda. prostřednictvím více než 100 logistických hubů a 11 distribučních center.

### Jak sledovat číslo zásilky BR u SPX Express?

Otevřete aplikaci Shopee („Eu“ > „Minhas Compras“ > vaše objednávka > „Status de Envio“), zadejte sledovací číslo `BR` na spx.com.br nebo ho vložte do Peeku výše.

### Co znamená „Pedido em rota de entrega para seu endereço“?

Zásilka je v rozvozu na vaši adresu a SPX uvádí, že ji máte očekávat během několika příštích hodin. Pokud má objednávka heslo pro doručení (palavra-chave), připravte si ho pro řidiče.

### Jak dlouho trvá doručení SPX Express a kolik pokusů provádí?

Shopee uvádí 1 až 25 pracovních dnů od vyzvednutí pro objednávky v rámci Brazílie a obecně 30 až 50 kalendářních dnů pro mezinárodní objednávky. Partneři provádějí 3 pokusy o doručení před vrácením zásilky k automatickému vrácení peněz; výdejní místa Agência Shopee ukládají zásilky po dobu 7 pracovních dnů.

### Mohu kontaktovat SPX Express Brazil přímo?

Shopee říká ne: veškeré sledování, problémy s doručením a vrácení peněz řeší přes Chat Shopee (pondělí až pátek 8:00 až 22:00, víkendy 8:00 až 20:00 času Brasília) nebo formulář žádosti zákaznického servisu.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – integrovaná logistika Shopee v Brazílii, huby a distribuční centra, sledovací pole, vyhledávač Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – sledování v aplikaci Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – mapa poboček, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – vlastní oficiální logistika Shopee v Brazílii
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – název, vyzvednutí, distribuční centrum, partneři
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – typy doručení, sledování v aplikaci, žádný přímý kontakt na dopravce, 3 pokusy
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – kódy Correios
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – sledovací číslo sdílené automaticky
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – odhadované datum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ID objednávky
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – doručení prodejcem a sledovací odkaz
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios pro objednávky ze zahraničí
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios nebo Anjun Courier, dokumenty, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 až 25 pracovních dnů, 30 až 50 dnů
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – bez rezervace termínu, pokusy, automatické vrácení peněz
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – změny adresy
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – heslo, 3 pokusy, vrácení peněz
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – někdo, komu důvěřujete
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – odmítnutí chybného doručení
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, oznámení, PIN, lhůta
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN a sledovací číslo, 7 pracovních dnů, SPX ji vezme zpět, bez přepnutí, přesměrování
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – žádné denní aktualizace, dny v kamionu mezi státy, 5 dnů po odhadovaném datu
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – změny trasy
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – důvody, zeptat se prodejce
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – postup vrácení peněz, 2 dny pro prodejce
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – kontroly, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dnů po doručení
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, provozní doba
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – provozní doba, formulář žádosti
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – nahlášení řidiče
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – oficiální kanály, dopravné se platí v aplikaci
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – nepravidelné CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – stejné kroky vrácení peněz, dovozní daně se nevracejí
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – sazby od 12. května 2026, ICMS, platba, podvody
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – daně u pokladny
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee certifikována
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dnů, úroveň účtu gov.br
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – stavové řádky SPX, tvary čísel, odkazy, co Peek zobrazuje
:::
