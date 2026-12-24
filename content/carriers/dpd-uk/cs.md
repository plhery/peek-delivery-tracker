---
title: DPD UK sledování: stavy, výdejny Pickup a kontakt
description: Sledujte zásilku DPD UK podle čísla balíku nebo oznámení: význam stavů, hodinová okna Predict, 6 000+ výdejen Pickup a 0121 275 0500.
slug: dpd-uk-sledovani-zasilek
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (součást Geopost a skupiny La Poste) doručuje zásilky po celém Spojeném království pro internetové obchody. Sledujte svou zásilku na [sledovací stránce DPD](https://track.dpd.co.uk/) pomocí čísla balíku (pozorovaná mají 14 číslic, mnohá začínají na `1550` nebo `1597`) nebo čísla z lístku „sorry we missed you“ a PSČ, případně vložte číslo balíku do pole výše. V den doručení posílá DPD Predict jednohodinové doručovací okno přes SMS a e-mail a umožňuje zásilku přesměrovat k sousedovi, na bezpečné místo nebo do jedné z více než 6 000 výdejen DPD Pickup.

## Kde najdu své sledovací číslo DPD?

Číslo má obchod, který zásilku poslal. Můžete také klepnout na odkaz v e-mailu nebo SMS od DPD. Pokud řidič nechal lístek „sorry we missed you“, číslo je vedle čárového kódu a sledovací stránka DPD přijímá i číslo z tohoto lístku. Ztratili jste ho? Viz [jak najít sledovací číslo](guide:find-tracking-number).

Vlastní stránky DPD formát čísla nepopisují. Čísla balíků viděná ve sledování DPD UK mají 14 číslic a mnohá začínají na `1550` nebo `1597`; stránka DPD za nimi může vypsat kontrolní znak.

| Číslo (smyšlené) | Co to je |
| --- | --- |
| `15501234567890` | Číslo balíku DPD UK: 14 číslic začínajících na `1550` (nebo `1597`). |
| `15501234567890Q` | Totéž číslo s kontrolním znakem DPD na konci. |
| `19999999999980` | Jakýchkoli jiných 14 číslic: může jít o DPD UK, jinou zemi DPD nebo jiného dopravce. |

Jiné země DPD také používají 14 číslic, stejně jako [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR a BRT, takže samotné číslice nedokazují, kdo má Vaši zásilku. Zprávy od DPD ano: jeho SMS nyní chodí od „DPD UK“ (nebo „DPD Local“ či „DPDgroup UK“) s názvem obchodu v textu. DPD Local je sesterská značka DPD. V Irsku jdou zásilky přes [DPD Ireland](carrier:dpd-ie), které má vlastní čísla.

## Vysvětlení sledovacích stavů DPD

Sledování DPD UK je pouze v angličtině. Toto jsou řádky, které většina zásilek zobrazuje, v pořadí:

| DPD uvádí | Co to pro Vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Obchod objednal doručení. DPD zásilku ještě nemá. | „Label created“ |
| `We've received your order details, and we're expecting your parcel shortly` | Štítek je objednaný a DPD očekává, že odesílatel odevzdá balík v DPD Pickup Shopu. | „Label created“ |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Balík byl odevzdán v DPD Pickup Shopu. | „Received by carrier“ |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD ho vyzvedlo a veze ho do depa nebo směrem k Vám. | „In transit“; řádek o depu zobrazí „Received by carrier“, pokud mu nepředcházelo podání v Pickup Shopu |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | V depu DPD, kde se třídí. | „In transit“ |
| `Your parcel is at our depot ready for delivery` | V depu, připraveno na doručovací trasu. Později tentýž řádek zní `Your parcel is at our depot`. | „In transit“ |
| `A notification has been sent to advise you when the delivery will take place` | DPD Vám poslalo SMS nebo e-mail se dnem doručení nebo jednohodinovým oknem. | Předchozí stav zůstává |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Zvolili jste jiný den doručení, někdy i s hodinou. Den a hodina se liší. | Předchozí stav zůstává |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Dnes na doručení, s hodinou očekávaného příjezdu, pokud ji DPD uvádí. Časy se liší. | „Out for delivery“ |
| `As requested, your parcel will now be left in your selected safe place` | Zvolili jste (nebo máte nastaveno v aplikaci DPD) bezpečné místo a řidič ho tam nechá. | Předchozí stav zůstává |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Řidič nemohl doručit a vrátí se v den, který DPD uvádí; den se liší. Řádek DPD uvádí i jméno řidiče, které Peek vynechává. | „Delivery attempted“ |
| `Your parcel has been delivered` | Doručeno. Nadpis doplňuje čas a den. | „Delivered“ |
| `Your parcel is waiting for you at home (left in safe place)` | Doručeno a ponecháno na Vašem bezpečném místě. | „Delivered“ |
| `Your delivery has been cancelled` | Odesílatel doručení zrušil. DPD Vás žádá kontaktovat uvedený obchod. | „Needs attention“ |

`We have X-rayed your parcel as part of our normal security procedures` je rutinní kontrola: nic nemusíte dělat („In transit“ v aplikaci Peek). U zásilky, kterou DPD UK posílá do zahraničí, znamená řádek `Your parcel has left our sortation facility and is on it's onwards journey` (pravopis DPD), že opustila Spojené království, a historie pak nese řádky doručujícího partnera: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` a `Duties and Taxes paid` („At customs“ v aplikaci Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery“) a `The parcel has been delivered` („Delivered“). Řádky bez fáze v závorce se zobrazují jako „In transit“.

## Možnosti doručení DPD, výdejny Pickup a zmeškaná doručení

**Predict.** DPD posílá jednohodinové okno doručení přes SMS a e-mail. Přichází v den doručení poté, co řidič naloží dodávku, obvykle do 12:00. Živá mapa ho pak zúží na 15minutové okno. Samotný slot změnit nelze.

**Změna doručení.** Večer předem a v den doručení Vám SMS, e-mail nebo aplikace DPD umožní vybrat jiný den, souseda, bezpečné místo nebo DPD Pickup Shop, případně připlatit za doručení před 10:30 nebo před 12:00, odpoledne, či v sobotu nebo neděli. Pokud odesílatel požadoval podpis, některé z těchto možností se nenabízejí. Chcete-li zásilku poslat na [jinou adresu](guide:change-delivery-address), kontaktujte obchod.

**Nebyli jste doma.** DPD automaticky zkusí souseda. Jeho podmínky definují souseda jako někoho, kdo bydlí nebo pracuje do 50 metrů chůze. Předem můžete určit preferovaného souseda nebo bezpečné místo. Jinak řidič zanechá lístek a pomocí referenčního čísla a PSČ si můžete vybrat nové datum, bezpečné místo, souseda nebo Pickup Shop. Stránky DPD neuvádějí, kolik pokusů dělá. Pokud jste byli doma a řidič nepřišel, sledovací stránka DPD ukazuje, kde řidič zanechal lístek „sorry we missed you“, a umožní Vám vybrat opětovné doručení nebo vyzvednutí; týž den se řidič vrátit nemůže. Uvádí sledování doručeno, ale nemůžete zásilku najít? Nejprve zkontrolujte své bezpečné místo a sousedy, protože DPD zkouší souseda automaticky, a pak viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Výdejny Pickup.** DPD má více než 6 000 výdejen Pickup včetně poboček Sainsbury's, Post Office, Co-op, Morrisons, Argos a Matalan. Zásilka, kterou tam přesměrujete, bývá připravena následující den. Přineste dva doklady: doklad s fotografií a něco s Vaší adresou, například účet za energie. Sledovací stránka DPD ukazuje datum, do kdy si balík musíte vyzvednout; DPD nezveřejňuje pevný počet dnů. Aplikace DPD nabízí také doručení do boxu.

## Zásilka DPD nedorazila, má zpoždění nebo je poškozená

**Zpoždění.** Dodací lhůty DPD jsou orientační. Při zpoždění ve Vaší oblasti to sledovací stránka může zobrazit s novým odhadovaným datem a [stránka Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) DPD ověří Vaše PSČ. Pokud se celé dny nic nehýbe, přečtěte si [proč se sledování přestává aktualizovat](guide:tracking-not-updating) a zeptejte se obchodu.

**Ztracená nebo poškozená.** Smlouvu s DPD má obchod, takže reklamaci podává on. Podle podmínek DPD musí odesílatel nahlásit ztrátu nebo poškození do 14 dnů od odeslání a uplatnit nárok do jednoho roku. Ponechte si obal a pořiďte fotografie. U ztraceného balíku Vás DPD může požádat o podpis dopisu potvrzujícího, že nikdy nedorazil.

**Nedoručeno.** Zásilku, kterou DPD nemůže doručit, může vrátit nejdříve po 5 kalendářních dnech.

**Dovozní poplatky.** Zásilky ze zemí mimo Spojené království mohou podléhat DPH nebo clu, které účtuje doručovací společnost. GOV.UK uvádí, že tato společnost balík běžně drží zhruba 3 týdny a při nezaplacení ho vrátí odesílateli.

> DPD Vás nikdy nežádá o zaplacení „redelivery fee“ přes odkaz v e-mailu, SMS nebo iMessage. Zpráva z e-mailové adresy nebo náhodného čísla místo „DPD“ je podvod. Podezřelé SMS přepošlete na 7726. DPD uvádí, že aktualizace nyní posílá přes WhatsApp, a pokud WhatsApp nepoužíváte, přes SMS, nikdy přes iMessage, a jeho odkazy používají pouze vlastní weby dpd.co.uk, dpdlocal.co.uk a dpdgroup.co.uk: podobné adresy jsou podvody. Podezřelé e-maily hlaste na report@phishing.gov.uk.

## Kontaktní číslo a zákaznický servis DPD UK

Podle údajů na dpd.co.uk ze 14. listopadu 2026:

- **Telefon:** 0121 275 0500, pondělí až pátek 8:00 až 18:30, sobota 8:00 až 16:00, neděle 9:00 až 15:00, kromě státních svátků. DPD předpokládá čekání 5 až 10 minut. Připravte si číslo balíku a PSČ.
- **Chat:** na [kontaktní stránce](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), která uvádí provoz 24/7; pro spuštění zadejte referenční číslo a doručovací PSČ.
- **Aplikace DPD:** chat nebo hovor pomocí tlačítek pod sledovací mapou; DPD uvádí, že hovor z aplikace jde na začátek fronty.
- **Pošta:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Sledování zásilek DPD UK s aplikací Peek

[Peek](/) rozpozná 14místné číslo DPD, ale tento tvar je sdílený, takže se Peek ptá dopravců, kteří ho používají, zda číslo znají: nejprve DPD UK, když číslo začíná na `1550` nebo `1597`, jinak nejprve dopravců působících ve Vaší zemi. Když ho DPD UK zná, řádek dopravce zobrazí DPD UK „has this parcel“ a Peek zásilku sleduje tam. Pokud řádek zobrazí „not found yet · Peek keeps checking“ nebo uvede jiného dopravce, stiskněte „Change“ a vyberte „DPD UK“. Odkaz na track.dpd.co.uk nebo tracking.dpd.co.uk s `reference=` nebo `parcelNumber=` určí DPD UK okamžitě. Reference objednávek a svozů, které vyžadují PSČ, se nesledují.

Skeny DPD UK nemají časové pásmo: Peek je čte podle britského času, zobrazuje je ve Vašem časovém pásmu a vypisuje vlastní historii DPD. Na peektracker.com a v aplikacích pro iPhone a Android končí historie textem „Times are in your time zone:“ a jeho názvem. Stavy si zachovávají anglickou formulaci DPD a zrušené doručení se zobrazuje jako „Needs attention“. Peek Vás může upozornit, když se stav změní.

DPD neuvádí u svých skenů místo a Peek nenačítá očekávaný den ani okno Predict od DPD. Vynechává Vaše údaje, reference a fotografie z doručení. Peek zobrazuje obchod, který objednal doručení, jako „From …“ podle názvu na stránce DPD, kromě balíku, který odesílatel podal v Pickup Shopu: účet, který objednal daný štítek, ho neodeslal (u vratného štítku jde o obchod, kam se balík vrací). DPD po několika měsících čísla znovu používá, takže staré číslo může zobrazovat novější zásilku.

Dokud máte zásilku otevřenou, nebo v den jejího doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut, nebo až každé 2 minuty (každých 5, když kontrola otevře tracker DPD UK v prohlížeči) od 6:00 britského času v den, kdy DPD hlásí zásilku na doručení, dokud odpovídá vlastní tracker DPD UK; jinak každou hodinu. Přes sledovací služby je to každou hodinu, po dni klidu každé 3 hodiny a v den, kdy je zásilka na doručení, až každých 15 minut za stejné podmínky. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Po dvou dnech bez zpráv (po 12 hodinách, dokud zásilka stále zobrazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Jeho upozornění mohou pokrývat každý sken, jen důležité kroky (doručení, vyzvednutí, celnice, neúspěšné pokusy a vratky) nebo jen den doručení. Nemůže za Vás změnit doručení: použijte sledovací stránku nebo aplikaci DPD.

## Časté dotazy ke sledování DPD UK

### Jak dlouho trvá doručení přes DPD UK?

Záleží na službě, kterou obchod zvolil. DPD Next Day cílí na následující pracovní den; Normanské ostrovy, ostrov Man a souostroví Scilly trvají standardně dva dny.

### Jak mohu sledovat svého řidiče DPD UK živě?

V den doručení Vám Predict SMS nebo e-mail od DPD pošle Vaše jednohodinové okno, jméno řidiče, Vaše místo v jeho frontě a živou mapu, která odhad zúží na 15minutové okno.

### Jak dlouho DPD uchovává zásilku na výdejně Pickup nebo v depu?

DPD UK nezveřejňuje pevnou úložní dobu pro výdejny Pickup: sledovací stránka zobrazuje datum, do kdy si balík musíte vyzvednout. Pokud DPD nemůže zásilku doručit, může ji vrátit odesílateli nejdříve po 5 kalendářních dnech.

### Jaké je telefonní číslo zákaznického servisu DPD UK?

Volejte 0121 275 0500 (pondělí až pátek 8:00 až 18:30, sobota 8:00 až 16:00, neděle 9:00 až 15:00, kromě státních svátků), použijte chat 24/7 na kontaktní stránce DPD s referenčním číslem a PSČ, nebo zavolejte z aplikace DPD a dostanete se na začátek fronty.

### Je DPD součástí Royal Mail?

Ne. DPD UK provozuje společnost DPDgroup UK Ltd a patří do skupiny Geopost, která je součástí francouzské skupiny [La Poste](carrier:la-poste).

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – číslo balíku, lístek o nedoručení, hodinové okno, soused, bezpečné místo, výdejny Pickup, doklady, zmeškané doručení, kde řidič nechal lístek, změna adresy, společnost (čteno 8. listopadu 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, provozní doba a očekávané čekání, chat, chat v aplikaci a hovory z aplikace na začátek fronty (čteno 14. listopadu 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – hodinové okno, 15minutový slot, jméno řidiče, možnosti doručení, příplatky před 10:30 nebo 12:00, odpoledne, sobota nebo neděle (čteno 14. listopadu 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – pole sledování, datum vyzvednutí, zpoždění, dovozní poplatky, formulace stavů
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – jména odesílatelů SMS, varování před podvody, 7726, aktualizace přes WhatsApp nebo SMS, weby v odkazech, report@phishing.gov.uk (čteno 3. prosince 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – přesměrování během cesty na výdejnu Pickup
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – možnosti doručení v aplikaci, box
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – balíky DPD UK a DPD Local, volání a chat v aplikaci
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – zákazník a příjemce, soused, odhady, reklamační lhůty (čteno 8. listopadu 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – lhůty stížností, doba chatu, poštovní adresa
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – vrácení po 5 kalendářních dnech (čteno 8. listopadu 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 a 12:00, dodací lhůty na ostrovy
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – kontrola PSČ pro zasažené oblasti
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – vyúčtování od doručovací společnosti, uložení zhruba 3 týdny (čteno 8. listopadu 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – součást La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek čte: čísla začínající na 1550 nebo 1597, rozpoznání, formulace stavů a jejich kroky, oznámení, název obchodu (čteno 8. listopadu 2026)
:::
