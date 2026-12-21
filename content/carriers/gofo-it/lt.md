---
title: GOFO Italy sekimas: GFIT numeriai, statusai ir skundai
description: Sekite GOFO Italy (CIRRO Parcel Italy) siuntą: GFIT ir CIIT numeriai, itališkų statusų vertimai, praleisti pristatymai, ES 30 dienų taisyklė ir AGCOM.
slug: gofo-italy-siuntos-sekimas
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (taip pat nurodomas kaip CIRRO Parcel Italy, valdomas GOFO Italia s.r.l.) yra vidinis GOFO pristatymo tinklas visoje Italijoje. Sekite `GFIT` arba `CIIT` siuntą itališkame GOFO Express sekimo puslapyje adresu gofo.com arba įklijuokite sekimo numerį į laukelį viršuje. Jei dar neturite numerio, skaitykite, [kaip rasti sekimo numerį](guide:find-tracking-number).

## GOFO sekimo numeris: kaip jis atrodo

Tai yra formatai, kuriuos Peek priskiria GOFO Italy, nesvarbu didžiosiomis ar mažosiomis raidėmis:

| Formatas | Išgalvotas pavyzdys |
| --- | --- |
| GFIT ir 13 skaitmenų | `GFIT4829105736284` |
| GFIT ir 14 skaitmenų | `GFIT48291057362848` |
| CIIT ir 13 skaitmenų | `CIIT4829105736284` |
| CIIT ir 14 skaitmenų | `CIIT48291057362841` |

Kiti GOFO tinklai laikosi to paties modelio su savo šalies kodu po `GF` arba `CI`. Numeriai `GFFR` ir `CIFR` priklauso [GOFO France](carrier:gofo-fr), `GFNL` — GOFO Netherlands, o `GFES` — GOFO Spain. `GFUS` su 14 skaitmenų, `GF` tik su 13 arba `CR` su 12 priklauso [GOFO Express](carrier:gofo) Jungtinėse Valstijose, atskiram tinklui, o `GFCA` su 14 skaitmenų — [GOFO Canada](carrier:gofo-ca). Numerio, kuris prasideda `GFIT`, bet turi 12 arba 15 skaitmenų, Peek nepriskiria GOFO Italy: patikrinkite, ar nėra rašybos klaidos. Daugiau apie formatų atskyrimą: [sekimo numerių formatai](guide:tracking-number-formats).

## GOFO sekimo statusai: ką reiškia itališki žodžiai

Peek skaito itališką GOFO sekimą, todėl skenavimai rodomi itališkais GOFO žodžiais nepriklausomai nuo Jūsų kalbos. Įprasti statusai ta tvarka, kuria siunta juos pasiekia:

| GOFO žodžiai | Ką tai reiškia Jums |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Siuntėjas ruošia siuntą ir netrukus perduos ją GOFO. |
| `Registrato presso il centro di trasferimento` | Nuskenuota GOFO perdavimo centre. |
| `Il pacco ha lasciato il centro di smistamento` | Išvyko iš GOFO rūšiavimo centro. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Atvyko į regioninį GOFO padalinį Jūsų vietovei. |
| `Preparazione alla consegna` | Ruošiama sandėlyje prieš kurjeriui išvykstant. |
| `Il corriere è fuori per la consegna` | Išvežta pristatyti su kurjeriu. |
| `Consegna fallita, tipo:Destinatario assente` | Nepristatyta: nieko nebuvo namuose. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nepristatyta: adresas neteisingas. |
| `Il pacco è stato restituito al centro di smistamento` | Grįžo į GOFO rūšiavimo centrą po nepavykusio pristatymo. |
| `Consegnato` | Pristatyta. |

Dvi eilutės dažnai suklaidina. Kol po pirmosios eilutės nepasirodo naujas skenavimas, GOFO siuntos neturi, o Peek ją rodo kaip „Label created“. O `Il pacco è stato restituito al centro di smistamento` nereiškia, kad siunta grįžta į parduotuvę: ji grįžo į GOFO rūšiavimo centrą, ir Peek ją rodo kaip „Needs attention“. Pristatymas kiekviena kalba rodomas vien kaip `Consegnato`: pačios GOFO pristatymo eilutėje gali būti daugiau informacijos, įskaitant duomenis apie gavėją, kuriuos Peek praleidžia.

GOFO sekimas taip pat skirsto siuntas į plačias kategorijas. `Avviso` yra GOFO pažymėta problema, kurią Peek rodo kaip „Needs attention“; pati savaime ji nereiškia, kad buvo bandyta pristatyti. `Restituito` yra siuntėjui grįžtanti siunta, rodoma kaip „Returned to sender“.

Jei Jūsų siuntą GOFO Italy perdavė [YunExpress](carrier:yunexpress), pačios YunExpress sekimas gali perduoti GOFO skenavimus anglų kalba: `Preparing for delivery` sandėlyje prieš kurjeriui išvykstant ir `Package departed from sorting center` šalia itališkojo `Il pacco ha lasciato il centro di smistamento`.

## GOFO siunta vėluoja, nepristatyta, dingo arba pažeista

**Nejuda.** Peek toliau klausia GOFO. Jei praeina keturios dienos be naujo skenavimo dar prieš siuntai išvykstant pristatyti, Peek siuntos puslapis apie tai praneša ir pateikia nuorodą į GOFO Italy pagalbos puslapį („Get help from GOFO Italy“). Jei matoma tik siuntėjo paruošimo eilutė, puslapis nuo kitos dienos vietoj to rašo „The sender hasn’t handed it to GOFO Italy yet.“. Taip pat žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Praleistas pristatymas.** Po `Consegna fallita, tipo:Destinatario assente` arba `Consegna fallita, tipo:L'indirizzo è errato` Peek rodo „Delivery attempted“, kaip ir po nepavykusio bandymo su bet kokia kita priežastimi po `tipo:`. Kas vyks toliau, priklauso nuo GOFO: žr. [praleisti pristatymai](guide:missed-delivery), ką patikrinti.

**Vėluoja.** Pagal ES vartotojų taisykles parduotuvė privalo pristatyti per 30 dienų, nebent susitarėte dėl kito termino. Jei ji to nepadaro, nustatykite jai papildomą protingą terminą; jei pasibaigia ir jis, galite atšaukti užsakymą ir susigrąžinti pinigus.

**Pažymėta `Consegnato`, bet siuntos nėra.** Už Jūsų užsakymo pristatymą atsako parduotuvė: parduotuvė turi susisiekti su vežėju ir įrodyti, kad siunta buvo pristatyta, o jei negali — išsiųsti prekę dar kartą arba grąžinti pinigus. Ką pirmiausia patikrinti aplink namus, žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Pažeista.** Parduotuvė atsako už bet kokią žalą nuo išsiuntimo iki kol gaunate siuntą, todėl jei įmanoma patikrinkite ją kurjerio akivaizdoje. Jei dėžė matomai pažeista, Italijos pašto priežiūros institucija AGCOM nurodo, kad galite jos atsisakyti arba priimti su išlyga. Daugiau skaitykite [pažeistos siuntos](guide:damaged-parcel).

## Kaip pateikti skundą dėl GOFO Italy pristatymo

Pradėkite nuo siuntą išsiuntusios parduotuvės, nes už pristatymą atsako ji. Skundui prieš patį vežėją Italijos ryšių priežiūros institucija AGCOM nustato vieną tvarką pašto operatoriams, o siuntos iki 31,5 kg laikomos pašto siuntomis:

1. Išsiųskite operatoriui rašytinį skundą jo svetainėje esančia forma arba forma, kurios paprašote el. paštu. Jis privalo atsakyti per 45 dienas.
2. Jei atsakymas Jūsų netenkina arba per 45 dienas negaunate jokio atsakymo, paprašykite operatoriaus taikinimo (conciliation). Jis baigiasi per 60 dienų.
3. Jei nepavyksta ir tai, turite 90 dienų paprašyti AGCOM išspręsti ginčą naudojant Formulario CP. AGCOM sprendimą priima per 150 dienų, ir šis sprendimas yra privalomas abiem šalims.

AGCOM gali nurodyti grąžinti pinigus arba sumokėti taisyklėse numatytą kompensaciją, bet ne atlyginti nuostolius; dėl jų, kaip ir bet kuriuo metu, vietoj to galite kreiptis į teismą. Jei operatorius neatsako į Jūsų skundą ar prašymą dėl taikinimo, praneškite apie tai AGCOM portale Portale delle segnalazioni. AGCOM kontaktų centras atsako pirmadieniais–penktadieniais nuo 10:00 iki 14:00 numeriu 800.185060 iš fiksuotojo ryšio telefono arba 081.750750 iš mobiliojo telefono ar iš užsienio.

## GOFO Italy klientų aptarnavimas

GOFO Italy pagalbos puslapis yra itališkoje svetainėje gofo.com, o Peek į jį nukreipia tekstu „Get help from GOFO Italy“, kai praeina keturios dienos be naujo skenavimo jau po to, kai GOFO gavo siuntą, ir dar prieš jai išvykstant pristatyti. Už paslaugos stovinčios bendrovės GOFO Italia s.r.l. registruota buveinė yra Via Juan Manuel Fangio 11, 20045 Lainate (MI). Turėkite po ranka savo `GFIT` arba `CIIT` numerį ir užsakymo numerį.

## GOFO Italy siuntos sekimas su Peek

[Peek](/) pats atpažįsta `GFIT` ir `CIIT` numerius. Taip pat galite įklijuoti nuorodą iš itališkojo GOFO sekimo puslapio (adresu gofo.com arba gofoexpress.it, su `id=` ir numeriu).

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek skaito itališką GOFO sekimą iki kas 10 minučių ir iki kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai GOFO nuskaito siuntą kaip išvežtą pristatyti, kol atsako pačios GOFO sekimo sistema (tik per sekimo paslaugas — kas valandą, kas 3 valandas po dienos be naujienų ir iki kas 15 minučių tą dieną); kitu metu — kas valandą. Po dviejų dienų be naujienų (12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis rodo statusą, istoriją su vieta, kurią GOFO nurodo kiekvienam skenavimui, pristatymo laiką ir tas vietas žemėlapyje, bei gali pranešti apie kiekvieną skenavimą, tik svarbius etapus arba tik pristatymo dieną. Kai GOFO pateikia tik sandėlio kodą arba šalį, skenavime vieta nerodoma. Kol GOFO nenurodo pirmojo skenavimo, Peek rodo „Waiting for GOFO Italy“ ir toliau klausia, užuot iš karto pavadinęs numerį nežinomu. Jei po dviejų dienų GOFO vis dar nežino šio numerio ir niekas kitas dėl jo neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek paskyroje numeris paskui vėl tikrinamas tik praėjus 3 ir 7 dienoms nuo pridėjimo, o po 14 dienų nebetikrinamas, nebent siunta atnaujinama rankiniu būdu arba atidaroma jos nuoroda. Jei GOFO nurodo siuntą, bet jos dar nenuskenavo, ji žino numerį: Peek toliau tikrina ir rodo „Waiting for GOFO Italy“, neprašydamas tikrinti numerio. Peek rodo numatomą GOFO pristatymo datą, kol siunta nėra išvežta pristatyti, pristatyta, grąžinta ar atsiėmimo punkte; jis nerodo svorio ir praleidžia pristatymo nuotraukas bei GOFO pranešimus. Jis negali susisiekti su GOFO ar parduotuve už Jus.

## Klausimai apie GOFO sekimą

### Kaip sekti GOFO Italy siuntą pagal GFIT arba CIIT numerį?

Įklijuokite savo `GFIT` arba `CIIT` numerį (13 arba 14 skaitmenų) į laukelį viršuje arba įveskite jį adresu gofo.com. Peek rodo pristatymo etapą, išsaugodamas itališkas GOFO skenavimo eilutes — pavyzdžiui, `Il corriere è fuori per la consegna` reiškia, kad siunta išvežta pristatyti su kurjeriu.

### Ar GOFO Express Italy yra tas pats kaip CIRRO Parcel Italy?

Taip, sekimui Italijoje: Peek vežėjų sąrašas indeksuoja GOFO Italy alternatyviu pavadinimu CIRRO Parcel Italy. Etiketė, kurioje minimas tik „Cirro“, taip pat gali priklausyti Prancūzijos arba Nyderlandų GOFO tinklui.

### Ką reiškia „Il pacco è stato restituito al centro di smistamento“?

Tai reiškia, kad siunta grįžo į GOFO rūšiavimo centrą po nepavykusio pristatymo bandymo (pavyzdžiui, `Destinatario assente`), o ne tai, kad ji jau grįžta į parduotuvę. Peek pažymi ją kaip „Needs attention“, o `Restituito` reiškia grąžinimą siuntėjui.

### Ar GOFO Italy yra patikima bendrovė?

Italijos GOFO bendrovė yra GOFO Italia s.r.l., registruota Lainatėje (Milanas). Sprendime Determina n. 12/26/DSP (2026 m. rugsėjo 2 d.) pašto priežiūros institucija AGCOM užfiksavo tris 2026 m. birželio 17 d. praneštus įtariamus pažeidimus; GOFO pripažino ir sumokėjo sumažintas baudas dėl paslaugų chartijos ir ginčų nagrinėjimo tvarkos kaltinimų, tačiau užginčijo kaltinimą dėl leidimo.

### Ką galiu daryti, jei mano GOFO Italy siunta vėluoja, yra pažeista arba dingo?

Pradėkite nuo parduotuvės: pagal ES taisykles ji privalo pristatyti per 30 dienų, jei nesusitarta kitaip, ir įrodyti pristatymą, jei `Consegnato` pažymėta siunta niekada neatvyko. Prieš patį vežėją (siuntoms iki 31,5 kg) pateikite rašytinį skundą (45 dienų atsakymo terminas), tada taikinimą (60 dienų) ir AGCOM Formulario CP (90 dienų) arba paskambinkite AGCOM numeriu 800.185060 / 081.750750. Daugiau skaitykite [dingusios siuntos](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., registruota buveinė Lainatėje, 2026 m. AGCOM procedūra ir sumažinta suma sumokėta bauda (2026 m. rugsėjo 2 d.)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – skundas per 45 dienas, taikinimas per 60, Formulario CP per 90, siuntos iki 31,5 kg, pažeistos siuntos, kontaktų centras
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – pristatymas per 30 dienų, papildomas terminas, žala iki gavimo
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – parduotuvė įrodo pristatymą, siuntos patikrinimas pristatant
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerių formatai, nuorodos, itališki skenavimo tekstai ir kategorijos, YunExpress angliški perdavimai, CIRRO Parcel Italy, ką Peek rodo ir ko nerodo
:::
