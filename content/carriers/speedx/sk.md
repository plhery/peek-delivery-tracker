---
title: SpeedX sledovanie zásielky: stavy, pokusy o doručenie
description: Sledujte balík SpeedX v USA: ako vyzerá sledovacie číslo SPX, čo znamenajú stavy SpeedX, pokusy o doručenie, fotky a ako kontaktovať podporu.
slug: speedx-sledovanie-zasielky
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) je doručovacia spoločnosť poslednej míle, ktorá vozí online objednávky až k dverám v Spojených štátoch. Sledujte balík na [tracking.speedx.io](https://tracking.speedx.io/) alebo vložte jeho číslo do poľa vyššie. Číslo pochádza z obchodu, v ktorom ste objednali: SpeedX vytvorí štítok pre obchod, takže obchod ho má skôr, ako SpeedX dostane balík.

## Sledovacie číslo SpeedX: formát a kde ho nájsť

SpeedX uvádza, že všetky jeho čísla sa začínajú na `SPX`. V praxi je to SPX, tri písmená a potom 12 alebo 18 číslic. Tvary s vymyslenými znakmi:

| Tvar (vymyslený) | Čo to je |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 písmená a 12 číslic (18 znakov) |
| `SPXLGA482910573649182736` | SPX, 3 písmená a 18 číslic (24 znakov) |

Peek ignoruje malé písmená a medzery.

**Kde sa nachádza.** Hľadajte v e-maile obchodu o odoslaní alebo na stránke vašej objednávky. Ak ho neviete nájsť, SpeedX radí opýtať sa predajcu; sprievodca [ako nájsť sledovacie číslo](guide:find-tracking-number) uvádza ďalšie miesta, kde hľadať. SpeedX vám môže posielať aj SMS aktualizácie, keď je balík v rozvoze — prihlásite sa na ne na jeho webe.

**Podobné čísla.** `SPX` nasledované iba číslicami nezodpovedá ani jednému tvaru. Rovnako ani `SPXPH` a číslice: to je SPX Express na Filipínach, iná spoločnosť. Ak má číslo `SPX…` o číslicu viac alebo menej, porovnajte ho s e-mailom obchodu. Čísla SpeedX sa nikdy neprekrývajú s číslami [UniUni](carrier:uniuni), [GOFO](carrier:gofo) alebo [USPS](carrier:usps). Ak sa číslo stále nenájde, SpeedX odporúča overiť to u obchodníka: váš balík môže byť u inej doručovacej spoločnosti poslednej míle.

## Čo znamenajú sledovacie stavy SpeedX

Sledovacia stránka SpeedX je len v angličtine. Toto sú riadky, s ktorými sa balík zvyčajne stretne, v poradí.

| Stav SpeedX | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Label Created` | Obchod vytvoril štítok. SpeedX balík ešte nemá. | "Label created" |
| `Pickup Requested` | Obchod objednal u SpeedX vyzdvihnutie balíka. SpeedX ho ešte nemá. | "Label created" |
| `Parcel Picked Up` | Vodič SpeedX vyzdvihol balík z obchodu. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX ho má a triedi v prvom stredisku. | "In transit" |
| `In transit to destination facility` | Na ceste medzi strediskami SpeedX. | "In transit" |
| `Processing at Transit Facility` | Triedené v prestupnom stredisku po ceste. | "In transit" |
| `Arrival at Destination Facility` | Dorazilo do strediska, ktoré obsluhuje vašu oblasť. | "In transit" |
| `Processing at Designated Facility` | Triedené tam pre trasu vodiča. | "In transit" |
| `Out for Delivery` | Má ho vodič a dnes je na ceste k vám. | "Out for delivery" |
| `Attempted Delivery: No access` | Vodič sa nemohol dostať k vašim dverám: brána, bytový dom, stavebné práce alebo zlé počasie. | "Delivery attempted" |
| `Delivered` | Doručené. Stránka doplní, kde bol balík ponechaný, napríklad v podateľni, a fotku. | "Delivered" |
| `Waiting for collection from Parcelshop` | Po rozvoze bol balík odložený v parcelshope, kde na vás čaká na vyzdvihnutie. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Balík bol vyzdvihnutý z parcelshopu. | "Delivered" |
| `Parcel Void` | SpeedX označil problém s balíkom. Opýtajte sa obchodu. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Balík sa nenašiel v triediacom stredisku. Opýtajte sa obchodu. | "Needs attention" |
| `Parcel Disposal` | SpeedX nahlásil problém a nevysvetľuje ho. Opýtajte sa obchodu, čo bude ďalej. | "Needs attention" |

Kým sledovanie ukazuje iba `Shipping Label Created`, SpeedX balík nedostal: stále ho má obchod alebo jeho sklad.

Pokus môže uvádzať aj iné dôvody, napríklad `Attempted Delivery:Building Closed/Weekend/Holiday` pre zatvorenú firmu; Peek to takisto zobrazuje ako "Delivery attempted". Pod pokusom SpeedX pridáva poznámku o tom, čo bude nasledovať: `The package is undeliverable and schedule to redelivery` znamená, že vyjde znova, `The package is undeliverable and return to facility` že sa vracia do strediska. Peek poznámku zobrazuje za znením.

Keď je poslednou udalosťou problém (`Parcel Void`, `Parcel Disposal`, nenájdený balík), SpeedX ho zaradí do kategórie ako `Last Mile Intercept` alebo `Last Mile Undelivered`. SpeedX ich verejne nevysvetľuje: opýtajte sa obchodu.

## Doručenie SpeedX, pokus o doručenie a vyzdvihnutie

**Balíky zo zahraničia.** SpeedX doručuje aj objednávky odoslané zo zahraničia. Jeho cezhraničná služba ich vie prevziať vo veľkých amerických letiskových uzloch a precliť cez americkú colnicu vlastným colným zastupovaním pred zatriedením do svojej doručovacej siete. O clách a kto ich platí pozri [balíky zadržané na colnici](guide:customs).

**Víkendy.** SpeedX doručuje všade, kde pôsobí, v sobotu od 8:00 do 20:00 miestneho času a v niektorých oblastiach aj v nedeľu v rovnakých hodinách. Neponúka časové okná doručenia ani správu, keď je vodič nablízku.

**Podpis a fotka.** Väčšina balíkov SpeedX nevyžaduje podpis; tovar s vekovým obmedzením, ako je alkohol, môže vyžadovať dospelého vo veku 21 rokov alebo viac. Ak nie je nikto doma, vodič balík nechá a odfotí ho. Ak chcete fotku vidieť, sledujte balík na speedx.io a zadajte svoje doručovacie PSČ (ZIP kód).

**Pokyny a adresa.** SpeedX prijíma pokyny k doručeniu (kódy brán, kam balík položiť, otváracie hodiny, telefónne číslo) cez Miles, svojho chatbota, s vaším sledovacím číslom. Dostane ich aj vodič. S vodičom sa nemôžete rozprávať priamo. SpeedX vie zmeniť ulicu alebo číslo bytu, ak o tom vie včas; pre iné mesto, štát alebo ZIP kód sa obráťte na obchodníka.

**Zmeškané doručenie.** Ak bol zaznamenaný pokus a myslíte si, že sa nemal stať, skontrolujte adresu na webe obchodu a potom pošlite opravy alebo pokyny cez chat. SpeedX uvádza, že balík by potom mal byť doručený znova do 1 až 2 pracovných dní. SpeedX nezverejňuje, koľko pokusov robí ani ako dlho balík uchováva.

**Vyzdvihnutie.** SpeedX uvádza, že si balík nemôžete vyzdvihnúť v jeho strediskách: musí ho doručiť. Niektoré balíky napriek tomu po rozvoze skončia v parcelshope: vtedy história ukazuje `Waiting for collection from Parcelshop` a balík si vyzdvihnete tam.

## Balík SpeedX sa nehýbe, nebol doručený alebo sa stratil

**Nehýbe sa.** SpeedX vás žiada kontaktovať predajcu, ak sa stav nezmenil tri pracovné dni. Viac o [sledovaní, ktoré sa neaktualizuje](guide:tracking-not-updating).

**Doručené, ale nie je tam.** Samotný SpeedX uvádza, že balík je niekedy označený ako doručený skôr, než naozaj dorazí, alebo ponechaný na nečakanom mieste okolo nehnuteľnosti. Skontrolujte fotografiu z doručenia, potom prednú a zadnú verandu, podateľňu alebo schránku, garáž, bok domu a kryté miesta a opýtajte sa ostatných v domácnosti či budove. Oznámte to SpeedX cez Miles a potom kontaktujte obchodníka ohľadom ďalších krokov. Pozri tiež [doručené, ale nedostané](guide:delivered-not-received).

**Stratené, poškodené alebo chybná adresa.** SpeedX neprijíma reklamácie od príjemcov. Obráťte sa na obchodníka pre reklamáciu, vrátenie peňazí alebo náhradu s číslom objednávky, sledovacím číslom a prípadnými správami; pri poškodení môže obchodník požiadať o fotky. SpeedX na to nezverejňuje žiadnu lehotu.

**Vrátenie tovaru.** Po doručení ide vrátenie späť cez obchod, v ktorom ste nakúpili; SpeedX nezbiera balíky z vašej adresy. Ak ešte nebol doručený, môžete požiadať Miles o zastavenie doručenia a SpeedX môže balík vrátiť obchodníkovi.

## Zákaznícke číslo a chat SpeedX

Kanály SpeedX pre príjemcov v USA, ako sú uvedené na jeho [stránke podpory](https://speedx.io/customer-service-and-support/):

- **Chat:** Miles, chatbot SpeedX, každý deň od 8:00 do 20:00 ET. Otvorte sledovanie, zadajte svoje číslo a chat sa zobrazí v dolnom rohu obrazovky.
- **Telefón:** 1-949-667-6769, pondelok až piatok od 9:00 do 21:00 EST a cez víkendy od 11:00 do 20:00 EST. Tá istá stránka tiež hovorí, že SpeedX nemá telefónne číslo a odkazuje na Miles, takže rátajte s presmerovaním do chatu.
- **E-mail:** speedxops@speedx.io.

## Sledovanie balíkov SpeedX s Peekom

[Peek](/) okamžite označí SpeedX z čísla SPX ktoréhokoľvek z oboch tvarov, alebo z odkazu tracking.speedx.io s číslom v ňom.

Číta vlastnú sledovaciu stránku SpeedX a zobrazuje stav a každý sken s jeho mestom na mape v čase, keď ho SpeedX zaznamenal, plus čas doručenia a — keď ho stránka SpeedX uvádza — odhadovaný deň doručenia. Vynecháva fotografiu z doručenia, takže kvôli fotke sa pozrite na stránku SpeedX. Kým je balík na ceste, trasa na vašej vlastnej mape môže končiť vo vašom meste; zdieľané odkazy ju neukazujú. Keď SpeedX pridá poznámku o tom, kde balík nechal, riadok doručenia ju zachová tak, ako bola napísaná; na zdieľanom odkaze zobrazí iba "Delivered". Ostatné riadky sa zobrazujú tak, ako ich píše SpeedX, vrátane `Out for Delivery`. Neexistuje žiadne odovzdanie inému dopravcovi, ktoré by bolo treba sledovať.

Kým máte balík otvorený, alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút, alebo až každé 2 minúty od 6:00 miestneho času v deň, keď SpeedX naskenuje balík do rozvozu, kým odpovedá vlastné sledovanie SpeedX (iba cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň); inak každú hodinu. Môže vás upozorniť, keď sa zmení stav. Po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez noviniek pri stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Po štyroch dňoch bez nového skenu, kým balík ukazuje "Label created", "Received by carrier" alebo "In transit", Peek povie, že stíchol, a odkáže na stránku podpory SpeedX ("Get help from SpeedX"). Balík, ktorý stále ukazuje "Label created", také upozornenie nedostane: Peek povie "The sender hasn’t handed it to SpeedX yet." Ak stránka SpeedX neodpovedá, iné zdroje sledovania zriedkakedy majú balíky SpeedX, takže sa nemusí objaviť nič nové, kým neodpovie.

## Otázky o sledovaní SpeedX

### Je sledovanie SpeedX dôveryhodné?

Áno. SpeedX je značka spoločnosti Speed Xpress Inc., doručovacej firmy poslednej míle založenej v roku 2022 v New Yorku, ktorá doručuje pre internetové obchody po celých USA. Recenzenti spomínajú okrem iného balíky z Temu.

### Môžem si svoj balík SpeedX vyzdvihnúť?

Nie u SpeedX: nepovoľuje vyzdvihnutie zo svojich stredísk, takže musí balík doručiť. Ak však sledovanie zobrazuje `Waiting for collection from Parcelshop`, balík bol po rozvoze ponechaný v parcelshope a vyzdvihnete si ho tam.

### Ako dlho trvá doručenie cez SpeedX?

SpeedX nezverejňuje lehotu doručenia pre príjemcov. Odosielateľom predáva doručenie nasledujúci deň a do dvoch dní a každý odhadovaný dátum pochádza z obchodu, o čom SpeedX hovorí, že nemusí byť skutočný dátum.

### Prečo moje sledovacie číslo SpeedX nefunguje?

Sledovacia stránka SpeedX uvádza, že odosielateľ možno ešte neposlal údaje balíka, alebo je číslo nesprávne. SpeedX odporúča overiť číslo u obchodníka, pretože balík môže byť u inej doručovacej spoločnosti.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – predpona SPX, slovník, SMS, víkendy, podpis, fotky, pokyny, zmeny adresy, žiadne vyzdvihnutie, meškania, balíky označené ako doručené predčasne, reklamácie, vrátenie, telefón, e-mail, hodiny chatbota
- [SpeedX: Tracking](https://tracking.speedx.io/) – znenia stavov, poznámky, kategórie, hlásenie neznámeho čísla, len po anglicky
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – poskytovateľ poslednej míle, štítky vytvárané SpeedX, pokrytie amerických ZIP kódov, služby doručenia nasledujúci deň a do dvoch dní, fotky ako dôkaz doručenia
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – balíky zo zahraničia v amerických letiskových uzloch, colné zastupovanie, triedenie do siete SpeedX
- [SpeedX: About Us](https://speedx.io/about-us/) – založené v roku 2022 v New Yorku, americké mestá
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adresa v New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – recenzenti spomínajúci balíky z Temu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta zo SpeedX, čo zobrazuje pre každý stav a aké čísla rozpoznáva
:::
