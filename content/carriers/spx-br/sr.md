---
title: Praćenje SPX Express Brazil: Shopee porudžbine i statusi
description: Pratite SPX Express (Shopee Xpress) pošiljku u Brazilu: BR brojevi, portugalski statusi, 3 pokušaja dostave, Agência Shopee i povraćaj novca.
slug: spx-express-brazil-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) je sopstvena logistička mreža Shopee-a u Brazilu koja dostavlja porudžbine Entrega Padrão na vaša vrata (do 3 pokušaja) ili na preuzimno mesto Agência Shopee (čuva se 7 radnih dana). Pratite svoj `BR` broj za praćenje u aplikaciji Shopee („Eu” > „Minhas Compras” > „Status de Envio”), na spx.com.br ili tako što ćete ga nalepiti u polje iznad.

## Broj za praćenje SPX Express-a: gde da ga nađete

U aplikaciji Shopee idite na „Eu” (Ja) > „Minhas Compras” (Moje kupovine), izaberite porudžbinu pod „A Caminho” (Na putu; neki Shopee članci to nazivaju „A Receber”, Za prijem), a zatim dodirnite „Status de Envio” (status slanja) za svako ažuriranje. Shopee tamo automatski dodaje broj za praćenje čim postoji, zajedno sa procenjenim datumom dostave.

Ovo su oblici koje Peek poznaje (cifre su izmišljene):

| Oblik | Šta je to |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 cifara i završna cifra. |
| `BR482910573649X` | SPX Express: `BR`, 12 cifara i završno slovo. |
| `BR482910573649XSPXLM48291057` | SPX Express: takav broj za kojim slede `SPXLM` i 8 cifara, kao na nalepnici platforme. |
| `EA482910576BR` | Dva slova, devet cifara i `BR`: kod [Correios-a](carrier:correios-br), ne SPX-ov. |

ID porudžbine („ID do pedido”) nije broj za praćenje, ali Shopee može da ga traži kada kontaktirate korisničku podršku.

Ne ide svaka Shopee porudžbina preko SPX-a. Shopee navodi Entrega Padrão (Shopee Xpress), Entrega Correios, čiji kod radi i na sajtu Correios-a, i Entrega do Vendedor, gde prodavac sam dostavlja i ažurira status. Za porudžbine iz inostranstva Shopee navodi Correios, sa lokalnim brojem za praćenje u aplikaciji, ili svog partnera Anjun Courier. Ipak, sopstveno praćenje SPX-a ima redove i za neke pošiljke iz inostranstva (ispod).

## Šta znače statusi praćenja SPX-a

SPX piše svoje praćenje na portugalskom; neki redovi se završavaju mestom posle dvotačke.

| Red SPX-a | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Pedido em preparação` | „Porudžbina u pripremi”: prodavac je sprema. | „Label created” |
| `Pedido postado …` | „Porudžbina predata”: prodavac ju je ostavio na predajnom mestu (spx.com.br dodaje grad); SPX je preuzima odatle. | „Received by carrier” |
| `Seu pedido foi coletado` | „Vaša porudžbina je preuzeta”: SPX je ima. | „Received by carrier” |
| `Seu pedido chegou ao centro logístico: …` | Stigla je u logistički centar. | „In transit” |
| `Seu pedido saiu do centro logístico: …` | Napustila je logistički centar. | „In transit” |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Sortira se; SPX navodi da nova ažuriranja očekujete u roku od 1 dana. | „In transit” |
| `Pedido em trânsito` | Na putu između centara. Između saveznih država ili udaljenih gradova, navodi Shopee, provodi dane u kamionu za transfer, a sledeći red dolazi tek kada se istovari i skenira u distributivnom centru u vašoj saveznoj državi. | „In transit” |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Na dostavi ka vašoj adresi u narednih nekoliko sati. | „Out for delivery” |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Dostava tog dana nije mogla biti završena; SPX navodi da će pokušati ponovo na vašoj adresi što pre može. Pogledajte pokušaje ispod. | „Delivery attempted” |
| `Pedido entregue` | Dostavljeno. | „Delivered” |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Vraća se prodavcu; duži red samo dodaje „molimo sačekajte”. | Na putu nazad pošiljaocu |
| `Pedido devolvido` | Vraćeno prodavcu. | „Returned to sender” |
| `Pedido descartado` | Posle neuspele dostave paket je uklonjen: nije ni dostavljen ni vraćen prodavcu. Pitajte Shopee o tome. | „Needs attention” |

Neki paketi umesto toga dobijaju redove sopstvene dostavne flote SPX-a koji počinju sa `Seu pacote`, među kojima su `Seu pacote foi recebido pelo centro de triagem` (u sortirnom centru), `Seu pacote foi recebido pelo centro de distribuição` (u centru koji dostavlja vama), `Seu pacote está sendo entregue pelo entregador` (na dostavi, prvo sa svojim čvorištem; samostalno, poslat na dan kreiranja porudžbine, čita se kao u tranzitu) i `Seu pacote foi entregue` (dostavljeno). Peek za njih prikazuje iste faze, poput „Out for delivery”.

**Paketi iz inostranstva.** Redovi koji počinju sa `[China]` su skenovi u Kini, poput `[China]O pedido foi liberado na alfândega de exportação` (prošao izvoznu carinu). Zatim dolaze `Pedido chegou no Brasil` (u Brazilu je), `Pedido está na alfândega de importação` (na brazilskoj uvoznoj carini), `Pedido em inspeção na alfândega de importação` (na pregledu) i na engleskom `Import Customs Cleared`: carina ga je pustila. Peek prikazuje „At customs” za dva carinska reda, a zatim ponovo „In transit” posle `Import Customs Cleared`.

Jedan red je loša vest: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Carina je odbila uvoz i paket će biti vraćen ili zaplenjen; Peek prikazuje „Needs attention”. Pitajte Shopee: povraćaj novca za porudžbine iz inostranstva prati uobičajene korake (ispod).

## SPX dostava: pokušaji, ključna reč i Agência Shopee

**Rokovi.** Ni vi ni prodavac ne možete zakazati datum ili vreme dostave. Shopee navodi 1 do 25 radnih dana za porudžbine prodavaca u Brazilu, računajući od preuzimanja, i uglavnom 30 do 50 kalendarskih dana za međunarodne porudžbine. Stranica porudžbine prikazuje vaš procenjeni datum.

**Pokušaji.** Dostavni partneri Shopee-a prave 3 pokušaja pre nego što se porudžbina vrati prodavcu, a neuspela dostava se automatski refundira. Adresa može da se promeni samo jednom, pre potvrde plaćanja. Posle toga odgovor Shopee-a je da pustite da pokušaji isteknu i uzmete povraćaj novca.

**Ključna reč (palavra-chave).** Neke porudžbine dobijaju nasumičnu lozinku koju kažete vozaču na vratima; paket može da preuzme samo neko ko je zna. Nalazi se na stranici porudžbine i u mejlu i obaveštenju Shopee-a. Ako nećete biti kod kuće, dajte je nekome kome verujete, kao što je komšija ili portir (porteiro) vaše zgrade. Nikada je ne dajte pre nego što je paket u vašim rukama i odbijte dostavu na drugo ime ili adresu.

**Preuzimanje u Agência Shopee („Retire Fácil”).** Gde je dostupno, izaberite ga na kasi pod „Opção de Envio” (opcija slanja) > „Ver mais” (vidi više) > „Retire Fácil” (lako preuzimanje); kasnije ne možete preći na dostavu na kućnu adresu. Kada paket stigne, Shopee šalje PIN putem WhatsApp-a, mejla ili u aplikaciji, gde stranica porudžbine prikazuje i poslednji dan za preuzimanje. Pokažite PIN i broj za praćenje na šalteru; bilo ko sa oba podatka može preuzeti umesto vas. Imate 7 radnih dana, a onda SPX uzima paket nazad. Ako je poslovnica privremeno nedostupna, Shopee umesto toga može dostaviti na vašu podrazumevanu adresu. [Mapa SPX-a](https://spx.com.br/service-point) nalazi poslovnice: izaberite „Retirar um pacote” (preuzmi paket).

## Paketi iz inostranstva: Remessa Conforme i porezi

Receita Federal navodi Shopee među prodavnicama sertifikovanim u svom programu Remessa Conforme (PRC). U sertifikovanoj prodavnici uvozna carina i porez ICMS plaćaju se pri naplati. Proverite da li se porezi prikazuju na ekranu plaćanja: ako ne, Receita navodi da će biti naplaćeni po dolasku paketa i gubite sniženu carinsku stopu.

Stope na stranici Receita (ažurirano 12. juna 2026.):

- **Uvozna carina** u sertifikovanoj prodavnici, za paket fizičkom licu, na deklaracijama registrovanim od 12. maja 2026.: 0% do US$50 carinske vrednosti (roba, prevoz i osiguranje); iznad US$50 iznosi 60%, uz odbitak protivvrednosti US$30 od carine.
- **ICMS**, porez savezne države: trenutno 17% do 20% u zavisnosti od savezne države, bilo da je prodavnica sertifikovana ili ne.

Shopee navodi da neuredan CPF (poreski broj) može blokirati međunarodnu kupovinu, a uvozni porezi se ne vraćaju. Ako carina zadrži porudžbinu koju dostavlja Anjun Courier, Shopee traži dokaz o plaćanju i ceni, kopiju ličnog dokumenta i obrazac vrednosti Receita (RCV). Za paket Correios-a proverite da li nešto čeka u praćenju Correios-a; pogledajte [Correios Brazil](carrier:correios-br). Receita ne šalje uplatnice (boletos), ne zove i ne šalje mejlove za naplatu ovih poreza.

## SPX paket se ne ažurira, kasni ili nije primljen

**Danima bez ažuriranja.** Shopee navodi da je to uobičajeno: praćenje se menja tek kada paket bude skeniran u novom centru, pa duga putovanja između saveznih država, vikendi i redovi u čvorištima ostavljaju status nepromenjenim. Ruta koja deluje kao da se udaljava od vas takođe je deo plana. Obično se nekoliko koraka pojavi odjednom kada paket izađe na dostavu. Pogledajte [praćenje se ne ažurira](guide:tracking-not-updating).

**Broj ne radi.** Paket možda još nije preuzet, ili je broj pogrešan ili još nije u sistemu. Pitajte prodavca u Shopee četu; Shopee navodi da to ne znači da je paket izgubljen.

**Kasni.** Sačekajte da prođe procenjeni datum. Od tada možete zatražiti povraćaj novca: „Eu” > „A Caminho” > porudžbina > „Pedido de Reembolso” (zahtev za povraćaj novca), razlog „Não recebi o pedido” (Nisam primio porudžbinu). Prodavac ima 2 dana da odgovori, inače povraćaj prolazi sam. Shopee navodi da većina zakasnelih porudžbina stiže u roku od 5 dana od procenjenog datuma.

**Dostavljeno, ali nije primljeno.** Proverite kod komšija, porodice i na recepciji ili kod portira (porteiro) svoje zgrade, zatim zatražite povraćaj novca u aplikaciji: za Entrega Padrão u roku od 7 dana od dostave. Shopee može tražiti od prevoznika da sprovede istragu („acareação”): može vas kontaktirati preko WhatsApp-a ili mejla, ili se vozač može vratiti. Više u vodiču [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Vraćeno.** Posle `Pedido será devolvido ao vendedor` paket je na putu nazad. Shopee automatski vraća novac za neuspelu dostavu; pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

## SPX Express kontakt: idite preko Shopee-a

Shopee navodi da ne možete direktno kontaktirati prevoznika u vezi sa praćenjem ili dostavom: time se bavi Shopee, u okviru svoje Garantia Shopee (Shopee garancija). Načini da kontaktirate Shopee:

- **Chat Shopee**: u aplikaciji „Eu” > „Central de Ajuda” (Centar za pomoć), skrolujte do „Atendimento ao Cliente” (Korisnička podrška) i izaberite „Chat Shopee”. Od ponedeljka do petka od 8:00 do 22:00, vikendom od 8:00 do 20:00 po vremenu Brazilije.
- **Obrazac zahteva**: u bilo koje vreme sa [stranice radnog vremena korisničke podrške](https://help.shopee.com.br/portal/4/article/141507). Pripremite ID porudžbine.
- **Vozač koji se neprimereno ponašao**, na primer tražio dodatni novac: prijavite putem Chat Shopee-a.
- **I dalje nerešeno?** Shopee Brasil je na vladinoj platformi za žalbe [consumidor.gov.br](https://www.consumidor.gov.br). Kompanije se tamo obavezuju da odgovore u roku od 10 dana. Potreban vam je gov.br nalog srebrnog ili zlatnog nivoa.

> Shopee vas kontaktira samo putem zvaničnih kanala, kao što su aplikacija, verifikovani nalozi na društvenim mrežama ili mejlovi koji se završavaju na shopee.com. Poštarina se uvek plaća u aplikaciji: poruka koja traži da platite dostavu negde drugde je prevara. Pogledajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts).

## Pratite SPX Express paket uz Peek

[Peek](/) odmah prepoznaje SPX Express Brazil po `BR` broju sa 12 cifara i završnom cifrom ili slovom. Link za praćenje sa spx.com.br (`/track?` ili `/detail/` sa brojem) takođe prepoznaje SPX, čak i kada ga tekstualna poruka ispiše bez `https://`. Peek-ova SPX pretraga prihvata samo `BR` brojeve, ne ID-ove Shopee porudžbina.

Peek čita isto praćenje kao spx.com.br i prikazuje status, sopstvene redove SPX-a (na portugalskom, nekoliko na engleskom), mesto koje SPX daje za skenove u svojim centrima, čvorištima i lukama i vreme dostave. Prikazuje i neke redove koje stranica SPX-a skriva, kao što su `Seu pedido chegou ao último centro logístico` (stigao u poslednji logistički centar) ili neuspelo preuzimanje kod prodavca („Label created”). Kada neuspelo preuzimanje dođe posle `Pedido postado …`, dogodilo se na predajnom mestu: paket ostaje tamo i Peek prikazuje „Received by carrier”, osim ako SPX navodi da prodavac nije pripremio porudžbinu („Label created”). Nema procenjenog datuma dostave, težine, preuzimnog mesta ni dostavnog partnera. Na deljenom linku red dostave prikazuje samo „Delivered”, bez imena osobe koja je preuzela paket. Porudžbina, njena ključna reč, Agência PIN i povraćaj novca ostaju u aplikaciji Shopee.

Dok SPX još ne zna broj, Peek prikazuje „Waiting for SPX Express Brazil” i nastavlja da proverava. Ako ga SPX i dalje ne zna dva dana kasnije i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link. Ako je paket još na putu i prođu 4 dana bez novog skena, Peek prikazuje „Get help from SPX Express Brazil”, što otvara stranicu radnog vremena korisničke podrške Shopee-a.

Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, ili svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada SPX skenira paket kao na dostavi, dok odgovara sopstveni traker SPX-a; inače na sat vremena. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Samo putem servisa za praćenje na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana dok ga držite otvorenim ili su obaveštenja uključena. Posle dva dana bez vesti (12 sati dok paket još pokazuje „Label created” ili „Received by carrier”) Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava uz „Every scan”, „Important steps” ili „Delivery only”. Ne može da kontaktira SPX ili Shopee umesto vas.

## Pitanja o praćenju SPX Express Brazila

### Da li je SPX Express isto što i Shopee u Brazilu?

Da, to je sopstvena zvanična logistička mreža Shopee-a u Brazilu kojom upravlja SPX Express Brasil Ltda. preko više od 100 logističkih čvorišta i 11 distributivnih centara.

### Kako da pratim SPX Express BR broj paketa?

Otvorite aplikaciju Shopee („Eu” > „Minhas Compras” > vaša porudžbina > „Status de Envio”), unesite `BR` broj za praćenje na spx.com.br ili ga nalepite u Peek iznad.

### Šta znači „Pedido em rota de entrega para seu endereço”?

Paket je na dostavi ka vašoj adresi i SPX navodi da ga očekujete u narednih nekoliko sati. Ako porudžbina ima ključnu reč za dostavu (palavra-chave), pripremite je za vozača.

### Koliko traje dostava SPX Express-a i koliko pokušaja pravi?

Shopee navodi 1 do 25 radnih dana od preuzimanja za porudžbine unutar Brazila i uglavnom 30 do 50 kalendarskih dana za međunarodne porudžbine. Partneri prave 3 pokušaja dostave pre vraćanja paketa za automatski povraćaj novca; preuzimna mesta Agência Shopee čuvaju pakete 7 radnih dana.

### Mogu li direktno da kontaktiram SPX Express Brazil?

Shopee kaže ne: rešava sve oko praćenja, problema sa dostavom i povraćaja novca preko Chat Shopee-a (od ponedeljka do petka od 8:00 do 22:00, vikendom od 8:00 do 20:00 po vremenu Brazilije) ili obrasca zahteva korisničke podrške.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – integrisana logistika Shopee-a u Brazilu, čvorišta i distributivni centri, polje za praćenje, pretraga Agência Shopee, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – praćenje u aplikaciji Shopee
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – mapa poslovnica, „Retirar um pacote”
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – sopstvena zvanična logistika Shopee-a u Brazilu
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – naziv, preuzimanje, distributivni centar, partneri
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – vrste dostave, praćenje u aplikaciji, bez direktnog kontakta sa prevoznikom, 3 pokušaja
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – kodovi Correios-a
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – broj za praćenje se deli automatski
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – procenjeni datum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ID porudžbine
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – dostava prodavca i link za praćenje
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios za porudžbine iz inostranstva
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios ili Anjun Courier, dokumenti, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 do 25 radnih dana, 30 do 50 dana
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – bez zakazivanja, pokušaji, automatski povraćaj novca
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – izmene adrese
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – ključna reč, 3 pokušaja, povraćaj novca
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – osoba od poverenja
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – odbijanje pogrešne dostave
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, obaveštenja, PIN, rok
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN i broj za praćenje, 7 radnih dana, SPX ga uzima nazad, bez prelaska, preusmeravanje
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – bez dnevnih ažuriranja, dani u kamionu za transfer između saveznih država, 5 dana posle procenjenog datuma
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – promene rute
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – razlozi, pitajte prodavca
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – koraci za povraćaj novca, 2 dana za prodavca
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – provere, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dana posle dostave
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, radno vreme
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – radno vreme, obrazac zahteva
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – prijava vozača
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – zvanični kanali, poštarina se plaća u aplikaciji
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – neuredan CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – isti koraci za povraćaj novca, uvozni porezi se ne vraćaju
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – stope od 12. maja 2026., ICMS, plaćanje, prevare
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – porezi pri naplati
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee sertifikovan
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dana, nivo gov.br naloga
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – redovi statusa SPX-a, oblici brojeva, linkovi, šta Peek prikazuje
:::
