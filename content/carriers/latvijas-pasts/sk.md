---
title: Sledovanie Latvijas Pasts: čísla, stavy a balíkomaty
description: Sledujte balík Latvijas Pasts (Lotyšská pošta) po anglicky: poštové čísla LV, stavy, 7-dňové balíkomaty, Unisend, presmerovanie a podpora.
slug: latvijas-pasts-tracking
published: 2026-11-28
updated: 2026-12-25
---

Latvijas Pasts (Lotyšská pošta) je lotyšská štátna národná pošta a prevádzkuje najväčšiu sieť balíkomatov v krajine. Zásielku končiacu na `…LV` (alebo prichádzajúci zahraničný poštový balík) môžete sledovať v angličtine pomocou prepínača jazyka na [mans.pasts.lv/track](https://mans.pasts.lv/track), alebo vložte číslo do poľa vyššie. Číslo nájdete v správe o odoslaní od obchodu alebo v SMS od kuriéra Latvijas Pasts pred doručením.

## Sledovacie číslo Latvijas Pasts

Zásielka podaná cez Latvijas Pasts má 13-znakové [medzinárodné poštové číslo (v angličtine)](guide:tracking-number-formats): dve písmená, deväť číslic a potom `LV`. Prvé písmená označujú službu:

| Prvé písmená (vymyslené príklady) | O čo ide |
| --- | --- |
| `RR482917367LV` | Doporučená zásielka: pri prevzatí sa podpisujete. |
| `LA482917367LV` | Sledovateľná zásielka: sleduje sa v každej fáze, vkladá sa do schránky bez podpisu. |
| `CA482917367LV` | Balík: dostanete oznámenie na vyzdvihnutie na pošte. |
| `EE482917367LV` | Express Mail Service (EMS). |

Zásielky Simple a Economy sa v žiadnej fáze neregistrujú, takže sa nedajú sledovať a v prípade poškodenia sa nevypláca žiadna náhrada. Ak nemáte číslo, zásielka mohla byť odoslaná týmto spôsobom; pozrite [ako nájsť sledovacie číslo (v angličtine)](guide:find-tracking-number).

Kde hľadať: SMS od kuriéra obsahuje číslo zásielky, očakávaný čas príchodu a možnosť balík presmerovať. SMS k balíkomatu uvádza adresu balíkomatu, lehotu na vyzdvihnutie a kód na jeho otvorenie.

Iné písmená krajiny znamenajú inú poštu: `…LT` je [Lietuvos paštas](carrier:lietuvos-pastas), `…EE` je [Omniva](carrier:omniva). Zásielka zo zahraničia si zachováva svoje zahraničné číslo a mans.pasts.lv/track prijíma aj tieto čísla, len čo má Latvijas Pasts zásielku k dispozícii; zahraničné skenovania potom namiesto lotyšskej pobočky zobrazujú krajinu.

## Čo znamenajú stavy sledovania Latvijas Pasts

Sledovacia stránka zobrazuje každý krok s dátumom, časom a lotyšskou poštou. Nad zoznamom sa zobrazuje päťstupňová lišta od `Shipment created` po `Delivered to recipient`. Tu sú anglické znenia v obvyklom poradí:

| Stav Latvijas Pasts | Čo to znamená pre vás |
| --- | --- |
| `Electronic data about shipment received` | [Údaje od odosielateľa (v angličtine)](guide:tracking-statuses) dorazili do Latvijas Pasts. Pošta zásielku ešte nemá. |
| `Item information received` | Odosielateľ zásielku zaregistroval; ani v tomto prípade ju Latvijas Pasts ešte nemá. |
| `Item received from sender` | Latvijas Pasts má zásielku u seba. |
| `Item posted / received from customer` | Podané na pošte; rovnaké znenie má aj skenovanie podania zahraničnou poštou pri zásielke zo zahraničia. |
| `Item sent to the processing facility` | Opustila podaciu poštu a smeruje na triedenie. |
| `Item arrived at office of exchange` | Na medzinárodnej výmennej pošte, v Rige alebo v zahraničí. |
| `Item sent to the Customs` | Predložená colnici na výmennej pošte, keď zásielka opúšťa krajinu odoslania. |
| `Item returned from Customs` | Colnica ju uvoľnila. Nejde o vrátenie odosielateľovi. |
| `Item sent abroad` | Opustila výmennú poštu smerom do cieľovej krajiny. |
| `Item sent abroad (EDI-received)` | Zahraničná pošta poslala zásielku na cestu do Lotyšska; Latvijas Pasts o tom vie z elektronických údajov tejto pošty. |
| `Item accepted for temporary storage` | Zásielka zo zahraničia uložená v dočasnom sklade pod colným dohľadom, kým neprejde colným konaním. Nejde o prevzatie od odosielateľa. |
| `Electonic notification (SMS) of customs clearance sent to recipient` | Bola vám odoslaná SMS o colnom konaní zásielky (pravopis pochádza od Latvijas Pasts). Zásielka je stále v dočasnom sklade. |
| `Customs clearance completed, item to be delivered to recipient` | Colné konanie je dokončené; pokračuje na pobočku, ktorá ju doručí. |
| `Item arrived at processing facility`, `Item arrived at sorting centre` | V triediacom stredisku. |
| `Item sent to next processing facility` | Na ceste do ďalšieho triediaceho strediska. |
| `Item sent to delivery facility` | Na ceste na pobočku, ktorá ju doručí alebo vydá. |
| `Item received at delivery office` | Na pobočke, ktorá ju doručí alebo vydá. Odtiaľ ešte môže ísť na doručenie. |
| `Item redirected` | Poslaná inam, napríklad na iné odberné miesto (pozrite Presmerovanie nižšie). |
| `Item address re-labelled` | Preštítkovaná na novú adresu, kam teraz smeruje. |
| `Item handed over for delivery` | Na doručení. |
| `Unsuccessful delivery attempt` | Doručenie zlyhalo: pozrite zmeškané doručenia nižšie. Ak sa však objaví v tej istej sekunde ako `Item address re-labelled`, zaznamenáva presmerovanie: zásielka pokračuje ďalej, napríklad na iné odberné miesto, a Peek zobrazuje „In transit“, nie „Delivery attempted“. |
| `Notification - pick-up invitation printed`, `Electronic notification (SMS) - pick-up invitation sent to recipient` | Pripravená na vyzdvihnutie: pošta vytlačila oznámenie na vyzdvihnutie na pobočke alebo vám ho poslala cez SMS. |
| `Item arrived at pick-up point` | Skenovanie zahraničnej pošty: zásielka čaká na odbernom mieste v zahraničí. Uvádza krajinu, nie konkrétne miesto. |
| `Item delivered` | Doručená, a to aj v prípade, keď zásielku odoslanú do zahraničia doručí pošta cieľovej krajiny. |

Stav `Item returned from Customs` znepokojuje ľudí najviac: znamená, že zásielka sa vrátila z colnej kontroly a opäť pokračuje v ceste, nie že sa vracia odosielateľovi. `Item awaiting next planned cycle` znamená, že na výmennej pošte čaká na najbližšie odoslanie. Balík z obchodu smerovaný cez tranzitné miesto má vlastné znenia: `Parcel notify received` a `Parcel data received` (iba údaje; zatiaľ nebol odovzdaný), `Parcel has arrived at transit location` (prvé skenovanie), `Parcel collected at transit location`, `Parcel sent to destination country`, `Parcel has arrived in last mile` (dorazil do siete cieľovej krajiny) a `Parcel has gone thought last mile customs` (pravopis sledovacej stránky: prešiel tam colným konaním). Informácie o clách a poplatkoch EÚ pri balíkoch spoza EÚ nájdete v sprievodcovi [zásielky zadržané na colnici (v angličtine)](guide:customs).

Ak sledovacia stránka zobrazí `No information received on the tracking of the postal item. Please, try again!`, skontrolujte číslo alebo počkajte: zásielka možno ešte nebola naskenovaná a zásielka zo zahraničia sa objaví, až keď zahraničná pošta pošle jej údaje. `Postal item number entered incorrectly. Please check it and enter it again.` znamená preklep v čísle. Ak správne číslo zostáva neznáme niekoľko dní, opýtajte sa odosielateľa, či bola zásielka poslaná so sledovaním: zásielky Simple a Economy sa nikdy nezobrazia.

## Balíkomaty, kuriéri a zmeškané doručenia Latvijas Pasts

**Balíkomaty.** Keď vaša zásielka dorazí do balíkomatu, dostanete SMS s adresou, lehotou a šesťmiestnym kódom (a e-mail, ak odosielateľ uviedol vašu adresu). Čaká najviac sedem dní; ak tam na tretí deň stále je, kód sa odošle znova a pred uplynutím lehoty dostanete pripomienku. Ak sa nevyzdvihne do siedmich dní, považuje sa za nedoručenú a vracia sa odosielateľovi; zásielka s dlhšou lehotou uloženia sa namiesto toho presunie na najbližšie zákaznícke centrum (Customer Service Location), ktoré ju drží 30 dní. Ak kód nikdy neprišiel, požiadajte odosielateľa, aby kontaktoval Latvijas Pasts: telefónne číslo opraví iba na žiadosť odosielateľa. Balíkomaty prijímajú balíky do 30 kg a rozmerov 38 × 38 × 58 cm.

**Balíkomaty Unisend.** Balík poslaný z Lotyšska do balíkomatu Unisend v Litve alebo Estónsku čaká takisto sedem dní, pričom kód príde cez SMS a e-mail (na lotyšské, litovské alebo estónske číslo) a znova po 48 hodinách. Ak si ho nikto nevyzdvihne, vracia sa priamo odosielateľovi.

**Kuriér k vašim dverám.** Latvijas Pasts uvádza, že sa o doručenie pokúsi až trikrát. Ak pokus zlyhá a balík ste nepresmerovali, kuriér zanechá oznámenie a vráti sa; ak zlyhá aj ďalší pokus, balík sa uloží: môžete si ho vyzdvihnúť na hlavnej pošte (Main Post Office) alebo zavolať na zákaznícku podporu a dohodnúť inú možnosť. Dĺžku uloženia určuje odosielateľ. Ak vás nezastihne zásielka Express Mail (EMS), v schránke nájdete oznámenie „You have received a shipment“: zavolajte na číslo na ňom s číslom zásielky po ruke a dohodnite opätovné doručenie.

**Pošta alebo zákaznícke centrum.** Dostanete SMS alebo písomné oznámenie s názvom pobočky. Prineste si doklad totožnosti; vodičský preukaz stačí pre zásielky v hodnote do 150 €. Vyzdvihnúť si ju môžete aj bez oznámenia, ak poznáte číslo zásielky, alebo môžete zavolať na číslo na oznámení a dať si ju doručiť na adresu za poplatok uhradený pri odovzdaní. Zásielku môže vyzdvihnúť aj iná osoba s vaším splnomocnením a vlastným pasom alebo občianskym preukazom. Pri doporučených alebo poistených zásielkach príde druhé oznámenie po 5 dňoch a ak sa nevyzdvihnú do 30 dní od prvého, vracajú sa odosielateľovi. Ak je na štítku iba časť vášho mena a zásielka pochádza zo zahraničného e-shopu, okrem dokladu totožnosti prineste aj dôkaz, že objednávka patrí vám.

**Presmerovanie.** Ak odosielateľ uviedol vaše telefónne číslo alebo ste si aktivovali SMS upozornenia, SMS obsahuje odkaz na presmerovanie zásielky do balíkomatu, zákazníckeho centra alebo na inú adresu, prípadne do bezplatnej služby „Postman at home“, kde je pre vašu adresu dostupná. Stránka presmerovania uvádza balíkomat za 1,39 €, zákaznícke centrum za 1,89 € a kuriéra na adresu za 4,99 € vrátane DPH. Nemožno presmerovať zásielku, ktorá už je v balíkomate alebo pod colným dohľadom, ani poslať do balíkomatu doporučenú či poistenú zásielku s potvrdením o doručení, dobierku ani zásielku väčšiu než 38 × 38 × 58 cm. Pri aktivácii SMS upozornení si môžete nastaviť aj obľúbený balíkomat pre svoje zásielky.

## Stratený, poškodený alebo nedoručený balík Latvijas Pasts

Reklamáciu za stratený alebo poškodený balík z balíkomatu musí podať odosielateľ, takže pri nákupe cez internet napíšte obchodu. V reklamácii sa uvádza obsah a jeho hodnota spolu s dokladom, faktúrou alebo potvrdením o platbe a fotografiami prípadného poškodenia. Latvijas Pasts posúdi reklamáciu do jedného mesiaca.

Keď kuriér prinesie doporučenú alebo poistenú zásielku, skontrolujte obsah pred kuriérom, aby bolo možné spísať zápisnicu. Ak ju otvoríte osamote a zistíte poškodenie, urobte fotografie a kontaktujte odosielateľa kvôli náhrade alebo vráteniu peňazí; Latvijas Pasts uvádza, že v takom prípade nenesie zodpovednosť za odškodnenie.

Pri zásielke poslanej do zahraničia, ktorá nedorazila, môže odosielateľ požiadať o medzinárodné pátranie: do jedného mesiaca od podania je spoplatnené a po uplynutí 30 dní je bezplatné.

Zaseknuté sledovanie alebo zadržanie na colnici pri vstupe? Pozrite [sledovanie, ktoré sa neaktualizuje (v angličtine)](guide:tracking-not-updating) a [zásielky zadržané na colnici (v angličtine)](guide:customs).

## Kontakt a zákaznícka podpora Latvijas Pasts

Kanály na pasts.lv:

- **Infolinka:** +371 27008001 (podmienky balíkomatov uvádzajú aj +371 67008001).
- **E-mail:** info@pasts.lv.
- **Hodiny:** pondelok až piatok 8:00 až 19:00, sobota 9:00 až 17:00, v nedeľu zatvorené.
- **Nahlásenie problému:** formulár na [mans.pasts.lv/complaint](https://mans.pasts.lv/complaint), vybavovaný počas hodín zákazníckej podpory.

> Latvijas Pasts varuje pred falošnými SMS a e-mailami, ktoré žiadajú potvrdenie údajov o zásielke alebo adresy či zaplatenie cla na podvodných stránkach. Jej e-maily sa vždy končia na @pasts.lv, jej web je www.pasts.lv a nikdy nežiada bankové ani kartové údaje cez SMS alebo e-mail, ani potvrdenie cez Smart-ID.

## Sledovanie Latvijas Pasts pomocou Peeku

[Peek](/) okamžite pomenuje poštové číslo začínajúce na C, E, L alebo R a končiace na `LV` ako Latvijas Pasts, ak má platnú kontrolnú číslicu. Pri iných platných číslach končiacich na `LV`, ako `VV482917367LV`, sa naraz pýta Latvijas Pasts aj [Chronopost](carrier:chronopost) a zobrazí „Latvijas Pasts has this parcel.“, keď číslo pozná, alebo „Not found at … yet. Peek will keep checking after you add it.“. S nesprávnou kontrolnou číslicou sa Latvijas Pasts nepýta a ručný výber nepomôže (Peek uvádza, že „doesn’t issue numbers like this one“): overte si číslo u odosielateľa. Odkaz mans.pasts.lv/track obsahujúci číslo vždy určí Latvijas Pasts. Vyhľadanie „Latvian Post“ vo výbere prepravcu ju nájde tiež. Ak Latvijas Pasts číslo zatiaľ nepozná, zásielka priradená pod ňu zobrazuje „Waiting for Latvijas Pasts“ a Peek ju ďalej kontroluje. Ak ho Latvijas Pasts nepozná ani o dva dni neskôr a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz.

Zásielka zo zahraničia sa najprv sleduje u zahraničnej pošty. Keď táto pošta uvedie, že zásielka smeruje do Lotyšska (alebo neuvádza cieľ a vy ste v Lotyšsku), Peek sa tým istým číslom pýta aj Latvijas Pasts a prejde na ňu, len čo má novšie skenovanie; skoršia história zostáva. Ak ju chcete sledovať u Latvijas Pasts hneď, vyberte „Latvijas Pasts“ cez „Change“ pri pridávaní, alebo cez „Change carrier“ na už pridanej zásielke.

Časy Latvijas Pasts nenesú časovú zónu: Peek ich číta podľa hodín miesta skenovania, pri lotyšských poštách podľa lotyšského času, a uvádza vlastnú históriu Latvijas Pasts. Peek dokáže zobraziť poštu, kde zásielka čaká, a upozorniť vás pri zmene stavu. Neuvádza očakávaný deň doručenia ani hmotnosť. Kým máte zásielku v Peeke otvorenú alebo v jej deň doručenia so zapnutými upozorneniami, Peek kontroluje najviac každých 10 minút; v deň, keď Latvijas Pasts odovzdá zásielku na doručenie, každé 2 minúty od 6:00 miestneho času daného skenovania (v Lotyšsku lotyšského času), kým odpovedá vlastné sledovanie Latvijas Pasts. Inak kontroluje každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Po 12 hodinách iba so stavom „Label created“ alebo „Received by carrier“, alebo po dvoch dňoch bez noviniek, kontroluje každú hodinu bez ohľadu na spôsob sledovania, a každých 6 hodín po siedmich dňoch v stave „Label created“. Keď sledovanie Latvijas Pasts neodpovedá a Peek sleduje zásielku iba cez sledovacie služby, kontroluje každú hodinu, každé 3 hodiny po dni bez zmeny a najviac každých 15 minút v deň, keď je zásielka na doručení. Keď doručenie prevezme iný prepravca, Peek sa riadi tempom prepravcu, ktorý zásielku doručuje. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze.

Keď je najnovšie skenovanie staré štyri dni a zásielka je stále v stave „Label created“, „Received by carrier“ alebo „In transit“, Peek ju označí dňom tohto skenovania, napríklad „No tracking update since Mon 12 Oct“. Stránka zásielky potom uvádza „Parcels often go quiet on long flights, at customs or over a weekend.“ s odkazom „Get help from Latvijas Pasts“ na stránku zákazníckej podpory Latvijas Pasts. Po troch týždňoch bez nového skenovania uvádza „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“.

Peek vás môže upozorniť na „Every scan“, „Important steps“ alebo „Delivery only“.

## Otázky o sledovaní Lotyšskej pošty

### Čo je Latvijas Pasts?

Je to lotyšská štátna národná pošta, ktorá poskytuje poštové, logistické a finančné služby v Lotyšsku aj v zahraničí. Jej web je pasts.lv.

### Je Unisend súčasťou Latvijas Pasts?

Nie. Unisend je balíková značka litovskej pošty Lietuvos paštas. Obe pošty prevádzkujú spoločnú sieť balíkomatov, takže zákazníci Latvijas Pasts môžu posielať do balíkomatov Unisend v Litve a Estónsku.

### Môžem sledovať medzinárodnú zásielku Latvijas Pasts?

Áno, ak bola poslaná so sledovaním. mans.pasts.lv/track zobrazuje aj skenovania od zahraničnej pošty s názvom krajiny namiesto pobočky. Keď je zásielka v zahraničí, doručuje ju pošta cieľovej krajiny; tlačidlo „International Tracking“ na sledovacej stránke vedie na stránku tretej strany.

### Má obyčajná pošta z Lotyšska sledovacie číslo?

Nie vždy. Zásielky Simple a Economy nie sú registrované, takže sa nedajú sledovať; doporučené, sledovateľné, balíkové a EMS zásielky sa sledovať dajú.

### Ako dlho drží Latvijas Pasts balík v balíkomate?

Najviac sedem dní od doručenia do balíkomatu, pričom na tretí deň sa znova pošle šesťmiestny kód a pred vypršaním lehoty príde pripomienka. Ak sa nevyzdvihne, vráti sa odosielateľovi — alebo sa presunie na 30 dní do najbližšieho zákazníckeho centra (Customer Service Location), ak má zásielka dlhšiu lehotu uloženia.

:::sources
- [Latvijas Pasts: Customer support](https://pasts.lv/en/client-support) – písmená čísel podľa služby, žiadna náhrada pri zásielkach Simple, FAQ k sledovaniu, medzinárodné pátranie spoplatnené do mesiaca a zdarma po 30 dňoch, hodiny, infolinka, nahlásenie problému
- [Latvijas Pasts: Contacts](https://pasts.lv/en/about-us/contacts) – infolinka, e-mail, otváracie hodiny
- [Latvijas Pasts: Receive a parcel](https://pasts.lv/en/private-person/receive-parcel) – spôsoby prevzatia, splnomocnenie
- [Latvijas Pasts: Receive by courier](https://pasts.lv/en/private-person/receive-parcel/receive-by-courier) – SMS od kuriéra, tri pokusy, uloženie, hlavná pošta, Postman at home
- [Latvijas Pasts: Receive item in a parcel locker](https://pasts.lv/en/useful/receiving-items-private/receive-in-parcel-locker) – SMS k balíkomatu, sedem dní, pripomienka, 30 kg a 38 × 38 × 58 cm, obľúbený balíkomat
- [Latvijas Pasts: Delivery to address](https://pasts.lv/en/useful/receiving-items-private/delivery-to-address) – druhé oznámenie po 5 dňoch, vrátenie po 30 dňoch, oznámenie EMS a opätovné doručenie, neúplné meno pri zásielkach zo zahraničných e-shopov
- [Latvijas Pasts: Receive at a Customer Centre](https://pasts.lv/en/private-person/receive-parcel/receive-at-customer-centre) – oznámenia, doklad totožnosti, vodičský preukaz do 150 €, vyzdvihnutie bez oznámenia, doručenie na adresu za poplatok
- [Latvijas Pasts: Shipment redirection](https://pasts.lv/en/services/private-person/receiving/redirection-of-shipments) – odkaz na presmerovanie, možnosti, ceny, výnimky
- [Latvijas Pasts: Lost or damaged parcel locker shipments](https://pasts.lv/en/services/private-person/shipment-management/lost-or-damaged-parcel-locker-shipments) – reklamácie odosielateľa, obsah, hodnota a dôkaz, mesačné posúdenie
- [Latvijas Pasts: Damaged shipment](https://pasts.lv/en/useful/faulty-shipment) – kontrola obsahu pred kuriérom, reklamácie u odosielateľa
- [Latvijas Pasts: Pakomātu pakalpojumu noteikumi](https://pasts.lv/media/789/download/Pakomatu_noteikumi.pdf) – šesťmiestny kód, e-mail, opätovné zaslanie kódu na tretí deň, sedem dní v balíkomate, potom späť odosielateľovi alebo 30 dní v zákazníckom centre, +371 67008001, opravy telefónneho čísla, balíkomaty Unisend v Litve a Estónsku
- [Latvijas Pasts: Pasargā sevi no krāpniekiem](https://pasts.lv/pasarga-sevi-no-krapniekiem) – varovanie pred falošnými SMS a e-mailami
- [Latvijas Pasts: Mans pasts, track shipment](https://mans.pasts.lv/track?locale=en-GB) – anglické sledovanie, priebehová lišta, znenia stavov, odpoveď pri nenájdení, tlačidlo International Tracking
- [Latvijas Pasts: About us](https://pasts.lv/en/about-us/par-pastu) – štátna národná pošta, služby
- [Latvijas Pasts: Latvijas Pasts and UNISEND launch their joint parcel locker network](https://pasts.lv/en/news/latvijas-pasts-and-unisend-launch-their-joint-parcel-locker-network) – Unisend je značka Lietuvos paštas, spoločné balíkomaty
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta a zobrazuje, znenia stavov a ich význam, odpoveď na nesprávne číslo, okamžite rozpoznané čísla, odmietnuté čísla, prechod na Latvijas Pasts zo zahraničnej pošty
:::
