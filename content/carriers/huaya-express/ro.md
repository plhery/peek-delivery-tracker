---
title: Urmărire Huaya Express: numere HYYT și unde se opresc
description: Urmărește un colet Huaya Express (华亚运通) din Guangzhou: formatul HYYT…GZ, ce înseamnă scanările, de ce se opresc actualizările la predare și contact.
slug: huaya-express-urmarire-colet
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) este un expeditor de mărfuri din Guangzhou care trimite comenzi online din China în străinătate. Huaya nu publică un format de numere; AWB-urile cunoscute de Peek sunt `HYYT`, douăsprezece cifre și `GZ`: lipește numărul tău în caseta de mai sus sau urmează linkul 物流跟踪 (urmărire logistică) din meniul de sus al hyytgz.com. Urmărirea Huaya se încheie la `It has been handed over to the service provider.` sau după câteva scanări ale curierului local (în SUA, uneori până la `Delivered`), și nu numește niciodată acel curier sau numărul lui, cu excepția unei linii prin DHL în Germania și a unei linii spre Mexic, unde copiază scanările DHL și J&T Express, și a unei linii suedeze care numește Early Bird.

## Numărul de urmărire Huaya Express: cum arată

Huaya nu publică un format de numere. Structura cunoscută de Peek este HYYT, douăsprezece cifre și GZ. Exemple de numere, toate inventate:

| Număr | Ce este |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, douăsprezece cifre, GZ: forma unui AWB Huaya Express. |
| `HYYT00000000017GZ` | Unsprezece cifre: una s-a pierdut la copiere. Copiază-l din nou din mesajul vânzătorului. |
| `RR482910576CN` | Un număr poștal de urmărire care se termină în CN: îl urmărește [China Post](carrier:china-post), nu Huaya. |

Peek citește numărul cu sau fără spații, cu majuscule sau litere mici.

**De unde obții numărul.** Huaya lucrează pentru magazine: pagina principală menționează magazine Shopify, Vova, DHgate (敦煌) și vânzători de pe Facebook. Deci numărul vine de la magazinul de la care ai comandat; dacă nu l-ai primit încă, vezi [cum să găsești numărul de urmărire](guide:find-tracking-number). Sistemul de urmărire Huaya acceptă și referința de comandă a magazinului, tastată exact așa cum a scris-o magazinul, cu tot cu cratime.

**Un link de urmărire cu o adresă IP.** Urmărirea Huaya nu este pe hyytgz.com, ci pe o adresă numerică prin HTTP simplu. Lipește un link către aceasta, care conține `trackIndex.htm`, `documentCode=` și numărul tău, direct în Peek. Linkul 物流跟踪 din subsolul site-ului deschide în schimb 17TRACK, un serviciu de urmărire.

## Statusurile de urmărire Huaya Express explicate

Urmărirea Huaya are o versiune în chineză și una în engleză. Liniile de scanare pe care Peek le cunoaște de acolo sunt în engleză, cu excepția recepției la depozit și a câtorva linii ulterioare despre aeroport, zbor, vamă și predare, care pot veni în chineză, și a unei linii din Suedia, în suedeză. În ordinea în care le primește un colet:

| Ce spune Huaya | Ce înseamnă pentru tine |
| --- | --- |
| `Shipping Label Created` | Eticheta curierului care va livra în țara ta există: doar date de comandă, Huaya nu are încă coletul. |
| `Shipment not yet received or processed` | Tot linia curierului livrator, retransmisă înainte ca coletul să ajungă la punctul de colectare al Huaya: acel curier are doar datele comenzii, iar nici Huaya nu are încă coletul. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya are coletul în depozitul său din Guangzhou: prima scanare aflată în mâinile sale. Linia în chineză spune că a sosit la punctul de recepție. |
| `Package departed from the warehouse` | A părăsit acel depozit. |
| `Customs export clearance completed` | China continentală l-a eliberat pentru export. Controlul de import al țării tale urmează mai târziu. |
| `Package handed over to airline` | Predat companiei aeriene pentru segmentul internațional. |
| `Shipment Announced` | Huaya a anunțat curierul care va livra în țara ta. Acel curier nu l-a primit încă. |
| `Package in transit to destination country` | În drum spre țara ta. |
| `Package arrived at destination country` | A ajuns în țara ta. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Vama țării tale i-a permis trecerea; curierul local încă trebuie să îl ridice. |
| `It has been handed over to the service provider.` | Curierul local l-a ridicat. Huaya nu numește nici acel curier, nici numărul lui, iar liniile pe care Peek le cunoaște după aceasta sunt scanările unui curier din SUA: `Arrived at Origin Hub`, la primul său hub lângă aeroportul O'Hare din Chicago, apoi `Departed Origin Hub`, `Arrived at Destination Hub` (hubul său cel mai apropiat de tine), `Departed Destination Hub`, `Arrived At Warehouse`, depozitul său înainte de traseul de livrare, `Out for Delivery`, traseul în sine („Out for delivery” în Peek), și `Delivered`, în localitatea ta („Delivered” în Peek). |
| `Din leverans ?r bokad med Early Bird.` | În suedeză „Livrarea ta este rezervată cu Early Bird”: în Suedia coletul va fi livrat de [Early Bird](carrier:early-bird). Urmărirea Huaya scrie litera `ä` din `är` ca `?`. |

Orele Huaya vin fără fus orar: sunt pe ora Beijingului, cu excepția scanărilor DHL pe care le copiază și a scanărilor curierului american dintr-un oraș din SUA, care păstrează ora locului unde a fost scanat coletul, și a scanărilor J&T Express pe care le copiază pe o linie spre Mexic, care sunt pe ora Ciudad de México. Dacă sistemul de urmărire nu are nimic pentru un număr, coloana sa 参考号 (număr de referință) repetă numărul, iar restul rândului rămâne gol.

## Cine livrează coletele Huaya Express

Istoricul de urmărire Huaya nu numește nicio companie de livrare și niciun al doilea număr, în afară de DHL în scanările DHL pe care le copiază pe o linie prin Germania, J&T Express în scanările pe care le copiază pe o linie spre Mexic și Early Bird în linia suedeză. Nici site-ul său nu clarifică situația: paginile pentru vânzători se contrazic singure. Pagina liniei pentru Regatul Unit se încheie cu USPS, iar pagina liniei pentru Australia trimite coletul cu avionul în SUA pentru USPS. Curierul care îți livrează coletul este cel pe care îl indică vânzătorul, așa că cere-i vânzătorului numele acelui curier și numărul lui de urmărire. Taxele de import sunt explicate în [colete reținute la vamă](guide:customs).

## Colet Huaya Express care nu ajunge sau urmărire blocată

**Ultima linie `It has been handed over to the service provider.`** Este posibil ca urmărirea Huaya să nu mai adauge nimic după ea: liniile ulterioare văzute până acum sunt scanările unui curier american, de la `Arrived at Origin Hub` până la `Delivered`. Coletul circulă acum sub propriul număr al curierului local: întreabă vânzătorul care este curierul și ce număr are, și urmărește-l acolo. Context suplimentar în [urmărirea unui colet din China](guide:tracking-from-china).

**Așteptare după linia de vamă la import.** Vămuirea este gata, iar coletul așteaptă să fie ridicat de curierul local. Dacă trec mai multe zile fără linia de predare, anunță vânzătorul. Vezi [de ce urmărirea nu se mai actualizează](guide:tracking-not-updating).

**Niciun rezultat.** Peek interpretează răspunsul Huaya pentru un număr necunoscut (mai sus) ca pe o expediere listată de Huaya încă fără nicio scanare: Peek continuă să verifice și afișează „Waiting for Huaya Express”, fără să îți ceară să verifici numărul. Verifică așadar singur ce ai tastat față de mesajul vânzătorului: HYYT, douăsprezece cifre, GZ. Dacă este corect și Huaya tot nu are nimic, roagă vânzătorul să confirme că a rezervat coletul cu Huaya.

**Întârziat, pierdut sau returnat.** Condițiile de reclamație ale Huaya sunt scrise pentru magazinele care rezervă cu ea, nu pentru tine. Cere vânzătorului un colet nou sau o rambursare, iar dacă vânzătorul nu mai răspunde, deschide o dispută pe platforma de pe care ai cumpărat. Vezi [colete pierdute](guide:lost-parcel), [returnat la expeditor](guide:returned-to-sender) și [livrat, dar neprimit](guide:delivered-not-received).

## Numărul de contact și serviciul clienți Huaya Express

Ce afișează hyytgz.com, totul în chineză:

- **Telefon**: 18039073131, pe care site-ul îl numește linia de asistență a companiei (公司服务热线), 19927659392 și, pe pagina de contact, 15659593733 (și pe WeChat). Sunt numere de mobil chinezești: adaugă +86 când suni din afara Chinei continentale. Nu sunt indicate ore de program sau limbi.
- **E-mail**: 2065332407@qq.com, o adresă QQ Mail etichetată drept e-mailul companiei (公司邮箱).
- **Formular**: pagina 投诉建议 (reclamații și sugestii) cere numele tău, numărul de mobil, adresa de e-mail și mesajul.
- **Locație**: districtul Baiyun din Guangzhou (广州市白云区), așa cum apare în subsolul paginilor sale.

Paginile 关于我们 (despre noi) și 服务网点 (sucursale) nu conțin decât un titlu, și nicio pagină nu este scrisă pentru destinatari. Pentru orice ține de comanda ta, începe cu magazinul.

## Urmărește un colet Huaya Express cu Peek

Lipește un număr HYYT…GZ, sau un link către sistemul de urmărire Huaya care îl conține după `documentCode=`, iar [Peek](/) îl încadrează imediat sub Huaya Express: în catalogul Peek, acea structură aparține exclusiv Huaya. O referință de comandă a unui magazin nu are un format aparte, dar Peek urmărește peste 5.500 de curieri: introdu referința, apoi alege Huaya Express sub „Change” (îl găsesc și 华亚运通 sau GZHY). Pentru un colet pe care l-ai adăugat deja, folosește „Change carrier”. Peek afișează apoi și numărul sub care Huaya urmărește comanda. Totuși, Peek elimină cratimele, așa că verifică o referință cu cratime pe propriul sistem de urmărire Huaya.

Peek își preia actualizările din propriul sistem de urmărire Huaya: fiecare linie în cuvintele Huaya, cu locul când există unul, plus țara de destinație. Linia etichetei și `Shipment not yet received or processed` apar ca „Label created”, scanarea din depozit ca „Received by carrier”, liniile ulterioare de mai sus ca „In transit”, iar liniile `Out for Delivery` și `Delivered` ale curierului american ca „Out for delivery” și „Delivered”. Orele sunt convertite din ora Beijingului în fusul orar al dispozitivului tău (scanările DHL copiate și scanările curierului american dintr-un oraș din SUA din ora locului scanării, scanările J&T Express copiate din ora Ciudad de México); pe peektracker.com și în aplicațiile pentru iPhone și Android, istoricul se încheie cu „Times are in your time zone:” și numele acestuia. Dacă urmărirea Huaya afișează o linie a cărei oră nu a sosit încă la Beijing, Peek o exclude din scanări până atunci. Peek reține și o linie pe care istoricul o arată scrisă cu mai mult de douăsprezece ore înainte de ora pe care o poartă, sau cu mai mult de șase ore înainte de aceasta în aceeași secundă cu o astfel de linie: o previziune, nu o scanare. Istoricul se deschide atunci cu „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” până când coletul este livrat sau returnat, iar „Show them” afișează aceste linii cu gri, fiecare cu „Predicted for” și ziua ei cât timp ziua nu a sosit, „Written in advance for” după ce a trecut; nu contează niciodată ca scanare, nu schimbă statusul și nu trimit o alertă. Dacă una dintre aceste linii este o livrare a cărei oră a venit și nicio scanare nu arată coletul livrat sau returnat, Peek adaugă sub status: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.” Huaya nu oferă o dată de livrare, așa că Peek nu afișează niciuna.

Istoricul Huaya nu îi oferă lui Peek nicio companie de livrare sau număr de urmărit, așa că Peek rămâne la urmărirea Huaya, al cărei istoric se oprește la linia de predare sau la scanările unui curier american după aceasta, uneori până la livrare; doar pe o linie prin DHL în Germania sau pe o linie spre Mexic merge mai departe, cu scanările DHL sau J&T Express pe care le copiază Huaya. Pentru a urmări restul, adaugă numărul curierului local primit de la vânzător ca al doilea colet.

Peek socotește ambele linii vamale ca fiind în tranzit, deoarece raportează vămuirea și nu o reținere, dar linia chineză `航班落地，清关中` (aterizat, vămuire în curs) ca „At customs”. Astfel, dintre liniile proprii ale Huaya, „Important steps” (livrare, ridicare, vamă, încercări ratate și retururi) te avertizează doar pentru aceea, iar „Delivery only” rămâne silențios. Scanările copiate ale DHL și J&T Express și cele ale curierului american te alertează la fel ca ale oricărui curier: traseul de livrare și livrarea inclusiv sub „Delivery only”.

## Întrebări despre urmărirea Huaya Express

### Ce este Huaya Express (华亚运通)?

Este 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), un expeditor din Guangzhou care expediază pentru magazine Shopify, Vova, DHgate și vânzători de pe Facebook. Site-ul său spune că folosește în principal China Post, propriile linii cu taxe incluse către SUA și Europa, linii pentru bunuri sensibile și cele patru mari companii de curierat expres.

### Cum arată un număr de urmărire Huaya Express?

Huaya nu publică un format de numere; AWB-urile cunoscute de Peek au 18 caractere: `HYYT`, douăsprezece cifre și `GZ`. Lipește-l în caseta de mai sus din Peek (care recunoaște imediat Huaya Express) sau deschide urmărirea Huaya prin linkul 物流跟踪 din meniul de sus de pe hyytgz.com.

### De ce s-a oprit urmărirea mea Huaya la „It has been handed over to the service provider.”?

Etapa Huaya se încheie imediat ce un curier local din țara ta ridică coletul după vama de import. Huaya nu numește nici acel curier, nici numărul lui, nici măcar atunci când transmite scanările unui curier din SUA (uneori până la `Delivered`); doar o linie prin DHL în Germania și o linie spre Mexic, ale căror scanări DHL și J&T Express le copiază, și o linie suedeză care numește Early Bird spun cine livrează. Întreabă vânzătorul care este curierul și ce număr are.

### Pe cine contactez pentru un colet Huaya Express pierdut sau întârziat?

Contactează magazinul sau platforma de pe care ai cumpărat: condițiile de reclamație ale Huaya sunt scrise pentru expeditori, iar hyytgz.com listează doar numere de mobil din China (`18039073131`, `19927659392`, `15659593733`), o adresă QQ Mail (`2065332407@qq.com`) și un formular de reclamații, toate în chineză, fără nicio pagină scrisă pentru destinatari.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (pagina principală)](http://hyytgz.com/) – numele și logo-ul companiei, magazinele deservite, serviciile principale, linkurile 物流跟踪 (urmărire în chineză și engleză, 17TRACK), linie telefonică, e-mailul companiei, adresa din Baiyun
- [Huaya Express: 欧洲双清包税小包 (linii Europa și Regatul Unit)](http://hyytgz.com/ywfw.php?id=21) – linii pentru Regatul Unit cu text pentru SUA care se termină cu USPS; condiții de reclamație pentru expeditori
- [Huaya Express: 澳大利亚专线小包 (linia Australia)](http://hyytgz.com/ywfw.php?id=27) – linia Australia trimisă cu avionul în SUA pentru USPS; condiții de reclamație pentru expeditori
- [Huaya Express: 投诉建议 (reclamații și sugestii)](http://hyytgz.com/message.php) – câmpurile formularului
- [Huaya Express: 关于我们 (despre noi)](http://hyytgz.com/about.php) – fără conținut
- [Huaya Express: 服务网点 (sucursale)](http://hyytgz.com/outlets.php) – fără conținut
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numele companiei în engleză, adresa și linkurile sistemului de urmărire, forma HYYT, formulările și semnificațiile scanărilor (ale curierului din SUA până la `Delivered`, linia curierului livrator înainte de punctul de colectare), ora Beijingului (ora locală pentru scanările DHL copiate și scanările curierului american dintr-un oraș din SUA, ora Ciudad de México pentru scanările J&T Express copiate), linii datate după o verificare, răspuns la număr necunoscut, căutare după referință, niciun curier livrator numit, ce afișează Peek
:::
