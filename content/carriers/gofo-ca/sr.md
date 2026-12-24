---
title: GOFO Canada praćenje: GFCA brojevi, statusi i kašnjenja
description: Pratite GOFO paket u Kanadi: kako izgleda GFCA broj, šta znače GOFO skeniranja u Peeku i šta raditi ako paket kasni, nije uručen ili nestane.
slug: gofo-canada-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada je kanadska mreža kompanije GOFO, prevoznika paketa sa mrežama u više zemalja, i koristi isti sistem praćenja kao GOFO u Sjedinjenim Američkim Državama. GOFO navodi da je njegova kanadska mreža aktivna u Torontu i Vankuveru, dok je šira pokrivenost u pripremi. Njegovi brojevi počinju sa `GFCA`: pratite jedan na kanadskoj stranici za praćenje GOFO na gofo.com ili ga nalepite u polje iznad. Još nemate broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## Broj za praćenje GOFO Canada: kako izgleda

Peek svrstava broj pod GOFO Canada kada ima ovaj oblik, velikim ili malim slovima, sa razmacima ili bez njih:

| Oblik (izmišljen) | Šta je to |
| --- | --- |
| `GFCA48291736405829` | GFCA i 14 cifara, broj tovarnog lista GOFO Canada. Peek slovo O ukucano odmah posle GFCA čita kao nulu |

GOFO svakom paketu daje i broj za praćenje, koji ili ponavlja tovarni list `GFCA` ili je sopstvena referenca prodavnice. Peek prati isključivo tovarni list `GFCA`, pa je to broj koji treba nalepiti.

**Brojevi koji izgledaju slično.** Ostale mreže GOFO imaju svoje oblike. `GFUS` i 14 cifara, `GF` i 13, `CR` i 12 ili `MGP` i 13 pripadaju [GOFO Expressu](carrier:gofo) u SAD; brojevi `GFFR` i `CIFR` pripadaju [GOFO Franceu](carrier:gofo-fr); brojevi `GFIT` i `CIIT` pripadaju [GOFO Italyju](carrier:gofo-it); brojevi `GFNL` i `GFES` pripadaju holandskoj i španskoj mreži GOFO. Nijedan od njih nije broj za GOFO Canada. Više o razlikovanju oblika: [formati brojeva za praćenje](guide:tracking-number-formats).

## Objašnjenje statusa praćenja GOFO Canada

GOFO Canada koristi kodove skeniranja GOFO US, a Peek ih čita po istom mapiranju. Kanadski paket obično dobija ova skeniranja, redom:

| Skeniranje GOFO | Korak u Peeku | Šta to znači za vas |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Prodavnica je napravila nalepnicu. GOFO još nema paket. |
| `Arrived at GOFO Regional Hub` | In transit | Stigao je u jedno od regionalnih čvorišta GOFO. |
| `Loaded on Vehicle` | In transit | Utovaren za vožnju između objekata GOFO, na putu ka dostavnoj stanici. |
| `Arrived at GOFO Delivery Station` | In transit | U stanici GOFO koja ga dostavlja. GOFO navodi da dostava obično sledi u roku od 1–2 kalendarska dana. |
| `Out for Delivery` | Out for delivery | Kod vozača. |
| `Delivered` | Delivered | Dostavljeno. |

Pošto se kodovi dele, red koji se viđa na američkim paketima GOFO prikazuje se na isti način ako se pojavi na kanadskom. `Delivery Exception, Business Closed` je neuspeo pokušaj, prikazan kao „Delivery attempted”; razlog posle zareza se menja. `Label Cancelled` znači da je nalepnica poništena nakon kreiranja i da nijedan paket ne stiže pod tim brojem; Peek to prikazuje kao „Needs attention”.

GOFO dodaje svoj telefon i imejl podrške u neke redove skeniranja; Peek izostavlja taj red, kao što čini i sama GOFO stranica za praćenje. Skeniranje dostave prikazuje se onako kako ga GOFO piše: `Delivered` zajedno sa svime što GOFO dodaje posle zareza.

## Paket GOFO Canada kasni, propušten je ili nedostaje

**Ne pomera se.** Ako se prikazuje samo `Shipping Label Created`, GOFO još nema paket: prodavnica tek treba da ga preda, a od sledećeg dana Peek prikazuje „The sender hasn’t handed it to GOFO Canada yet.” Peek nastavlja da proverava kod GOFO i ako prođu četiri dana bez novog skeniranja nakon što GOFO dobije paket, pre nego što krene na dostavu, stranica paketa u Peeku to navodi. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Propuštena dostava.** Neuspeo pokušaj prikazuje se kao „Delivery attempted” sa razlogom GOFO u redu skeniranja. GOFO navodi da paket koji je bio na dostavi obično dobija novi pokušaj u roku od 24 sata; kod problema sa adresom, poput broja stana koji nedostaje, može da se vrati u lokalno skladište dok se adresa proverava. Šta se dešava dalje zavisi od GOFO i prodavnice: pogledajte [propuštene dostave](guide:missed-delivery) da biste znali šta da proverite. Ako vam SMS traži da platite za ponovnu dostavu GOFO paketa, pročitajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts) pre nego što na bilo šta kliknete.

**Dostavljeno, ali nije primljeno.** Peek pokazuje kada je GOFO skenirao paket kao dostavljen, zajedno sa detaljima koje GOFO dodaje u red dostave, ali ne i GOFO fotografiju dostave. Sama GOFO stranica za praćenje na gofo.com/ca/track prikazuje dokaz o dostavi, u većini slučajeva fotografiju mesta gde je paket ostavljen; traži ime primaoca korišćeno za porudžbinu. Najpre pogledajte oko svog doma: oko poštanskog sandučeta ili zajedničkog dela sa sandučićima, i proverite sa komšijom, ukućanima ili portirom odnosno obezbeđenjem zgrade. Ako ga i dalje nema, prijavite to GOFO (pogledajte kontakte ispod), po mogućnosti uz fotografiju spoljašnjosti kuće ili zgrade, i kontaktirajte prodavnicu sa brojem porudžbine i brojem `GFCA`. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Kasni ili je izgubljeno.** Pitajte prodavnicu koja ga je poslala: ona ima vašu porudžbinu i podatke o slanju, a GOFO navodi da pošiljalac može da podnese upit GOFO umesto vas. Šta da pitate pogledajte u [izgubljeni paketi](guide:lost-parcel). Ako se paket vraća prodavnici, pogledajte [vraćeno pošiljaocu](guide:returned-to-sender): GOFO navodi da vraćeni paket ne može da se presretne, pa zatražite od prodavnice zamenu ili novu pošiljku.

Naručili ste sa Temua ili Sheina? Pogledajte [porudžbine sa Temua](guide:temu-orders) i [porudžbine sa Sheina](guide:shein-orders). Za uvozne dažbine pogledajte [carinu](guide:customs).

## Korisnička podrška GOFO Canada

Za zakasnelu, nestalu ili oštećenu porudžbinu počnite od prodavnice koja ju je poslala i držite pri ruci svoj `GFCA` broj i broj porudžbine. Sopstvene kanadske stranice GOFO nalaze se na gofo.com.

Za problem sa dostavom ili pitanje o praćenju GOFO navodi ove kanale na svojoj [kanadskoj stranici korisničke podrške](https://www.gofo.com/ca/customer-service):

- **Imejl:** tracking@mail.gofo.com za praćenje i complaints@mail.gofo.com za žalbe; u odgovorima na pitanja GOFO navodi i cs@mail.gofo.com
- **Telefon (linija za primaoce):** +1 (949) 688-6032, od ponedeljka do petka od 9:00 do 21:00, subotom i nedeljom od 11:00 do 19:00 (GOFO ne navodi vremensku zonu).
- **WhatsApp:** +1 (787) 469-5811, od ponedeljka do petka od 9:00 do 21:00, subotom i nedeljom od 11:00 do 20:00 po istočnom vremenu (Eastern Time).
- **Onlajn:** obrazac za upit, koji traži broj tovarnog lista, i čet, oba na istoj stranici.

## Pratite paket GOFO Canada pomoću Peeka

[Peek](/) prepoznaje broj GOFO Canada po njegovom obliku: `GFCA` i 14 cifara, velikim ili malim slovima, sa razmacima ili bez njih. Radi i link za praćenje GOFO Canada sa gofo.com koji sadrži `searchID=` i broj. Peek prati samo tovarni list `GFCA`, ne i referencu prodavnice.

Peek čita sopstveno praćenje GOFO Canada: status, svako skeniranje sa vremenom i gradom i provincijom koje GOFO daje za njega, ta mesta na mapi, vreme dostave i zemlju odredišta. Skeniranja se prikazuju onako kako ih GOFO piše, bez reda podrške. Peek prikazuje očekivani datum dostave GOFO dok paket ne krene na dostavu, ne bude dostavljen, vraćen ili na mestu za preuzimanje, i izostavlja fotografije dostave, koordinate i težinu.

Dok vam je paket otvoren u Peeku ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 30 minuta, i kad je paket na dostavi (samo preko servisa za praćenje svakog sata i na svaka 3 sata posle mirnog dana, dok paket ne krene na dostavu). Inače proverava svakog sata. Posle neuspele provere čeka sat vremena, a ručno osvežavanje čeka isto toliko. Posle 12 sati sa samo „Label created” ili „Received by carrier”, ili dva dana bez novosti, proverava svakog sata, a na svakih 6 sati posle sedam dana na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi.

Kada je najnovije skeniranje staro četiri dana, a paket je još uvek na „Label created”, „Received by carrier” ili „In transit”, Peek ga označava danom tog skeniranja, kao što je „No tracking update since Mon 12 Oct”. Stranica paketa tada prikazuje „Parcels often go quiet on long flights, at customs or over a weekend.” sa linkom „Get help from GOFO Canada” ka kanadskoj stranici korisničke podrške GOFO. Posle tri nedelje bez novog skeniranja prikazuje „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.” Paket koji prikazuje samo `Shipping Label Created` ne dobija nijednu od ovih napomena: Peek prikazuje „The sender hasn’t handed it to GOFO Canada yet.”

Peek može da vas obaveštava o „Every scan”, „Important steps” ili „Delivery only”. Ne može da zakaže ponovnu dostavu niti da kontaktira GOFO ili prodavnicu umesto vas.

## Pitanja o praćenju GOFO Canada

### Da li je GOFO Canada legitiman?

Corporations Canada navodi GOFO EXPRESS CANADA INC. kao aktivnu saveznu korporaciju, broj 1807362-7, sa registrovanim sedištem u Misisagi u Ontariju. Pod Canada Business Corporations Act prešla je u julu 2026. godine, nastavljena iz Ontarija. GOFO ima mreže i u SAD, Francuskoj, Italiji, Holandiji i Španiji, koje Peek prati odvojeno.

### Šta znači „Loaded on Vehicle”?

GOFO je utovario paket za put između dva svoja objekta, pre nego što stigne u dostavnu stanicu koja vam ga donosi. Sledeće skeniranje je obično `Arrived at GOFO Delivery Station`, zatim `Out for Delivery`.

### Zašto moj GOFO broj za praćenje ne radi?

Prvo proverite njegov oblik: broj GOFO Canada je `GFCA` i 14 cifara. Broj `GFUS`, `GFFR` ili `GFIT` pripada američkoj, francuskoj ili italijanskoj mreži GOFO, koju Peek prati pod njenim nazivom. Ako broj `GFCA` i dalje ništa ne pronalazi, uporedite ga sa imejlom prodavnice o slanju, pa pitajte prodavnicu.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktivna savezna korporacija 1807362-7, nastavljena iz Ontarija pod CBCA 2026-07-08, registrovano sedište u Misisagi
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – oblik broja, linkovi, formulacije skeniranja i koraci zajednički sa GOFO US, red podrške, šta Peek zadržava i izostavlja, MGP brojevi GOFO US, link za pomoć GOFO Canada
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – imejl, linija za primaoce i radno vreme, WhatsApp, obrazac za upit i čet; dokaz o dostavi, gde pogledati, novi pokušaj u roku od 24 sata, 1–2 dana iz dostavne stanice, kašnjenja i gubici preko pošiljaoca, povraćaji ne mogu da se presretnu
- [GOFO Canada](https://www.gofo.com/ca) – aktivno u Torontu i Vankuveru, šira pokrivenost u pripremi
:::
