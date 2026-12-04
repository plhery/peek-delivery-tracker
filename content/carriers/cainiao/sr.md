---
title: Praćenje Cainiao pošiljke: brojevi, statusi i kontakt
description: Pratite Cainiao pošiljku sa AliExpressa: koji su brojevi Cainiaovi, šta znači svaki status, gde čeka nepreuzeta pošiljka i kome se javiti kada stane.
slug: cainiao-pracenje-posiljke
published: 2026-10-11
updated: 2026-11-17
---

Cainiao je logistička grupa Alibabe: šalje pošiljke u inostranstvo za prodavce na platformama kao što je AliExpress, a njen sajt za praćenje [global.cainiao.com](https://global.cainiao.com/) prati samo pošiljke Cainiaa i AliExpressa. Ukucajte broj tamo ili u polje iznad. Na AliExpressu se broj nalazi pod My Orders: pronađite porudžbinu i kliknite Tracking.

## Cainiao broj za praćenje: kako izgleda

Nijedna stranica Cainiaa ne navodi oblike LP, CNG, DOFR ili CNFR. Njen sajt prima samo slova i cifre, a sopstveni primer mu je broj poštanske pošiljke: dva slova, devet cifara, zatim HK. Oblici sa izmišljenim ciframa:

| Broj | Čiji je |
| --- | --- |
| `LP12345678901234` | LP i 14 cifara: verovatno Cainiao, mada ne sigurno. |
| `CNG12345678900000` | CNG i 14 cifara: Cainiao. |
| `DOFR1234567890123HD` | DOFR ili CNFR, 13 cifara, zatim HD: Cainiao. |
| `RR000000005CN` | [Broj poštanske pošiljke](guide:tracking-number-formats): sajt Cainiaa prati ovaj oblik, ali i pošta, ovde [China Post](carrier:china-post). |
| `YT1234567890123456` | Nije Cainiao, već [YunExpress](carrier:yunexpress). |

Praćenje Cainiaa odgovara i na druge oblike, kao što su AP i 14 cifara. Nijedna stranica Cainiaa ne navodi gde se broj pojavljuje van AliExpressa, niti pominje SMS poruke primaocima: pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number). Ako sajt ne prikazuje nikakvo praćenje, Cainiao vas moli da proverite da li je to zaista broj Cainiaa ili AliExpressa.

## Statusi praćenja Cainiaa: šta znače

Glavni redovi redosledom kojim pošiljka prolazi kroz njih:

| Cainiao navodi | Šta to znači za vas |
| --- | --- |
| `Shipment information received by warehouse electronically` | Skladište prodavca ima podatke o porudžbini. |
| `Warehouse packaging complete` | Skladište prodavca je zapakovalo porudžbinu; još je nema nijedan kurir. |
| `Received by logistics company` | Prvo skeniranje kurira. |
| `Export customs clearance complete` | Izvozno carinjenje je završeno; pošiljka je u tranzitu. |
| `Departed from departure country/region` | Napušta zemlju polaska. |
| `Import customs clearance started` | Na carini u vašoj zemlji ([šta se tamo dešava](guide:customs)). |
| `Received by local delivery company` | Predato kuriru koji će je isporučiti, ne vama. |
| `Out for delivery` | Na isporuci: poslednja deonica. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Pokušaj nije uspeo; razlog sledi posle prve rečenice. |
| `Arrived at pick-up point. Package available for collection.` | Čeka vas na tački preuzimanja. |
| `Package delivered` | Isporučeno vama ili ste je preuzeli. |

`Carrier update` je obaveštenje Cainiaa: pošiljka je u tranzitu. `Accepted for transportation by postal service` je poštanski partner koji preuzima pošiljku posle predaje, ne prvo skeniranje; `Delivery Carrier Accepted` znači da je ima lokalni kurir. Red tačke preuzimanja potpisuje tačka preuzimanja, ne vi; `Package delivered` sledi kada je preuzmete. `Processing delay at sorting center` je zastoj, ne kvar. `Delivery failed` zatvara isporuku posle njenih pokušaja. `Shipment cancelled` znači da je nalog prodavca za preuzimanje zatvoren pre bilo kakvog preuzimanja: pošiljka je otkazana i neće biti isporučena, a Peek prikazuje „Needs attention”. Za sopstvene statuse lokalnog kurira pogledajte [šta znače statusi praćenja](guide:tracking-statuses).

## Neuspešan pokušaj isporuke Cainiaa, tačke preuzimanja i paketomati

Cainiao navodi da lokalno isporučuje u devet zemalja i regiona ne imenujući ih, a na drugom mestu navodi Španiju, Francusku i Poljsku, gde ima sopstvene paketomate. Za Ujedinjeno Kraljevstvo, Irsku i SAD nijedna stranica Cainiaa ne navodi lokalnog kurira niti daje pravila o pokušajima isporuke. Posle predaje, dugme „View Contact Information” na stranici za praćenje prikazuje podatke lokalnog kurira kada ih Cainiao ima.

Cainiaovo obaveštenje `Tracking notice` navodi da ekonomska dostava „ne uključuje praćenje nakon što je paket predat kuriru zemlje ili regiona odredišta.” Za naziv tog kurira pitajte prodavca ili pogledajte [ko obično isporučuje pošiljke iz Kine](guide:tracking-from-china) u vašoj zemlji.

Cainiaov `Undelivered` pokriva odsustvo od kuće, adresu koju vozač nije uspeo da pronađe ili isporuku zakazanu za drugi termin ili odloženu na vaš zahtev; savetuje da od kurira zatražite ponovnu isporuku ili da preuzmete pošiljku. `Awaiting Collection` i `First Notification to recipient` takođe znače da vas čeka. Preuzmite je odmah, savetuje Cainiao, „inače bi mogla biti vraćena pošiljaocu.”

U Španiji, gde Cainiao ima sopstvenu mrežu i navodi kontakte [Ecoscootinga](carrier:ecoscooting) kao svoje, FAQ Ecoscootinga navodi da pokušava ponovo u roku od 3 radna dana od neuspelog pokušaja i čuva pošiljke na svojim tačkama preuzimanja ili u paketomatima 14 dana, šaljući PIN imejlom ili SMS-om.

## Praćenje Cainiaa se ne ažurira ili pošiljka nedostaje

**Još nema praćenja.** FAQ Cainiaa kaže da se praćenje obično pojavljuje u roku od 11 dana od slanja; ako se ništa nije promenilo posle 12 dana, možete kontaktirati prodavca. `Not Found` može da znači i pogrešan broj ili da kurir još nije uneo pošiljku.

**Zaglavljena posle dolaska u vašu zemlju.** FAQ Cainiaa kaže da zemlja odredišta obično nije poslala ažuriranja i predlaže da pitate lokalnu poštu. Pogrešna adresa ili broj telefona takođe mogu da je zadrže; na carini Cainiao primaocima poručuje da kontaktiraju carinu. Za duge pauze pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Veoma kasni ili je izgubljena.** Cainiao vas moli da sačekate do najkasnijeg obećanog datuma isporuke. Posle toga, za porudžbinu sa AliExpressa, idite na Customer Service (pod Help) ili Disputes&Reports na AliExpressu. Nijedan obrazac za reklamacije Cainiaa za primaoce nije pronađen: povraćaji novca idu preko AliExpressa ili prodavca.

**Isporučena ali je nema.** Cainiao savetuje da kontaktirate pošiljaoca ili kurira. Za pošiljke sa AliExpressa njegova stranica može da pita „Did you receive it?” i vodi ka Help Centeru. Više u [isporučeno, ali nije primljeno](guide:delivered-not-received).

**Vraćena.** `Unclaimed` i `Storage term expired` znače da je niko nije preuzeo na vreme, `Unsuccessful delivery` nejasnu adresu ili broj telefona. Pitajte prodavca šta sledi.

## Korisnička podrška i kontakt broj Cainiaa

Prema podacima od 9. oktobra 2026., engleska stranica za kontakt Cainiaa ne navodi nijedan broj telefona. Navodi:

- **Imejl**: cainiaoglobalcs@service.cainiao.com, kao „Customer Service”, bez navođenja kome je namenjena.
- **Porudžbine sa AliExpressa**: link ka korisničkoj podršci AliExpressa, čiji Help Center nudi „Online Service” označen kao 24/7.

Brojevi na kineskom sajtu služe Kini i trgovcima. Počnite od prodavca ili AliExpressa, zatim od kurira navedenog u praćenju.

U Španiji FAQ Ecoscootinga navodi +34 912 15 93 69, besplatnu liniju +34 800 00 03 69 i customersupport@ecoscooting.com (radnim danima 9:00–18:00, vikendom 9:00–13:00); sajt za trgovce Cainiao España daje prvi broj, imejl i isto radno vreme. U Portugalu Ecoscooting navodi +351 300 609 006.

## Pratite Cainiao pošiljku pomoću Peeka

[Peek](/) prikazuje ove pošiljke kao „AliExpress / Cainiao”. Odmah prepoznaje brojeve DOFR, CNFR, CNG i AP; za brojeve LP i druge reference Cainiaa kao što su CNUSUP, CNBR ili CNMEX pita Cainiao među verovatnim kuririma. Sami uneti brojevi poštanskih pošiljaka idu pošti, osim onih koji se završavaju na TY, MI, XX ili GO, za koje pita i Cainiao. Za ostale brojeve poštanskih pošiljaka nalepite link sa global.cainiao.com sa `mailNoList=`, koji stiže do Cainiaa bez obzira na broj. Ne prepoznaje linkove sa track.cainiao.com niti porudžbina sa AliExpressa.

AliExpress vam ponekad daje sopstveni broj kurira koji isporučuje, kao što je SDA broj za pošiljku u Italiju, dok Cainiao još uvek ima pošiljku. Za neke od tih oblika Peek pita Cainiao pored tog kurira. Ako ga poznaju oba, pošiljka ostaje pod AliExpress / Cainiao, a skeniranja kurira koji isporučuje pridružuju se istoriji čim prijavi pošiljku.

Dok imate pošiljku otvorenu ili na dan njene isporuke sa uključenim obaveštenjima, proverava do svakih 30 minuta, čak i kada je pošiljka na isporuci (sat vremena posle neuspele provere); inače na svakih sat vremena. Ručno osvežavanje čeka isto toliko. Stavlja svako skeniranje na mapu i može da vas obavesti o svakom skeniranju, samo o važnim koracima ili „Delivery only”. Kada drugi kurir preuzme isporuku, Peek prati tempo kurira koji isporučuje pošiljku. Posle dva dana bez vesti (12 sati dok pošiljka još pokazuje „Label created” ili „Received by carrier”) Peek proverava na svakih sat vremena, a svakih 6 sati posle sedam dana bez vesti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, istoriju, mesto skeniranja kada ga Cainiao navodi, očekivanu isporuku kao raspon dana kada je data, vreme isporuke i broj lokalnog kurira kada ga Cainiao objavi. Ne može umesto vas da kontaktira Cainiao niti da podnese reklamaciju.

## Pitanja o praćenju Cainiaa

### Gde je moj Cainiao paket?

Najnoviji red praćenja daje njegovu fazu, a grad samo kada ga skeniranje imenuje. Posle `Received by local delivery company` ima ga kurir u vašoj zemlji; ako se ekonomsko praćenje tamo zaustavi, pitajte prodavca koji je to.

### Da li je Cainiao pouzdan?

Cainiao je logistička grupa Alibabe, osnovana 2013. sa sedištem u Hangdžouu, Kina. AliExpress upućuje svoje kupce na sajt za praćenje Cainiaa.

### Koliko dugo traje isporuka preko Cainiaa?

Zavisi od opcije slanja. Obećanja Cainiaa prodavcima, ne datum za vašu porudžbinu: Premium traje 5 do 10 kalendarskih dana do zemalja visoke potražnje kao što su Španija, Holandija, Ujedinjeno Kraljevstvo i Belgija; Standard 10 do 18 dana do ključnih zemalja (najbrže 7 posle preuzimanja za Ujedinjeno Kraljevstvo, Francusku ili Nemačku); Economy 20 do 45.

### Koliko dugo Cainiao čuva pakete?

Cainiao ne daje broj dana i savetuje da pošiljku preuzmete odmah. U Španiji FAQ Ecoscootinga navodi 14 dana na svojim tačkama preuzimanja i u paketomatima.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – samo Cainiao i AliExpress, primer broja
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – slova i cifre
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statusi, rok preuzimanja
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – kašnjenja, carina, povraćaji, sporovi
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – obaveštenje o ekonomskoj dostavi, dugme za kontakt
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013., devet zemalja
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Španija, Francuska, Poljska, paketomati
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – rokovi isporuke
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – imejl, link AliExpressa
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kineski brojevi
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – sopstvena mreža u Španiji, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – španske i portugalske linije, 3 dana, 14 dana
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek prikazuje, `Shipment cancelled` za zatvoreni nalog za preuzimanje
:::
