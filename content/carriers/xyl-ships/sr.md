---
title: XYL-Ships praćenje: NUDE i XLWL brojevi i statusi
description: Pratite XYL-Ships (FXYL) paket iz Kine: oblici brojeva NUDE i XLWL, značenje statusa u tranzitu i pri dostavi, pauze bez promena i kome se obratiti.
slug: xyl-ships-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, poznat i kao FXYL) je kineski pružalac prekogranične logistike sa kvalifikacijama prodajnog agenta za avio-transport priznatim od strane Uprave za civilno vazduhoplovstvo Kine (CAAC) i IATA-e. Pored komercijalnog avio, pomorskog, železničkog i drumskog prevoza tereta, prevozi prekogranične pojedinačne male e-commerce pakete iz Kine do međunarodnih odredišta i predaje ih lokalnim poštanskim ili kurirskim partnerima za završnu dostavu. Paket možete proveriti putem opcije „Track Order” na [xylships.com](https://xylships.com/), ili nalepljivanjem broja za praćenje u gornje polje.

## Brojevi za praćenje XYL-Ships: formati NUDE i XLWL

Proverite imejl internet prodavnice o slanju ili stranicu istorije porudžbina da pronađete broj za praćenje. Mali paketi XYL-Ships obično imaju 16- ili 17-znakovni alfanumerički kod koji počinje sa `NUDE`, `XLWL` ili `FXLP` i završava se na `EX`, `EXP` ili `DH`:

| Format (izmišljen) | Šta je |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 cifara i `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 cifara i `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 cifara i `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 cifara i `DH`. |

Pošto su ovi kodovi specifični za XYL-Ships, ne poklapaju se sa nacionalnim poštanskim barkodovima. Ako vam je prodavnica umesto toga dala međunarodni poštanski S10 kod (dva slova, devet cifara i dva slova zemlje poput `CN`) ili kod određenog kurira, pogledajte [formate brojeva za praćenje](guide:tracking-number-formats) da vidite kom prevozniku pripada.

## Šta znače statusi praćenja XYL-Ships

XYL-Ships objavljuje svoje korake praćenja na engleskom jeziku, prateći paket od početnog sortiranja u Kini preko glavnog međunarodnog prevoza do lokalnog distributivnog partnera u odredišnoj zemlji:

| XYL-Ships navodi | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships je primio i skenirao paket u svom polaznom sortirnom centru. | „In transit” |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Kreće se kroz polazna sortirna skladišta pre predaje na glavni prevoz. | „In transit” |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Predato međunarodnom prevozniku glavne linije, napustilo Kinu i stiglo u prihvatni centar odredišne zemlje. | „In transit” |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Let s paketom je poleteo, a zatim sleteo, pre carine. | „In transit” |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Na graničnoj carini odredišne zemlje; uvozno carinjenje je u toku. | „At customs” |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Carina zadržava ili pregleda paket i još ga nije oslobodila (prvi red se ponavlja svakog dana dok je paket zadržan). | „At customs” |
| `Customs clearance delayed: … in duties pending payment` | Carina zadržava paket dok se ne plate dažbine navedene u redu (iznos i njegova valuta). | „At customs” |
| `Arriving at the local sorting warehouse` | U sortirnom skladištu odredišne zemlje, nakon uvoznog carinjenja. | „In transit” |
| `Released and the package is being transferred`, `Package is being transferred locally` | Oslobođeno za ulazak u odredišnu zemlju i prelazi u lokalni domaći prenos. | „In transit” |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Preneto odeljenju za obradu lokalnog dostavnog partnera i poslato prema njegovom tranzitnom čvorištu. | „In transit” |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sortirano u regionalnom tranzitnom čvorištu i prevezeno u vaš odredišni grad radi lokalne predaje. | „In transit” |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Lokalni kurir za dostavu ima paket, ali dostavna ruta još nije počela. | „In transit” |
| `Parcel currently being delivered` | Danas na dostavnoj ruti lokalnog kurira. | „Out for delivery” |
| `Delivered` | Zabeleženo kao dostavljeno na vašem odredištu. | „Delivered” |

Obratite pažnju na dva reda pri kraju putovanja koja se lako pogrešno protumače. `Arriving at the destination city, about to distribute to the post office` znači da se paket predaje lokalnoj poštanskoj ili partnerskoj mreži, a ne da vas već čeka na šalteru pošte. Slično tome, `The courier has received this parcel for delivery and will set a delivery time shortly` i dalje stoji u statusu „In transit” jer dostavna ruta još nije krenula — sačekajte `Parcel currently being delivered` da biste očekivali dostavu tog dana.

## Kako funkcioniše prekogranična dostava XYL-Ships

Na [xylships.com](https://xylships.com/), XYL-Ships predstavlja komercijalni avio-prevoz tereta (uključujući domaći 6-časovni i 12-časovni premijum avio-prevoz i FBA konsolidaciju od vrata do vrata), konsolidaciju pomorskih kontejnera, železnički i drumski prevoz, kao i prekograničnu obradu pojedinačnih malih e-commerce paketa — navodeći primer klijenta za pojedinačne male pakete sa 99% realizacije u roku od 20 dana.

**Lokalna završna dostava.** Kao što pokazuju sopstveni redovi praćenja XYL-Ships, kada paket stigne u odredišnu zemlju, predaje se lokalnom prevozničkom partneru ili pošti za konačnu dostavu.

**Pravila dostave i podaci koji nedostaju.** `xylships.com` ne objavljuje broj pokušaja dostave primaocu, pravila za paketomate, rokove čuvanja, garancije trajanja tranzita niti rokove za reklamacije. Kada paket uđe u vašu zemlju, stvarni postupci na vratima (ostavljanje komšiji, na bezbednom mestu ili dani čuvanja po obaveštenju za preuzimanje) zavise od lokalnog poštanskog ili kurirskog partnera koji završava dostavu.

**Uvozne carine i carinjenje.** Pošto pošiljke XYL-Ships potiču iz Kine, paketi koji ulaze u EU, Ujedinjeno Kraljevstvo, SAD ili druge regione podležu pravilima vaše zemlje za uvozni PDV i carinu. Za pošiljke koje ulaze u EU imajte na umu da se primenjuje carina od €3 po vrsti proizvoda za pakete do €150 i naknada EU za obradu od €2 po vrsti proizvoda bez obzira na vrednost. Pogledajte [paketi zadržani na carini](guide:customs) kako biste videli kako odredišne carinske provere utiču na dostavu.

## Paket XYL-Ships je zastao, bez promena ili nije primljen

Kada ste kupili proizvod u internet prodavnici poslat preko XYL-Ships, prodavac je vaš ugovorni partner i glavni kontakt za kašnjenja, povraćaj novca ili zamenske porudžbine.

**Duga tišina tokom tranzita.** Višednevni prekidi su česti između `Departed from origin transportation center` i `Arrived at destination transportation center` dok paketi čekaju letove, carinjenje i ulazna skeniranja u odredišnoj zemlji. Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Nema lokalnog broja za praćenje u Peeku.** Peek prati paket preko lokalnog partnera pod vašim brojem `NUDE` ili `XLWL` i ne prikazuje zasebnu lokalnu referencu. Ako dostava ne uspe i trebaju vam naziv ili broj lokalnog partnera, pitajte prodavca.

**Označeno `Delivered`, ali ga nigde nema.** Najpre proverite poštansko sanduče, ulaz, recepciju zgrade i komšije. Ako se i dalje ne pojavi, odmah obavestite prodavca i zatražite dokaz o dostavi. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Oštećeno, izgubljeno ili vraćeno.** Sačuvajte fotografije oštećene ambalaže i odmah kontaktirajte prodavnicu, ili pokrenite spor za zaštitu kupca kod pružaoca plaćanja ili na platformi pre isteka roka porudžbine. Pogledajte [oštećeni paket](guide:damaged-parcel), [izgubljeni paket](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontaktiranje XYL-Ships (i zašto prvo pitati prodavca)

`xylships.com` je poslovni špediterski sajt sa minimalnim podacima za podršku potrošačima:

- **Imejl:** `fzxyl9527@163.com` (jedini kontakt naveden u podnožju sajta [xylships.com](https://xylships.com/)).
- **Telefon, ulična adresa i portal za reklamacije:** nisu objavljeni na `xylships.com`.

Pošto XYL-Ships sarađuje sa poslovnim pošiljaocima, a ne sa pojedinačnim maloprodajnim primaocima, za nestale pakete, greške u adresi ili povraćaj novca prvo se obratite internet prodavnici ili platformi — trgovac ima direktan pristup svom teretnom nalogu i procesima zaštite kupaca.

> Sa sumnjom postupajte prema neočekivanim SMS porukama ili imejlovima koji od vas traže da kliknete na link za plaćanje da biste „otključali” ili „ponovo zakazali” XYL-Ships paket. Svako stvarno carinsko plaćanje potvrdite direktno kod poštanske službe ili carinske uprave svoje zemlje, nikada putem neproverene tekstualne poruke. Pogledajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts).

## Pratite paket XYL-Ships putem Peeka

[Peek](/) automatski i sa visokom pouzdanošću prepoznaje brojeve za praćenje `NUDE` (`NUDE` + 10 cifara + `EX`), `XLWL` (`XLWL` + 10 cifara + `EX` ili `EXP`) i `FXLP` (`FXLP` + 10 cifara + `DH`) kao XYL-Ships. Pošto XYL-Ships u Peeku ne koristi URL adrese za praćenje specifične za prevoznika, nalepite sam broj za praćenje umesto linka; ako ikada treba ručno da izaberete prevoznika, dodirnite „Change” pri dodavanju ili „Change carrier” na ekranu paketa i izaberite XYL-Ships (pretraga „FXYL” ga takođe nalazi).

Peek direktno čita JSON izvor praćenja XYL-Ships i prikazuje fazu („In transit”, „At customs”, „Out for delivery” ili „Delivered”), engleske opise skeniranja XYL-Ships, lokaciju skeniranja kada je izvor sadrži i vremenske oznake sa izričitim pomacima vremenskih zona (prikazane u vremenskoj zoni vašeg uređaja). Peek izostavlja adresu pošiljaoca i interne korisničke reference. Ne prikazuje očekivani datum, težinu, broj lokalnog prevoznika ni fotografiju dostave. Dok je paket na putu, ruta na vašoj mapi može da se završi u mestu primaoca; linkovi koje delite to ne prikazuju.

Dok vam je paket otvoren u Peeku, ili na dan njegove dostave uz uključena obaveštenja, Peek proverava do svakih 10 minuta; na dan kada XYL-Ships prikazuje `Parcel currently being delivered`, na svake 2 minute od 6.00 po satu najnovijeg skeniranja XYL-Ships, dok sopstveni sistem praćenja XYL-Ships odgovara. Inače Peek proverava na svaki sat. Posle 12 sati samo sa statusom „Label created” ili „Received by carrier”, ili dva dana bez novosti, proverava na svaki sat, a svakih 6 sati posle sedam dana na „Label created”. Kada sistem praćenja XYL-Ships ne odgovara i Peek prati paket samo preko servisa za praćenje, proverava na svaki sat, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan kada je paket na dostavi dok ga imate otvorenog ili su obaveštenja uključena. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi.

Kada je najnovije skeniranje staro četiri dana, a paket je još uvek u statusu „Label created”, „Received by carrier” ili „In transit”, Peek ga označava danom tog skeniranja, kao što je „No tracking update since Mon 12 Oct”. Na stranici paketa tada piše „Parcels often go quiet on long flights, at customs or over a weekend.”. Posle tri nedelje bez novog skeniranja piše „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.”. Paket koji je još uvek u statusu „Label created” ne dobija nijednu od te dve napomene: Peek piše „The sender hasn’t handed it to XYL-Ships yet.”.

Možete izabrati podešavanja obaveštenja za „Every scan”, „Important steps” ili „Delivery only”. Peek prati samo statuse i ne može da imenuje lokalnog prevoznika niti da kontaktira XYL-Ships umesto vas.

## Pitanja o praćenju XYL-Ships

### Šta je XYL-Ships (FXYL)?

XYL-Ships International Logistics je kineski špediter i prekogranični e-commerce prevoznik sa kvalifikacijama avio-agenta od CAAC-a i IATA-e. Trgovci ga koriste za prevoz malih paketa iz Kine pre predaje lokalnim prevoznicima u vašoj zemlji.

### Šta znače brojevi za praćenje `NUDE...EX` i `XLWL...EX`?

Oba prefiksa su formati praćenja XYL-Ships: `NUDE` ili `XLWL` praćeni sa 10 cifara i `EX` (ili `EXP` na pojedinim `XLWL` paketima). Nalepite ceo kod u Peek ili u polje Track Order na [xylships.com](https://xylships.com/).

### Zašto moje praćenje XYL-Ships kaže `about to distribute to the post office`?

To znači da je paket stigao u vaš odredišni grad i da se predaje lokalnom poštanskom ili dostavnom partneru za završnu dostavu. Sačekajte `Parcel currently being delivered` pre nego što očekujete dostavu tog dana.

### Ko dostavlja pakete XYL-Ships u mojoj zemlji?

XYL-Ships prenosi pakete lokalnom prevozničkom partneru ili poštanskoj službi nakon prijema u odredišnoj zemlji, a njegovi redovi praćenja ne navode tog lokalnog prevoznika; Peek ne prikazuje drugi broj za praćenje. Ako dostava ne uspe, pitajte prodavca za podatke lokalnog prevoznika.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – kvalifikacije prodajnog agenta za avio-transport CAAC i IATA, avio, pomorski, železnički, drumski prevoz i prekogranične usluge pojedinačnih malih paketa, unos Track Order i kontakt imejl `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – prepoznavanje formata `NUDE`, `XLWL` i `FXLP`, pseudonim FXYL, integracija JSON praćenja, mapiranje engleskih statusa, izostavljena polja i ritam osvežavanja
:::
