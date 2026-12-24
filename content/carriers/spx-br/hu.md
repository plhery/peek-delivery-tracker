---
title: SPX Express Brazília követés: Shopee-rendelések és státuszok
description: Kövesd az SPX Express (Shopee Xpress) csomagodat Brazíliában: BR számok, portugál státuszok, 3 kézbesítési kísérlet, Agência Shopee és visszatérítés.
slug: spx-express-brazil-csomagkovetes
published: 2026-12-04
updated: 2026-12-25
---

Az SPX Express (Shopee Xpress) a Shopee saját logisztikai hálózata Brazíliában, amely az Entrega Padrão rendeléseket házhoz kézbesíti (legfeljebb 3 kísérlettel) vagy Agência Shopee átvételi pontra viszi (7 munkanapig őrzik). Kövesd a `BR` nyomkövetési számodat a Shopee alkalmazásban („Eu” > „Minhas Compras” > „Status de Envio”), a spx.com.br oldalon vagy a fenti mezőbe beillesztve.

## SPX Express nyomkövetési szám: hol találod

A Shopee alkalmazásban nyisd meg az „Eu” (Én) > „Minhas Compras” (Vásárlásaim) menüt, válaszd ki a rendelést az „A Caminho” (Úton; egyes Shopee-cikkek „A Receber”, Átvételre váró néven említik) alatt, majd koppints a „Status de Envio” (szállítási státusz) pontra minden frissítéshez. A Shopee automatikusan hozzáadja oda a nyomkövetési számot, amint létezik, a becsült kézbesítési dátummal együtt.

Ezeket a formátumokat ismeri a Peek (a számjegyek kitaláltak):

| Formátum | Mi ez |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 számjegy és egy utolsó számjegy. |
| `BR482910573649X` | SPX Express: `BR`, 12 számjegy és egy utolsó betű. |
| `BR482910573649XSPXLM48291057` | SPX Express: egy ilyen szám, utána `SPXLM` és 8 számjegy, mint egy piactéri címkén. |
| `EA482910576BR` | Két betű, kilenc számjegy és `BR`: [Correios](carrier:correios-br) kód, nem az SPX-é. |

A rendelésazonosító („ID do pedido”) nem nyomkövetési szám, de a Shopee kérheti, amikor felveszed a kapcsolatot az ügyfélszolgálattal.

Nem minden Shopee-rendelés megy az SPX-szel. A Shopee felsorolja az Entrega Padrão (Shopee Xpress), az Entrega Correios, amelynek kódja a Correios oldalán is működik, valamint az Entrega do Vendedor módot, ahol az eladó kézbesít és frissíti a státuszt. A külföldről érkező rendeléseknél a Shopee a Correios szolgáltatását (helyi nyomkövetési számmal az alkalmazásban) vagy partnerét, az Anjun Couriert említi. Ennek ellenére az SPX saját nyomkövetése is tartalmaz sorokat egyes külföldről érkező csomagokhoz (alább).

## Mit jelentenek az SPX nyomkövetési státuszai

Az SPX portugálul írja a nyomkövetését; néhány sor kettőspont után a hellyel végződik.

| SPX sor | Mit jelent ez számodra | A Peek ezt mutatja |
| --- | --- | --- |
| `Pedido em preparação` | „Rendelés előkészítés alatt”: az eladó készíti össze. | „Label created” |
| `Pedido postado …` | „Rendelés feladva”: az eladó leadta egy feladóponton (a spx.com.br hozzáteszi a települést); az SPX onnan veszi fel. | „Received by carrier” |
| `Seu pedido foi coletado` | „A rendelésedet felvettük”: az SPX-nél van. | „Received by carrier” |
| `Seu pedido chegou ao centro logístico: …` | Megérkezett egy logisztikai központba. | „In transit” |
| `Seu pedido saiu do centro logístico: …` | Elhagyott egy logisztikai központot. | „In transit” |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Szortírozás alatt áll; az SPX szerint 1 napon belül új frissítések várhatók. | „In transit” |
| `Pedido em trânsito` | Úton a központok között. Tagállamok vagy távoli városok között a Shopee szerint napokat tölt a szállító teherautóban, és a következő sor csak akkor jelenik meg, amikor kirakodják és leolvassák a te államod elosztóközpontjában. | „In transit” |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Kézbesítés alatt a címedre a következő néhány órában. | „Out for delivery” |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | A kézbesítést aznap nem sikerült befejezni; az SPX közli, hogy amint tud, újra megpróbálja a címeden. Lásd a kísérleteket alább. | „Delivery attempted” |
| `Pedido entregue` | Kézbesítve. | „Delivered” |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Visszamegy az eladóhoz; a hosszabb sor csak annyit tesz hozzá, hogy „kérjük, várj”. | Úton vissza a feladóhoz |
| `Pedido devolvido` | Visszaküldve az eladónak. | „Returned to sender” |
| `Pedido descartado` | Sikertelen kézbesítés után a csomagot megsemmisítették: sem nem kézbesítették, sem nem küldték vissza az eladónak. Kérdezz rá a Shopee-nál. | „Needs attention” |

Egyes csomagok ehelyett az SPX saját kézbesítő flottájának `Seu pacote` kezdetű sorait kapják, köztük a `Seu pacote foi recebido pelo centro de triagem` (szortírozóközpontban), `Seu pacote foi recebido pelo centro de distribuição` (a hozzád kézbesítő központban), `Seu pacote está sendo entregue pelo entregador` (kézbesítés alatt, először a csomóponttal; önmagában, a rendelés létrehozásának napján küldve úton lévőként értelmeződik) és `Seu pacote foi entregue` (kézbesítve) sorokat. A Peek ugyanazokat a szakaszokat mutatja náluk, például „Out for delivery”.

**Külföldről érkező csomagok.** A `[China]` kezdetű sorok kínai beolvasások, például `[China]O pedido foi liberado na alfândega de exportação` (átment a kiviteli vámon). Ezután jön a `Pedido chegou no Brasil` (megérkezett Brazíliába), a `Pedido está na alfândega de importação` (a brazil behozatali vámon), a `Pedido em inspeção na alfândega de importação` (vámvizsgálat alatt) és angolul az `Import Customs Cleared`: a vám kiadta. A Peek a két vámsorhoz „At customs” állapotot mutat, majd az `Import Customs Cleared` után ismét „In transit” állapotot.

Egy sor rossz hír: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. A vám megtagadta a behozatalt, és a csomagot visszaküldik vagy elkobozzák; a Peek „Needs attention” állapotot mutat. Kérdezz rá a Shopee-nál: a külföldről érkező rendelések visszatérítése a szokásos lépéseket követi (alább).

## SPX kézbesítés: kísérletek, kulcsszó és Agência Shopee

**Időkeret.** Sem te, sem az eladó nem tud kézbesítési napot vagy időpontot egyeztetni. A Shopee brazíliai eladóktól származó rendelésekre a felvételtől számított 1–25 munkanapot, nemzetközi rendelésekre általában 30–50 naptári napot ad meg. A rendelés oldala mutatja a becsült dátumodat.

**Kísérletek.** A Shopee kézbesítő partnerei 3 kísérletet tesznek, mielőtt a rendelés visszakerül az eladóhoz, a sikertelen kézbesítést pedig automatikusan visszatérítik. A cím csak egyszer módosítható, a fizetés visszaigazolása előtt. Utána a Shopee válasza az, hogy hagyd lefutni a kísérleteket, és vedd igénybe a visszatérítést.

**A kulcsszó (palavra-chave).** Egyes rendelések véletlenszerű jelszót kapnak, amelyet az ajtónál meg kell mondanod a sofőrnek; csak az veheti át a csomagot, aki ismeri. Megtalálod a rendelés oldalán, valamint a Shopee e-mailjében és értesítésében. Ha nem leszel otthon, add meg valakinek, akiben megbízol, például egy szomszédnak vagy az épület porteiro (portás) munkatársának. Soha ne add ki, mielőtt a csomag a kezedben van, és utasítsd vissza a más névre vagy címre szóló kézbesítést.

**Átvétel Agência Shopee ponton („Retire Fácil”).** Ahol elérhető, válaszd a pénztárnál az „Opção de Envio” (szállítási mód) > „Ver mais” (több megjelenítése) > „Retire Fácil” (könnyű átvétel) alatt; később nem válthatsz házhoz szállításra. Amikor a csomag megérkezik, a Shopee PIN-kódot küld WhatsAppon, e-mailben vagy az alkalmazásban, ahol a rendelés oldala az utolsó átvételi napot is mutatja. Mutasd meg a PIN-kódot és a nyomkövetési számot a pultnál; bárki átveheti helyetted, akinek mindkettő megvan. 7 munkanapod van rá, utána az SPX visszaviszi a csomagot. Ha egy átvételi pont átmenetileg nem elérhető, a Shopee az alapértelmezett címedre kézbesíthet helyette. Az [SPX térképe](https://spx.com.br/service-point) megkeresi az átvételi pontokat: válaszd a „Retirar um pacote” (csomag átvétele) lehetőséget.

## Külföldről érkező csomagok: Remessa Conforme és adók

A Receita Federal a Shopee-t a Remessa Conforme programban (PRC) tanúsított áruházak között sorolja fel. Tanúsított áruházban a behozatali vámot és az ICMS adót a pénztárnál fizeted meg. Ellenőrizd, hogy az adók megjelennek-e a fizetési képernyőn: ha nem, a Receita szerint a csomag megérkezésekor számítják fel őket, és elveszíted a kedvezményes vámot.

A Receita oldalán lévő kulcsok (frissítve 2026. június 12-én):

- **Behozatali vám** tanúsított áruházban, magánszemélynek szóló csomagra, 2026. május 12-től regisztrált nyilatkozatokra: 0% legfeljebb US$50 vámértékig (áru, fuvardíj és biztosítás); US$50 felett 60%, a vámból levonva US$30-nak megfelelő összeget.
- **ICMS**, az állami adó: jelenleg 17% és 20% között az államtól függően, tanúsított áruház esetén is és anélkül is.

A Shopee szerint a szabálytalan CPF (adószám) blokkolhatja a nemzetközi vásárlást, és a behozatali adókat nem térítik vissza. Ha a vám visszatart egy Anjun Courier által kézbesített rendelést, a Shopee fizetési és árbizonylatot, személyazonosító okmány másolatát és a Receita értéknyilatkozatát (RCV) kéri. Correios-csomagnál nézd meg a függőben lévő tételeket a Correios nyomkövetésében; lásd [Correios Brazil](carrier:correios-br). A Receita nem küld befizetési szelvényeket (boletos), nem telefonál és nem ír e-mailt ezen adók beszedésére.

## Nem frissülő, késő vagy meg nem érkezett SPX-csomag

**Napok óta nincs frissítés.** A Shopee szerint ez gyakori: a nyomkövetés csak akkor változik, amikor a csomagot új központban olvassák be, így a tagállamok közötti hosszú utak, a hétvégék és a csomóponti sorban állások miatt mozdulatlannak tűnhet. Az is a terv része, ha az útvonal látszólag távolodik tőled. Általában több lépés egyszerre jelenik meg, amikor a csomag kézbesítésre indul. Lásd: [nem frissülő nyomkövetés](guide:tracking-not-updating).

**Nem működik a szám.** Lehet, hogy a csomagot még nem vették fel, vagy a szám hibás, esetleg még nincs a rendszerben. Kérdezd meg az eladót a Shopee chatben; a Shopee szerint ez nem jelenti azt, hogy a csomag elveszett.

**Késik.** Várd meg, amíg eltelik a becsült dátum. Attól kezdve visszatérítést kérhetsz: „Eu” > „A Caminho” > a rendelés > „Pedido de Reembolso” (visszatérítési kérelem), ok: „Não recebi o pedido” (Nem kaptam meg a rendelést). Az eladónak 2 napja van válaszolni, különben a visszatérítés magától megtörténik. A Shopee szerint a legtöbb késő rendelés a becsült dátumtól számított 5 napon belül megérkezik.

**Kézbesítve, de nem érkezett meg.** Kérdezd meg a szomszédokat, a családot és az épület recepcióját vagy porteiro (portás) munkatársát, majd kérj visszatérítést az alkalmazásban: Entrega Padrão esetén a kézbesítéstől számított 7 napon belül. A Shopee kivizsgálást („acareação”) kérhet a futárszolgálattól: megkereshetnek WhatsAppon vagy e-mailben, illetve a sofőr is visszatérhet. Bővebben: [kézbesítve, de nem kaptam meg](guide:delivered-not-received).

**Visszaküldve.** A `Pedido será devolvido ao vendedor` sor után a csomag úton van visszafelé. A Shopee a sikertelen kézbesítést automatikusan visszatéríti; lásd: [visszaküldve a feladónak](guide:returned-to-sender).

## SPX Express kapcsolatfelvétel: a Shopee-n keresztül

A Shopee szerint nyomkövetéssel vagy kézbesítéssel kapcsolatban nem tudsz közvetlenül a futárszolgálathoz fordulni: a Shopee intézi a Garantia Shopee (Shopee-garancia) keretében. Így éred el a Shopee-t:

- **Chat Shopee**: az alkalmazásban „Eu” > „Central de Ajuda” (Súgóközpont), görgess az „Atendimento ao Cliente” (Ügyfélszolgálat) részhez, és válaszd a „Chat Shopee” opciót. Hétfőtől péntekig 8:00–22:00, hétvégén 8:00–20:00 között, brasíliai idő szerint.
- **Kérelmi űrlap**: bármikor az [ügyfélszolgálati nyitvatartás oldaláról](https://help.shopee.com.br/portal/4/article/141507). Készítsd elő a rendelésazonosítót.
- **Helytelenül viselkedő sofőr**, például ha plusz pénzt kér: jelentsd a Chat Shopee-n keresztül.
- **Még mindig megoldatlan?** A Shopee Brasil jelen van a kormányzati panaszplatformon, a [consumidor.gov.br](https://www.consumidor.gov.br) oldalon. A cégek ott vállalják, hogy 10 napon belül válaszolnak. Ezüst vagy arany szintű gov.br fiókra lesz szükséged.

> A Shopee csak hivatalos csatornákon keres meg, például az alkalmazásban, hitelesített közösségi fiókokon vagy shopee.com végződésű e-mailekben. A fuvardíjat mindig az alkalmazásban fizeted: ha egy üzenet máshol kér szállítási díjat, az csalás. Lásd: [csaló kézbesítési SMS-ek](guide:delivery-scam-texts).

## SPX Express csomag követése a Peekkel

A [Peek](/) azonnal felismeri az SPX Express Brazilt egy `BR` kezdetű, 12 számjegyű és egy utolsó számjeggyel vagy betűvel záruló számból. Egy spx.com.br nyomkövetési linkből (`/track?` vagy `/detail/` a számmal) is felismeri az SPX-et, még akkor is, ha egy SMS `https://` nélkül írja ki. A Peek SPX-keresése csak `BR` számokat fogad el, Shopee rendelésazonosítókat nem.

A Peek ugyanazt a nyomkövetést olvassa, mint a spx.com.br, és megjeleníti a státuszt, az SPX saját sorait (portugálul, néhányat angolul), a központok, csomópontok és kikötők beolvasásaihoz az SPX által megadott helyet, valamint a kézbesítési időt. Olyan sorokat is megmutat, amelyeket az SPX oldala elrejt, például a `Seu pedido chegou ao último centro logístico` (megérkezett az utolsó logisztikai központba) sort vagy egy sikertelen felvételt az eladónál („Label created”). Ha a sikertelen felvétel a `Pedido postado …` után következik, az a feladóponton történt: a csomag ott marad, és a Peek „Received by carrier” állapotot mutat, kivéve ha az SPX szerint az eladó nem készítette elő a rendelést („Label created”). Nincs becsült kézbesítési dátum, súly, átvételi pont vagy kézbesítő partner. Megosztott linken a kézbesítési sor csak a „Delivered” feliratot mutatja, az átvevő neve nélkül. A rendelés, a kulcsszó, az Agência PIN és a visszatérítések a Shopee alkalmazásban maradnak.

Amíg az SPX még nem ismeri a számot, a Peek „Waiting for SPX Express Brazil” üzenetet mutat, és tovább ellenőrzi. Ha az SPX két nap múlva sem ismeri, és semmi más nem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Ha a csomag még úton van, és 4 nap telik el új beolvasás nélkül, a Peek megjeleníti a „Get help from SPX Express Brazil” linket, amely a Shopee ügyfélszolgálati nyitvatartás oldalát nyitja meg.

Amíg nyitva tartod a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek akár 10 percenként ellenőriz, illetve 2 percenként helyi idő szerint reggel 6:00-tól azon a napon, amikor az SPX kézbesítésre szkenneli a csomagot, amíg az SPX saját nyomkövetése válaszol; egyébként óránként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, és aznap akár 15 percenként, amíg nyitva tartod vagy az értesítések be vannak kapcsolva. Két hír nélküli nap után (12 óra, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz, és 6 óránként, miután hét nap telt el új hír nélkül „Label created” állapotban. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesíteni tud az „Every scan”, az „Important steps” vagy a „Delivery only” beállítással. Nem tud helyetted kapcsolatba lépni az SPX-szel vagy a Shopee-val.

## Gyakori kérdések az SPX Express Brazil követéséről

### Az SPX Express ugyanaz, mint a Shopee Brazíliában?

Igen, ez a Shopee saját hivatalos logisztikai hálózata Brazíliában, amelyet az SPX Express Brasil Ltda. üzemeltet több mint 100 logisztikai csomóponton és 11 elosztóközponton keresztül.

### Hogyan követhetem nyomon egy SPX Express BR csomag számát?

Nyisd meg a Shopee alkalmazást („Eu” > „Minhas Compras” > a rendelésed > „Status de Envio”), add meg a `BR` nyomkövetési számot a spx.com.br oldalon, vagy illeszd be fent a Peekbe.

### Mit jelent a „Pedido em rota de entrega para seu endereço”?

A csomag kézbesítés alatt van a címedre, és az SPX szerint a következő néhány órában várható. Ha a rendeléshez kézbesítési kulcsszó (palavra-chave) tartozik, készítsd elő a sofőrnek.

### Mennyi ideig tart az SPX Express szállítás, és hány kísérletet tesz?

A Shopee a felvételtől számított 1–25 munkanapot ad meg a Brazílián belüli rendelésekre, és általában 30–50 naptári napot a nemzetközi rendelésekre. A partnerek 3 kézbesítési kísérletet tesznek, mielőtt a csomag automatikus visszatérítéssel visszakerül; az Agência Shopee átvételi pontok 7 munkanapig őrzik a csomagokat.

### Felvehetem a kapcsolatot közvetlenül az SPX Express Brazillal?

A Shopee szerint nem: minden nyomkövetést, kézbesítési problémát és visszatérítést a Chat Shopee-n (hétfőtől péntekig 8:00–22:00, hétvégén 8:00–20:00 brasíliai idő szerint) vagy az ügyfélszolgálati kérelmi űrlapon intéz.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – a Shopee integrált logisztikája Brazíliában, csomópontok és elosztóközpontok, nyomkövető mező, Agência Shopee kereső, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – nyomkövetés a Shopee alkalmazásban
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – átvételi pont térkép, „Retirar um pacote”
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – a Shopee saját hivatalos logisztikája Brazíliában
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – név, felvétel, elosztóközpont, partnerek
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – szállítási módok, nyomkövetés az alkalmazásban, nincs közvetlen futárkapcsolat, 3 kísérlet
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios kódok
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – automatikusan megosztott nyomkövetési szám
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – becsült dátum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – rendelésazonosító
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – eladói szállítás és nyomkövetési link
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios külföldi rendelésekhez
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios vagy Anjun Courier, dokumentumok, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1–25 munkanap, 30–50 nap
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – nincs időpont-egyeztetés, kísérletek, automatikus visszatérítés
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – címváltoztatások
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – kulcsszó, 3 kísérlet, visszatérítés
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – megbízható személy
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – hibás kézbesítés visszautasítása
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, értesítések, PIN, határidő
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN és nyomkövetési szám, 7 munkanap, az SPX visszaviszi, nincs váltás, átirányítás
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – nincsenek napi frissítések, napok a teherautóban tagállamok között, 5 nap a becsült dátum után
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – útvonalváltozások
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – okok, kérdezd az eladót
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – visszatérítés lépései, 2 nap az eladónak
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – ellenőrzések, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 nap a kézbesítés után
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, nyitvatartás
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – nyitvatartás, kérelmi űrlap
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – sofőr bejelentése
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – hivatalos csatornák, a fuvardíjat az alkalmazásban fizeted
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – szabálytalan CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – ugyanazok a visszatérítési lépések, a behozatali adók nem visszatéríthetők
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – kulcsok 2026. május 12-től, ICMS, fizetés, csalások
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – adók a pénztárnál
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee tanúsított
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 nap, gov.br fiókszint
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX státuszsorok, számformátumok, linkek, mit mutat a Peek
:::
