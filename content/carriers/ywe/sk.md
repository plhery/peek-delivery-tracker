---
title: Sledovanie YWE (YanwenExpress): čísla, skeny a kontakt
description: Sledujte zásielku YWE (YanwenExpress) v USA: ako vyzerá číslo YWE, čo znamená každý sken z hubu až k dverám a na koho sa obrátiť.
slug: ywe-sledovanie-zasielok
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, prevádzkovaná spoločnosťou Yanwen Express LLC) je doručovacia firma pre poslednú míľu v Spojených štátoch: vozí zásielky zo svojich hubov k vašim dverám pre e-shopy, predajcov a trhoviská. Jej čísla tvoria YWE a 14 číslic: vložte svoje do poľa vyššie alebo do vlastného sledovania YWE na [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Sledovacie číslo YWE: ako vyzerá

Čísla YWE tvoria YWE a 14 číslic, spolu 17 znakov. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `YWE48291057364911` | YWE a 14 číslic: číslo YWE. |
| `YWE4829105736491` | Len 13 číslic: nezodpovedá tvaru YWE. Skontrolujte chýbajúcu číslicu; ak naň neodpovie žiadny dopravca, jeho stránka na peektracker.com uvádza „This starts like a YWE tracking number but is one character short, so it may be mistyped.“ |
| `YWLAX482910573649` | YW, tri písmená a 12 číslic: číslo [Yanwen](carrier:yanwen), nie YWE. |

Na medzerách a malých písmenách pri vložení čísla do Peeku nezáleží.

**Kde ho nájdete.** V e-maile obchodu o odoslaní alebo na stránke vašej objednávky. Ak ho neviete nájsť, pozri [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledovanie YWE končiaci na `?label=` a číslo otvorí danú zásielku. Do Peeku môžete vložiť celý odkaz. Sledovanie YWE prijíma až 30 čísel naraz.

## Vysvetlenie sledovacích stavov YWE

Sledovanie YWE uvádza každý sken s dátumom a časom, posunom od GMT a mestom aj štátom, od najnovšieho. Skeny sú po anglicky. V poradí, v akom ich zásielka dostáva:

| YWE uvádza | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Order Created.` | Odosielateľ objednal doručenie u YWE. YWE zásielku ešte nemá. | „Label created“ |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE vyzdvihla kontajner, ktorým vaša zásielka priletela. Samotná zásielka ešte nie je naskenovaná. | „In transit“ |
| `Container received` | Hub prevzal kontajner. | „In transit“ |
| `Parcel received by in LAX01.` | Prvý vlastný sken zásielky v hube YWE. `Parcel received by NJC01.`, bez „in“, je rovnaký sken v inom hube. | „In transit“ |
| `Parcel departed from Facility.` | Opustila hub. | „In transit“ |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | V hube po ceste, pred stanicou, ktorá doručuje do vašej oblasti. | „In transit“ |
| `Parcel received by local  Facility.` | Na doručovacej stanici, v depe, ktoré doručuje do vašej oblasti. | „In transit“ |
| `Parcel is out for delivery.` | Na rozvozovej trase. | „Out for delivery“ |
| `Parcel has been delivered.(Front door)` | Doručené. Zátvorka hovorí, kde bola zásielka zanechaná. | „Delivered“ |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Doručenie zlyhalo z dôvodu v hranatých zátvorkách. Zásielka sa vracia do skladu YWE, nie odosielateľovi. | „Delivery attempted“ |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | To isté formulované ako failed: späť do skladu YWE, odkiaľ môže zásielka vyraziť na doručenie znova. | „Delivery attempted“ |
| `Return to sender` | Zásielka sa posiela späť. K odosielateľovi ešte nedorazila. | „Needs attention“ |
| `Returned to sender, shipment has been received in sender warehouse.` | Späť u odosielateľa. | „Returned to sender“ |

**Kódy, dôvody a miesta.** `LAX01` a `NJC01` sú kódy hubov: skeny v iných huboch nesú na ich mieste vlastný kód. Rovnako `[Restricted Address]` je jeden z dôvodov neúspešného doručenia a `(Front door)` jedno z miest zanechania zásielky: iné skeny uvádzajú iné dôvody a miesta.

**Alert neznamená vždy problém.** Sledovanie YWE radí zásielky podľa posledného skenu do kategórií Awaiting, Transit, Delivered, Alert a Returned. Riadok `Parcel received by local  Facility.`, príjem na doručovacej stanici, zaraďuje pod Alert, hoci ide o bežný krok. Peek ho zobrazuje ako „In transit“.

**Iné znenia.** Sken, ktorý nie je v tabuľke, sa v Peeku zobrazí tak, ako ho YWE napísala, a Peek z jeho slov vyčíta fázu, kde sa to dá.

**Časy.** Každý sken prichádza s posunom svojho hubu od GMT. Peek časy číta týmto spôsobom a zobrazuje ich všetky v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android sa história končí riadkom „Times are in your time zone:“ a jeho názvom.

## Kto doručuje zásielky YWE

**Spojené štáty.** Poslednú míľu rieši YWE sama prostredníctvom toho, čo jej web nazýva „Delivery Service Partner networks nationwide“: miestnych doručovacích tímov, ktoré sa pripájajú k jej sieti po celých USA a doručujú alebo vyzdvihujú pre ňu zásielky. V kóde Peeku vedie história YWE z hubu YWE, alebo od vyzdvihnutia u odosielateľa, k vašim dverám a neuvádza žiadneho iného dopravcu.

YWE uvádza, že začala v Los Angeles v roku 2024 a do konca roka 2026 plánuje pokryť väčšinu Spojených štátov.

**Pokusy o doručenie a vyzdvihnutie.** YWE nezverejňuje žiadne pravidlá o počte pokusov, oznámeniach o nezastihnutí ani výdajných miestach. Po neúspešnom pokuse jej sken hovorí, že zásielka ide späť do skladu YWE. Ak sa chcete spýtať na nové doručenie, napíšte YWE e-mail (nižšie) so sledovacím číslom, vašou celou adresou a prípadnými pokynmi na doručenie. Pozri [zmeškané doručenie](guide:missed-delivery).

**Spojené kráľovstvo, Írsko, Kanada a Austrália.** YWE neuvádza žiadnu službu mimo Spojených štátov. Ak ste dostali číslo YWE pre zásielku do inej krajiny, opýtajte sa predajcu, ktorý dopravca ju tam doručuje.

**YWE a Yanwen.** [Yanwen](carrier:yanwen) je v Peeku samostatný dopravca s vlastnými číslami a sledovaním a web YWE nehovorí, či sú obe firmy prepojené. Keď sledovanie Yanwen uvedie YanwenExpress ako distribútora zásielky a dá jej číslo YWE, Peek zobrazí „Delivery with YWE“ a opýta sa aj sledovania YWE. Kým má YWE len oznámenie o zásielke bez vlastného skenu, zobrazí sa namiesto toho „Announced to YWE, not received yet“. Hneď ako YWE ukáže sken aspoň taký nový ako posledný sken Yanwen, Peek sleduje zásielku na sledovaní YWE a zachová skeny Yanwen.

## Zásielka YWE neprišla alebo sledovanie uviazlo

**`NOT_FOUND`.** Sledovanie YWE toto zobrazuje pre číslo, ku ktorému nemá skeny, a uvádza možné príčiny: zásielka ešte nebola prijatá alebo naskenovaná, číslo je nesprávne alebo bola odoslaná tak dávno, že sledovanie zmizlo. Peek zobrazuje „Waiting for YWE“ a naďalej kontroluje. Skontrolujte číslo podľa správy predajcu: YWE a 14 číslic. Ak po niekoľkých dňoch nič nepríde, opýtajte sa predajcu, či bola zásielka odoslaná.

**Zaseknuté na `Shipping Order Created.`** YWE má údaje o doručení, nie zásielku. YWE prvýkrát skenuje zásielku, keď ju vyzdvihne u odosielateľa alebo prevezme vo svojom americkom hube, opýtajte sa preto predajcu, kde zásielka teraz je a kedy bola odoslaná. Ak bola odoslaná z Číny, pozri [sledovanie zásielky z Číny](guide:tracking-from-china).

**Zaseknuté na `Container picked up by YWE,LAX01 Awaiting Item.`** YWE má kontajner, ale vašu zásielku z neho ešte nevyskenovala.

**`Parcel delivery abnormal` alebo `Parcel delivery failed`.** Doručenie zlyhalo z dôvodu v hranatých zátvorkách a zásielka sa vracia do skladu YWE. Napíšte YWE e-mail s číslom, vašou celou adresou a prípadnými pokynmi na doručenie a dajte vedieť predajcovi.

**`Return to sender`.** Zásielka je na ceste späť. Hneď ako sa zobrazí `Returned to sender, shipment has been received in sender warehouse.`, má ju odosielateľ. Požiadajte predajcu o vrátenie peňazí alebo novú zásielku. Pozri [vrátené odosielateľovi](guide:returned-to-sender).

**Doručené, ale nič neprišlo.** Zátvorka v doručovacom skene, napríklad `(Front door)`, hovorí, kde bola zanechaná. Pri doručenej zásielke má sledovanie YWE odkaz „view receipt“: zadajte svoj kód ZIP ako „Recipient's postal code“ na zobrazenie fotografií doručenia, ak nejaké sú. Potom napíšte YWE a dajte vedieť predajcovi. Pozri [doručené, ale nedostané](guide:delivered-not-received).

**Stratené.** Účty v YWE sú len pre firmy, takže zákazníkom YWE je firma, ktorá doručenie objednala, nie vy. Požiadajte predajcu alebo trhovisko o vrátenie peňazí či novú zásielku. Web YWE neuvádza žiadny reklamačný postup pre príjemcov. Pozri [stratené zásielky](guide:lost-parcel), a viac v článku [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

## Kontaktné číslo a zákaznícky servis YWE

Podľa anglického webu YWE z 10. novembra 2026:

- **E-mail**: adresa v päte každej stránky. Kliknutím na ňu sa zobrazí, čo poslať: vašu otázku, sledovacie číslo a v texte e-mailu vašu celú adresu, prípadné pokyny na doručenie, telefónne číslo a e-mailovú adresu a o čo žiadate.
- **Telefón**: žiadny. Stránka Customer support píše „Calling us for further enquiries“, ale neuvádza žiadne číslo ani otváracie hodiny.
- **FAQ**: na stránke Customer support, písané skôr pre doručovacích partnerov než pre ľudí čakajúcich na zásielku.

Pre svoju objednávku sa pýtajte predajcu. Pre samotné doručenie napíšte YWE.

## Sledovanie zásielky YWE s Peekom

[Peek](/) rozpozná číslo YWE podľa jeho tvaru, YWE a 14 číslic, ktorý žiadny iný dopravca v jeho katalógu nepoužíva, a podľa neho sa pýta sledovania YWE. Funguje aj odkaz na sledovanie YWE. Netreba účet, PSČ ani telefónne číslo.

Peek zobrazuje stav, každý sken s mestom, štátom a krajinou a čas doručenia. Opakované skeny sa vynechávajú. Keď doručovací sken uvádza, kto zásielku prevzal, meno v ňom pre vás zostáva; zdieľaný odkaz ukáže doručenie bez neho.

Sledovanie YWE môže počas prepravy zobrazovať aj odhadovaný dátum doručenia, mapu s polohou vodiča a fotografie doručenia. Peek ich vynecháva, rovnako ako uličné riadky miesta skenu. Nezobrazuje žiadny odhadovaný dátum doručenia.

Sledovanie YWE neuvádza žiadneho iného dopravcu, takže pri zásielke pridanej pod jej číslom YWE Peek nezobrazuje riadok „Delivery with“ a zostáva pri sledovaní YWE až do doručenia. Ak sledovanie YWE nie je dostupné, Peek sa medzitým pýta sledovacích služieb.

Kým máte zásielku otvorenú alebo v deň jej doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď ide zásielka do rozvozu, kým odpovedá vlastné sledovanie YWE (len cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň); inak každú hodinu. Po dvoch dňoch bez správ (12 hodín, kým zásielka stále ukazuje „Label created“ alebo „Received by carrier“) Peek kontroluje každú hodinu, a každých 6 hodín po siedmich dňoch bez noviniek v stave „Label created“. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na každý sken, len dôležité kroky (doručenie, vyzdvihnutie, colnica, neúspešné pokusy a vratky) alebo „Delivery only“. Nemôže za vás kontaktovať YWE ani predajcu.

## Otázky o sledovaní YWE

### Čo je YWE (YanwenExpress)?

Doručovacia firma pre poslednú míľu v Spojených štátoch, prevádzkovaná spoločnosťou Yanwen Express LLC. Doručuje zásielky pre e-shopy, predajcov a trhoviská prostredníctvom siete miestnych doručovacích tímov a uvádza, že začala v Los Angeles v roku 2024.

### Je YWE to isté ako Yanwen?

Peek ich berie ako dvoch dopravcov: Yanwen má vlastné čísla a sledovanie a web YWE nehovorí, či sú obe firmy prepojené. Keď sledovanie Yanwen uvedie YanwenExpress ako distribútora zásielky a dá jej číslo YWE, Peek toto číslo sleduje aj na sledovaní YWE.

### Kde môžem sledovať zásielku YWE?

V poli vyššie alebo v sledovaní YWE na yanwenexpress.com, ktoré prijíma až 30 čísel naraz. Použite celé číslo: YWE a 14 číslic.

### Čo znamená „Container picked up by YWE“?

YWE vyzdvihla kontajner, ktorým vaša zásielka priletela. Kód za čiarkou, napríklad LAX01, označuje hub. Vlastný sken vašej zásielky, `Parcel received by in LAX01.`, prichádza neskôr. Peek pre oboje zobrazuje „In transit“.

### Koho kontaktovať kvôli stratenej zásielke YWE?

Najprv predajcu: ten objednal doručenie u YWE. YWE prijíma otázky e-mailom na adrese v päte svojho webu so sledovacím číslom. Žiadne telefónne číslo neuvádza.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – doručenie na poslednú míľu v Spojených štátoch cez siete Delivery Service Partner, 30 čísel naraz, e-mail v päte a čo poslať
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles v roku 2024, väčšina Spojených štátov do konca roka 2026
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skeny s posunom od GMT, mesto a štát, kategórie Awaiting, Transit, Delivered, Alert a Returned, NOT_FOUND a možné príčiny, doručovacie okno, mapa vodiča, „view receipt“ s PSČ príjemcu, 30 čísel
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – bez uvedeného telefónu alebo otváracích hodín, FAQ pre doručovacích partnerov
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – doručovacie tímy po celých USA zapájajúce sa do jej siete
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, účty iba pre firmy
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla YWE, sledovanie a jeho odkaz, znenia skenov a ich fázy, kódy hubov, dôvody a miesta, zaradenie pod Alert, posuny od GMT, miesta a mená, ktoré Peek zachováva alebo vynecháva, čo Peek vynecháva, žiadny iný dopravca v histórii YWE, odovzdanie od Yanwen, keď uvedie YanwenExpress
:::
