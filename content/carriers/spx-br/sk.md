---
title: Sledovanie SPX Express Brazília: objednávky Shopee a stavy
description: Sledujte zásielku SPX Express (Shopee Xpress) v Brazílii: čísla BR, portugalské stavy, 3 pokusy o doručenie, Agência Shopee a vrátenie peňazí.
slug: spx-express-brazil-sledovanie-zasielok
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) je vlastná logistická sieť Shopee v Brazílii, ktorá doručuje objednávky Entrega Padrão k vašim dverám (až 3 pokusy) alebo na výdajné miesto Agência Shopee (uložené 7 pracovných dní). Sledujte svoje sledovacie číslo `BR` v aplikácii Shopee („Eu“ > „Minhas Compras“ > „Status de Envio“), na stránke spx.com.br alebo vložením do poľa vyššie.

## Sledovacie číslo SPX Express: kde ho nájdete

V aplikácii Shopee prejdite na „Eu“ (Ja) > „Minhas Compras“ (Moje nákupy), vyberte objednávku pod „A Caminho“ (Na ceste; niektoré články Shopee to nazývajú „A Receber“, Na prevzatie) a potom ťuknite na „Status de Envio“ (stav zásielky) pre každú aktualizáciu. Shopee tam sledovacie číslo pridá automaticky hneď ako existuje, spolu s odhadovaným dátumom doručenia.

Toto sú tvary, ktoré Peek pozná (číslice sú vymyslené):

| Tvar | Čo to je |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 číslic a posledná číslica. |
| `BR482910573649X` | SPX Express: `BR`, 12 číslic a posledné písmeno. |
| `BR482910573649XSPXLM48291057` | SPX Express: takéto číslo nasledované `SPXLM` a 8 číslicami, ako na štítku trhoviska. |
| `EA482910576BR` | Dve písmená, deväť číslic a `BR`: kód [Correios](carrier:correios-br), nie SPX. |

ID objednávky („ID do pedido“) nie je sledovacie číslo, ale Shopee si ho môže vypýtať, keď kontaktujete zákaznícky servis.

Nie každá objednávka zo Shopee ide cez SPX. Shopee uvádza Entrega Padrão (Shopee Xpress), Entrega Correios, ktorej kód funguje aj na stránke Correios, a Entrega do Vendedor, kde predajca doručuje a aktualizuje stav sám. Pre objednávky zo zahraničia Shopee uvádza Correios, s lokálnym sledovacím číslom v aplikácii, alebo svojho partnera Anjun Courier. Napriek tomu má vlastné sledovanie SPX riadky aj pre časť zásielok zo zahraničia (nižšie).

## Čo znamenajú sledovacie stavy SPX

SPX píše svoje sledovanie po portugalsky; niektoré riadky končia miestom za dvojbodkou.

| Riadok od SPX | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Pedido em preparação` | „Objednávka sa pripravuje“: predajca ju chystá. | „Label created“ |
| `Pedido postado …` | „Objednávka podaná“: predajca ju odovzdal na podacom mieste (spx.com.br pridáva mesto); SPX ju odtiaľ vyzdvihne. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Vaša objednávka bola vyzdvihnutá“: SPX ju má. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Dorazila do logistického centra. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Opustila logistické centrum. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Triedi sa; SPX uvádza, že nové aktualizácie možno čakať do 1 dňa. | „In transit“ |
| `Pedido em trânsito` | Na ceste medzi centrami. Medzi štátmi alebo vzdialenými mestami, uvádza Shopee, strávi zásielka dni v prepravnom kamióne a ďalší riadok príde až po vyložení a naskenovaní v distribučnom centre vo vašom štáte. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | V rozvoze na vašu adresu počas najbližších hodín. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Doručenie sa ten deň nepodarilo dokončiť; SPX uvádza, že sa na vašej adrese pokúsi znova čo najskôr. Pozri pokusy nižšie. | „Delivery attempted“ |
| `Pedido entregue` | Doručené. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Vracia sa späť predajcovi; dlhší riadok iba pridáva „prosím počkajte“. | Na ceste späť k odosielateľovi |
| `Pedido devolvido` | Vrátené predajcovi. | „Returned to sender“ |
| `Pedido descartado` | Po neúspešnom doručení bola zásielka zlikvidovaná: nebola doručená ani vrátená predajcovi. Opýtajte sa na ňu Shopee. | „Needs attention“ |

Niektoré zásielky namiesto toho dostávajú riadky od vlastnej rozvozovej flotily SPX začínajúce na `Seu pacote`, medzi nimi `Seu pacote foi recebido pelo centro de triagem` (v triediacom centre), `Seu pacote foi recebido pelo centro de distribuição` (v centre, ktoré doručuje vám), `Seu pacote está sendo entregue pelo entregador` (v rozvoze najprv s hubom; samotný riadok odoslaný v deň vytvorenia objednávky sa číta ako na ceste) a `Seu pacote foi entregue` (doručené). Peek pre ne zobrazuje tie isté fázy, napríklad „Out for delivery“.

**Zásielky zo zahraničia.** Riadky začínajúce `[China]` sú skeny v Číne, napríklad `[China]O pedido foi liberado na alfândega de exportação` (prešla vývoznou colnicou). Potom nasledujú `Pedido chegou no Brasil` (dorazila do Brazílie), `Pedido está na alfândega de importação` (na brazílskej dovoznej colnici), `Pedido em inspeção na alfândega de importação` (na kontrole) a anglické `Import Customs Cleared`: colnica ju uvoľnila. Peek zobrazuje „At customs“ pre oba colné riadky a potom po `Import Customs Cleared` znova „In transit“.

Jeden riadok je zlá správa: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Colnica dovoz zamietla a zásielka bude vrátená alebo zhabaná; Peek zobrazuje „Needs attention“. Obráťte sa na Shopee: vrátenie peňazí za objednávky zo zahraničia postupuje obvyklým spôsobom (nižšie).

## Doručenie SPX: pokusy, heslo a Agência Shopee

**Lehota.** Ani vy, ani predajca si nemôžete rezervovať dátum alebo čas doručenia. Shopee uvádza 1 až 25 pracovných dní pre objednávky od predajcov v Brazílii, rátané od vyzdvihnutia, a spravidla 30 až 50 kalendárnych dní pre medzinárodné objednávky. Stránka objednávky zobrazuje váš odhadovaný dátum.

**Pokusy.** Doručovací partneri Shopee urobia 3 pokusy, kým sa objednávka vráti predajcovi, a za neúspešné doručenie sa peniaze vracajú automaticky. Adresu možno zmeniť len raz, pred potvrdením platby. Potom Shopee odporúča nechať pokusy uplynúť a vziať si vrátenie peňazí.

**Heslo (palavra-chave).** Niektoré objednávky dostanú náhodné heslo, ktoré poviete vodičovi pri dverách; zásielku môže prevziať len ten, kto ho pozná. Je na stránke objednávky aj v e-maile a oznámení od Shopee. Ak nebudete doma, dajte ho niekomu, komu dôverujete, napríklad susedovi alebo vrátnikovi (porteiro) vašej budovy. Nikdy ho neprezrádzajte skôr, než máte zásielku v rukách, a odmietnite doručenie na iné meno alebo adresu.

**Vyzdvihnutie v Agência Shopee („Retire Fácil“).** Kde je to dostupné, vyberte túto možnosť v pokladni pod „Opção de Envio“ (možnosť dopravy) > „Ver mais“ (zobraziť viac) > „Retire Fácil“ (jednoduché vyzdvihnutie); neskôr nemožno prepnúť na doručenie domov. Keď zásielka dorazí, Shopee pošle PIN cez WhatsApp, e-mailom alebo v aplikácii, kde stránka objednávky zobrazuje aj posledný deň vyzdvihnutia. Pri pulte ukážte PIN a sledovacie číslo; ktokoľvek s oboma údajmi ju môže vyzdvihnúť za vás. Máte 7 pracovných dní, potom ju SPX vezme späť. Ak je pobočka dočasne nedostupná, Shopee môže doručiť na vašu predvolenú adresu. [Mapa SPX](https://spx.com.br/service-point) nájde pobočky: vyberte „Retirar um pacote“ (vyzdvihnúť balík).

## Zásielky zo zahraničia: Remessa Conforme a dane

Receita Federal uvádza Shopee medzi obchodmi certifikovanými v programe Remessa Conforme (PRC). V certifikovanom obchode sa dovozné clo a daň ICMS platia pri pokladni. Skontrolujte, či sa dane zobrazujú na obrazovke pokladne: ak nie, Receita uvádza, že sa vyrubia až po príchode zásielky a stratíte zníženú sadzbu cla.

Sadzby na stránke Receita (aktualizované 12. júna 2026):

- **Dovozné clo** v certifikovanom obchode, pre zásielku súkromnej osobe, pri vyhláseniach zaregistrovaných od 12. mája 2026: 0 % do colnej hodnoty US$50 (tovar, preprava a poistenie); nad US$50 je to 60 % s odpočítaním ekvivalentu US$30 z cla.
- **ICMS**, štátna daň: momentálne 17 % až 20 % podľa štátu, bez ohľadu na certifikáciu obchodu.

Shopee uvádza, že nepravidelné daňové číslo CPF môže zablokovať medzinárodný nákup a dovozné dane sa nevracajú. Ak colnica zadrží objednávku doručovanú cez Anjun Courier, Shopee žiada doklad o platbe a cene, kópiu dokladu totožnosti a formulár hodnoty Receita (RCV). Pri zásielke Correios skontrolujte prípadné nevybavené položky v sledovaní Correios; pozri [Correios Brazil](carrier:correios-br). Receita na výber týchto daní neposiela platobné lístky (boletos), nevolá ani neposiela e-maily.

## Zásielka SPX sa neaktualizuje, mešká alebo neprišla

**Dni bez aktualizácie.** Shopee uvádza, že je to bežné: sledovanie sa mení len pri skene zásielky v novom centre, takže dlhé presuny medzi štátmi, víkendy a rady v huboch nechávajú stav bez pohybu. Súčasťou plánu je aj trasa, ktorá sa zdanlivo vzďaľuje od vás. Zvyčajne sa objaví viacero krokov naraz, keď zásielka ide do rozvozu. Pozri [sledovanie sa neaktualizuje](guide:tracking-not-updating).

**Číslo nefunguje.** Zásielka možno ešte nebola vyzdvihnutá, alebo je číslo nesprávne či zatiaľ nie je v systéme. Opýtajte sa predajcu v chate Shopee; Shopee uvádza, že to neznamená stratu zásielky.

**Mešká.** Počkajte, kým uplynie odhadovaný dátum. Odvtedy môžete požiadať o vrátenie peňazí: „Eu“ > „A Caminho“ > objednávka > „Pedido de Reembolso“ (žiadosť o vrátenie peňazí), dôvod „Não recebi o pedido“ (Objednávku som nedostal). Predajca má 2 dni na odpoveď, inak vrátenie peňazí prebehne automaticky. Shopee uvádza, že väčšina oneskorených objednávok dorazí do 5 dní od odhadovaného dátumu.

**Doručené, ale nedostané.** Overte u susedov, rodiny a na recepcii či u vrátnika (porteiro) vašej budovy, potom požiadajte o vrátenie peňazí v aplikácii: pre Entrega Padrão do 7 dní od doručenia. Shopee môže nechať dopravcu vec prešetriť („acareação“): môže vás kontaktovať cez WhatsApp alebo e-mailom, alebo sa môže vrátiť vodič. Viac v návode [doručené, ale nedostané](guide:delivered-not-received).

**Vrátené.** Po riadku `Pedido será devolvido ao vendedor` je zásielka na ceste späť. Shopee za neúspešné doručenie vracia peniaze automaticky; pozri [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt na SPX Express: riešte cez Shopee

Shopee uvádza, že dopravcu nemôžete kontaktovať priamo ohľadom sledovania alebo doručenia: rieši to Shopee v rámci Garantia Shopee (záruky Shopee). Ako sa spojiť so Shopee:

- **Chat Shopee**: v aplikácii „Eu“ > „Central de Ajuda“ (Centrum pomoci), prejdite nadol na „Atendimento ao Cliente“ (Zákaznícky servis) a vyberte „Chat Shopee“. Pondelok až piatok 8:00 až 22:00, víkendy 8:00 až 20:00 času Brasília.
- **Formulár žiadosti**: kedykoľvek zo [stránky otváracích hodín zákazníckeho servisu](https://help.shopee.com.br/portal/4/article/141507). Pripravte si ID objednávky.
- **Nevhodné správanie vodiča**, napríklad žiadosť o peniaze navyše: nahláste to cez Chat Shopee.
- **Stále nevyriešené?** Shopee Brasil je na vládnej platforme pre sťažnosti [consumidor.gov.br](https://www.consumidor.gov.br). Firmy sa tam zaväzujú odpovedať do 10 dní. Potrebujete účet gov.br na striebornej alebo zlatej úrovni.

> Shopee vás kontaktuje len cez oficiálne kanály, ako je aplikácia, overené účty na sociálnych sieťach alebo e-maily končiace na shopee.com. Prepravné sa vždy platí v aplikácii: správa žiadajúca platbu za dopravu inde je podvod. Pozri [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledovanie zásielky SPX Express s Peekom

[Peek](/) rozpozná SPX Express Brazil hneď pri čísle `BR` s 12 číslicami a koncovou číslicou alebo písmenom. Sledovací odkaz zo spx.com.br (`/track?` alebo `/detail/` s číslom) určí SPX tiež, aj keď ho textová správa uvedie bez `https://`. Vyhľadávanie SPX v Peeku prijíma len čísla `BR`, nie ID objednávok Shopee.

Peek číta rovnaké sledovanie ako spx.com.br a zobrazuje stav, vlastné riadky SPX (po portugalsky, pár po anglicky), miesto udávané SPX pri skenoch v jeho centrách, huboch a prístavoch aj čas doručenia. Zobrazuje tiež niektoré riadky, ktoré stránka SPX skrýva, napríklad `Seu pedido chegou ao último centro logístico` (dorazila do posledného logistického centra) alebo neúspešné vyzdvihnutie u predajcu („Label created“). Keď neúspešné vyzdvihnutie nasleduje po `Pedido postado …`, stalo sa na podacom mieste: zásielka tam zostáva a Peek zobrazuje „Received by carrier“, pokiaľ SPX neuvádza, že predajca objednávku nepripravil („Label created“). Chýba odhadovaný dátum doručenia, hmotnosť, výdajné miesto aj doručujúci partner. Na zdieľanom odkaze riadok doručenia ukazuje len „Delivered“ bez mena osoby, ktorá zásielku prevzala. Objednávka, jej heslo, PIN pre Agência a vrátenia peňazí ostávajú v aplikácii Shopee.

Kým SPX číslo ešte nepozná, Peek zobrazuje „Waiting for SPX Express Brazil“ a naďalej kontroluje. Ak ho SPX stále nepozná ani o dva dni neskôr a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. Ak je zásielka stále na ceste a 4 dni nepribudne nový sken, Peek zobrazí „Get help from SPX Express Brazil“, čo otvorí stránku s otváracími hodinami zákazníckeho servisu Shopee.

Kým máte zásielku otvorenú alebo v deň jej doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút, alebo každé 2 minúty od 6:00 miestneho času v deň, keď SPX naskenuje zásielku do rozvozu, kým odpovedá vlastné sledovanie SPX; inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Len cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň, kým ju máte otvorenú alebo sú oznámenia zapnuté. Po dvoch dňoch bez správ (12 hodín, kým zásielka stále ukazuje „Label created“ alebo „Received by carrier“) Peek kontroluje každú hodinu, a každých 6 hodín po siedmich dňoch bez noviniek v stave „Label created“. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať v režimoch „Every scan“, „Important steps“ alebo „Delivery only“. Nemôže za vás kontaktovať SPX ani Shopee.

## Otázky o sledovaní SPX Express Brazil

### Je SPX Express to isté ako Shopee v Brazílii?

Áno, je to vlastná oficiálna logistická sieť Shopee v Brazílii, ktorú prevádzkuje SPX Express Brasil Ltda. prostredníctvom viac než 100 logistických hubov a 11 distribučných centier.

### Ako sledovať číslo zásielky BR v SPX Express?

Otvorte aplikáciu Shopee („Eu“ > „Minhas Compras“ > vaša objednávka > „Status de Envio“), zadajte sledovacie číslo `BR` na spx.com.br alebo ho vložte do Peeku vyššie.

### Čo znamená „Pedido em rota de entrega para seu endereço“?

Zásielka je v rozvoze na vašu adresu a SPX uvádza, že ju môžete očakávať v najbližších hodinách. Ak má objednávka heslo doručenia (palavra-chave), pripravte si ho pre vodiča.

### Ako dlho trvá doručenie SPX Express a koľko pokusov urobí?

Shopee uvádza 1 až 25 pracovných dní od vyzdvihnutia pre objednávky v rámci Brazílie a spravidla 30 až 50 kalendárnych dní pre medzinárodné objednávky. Partneri urobia 3 pokusy o doručenie pred vrátením zásielky na automatické vrátenie peňazí; výdajné miesta Agência Shopee ukladajú zásielky 7 pracovných dní.

### Môžem kontaktovať SPX Express Brazil priamo?

Shopee hovorí nie: všetko sledovanie, problémy s doručením a vrátenia peňazí rieši cez Chat Shopee (pondelok až piatok 8:00 až 22:00, víkendy 8:00 až 20:00 času Brasília) alebo formulár žiadosti zákazníckeho servisu.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – integrovaná logistika Shopee v Brazílii, huby a distribučné centrá, sledovacie pole, vyhľadávač Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – sledovanie v aplikácii Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – mapa pobočiek, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – vlastná oficiálna logistika Shopee v Brazílii
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – názov, vyzdvihnutie, distribučné centrum, partneri
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – typy doručenia, sledovanie v aplikácii, žiadny priamy kontakt na dopravcu, 3 pokusy
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – kódy Correios
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – sledovacie číslo zdieľané automaticky
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – odhadovaný dátum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ID objednávky
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – doručenie predajcom a sledovací odkaz
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios pre objednávky zo zahraničia
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios alebo Anjun Courier, dokumenty, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 až 25 pracovných dní, 30 až 50 dní
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – bez rezervácie termínu, pokusy, automatické vrátenie peňazí
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – zmeny adresy
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – heslo, 3 pokusy, vrátenie peňazí
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – niekto, komu dôverujete
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – odmietnutie chybného doručenia
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, oznámenia, PIN, lehota
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN a sledovacie číslo, 7 pracovných dní, SPX ju vezme späť, bez prepnutia, presmerovanie
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – žiadne denné aktualizácie, dni v kamióne medzi štátmi, 5 dní po odhadovanom dátume
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – zmeny trasy
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – dôvody, opýtať sa predajcu
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – kroky vrátenia peňazí, 2 dni pre predajcu
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – kontroly, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dní po doručení
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, otváracie hodiny
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – otváracie hodiny, formulár žiadosti
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – nahlásenie vodiča
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – oficiálne kanály, prepravné sa platí v aplikácii
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – nepravidelné CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – rovnaké kroky vrátenia peňazí, dovozné dane sa nevracajú
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – sadzby od 12. mája 2026, ICMS, platba, podvody
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – dane pri pokladni
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee certifikovaná
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dní, úroveň účtu gov.br
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – stavové riadky SPX, tvary čísel, odkazy, čo Peek zobrazuje
:::
