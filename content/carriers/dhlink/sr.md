---
title: Praćenje DHLink pošiljke: brojevi, statusi i isporuka
description: Pratite DHLink pošiljku iz DHgate porudžbine: koje brojeve DHLink prihvata, značenje engleskih statusa, ko isporučuje u vašoj zemlji i kome se obratiti.
slug: dhlink-pracenje-posiljke
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) je prekogranična logistička platforma DHgatea (敦煌网). Osnovan 2014., šalje porudžbine za prodavce na DHgateu i druge klijente, iz Kine ili iz svojih skladišta u inostranstvu, i za poslednju deonicu ih predaje kuriru u vašoj zemlji. Pratite broj na DHLinkovoj [stranici za praćenje](https://www.dhlink.com/trackQuery?lang=en) ili u polju iznad. Uzmite broj iz svoje DHgate porudžbine ili ga zatražite od prodavca.

## DHLink broj za praćenje: kako izgleda

DHLink ne objavljuje format brojeva. Njegov sistem za praćenje prima do 40 brojeva odjednom i prihvata ono što naziva Global Tracking No., Logistics Delivery No. i DHLink broj za preuzimanje (pickup number). Oblici viđeni na DHLink pošiljkama, sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `FC0000000000000` | FC i 13 cifara: sopstveni broj DHLinka, „DHLink No.” Na nekim linijama je to ujedno i broj za praćenje. |
| `XZG000000000WL` | XZG, 9 cifara, WL: broj partnera na liniji, koji DHLink pronalazi kao broj za praćenje. |
| `YLUS0000000000` | YLUS i 10 cifara: linija za SAD koju isporučuje GOFO. |
| `QH000000000000FS` | QH, 12 cifara, FS: druga linija za SAD koju isporučuje GOFO. |
| `EYT0000000000HZ` | EYT, 10 cifara, HZ: linija za SAD koju isporučuje SwiftX. |
| `CYS00000000000` | CYS i 11 cifara: linija za SAD koju isporučuje [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, YI, ZO, US ili ZI, 10 cifara, YQ: oblik tovarnih listova [Juxi Expressa](carrier:juxi-express) za koji DHLinkov sistem za praćenje takođe odgovara za neke pošiljke na liniji za SAD. Peek svaki JXC broj prepoznaje kao Juxi Express i pita i DHLink o njemu. |
| `RR000000005CN` | Dva slova, 9 cifara i CN: broj [China Posta](carrier:china-post). Deo DHLink pošiljaka putuje sa China Postom pod takvim brojem. |
| `GFUS00000000000000` | Nije DHLinkov: broj [GOFO Expressa](carrier:gofo), poslednja deonica nekih linija za SAD. |

Na rezultatu DHLink navodi „DHLink No.” i „Tracking No.”, a kada isporučuje drugi prevoznik, i „Last Leg No.” za tog prevoznika. Ako se broj za praćenje razlikuje od DHLink broja, koristite broj za praćenje: tražena samo po DHLink broju, takva pošiljka se možda neće pojaviti. Bez `lang=en` u adresi stranica se otvara na kineskom.

## Objašnjenje DHLink statusa praćenja

Rezultat prikazuje status (`In transit`, `Delivered`), kodove zemlje porekla i odredišta, kod linije, traku napretka sa `Original Leaving`, `Destination Arrived`, `Pending delivery` i `Delivered`, kao i svako skeniranje sa njegovim vremenom. Isporučena pošiljka prikazuje i „Signed for - Signed for time”. Redovi dolaze iz više izvora, pa se isto skeniranje često pojavljuje više puta. Engleski redovi DHLinka, redosledom kojim pošiljka prolazi kroz njih:

| DHLink navodi | Šta to znači za vas |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Na liniji ka jugoistočnoj Evropi: Pactic, platforma u Mađarskoj kroz koju ta linija prolazi, ima podatke o pošiljci. Pre skeniranja u DHLinkovom skladištu Peek prikazuje „Label created”; kada se red ponovo pojavi posle leta, pošiljka ostaje „In transit”. |
| `Arrive at the collection warehouse` | DHLinkovo sabirno skladište u Kini primilo je pošiljku. |
| `The collection warehouse has completed sorting` | Tamo je sortirana. |
| `Package received & scanned at warehouse` | Zavedena u DHLinkovom skladištu. |
| `Parcel handed over to carrier,waiting for transportation` | Sabirna tačka je ima i čeka transport. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Napustila je skladište. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Na nekim linijama: skladište linije u Kini stavilo je pošiljku u vreću za let, stigao je glavni broj avionskog tovarnog lista leta i pošiljka je napustila skladište. Peek prikazuje „In transit”. |
| `Customs export clearance completed`, `Package handed over to airline` | Kineska izvozna carina ju je oslobodila, a zatim ju je preuzela avio-kompanija. |
| `Flight departure`, `The flight has taken off` | Odletela je iz Kine. |
| `Shipment Departed From Original Country at …` | Isto: napustila je Kinu. |
| `Departed from airport of origin` | Let je napustio Kinu („In transit” u Peeku). |
| `The flight has arrived and the board is being dismantled` | Sletela je; palete se rastavljaju. |
| `Dismantling the board` | Isto: paleta se rastavlja na aerodromu dolaska („In transit” u Peeku). |
| `Shipment has arriveved at destination Country at …` | U vašoj zemlji. Pravopisna greška je DHLinkova. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Posle leta, čvorište partnera u Evropi, označeno kodom umesto tačkica, zatim linijski prevoz dalje. Na liniji ka jugoistočnoj Evropi to su redovi Pactica, iz njegovog čvorišta u Mađarskoj (kod HU). Peek prikazuje „In transit”. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Uvozna carina ju je oslobodila; sledeći je preuzima kurir u vašoj zemlji. |
| `UPS/USPS/Fedex` | Uskoro sledi predaja američkom kuriru. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Predato američkom kuriru. Još nije isporučeno vama. |
| `Package picked up by last-mile carrier` | Kurir u vašoj zemlji ju je preuzeo. |
| `Scheduled for Delivery` | Na isporuci. |
| `Shipment has delivered at …` | Isporučeno. |

Linije za SAD dodaju skeniranja čvorišta kao što su `Arrived at Origin Hub` i `Departed Destination Hub`; na jednoj je `Shipping Order Created.` nalog linije, sat vremena pre nego što njeno skladište dobije pošiljku („Label created” u Peeku). Pogon kurira za poslednju deonicu može da upiše `Parcel received by ABC01.`, sa sopstvenim kodom na mestu ABC01, nakon preuzimanja pošiljke iz DHLinkovog skladišta, a zatim `Parcel departed from Facility.` nekoliko minuta kasnije — oba „In transit”. Posle predaje slede redovi kurira koji isporučuje, kao što su GOFO-ov `Arrived at GOFO Delivery Station` ili USPS-ov `No Access to Delivery Location` (neuspešan pokušaj). UniUnijevi su `Parcel received at UniUni sorting hub.`, `Parcel processed.` (u tom čvorištu, nekoliko minuta pre ture isporuke) i `Parcel scanned and in transit.`, ponekad posle grada i savezne države čvorišta — sve „In transit” u Peeku. Na linijama China Posta pojavljuju se i redovi China Posta, neki samo na kineskom: `中国邮政 已收取邮件` (China Post je preuzeo pošiljku), `送交出口海关` (predato izvoznoj carini), `已妥投` posle koda zemlje (isporučeno). Za broj koji ne poznaje, stranica ispisuje `There is no track for this waybill number`.

## Ko isporučuje DHLink pošiljke

Sajt DHLinka je pisan za prodavce i ne navodi partnere za poslednju deonicu po zemljama. Njegov sistem za praćenje pokazuje ko isporučuje. Na linijama za SAD jedno skeniranje navodi da je pošiljka otišla „UPS/USPS/Fedex”, bez navođenja kom od njih; redovi koji slede pripadaju tom kuriru, na primer [USPS-u](carrier:usps). Neke linije za SAD završavaju kod [GOFO Expressa](carrier:gofo) ili SwiftXa, čiji se broj prikazuje kao „Last Leg No.” (sopstveni traker GOFO-a pronalazi DHgate pošiljke koje isporučuje i po njihovom DHLink broju, FC i 13 cifara); u Švajcarskoj taj broj može pripadati [DPD Switzerlandu](carrier:dpd-ch). Pošiljke koje prevozi China Post zadržavaju svoj CN broj do kraja: pogledajte [China Post](carrier:china-post) da vidite ko ih isporučuje u vašoj zemlji.

Kada znate kurira i njegov broj, njegovo sopstveno praćenje daje lokalne detalje, a njegova pravila važe za pokušaje isporuke, obaveštenja i preuzimanje: pogledajte [propuštena isporuka](guide:missed-delivery). Od 1. novembra 2026. EU naplaćuje naknadu za obradu od 2 € po vrsti proizvoda za onlajn porudžbine iz zemalja van Unije; plaća je prodavac ili kurir koji isporučuje i može je preneti na vas pri naplati ili pre isporuke. Za carine i druge naknade na robu iz Kine pogledajte [pošiljke zadržane na carini](guide:customs).

## DHLink pošiljka se ne ažurira, izgubljena je ili označena kao isporučena, a nema je

**Nije pronađeno.** Proverite broj u svojoj DHgate porudžbini i probajte broj za praćenje umesto DHLink broja. Broj za poslednju deonicu ne pronalazi ništa na stranici DHLinka: proverite ga kod tog kurira. Ako ste izabrali DHLink pomoću „Change” za broj koji DHLink ne poznaje, Peek prikazuje „Waiting for DHLink” i nastavlja da proverava. Ako DHLink ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.”

**Zaglavljena posle leta ili carine.** Potražite „Last Leg No.” i proverite ga kod tog kurira, čija skeniranja mogu biti novija od DHLinkovih. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Isporučena ali je nema, izgubljena ili kasni.** Pravila DHLinka za povraćaj novca i odštetu za problematične pošiljke pisana su za prodavce: prodavac podnosi zahtev DHLinku, a vi rešavate stvar sa prodavcem ili DHgateom. Ona isključuju ono što prouzrokuje kupac: kasnu isporuku jer pošiljka nije preuzeta ili potpisana, ili neuspešno carinjenje jer kupac nije na vreme pomogao. Zato je preuzmite, brzo odgovorite na zahteve carine i rano javite prodavcu: on može da podnese zahtev samo u roku od 90 dana od rezervacije pošiljke. Pogledajte [isporučeno, ali nije primljeno](guide:delivered-not-received) i [izgubljene pošiljke](guide:lost-parcel).

## DHLink kontakt i korisnička podrška

Prema podacima od 4. novembra 2026., stranica za kontakt DHLinka navodi jednu adresu korisničke podrške, dhlinkservice@dhlink.com, i obrazac za upit na platformi. Sajt ima i asistenta za ćaskanje, „AI 小飞”. Stranica za kontakt je na kineskom i ne navodi broj telefona. Za svoju porudžbinu prvo kontaktirajte prodavca putem DHgatea; za problem sa isporukom u vašoj zemlji — kurira koji isporučuje.

## Pratite DHLink pošiljku pomoću Peeka

[Peek](/) odmah prepoznaje broj `YLUS` sa 10 cifara kao DHLink. Njegovi brojevi FC, XZG, QH, EYT i CYS su samo slaba poklapanja po samom obliku: svejedno ih nalepite — Peek prati više od 4 500 kurira. Prikazuje „Checking tracking services…”, a zatim „DHLink has this parcel.” kada DHLink poznaje broj; u suprotnom izaberite DHLink preko „Change”. Peek odmah prepoznaje broj `JXC` (JXC, dva slova, 10 cifara i `YQ`) kao [Juxi Express](carrier:juxi-express), a pošto DHLinkov sistem za praćenje odgovara za neke pošiljke `JXCYI`, `JXCZO`, `JXCUS` i `JXCZI`, Peek nakon dodavanja pita i DHLink za svaki `JXC` broj: kada DHLink poznaje broj, Peek ga prati pod DHLinkom; u suprotnom ga prati kao Juxi Express. Broj China Posta (dva slova, 9 cifara, CN) ide China Postu.

Peek čita DHLinkov sistem za praćenje. Prikazuje status, istoriju sa mestom svakog skeniranja i odredišnu zemlju, i svako skeniranje navodi jednom. Skeniranja u Kini se čitaju po pekinškom vremenu, skeniranja USPS-a po vremenu njihove američke savezne države, a redovi Pactica, na liniji kroz Mađarsku, po budimpeštanskom vremenu; ostali zadržavaju vreme koje daje DHLink. DHLink ne daje vreme isporuke, težinu niti naziv usluge, a Peek odbacuje poštanske brojeve i reference porudžbina. Njegova jedina procena isporuke je prosleđeno USPS skeniranje „Out for Delivery, Expected Delivery …” čitano po vremenu njegove američke savezne države: dok je to skeniranje najnovije, Peek prikazuje vremenski prozor tog dana kada ga skeniranje daje; skeniranje samo sa najkasnijim vremenom ne dodaje procenu, jer „Out for delivery” već znači danas. Kada je „Last Leg No.” broj GOFO-a (GFUS i 14 cifara), SwiftXa (SWX i 18 cifara) ili DPD Switzerlanda (14 cifara koje počinju sa 060 ili 061), Peek prikazuje tog kurira i njegov broj, upita ga i prelazi na njega čim pokaže noviji napredak. Ostali brojevi poslednje deonice ostaju u DHLinkovoj istoriji.

Dok DHLinkov sistem za praćenje odgovara, Peek proverava do svakih 10 minuta sa pošiljkom na ekranu ili sa uključenim obaveštenjima ako se isporuka očekuje danas. Od 6:00 po satu kurira, na dan kada pošiljka krene na isporuku, provere mogu da idu na svaka 2 minuta sa pošiljkom na ekranu ili uključenim obaveštenjima. Ako kurir daje vremenski prozor isporuke, brže provere počinju najranije pola sata pre njegovog otvaranja. Inače su provere na svakih sat vremena. Kada odgovara samo servis za praćenje, Peek proverava na svakih sat vremena, na svaka 3 sata čim je poslednje skeniranje staro jedan dan, i do svakih 15 minuta na dan kada krene na isporuku dok imate pošiljku otvorenu ili uključena obaveštenja. Čim prati pošiljku kod kurira koji je isporučuje, Peek proverava tempom tog kurira. Može da vas obavesti pri svakom skeniranju, pri važnim koracima ili samo na dan isporuke. Za provere kod samog kurira, posle dva dana bez vesti (12 sati dok pošiljka još pokazuje „Label created” ili „Received by carrier”), Peek proverava na svakih sat vremena, a svakih 6 sati posle sedam dana bez vesti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Ne može umesto vas da kontaktira DHLink, DHgate niti prodavca.

## Pitanja o praćenju DHLinka

### Šta je DHLink?

Prekogranična logistička platforma DHgatea, koju vodi 驼飞侠科技（北京）有限公司 u Pekingu. Osnovan 2014., šalje porudžbine iz Kine i iz inostranih skladišta sopstvenim linijama i preko partnerskih kurira.

### Ko isporučuje moj DHLink paket?

Kurir u vašoj zemlji. Na linijama za SAD DHLink predaje pošiljke UPS-u, USPS-u ili FedExu, ili GOFO-u, SwiftXu ili UniUniju; u Švajcarskoj ponekad DPD-u. Potražite „Last Leg No.” na DHLinkovom rezultatu.

### Šta znači „The goods have been delivered to UPS/USPS/Fedex”?

DHLink je predao pošiljku američkom kuriru. Još nije isporučena vama: slede skeniranja tog kurira.

:::sources
- [DHLink: O nama (关于我们)](https://www.dhlink.com/about/introduce) – osnovan 2014., prekogranična logistička platforma DHgatea, za DHgate i druge klijente
- [DHLink: Početna stranica (首页)](https://www.dhlink.com/) – direktno slanje iz Kine, skladišta u inostranstvu, link ka praćenju porudžbina na DHgateu
- [DHLink: Praćenje (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 brojeva, prihvaćeni brojevi, polja rezultata, DHLink No., Tracking No., Last Leg No., traka napretka, „There is no track for this waybill number”
- [DHLink: Kontakt (联系我们)](https://www.dhlink.com/about/connect) – imejl korisničke podrške, obrazac za upit, ćaskanje
- [DHLink: Ugovor o usluzi (服务协议)](https://www.dhlink.com/agreementPage/service) – operator 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (Pravila odštete DHLinka)](https://seller.dhgate.com/help/c7502/516002.html) – odšteta za prodavce, tipovi logistike, isključenja za kasnu isporuku i neuspešno carinjenje prouzrokovano od strane kupca, zahtevi u roku od 90 dana od logističke porudžbine
- [Revenue: Saopštenje za javnost o naknadi Unije za obradu](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € po vrsti proizvoda od 1. novembra 2026., za robu kupljenu van EU, plaća prodavac ili dostavna kompanija koja je može preneti pri naplati ili pre isporuke
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva (YLUS odmah prepoznat; CYS na UniUni liniji za SAD; JXC prepoznat kao Juxi Express uz upit i DHLinku), tekstovi skeniranja (Pacticovi redovi podataka, čvorišta i linijskog prevoza; redovi linije za pakovanje u vreće, avionski tovarni list i let; UniUnijeva skeniranja čvorišta i tranzita; nalog linije za SAD; prijem i polazak pogona za poslednju deonicu), partneri za poslednju deonicu, GOFO-ov traker prihvata DHLinkove FC brojeve, šta Peek čita i prikazuje
:::
