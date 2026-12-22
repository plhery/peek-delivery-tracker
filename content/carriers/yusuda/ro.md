---
title: Urmărire colet Yusuda: coduri SYD…YQ, termene și predare
description: Urmărește un colet Yusuda din China în România: formate SYD…YQ și XM, termene orientative, vamă UE, pași scriși dinainte și contactul curierului.
slug: yusuda-urmarire-colet
published: 2026-12-22
updated: 2026-12-22
---

Yusuda — oficial Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`, prezentată și ca YUSUDA Global Logistics sau `裕速达`) — este un expeditor din Guangzhou, China. Expediază colete e-commerce din sudul Chinei spre Europa (peste 20 de țări europene), Statele Unite și Canada, predându-le unui curier local după vămuirea de import. Lipește codul `SYD…YQ` sau referința `XM` în caseta de mai sus, ori verifică-l pe pagina principală Yusuda (`www.ysdhy.cn`). Nu ai încă numărul? Vezi [how to find a tracking number](guide:find-tracking-number) (în engleză).

## Cum arată un cod de urmărire Yusuda

Codurile proprii Yusuda au 15 caractere: `SYD`, zece cifre și `YQ`. Yusuda folosește și referințe `XM` de 13 caractere: `XM`, o cifră, patru litere sau cifre care nu sunt toate cifre și șase cifre la final.

| Format | Exemplu inventat | Ce reprezintă |
| --- | --- | --- |
| `SYD` + 10 cifre + `YQ` | `SYD4829173605YQ` | Cod internațional Yusuda de 15 caractere; Peek recunoaște Yusuda pe loc. |
| `XM` + 1 cifră + 4 litere/cifre (cel puțin o literă) + 6 cifre | `XM4A9K2738194` | Referință Yusuda de 13 caractere; Peek întreabă Yusuda (sau și Fermopoint dacă pozițiile 6–7 sunt ambele litere). |
| `SYD` + 9 cifre + `YQ` | `SYD482917360YQ` | Prea scurt: lipsește o cifră între `SYD` și `YQ`. |

Peek elimină spațiile, punctele și cratimele înainte de verificare. Dacă cele patru caractere după `XM` și prima cifră sunt doar cifre (`XM41234738194`, inventat), Peek întreabă [La Poste / Colissimo](carrier:la-poste) (în engleză), nu Yusuda. Când vânzătorul folosește canalele poștale prin Yusuda (China Post EUB, EMS sau E-Express), primești un cod poștal de 13 caractere terminat în `CN` de la [China Post](carrier:china-post) sau [EMS](carrier:ems) (în engleză). După vămuirea de import, un colet `SYD…YQ` trece la un curier local sub un al doilea cod. Mai multe: [tracking number formats](guide:tracking-number-formats) (în engleză).

## Ce înseamnă etapele unui colet Yusuda

Yusuda asigură preluarea în Guangzhou, cântărire și sortare în depozit, declarare de export, transport aerian, vămuire la import și predare locală. Site-ul Yusuda nu publică o listă de scanări; interfața Peek fiind în engleză, etapele apar astfel:

| Etapă în Peek | Ce se întâmplă |
| --- | --- |
| „Label created” | AWB înregistrat; Yusuda nu a scanat încă coletul în depozitul din Guangzhou. |
| „Received by carrier” | Primit, cântărit și sortat în depozitul de plecare Yusuda. |
| „In transit” | Exportat, în zbor internațional sau în mișcare între centrele de sortare. |
| „At customs” | La vama de destinație pentru declarație, taxe sau TVA. |
| „Out for delivery” | Încărcat la curierul local pentru livrare la ușă. |
| „Ready for pickup” | Disponibil la oficiu poștal, punct de ridicare sau locker. |
| „Delivery attempted” | Curierul local nu a putut finaliza livrarea. |
| „Needs attention” | Excepție, problemă de adresă sau blocaj vamal. |
| „Delivered” | Livrat de rețeaua locală. |
| „Returned to sender” | În retur către expeditor după livrare sau vămuire eșuată. |

**Pași scriși dinainte.** Urmărirea Yusuda rulează pe aceeași platformă ca [GZYL](carrier:gzyl), unde întregul traseu — inclusiv `Delivered` — poate fi scris dinainte. Acei pași sunt un program estimativ, nu scanări reale: un `Delivered` pre-scris nu dovedește livrarea. Peek îi ține separat de scanările reale ca să nu schimbe statusul și să nu trimită alerte false.

## Canale Yusuda și termene orientative

Pe `ysdhy.cn/services.html`, Yusuda publică medii orientative de la expedierea din depozit până la livrare, excluzând controalele vamale, sărbătorile legale și vremea severă:

| Canal | Greutate | Termen orientativ | Note |
| --- | --- | --- | --- |
| Linia Europa (`欧洲专线小包`) | 0,05–2 kg | 8–14 zile lucrătoare (Europa de Vest) | 20+ țări europene (incl. UK, DE, FR, IT, ES, NL); suport TVA/IOSS; livrare locală |
| Linia SUA (`美国专线小包`) | 0,05–2 kg | 7–12 zile lucrătoare | Zbor direct Guangzhou–SUA; livrare locală |
| Linia Canada (`加拿大专线小包`) | 0,05–2 kg | 9–15 zile lucrătoare | Declarații CBSA; livrare locală |
| China Post EUB (`中邮EUB`) | ≤ 2 kg (latură ≤ 60 cm) | 10–20 zile lucrătoare | Pachet mic înregistrat (200+ destinații) |
| China Post EMS (`中邮EMS`) | ≤ 30 kg | 5–10 zile lucrătoare (țări dezvoltate) | Vămuire prioritară poștală (200+ destinații) |
| China Post E-Express (`中邮E特快`) | ≤ 2 kg | 6–12 zile lucrătoare | Serviciu poștal cu ferestre clare |

## Livrare în România și taxe vamale în UE

După vămuirea de import, Yusuda predă coletul unei rețele locale, fără să numească un curier anume pentru România. De îndată ce urmărirea Yusuda indică partenerul local și numărul său intern, Peek le afișează și continuă să urmărească coletul la acel curier doar după ce acesta îl scanează și dacă Peek îi poate citi sistemul. Notificările, reîncercările și păstrarea la sediu țin apoi de acel curier.

**Vamă și TVA în România (UE).** Pentru comenzile online venite din afara Uniunii Europene se adaugă la TVA-ul de import două taxe europene: o taxă vamală temporară de **3 € pe „articol de marfă”** pentru comenzile de până la 150 € (din 1 iulie 2026 până la 1 iulie 2028, indiferent de regimul TVA, inclusiv IOSS) și taxa UE de procesare (*Union handling fee*) de **2 € pe articol**, indiferent de valoare (din 1 noiembrie 2026). Potrivit *Your Europe*, un „articol de marfă” grupează produse cu același cod de marfă și aceeași țară de origine (două tricouri = 3 €; un tricou și pantaloni = 6 €), iar vânzătorul sau transportatorul percepe taxa de 3 €. Verifică pe factură dacă magazinul a inclus TVA (IOSS) și taxele la plată. Vezi [parcels held at customs](guide:customs) și [tracking parcels from China](guide:tracking-from-china) (în engleză).

## Colet Yusuda întârziat, blocat, pierdut sau marcat livrat

**Nicio scanare la început.** FAQ-ul Yusuda arată că prima scanare apare de obicei în **24–48 de ore** de la expedierea din depozit; dacă după **72 de ore** nu apare nimic, cere vânzătorului să verifice cu consilierul Yusuda.

**Pauză pe drum.** Câteva zile fără actualizări sunt obișnuite la zbor, vamă sau predare locală. Vezi [why tracking stops updating](guide:tracking-not-updating) (în engleză).

**Întârziere, pierdere sau „Delivered” fără colet.** Yusuda servește comercianții: **contactează mai întâi vânzătorul** sau platforma. Potrivit *Your Europe*, în UE vânzătorul trebuie să livreze în **30 de zile** de la comandă (dacă nu s-a convenit alt termen). Dacă termenul trece, solicită livrarea într-un termen suplimentar rezonabil; dacă tot nu livrează, poți rezilia contractul și obține rambursarea cât mai curând posibil (fără prelungire dacă refuză livrarea sau data era esențială și comunicată dinainte). Vânzătorul trebuie să dovedească livrarea dacă pachetul lipsește; verifică și cutia poștală, recepția și vecinii.

**Colet deteriorat sau defect.** Comerciantul răspunde de deteriorare până la primire. Pentru bunuri cumpărate de la un profesionist ai o garanție legală gratuită de cel puțin **2 ani** de la livrare (reparare sau înlocuire gratuită, ori reducere/rambursare; în primul an nu trebuie să dovedești că defectul exista la livrare; pentru second-hand se poate conveni mai puțin, dar minim 1 an; vânzările între persoane fizice nu sunt acoperite). Vezi [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) și [returned to sender](guide:returned-to-sender) (în engleză).

## Contact Yusuda

Începe cu vânzătorul, care are un consilier dedicat la Yusuda. Date citite la 22 decembrie 2026 pe `ysdhy.cn/contact.html` (în chineză, ora Beijingului):

- **Telefon:** `19919081024` (`+86 199 1908 1024` din afara Chinei)
- **E-mail:** 3971994207@qq.com
- **Program:** luni–sâmbătă, 09:00–18:00 (fără sărbătorile legale din China)
- **Sediu:** Guangzhou, provincia Guangdong (adresa completă se oferă prin consilier)

Ignoră formularul de pe pagina de contact: site-ul îl marchează ca demonstrativ (`当前为前端演示表单`) și recomandă apelul la `19919081024`. Pregătește codul `SYD…YQ`.

## Urmărirea unui colet Yusuda cu Peek

Lipește codul `SYD…YQ` (`SYD4829173605YQ`, inventat) sau referința `XM` (`XM4A9K2738194`, inventat) în [Peek](/). Pentru selectare manuală, apasă „Change” la adăugare (sau „Change carrier” ulterior) și alege Yusuda (funcționează și căutarea după `YUSUDA`, `YUSUDA Global Logistics` sau `裕速达`).

Peek citește direct trackerul Yusuda și arată etapa, scanările cu localități convertite din ora Beijingului în fusul tău orar, țara de destinație, numărul canonic și — la predare — partenerul local cu numărul său, separând pașii scriși dinainte. Butonul „Open the Yusuda website” deschide expedierea pe trackerul Yusuda. Peek omite data estimată de livrare, greutatea, semnătura și dovada de livrare și nu poate contacta Yusuda ori vânzătorul în locul tău. Poți alege alerte „Every scan”, „Important steps” sau „Delivery only”.

## Întrebări frecvente despre Yusuda

### Ce companie este Yusuda?

Yusuda este numele comercial al Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`), expeditor din Guangzhou. Pagina „Despre noi” de pe `ysdhy.cn` menționează înființarea în 2016 cu canale China Post, linia SUA în 2019, liniile Europa și Canada în 2022 și urmărirea online în 2024.

### Cine livrează coletele Yusuda în România?

Site-ul Yusuda nu numește un curier anume pentru România. Când trackerul Yusuda indică partenerul local și codul lui, Peek le afișează și preia urmărirea acolo numai după prima scanare a acelui curier și dacă Peek îl poate citi.

### De ce codul meu `SYD…YQ` nu are nicio scanare?

Potrivit secțiunii de întrebări frecvente de pe `ysdhy.cn`, prima scanare apare de obicei la 24–48 de ore după expedierea din depozit. Așteaptă până la 72 de ore; dacă nu apare nimic, cere vânzătorului să confirme expedierea și toate cele 15 caractere.

### Sunt garantate termenele publicate de Yusuda?

Nu. Yusuda precizează pe pagina de servicii că termenele sunt medii orientative în condiții normale, fără controale vamale, sărbători și vreme extremă.

:::sources
- [Yusuda: Pagina principală](http://www.ysdhy.cn/) – denumire `广州裕速达货运代理有限公司`, canale, telefon și e-mail
- [Yusuda: Despre noi](http://www.ysdhy.cn/about.html) – istoric 2016–2024
- [Yusuda: Produse și servicii](http://www.ysdhy.cn/services.html) – termene, greutăți, 20+ țări europene, IVA/IOSS, predare locală, 24–48 h / 72 h
- [Yusuda: Contact](http://www.ysdhy.cn/contact.html) – telefon, e-mail, program luni–sâmbătă 09:00–18:00, Guangzhou, formular demonstrativ
- [Comisia Europeană: Reforma vamală a UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – taxă de 3 € (≤ 150 €, din 1 iulie 2026 până la 1 iulie 2028) și taxă de 2 € (din 1 noiembrie 2026)
- [Comisia Europeană: Guidance on the EUR 3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € indiferent de valoare; 3 € inclusiv IOSS
- [Your Europe: Expediere și livrare](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_ro.htm) – 30 zile, prelungire, excepții, deteriorare, 3 € pe „articol de marfă”
- [Your Europe: FAQ Expediere și livrare](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_ro.htm) – dovada livrării în sarcina vânzătorului
- [Your Europe: Garanții în UE](https://europa.eu/youreurope/citizens/consumers/shopping/guarantees/index_ro.htm) – garanție 2 ani de la livrare, remedii, primul an și second-hand
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formate `SYD…YQ`/`XM`, ora Beijingului, pași pre-scriși, predare locală
:::
