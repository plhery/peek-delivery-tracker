---
title: Praćenje DHLink pošiljke: brojevi, statusi i dostava
description: Pratite DHLink pošiljku iz DHgate narudžbe: koje brojeve DHLink prihvaća, značenje engleskih statusa, tko dostavlja u vašoj zemlji i kome se obratiti.
slug: dhlink-pracenje-posiljke
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) je prekogranična logistička platforma DHgatea (敦煌网). Osnovan 2014., šalje narudžbe za prodavače na DHgateu i druge klijente, iz Kine ili iz svojih inozemnih skladišta, te ih za zadnju dionicu predaje dostavljaču u vašoj zemlji. Pratite broj na DHLinkovoj [stranici za praćenje](https://www.dhlink.com/trackQuery?lang=en) ili u polju iznad. Broj uzmite iz svoje DHgate narudžbe ili ga zatražite od prodavača.

## DHLink broj za praćenje: kako izgleda

DHLink ne objavljuje format brojeva. Njegov sustav praćenja prima do 40 brojeva odjednom i prihvaća ono što naziva Global Tracking No., Logistics Delivery No. i DHLink broj za preuzimanje (pickup number). Oblici koji se pojavljuju na DHLink pošiljkama, s izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `FC0000000000000` | FC i 13 znamenki: vlastiti broj DHLinka, „DHLink No.“ Na nekim linijama to je ujedno i broj za praćenje. |
| `XZG000000000WL` | XZG, 9 znamenki, WL: broj partnera na liniji koji DHLink pronalazi kao broj za praćenje. |
| `YLUS0000000000` | YLUS i 10 znamenki: linija za SAD koju dostavlja GOFO. |
| `QH000000000000FS` | QH, 12 znamenki, FS: druga linija za SAD koju dostavlja GOFO. |
| `EYT0000000000HZ` | EYT, 10 znamenki, HZ: linija za SAD koju dostavlja SwiftX. |
| `CYS00000000000` | CYS i 11 znamenki: linija za SAD koju dostavlja [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, YI, ZO, US ili ZI, 10 znamenki, YQ: oblik tovarnih listova [Juxi Expressa](carrier:juxi-express) za koji sustav praćenja DHLinka također daje odgovor za dio pošiljaka na liniji za SAD. Peek svaki JXC broj prepoznaje kao Juxi Express i pita i DHLink o njemu. |
| `RR000000005CN` | Dva slova, 9 znamenki i CN: broj [China Posta](carrier:china-post). Dio DHLink pošiljaka putuje s China Postom pod takvim brojem. |
| `GFUS00000000000000` | Nije DHLinkov: broj [GOFO Expressa](carrier:gofo), zadnja dionica nekih linija za SAD. |

Na rezultatu DHLink navodi „DHLink No.“ i „Tracking No.“ te, kada dostavlja drugi prijevoznik, „Last Leg No.“ za tog prijevoznika. Ako se broj za praćenje razlikuje od DHLink broja, upotrijebite broj za praćenje: tražena samo po DHLink broju, takva se pošiljka možda neće prikazati. Bez `lang=en` u adresi stranica se otvara na kineskom.

## Objašnjenje DHLink statusa praćenja

Rezultat prikazuje status (`In transit`, `Delivered`), kodove zemlje polazišta i odredišta, kod linije, traku napretka s `Original Leaving`, `Destination Arrived`, `Pending delivery` i `Delivered`, te svako skeniranje s njegovim vremenom. Dostavljena pošiljka prikazuje i „Signed for - Signed for time“. Retci dolaze iz više izvora, pa se isto skeniranje često pojavljuje više puta. Engleski retci DHLinka, redoslijedom kojim pošiljka prolazi kroz njih:

| DHLink navodi | Što to znači za vas |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Na liniji prema jugoistočnoj Europi: Pactic, platforma u Mađarskoj kroz koju ta linija prolazi, ima podatke o pošiljci. Prije skeniranja u DHLinkovu skladištu Peek prikazuje „Label created“; kada se redak ponovno pojavi nakon leta, pošiljka ostaje „In transit“. |
| `Arrive at the collection warehouse` | DHLinkovo sabirno skladište u Kini zaprimilo je pošiljku. |
| `The collection warehouse has completed sorting` | Ondje je razvrstana. |
| `Package received & scanned at warehouse` | Zaprimljena i skenirana u DHLinkovu skladištu. |
| `Parcel handed over to carrier,waiting for transportation` | Sabirna točka ju je zaprimila i čeka prijevoz. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Napustila je skladište. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Na nekim linijama: skladište linije u Kini stavilo je pošiljku u vreću za let, zaprimljen je glavni broj zračnog tovarnog lista leta i pošiljka je napustila skladište. Peek prikazuje „In transit“. |
| `Customs export clearance completed`, `Package handed over to airline` | Kineska izvozna carina ju je propustila, a zatim ju je preuzeo zrakoplovni prijevoznik. |
| `Flight departure`, `The flight has taken off` | Odletjela je iz Kine. |
| `Shipment Departed From Original Country at …` | Isto: napustila je Kinu. |
| `Departed from airport of origin` | Let je napustio Kinu („In transit“ u Peeku). |
| `The flight has arrived and the board is being dismantled` | Sletjela je; palete se rastavljaju. |
| `Dismantling the board` | Isto: paleta se rastavlja u zračnoj luci dolaska („In transit“ u Peeku). |
| `Shipment has arriveved at destination Country at …` | U vašoj zemlji. Pravopisna pogreška je DHLinkova. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Nakon leta, čvorište partnera u Europi, označeno kodom na mjestu točkica, zatim linijski prijevoz dalje. Na liniji prema jugoistočnoj Europi to su retci Pactica iz njegova čvorišta u Mađarskoj (kod HU). Peek prikazuje „In transit“. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Uvozna carina ju je propustila; sljedeći ju preuzima dostavljač u vašoj zemlji. |
| `UPS/USPS/Fedex` | Uskoro slijedi predaja američkom dostavljaču. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Predano američkom dostavljaču. Još nije dostavljeno vama. |
| `Package picked up by last-mile carrier` | Dostavljač u vašoj zemlji preuzeo je pošiljku. |
| `Scheduled for Delivery` | Na dostavi. |
| `Shipment has delivered at …` | Dostavljeno. |

Linije za SAD dodaju skeniranja u čvorištima kao što su `Arrived at Origin Hub` i `Departed Destination Hub`; na jednoj je `Shipping Order Created.` nalog linije, sat vremena prije nego što njezino skladište primi pošiljku („Label created“ u Peeku). Pogon dostavljača za zadnju dionicu može upisati `Parcel received by ABC01.`, s vlastitim kodom na mjestu ABC01, nakon što preuzme pošiljku iz DHLinkova skladišta, a zatim `Parcel departed from Facility.` nekoliko minuta poslije — oboje „In transit“. Nakon predaje slijede retci dostavljača koji dostavlja, primjerice GOFO-ov `Arrived at GOFO Delivery Station` ili USPS-ov `No Access to Delivery Location` (neuspjeli pokušaj). UniUnijevi su `Parcel received at UniUni sorting hub.`, `Parcel processed.` (u tom čvorištu, nekoliko minuta prije dostavne rute) i `Parcel scanned and in transit.`, katkad nakon grada i savezne države čvorišta — sve „In transit“ u Peeku. Na linijama China Posta pojavljuju se i retci China Posta, neki samo na kineskom: `中国邮政 已收取邮件` (China Post je preuzeo pošiljku), `送交出口海关` (predano izvoznoj carini), `已妥投` nakon koda zemlje (dostavljeno). Za broj koji ne poznaje stranica ispisuje `There is no track for this waybill number`.

## Tko dostavlja DHLink pošiljke

Stranica DHLinka pisana je za prodavače i ne navodi partnere za zadnju dionicu po državama. Njegov sustav praćenja pokazuje tko dostavlja. Na linijama za SAD jedno skeniranje navodi da je pošiljka otišla „UPS/USPS/Fedex“ bez navođenja kojem od njih; retci koji slijede pripadaju tom prijevozniku, primjerice [USPS-u](carrier:usps). Neke linije za SAD završavaju s [GOFO Expressom](carrier:gofo) ili SwiftXom, čiji se broj prikazuje kao „Last Leg No.“ (vlastiti sustav praćenja GOFO-a pronalazi DHgate pošiljke koje dostavlja i po njihovu DHLink broju, FC i 13 znamenki); u Švicarskoj taj broj može pripadati [DPD Switzerlandu](carrier:dpd-ch). Pošiljke koje prevozi China Post zadržavaju svoj CN broj do kraja: pogledajte [China Post](carrier:china-post) kako biste vidjeli tko ih dostavlja u vašoj zemlji.

Kada znate dostavljača i njegov broj, njegovo vlastito praćenje ima lokalne pojedinosti, a njegova se pravila primjenjuju na pokušaje dostave, obavijesti i preuzimanje: pogledajte [propuštena dostava](guide:missed-delivery). Od 1. studenoga 2026. EU naplaćuje naknadu za obradu od 2 € po vrsti proizvoda za internetske narudžbe iz zemalja izvan Unije; plaća ju prodavač ili dostavljač i može ju prenijeti na vas pri naplati ili prije dostave. Za carine i druge naknade na robu iz Kine pogledajte [pošiljke zadržane na carini](guide:customs).

## DHLink pošiljka se ne ažurira, izgubljena je ili označena kao dostavljena ali nedostaje

**Nije pronađeno.** Provjerite broj u svojoj DHgate narudžbi i pokušajte s brojem za praćenje umjesto DHLink broja. Broj za zadnju dionicu ne pronalazi ništa na stranici DHLinka: provjerite ga kod tog dostavljača. Ako ste odabrali DHLink pomoću „Change“ za broj koji DHLink ne poznaje, Peek prikazuje „Waiting for DHLink“ i nastavlja provjeravati. Ako DHLink ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Zapela nakon leta ili carine.** Potražite „Last Leg No.“ i provjerite ga kod tog dostavljača, čija skeniranja mogu biti novija od DHLinkovih. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Dostavljena ali je nema, izgubljena ili kasni.** Pravila DHLinka za povrat novca i naknadu štete za problematične pošiljke pisana su za prodavače: prodavač potražuje od DHLinka, a vi rješavate stvar s prodavačem ili DHgateom. Isključuju ono što prouzroči kupac: kasnu dostavu jer pošiljka nije preuzeta ili potpisana, ili neuspjelo carinjenje jer kupac nije na vrijeme pomogao. Stoga ju preuzmite, brzo odgovorite na zahtjeve carine i rano obavijestite prodavača: može podnijeti zahtjev samo u roku od 90 dana od rezervacije pošiljke. Pogledajte [dostavljeno ali nije zaprimljeno](guide:delivered-not-received) i [izgubljene pošiljke](guide:lost-parcel).

## DHLink kontakt i korisnička podrška

Prema podacima od 4. studenoga 2026., stranica za kontakt DHLinka navodi jednu adresu korisničke podrške, dhlinkservice@dhlink.com, i obrazac za upit na platformi. Stranica ima i asistenta za čavrljanje, „AI 小飞“. Stranica za kontakt je na kineskom i ne navodi telefonski broj. Za svoju narudžbu najprije kontaktirajte prodavača putem DHgatea; za problem s dostavom u vašoj zemlji, dostavljača koji dostavlja.

## Pratite DHLink pošiljku pomoću Peeka

[Peek](/) odmah prepoznaje broj `YLUS` s 10 znamenki kao DHLink. DHLinkovi brojevi FC, XZG, QH, EYT i CYS samo su slaba podudaranja po samom obliku: svejedno ih zalijepite — Peek prati više od 4 500 dostavljača. Prikazuje „Checking tracking services…“, a zatim „DHLink has this parcel.“ kada DHLink poznaje broj; u suprotnom odaberite DHLink pomoću „Change“. Peek odmah prepoznaje broj `JXC` (JXC, dva slova, 10 znamenki i `YQ`) kao [Juxi Express](carrier:juxi-express), a budući da sustav praćenja DHLinka odgovara za neke pošiljke `JXCYI`, `JXCZO`, `JXCUS` i `JXCZI`, Peek nakon dodavanja pita i DHLink za svaki `JXC` broj: kada DHLink poznaje broj, Peek ga prati pod DHLinkom; u suprotnom ga prati kao Juxi Express. Broj China Posta (dva slova, 9 znamenki, CN) ide China Postu.

Peek čita DHLinkov sustav praćenja. Prikazuje status, povijest s mjestom svakog skeniranja i odredišnu zemlju te svako skeniranje navodi jednom. Skeniranja u Kini čitaju se po pekinškom vremenu, USPS-ova skeniranja po vremenu njihove američke savezne države, a retci Pactica, na liniji kroz Mađarsku, po budimpeštanskom vremenu; ostali zadržavaju vrijeme koje daje DHLink. DHLink ne daje vrijeme dostave, masu ni naziv usluge, a Peek odbacuje poštanske brojeve i reference narudžbi. Jedina procjena dostave mu je preneseno USPS-ovo skeniranje „Out for Delivery, Expected Delivery …“ čitano po vremenu njegove američke savezne države: dok je to skeniranje najnovije, Peek prikazuje vremenski prozor toga dana kada ga skeniranje navodi; skeniranje samo s najkasnijim vremenom ne dodaje procjenu, jer „Out for delivery“ već znači danas. Kada je „Last Leg No.“ broj GOFO-a (GFUS i 14 znamenki), SwiftX-a (SWX i 18 znamenki) ili DPD Switzerlanda (14 znamenki koje počinju s 060 ili 061), Peek prikazuje tog dostavljača i njegov broj, upita ga i prebacuje se na njega čim pokaže noviji napredak. Ostali brojevi zadnje dionice ostaju na DHLinkovoj povijesti.

Dok DHLinkov sustav praćenja odgovara, Peek provjerava do svakih 10 minuta s pošiljkom na zaslonu ili s uključenim upozorenjima ako se dostava očekuje danas. Od 6:00 po satu dostavljača na dan kada pošiljka krene na dostavu, provjere mogu ići svake 2 minute s pošiljkom na zaslonu ili s uključenim upozorenjima. Ako dostavljač navede vremenski prozor dostave, brže provjere počinju najranije pola sata prije njegova otvaranja. Inače su provjere svakih sat vremena. Kada odgovara samo servis za praćenje, Peek provjerava svakih sat vremena, svaka 3 sata čim je najnovije skeniranje staro jedan dan te do svakih 15 minuta na dan kada krene na dostavu dok imate pošiljku otvorenu ili uključene obavijesti. Čim prati pošiljku kod dostavljača koji ju dostavlja, Peek provjerava tempom tog dostavljača. Može vas obavijestiti pri svakom skeniranju, pri važnim koracima ili samo na dan dostave. Za provjere kod samog dostavljača, nakon dva dana bez novosti (12 sati dok pošiljka još pokazuje „Label created“ ili „Received by carrier“), Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Ne može umjesto vas kontaktirati DHLink, DHgate ni prodavača.

## Pitanja o DHLink praćenju

### Što je DHLink?

Prekogranična logistička platforma DHgatea koju vodi 驼飞侠科技（北京）有限公司 u Pekingu. Osnovan 2014., šalje narudžbe iz Kine i iz inozemnih skladišta vlastitim linijama i preko partnerskih dostavljača.

### Tko dostavlja moj DHLink paket?

Dostavljač u vašoj zemlji. Na linijama za SAD DHLink predaje pošiljke UPS-u, USPS-u ili FedExu, ili GOFO-u, SwiftX-u ili UniUniju; u Švicarskoj katkad DPD-u. Potražite „Last Leg No.“ na DHLinkovu rezultatu.

### Što znači „The goods have been delivered to UPS/USPS/Fedex“?

DHLink je predao pošiljku američkom dostavljaču. Još nije dostavljena vama: slijede skeniranja tog dostavljača.

:::sources
- [DHLink: O nama (关于我们)](https://www.dhlink.com/about/introduce) – osnovan 2014., prekogranična logistička platforma DHgatea, za DHgate i druge klijente
- [DHLink: Naslovna stranica (首页)](https://www.dhlink.com/) – izravna dostava iz Kine, inozemna skladišta, poveznica na praćenje narudžbi DHgatea
- [DHLink: Praćenje (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 brojeva, prihvaćeni brojevi, polja rezultata, DHLink No., Tracking No., Last Leg No., traka napretka, „There is no track for this waybill number“
- [DHLink: Kontakt (联系我们)](https://www.dhlink.com/about/connect) – e-adresa korisničke podrške, obrazac za upit, čavrljanje
- [DHLink: Ugovor o usluzi (服务协议)](https://www.dhlink.com/agreementPage/service) – operator 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (Pravila naknade štete DHLinka)](https://seller.dhgate.com/help/c7502/516002.html) – naknada za prodavače, vrste logistike, isključenja za kasnu dostavu i neuspjelo carinjenje uzrokovano od strane kupca, zahtjevi unutar 90 dana od logističke narudžbe
- [Revenue: Priopćenje za javnost o naknadi Unije za obradu](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € po vrsti proizvoda od 1. studenoga 2026., za robu kupljenu izvan EU-a, plaća prodavač ili dostavna tvrtka koja je može prenijeti pri naplati ili prije dostave
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva (YLUS odmah prepoznat; CYS na UniUni liniji za SAD; JXC prepoznat kao Juxi Express uz upit DHLinku), tekstovi skeniranja (Pacticovi retci podataka, čvorišta i linijskog prijevoza; retci linije za pakiranje u vreće, zračni tovarni list i let; UniUnijeva skeniranja čvorišta i tranzita; nalog linije za SAD; primitak i odlazak pogona za zadnju dionicu), partneri za zadnju dionicu, GOFO-ov sustav praćenja prihvaća DHLinkove FC brojeve, što Peek čita i prikazuje
:::
