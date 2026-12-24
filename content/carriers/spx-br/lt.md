---
title: SPX Express Brazilija sekimas: Shopee užsakymai ir būsenos
description: Sekite SPX Express (Shopee Xpress) siuntą Brazilijoje: BR numeriai, portugalų būsenos, 3 pristatymo bandymai, Agência Shopee ir pinigų grąžinimas.
slug: spx-express-brazil-siuntos-sekimas
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) yra pačios Shopee logistikos tinklas Brazilijoje, pristatantis Entrega Padrão užsakymus iki Jūsų durų (iki 3 bandymų) arba į Agência Shopee atsiėmimo punktą (saugoma 7 darbo dienas). Sekite savo `BR` sekimo numerį Shopee programėlėje („Eu“ > „Minhas Compras“ > „Status de Envio“), svetainėje spx.com.br arba įklijavę jį į laukelį viršuje.

## SPX Express sekimo numeris: kur jį rasti

Shopee programėlėje eikite į „Eu“ (Aš) > „Minhas Compras“ (Mano pirkiniai), pasirinkite užsakymą skiltyje „A Caminho“ (Kelyje; kai kurie Shopee straipsniai ją vadina „A Receber“, Laukiami), tada palieskite „Status de Envio“ (siuntimo būsena), kad pamatytumėte kiekvieną atnaujinimą. Shopee ten automatiškai prideda sekimo numerį, kai tik jis sukuriamas, kartu su numatoma pristatymo data.

Tai formatai, kuriuos atpažįsta Peek (skaitmenys išgalvoti):

| Formatas | Kas tai yra |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 skaitmenų ir paskutinis skaitmuo. |
| `BR482910573649X` | SPX Express: `BR`, 12 skaitmenų ir paskutinė raidė. |
| `BR482910573649XSPXLM48291057` | SPX Express: toks numeris su `SPXLM` ir 8 skaitmenimis gale, kaip prekyvietės etiketėje. |
| `EA482910576BR` | Dvi raidės, devyni skaitmenys ir `BR`: [Correios](carrier:correios-br) kodas, ne SPX. |

Užsakymo ID („ID do pedido“) nėra sekimo numeris, tačiau Shopee gali jo paprašyti, kai kreipiatės į klientų aptarnavimą.

Ne kiekvienas Shopee užsakymas keliauja su SPX. Shopee nurodo Entrega Padrão (Shopee Xpress), Entrega Correios, kurios kodas veikia ir Correios svetainėje, bei Entrega do Vendedor, kai pristato ir būseną atnaujina pats pardavėjas. Užsakymams iš užsienio Shopee nurodo Correios, su vietiniu sekimo numeriu programėlėje, arba savo partnerį Anjun Courier. Vis dėlto paties SPX sekime yra eilučių ir daliai siuntų iš užsienio (žemiau).

## Ką reiškia SPX sekimo būsenos

SPX savo sekimo pranešimus rašo portugališkai; kai kurios eilutės baigiasi vietove po dvitaškio.

| SPX eilutė | Ką tai reiškia Jums | Peek rodo |
| --- | --- | --- |
| `Pedido em preparação` | „Užsakymas ruošiamas“: pardavėjas jį ruošia. | „Label created“ |
| `Pedido postado …` | „Užsakymas perduotas“: pardavėjas paliko jį priėmimo punkte (spx.com.br prideda miestą); SPX jį paima iš ten. | „Received by carrier“ |
| `Seu pedido foi coletado` | „Jūsų užsakymas paimtas“: SPX jau turi siuntą. | „Received by carrier“ |
| `Seu pedido chegou ao centro logístico: …` | Atvyko į logistikos centrą. | „In transit“ |
| `Seu pedido saiu do centro logístico: …` | Išvyko iš logistikos centro. | „In transit“ |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Rūšiuojama; SPX nurodo, kad naujų atnaujinimų tikėtis per 1 dieną. | „In transit“ |
| `Pedido em trânsito` | Kelyje tarp centrų. Tarp valstijų ar tolimų miestų, pasak Shopee, siunta praleidžia dienas pervežimo sunkvežimyje, o kita eilutė pasirodo tik iškrovus ir nuskenavus Jūsų valstijos skirstymo centre. | „In transit“ |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Pristatoma Jūsų adresu per artimiausias kelias valandas. | „Out for delivery“ |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Pristatymo tą dieną užbaigti nepavyko; SPX nurodo, kad kuo greičiau bandys dar kartą Jūsų adresu. Žr. bandymus žemiau. | „Delivery attempted“ |
| `Pedido entregue` | Pristatyta. | „Delivered“ |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Grąžinama pardavėjui; ilgesnė eilutė tik prideda „prašome palaukti“. | Pakeliui atgal pas siuntėją |
| `Pedido devolvido` | Grąžinta pardavėjui. | „Returned to sender“ |
| `Pedido descartado` | Po nepavykusio pristatymo siunta buvo utilizuota: ji nei pristatyta, nei grąžinta pardavėjui. Pasiteiraukite Shopee. | „Needs attention“ |

Kai kurios siuntos vietoj to gauna paties SPX pristatymo parko eilutes, prasidedančias `Seu pacote`, tarp jų `Seu pacote foi recebido pelo centro de triagem` (rūšiavimo centre), `Seu pacote foi recebido pelo centro de distribuição` (centre, kuris pristato Jums), `Seu pacote está sendo entregue pelo entregador` (pristatoma, pirmiausia nurodant jos centrą; viena pati, išsiųsta užsakymo sukūrimo dieną, traktuojama kaip kelyje) ir `Seu pacote foi entregue` (pristatyta). Peek joms rodo tuos pačius etapus, pavyzdžiui, „Out for delivery“.

**Siuntos iš užsienio.** Eilutės, prasidedančios `[China]`, yra skenavimai Kinijoje, pavyzdžiui, `[China]O pedido foi liberado na alfândega de exportação` (praėjo eksporto muitinę). Toliau eina `Pedido chegou no Brasil` (jau Brazilijoje), `Pedido está na alfândega de importação` (Brazilijos importo muitinėje), `Pedido em inspeção na alfândega de importação` (tikrinama) ir angliška `Import Customs Cleared`: muitinė ją išleido. Dviem muitinės eilutėms Peek rodo „At customs“, o po `Import Customs Cleared` vėl „In transit“.

Viena eilutė yra bloga žinia: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Muitinė atmetė importą, todėl siunta bus grąžinta arba konfiskuota; Peek rodo „Needs attention“. Kreipkitės į Shopee: pinigų grąžinimas už užsakymus iš užsienio vyksta įprasta tvarka (žemiau).

## SPX pristatymas: bandymai, raktažodis ir Agência Shopee

**Terminai.** Nei Jūs, nei pardavėjas negalite rezervuoti pristatymo datos ar laiko. Shopee nurodo nuo 1 iki 25 darbo dienų užsakymams iš pardavėjų Brazilijoje, skaičiuojant nuo paėmimo, ir paprastai nuo 30 iki 50 kalendorinių dienų tarptautiniams užsakymams. Užsakymo puslapyje rodoma Jūsų numatoma data.

**Bandymai.** Shopee pristatymo partneriai atlieka 3 bandymus, kol užsakymas grąžinamas pardavėjui, o už nepavykusį pristatymą pinigai grąžinami automatiškai. Adresą galima pakeisti tik vieną kartą, prieš patvirtinant mokėjimą. Po to Shopee pataria leisti bandymams pasibaigti ir atsiimti grąžinamus pinigus.

**Raktažodis (palavra-chave).** Kai kurie užsakymai gauna atsitiktinį slaptažodį, kurį pasakote vairuotojui prie durų; siuntą gali paimti tik tas, kas jį žino. Jis pateikiamas užsakymo puslapyje bei Shopee el. laiške ir pranešime. Jei nebūsite namuose, perduokite jį patikimam asmeniui, pavyzdžiui, kaimynui arba savo pastato porteiro (budėtojui). Niekada jo nepasakykite, kol siunta nėra Jūsų rankose, ir atsisakykite pristatymo kitu vardu ar adresu.

**Atsiėmimas Agência Shopee („Retire Fácil“).** Kur ši paslauga siūloma, pasirinkite ją atsiskaitymo metu skiltyje „Opção de Envio“ (siuntimo būdas) > „Ver mais“ (rodyti daugiau) > „Retire Fácil“ (patogus atsiėmimas); vėliau negalėsite pakeisti į pristatymą į namus. Siuntai atvykus, Shopee atsiunčia PIN kodą per WhatsApp, el. paštu arba programėlėje, kur užsakymo puslapyje taip pat rodoma paskutinė atsiėmimo diena. Prie langelio parodykite PIN kodą ir sekimo numerį; bet kas, turintis abu, gali atsiimti už Jus. Turite 7 darbo dienas, paskui SPX paima siuntą atgal. Jei punktas laikinai neveikia, Shopee gali pristatyti Jūsų numatytuoju adresu. [SPX žemėlapis](https://spx.com.br/service-point) padeda rasti punktus: pasirinkite „Retirar um pacote“ (atsiimti siuntą).

## Siuntos iš užsienio: Remessa Conforme ir mokesčiai

Receita Federal įtraukia Shopee tarp parduotuvių, sertifikuotų programoje Remessa Conforme (PRC). Sertifikuotoje parduotuvėje importo muitas ir ICMS mokestis sumokami atsiskaitant. Patikrinkite, ar mokesčiai rodomi atsiskaitymo ekrane: jei ne, Receita nurodo, kad jie bus priskaičiuoti siuntai atvykus ir prarasite sumažintą muito tarifą.

Tarifai Receita puslapyje (atnaujinta 2026 m. birželio 12 d.):

- **Importo muitas** sertifikuotoje parduotuvėje, siuntai privačiam asmeniui, deklaracijoms, registruotoms nuo 2026 m. gegužės 12 d.: 0 % iki US$50 muitinės vertės (prekės, gabenimas ir draudimas); virš US$50 — 60 %, iš muito atimant US$30 atitikmenį.
- **ICMS**, valstijos mokestis: šiuo metu nuo 17 % iki 20 % priklausomai nuo valstijos, nepriklausomai nuo to, ar parduotuvė sertifikuota.

Shopee nurodo, kad netvarkingas CPF (mokesčių mokėtojo numeris) gali užblokuoti tarptautinį pirkimą, o importo mokesčiai negrąžinami. Jei muitinė sulaiko užsakymą, kurį pristato Anjun Courier, Shopee prašo mokėjimo ir kainos įrodymo, asmens tapatybės dokumento kopijos ir Receita vertės formos (RCV). Correios siuntai patikrinkite, ar nėra laukiančių veiksmų Correios sekime; žr. [Correios Brazil](carrier:correios-br). Receita nesiunčia mokėjimo lapelių (boletos), neskambina ir nesiunčia el. laiškų šiems mokesčiams surinkti.

## SPX siunta nesikeičia, vėluoja arba negauta

**Dienas nėra atnaujinimo.** Shopee sako, kad tai įprasta: sekimas pasikeičia tik tada, kai siunta nuskenuojama naujame centre, todėl ilgos kelionės tarp valstijų, savaitgaliai ir eilės centruose palieka būseną nepakeistą. Maršrutas, kuris atrodo tolstantis nuo Jūsų, taip pat yra plano dalis. Paprastai keli žingsniai pasirodo vienu metu, kai siunta išvežama pristatyti. Žr. [sekimas nesikeičia](guide:tracking-not-updating).

**Numeris neveikia.** Siunta dar gali būti nepaimta arba numeris gali būti klaidingas ar dar neįvestas į sistemą. Paklauskite pardavėjo Shopee pokalbyje; Shopee sako, kad tai nereiškia, jog siunta pamesta.

**Vėluoja.** Palaukite, kol praeis numatoma data. Nuo tada galite prašyti pinigų grąžinimo: „Eu“ > „A Caminho“ > užsakymas > „Pedido de Reembolso“ (prašymas grąžinti pinigus), priežastis „Não recebi o pedido“ (Negavau užsakymo). Pardavėjas turi 2 dienas atsakyti, kitaip grąžinimas įvyksta savaime. Shopee teigia, kad dauguma vėluojančių užsakymų atvyksta per 5 dienas nuo numatomos datos.

**Pristatyta, bet negauta.** Pasiteiraukite kaimynų, šeimos ir pastato registratūroje ar pas porteiro (budėtoją), tada paprašykite pinigų grąžinimo programėlėje: Entrega Padrão atveju — per 7 dienas nuo pristatymo. Shopee gali pavesti vežėjui atlikti tyrimą („acareação“): su Jumis gali susisiekti per WhatsApp ar el. paštu arba vairuotojas gali sugrįžti. Daugiau skaitykite [pristatyta, bet negauta](guide:delivered-not-received).

**Grąžinta.** Po `Pedido será devolvido ao vendedor` siunta keliauja atgal. Shopee automatiškai grąžina pinigus už nepavykusį pristatymą; žr. [grąžinta siuntėjui](guide:returned-to-sender).

## SPX Express kontaktai: kreipkitės per Shopee

Shopee nurodo, kad negalite tiesiogiai susisiekti su vežėju dėl sekimo ar pristatymo: tuo rūpinasi Shopee pagal Garantia Shopee (Shopee garantiją). Kaip susisiekti su Shopee:

- **Chat Shopee**: programėlėje „Eu“ > „Central de Ajuda“ (Pagalbos centras), slinkite iki „Atendimento ao Cliente“ (Klientų aptarnavimas) ir pasirinkite „Chat Shopee“. Nuo pirmadienio iki penktadienio 8:00–22:00, savaitgaliais 8:00–20:00 Brazilijos laiku.
- **Užklausos forma**: bet kada iš [klientų aptarnavimo darbo valandų puslapio](https://help.shopee.com.br/portal/4/article/141507). Turėkite paruoštą užsakymo ID.
- **Netinkamai pasielgęs vairuotojas**, pavyzdžiui, prašęs papildomų pinigų: praneškite per Chat Shopee.
- **Vis dar neišspręsta?** Shopee Brasil veikia vyriausybinėje skundų platformoje [consumidor.gov.br](https://www.consumidor.gov.br). Įmonės ten įsipareigoja atsakyti per 10 dienų. Jums reikės sidabrinio arba auksinio lygio gov.br paskyros.

> Shopee su Jumis susisiekia tik per oficialius kanalus, tokius kaip programėlė, patvirtintos socialinių tinklų paskyros ar el. laiškai, kurių adresas baigiasi shopee.com. Pristatymas visada apmokamas programėlėje: žinutė, prašanti susimokėti už siuntimą kitur, yra apgaulė. Žr. [sukčiavimo SMS dėl pristatymo](guide:delivery-scam-texts).

## Sekite SPX Express siuntą su Peek

[Peek](/) iš karto atpažįsta SPX Express Brazil pagal `BR` numerį su 12 skaitmenų ir paskutiniu skaitmeniu arba raide. Sekimo nuoroda iš spx.com.br (`/track?` arba `/detail/` su numeriu) taip pat nurodo SPX, net kai SMS žinutėje ji pateikiama be `https://`. Peek SPX paieška priima tik `BR` numerius, ne Shopee užsakymo ID.

Peek skaito tą patį sekimą kaip spx.com.br ir rodo būseną, paties SPX eilutes (portugališkai, kelias angliškai), vietą, kurią SPX nurodo skenavimams savo centruose, mazguose ir uostuose, bei pristatymo laiką. Jis taip pat parodo kai kurias eilutes, kurias SPX puslapis paslepia, pavyzdžiui, `Seu pedido chegou ao último centro logístico` (atvyko į paskutinį logistikos centrą) arba nepavykusį paėmimą iš pardavėjo („Label created“). Kai nepavykęs paėmimas pasirodo po `Pedido postado …`, tai įvyko priėmimo punkte: siunta lieka ten, o Peek rodo „Received by carrier“, nebent SPX nurodo, kad pardavėjas nebuvo paruošęs užsakymo („Label created“). Nėra numatomos pristatymo datos, svorio, atsiėmimo punkto ar pristatymo partnerio. Bendrinamoje nuorodoje pristatymo eilutė rodo tik „Delivered“, be siuntą paėmusio asmens vardo. Užsakymas, jo raktažodis, Agência PIN ir pinigų grąžinimas lieka Shopee programėlėje.

Kol SPX numerio dar nežino, Peek rodo „Waiting for SPX Express Brazil“ ir toliau tikrina. Jei po dviejų dienų SPX vis dar jo nežino ir niekas kitas į jį neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek paskyroje numeris paskui vėl tikrinamas tik praėjus 3 ir 7 dienoms nuo pridėjimo, o po 14 dienų nebetikrinamas, nebent siunta atnaujinama rankiniu būdu arba atidaroma jos nuoroda. Jei siunta vis dar kelyje ir 4 dienas neatsiranda naujo skenavimo, Peek rodo „Get help from SPX Express Brazil“, kuris atveria Shopee klientų aptarnavimo darbo valandų puslapį.

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių arba kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai SPX nuskenuoja siuntą pristatymui, kol atsako paties SPX sekimo sistema; kitu metu — kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Tik per sekimo tarnybas: kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kol laikote ją atidarytą arba pranešimai įjungti. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti per „Every scan“, „Important steps“ arba „Delivery only“. Jis negali susisiekti su SPX ar Shopee už Jus.

## Klausimai apie SPX Express Brazil sekimą

### Ar SPX Express yra tas pats, kas Shopee Brazilijoje?

Taip, tai pačios Shopee oficialus logistikos tinklas Brazilijoje, kurį valdo SPX Express Brasil Ltda. per daugiau nei 100 logistikos mazgų ir 11 skirstymo centrų.

### Kaip sekti SPX Express BR siuntos numerį?

Atidarykite Shopee programėlę („Eu“ > „Minhas Compras“ > Jūsų užsakymas > „Status de Envio“), įveskite `BR` sekimo numerį svetainėje spx.com.br arba įklijuokite jį į Peek viršuje.

### Ką reiškia „Pedido em rota de entrega para seu endereço“?

Siunta yra vežama pristatyti Jūsų adresu, ir SPX nurodo jos tikėtis per artimiausias kelias valandas. Jei užsakymas turi pristatymo raktažodį (palavra-chave), paruoškite jį vairuotojui.

### Kiek laiko trunka SPX Express pristatymas ir kiek bandymų atliekama?

Shopee nurodo 1–25 darbo dienas nuo paėmimo užsakymams Brazilijoje ir paprastai 30–50 kalendorinių dienų tarptautiniams užsakymams. Partneriai atlieka 3 pristatymo bandymus prieš grąžindami siuntą automatiniam pinigų grąžinimui; Agência Shopee atsiėmimo punktai siuntas saugo 7 darbo dienas.

### Ar galiu tiesiogiai susisiekti su SPX Express Brazil?

Shopee sako ne: visą sekimą, pristatymo problemas ir pinigų grąžinimus ji tvarko per Chat Shopee (pirmadieniais–penktadieniais 8:00–22:00, savaitgaliais 8:00–20:00 Brazilijos laiku) arba klientų aptarnavimo užklausos formą.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – integruota Shopee logistika Brazilijoje, mazgai ir skirstymo centrai, sekimo laukelis, Agência Shopee paieška, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – sekimas Shopee programėlėje
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – punktų žemėlapis, „Retirar um pacote“
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – pačios Shopee oficiali logistika Brazilijoje
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – pavadinimas, paėmimas, skirstymo centras, partneriai
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – pristatymo rūšys, sekimas programėlėje, jokio tiesioginio kontakto su vežėju, 3 bandymai
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios kodai
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – sekimo numeris pateikiamas automatiškai
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – numatoma data, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – užsakymo ID
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – pardavėjo pristatymas ir sekimo nuoroda
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios užsakymams iš užsienio
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios arba Anjun Courier, dokumentai, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1–25 darbo dienos, 30–50 dienų
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – jokio planavimo, bandymai, automatinis grąžinimas
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – adreso keitimai
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – raktažodis, 3 bandymai, grąžinimas
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – patikimas asmuo
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – klaidingo pristatymo atsisakymas
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, pranešimai, PIN, terminas
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN ir sekimo numeris, 7 darbo dienos, SPX paima atgal, nekeičiama, nukreipimas
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – ne kasdieniai atnaujinimai, dienos sunkvežimyje tarp valstijų, 5 dienos po numatomos datos
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – maršruto pakeitimai
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – priežastys, paklausti pardavėjo
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – grąžinimo veiksmai, 2 dienos pardavėjui
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – patikrinimai, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dienos po pristatymo
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, darbo valandos
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – darbo valandos, užklausos forma
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – pranešimas apie vairuotoją
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – oficialūs kanalai, pristatymas apmokamas programėlėje
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – netvarkingas CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – tie patys grąžinimo veiksmai, importo mokesčiai negrąžinami
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – tarifai nuo 2026 m. gegužės 12 d., ICMS, mokėjimas, sukčiavimas
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – mokesčiai atsiskaitant
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – sertifikuota Shopee
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dienų, gov.br paskyros lygis
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX būsenų eilutės, numerių formatai, nuorodos, ką rodo Peek
:::
