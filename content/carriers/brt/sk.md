---
title: Sledovanie BRT: čísla, stavy a nezastihnuté doručenie
description: Sledujte balík BRT v Taliansku či z Talianska: kde nájsť BRTcode alebo číslo zásielky, anglické stavy BRT, nezastihnuté doručenie, boxy a kontakty.
slug: brt-sledovanie-zasielok
published: 2026-10-10
updated: 2026-11-20
---

BRT je taliansky expresný kuriér, ktorý patrí do skupiny Geopost podobne ako DPD. Balík sledujte pomocou odkazu v SMS či e-maile od BRT, cez „Where is my shipment?“ na [brt.it](https://www.brt.it/en/) alebo vložením čísla do poľa vyššie. Toto číslo — BRTcode — posiela BRT v okamihu prevzatia balíka, ak mu odosielateľ poskytol vaše kontaktné údaje.

## Sledovacie číslo BRT a kde ho nájsť

BRTcode sa nachádza v SMS a e-mailoch od BRT, na nákladnom liste a na papierovom oznámení zanechanom po neúspešnom pokuse. Žiadna správa? Pozrite si, [kde inde nájsť sledovacie číslo](guide:find-tracking-number).

Vlastné stránky BRT sa v dĺžke rozchádzajú, riaďte sa preto tvarom:

| Tvar (vymyslený) | Čo to je |
| --- | --- |
| `012345678912` | 12 číslic: číslo zásielky na nákladnom liste. |
| `01234567891234` | 14 číslic: BRTcode alebo číslo zásielky. |
| `012345678912345` | 15 číslic: ID balíka, ktoré odosielateľ umiestňuje na balík. |
| 19 číslic | BRTcode podľa sledovacieho formulára BRT. |

3-ciferný bezpečnostný kód BRT, ktorý slúži na zmenu doručenia, nie je sledovacie číslo.

Nič sa nenašlo na brt.it? Číslo môže mať preklep alebo balík ešte nie je v sieti BRT. [Pokročilé vyhľadávanie](https://vas.brt.it/vas/sped_numspe_par.htm) BRT pokrýva 12 mesiacov, alebo 2 mesiace pre ID balíkov.

Štrnásť číslic sedí aj na DPD v Nemecku, Švajčiarsku a Spojenom kráľovstve a dvanásť na Mondial Relay, [Colis Privé](carrier:colis-prive) a ďalších, preto si overte, akého dopravcu uvádza e-mail obchodu alebo SMS. Viac vo [formátoch sledovacích čísel](guide:tracking-number-formats).

## Čo znamenajú stavy sledovania BRT

Sledovanie BRT na vas.brt.it sa otvára v taliančine s prepínačom do angličtiny; toto sú jeho anglické znenia. Záhlavia zostávajú talianske: Data (dátum), Ora (čas), Filiale (pobočka na otázky), Evento (udalosť). myBRT, kam vedie pole na brt.it, ich môže formulovať inak.

| Stav BRT | Čo to znamená pre vás |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT má údaje od odosielateľa, balík ešte nie: [stav „štítok vytvorený“](guide:tracking-statuses). |
| `COLLECTED` | BRT ho vyzdvihlo u odosielateľa. |
| `DEPARTED` | Opustil pobočku alebo uzol BRT. |
| `ARRIVED AT DEPOT` | Nachádza sa na pobočke uvedenej v stĺpci Filiale. |
| `FOR DELIVERY` | Je vonku s kuriérom. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nedoručené: nikto nebol doma, takže kuriér zanechal oznámenie. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nedoručené: príjemca alebo adresa sa nenašli. |
| `TURMOIL` | Zásielku zatiaľ zdržiava verejná demonštrácia. |
| `PATRONAL HOLIDAY` | Sviatok patróna miesta určenia ju na deň zdrží ešte pred príchodom do doručovacieho depa. Doručenie sa neskúša. |
| `DELIVERED` | Doručené. |
| `ARRIVED AT BRT-fermopoint` | Čaká na vás v prevádzke BRT-fermopoint. |
| `COLLECTED AT BRT-fermopoint` | Vyzdvihnuté vo fermopointe. |
| `ARRIVED AT BRT LOCKER` | Čaká v boxe BRT. |
| `COLLECTED AT BRT LOCKER` | Vybraté z boxu. |
| `To collect at the parcel shop` | V zahraničí: doručujúci dopravca ho zanechal na jednom zo svojich výdajných miest. |
| `RETURNED TO SENDER` | Vracia sa odosielateľovi. |

Samotné `COLLECTED` je vyzdvihnutie BRT u odosielateľa, nie vaše. V `UNKNOWN/INCOMPLETE CONSIGNEE` ste príjemcom vy; BRT uvádza neznámeho príjemcu alebo neúplnú adresu medzi dôvodmi uloženia (nižšie). `DELIVERED` po `RETURNED TO SENDER` znamená, že balík je späť u odosielateľa.

## Balík BRT nebol doručený: zmeškané pokusy, fermopointy a boxy

Ak nie ste doma, BRT zanechá správu e-mailom, SMS alebo na papieri a nový pokus býva nasledujúci pracovný deň. Charta služieb BRT pridáva druhý pokus a pri jeho zlyhaní telefonát z pobočky.

S odkazom v správe od BRT, alebo v aplikácii myBRT či na mybrt.it s vaším BRTcode a PSČ alebo PINom si možno budete môcť vybrať iný deň alebo časové okno, zvoliť BRT-fermopoint alebo pobočku, uvoľniť uložený balík alebo zmeniť adresu, ak to odosielateľ povoľuje.

**Uložené („in giacenza“).** Medzi dôvody patrí neprítomný alebo neznámy príjemca, nesprávna či neúplná adresa a odmietnutý tovar; detail sledovania ukazuje ktorý. Uvoľnite ho zo správy BRT alebo zo sledovania. BRT požiada odosielateľa o pokyny; bez písomných pokynov charta uvádza, že balík ide späť 10 dní po tom, ako bol odosielateľ informovaný, pokiaľ zmluva obchodu neurčuje iné dni. Len čo odosielateľ dá pokyny, detail sledovania ukáže, či sa účtujú náklady na skladovanie — odosielateľovi alebo vám; BRT nezverejňuje žiadnu sumu.

**Na pobočke** si ho vyzdvihnite osobne alebo pošlite niekoho s jeho dokladom totožnosti, kópiou vášho a splnomocnením BRT.

Prevádzky **BRT-fermopoint** (novinové stánky, trafiky, papiernictvá a ďalšie, niektoré otvorené cez víkendy) vám pošlú správu, keď balík príde, a uschovajú ho 10 dní.

**Boxy BRT** (v obchodoch, nákupných centrách a na čerpacích staniciach; vonkajšie otvorené 24 hodín) prijímajú jednotlivé balíky do 20 kg: naskenujte QR kód zo správy BRT alebo zadajte 8-ciferný PIN. Pri chybnej obrazovke alebo prázdnej priehradke použite formulár v dolnej časti e-mailu BRT na vyzdvihnutie.

## Balík BRT mešká, stratil sa alebo je poškodený

BRT označuje svoje dodacie lehoty za orientačné. Ak sa sledovanie prestane hýbať, spýtajte sa obchodu, ktorý má zmluvu s BRT, alebo pobočky uvedenej v sledovaní, prípadne vyberte „The delivery is delayed“ na stránke [Podpora](https://services.brt.it/en/support) BRT; pozrite si [sledovanie, ktoré sa neaktualizuje](guide:tracking-not-updating).

Pri strate alebo poškodení: ak ste platili prepravné náklady, použite formulár škôd BRT s fotografiami; ak nie, oznámte to odosielateľovi. Pri dverách uveďte viditeľné poškodenie na nákladnom liste konkrétne (BRT uvádza, že všeobecné výhrady sa nepočítajú) a skryté poškodenie nahláste písomne do 8 kalendárnych dní od prevzatia pri balíkoch v rámci Talianska.

Sťažnosť môžu podať aj príjemcovia: priložte reklamačný formulár BRT (PDF na stránke [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/)) k formuláru na services.brt.it/it/form-agcom. BRT odpovie do 45 dní. Bez uspokojivej odpovede nasleduje zmierovacie konanie cez conciliazioni@brt.it s Casa del Consumatore, do ktorej sa musíte prihlásiť (50 € ročne, 25 € pri sporoch do 50 €), a potom regulátor AGCOM. Pri balíku [označenom ako doručený, ale nedostaný](guide:delivered-not-received) sa najprv opýtajte susedov a rodiny a potom použite príslušné hlásenie na stránke podpory BRT; cesta sťažnosti nasleduje potom.

## Kontaktné číslo a zákaznícka podpora BRT

Kanály BRT pre príjemcov podľa stavu z 5. novembra 2026:

- **Formuláre** cez stránku [Podpora](https://services.brt.it/en/support) BRT, ktorá nahradila Contact us: vyberte svoj prípad (meškanie, poškodenie, doručené ale nedostané a podobne) a dostanete sa k formuláru hlásenia. Neuvádza žiadne telefónne číslo.
- **Bezplatná linka** 800 278 708, pondelok až piatok 8:30 – 18:30, podľa talianskej charty služieb BRT. BRT neuvádza, či funguje zo zahraničia.
- **E-mail** assistenzaclienti@brt.it, taktiež podľa charty, s vaším menom, priezviskom, PSČ vyzdvihnutia a doručenia a BRTcode, inak BRT neodpovie.
- **Chat** na brt.it, alebo vaša **pobočka** cez [vyhľadávač pobočiek](https://services.brt.it/en/customer-service/search-for-a-branch).

Číslo v Bologni na dokumentoch BRT je jeho kancelária, nie zákaznícka podpora.

> Dňa 16. apríla 2026 varovalo BRT pred falošnými SMS a e-mailami zneužívajúcimi jeho meno, napríklad o zmeškaných doručeniach. Skontrolujte odosielateľa a pri pochybnostiach neklikajte na odkazy ani neotvárajte prílohy.

## Sledovanie balíkov BRT cez Peek

[Peek](/) rozpoznáva 12-, 14- a 15-ciferné čísla BRT a jeho ID balíkov začínajúce na `EOB`. Pri ID `EOB` a väčšine 15-ciferných čísel je BRT jediný dopravca, ktorého sa pýta, bez ohľadu na vašu krajinu; pri 12 čísliciach sa pýta BRT spolu s ďalšími dopravcami používajúcimi tento tvar. Pri 14 čísliciach sa pýta BRT rovno, popri sieťach DPD, ak je vašou krajinou Taliansko (v aplikáciách pre iPhone a Android oblasť nastavená v telefóne; v prehliadači krajina, z ktorej balík pridávate); inde sa zvyčajne najprv pýta sietí DPD a ďalších dopravcov a BRT až vtedy, keď číslo nepozná žiaden z nich. Odkazy z vas.brt.it s `brtCode=` fungujú tiež; 19-ciferné kódy BRTcode a odkazy mybrt.it nefungujú.

Peek zobrazuje anglické stavy BRT s tým rozdielom, že vyzdvihnutie v boxe alebo fermopointe sa zobrazí ako „Delivered“. Keď je Peek nastavený na taliančinu, vidíte namiesto toho talianske znenia BRT a „Consegnata“ pri doručení; balík so skenom, ktorý Peek pozná len v angličtine, napríklad z boxu, zostane v angličtine. Miesto každého skenu umiestňuje na mapu, ukazuje hmotnosť a môže vás upozorniť pri zmene stavu. Vynecháva odosielateľa, príjemcu, referenciu obchodníka, počet balíkov a objem. Neukazuje žiadne podrobnosti o výdajnom mieste. BRT neuvádza očakávaný deň, no pri 14-cifernom čísle môže Peek ukázať odhad doručenia zo sledovania DPD, ktoré čísla BRT tiež číta, alebo od Chronopostu, ak balík do Talianska priviezol Chronopost. Odhad zmizne, len čo uplynie jeho deň, alebo skôr, ak BRT balík doručí či vráti, uloží na výdajnom mieste, urobí neúspešný pokus o doručenie alebo nahlási problém. Časy skenov BRT nenesú časové pásmo: Peek ich číta v talianskom čase alebo v miestnom čase depa v zahraničí a vlastnú históriu BRT uvádza v poradí BRT.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty v deň, keď balík vyjde na doručenie, od 6:00 miestneho času, prípadne keď odhad DPD alebo Chronopostu dáva časové okno, od pol hodiny pred jeho otvorením, kým odpovedá vlastné sledovanie BRT alebo DPD (každých 5 minút, keď sledovanie DPD vyžaduje prehliadač; len cez sledovacie služby každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze.

## Otázky o sledovaní BRT

### Kde je moja zásielka BRT?

Povie vám to najnovší riadok sledovania BRT: `ARRIVED AT DEPOT` uvádza pobočku, ktorá ju má, `FOR DELIVERY` znamená, že je u kuriéra. Zatiaľ nič? Možno sa ešte nedostala k BRT.

### Je BRT to isté ako DPD?

Nie celkom: obe sú značky skupiny Geopost. Pri balíku opúšťajúcom Taliansko v sieti DPD odkazuje detail sledovania BRT na sledovanie DPD.

### Ako dlho trvá doručenie cez BRT?

Všeobecne 24 až 48 hodín v Taliansku, uvádza BRT, plus 12 až 24 hodín pre Kalábriu, Sicíliu, Sardíniu a miesta vzdialené vyše 800 km; 48 až 72 hodín do väčšiny európskych krajín.

### Kde je najbližšie výdajné miesto BRT?

[Vyhľadávanie fermopoint](https://www.brt.it/en/brt-fermopoint/) BRT nájde najbližšie prevádzky BRT-fermopoint. Balíky nad 20 kg sa do nich nedajú poslať.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, doručenia, uloženia, časy, škody
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – kde sa BRTcode vyskytuje
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?“
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – dĺžky, okná vyhľadávania
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – uloženia, poplatky, pobočky, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, vyhľadávač fermopoint
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – obchody, víkendy, 10 dní
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR kód, PIN, limity
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – splnomocnenci
- [BRT: Support](https://services.brt.it/en/support) – formuláre hlásení, meškania, doručené ale nedostané
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – pokusy, uloženia, škody, kontakty, 45 dní
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – sťažnosti, zmierovacie konanie, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – príjemcovia môžu podať
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – členský poplatok
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – dohodnuté dni uloženia
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – falošné správy
- [DPD: Home](https://www.dpd.com/en/) – značky Geopost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta, časové okná DPD a Chronopostu
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – ako často Peek kontroluje: až každých 10 minút, kým je balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, každé 2 alebo 5 pri doručovaní, pol hodiny pred časovým oknom, každú hodinu cez sledovacie služby (až každých 15 minút pri doručovaní), inak každú hodinu
:::
