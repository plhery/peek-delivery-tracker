---
title: Lietuvos paštas sūtījuma sekošana: statusi un pakomāti
description: Izseko Lietuvos paštas (LP Express / Unisend) sūtījumu latviski: numura formāts, statusu nozīme, pakomāti, glabāšanas termiņi, pretenzijas un kontakti.
slug: lietuvos-pastas-sutijuma-sekosana
published: 2026-11-29
updated: 2026-12-25
---

Lietuvos paštas (Lietuvas pasts) ir Lietuvas nacionālais pasta operators, bet LP Express ir tā zīmols pakomātiem, kurjeriem un pašapkalpošanās sūtīšanai. Izseko sūtījumu vietnē [lpexpress.lt/track](https://lpexpress.lt/track), kurai ir valodas izvēle arī latviešu valodā, vai ielīmē numuru augstāk esošajā laukā. Numurs atrodams SMS vai e-pastā, ko nosūta Lietuvos paštas, vai čekā, ja sūtījumu nodevi pats.

## Lietuvos paštas izsekošanas numurs

Lietuvos paštas numuram ir 13 rakstzīmes [starptautiskajā pasta formātā](guide:tracking-number-formats) (angļu valodā): divi burti, deviņi cipari un tad `LT`. Lietuvos paštas noteikumos minēti divi LP Express prefiksi — `CC` un `CH`.

| Formāts (izdomāts) | Kas tas ir |
| --- | --- |
| `RR482917367LT` | Pasta sūtījums, nosūtīts Lietuvā. |
| `CC482917367LT` | LP Express sūtījums uz pakomātu. |
| `CH482917367LT` | LP Express sūtījums, ko kurjers piegādā uz adresi Lietuvā vai ārzemēs. |

Kad sūtījums nonāk pakomātā, Lietuvos paštas nosūta SMS un/vai e-pastu ar numuru, pakomāta adresi un PIN kodu.

Īstās ziņas nāk no sūtītāja nosaukuma `LPASTAS` vai `LP_EXPRESS`, nekad no tālruņa numura.

Citi valstu burti nozīmē citu pastu: `…LV` ir [Latvijas Pasts](carrier:latvijas-pasts), `…EE` ir [Omniva](carrier:omniva). Sūtījums no ārzemēm saglabā numuru, ko tam piešķīris savas valsts pasts. [Venipak](carrier:venipak), cits kurjers Lietuvā, izmanto citu formātu (`V48291E7365428`). Pazaudēji numuru? Skati [kā atrast izsekošanas numuru](guide:find-tracking-number) (angļu valodā).

## Ko nozīmē Lietuvos paštas izsekošanas statusi

`lpexpress.lt/track` rāda katru soli angļu, lietuviešu, latviešu vai igauņu valodā; `post.lt`, galvenā vietne, ir tikai lietuviski. Katram solim ir īss virsraksts un garāka notikuma rinda. Šeit ir angļu valodas notikumu rindas secībā:

| Lietuvos paštas statuss | Ko tas nozīmē tev |
| --- | --- |
| `The label for the parcel has been created` | Sūtītājs izveidoja etiķeti. Lietuvos paštas vēl nav saņēmis sūtījumu. |
| `Parcel received` | Lietuvos paštas to pieņēma no sūtītāja. |
| `The parcel is at the distribution center` | Šķirošanas centrā; solis norāda pilsētu. |
| `The parcel is transported to another distribution center` | Ceļā starp šķirošanas centriem. |
| `The parcel has been sent abroad` | Pametis Lietuvu. |
| `The parcel was received at the distribution center of the recipient's (or transit) country` | Sasniedzis šķirošanas centru ārzemēs. |
| `The parcel has been forwarded for delivery` | Izsniegts piegādei: ceļā pie tevis vai uz tavu pakomātu. |
| `The parcel was delivered to the UNISEND parcel locker` | Gatavs izņemšanai solī norādītajā pakomātā. |
| `The parcel has been delivered to the recipient` | Piegādāts vai izņemts no pakomāta. |
| `Sent to receiver` | Virsraksts, nevis solis: ceļā vai gaida pakomātā. |

Divi no šiem mēdz mulsināt. Virsraksts `Sent to receiver` paliek arī visu laiku, kamēr sūtījums gaida pakomātā; tikai notikuma rinda pasaka, ka tas ir gatavs. Un pakomāta rindā rakstīts `UNISEND` pat pakomātiem Lietuvā, kuriem ir LP EXPRESS zīmols: Unisend ir to nosaukums Latvijā un Igaunijā.

Ja lapa rāda `Your parcel could not be found`, pārbaudi numuru; `Without tracking` nozīmē, ka sūtījums nosūtīts bez izsekošanas. Lietuvas iekšienē maršrutu rāda tikai reģistrēti sūtījumi. Vairāk skati [ko nozīmē izsekošanas statusi](guide:tracking-statuses) (angļu valodā).

## LP Express pakomāti, pasta nodaļas un nenotikušas piegādes

**Pakomāti.** Lietuvā, Latvijā un Igaunijā ir apmēram 1500 LP EXPRESS un Unisend pakomātu, kas atvērti visu diennakti. Pie pakomāta izvēlies „Atsiimti siuntą“ (izņemt sūtījumu) un ievadi PIN kodu no SMS vai e-pasta. Tev ir 72 stundas no sūtījuma ievietošanas brīža. Pēc tam kurjers to izņem, un tu saņem SMS ar saiti: 4 dienu laikā vari vienreiz bez maksas nosūtīt to atpakaļ uz to pašu vai citu pakomātu. Pretējā gadījumā tas dodas atpakaļ pie sūtītāja. Sūtījums, kas ir pārāk liels pakomātam, tā vietā 15 dienas gaida Lietuvos paštas apkalpošanas punktā.

**Pāradresācija.** Lai vēl ceļā esošu sūtījumu novirzītu uz citu pakomātu, atver izsekošanas lapu, ievadi numuru un zem „To parcel locker“ izvēlies jaunu (ir arī „To home address“). Ja ir par vēlu, parādīsies `Redirection is not possible` vai ziņojums, ka pāradresācijas termiņš ir beidzies.

**Kurjers līdz durvīm.** Kurjeram nav jāgaida ilgāk par 10 minūtēm; tu paraksties kurjera ierīcē. Ja neviens nav mājās, tevi informē ar SMS vai e-pastu un sūtījumu 7 kalendārās dienas bez maksas glabā loģistikas centrā, skaitot no dienas, kad tas pirmo reizi tika nodots piegādei.

**Pasta nodaļas sūtījumi.** Reģistrētos sūtījumus uz tavu adresi piegādā vienreiz; ja neesi mājās, paziņojums pienāk pastkastītē, e-pastā vai SMS. Ņem to līdzi kopā ar personu apliecinošu dokumentu. Pēc TAI-16 noteikumiem pakas un vēstules gaida 30 dienas no nākamās dienas pēc paziņojuma; `post.lt` BUJ min vienu kalendāro mēnesi, ja sūtītāja līgumā nav noteikts citādi. Pēc tā paša BUJ ekonomiskie sūtījumi (`Ekonomiška siunta`) un Lietuvas iekšzemes ātrsūtījumi gaida tikai 7 dienas, starptautiskie ātrsūtījumi – 15.

**No valstīm ārpus ES.** Iesniedz Lietuvos paštas datus sūtījuma deklarēšanai vai izvēlies deklarēt pats 14 dienu laikā no pirmās SMS vai e-pasta vēstules (21 dienas laikā, ja tam ir tikai tava adrese un tas atstāj papīra paziņojumu), citādi sūtījums dodas atpakaļ pie sūtītāja. Lietuvos paštas lūdz samaksāt importa maksājumus LP EXPRESS pašapkalpošanās vietnē 7 kalendāro dienu laikā no maksājuma paziņojuma, pretējā gadījumā sūtījums dodas atpakaļ pie sūtītāja. Kad samaksāts, to nosūta uz pasta nodaļu vai pakomātu un tur vairs nekas nav jāmaksā. Lai deklarētu sūtījumu tavā vietā, Lietuvos paštas iekasē €6,99 līdz €150 un €30 virs tā vai par standarta deklarāciju, plus 21% importa PVN par precēm un piegādi. Ja deklarē pats vai veikals iekasēja PVN pie apmaksas (IOSS), tā maksa ir €2. Kopš 2026. gada 1. jūlija tiešsaistē ārpus ES iegādātām precēm sūtījumos vērtībā līdz €150 piemēro €3 ES muitas nodokli par pozīciju; kopš 2026. gada 1. novembra tām neatkarīgi no vērtības piemēro arī €2 Savienības apstrādes maksu par pozīciju. Lietuvos paštas to pieskaita taviem maksājumiem, €2 par preču kategoriju, bet ne dāvanām līdz €45. Pozīcija ir preces vienā sūtījumā, kurām ir kopīga tarifa klasifikācija, apraksts un, kur prasīts, izcelsme. Skati [muitā aizturēti sūtījumi](guide:customs) (angļu valodā).

## Lietuvos paštas sūtījums kavējas, pazudis vai atgriezts

Lietuvos paštas lūdz ziņot par pazudušu vai kavētu reģistrētu vai apdrošinātu sūtījumu pa tālruni `1842`. Pretenziju iesniedz sūtītājs 6 mēnešu laikā no nodošanas brīža, tāpēc interneta veikala pasūtījumam vispirms raksti veikalam. Pēc sūtījuma parakstīšanas kompensācija netiek izmaksāta.

Par ārzemēs nosūtītu sūtījumu Lietuvos paštas iesaka sazināties ar sūtītāju. Ja kurjera piegādes brīdī pamani bojājumu, liec to atzīmēt kurjera ierīcē vai pavaddokumentā, kamēr kurjers ir klāt; pretējā gadījumā Lietuvos paštas neuzņemas atbildību.

**Nosūtīts no Lietuvas uz citu valsti.** Pēc `The parcel has been sent abroad` to piegādā galamērķa valsts operators, un pretenzijā Lietuvos paštas vadās pēc tā, ko šis operators apstiprina par piegādi vai nozaudēšanu. Arī Peek vaicā galamērķa pastam (zemāk). Sūtītājam joprojām ir 6 mēneši no nodošanas brīža, lai iesniegtu pretenziju neatkarīgi no tā, kurā valstī sūtījums pazudis, un Lietuvos paštas izmaksā kompensāciju par starptautisku sūtījumu 90 kalendāro dienu laikā no pretenzijas.

Ja izsekošana dienām nav mainījusies, skati [izsekošana neatjaunojas](guide:tracking-not-updating) (angļu valodā).

## Lietuvos paštas kontakti un klientu apkalpošana

Kanāli, kā tos norāda `post.lt` (kontaktu lapas ir lietuviešu valodā):

- **Tālrunis no Lietuvas:** `1842` vai `+370 700 554 00`, pēc tava operatora tarifa plus savienojuma maksa.
- **Tālrunis no ārzemēm:** `+370 5 233 3060`.
- **Darba laiks:** darba dienās 8:00–19:00, sestdienās 9:00–16:00 pēc Lietuvas laika.
- **E-pasts:** `info@post.lt`.
- **Tīmekļa forma:** „Rašykite mums“ (rakstiet mums) vietnē `post.lt` ar cilnēm pretenzijām un starptautiskai meklēšanai. Vietnē ir arī tērzēšanas konsultants.

> Lietuvos paštas brīdina par viltus SMS par nepareizām adresēm, aizturētiem sūtījumiem un atgriešanu. Īstās ziņas nāk no `LPASTAS` vai `LP_EXPRESS`, nekad neprasa kartes vai personas datus un nekad nelinko uz tiešu maksājumu. Ziņo par viltojumiem uz `prevencija@post.lt`; ja ievadīji kartes datus, zvani savai bankai.

## Lietuvos paštas izsekošana ar Peek

[Peek](/) atpazīst numuru ar galotni `LT` un derīgu kontrolciparu pēc tā formas, ja tas sākas ar `C`, `E` vai `HC`, un parāda Lietuvos paštas ar „Detected carrier“. Peek arī vaicā Lietuvos paštas par `CC`, `CH` vai `HC` numuru, kura kontrolcipars nesakrīt, un parāda „Lietuvos paštas has this parcel.“, kad tas numuru zina. Jebkuram citam pasta numuram ar diviem burtiem, deviņiem cipariem, `LT` un derīgu kontrolciparu Peek vaicā Lietuvos paštam, izņemot `PZ`, `XR`, `XT`, `XU`, `XW` un `XY`, kas pēc formas iet uz [Chronopost](carrier:chronopost). Ja to skati no Francijas vai Peek nezina tavu valsti, tas vienlaikus vaicā arī Chronopost; no jebkuras citas vietas – tikai tad, ja Lietuvos paštas un izsekošanas pakalpojumi numuru neatrod. Lietuvos paštas uzvar, ja arī cits vaicātais pārvadātājs numuru zina. Ja vēl ne, tev paziņo, ka tas vēl nav atrasts un Peek turpinās pārbaudīt pēc pievienošanas. Darbojas arī `lpexpress.lt` un `post.lt` izsekošanas saites.

Sūtījumu no ārzemēm ar starptautiska formāta numuru vispirms izseko sūtītājvalsts pastā. Kad tas pasts norāda, ka sūtījums dodas uz Lietuvu, vai nenosauc valsti un tu atrodies Lietuvā, Peek var vaicāt arī Lietuvos paštas; kad Lietuvos paštas parāda jaunus soļus, Peek seko sūtījumam tur un saglabā iepriekšējos. Citādi izvēlies „Lietuvos paštas“ ar „Change“. [DHL Paket](carrier:dhl) numuru, kas sākas ar `C` un beidzas ar `DE`, nekad nenodod Lietuvos paštas.

Peek dara to pašu ar Lietuvā nodotu sūtījumu, kura numuram ir derīgs kontrolcipars: tas vaicā arī galamērķa pastam, kad Lietuvos paštas parāda šķirošanas centru saņēmēja vai tranzītvalstī, vai līdz tam — tās valsts pastam, kurā tu esi, ja sūtījums atstājis Lietuvu. Sūtījumiem uz Krieviju, Kazahstānu, Ķīnu un dažām citām valstīm Peek galamērķa pastam nevaicā.

Peek lasa pakalpojumu aiz `lpexpress.lt/track` angļu valodā un var tevi informēt, kad mainās statuss. Kamēr sūtījums tev ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, tas pārbauda līdz reizei 10 minūtēs, un līdz reizei 2 minūtēs no 06:00 pēc Lietuvas laika dienā, kad Lietuvos paštas nodod sūtījumu piegādei Lietuvā, kamēr atbild paša Lietuvos paštas izsekošana (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs tajā dienā). Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Kad piegādi pārņem cits pārvadātājs, Peek seko piegādājošā pārvadātāja tempam: reizi stundā Royal Mail, līdz reizei 30 minūtēs PostNL un USPS (arī piegādes dienā) un līdz reizei 30 minūtēs Poste Italiane (piegādes dienā līdz reizei 10 minūtēs). Citādi, un pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums vēl rāda „Label created“ vai „Received by carrier“), Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas rāda katru soli kartē ar tā pilsētu, šķirošanas centru vai valsti, muitas soļus, piegādes laiku un pakomātu vai pasta nodaļu, kur sūtījums gaida, ar pilsētu (bez ielas vai pasta indeksa). Lietuvas soļus lasa pēc Viļņas laika un rāda tavas ierīces laika joslā. Nav paredzamās ierašanās dienas un svara. Statusi saglabā Lietuvos paštas angļu formulējumu; atgriešana rāda „Needs attention“, tad „Returned to sender“, kad sūtījums ir atpakaļ.

## Jautājumi par Lietuvos paštas izsekošanu

### Kas ir LP Express?

LP Express ir nosaukums, ko Lietuvos paštas Lietuvā izmanto saviem pakomātiem, kurjeriem un pašapkalpošanās sūtīšanai. Latvijā un Igaunijā to pašu pakalpojumu sauc Unisend.

### Vai Lietuvos paštas izsekošana ir pieejama latviski vai angliski?

Jā, vietnē `lpexpress.lt/track`: pārslēdz valodu uz latviešu, angļu, lietuviešu vai igauņu. Pati `post.lt` lapa ir lietuviski; tās EN poga rāda tikai Google mašīntulkojumu.

### Vai varu izsekot starptautisku sūtījumu ar Lietuvos paštas?

Jā, ja tas nosūtīts ar izsekošanu: no Lietuvas tas nozīmē pakalpojumu „Su sekimu“ (ar izsekošanu). Par ārzemēs nosūtītu sūtījumu jautā sūtītājam.

### Cik ilgi ceļo LP Express sūtījums?

Lietuvos paštas norāda, ka pakomāta sūtījums parasti sasniedz pakomātu Lietuvā nākamajā darba dienā vai sestdienā, ja sūtītājs to ievieto pirms izņemšanas laika. Pasta nodaļas sūtījumiem Lietuvas iekšienē `post.lt` norādītais kvalitātes mērķis ir 97% piegādāti 4 darba dienu laikā pēc nodošanas; prioritārām vēstulēm uz citām ES valstīm — 85% 3 darba dienu laikā un 97% 5 dienu laikā.

:::sources
- [Lietuvos paštas: Siuntų sekimas](https://www.post.lt/lt/siuntu-sekimas) – numura formāts, čeks, maršruta redzamība, kavēti sūtījumi un 1842, pretenzijas, otrais mēģinājums pakomātā, starptautiskā meklēšana, pretenzijas ārzemēs pēc galamērķa operatora, 6 mēneši neatkarīgi no zaudēšanas valsts, 90 dienas starptautiskām pretenzijām, piegādes kvalitātes mērķi
- [LP Express: Parcel tracking](https://lpexpress.lt/track) – izsekošanas lapa angļu un citās valodās, virsraksti, neatrastā un pāradresācijas paziņojumi
- [Lietuvos paštas: Dažniausiai užduodami klausimai](https://www.post.lt/duk) – pakomātu BUJ, saņemšana pasta nodaļā, glabāšana
- [Lietuvos paštas: Siuntos](https://www.post.lt/lt/duk/siuntos) – glabāšanas termiņi, saņemšanas noteikumi
- [Lietuvos paštas: LP EXPRESS paštomatai](https://www.post.lt/lt/duk/lp-express-pastomatai) – 72 stundas, 4 dienu pāradresācija, 15 dienas pārāk lieliem sūtījumiem, importa maksājumu priekšapmaksa
- [Lietuvos paštas: Siuntų siuntimas paštomatu](https://www.post.lt/lt/lp-express-pastomatai) – LP EXPRESS un Unisend nosaukumi, ap 1500 pakomātu, PIN paziņojums, nākamā darba diena
- [Lietuvos paštas: Pašto paslaugų teikimo nesutartiniams naudotojams taisyklės TAI-16](https://www.post.lt/sites/default/files/Dokumentai/PA%C5%A0TO%20PASLAUG%C5%B2%20TEIKIMO%20TAISYKL%C4%96S.pdf) – `CC` un `CH`, kurjera noteikumi, 7 dienu glabāšana, 30 dienas pasta nodaļā, piegāde vienreiz, personu apliecinošs dokuments, bojājumi, apmaksa 7 dienu laikā
- [Lietuvos paštas: Siuntų deklaravimas](https://www.post.lt/lt/siuntu-deklaravimas) – 14 vai 21 diena datu iesniegšanai, deklarēšanas maksas, PVN, 7 dienas apmaksai, apstrādes maksu nepiemēro dāvanām līdz €45
- [Lietuvos paštas: Kontaktai](https://www.post.lt/lt/kontaktai) – tālruņu numuri, darba laiks, zvana maksa, e-pasts, tērzēšana
- [Lietuvos paštas: Rašykite mums](https://www.post.lt/rasykite-mums) – kontaktforma, pretenziju un meklēšanas cilnes
- [Lietuvos paštas: Būkite atsargūs, Lietuvos paštu apsimetantys sukčiai](https://www.post.lt/lt/apie-mus/naujienos/bukite-atsargus-lietuvos-pastu-apsimetantys-sukciai-gviesiasi-pinigu-ir-duomenu) – brīdinājums par viltus SMS, sūtītāju nosaukumi, prevencija@post.lt
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 apstrādes maksa kopš 2026. gada 1. novembra
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €3 un €2 par pozīciju, kas ir pozīcija
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko Peek lasa un rāda
:::
