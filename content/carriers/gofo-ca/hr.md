---
title: GOFO Canada praćenje: GFCA brojevi, statusi i kašnjenja
description: Pratite GOFO paket u Kanadi: kako izgleda GFCA broj, što znače GOFO skenovi u Peeku i što učiniti kad paket kasni, nije uručen ili nedostaje.
slug: gofo-canada-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada je kanadska mreža tvrtke GOFO, dostavljača paketa s mrežama u više zemalja, i koristi isti sustav praćenja kao GOFO u Sjedinjenim Američkim Državama. GOFO navodi da je njegova kanadska mreža aktivna u Torontu i Vancouveru, uz dodatnu pokrivenost u pripremi. Njegovi brojevi počinju s `GFCA`: pratite jedan na GOFO-ovoj kanadskoj stranici za praćenje, na gofo.com, ili ga zalijepite u polje iznad. Još nemate broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## Broj za praćenje GOFO Canada: kako izgleda

Peek svrstava broj pod GOFO Canada kada ima ovaj oblik, velikim ili malim slovima, s razmacima ili bez njih:

| Oblik (izmišljen) | Što je to |
| --- | --- |
| `GFCA48291736405829` | GFCA iza kojeg slijedi 14 znamenki, broj tovarnog lista GOFO Canada. Peek slovo O upisano odmah nakon GFCA čita kao nulu |

GOFO svakom paketu daje i broj za praćenje, koji ili ponavlja tovarni list `GFCA` ili je vlastita referenca trgovine. Peek prati isključivo tovarni list `GFCA`, pa je to broj koji treba zalijepiti.

**Brojevi koji izgledaju slično.** Ostale mreže GOFO-a imaju vlastite oblike. `GFUS` i 14 znamenki, `GF` i 13, `CR` i 12 ili `MGP` i 13 pripadaju [GOFO Expressu](carrier:gofo) u SAD-u; brojevi `GFFR` i `CIFR` pripadaju [GOFO Franceu](carrier:gofo-fr); brojevi `GFIT` i `CIIT` pripadaju [GOFO Italyju](carrier:gofo-it); brojevi `GFNL` i `GFES` pripadaju nizozemskoj i španjolskoj mreži GOFO-a. Nijedan od njih nije broj za GOFO Canada. Više o razlikovanju oblika: [formati brojeva za praćenje](guide:tracking-number-formats).

## Objašnjenje statusa praćenja GOFO Canada

GOFO Canada koristi kodove skeniranja GOFO US-a, a Peek ih čita prema istom mapiranju. Kanadski paket obično nailazi na ove skenove, redom:

| Sken GOFO-a | Korak u Peeku | Što to znači za vas |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Trgovina je izradila naljepnicu. GOFO još nema paket. |
| `Arrived at GOFO Regional Hub` | In transit | Stigao je u jedno od regionalnih čvorišta GOFO-a. |
| `Loaded on Vehicle` | In transit | Utovaren za vožnju između objekata GOFO-a, na putu prema dostavnoj stanici. |
| `Arrived at GOFO Delivery Station` | In transit | U stanici GOFO-a koja ga dostavlja. GOFO navodi da dostava obično slijedi unutar 1–2 kalendarska dana. |
| `Out for Delivery` | Out for delivery | Kod vozača. |
| `Delivered` | Delivered | Dostavljeno. |

Budući da se kodovi dijele, redak viđen na američkim paketima GOFO-a prikazuje se na isti način ako se pojavi na kanadskom. `Delivery Exception, Business Closed` je neuspjeli pokušaj, prikazan kao „Delivery attempted“; razlog iza zareza varira. `Label Cancelled` znači da je naljepnica poništena nakon izrade i da pod tim brojem ne dolazi nikakav paket; Peek to prikazuje kao „Needs attention“.

GOFO dodaje svoj telefon i e-poštu podrške u neke retke skeniranja; Peek izostavlja taj redak, kao i sama GOFO-ova stranica za praćenje. Sken dostave prikazuje se onako kako ga GOFO piše: `Delivered` zajedno sa svime što GOFO dodaje iza zareza.

## Paket GOFO Canada kasni, propušten je ili nedostaje

**Ne miče se.** Ako se prikazuje samo `Shipping Label Created`, GOFO još nema paket: trgovina ga tek treba predati, a od sljedećeg dana Peek kaže „The sender hasn’t handed it to GOFO Canada yet.“ Peek nastavlja provjeravati kod GOFO-a i ako prođu četiri dana bez novog skena nakon što GOFO primi paket, prije nego što krene na dostavu, stranica paketa u Peeku to navodi. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Propuštena dostava.** Neuspjeli pokušaj prikazuje se kao „Delivery attempted“, s razlogom GOFO-a u retku skena. GOFO navodi da paket koji je bio na dostavi obično dobiva novi pokušaj unutar 24 sata; kod problema s adresom, poput broja stana koji nedostaje, može se vratiti u lokalno skladište dok se adresa provjerava. Što slijedi ovisi o GOFO-u i trgovini: pogledajte [propuštene dostave](guide:missed-delivery) za ono što treba provjeriti. Ako vas SMS traži da platite za ponovnu dostavu GOFO paketa, pročitajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts) prije nego što na išta kliknete.

**Dostavljeno, ali nije primljeno.** Peek pokazuje kada je GOFO skenirao paket kao dostavljen, zajedno s pojedinostima koje GOFO dodaje u redak dostave, ali ne i GOFO-ovu fotografiju dostave. Sama GOFO-ova stranica za praćenje na gofo.com/ca/track prikazuje dokaz dostave, u većini slučajeva fotografiju mjesta gdje je paket ostavljen; traži ime primatelja upotrijebljeno za narudžbu. Najprije pogledajte oko svog doma: oko poštanskog sandučića ili zajedničkog prostora sa sandučićima te provjerite sa susjedom, ukućanima ili recepcijom odnosno osiguranjem zgrade. Ako ga i dalje nema, prijavite to GOFO-u (pogledajte kontakte u nastavku), po mogućnosti uz fotografiju vanjskog dijela kuće ili zgrade, i kontaktirajte trgovinu s brojem narudžbe i brojem `GFCA`. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Zakašnjelo ili izgubljeno.** Pitajte trgovinu koja ga je poslala: ona ima vašu narudžbu i podatke o slanju, a GOFO navodi da pošiljatelj može podnijeti upit GOFO-u umjesto vas. Pogledajte [izgubljene pakete](guide:lost-parcel) za ono što trebate pitati. Ako se paket vraća u trgovinu, pogledajte [vraćeno pošiljatelju](guide:returned-to-sender): GOFO navodi da se vraćeni paket ne može presresti, pa zatražite od trgovine zamjenu ili novu pošiljku.

Naručili ste s Temua ili Sheina? Pogledajte [narudžbe s Temua](guide:temu-orders) i [narudžbe sa Sheina](guide:shein-orders). Za uvozna davanja pogledajte [carinu](guide:customs).

## Korisnička podrška GOFO Canada

Za zakašnjelu, nestalu ili oštećenu narudžbu počnite od trgovine koja ju je poslala i držite pri ruci svoj broj `GFCA` i broj narudžbe. Vlastite kanadske stranice GOFO-a nalaze se na gofo.com.

Za problem s dostavom ili pitanje o praćenju GOFO navodi ove kanale na svojoj [kanadskoj stranici korisničke podrške](https://www.gofo.com/ca/customer-service):

- **E-pošta:** tracking@mail.gofo.com za praćenje i complaints@mail.gofo.com za pritužbe; u odgovorima na česta pitanja GOFO navodi i cs@mail.gofo.com
- **Telefon (linija za primatelje):** +1 (949) 688-6032, od ponedjeljka do petka 9:00 do 21:00, subotom i nedjeljom 11:00 do 19:00 (GOFO ne navodi vremensku zonu).
- **WhatsApp:** +1 (787) 469-5811, od ponedjeljka do petka 9:00 do 21:00, subotom i nedjeljom 11:00 do 20:00 po istočnom vremenu (Eastern Time).
- **Online:** obrazac za upit, koji traži broj tovarnog lista, i chat, oboje na istoj stranici.

## Pratite paket GOFO Canada s Peekom

[Peek](/) prepoznaje broj GOFO Canada po njegovu obliku: `GFCA` i 14 znamenki, velikim ili malim slovima, s razmacima ili bez njih. Radi i poveznica za praćenje GOFO Canada s gofo.com koja sadrži `searchID=` i broj. Peek prati isključivo tovarni list `GFCA`, a ne referencu trgovine.

Peek čita vlastito praćenje GOFO Canada: status, svaki sken s vremenom te gradom i pokrajinom koje GOFO navodi za njega, ta mjesta na karti, vrijeme dostave i odredišnu zemlju. Skenovi se pojavljuju onako kako ih GOFO piše, bez retka podrške. Peek prikazuje očekivani datum dostave GOFO-a dok paket ne krene na dostavu, ne bude dostavljen, vraćen ili na mjestu preuzimanja, te izostavlja fotografije dostave, koordinate i težinu.

Dok imate paket otvoren u Peeku ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 30 minuta, i kad je paket na dostavi (putem samih servisa za praćenje svakih sat vremena i svaka 3 sata nakon mirnog dana, dok paket ne krene na dostavu). Inače provjerava svakih sat vremena. Nakon neuspjele provjere čeka sat vremena, a ručno osvježavanje čeka jednako dugo. Nakon 12 sati s tek „Label created“ ili „Received by carrier“, ili dva dana bez novosti, provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi.

Kada je najnoviji sken star četiri dana, a paket je još na „Label created“, „Received by carrier“ ili „In transit“, Peek ga označava danom tog skena, primjerice „No tracking update since Mon 12 Oct“. Stranica paketa tada navodi „Parcels often go quiet on long flights, at customs or over a weekend.“ s poveznicom „Get help from GOFO Canada“ prema kanadskoj stranici korisničke podrške GOFO-a. Nakon tri tjedna bez novog skena navodi „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Paket koji prikazuje samo `Shipping Label Created` ne dobiva nijednu od tih bilješki: Peek kaže „The sender hasn’t handed it to GOFO Canada yet.“

Peek vas može obavještavati za „Every scan“, „Important steps“ ili „Delivery only“. Ne može zakazati ponovnu dostavu niti kontaktirati GOFO ili trgovinu umjesto vas.

## Pitanja o praćenju GOFO Canada

### Je li GOFO Canada legitimna tvrtka?

Corporations Canada navodi GOFO EXPRESS CANADA INC. kao aktivnu saveznu korporaciju, broj 1807362-7, sa sjedištem u Mississaugi u Ontariju. Pod Canada Business Corporations Act prešla je u srpnju 2026., nastavljena iz Ontarija. GOFO također ima mreže u SAD-u, Francuskoj, Italiji, Nizozemskoj i Španjolskoj, koje Peek prati zasebno.

### Što znači „Loaded on Vehicle“?

GOFO je utovario paket za put između dvaju svojih objekata, prije nego što stigne do dostavne stanice koja vam ga donosi. Sljedeći sken je obično `Arrived at GOFO Delivery Station`, a zatim `Out for Delivery`.

### Zašto moj GOFO broj za praćenje ne radi?

Najprije provjerite njegov oblik: broj GOFO Canada jest `GFCA` i 14 znamenki. Broj `GFUS`, `GFFR` ili `GFIT` pripada američkoj, francuskoj ili talijanskoj mreži GOFO-a, koju Peek prati pod njezinim imenom. Ako broj `GFCA` i dalje ništa ne pronalazi, provjerite ga prema e-poruci trgovine o slanju, a zatim pitajte trgovinu.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktivna savezna korporacija 1807362-7, nastavljena iz Ontarija pod CBCA-om 2026-07-08, sjedište u Mississaugi
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – oblik broja, poveznice, formulacije skenova i koraci zajednički s GOFO US-om, redak podrške, što Peek zadržava i izostavlja, MGP brojevi GOFO US-a, poveznica za pomoć GOFO Canada
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-pošta, linija za primatelje i radno vrijeme, WhatsApp, obrazac za upit i chat; dokaz dostave, gdje potražiti, novi pokušaj unutar 24 sata, 1–2 dana iz dostavne stanice, kašnjenja i gubici preko pošiljatelja, povrati se ne mogu presresti
- [GOFO Canada](https://www.gofo.com/ca) – aktivno u Torontu i Vancouveru, dodatna pokrivenost u pripremi
:::
