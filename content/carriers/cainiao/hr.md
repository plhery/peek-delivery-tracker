---
title: Praćenje Cainiao pošiljke: brojevi, statusi i kontakt
description: Pratite Cainiao pošiljku s AliExpressa: koji su brojevi Cainiaovi, što znači svaki status, gdje čeka nepreuzeta pošiljka i kome se javiti kada zapne.
slug: cainiao-pracenje-posiljke
published: 2026-10-11
updated: 2026-11-17
---

Cainiao je logistička grupa Alibabe: šalje pošiljke u inozemstvo za prodavače na platformama kao što je AliExpress, a njezina stranica za praćenje [global.cainiao.com](https://global.cainiao.com/) prati samo pošiljke Cainiaa i AliExpressa. Upišite broj ondje ili u polje iznad. Na AliExpressu se broj nalazi pod My Orders: pronađite narudžbu i kliknite Tracking.

## Cainiao broj za praćenje: kako izgleda

Nijedna stranica Cainiaa ne navodi oblike LP, CNG, DOFR ili CNFR. Njegova stranica prima samo slova i znamenke, a vlastiti mu je primjer broj poštanske pošiljke: dva slova, devet znamenki, zatim HK. Oblici s izmišljenim znamenkama:

| Broj | Čiji je |
| --- | --- |
| `LP12345678901234` | LP i 14 znamenki: vjerojatno Cainiao, iako nije sigurno. |
| `CNG12345678900000` | CNG i 14 znamenki: Cainiao. |
| `DOFR1234567890123HD` | DOFR ili CNFR, 13 znamenki, zatim HD: Cainiao. |
| `RR000000005CN` | [Broj poštanske pošiljke](guide:tracking-number-formats): stranica Cainiaa prati taj oblik, ali i pošta, ovdje [China Post](carrier:china-post). |
| `YT1234567890123456` | Nije Cainiao, nego [YunExpress](carrier:yunexpress). |

Praćenje Cainiaa odgovara i na druge oblike, primjerice AP i 14 znamenki. Nijedna stranica Cainiaa ne navodi gdje se broj pojavljuje izvan AliExpressa, niti spominje SMS-ove primateljima: pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number). Ako stranica ne prikazuje praćenje, Cainiao vas moli da provjerite radi li se doista o broju Cainiaa ili AliExpressa.

## Statusi praćenja Cainiaa: što znače

Glavni retci redoslijedom kojim pošiljka prolazi kroz njih:

| Cainiao navodi | Što to znači za vas |
| --- | --- |
| `Shipment information received by warehouse electronically` | Skladište prodavača ima podatke o narudžbi. |
| `Warehouse packaging complete` | Skladište prodavača zapakiralo je narudžbu; još ju nema nijedan dostavljač. |
| `Received by logistics company` | Prvo skeniranje dostavljača. |
| `Export customs clearance complete` | Izvozno carinjenje je završeno; pošiljka je u tranzitu. |
| `Departed from departure country/region` | Napušta zemlju polazišta. |
| `Import customs clearance started` | Na carini u vašoj zemlji ([što se ondje događa](guide:customs)). |
| `Received by local delivery company` | Predano dostavljaču koji će ju dostaviti, ne vama. |
| `Out for delivery` | Na dostavi: zadnja dionica. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Pokušaj nije uspio; razlog slijedi nakon prve rečenice. |
| `Arrived at pick-up point. Package available for collection.` | Čeka vas na mjestu preuzimanja. |
| `Package delivered` | Dostavljeno vama ili ste ju preuzeli. |

`Carrier update` je obavijest Cainiaa: pošiljka je u tranzitu. `Accepted for transportation by postal service` znači da poštanski partner preuzima pošiljku nakon predaje, ne prvo skeniranje; `Delivery Carrier Accepted` znači da ju ima lokalni dostavljač. Redak mjesta preuzimanja potpisuje mjesto preuzimanja, ne vi; `Package delivered` slijedi kada ju preuzmete. `Processing delay at sorting center` je zastoj, ne kvar. `Delivery failed` zaključuje dostavu nakon njezinih pokušaja. `Shipment cancelled` znači da je nalog prodavača za preuzimanje zatvoren prije bilo kakvog preuzimanja: pošiljka je otkazana i neće biti dostavljena, a Peek prikazuje „Needs attention“. Za vlastite statuse lokalnog dostavljača pogledajte [što znače statusi praćenja](guide:tracking-statuses).

## Neuspjeli pokušaj dostave Cainiaa, mjesta preuzimanja i paketomati

Cainiao navodi da lokalno dostavlja u devet zemalja i regija bez njihova nabrajanja, a drugdje navodi Španjolsku, Francusku i Poljsku, gdje ima vlastite paketomate. Za Ujedinjeno Kraljevstvo, Irsku i SAD nijedna stranica Cainiaa ne navodi lokalnog dostavljača niti daje pravila o pokušajima dostave. Nakon predaje gumb „View Contact Information“ na stranici za praćenje prikazuje podatke lokalnog dostavljača kada ih Cainiao ima.

Cainiaova obavijest `Tracking notice` navodi da ekonomska dostava „ne uključuje praćenje nakon što je paket predan dostavljaču u odredišnoj zemlji ili regiji.“ Za naziv tog dostavljača pitajte prodavača ili pogledajte [tko obično dostavlja pošiljke iz Kine](guide:tracking-from-china) u vašoj zemlji.

Cainiaov `Undelivered` obuhvaća to da nikoga nema kod kuće, adresu koju vozač nije pronašao ili dostavu prebačenu ili odgođenu na vaš zahtjev; savjetuje da od dostavljača zatražite ponovnu dostavu ili da preuzmete pošiljku. `Awaiting Collection` i `First Notification to recipient` također znače da vas čeka. Preuzmite ju odmah, savjetuje Cainiao, „inače bi mogla biti vraćena pošiljatelju.“

U Španjolskoj, gdje Cainiao ima vlastitu mrežu i navodi kontakte [Ecoscootinga](carrier:ecoscooting) kao svoje, FAQ Ecoscootinga kaže da ponovno pokušava unutar 3 radna dana od neuspjelog pokušaja te čuva pošiljke na svojim mjestima preuzimanja ili u paketomatima 14 dana, šaljući PIN e-poštom ili SMS-om.

## Praćenje Cainiaa se ne ažurira ili pošiljka nedostaje

**Još nema praćenja.** FAQ Cainiaa kaže da se praćenje obično pojavljuje unutar 11 dana od slanja; ako se ništa nije promijenilo nakon 12 dana, možete kontaktirati prodavača. `Not Found` može značiti i pogrešan broj ili da dostavljač još nije unio pošiljku.

**Zapela nakon dolaska u vašu zemlju.** FAQ Cainiaa kaže da odredišna zemlja obično nije poslala ažuriranja te predlaže da pitate lokalni poštanski ured. Pogrešna adresa ili telefonski broj također ju mogu zadržati; na carini Cainiao primateljima kaže da kontaktiraju carinu. Za duge stanke pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Jako kasni ili je izgubljena.** Cainiao vas moli da pričekate do najkasnijeg obećanog datuma dostave. Nakon toga, za narudžbu s AliExpressa, idite na Customer Service (pod Help) ili Disputes&Reports na AliExpressu. Nije pronađen nijedan obrazac pritužbe Cainiaa za primatelje: povrati novca idu preko AliExpressa ili prodavača.

**Dostavljena ali je nema.** Cainiao savjetuje da kontaktirate pošiljatelja ili dostavljača. Za pošiljke s AliExpressa njegova stranica može pitati „Did you receive it?“ i povezati na Help Center. Više u [dostavljeno ali nije zaprimljeno](guide:delivered-not-received).

**Vraćena.** `Unclaimed` i `Storage term expired` znače da ju nitko nije preuzeo na vrijeme, `Unsuccessful delivery` nejasnu adresu ili telefonski broj. Pitajte prodavača što slijedi.

## Korisnička podrška i kontakt broj Cainiaa

Prema podacima od 9. listopada 2026., engleska stranica za kontakt Cainiaa ne navodi nijedan telefonski broj. Navodi:

- **E-pošta**: cainiaoglobalcs@service.cainiao.com, kao „Customer Service“, bez navođenja kome je namijenjena.
- **Narudžbe s AliExpressa**: poveznica na korisničku podršku AliExpressa, čiji Help Center nudi „Online Service“ s oznakom 24/7.

Brojevi na kineskoj stranici služe Kini i trgovcima. Počnite od prodavača ili AliExpressa, a zatim od dostavljača navedenog u praćenju.

U Španjolskoj FAQ Ecoscootinga navodi +34 912 15 93 69, besplatnu liniju +34 800 00 03 69 i customersupport@ecoscooting.com (radnim danima 9:00–18:00, vikendom 9:00–13:00); stranica za trgovce Cainiao España daje prvi broj, e-poštu i isto radno vrijeme. U Portugalu Ecoscooting navodi +351 300 609 006.

## Pratite Cainiao pošiljku pomoću Peeka

[Peek](/) prikazuje ove pošiljke kao „AliExpress / Cainiao“. Odmah prepoznaje brojeve DOFR, CNFR, CNG i AP; za brojeve LP i druge reference Cainiaa kao što su CNUSUP, CNBR ili CNMEX pita Cainiao među vjerojatnim dostavljačima. Sami upisani brojevi poštanskih pošiljaka idu pošti, osim onih koji završavaju na TY, MI, XX ili GO, za koje pita i Cainiao. Za ostale brojeve poštanskih pošiljaka zalijepite poveznicu s global.cainiao.com s `mailNoList=`, koja doseže Cainiao bez obzira na broj. Ne prepoznaje poveznice s track.cainiao.com ni narudžbi s AliExpressa.

AliExpress vam ponekad daje vlastiti broj dostavljača koji dostavlja, primjerice SDA broj za pošiljku u Italiju, dok Cainiao još ima pošiljku. Za neke od tih oblika Peek pita Cainiao uz tog dostavljača. Ako ga poznaju oba, pošiljka ostaje pod AliExpress / Cainiao, a skeniranja dostavljača koji dostavlja dodaju se u povijest čim prijavi pošiljku.

Dok imate pošiljku otvorenu ili na dan njezine dostave s uključenim obavijestima, provjerava do svakih 30 minuta, čak i kada je pošiljka na dostavi (sat vremena nakon neuspjele provjere); inače svakih sat vremena. Ručno osvježavanje čeka jednako dugo. Stavlja svako skeniranje na kartu i može vas obavijestiti o svakom skeniranju, samo o važnim koracima ili „Delivery only“. Kada drugi dostavljač preuzme dostavu, Peek prati tempo dostavljača koji dostavlja pošiljku. Nakon dva dana bez novosti (12 sati dok pošiljka još pokazuje „Label created“ ili „Received by carrier“) Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, povijest, mjesto skeniranja kada ga Cainiao navodi, očekivanu dostavu kao raspon dana kada je dana, vrijeme dostave i broj lokalnog dostavljača kada ga Cainiao objavi. Ne može umjesto vas kontaktirati Cainiao ni podnijeti reklamaciju.

## Pitanja o Cainiao praćenju

### Gdje je moj Cainiao paket?

Najnoviji redak praćenja pokazuje njegovu fazu, a grad samo kada ga skeniranje imenuje. Nakon `Received by local delivery company` ima ga dostavljač u vašoj zemlji; ako se ekonomsko praćenje ondje zaustavi, pitajte prodavača koji je to.

### Je li Cainiao pouzdan?

Cainiao je logistička grupa Alibabe, osnovana 2013. sa sjedištem u Hangzhouu u Kini. AliExpress svoje kupce upućuje na Cainiaovu stranicu za praćenje.

### Koliko dugo traje dostava Cainiaom?

Ovisi o opciji dostave. Cainiaova obećanja prodavačima, ne datum za vašu narudžbu: Premium traje 5 do 10 kalendarskih dana u zemlje velike potražnje kao što su Španjolska, Nizozemska, Ujedinjeno Kraljevstvo i Belgija; Standard 10 do 18 dana u ključne zemlje (najbrže 7 nakon preuzimanja u Ujedinjeno Kraljevstvo, Francusku ili Njemačku); Economy 20 do 45.

### Koliko dugo Cainiao čuva pakete?

Cainiao ne navodi broj dana i savjetuje da pošiljku preuzmete odmah. U Španjolskoj FAQ Ecoscootinga navodi 14 dana na svojim mjestima preuzimanja i u paketomatima.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – samo Cainiao i AliExpress, primjer broja
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – slova i znamenke
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statusi, rok preuzimanja
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – kašnjenja, carina, povrati, sporovi
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – obavijest o ekonomskoj dostavi, gumb za kontakt
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013., devet zemalja
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Španjolska, Francuska, Poljska, paketomati
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – rokovi dostave
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-pošta, poveznica AliExpressa
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kineski brojevi
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – vlastita mreža u Španjolskoj, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – španjolske i portugalske linije, 3 dana, 14 dana
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek prikazuje, `Shipment cancelled` za zatvoreni nalog za preuzimanje
:::
