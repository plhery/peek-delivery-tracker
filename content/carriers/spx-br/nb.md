---
title: SPX Express Brasil sporing: Shopee-ordrer og statuser
description: Spor en SPX Express (Shopee Xpress)-pakke i Brasil: BR-numre, portugisiske statuser, 3 leveringsforsøk, Agência Shopee og Shopee-refusjoner.
slug: spx-express-brazil-sporing
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) er Shopees eget logistikknettverk i Brasil, som leverer Entrega Padrão-bestillinger på døren din (opptil 3 forsøk) eller til et Agência Shopee-hentested (ligger i 7 virkedager). Spor `BR`-sporingsnummeret ditt i Shopee-appen («Eu» > «Minhas Compras» > «Status de Envio»), på spx.com.br, eller ved å lime det inn i feltet over.

## SPX Express sporingsnummer: hvor du finner det

I Shopee-appen går du til «Eu» (Meg) > «Minhas Compras» (Mine kjøp), velger bestillingen under «A Caminho» (På vei; noen Shopee-artikler kaller det «A Receber», Til mottak), og trykker deretter på «Status de Envio» (forsendelsesstatus) for hver oppdatering. Shopee legger til sporingsnummeret der automatisk så snart det finnes, sammen med forventet leveringsdato.

Dette er formatene Peek kjenner (oppdiktede sifre):

| Format | Hva det er |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 sifre og et siste siffer. |
| `BR482910573649X` | SPX Express: `BR`, 12 sifre og en siste bokstav. |
| `BR482910573649XSPXLM48291057` | SPX Express: et slikt nummer etterfulgt av `SPXLM` og 8 sifre, som på en markedsplassetikett. |
| `EA482910576BR` | To bokstaver, ni sifre og `BR`: en [Correios](carrier:correios-br)-kode, ikke SPX sin. |

Ordre-ID-en («ID do pedido») er ikke et sporingsnummer, men Shopee kan be om den når du kontakter kundeservice.

Ikke alle Shopee-bestillinger går med SPX. Shopee oppgir Entrega Padrão (Shopee Xpress), Entrega Correios, hvis kode også virker på Correios sin nettside, og Entrega do Vendedor, der selgeren leverer og oppdaterer statusen selv. For bestillinger fra utlandet oppgir Shopee Correios, med et lokalt sporingsnummer i appen, eller partneren Anjun Courier. Likevel har SPX sin egen sporing linjer for enkelte pakker fra utlandet (under).

## Hva SPX sine sporingsstatuser betyr

SPX skriver sporingen sin på portugisisk; noen linjer slutter med stedet etter kolon.

| Linje fra SPX | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Pedido em preparação` | «Bestilling klargjøres»: selgeren gjør den klar. | «Label created» |
| `Pedido postado …` | «Bestilling innlevert»: selgeren leverte den på et innleveringssted (spx.com.br legger til stedet); SPX henter den derfra. | «Received by carrier» |
| `Seu pedido foi coletado` | «Bestillingen din er hentet»: SPX har den. | «Received by carrier» |
| `Seu pedido chegou ao centro logístico: …` | Den nådde et logistikksenter. | «In transit» |
| `Seu pedido saiu do centro logístico: …` | Den forlot et logistikksenter. | «In transit» |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Den sorteres; SPX sier nye oppdateringer kan forventes innen 1 dag. | «In transit» |
| `Pedido em trânsito` | På vei mellom sentre. Mellom delstater eller fjerne byer, sier Shopee, tilbringer pakken dager i transportbilen, og neste linje kommer først når den lastes av og skannes på distribusjonssenteret i din delstat. | «In transit» |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Ute til levering til adressen din i løpet av de neste timene. | «Out for delivery» |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Leveringen kunne ikke fullføres den dagen; SPX sier de prøver igjen på adressen din så snart de kan. Se forsøkene under. | «Delivery attempted» |
| `Pedido entregue` | Levert. | «Delivered» |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Den er på vei tilbake til selgeren; den lengre linjen legger bare til «vennligst vent». | På vei tilbake til avsenderen |
| `Pedido devolvido` | Returnert til selgeren. | «Returned to sender» |
| `Pedido descartado` | Etter en mislykket levering ble pakken kassert: den ble verken levert eller returnert til selgeren. Spør Shopee om det. | «Needs attention» |

Noen pakker får i stedet linjer fra SPX sin egen leveringsflåte som starter med `Seu pacote`, blant annet `Seu pacote foi recebido pelo centro de triagem` (på et sorteringssenter), `Seu pacote foi recebido pelo centro de distribuição` (på senteret som leverer til deg), `Seu pacote está sendo entregue pelo entregador` (ute til levering med sin hub først; alene, sendt samme dag bestillingen opprettes, tolkes den som underveis) og `Seu pacote foi entregue` (levert). Peek viser de samme stegene for dem, som «Out for delivery».

**Pakker fra utlandet.** Linjer som starter med `[China]` er skanninger i Kina, som `[China]O pedido foi liberado na alfândega de exportação` (klarerte eksporttollen). Så kommer `Pedido chegou no Brasil` (framme i Brasil), `Pedido está na alfândega de importação` (i brasiliansk importtoll), `Pedido em inspeção na alfândega de importação` (under inspeksjon) og `Import Customs Cleared`, på engelsk: tollen frigav den. Peek viser «At customs» for de to tollinjene, og deretter «In transit» igjen etter `Import Customs Cleared`.

Én linje er dårlig nytt: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Tollen avviste importen, og pakken blir returnert eller beslaglagt; Peek viser «Needs attention». Spør Shopee: refusjoner for bestillinger fra utlandet følger de vanlige stegene (under).

## SPX-levering: forsøk, nøkkelordet og Agência Shopee

**Tidsramme.** Verken du eller selgeren kan bestille leveringsdato eller klokkeslett. Shopee oppgir 1 til 25 virkedager for bestillinger fra selgere i Brasil, regnet fra henting, og generelt 30 til 50 kalenderdager for internasjonale bestillinger. Ordresiden viser forventet dato.

**Leveringsforsøk.** Shopees leveringspartnere gjør 3 forsøk før bestillingen går tilbake til selgeren, og en mislykket levering refunderes automatisk. Adressen kan bare endres én gang, før betalingen er bekreftet. Etter det er Shopees svar å la forsøkene gå ut og ta refusjonen.

**Nøkkelordet (palavra-chave).** Noen bestillinger får et tilfeldig passord som du oppgir til sjåføren ved døren; bare noen som kan det, kan ta imot pakken. Det står på ordresiden samt i Shopees e-post og varsel. Hvis du ikke er hjemme, gi det til noen du stoler på, som en nabo eller bygningens porteiro (portner). Oppgi det aldri før pakken er i hendene dine, og avvis en levering adressert til et annet navn eller en annen adresse.

**Henting hos Agência Shopee («Retire Fácil»).** Der det tilbys, velger du det i kassen under «Opção de Envio» (fraktvalg) > «Ver mais» (se mer) > «Retire Fácil» (enkel henting); du kan ikke bytte til hjemlevering senere. Når pakken ankommer, sender Shopee en PIN-kode på WhatsApp, e-post eller i appen, der ordresiden også viser siste hentedag. Vis PIN-koden og sporingsnummeret ved skranken; hvem som helst med begge kan hente for deg. Du har 7 virkedager, så tar SPX pakken tilbake. Hvis et hentested midlertidig er utilgjengelig, kan Shopee levere til standardadressen din i stedet. [SPX sitt kart](https://spx.com.br/service-point) finner hentesteder: velg «Retirar um pacote» (hente en pakke).

## Pakker fra utlandet: Remessa Conforme og skatter

Receita Federal lister Shopee blant butikkene som er sertifisert i programmet Remessa Conforme (PRC). Hos en sertifisert butikk betales importtoll og ICMS i kassen. Sjekk at skattene vises på betalingsskjermen: hvis ikke, sier Receita at de kreves inn når pakken ankommer og du mister den reduserte tollsatsen.

Satsene på Receitas side (oppdatert 12. juni 2026):

- **Importtoll** hos en sertifisert butikk, for en pakke til en privatperson, på deklarasjoner registrert fra 12. mai 2026: 0 % opptil US$50 i tollverdi (varer, frakt og forsikring); over US$50 er den 60 %, med motverdien av US$30 trukket fra tollen.
- **ICMS**, delstatsskatten: for tiden 17 % til 20 % avhengig av delstat, sertifisert butikk eller ikke.

Shopee sier at et uregelmessig CPF (skattenummer) kan blokkere et internasjonalt kjøp, og importskatter refunderes ikke. Hvis tollen holder tilbake en bestilling som Anjun Courier leverer, ber Shopee om betalings- og prisbevis, kopi av legitimasjon og Receitas verdiskjema (RCV). For en Correios-pakke ser du etter uavgjorte krav i Correios sin sporing; se [Correios Brazil](carrier:correios-br). Receita sender ikke betalingsblanketter (boletos), ringer ikke og sender ikke e-post for å kreve inn disse skattene.

## SPX-pakke som ikke oppdateres, er forsinket eller ikke mottatt

**Ingen oppdatering på dager.** Shopee sier det er vanlig: sporingen endres bare når pakken skannes på et nytt senter, så lange turer mellom delstater, helger og køer på hubber lar den stå stille. En rute som ser ut til å bevege seg bort fra deg, er også en del av planen. Vanligvis dukker flere steg opp samtidig når pakken går ut til levering. Se [sporing som ikke oppdateres](guide:tracking-not-updating).

**Nummeret virker ikke.** Pakken er kanskje ikke hentet ennå, eller nummeret kan være feil eller ikke i systemet ennå. Spør selgeren i Shopees chat; Shopee sier det ikke betyr at pakken er borte.

**Forsinket.** Vent til forventet dato har passert. Fra da av kan du be om refusjon: «Eu» > «A Caminho» > bestillingen > «Pedido de Reembolso» (refusjonsforespørsel), årsak «Não recebi o pedido» (Jeg mottok ikke bestillingen). Selgeren har 2 dager på å svare, ellers går refusjonen gjennom av seg selv. Shopee sier de fleste forsinkede bestillinger kommer frem innen 5 dager etter forventet dato.

**Levert men ikke mottatt.** Sjekk med naboer, familie og bygningens resepsjon eller porteiro, og be deretter om refusjon i appen: for Entrega Padrão innen 7 dager etter levering. Shopee kan få transportøren til å undersøke («acareação»): de kan kontakte deg via WhatsApp eller e-post, eller sjåføren kan komme tilbake. Mer i [levert men ikke mottatt](guide:delivered-not-received).

**Returnert.** Etter `Pedido será devolvido ao vendedor` er pakken på vei tilbake. Shopee refunderer en mislykket levering automatisk; se [returnert til avsender](guide:returned-to-sender).

## SPX Express kontakt: gå via Shopee

Shopee sier du ikke kan kontakte transportøren direkte om sporing eller levering: Shopee håndterer det under sin Garantia Shopee (Shopee-garantien). Slik når du Shopee:

- **Chat Shopee**: i appen, «Eu» > «Central de Ajuda» (Hjelpesenter), rull til «Atendimento ao Cliente» (Kundeservice) og velg «Chat Shopee». Mandag til fredag 8:00 til 22:00, helger 8:00 til 20:00, Brasília-tid.
- **Forespørselsskjema**: når som helst fra [siden for kundeservices åpningstider](https://help.shopee.com.br/portal/4/article/141507). Ha ordre-ID-en klar.
- **En sjåfør som oppførte seg upassende**, for eksempel ba om ekstra penger: rapporter det via Chat Shopee.
- **Fortsatt uløst?** Shopee Brasil er på [consumidor.gov.br](https://www.consumidor.gov.br), myndighetenes klageplattform. Bedrifter der forplikter seg til å svare innen 10 dager. Du trenger en gov.br-konto på sølv- eller gullnivå.

> Shopee kontakter deg bare via offisielle kanaler, som appen, verifiserte sosiale kontoer eller e-poster som slutter på shopee.com. Frakt betales alltid i appen: en melding som ber deg betale frakt et annet sted er svindel. Se [svindel-SMS om leveringer](guide:delivery-scam-texts).

## Spor en SPX Express-pakke med Peek

[Peek](/) gjenkjenner SPX Express Brazil med én gang for et `BR`-nummer med 12 sifre og et siste siffer eller en bokstav. En sporingslenke fra spx.com.br (`/track?` eller `/detail/` med nummeret) peker også på SPX, selv når en SMS skriver den uten `https://`. Peeks SPX-oppslag tar bare `BR`-numre, ikke Shopee-ordre-ID-er.

Peek leser den samme sporingen som spx.com.br og viser statusen, SPX sine egne linjer (på portugisisk, noen få på engelsk), stedet SPX oppgir for skanninger på sine sentre, hubber og havner, og leveringstidspunktet. Den viser også enkelte linjer som SPX sin side skjuler, som `Seu pedido chegou ao último centro logístico` (nådde siste logistikksenter) eller en mislykket henting hos selgeren («Label created»). Når den mislykkede hentingen kommer etter `Pedido postado …`, skjedde den på innleveringsstedet: pakken blir der og Peek viser «Received by carrier», med mindre SPX oppgir at selgeren ikke hadde klargjort bestillingen («Label created»). Det er ingen forventet leveringsdato, vekt, hentested eller leverende partner. På en delt lenke viser leveringslinjen bare «Delivered», uten navnet på den som tok imot pakken. Bestillingen, nøkkelordet, Agência-PIN-koden og refusjoner forblir i Shopee-appen.

Mens SPX ennå ikke kjenner nummeret, viser Peek «Waiting for SPX Express Brazil» og fortsetter å sjekke. Hvis SPX fortsatt ikke kjenner det to dager senere og ingenting annet har svart på det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. Hvis pakken fortsatt er underveis og det går 4 dager uten en ny skanning, viser Peek «Get help from SPX Express Brazil», som åpner siden med Shopees åpningstider for kundeservice.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, eller hvert 2. minutt fra kl. 6:00 lokal tid den dagen SPX skanner pakken som ute til levering, mens SPX sin egen sporing svarer; ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Gjennom sporingstjenester alene: hver time, hver 3. time etter en stille dag, og opptil hvert 15. minutt den dagen mens du har den åpen eller varsler er på. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg med «Every scan», «Important steps» eller «Delivery only». Den kan ikke kontakte SPX eller Shopee for deg.

## Spørsmål om SPX Express Brazil-sporing

### Er SPX Express det samme som Shopee i Brasil?

Ja, det er Shopees eget offisielle logistikknettverk i Brasil, drevet av SPX Express Brasil Ltda. over mer enn 100 logistikkhubber og 11 distribusjonssentre.

### Hvordan sporer jeg et SPX Express BR-pakkenummer?

Åpne Shopee-appen («Eu» > «Minhas Compras» > bestillingen din > «Status de Envio»), skriv inn `BR`-sporingsnummeret på spx.com.br, eller lim det inn i Peek over.

### Hva betyr «Pedido em rota de entrega para seu endereço»?

Pakken er ute til levering til adressen din, og SPX sier den kan forventes i løpet av de neste timene. Hvis bestillingen har et leveringsnøkkelord (palavra-chave), ha det klart til sjåføren.

### Hvor lang tid tar SPX Express, og hvor mange forsøk gjør de?

Shopee oppgir 1 til 25 virkedager fra henting for bestillinger innen Brasil og generelt 30 til 50 kalenderdager for internasjonale bestillinger. Partnere gjør 3 leveringsforsøk før pakken returneres for automatisk refusjon; Agência Shopee-hentesteder holder pakker i 7 virkedager.

### Kan jeg kontakte SPX Express Brazil direkte?

Shopee sier nei: de håndterer all sporing, leveringsproblemer og refusjoner gjennom Chat Shopee (mandag til fredag 8:00 til 22:00, helger 8:00 til 20:00 Brasília-tid) eller kundeservices forespørselsskjema.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – Shopees integrerte logistikk i Brasil, hubber og distribusjonssentre, sporingsfelt, Agência Shopee-finner, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – sporing i Shopee-appen
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – hentestedskart, «Retirar um pacote»
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – Shopees egen offisielle logistikk i Brasil
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – navn, henting, distribusjonssenter, partnere
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – leveringstyper, sporing i appen, ingen direkte transportørkontakt, 3 forsøk
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios-koder
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – sporingsnummer delt automatisk
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – forventet dato, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ordre-ID
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – selgerlevering og sporingslenke
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios for bestillinger fra utlandet
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios eller Anjun Courier, dokumenter, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 til 25 virkedager, 30 til 50 dager
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – ingen tidsbestilling, forsøk, automatisk refusjon
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – adresseendringer
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – nøkkelord, 3 forsøk, refusjon
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – noen du stoler på
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – avvise feil levering
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, varsler, PIN, frist
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN og sporingsnummer, 7 virkedager, SPX tar den tilbake, ikke bytte, omdirigering
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – ingen daglige oppdateringer, dager i transportbilen mellom delstater, 5 dager etter forventet dato
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – ruteendringer
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – årsaker, spør selgeren
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – refusjonssteg, 2 dager for selgeren
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – sjekker, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dager etter levering
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, åpningstider
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – åpningstider, forespørselsskjema
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – rapportere en sjåfør
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – offisielle kanaler, frakt betales i appen
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – uregelmessig CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – samme refusjonssteg, importskatter refunderes ikke
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – satser fra 12. mai 2026, ICMS, betaling, svindel
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – skatter i kassen
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee sertifisert
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dager, gov.br-kontonivå
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX sine statuslinjer, nummerformater, lenker, hva Peek viser
:::
