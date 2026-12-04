---
title: XYL-Ships praćenje: NUDE i XLWL brojevi i statusi
description: Pratite XYL-Ships (FXYL) paket iz Kine: oblici brojeva NUDE i XLWL, značenje tranzitnih i dostavnih statusa, zastoji bez promjena i kome se obratiti.
slug: xyl-ships-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, također poznat kao FXYL) kineski je pružatelj prekogranične logistike s kvalifikacijama prodajnog agenta za zračni prijevoz priznatim od Uprave za civilno zrakoplovstvo Kine (CAAC) i IATA-e. Uz komercijalni zračni, pomorski, željeznički i cestovni teretni prijevoz, prevozi prekogranične pojedinačne male e-commerce pakete iz Kine prema međunarodnim odredištima te ih predaje lokalnim poštanskim ili kurirskim partnerima za završnu dostavu. Paket možete provjeriti putem opcije „Track Order“ na [xylships.com](https://xylships.com/), ili lijepljenjem broja za praćenje u gornje polje.

## Brojevi za praćenje XYL-Ships: formati NUDE i XLWL

Provjerite e-poruku internetske trgovine o otpremi ili stranicu povijesti narudžbi kako biste pronašli broj za praćenje. Mali paketi XYL-Ships obično imaju 16- ili 17-znakovni alfanumerički kod koji počinje s `NUDE`, `XLWL` ili `FXLP`, a završava na `EX`, `EXP` ili `DH`:

| Format (izmišljen) | Što je |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 znamenki i `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 znamenki i `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 znamenki i `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 znamenki i `DH`. |

Budući da su ovi kodovi specifični za XYL-Ships, ne preklapaju se s nacionalnim poštanskim barkodovima. Ako vam je trgovina umjesto toga dala međunarodni poštanski S10 kod (dva slova, devet znamenki i dva slova zemlje poput `CN`) ili kod određenog kurira, provjerite [formate brojeva za praćenje](guide:tracking-number-formats) da vidite kojem prijevozniku pripada.

## Što znače statusi praćenja XYL-Ships

XYL-Ships objavljuje svoje korake praćenja na engleskom jeziku, prateći paket od početnog sortiranja u Kini preko glavnog međunarodnog prijevoza do lokalnog distribucijskog partnera u odredišnoj zemlji:

| XYL-Ships navodi | Što znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships je zaprimio i skenirao paket u svom polaznom sortirnom centru. | „In transit“ |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Kreće se kroz polazna sortirna skladišta prije predaje na glavni prijevoz. | „In transit“ |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Predano međunarodnom prijevozniku glavne linije, napustilo Kinu i stiglo u prihvatni centar odredišne zemlje. | „In transit“ |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Let s paketom je poletio, a zatim sletio, prije carine. | „In transit“ |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Na graničnoj carini odredišne zemlje; uvozno carinjenje je u tijeku. | „At customs“ |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Carina zadržava ili pregledava paket i još ga nije oslobodila (prvi redak ponavlja se svaki dan dok je paket zadržan). | „At customs“ |
| `Customs clearance delayed: … in duties pending payment` | Carina zadržava paket dok se ne plate carinska davanja navedena u retku (iznos i njegova valuta). | „At customs“ |
| `Arriving at the local sorting warehouse` | U sortirnom skladištu odredišne zemlje, nakon uvoznog carinjenja. | „In transit“ |
| `Released and the package is being transferred`, `Package is being transferred locally` | Oslobođeno za ulazak u odredišnu zemlju i prelazi u lokalni domaći prijenos. | „In transit“ |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Preneseno u odjel za obradu lokalnog dostavnog partnera i poslano prema njegovom tranzitnom čvorištu. | „In transit“ |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sortirano u regionalnom tranzitnom čvorištu i prevezeno u vaš odredišni grad za lokalnu predaju. | „In transit“ |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Lokalni kurir za dostavu ima paket, ali dostavna ruta još nije počela. | „In transit“ |
| `Parcel currently being delivered` | Danas na dostavnoj ruti lokalnog kurira. | „Out for delivery“ |
| `Delivered` | Zabilježeno kao dostavljeno na vašem odredištu. | „Delivered“ |

Obratite pozornost na dva retka pri kraju putovanja koja se lako pogrešno protumače. `Arriving at the destination city, about to distribute to the post office` znači da se paket predaje lokalnoj poštanskoj ili partnerskoj mreži, a ne da vas već čeka na šalteru poštanskog ureda. Slično tome, `The courier has received this parcel for delivery and will set a delivery time shortly` i dalje ostaje u statusu „In transit“ jer dostavna ruta još nije krenula — pričekajte `Parcel currently being delivered` da biste očekivali dostavu tog dana.

## Kako funkcionira prekogranična dostava XYL-Ships

Na [xylships.com](https://xylships.com/), XYL-Ships predstavlja komercijalni zračni teretni prijevoz (uključujući domaći 6-satni i 12-satni premium zračni prijevoz te FBA konsolidaciju od vrata do vrata), konsolidaciju pomorskih kontejnera, željeznički i cestovni prijevoz, kao i prekograničnu obradu pojedinačnih malih e-commerce paketa — navodeći primjer korisnika pojedinačnih malih paketa s 99% dovršenosti unutar 20 dana.

**Lokalna završna dostava.** Kao što pokazuju vlastiti retci praćenja XYL-Ships, nakon što paket stigne u odredišnu zemlju predaje se lokalnom prijevozničkom partneru ili poštanskom uredu za konačnu dostavu.

**Pravila dostave i nedostajući podaci.** `xylships.com` ne objavljuje broj pokušaja dostave primatelju, pravila za paketomate, rokove čuvanja, jamstva trajanja tranzita niti rokove za reklamacije. Kada paket uđe u vašu zemlju, stvarni postupci na vratima (ostavljanje susjedu, na sigurnom mjestu ili dani čuvanja po obavijesti o preuzimanju) ovise o tome koji lokalni poštanski ili kurirski partner dovršava dostavu.

**Uvozne carine i carinjenje.** Budući da pošiljke XYL-Ships potječu iz Kine, paketi koji ulaze u EU, Ujedinjeno Kraljevstvo, SAD ili druge regije podliježu pravilima vaše zemlje o uvoznom PDV-u i carini. Za pošiljke koje ulaze u EU imajte na umu da se primjenjuje carina od €3 po vrsti proizvoda na pakete do €150 te naknada EU-a za obradu od €2 po vrsti proizvoda bez obzira na vrijednost. Pogledajte [paketi zadržani na carini](guide:customs) kako biste vidjeli kako odredišne carinske provjere utječu na dostavu.

## Paket XYL-Ships je zapeo, bez promjena ili nije primljen

Kada ste kupili proizvod u internetskoj trgovini poslan putem XYL-Ships, prodavatelj je vaš ugovorni partner i glavni kontakt za kašnjenja, povrat novca ili zamjenske narudžbe.

**Duga tišina tijekom tranzita.** Višednevne stanke česte su između `Departed from origin transportation center` i `Arrived at destination transportation center` dok paketi čekaju letove, carinjenje i ulazna skeniranja u odredišnoj zemlji. Pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Nema lokalnog broja za praćenje u Peeku.** Peek prati paket kroz lokalnog partnera pod vašim brojem `NUDE` ili `XLWL` i ne prikazuje zasebnu lokalnu referencu. Ako dostava ne uspije i trebate naziv ili broj lokalnog partnera, pitajte prodavatelja.

**Označeno `Delivered`, ali ga nigdje nema.** Najprije provjerite poštanski sandučić, ulaz, recepciju zgrade i susjede. Ako se i dalje ne pojavi, odmah to prijavite prodavatelju i zatražite dokaz o dostavi. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Oštećeno, izgubljeno ili vraćeno.** Sačuvajte fotografije oštećene ambalaže i odmah kontaktirajte trgovinu ili otvorite spor za zaštitu kupca kod pružatelja plaćanja ili na platformi prije isteka roka narudžbe. Pogledajte [oštećeni paket](guide:damaged-parcel), [izgubljeni paket](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontaktiranje XYL-Ships (i zašto najprije pitati prodavatelja)

`xylships.com` je poslovna špediterska stranica s minimalnim podacima za podršku potrošačima:

- **E-pošta:** `fzxyl9527@163.com` (jedini kontakt naveden u podnožju stranice [xylships.com](https://xylships.com/)).
- **Telefon, ulična adresa i portal za reklamacije:** nisu objavljeni na `xylships.com`.

Budući da XYL-Ships posluje s poslovnim pošiljateljima, a ne s pojedinačnim maloprodajnim primateljima, za nestale pakete, pogreške u adresi ili povrat novca najprije se obratite internetskoj trgovini ili platformi — trgovac ima izravan pristup svom teretnom računu i postupcima zaštite kupaca.

> S oprezom pristupite neočekivanim SMS-ovima ili e-porukama koje od vas traže da kliknete na poveznicu za plaćanje kako biste „otključali“ ili „ponovno zakazali“ paket XYL-Ships. Svako stvarno carinsko plaćanje potvrdite izravno kod poštanske službe ili carinske uprave svoje zemlje, nikada putem neprovjerene tekstualne poruke. Pogledajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts).

## Pratite paket XYL-Ships putem Peeka

[Peek](/) automatski i s visokom pouzdanošću prepoznaje brojeve za praćenje `NUDE` (`NUDE` + 10 znamenki + `EX`), `XLWL` (`XLWL` + 10 znamenki + `EX` ili `EXP`) i `FXLP` (`FXLP` + 10 znamenki + `DH`) kao XYL-Ships. Budući da XYL-Ships u Peeku ne koristi URL-ove za praćenje specifične za prijevoznika, zalijepite sam broj za praćenje umjesto poveznice; ako ikada trebate ručno odabrati prijevoznika, dodirnite „Change“ pri dodavanju ili „Change carrier“ na zaslonu paketa i odaberite XYL-Ships (pretraga za „FXYL“ također ga pronalazi).

Peek izravno čita JSON izvor praćenja XYL-Ships i prikazuje fazu („In transit“, „At customs“, „Out for delivery“ ili „Delivered“), engleske opise skeniranja XYL-Ships, lokaciju skeniranja kada je izvor uključuje te vremenske oznake s izričitim pomacima vremenskih zona (prikazane u vremenskoj zoni vašeg uređaja). Peek izostavlja adresu pošiljatelja i interne korisničke reference. Ne prikazuje očekivani datum, težinu, broj lokalnog prijevoznika ni fotografiju dostave. Dok je paket na putu, ruta na vašoj karti može završiti u mjestu primatelja; poveznice koje dijelite to ne prikazuju.

Dok imate paket otvoren u Peeku ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta; na dan kada XYL-Ships prikazuje `Parcel currently being delivered`, svake 2 minute od 6:00 prema satu najnovijeg skeniranja XYL-Ships, dok vlastiti sustav praćenja XYL-Ships odgovara. Inače Peek provjerava svaki sat. Nakon 12 sati samo sa statusom „Label created“ ili „Received by carrier“, ili dva dana bez novosti, provjerava svaki sat, a svakih 6 sati nakon sedam dana na „Label created“. Kada sustav praćenja XYL-Ships ne odgovara i Peek prati paket isključivo putem servisa za praćenje, provjerava svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan kada je paket na dostavi dok ga imate otvorenog ili su obavijesti uključene. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi.

Kada je najnovije skeniranje staro četiri dana, a paket je još uvijek u statusu „Label created“, „Received by carrier“ ili „In transit“, Peek ga označava danom tog skeniranja, primjerice „No tracking update since Mon 12 Oct“. Na stranici paketa tada piše „Parcels often go quiet on long flights, at customs or over a weekend.“. Nakon tri tjedna bez novog skeniranja piše „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“. Paket koji je još uvijek u statusu „Label created“ ne dobiva nijednu od tih dviju napomena: Peek piše „The sender hasn’t handed it to XYL-Ships yet.“.

Možete odabrati postavke obavijesti za „Every scan“, „Important steps“ ili „Delivery only“. Peek prati samo statuse i ne može navesti lokalnog prijevoznika niti kontaktirati XYL-Ships umjesto vas.

## Pitanja o praćenju XYL-Ships

### Što je XYL-Ships (FXYL)?

XYL-Ships International Logistics kineski je špediter i prekogranični e-commerce prijevoznik s kvalifikacijama zračnog agenta od CAAC-a i IATA-e. Trgovci ga koriste za prijevoz malih paketa iz Kine prije predaje lokalnim prijevoznicima u vašoj zemlji.

### Što znače brojevi za praćenje `NUDE...EX` i `XLWL...EX`?

Oba prefiksa su formati praćenja XYL-Ships: `NUDE` ili `XLWL` nakon kojih slijedi 10 znamenki i `EX` (ili `EXP` na nekim `XLWL` paketima). Zalijepite cijeli kod u Peek ili u polje Track Order na [xylships.com](https://xylships.com/).

### Zašto moje praćenje XYL-Ships kaže `about to distribute to the post office`?

To znači da je paket stigao u vaš odredišni grad i da se predaje lokalnom poštanskom ili dostavnom partneru za završnu dostavu. Pričekajte `Parcel currently being delivered` prije nego što očekujete dostavu tog dana.

### Tko dostavlja pakete XYL-Ships u mojoj zemlji?

XYL-Ships predaje pakete lokalnom prijevozničkom partneru ili poštanskoj službi nakon ulaska u odredišnu zemlju, a njegovi retci praćenja ne imenuju tog lokalnog prijevoznika; Peek ne prikazuje drugi broj za praćenje. Ako dostava ne uspije, pitajte prodavatelja za podatke lokalnog prijevoznika.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – kvalifikacije prodajnog agenta za zračni prijevoz CAAC i IATA, zračni, pomorski, željeznički, cestovni prijevoz i prekogranične usluge pojedinačnih malih paketa, unos Track Order i kontaktna e-pošta `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – prepoznavanje formata `NUDE`, `XLWL` i `FXLP`, pseudonim FXYL, integracija JSON praćenja, mapiranje engleskih statusa, izostavljena polja i ritam osvježavanja
:::
