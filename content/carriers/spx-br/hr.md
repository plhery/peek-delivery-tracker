---
title: Praćenje SPX Express Brazil: Shopee narudžbe i statusi
description: Pratite SPX Express (Shopee Xpress) pošiljku u Brazilu: BR brojevi, portugalski statusi, 3 pokušaja dostave, Agência Shopee i povrat novca.
slug: spx-express-brazil-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) vlastita je logistička mreža Shopeeja u Brazilu koja dostavlja narudžbe Entrega Padrão na vaša vrata (do 3 pokušaja) ili na preuzimno mjesto Agência Shopee (čuva se 7 radnih dana). Pratite svoj `BR` broj za praćenje u aplikaciji Shopee („Eu“ > „Minhas Compras“ > „Status de Envio“), na spx.com.br ili tako da ga zalijepite u polje iznad.

## Broj za praćenje SPX Expressa: gdje ga pronaći

U aplikaciji Shopee otvorite „Eu“ (Ja) > „Minhas Compras“ (Moje kupnje), odaberite narudžbu pod „A Caminho“ (Na putu; neki Shopeejevi članci to nazivaju „A Receber“, Za primiti), a zatim dodirnite „Status de Envio“ (status slanja) za svako ažuriranje. Shopee tamo automatski dodaje broj za praćenje čim postoji, zajedno s procijenjenim datumom dostave.

Ovo su oblici koje Peek poznaje (znamenke su izmišljene):

| Oblik | Što je to |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 znamenki i jedna završna znamenka. |
| `BR482910573649X` | SPX Express: `BR`, 12 znamenki i jedno završno slovo. |
| `BR482910573649XSPXLM48291057` | SPX Express: takav broj iza kojeg slijede `SPXLM` i 8 znamenki, kao na naljepnici tržišta. |
| `EA482910576BR` | Dva slova, devet znamenki i `BR`: kod [Correiosa](carrier:correios-br), ne SPX-ov. |

ID narudžbe („ID do pedido“) nije broj za praćenje, ali Shopee ga može zatražiti kada kontaktirate korisničku podršku.

Ne ide svaka Shopee narudžba putem SPX-a. Shopee navodi Entrega Padrão (Shopee Xpress), Entrega Correios, čiji kod radi i na stranici Correiosa, te Entrega do Vendedor, gdje prodavač sam dostavlja i ažurira status. Za narudžbe iz inozemstva Shopee navodi Correios, s lokalnim brojem za praćenje u aplikaciji, ili svog partnera Anjun Courier. Ipak, SPX-ovo vlastito praćenje ima retke i za neke pošiljke iz inozemstva (niže).

## Što znače statusi praćenja SPX-a

SPX svoje praćenje piše na portugalskom; neki retci završavaju mjestom nakon dvotočke.

| Redak SPX-a | Što znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Pedido em preparação` | „Narudžba u pripremi“: prodavač je priprema. | „Label created“ |
| `Pedido postado …` | „Narudžba predana“: prodavač ju je ostavio na predajnom mjestu (spx.com.br dodaje grad); SPX je preuzima odatle. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Vaša narudžba je preuzeta“: SPX je ima. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Stigla je u logistički centar. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Napustila je logistički centar. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Razvrstava se; SPX navodi da se nova ažuriranja mogu očekivati unutar 1 dana. | „In transit“ |
| `Pedido em trânsito` | Na putu između centara. Između saveznih država ili udaljenih gradova, navodi Shopee, provodi dane u kamionu za prijenos, a sljedeći redak stiže tek kad se istovari i skenira u distribucijskom centru u vašoj saveznoj državi. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Na dostavi prema vašoj adresi u sljedećih nekoliko sati. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Dostava tog dana nije mogla biti dovršena; SPX navodi da će pokušati ponovno na vašoj adresi što je prije moguće. Pogledajte pokušaje niže. | „Delivery attempted“ |
| `Pedido entregue` | Dostavljeno. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Vraća se prodavaču; dulji redak samo dodaje „molimo pričekajte“. | Na putu natrag pošiljatelju |
| `Pedido devolvido` | Vraćeno prodavaču. | „Returned to sender“ |
| `Pedido descartado` | Nakon neuspjele dostave pošiljka je zbrinuta: nije ni dostavljena ni vraćena prodavaču. Pitajte Shopee o tome. | „Needs attention“ |

Neke pošiljke umjesto toga dobivaju retke iz vlastite dostavne flote SPX-a koji počinju sa `Seu pacote`, među kojima su `Seu pacote foi recebido pelo centro de triagem` (u sortirnom centru), `Seu pacote foi recebido pelo centro de distribuição` (u centru koji dostavlja vama), `Seu pacote está sendo entregue pelo entregador` (na dostavi, najprije sa svojim čvorištem; samostalno, poslan na dan kreiranja narudžbe, čita se kao u tranzitu) i `Seu pacote foi entregue` (dostavljeno). Peek za njih prikazuje iste faze, poput „Out for delivery“.

**Pošiljke iz inozemstva.** Retci koji počinju s `[China]` skenovi su u Kini, poput `[China]O pedido foi liberado na alfândega de exportação` (prošla je izvoznu carinu). Zatim slijede `Pedido chegou no Brasil` (stigla je u Brazil), `Pedido está na alfândega de importação` (na brazilskoj uvoznoj carini), `Pedido em inspeção na alfândega de importação` (na pregledu) i `Import Customs Cleared`, na engleskom: carina ju je pustila. Peek prikazuje „At customs“ za dva carinska retka, a potom ponovno „In transit“ nakon `Import Customs Cleared`.

Jedan redak je loša vijest: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Carina je odbila uvoz i pošiljka će biti vraćena ili zaplijenjena; Peek prikazuje „Needs attention“. Pitajte Shopee: povrati novca za narudžbe iz inozemstva slijede uobičajene korake (niže).

## Dostava SPX-a: pokušaji, ključna riječ i Agência Shopee

**Rokovi.** Ni vi ni prodavač ne možete rezervirati datum ili vrijeme dostave. Shopee navodi 1 do 25 radnih dana za narudžbe prodavača u Brazilu, računajući od preuzimanja, te općenito 30 do 50 kalendarskih dana za međunarodne narudžbe. Stranica narudžbe prikazuje vaš procijenjeni datum.

**Pokušaji.** Shopeejevi dostavni partneri čine 3 pokušaja prije nego što se narudžba vrati prodavaču, a neuspjela dostava automatski se refundira. Adresa se može promijeniti samo jednom, prije potvrde plaćanja. Nakon toga Shopeejev je odgovor pustiti da pokušaji isteknu i preuzeti povrat novca.

**Ključna riječ (palavra-chave).** Neke narudžbe dobivaju nasumičnu lozinku koju kažete vozaču na vratima; pošiljku može preuzeti samo netko tko je zna. Nalazi se na stranici narudžbe te u Shopeejevoj e-pošti i obavijesti. Ako nećete biti kod kuće, dajte je nekome kome vjerujete, primjerice susjedu ili portiru (porteiro) vaše zgrade. Nikada je ne dajte prije nego što pošiljka bude u vašim rukama i odbijte dostavu na drugo ime ili adresu.

**Preuzimanje u Agência Shopee („Retire Fácil“).** Gdje je dostupno, odaberite ga na blagajni pod „Opção de Envio“ (opcija dostave) > „Ver mais“ (prikaži više) > „Retire Fácil“ (jednostavno preuzimanje); kasnije se ne možete prebaciti na dostavu na adresu. Kad pošiljka stigne, Shopee šalje PIN putem WhatsAppa, e-pošte ili u aplikaciji, gdje stranica narudžbe prikazuje i posljednji dan za preuzimanje. Pokažite PIN i broj za praćenje na šalteru; svatko s oba podatka može preuzeti umjesto vas. Imate 7 radnih dana, nakon čega SPX preuzima pošiljku natrag. Ako je poslovnica privremeno nedostupna, Shopee može dostaviti na vašu zadanu adresu. [Karta SPX-a](https://spx.com.br/service-point) pronalazi poslovnice: odaberite „Retirar um pacote“ (preuzmi paket).

## Pošiljke iz inozemstva: Remessa Conforme i porezi

Receita Federal navodi Shopee među trgovinama certificiranim u svom programu Remessa Conforme (PRC). U certificiranoj trgovini uvozna carina i porez ICMS plaćaju se pri naplati. Provjerite jesu li porezi prikazani na zaslonu plaćanja: ako nisu, Receita navodi da će se naplatiti po dolasku pošiljke i gubite sniženu carinsku stopu.

Stope na stranici Receite (ažurirano 12. lipnja 2026.):

- **Uvozna carina** u certificiranoj trgovini, za pošiljku privatnoj osobi, na deklaracijama registriranim od 12. svibnja 2026.: 0% do US$50 carinske vrijednosti (roba, prijevoz i osiguranje); iznad US$50 iznosi 60%, uz odbitak protuvrijednosti od US$30 od carine.
- **ICMS**, porez savezne države: trenutačno 17% do 20% ovisno o saveznoj državi, bila trgovina certificirana ili ne.

Shopee navodi da neuredan CPF (porezni broj) može blokirati međunarodnu kupnju, a uvozni porezi se ne vraćaju. Ako carina zadrži narudžbu koju dostavlja Anjun Courier, Shopee traži dokaz o plaćanju i cijeni, kopiju osobne isprave te obrazac vrijednosti Receite (RCV). Za pošiljku Correiosa provjerite ima li što na čekanju u praćenju Correiosa; pogledajte [Correios Brazil](carrier:correios-br). Receita ne šalje uplatnice (boletos), ne zove i ne šalje e-poštu za naplatu ovih poreza.

## Pošiljka SPX-a se ne ažurira, kasni ili nije primljena

**Bez ažuriranja danima.** Shopee navodi da je to uobičajeno: praćenje se mijenja tek kad se pošiljka skenira u novom centru, pa duga putovanja između saveznih država, vikendi i čekanja u čvorištima ostavljaju status nepromijenjenim. Ruta koja se naizgled udaljava od vas također je dio plana. Obično se nekoliko koraka pojavi odjednom kad pošiljka krene na dostavu. Pogledajte [praćenje se ne ažurira](guide:tracking-not-updating).

**Broj ne radi.** Pošiljka možda još nije preuzeta ili je broj pogrešan ili još nije u sustavu. Pitajte prodavača u Shopee chatu; Shopee navodi da to ne znači da je pošiljka izgubljena.

**Kasni.** Pričekajte dok ne prođe procijenjeni datum. Od tada možete zatražiti povrat novca: „Eu“ > „A Caminho“ > narudžba > „Pedido de Reembolso“ (zahtjev za povrat novca), razlog „Não recebi o pedido“ (Nisam primio narudžbu). Prodavač ima 2 dana za odgovor, inače povrat novca prolazi sam. Shopee navodi da većina zakašnjelih narudžbi stiže unutar 5 dana od procijenjenog datuma.

**Dostavljeno, ali nije primljeno.** Provjerite kod susjeda, obitelji i na recepciji ili kod portira (porteiro) svoje zgrade, a zatim zatražite povrat novca u aplikaciji: za Entrega Padrão unutar 7 dana od dostave. Shopee može zatražiti od prijevoznika da provede istragu („acareação“): može vas kontaktirati putem WhatsAppa ili e-pošte ili se vozač može vratiti. Više u vodiču [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Vraćeno.** Nakon `Pedido será devolvido ao vendedor` pošiljka je na putu natrag. Shopee automatski vraća novac za neuspjelu dostavu; pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt SPX Expressa: idite preko Shopeeja

Shopee navodi da ne možete izravno kontaktirati prijevoznika oko praćenja ili dostave: to rješava Shopee, u okviru svoje Garantia Shopee (Shopee jamstvo). Načini za kontakt sa Shopeejem:

- **Chat Shopee**: u aplikaciji „Eu“ > „Central de Ajuda“ (Centar za pomoć), pomaknite se do „Atendimento ao Cliente“ (Korisnička podrška) i odaberite „Chat Shopee“. Od ponedjeljka do petka od 8:00 do 22:00, vikendom od 8:00 do 20:00, po vremenu Brasílije.
- **Obrazac zahtjeva**: u bilo koje vrijeme sa [stranice radnog vremena korisničke podrške](https://help.shopee.com.br/portal/4/article/141507). Pripremite ID narudžbe.
- **Vozač koji se neprimjereno ponašao**, primjerice tražio dodatni novac: prijavite putem Chat Shopeeja.
- **I dalje neriješeno?** Shopee Brasil je na vladinoj platformi za pritužbe [consumidor.gov.br](https://www.consumidor.gov.br). Tvrtke se ondje obvezuju odgovoriti u roku od 10 dana. Potreban vam je gov.br račun srebrne ili zlatne razine.

> Shopee vas kontaktira samo putem službenih kanala, poput aplikacije, potvrđenih društvenih profila ili e-pošte koja završava na shopee.com. Poštarina se uvijek plaća u aplikaciji: poruka koja traži da platite dostavu negdje drugdje je prijevara. Pogledajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts).

## Pratite pošiljku SPX Expressa uz Peek

[Peek](/) odmah prepoznaje SPX Express Brazil po `BR` broju s 12 znamenki i završnom znamenkom ili slovom. Poveznica za praćenje sa spx.com.br (`/track?` ili `/detail/` s brojem) također prepoznaje SPX, čak i kad je tekstualna poruka ispiše bez `https://`. Peekova SPX pretraga prihvaća samo `BR` brojeve, ne ID-ove narudžbi Shopeeja.

Peek čita isto praćenje kao spx.com.br i prikazuje status, vlastite retke SPX-a (na portugalskom, nekoliko na engleskom), mjesto koje SPX navodi za skenove u svojim centrima, čvorištima i lukama te vrijeme dostave. Prikazuje i neke retke koje stranica SPX-a skriva, poput `Seu pedido chegou ao último centro logístico` (stigla je u posljednji logistički centar) ili neuspjelog preuzimanja kod prodavača („Label created“). Kad neuspjelo preuzimanje dođe nakon `Pedido postado …`, dogodilo se na predajnom mjestu: pošiljka ostaje ondje i Peek prikazuje „Received by carrier“, osim ako SPX navodi da prodavač nije pripremio narudžbu („Label created“). Nema procijenjenog datuma dostave, težine, preuzimnog mjesta ni dostavnog partnera. Na podijeljenoj poveznici redak dostave prikazuje samo „Delivered“, bez imena osobe koja je preuzela pošiljku. Narudžba, njezina ključna riječ, Agência PIN i povrati novca ostaju u aplikaciji Shopee.

Dok SPX još ne poznaje broj, Peek prikazuje „Waiting for SPX Express Brazil“ i nastavlja provjeravati. Ako ga SPX ne poznaje ni dva dana kasnije i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica. Ako je pošiljka još na putu i prođu 4 dana bez novog skena, Peek prikazuje „Get help from SPX Express Brazil“, što otvara stranicu radnog vremena korisničke podrške Shopeeja.

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, ili svake 2 minute od 6:00 po lokalnom vremenu na dan kada SPX skenira paket kao na dostavi, dok odgovara vlastiti sustav praćenja SPX-a; inače svakih sat vremena. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Samo putem servisa za praćenje: svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana dok ga držite otvorenim ili su obavijesti uključene. Nakon dva dana bez vijesti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati uz „Every scan“, „Important steps“ ili „Delivery only“. Ne može kontaktirati SPX ili Shopee umjesto vas.

## Pitanja o praćenju SPX Express Brazila

### Je li SPX Express isto što i Shopee u Brazilu?

Da, to je vlastita službena logistička mreža Shopeeja u Brazilu kojom upravlja SPX Express Brasil Ltda. kroz više od 100 logističkih čvorišta i 11 distribucijskih centara.

### Kako pratiti SPX Express BR broj pošiljke?

Otvorite aplikaciju Shopee („Eu“ > „Minhas Compras“ > vaša narudžba > „Status de Envio“), unesite `BR` broj za praćenje na spx.com.br ili ga zalijepite u Peek iznad.

### Što znači „Pedido em rota de entrega para seu endereço“?

Pošiljka je na dostavi prema vašoj adresi i SPX navodi da je očekujete u sljedećih nekoliko sati. Ako narudžba ima ključnu riječ za dostavu (palavra-chave), pripremite je za vozača.

### Koliko traje dostava SPX Expressa i koliko pokušaja čini?

Shopee navodi 1 do 25 radnih dana od preuzimanja za narudžbe unutar Brazila i općenito 30 do 50 kalendarskih dana za međunarodne narudžbe. Partneri čine 3 pokušaja dostave prije vraćanja pošiljke uz automatski povrat novca; preuzimna mjesta Agência Shopee čuvaju pošiljke 7 radnih dana.

### Mogu li izravno kontaktirati SPX Express Brazil?

Shopee kaže ne: rješava sve oko praćenja, problema s dostavom i povrata novca putem Chat Shopeeja (od ponedjeljka do petka 8:00–22:00, vikendom 8:00–20:00 po vremenu Brasílije) ili obrasca zahtjeva korisničke podrške.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – integrirana logistika Shopeeja u Brazilu, čvorišta i distribucijski centri, polje za praćenje, tražilica Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – praćenje u aplikaciji Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – karta poslovnica, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – vlastita službena logistika Shopeeja u Brazilu
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – naziv, preuzimanje, distribucijski centar, partneri
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – vrste dostave, praćenje u aplikaciji, bez izravnog kontakta s prijevoznikom, 3 pokušaja
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – kodovi Correiosa
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – broj za praćenje dijeli se automatski
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – procijenjeni datum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ID narudžbe
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – dostava prodavača i poveznica za praćenje
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios za narudžbe iz inozemstva
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios ili Anjun Courier, dokumenti, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 do 25 radnih dana, 30 do 50 dana
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – bez zakazivanja termina, pokušaji, automatski povrat novca
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – izmjene adrese
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – ključna riječ, 3 pokušaja, povrat novca
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – osoba od povjerenja
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – odbijanje pogrešne dostave
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, obavijesti, PIN, rok
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN i broj za praćenje, 7 radnih dana, SPX ga uzima natrag, bez prebacivanja, preusmjeravanje
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – bez dnevnih ažuriranja, dani u kamionu za prijenos između saveznih država, 5 dana nakon procijenjenog datuma
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – promjene rute
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – razlozi, pitajte prodavača
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – koraci za povrat novca, 2 dana za prodavača
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – provjere, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dana nakon dostave
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, radno vrijeme
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – radno vrijeme, obrazac zahtjeva
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – prijava vozača
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – službeni kanali, poštarina se plaća u aplikaciji
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – neuredan CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – isti koraci za povrat novca, uvozni porezi se ne vraćaju
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – stope od 12. svibnja 2026., ICMS, plaćanje, prijevare
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – porezi pri naplati
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee certificiran
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dana, razina gov.br računa
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – retci statusa SPX-a, oblici brojeva, poveznice, što Peek prikazuje
:::
