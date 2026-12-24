---
title: Sledenje SPX Express Brazilija: naročila Shopee in statusi
description: Sledite pošiljki SPX Express (Shopee Xpress) v Braziliji: številke BR, portugalski statusi, 3 poskusi dostave, Agência Shopee in vračila kupnine.
slug: spx-express-brazil-sledenje-posiljki
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) je lastno logistično omrežje družbe Shopee v Braziliji, ki dostavlja naročila Entrega Padrão na vaša vrata (do 3 poskusi) ali na prevzemno točko Agência Shopee (hramba 7 delovnih dni). Sledite svoji številki za sledenje `BR` v aplikaciji Shopee (»Eu« > »Minhas Compras« > »Status de Envio«), na spx.com.br ali tako, da jo prilepite v zgornje polje.

## Številka za sledenje SPX Express: kje jo najdete

V aplikaciji Shopee pojdite na »Eu« (Jaz) > »Minhas Compras« (Moji nakupi), izberite naročilo pod »A Caminho« (Na poti; nekateri članki Shopee to imenujejo »A Receber«, Za prejem) in nato tapnite »Status de Envio« (status pošiljke) za vsako posodobitev. Shopee tam številko za sledenje doda samodejno takoj, ko obstaja, skupaj z ocenjenim datumom dostave.

To so oblike, ki jih Peek pozna (števke so izmišljene):

| Oblika | Kaj je to |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 števk in končna števka. |
| `BR482910573649X` | SPX Express: `BR`, 12 števk in končna črka. |
| `BR482910573649XSPXLM48291057` | SPX Express: takšna številka, ki ji sledita `SPXLM` in 8 števk, kot na nalepki spletne tržnice. |
| `EA482910576BR` | Dve črki, devet števk in `BR`: koda [Correios](carrier:correios-br), ne SPX. |

ID naročila (»ID do pedido«) ni številka za sledenje, vendar ga Shopee lahko zahteva, ko stopite v stik s podporo strankam.

Ne gre vsako naročilo Shopee prek SPX. Shopee navaja Entrega Padrão (Shopee Xpress), Entrega Correios, katere koda deluje tudi na spletni strani Correios, in Entrega do Vendedor, kjer prodajalec dostavlja in posodablja status sam. Za naročila iz tujine Shopee navaja Correios, z lokalno številko za sledenje v aplikaciji, ali svojega partnerja Anjun Courier. Kljub temu ima lastno sledenje SPX vrstice tudi za nekatere pakete iz tujine (spodaj).

## Kaj pomenijo statusi sledenja SPX

SPX piše sledenje v portugalščini; nekatere vrstice se končajo s krajem za dvopičjem.

| Vrstica SPX | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Pedido em preparação` | »Naročilo v pripravi«: prodajalec ga pripravlja. | »Label created« |
| `Pedido postado …` | »Naročilo oddano«: prodajalec ga je pustil na oddajni točki (spx.com.br doda kraj); SPX ga prevzame od tam. | »Received by carrier« |
| `Seu pedido foi coletado` | »Vaše naročilo je bilo prevzeto«: ima ga SPX. | »Received by carrier« |
| `Seu pedido chegou ao centro logístico: …` | Prispelo v logistični center. | »In transit« |
| `Seu pedido saiu do centro logístico: …` | Zapustilo logistični center. | »In transit« |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | V razvrščanju; SPX navaja, da lahko nove posodobitve pričakujete v 1 dnevu. | »In transit« |
| `Pedido em trânsito` | Na poti med centri. Med zveznimi državami ali oddaljenimi mesti, pravi Shopee, preživi dneve v tovornjaku za prevoz in naslednja vrstica se pojavi šele po raztovarjanju in skeniranju v distribucijskem centru v vaši zvezni državi. | »In transit« |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Na dostavi na vaš naslov v naslednjih nekaj urah. | »Out for delivery« |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Dostave tisti dan ni bilo mogoče zaključiti; SPX pravi, da bo na vašem naslovu poskusil znova takoj, ko bo mogoče. Glejte poskuse spodaj. | »Delivery attempted« |
| `Pedido entregue` | Dostavljeno. | »Delivered« |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Vrača se prodajalcu; daljša vrstica le doda »prosimo počakajte«. | Na poti nazaj k pošiljatelju |
| `Pedido devolvido` | Vrnjeno prodajalcu. | »Returned to sender« |
| `Pedido descartado` | Po neuspeli dostavi je bil paket zavržen: ni bil niti dostavljen niti vrnjen prodajalcu. Povprašajte Shopee o tem. | »Needs attention« |

Nekateri paketi namesto tega dobijo vrstice lastne dostavne flote SPX, ki se začnejo z `Seu pacote`, med njimi `Seu pacote foi recebido pelo centro de triagem` (v sortirnem centru), `Seu pacote foi recebido pelo centro de distribuição` (v centru, ki dostavlja k vam), `Seu pacote está sendo entregue pelo entregador` (na dostavi, najprej z njegovim vozliščem; samostojno, poslano na dan ustvarjenja naročila, se bere kot na poti) in `Seu pacote foi entregue` (dostavljeno). Peek za njih prikaže enake stopnje, na primer »Out for delivery«.

**Paketi iz tujine.** Vrstice, ki se začnejo z `[China]`, so skeni na Kitajskem, na primer `[China]O pedido foi liberado na alfândega de exportação` (opravilo izvozno carino). Sledijo `Pedido chegou no Brasil` (v Braziliji je), `Pedido está na alfândega de importação` (na brazilski uvozni carini), `Pedido em inspeção na alfândega de importação` (v pregledu) in angleško `Import Customs Cleared`: carina ga je sprostila. Peek za obe carinski vrstici prikaže »At customs«, nato pa po `Import Customs Cleared` spet »In transit«.

Ena vrstica je slaba novica: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Carina je zavrnila uvoz in paket bo vrnjen ali zasežen; Peek prikaže »Needs attention«. Vprašajte Shopee: vračila kupnine za naročila iz tujine sledijo običajnim korakom (spodaj).

## Dostava SPX: poskusi, ključna beseda in Agência Shopee

**Časovni okvir.** Niti vi niti prodajalec ne moreta rezervirati datuma ali ure dostave. Shopee navaja 1 do 25 delovnih dni za naročila prodajalcev v Braziliji, šteto od prevzema, in običajno 30 do 50 koledarskih dni za mednarodna naročila. Stran naročila prikazuje vaš ocenjeni datum.

**Poskusi.** Dostavni partnerji Shopee opravijo 3 poskuse, preden se naročilo vrne prodajalcu, za neuspelo dostavo pa se kupnina samodejno vrne. Naslov je mogoče spremeniti le enkrat, pred potrditvijo plačila. Po tem je odgovor Shopeeja, da pustite poskusom poteči in vzamete vračilo kupnine.

**Ključna beseda (palavra-chave).** Nekatera naročila dobijo naključno geslo, ki ga poveste vozniku na vratih; paket lahko prevzame le nekdo, ki ga pozna. Je na strani naročila ter v e-pošti in obvestilu Shopeeja. Če vas ne bo doma, ga dajte nekomu, ki mu zaupate, na primer sosedu ali vratarju (porteiro) vaše stavbe. Nikoli ga ne izdajte, dokler paketa nimate v rokah, in zavrnite dostavo na drugo ime ali naslov.

**Prevzem v Agência Shopee (»Retire Fácil«).** Kjer je na voljo, ga izberite na blagajni pod »Opção de Envio« (možnost pošiljanja) > »Ver mais« (prikaži več) > »Retire Fácil« (enostaven prevzem); kasneje ni mogoče preklopiti na dostavo na dom. Ko paket prispe, Shopee pošlje PIN prek WhatsAppa, e-pošte ali v aplikaciji, kjer stran naročila prikazuje tudi zadnji dan prevzema. Na okencu pokažite PIN in številko za sledenje; kdorkoli z obema podatkoma lahko prevzame namesto vas. Imate 7 delovnih dni, nato SPX paket vzame nazaj. Če agencija začasno ni na voljo, lahko Shopee namesto tega dostavi na vaš privzeti naslov. [Zemljevid SPX](https://spx.com.br/service-point) poišče agencije: izberite »Retirar um pacote« (prevzemi paket).

## Paketi iz tujine: Remessa Conforme in davki

Receita Federal uvršča Shopee med trgovine, certificirane v programu Remessa Conforme (PRC). V certificirani trgovini se uvozna carina in davek ICMS plačata na blagajni. Preverite, ali so davki prikazani na zaslonu plačila: če niso, Receita pravi, da bodo zaračunani ob prihodu paketa in izgubite znižano carino.

Stopnje na strani Receite (posodobljeno 12. junija 2026):

- **Uvozna carina** v certificirani trgovini, za paket zasebni osebi, pri deklaracijah, registriranih od 12. maja 2026: 0 % do US$50 carinske vrednosti (blago, prevoz in zavarovanje); nad US$50 pa 60 %, z odbitkom protivrednosti US$30 od carine.
- **ICMS**, davek zvezne države: trenutno 17 % do 20 % glede na zvezno državo, ne glede na to, ali je trgovina certificirana.

Shopee pravi, da lahko neurejena davčna številka CPF blokira mednarodni nakup, uvozni davki pa se ne vračajo. Če carina zadrži naročilo, ki ga dostavlja Anjun Courier, Shopee zahteva dokazilo o plačilu in ceni, kopijo osebnega dokumenta ter obrazec o vrednosti Receite (RCV). Za paket Correios preverite morebitne odprte zahteve v sledenju Correios; glejte [Correios Brazil](carrier:correios-br). Receita za pobiranje teh davkov ne pošilja položnic (boletos), ne kliče in ne pošilja e-pošte.

## Paket SPX se ne posodablja, zamuja ali ni prispel

**Dnevi brez posodobitve.** Shopee pravi, da je to pogosto: sledenje se spremeni le, ko paket skenirajo v novem centru, zato ga dolge poti med zveznimi državami, vikendi in čakalne vrste v vozliščih pustijo pri miru. Del načrta je tudi pot, ki se na videz oddaljuje od vas. Običajno se več korakov pojavi hkrati, ko gre paket na dostavo. Glejte [sledenje se ne posodablja](guide:tracking-not-updating).

**Številka ne deluje.** Paket morda še ni bil prevzet ali pa je številka napačna oziroma še ni v sistemu. Vprašajte prodajalca v klepetu Shopee; Shopee pravi, da to ne pomeni, da je paket izgubljen.

**Zamuja.** Počakajte, da mine ocenjeni datum. Od takrat naprej lahko zahtevate vračilo kupnine: »Eu« > »A Caminho« > naročilo > »Pedido de Reembolso« (zahteva za vračilo kupnine), razlog »Não recebi o pedido« (Naročila nisem prejel). Prodajalec ima 2 dni za odgovor, sicer se vračilo kupnine izvede samodejno. Shopee pravi, da večina zamudnih naročil prispe v 5 dneh od ocenjenega datuma.

**Dostavljeno, vendar ni prejeto.** Preverite pri sosedih, družini ter na recepciji ali pri vratarju (porteiro) vaše stavbe, nato zahtevajte vračilo kupnine v aplikaciji: za Entrega Padrão v 7 dneh od dostave. Shopee lahko prevozniku naroči preiskavo (»acareação«): lahko vas kontaktira prek WhatsAppa ali e-pošte ali pa se vrne voznik. Več v vodniku [dostavljeno, vendar ni prejeto](guide:delivered-not-received).

**Vrnjeno.** Po `Pedido será devolvido ao vendedor` je paket na poti nazaj. Shopee samodejno vrne kupnino za neuspelo dostavo; glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

## Stik s SPX Express: prek Shopeeja

Shopee pravi, da se zaradi sledenja ali dostave ne morete obrniti neposredno na prevoznika: to ureja Shopee v okviru Garantia Shopee (jamstva Shopee). Načini za stik s Shopeejem:

- **Chat Shopee**: v aplikaciji »Eu« > »Central de Ajuda« (Center za pomoč), pomaknite se do »Atendimento ao Cliente« (Podpora strankam) in izberite »Chat Shopee«. Od ponedeljka do petka od 8:00 do 22:00, ob vikendih od 8:00 do 20:00 po času Brasílie.
- **Obrazec za zahtevo**: kadar koli na [strani delovnega časa podpore strankam](https://help.shopee.com.br/portal/4/article/141507). Pripravite ID naročila.
- **Voznik z neprimernim vedenjem**, na primer če zahteva dodaten denar: prijavite prek Chat Shopee.
- **Še vedno nerešeno?** Shopee Brasil je na vladni platformi za pritožbe [consumidor.gov.br](https://www.consumidor.gov.br). Podjetja se tam zavežejo odgovoriti v 10 dneh. Potrebujete račun gov.br srebrne ali zlate ravni.

> Shopee stopi v stik z vami le prek uradnih kanalov, kot so aplikacija, preverjeni družbeni računi ali e-pošta s končnico shopee.com. Poštnina se vedno plača v aplikaciji: sporočilo, ki od vas zahteva plačilo dostave drugje, je prevara. Glejte [lažni SMS-i o dostavi](guide:delivery-scam-texts).

## Sledite paketu SPX Express s Peekom

[Peek](/) takoj prepozna SPX Express Brazil po številki `BR` z 12 števkami in končno števko ali črko. Povezava za sledenje s spx.com.br (`/track?` ali `/detail/` s številko) prav tako prepozna SPX, tudi če jo sporočilo SMS izpiše brez `https://`. Peekovo iskanje SPX sprejema samo številke `BR`, ne pa ID-jev naročil Shopee.

Peek bere isto sledenje kot spx.com.br in prikazuje status, lastne vrstice SPX (v portugalščini, nekaj v angleščini), kraj, ki ga SPX navede za skene v svojih centrih, vozliščih in pristaniščih, ter čas dostave. Prikazuje tudi nekatere vrstice, ki jih stran SPX skrije, kot sta `Seu pedido chegou ao último centro logístico` (prispelo v zadnji logistični center) ali neuspel prevzem pri prodajalcu (»Label created«). Ko neuspel prevzem sledi po `Pedido postado …`, se je zgodil na oddajni točki: paket ostane tam in Peek prikaže »Received by carrier«, razen če SPX navede, da prodajalec naročila ni pripravil (»Label created«). Ni ocenjenega datuma dostave, teže, prevzemne točke ali dostavnega partnerja. Na deljeni povezavi vrstica dostave pokaže samo »Delivered«, brez imena osebe, ki je prevzela paket. Naročilo, njegova ključna beseda, Agência PIN in vračila kupnine ostanejo v aplikaciji Shopee.

Dokler SPX številke še ne pozna, Peek prikazuje »Waiting for SPX Express Brazil« in še naprej preverja. Če je SPX ne pozna niti dva dni pozneje in zanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. Če je paket še na poti in minejo 4 dnevi brez novega skena, Peek prikaže »Get help from SPX Express Brazil«, kar odpre stran z delovnim časom podpore strankam Shopee.

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut ali vsaki 2 minuti od 6:00 po lokalnem času na dan, ko SPX paket skenira kot na dostavi, dokler odgovarja lastno sledenje SPX; sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan, dokler ga imate odprtega ali so obvestila vklopljena. Po dveh dneh brez novic (12 ur, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, in vsakih 6 ur po sedmih dneh brez novosti pri »Label created«. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko z »Every scan«, »Important steps« ali »Delivery only«. Namesto vas ne more stopiti v stik s SPX ali Shopeejem.

## Vprašanja o sledenju SPX Express Brazil

### Ali je SPX Express isto kot Shopee v Braziliji?

Da, to je lastno uradno logistično omrežje družbe Shopee v Braziliji, ki ga upravlja SPX Express Brasil Ltda. prek več kot 100 logističnih vozlišč in 11 distribucijskih centrov.

### Kako sledim številki paketa BR pri SPX Express?

Odprite aplikacijo Shopee (»Eu« > »Minhas Compras« > vaše naročilo > »Status de Envio«), vnesite številko za sledenje `BR` na spx.com.br ali jo prilepite v Peek zgoraj.

### Kaj pomeni »Pedido em rota de entrega para seu endereço«?

Paket je na dostavi na vaš naslov in SPX pravi, da ga lahko pričakujete v naslednjih nekaj urah. Če ima naročilo ključno besedo dostave (palavra-chave), jo imejte pripravljeno za voznika.

### Kako dolgo traja dostava SPX Express in koliko poskusov opravi?

Shopee navaja 1 do 25 delovnih dni od prevzema za naročila znotraj Brazilije in običajno 30 do 50 koledarskih dni za mednarodna naročila. Partnerji opravijo 3 poskuse dostave, preden paket vrnejo za samodejno vračilo kupnine; prevzemne točke Agência Shopee hranijo pakete 7 delovnih dni.

### Ali lahko neposredno stopim v stik s SPX Express Brazil?

Shopee pravi ne: vse glede sledenja, težav z dostavo in vračil kupnine ureja prek Chat Shopee (od ponedeljka do petka od 8:00 do 22:00, ob vikendih od 8:00 do 20:00 po času Brasílie) ali obrazca za zahtevo podpore strankam.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – integrirana logistika Shopeeja v Braziliji, vozlišča in distribucijski centri, polje za sledenje, iskalnik Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – sledenje v aplikaciji Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – zemljevid agencij, »Retirar um pacote«
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – lastna uradna logistika Shopeeja v Braziliji
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – ime, prevzem, distribucijski center, partnerji
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – vrste dostave, sledenje v aplikaciji, brez neposrednega stika s prevoznikom, 3 poskusi
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – kode Correios
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – številka za sledenje deljena samodejno
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – ocenjeni datum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ID naročila
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – dostava prodajalca in povezava za sledenje
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios za naročila iz tujine
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios ali Anjun Courier, dokumenti, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 do 25 delovnih dni, 30 do 50 dni
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – brez načrtovanja termina, poskusi, samodejno vračilo kupnine
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – spremembe naslova
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – ključna beseda, 3 poskusi, vračilo kupnine
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – nekdo, ki mu zaupate
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – zavrnitev napačne dostave
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, obvestila, PIN, rok
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN in številka za sledenje, 7 delovnih dni, SPX ga vzame nazaj, brez preklopa, preusmeritev
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – brez dnevnih posodobitev, dnevi v tovornjaku za prevoz med zveznimi državami, 5 dni po ocenjenem datumu
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – spremembe poti
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – razlogi, vprašajte prodajalca
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – koraki vračila kupnine, 2 dni za prodajalca
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – preverjanja, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dni po dostavi
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, delovni čas
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – delovni čas, obrazec za zahtevo
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – prijava voznika
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – uradni kanali, poštnina plačana v aplikaciji
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – neurejen CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – enaki koraki vračila kupnine, uvozni davki se ne vračajo
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – stopnje od 12. maja 2026, ICMS, plačilo, prevare
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – davki na blagajni
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee certificiran
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dni, raven računa gov.br
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vrstice statusov SPX, oblike številk, povezave, kaj prikazuje Peek
:::
