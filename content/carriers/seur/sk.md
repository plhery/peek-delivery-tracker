---
title: SEUR sledovanie zásielky: čísla, stavy a miesta Pickup
description: Sledujte zásielku SEUR v Španielsku: ako číslo vyzerá, čo znamenajú španielske stavy SEUR, miesta Pickup, zmeškané doručenia a kontakt na SEUR.
slug: seur-sledovanie-zasielok
published: 2026-11-29
updated: 2026-12-24
---

SEUR je španielsky balíkový a expresný dopravca, súčasť skupiny Geopost, ktorá prevádzkuje aj DPD. Zásielku môžete sledovať bez účtu na sledovacej stránke SEUR miSEUR na seur.com, pomocou sledovacieho odkazu SEUR alebo vložením čísla do poľa vyššie.

## Sledovacie číslo SEUR: ako vyzerá a kde ho nájsť

Čísla SEUR majú zvyčajne 14 alebo 21 číslic a funguje aj 7-miestny kód:

| Tvar (vymyslený) | Čo to je |
| --- | --- |
| `19999999999980` | 14 číslic |
| `739204815620374815264` | 21 číslic |
| `7392048` | 7 číslic |

Pozrite sa do e-mailu z obchodu o odoslaní alebo na stránku vašej objednávky. Nemáte vôbec žiadne číslo? Pozrite si [ako nájsť svoje sledovacie číslo](guide:find-tracking-number).

Štrnásť číslic sedí aj pre DPD, BRT a ďalších dopravcov, preto skontrolujte, ktorého dopravcu uvádza e-mail z obchodu.

## Čo znamenajú sledovacie stavy SEUR

Sledovací web SEUR je v španielčine a angličtine. Stavy uvedené nižšie sú v španielčine, veľkými písmenami, presne tak, ako ich píše SEUR.

| Stav SEUR | Čo to znamená pre vás |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Odosielateľ vytvoril zásielku. SEUR balík ešte nemá. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Zvoz je objednaný: SEUR balík ešte nemá. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Objednaný zvoz sa zmenil. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kuriér má zvoz v dennom rozvrhu (*REPATIDOR* je pravopis SEUR). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kuriér ho nemohol vyzdvihnúť: odosielateľ mal zatvorené alebo nebol prítomný. Nejde o neúspešné doručenie k vám: Peek stále zobrazuje „Label created“. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kuriér balík vyzdvihol: má ho SEUR. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Odosielateľ ho podal na mieste SEUR Pickup, kde ho SEUR vyzdvihne. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR ho prijal vo svojom východiskovom depe a balík je na ceste. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Na ceste do depa, ktoré doručuje vo vašej oblasti. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | V depe, ktoré doručuje vo vašej oblasti, s rozvozovou trasou, ktorá ešte len nasleduje: ešte nie je na doručení, takže Peek zobrazuje „In transit“ (*EN ENVÍO* je pravopis SEUR). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Bol dohodnutý deň doručenia. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Meškanie: doručenie môže prísť neskôr, ako bolo plánované. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Dnes na doručení. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Na doručení, pri balíku z inej krajiny alebo do inej krajiny. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Zmeškané doručenie: nikto nebol doma alebo bolo zatvorené. Môžete si dohodnúť nový termín. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Nedoručené: adresa doručenia je nesprávna. Peek zobrazuje „Delivery attempted“. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Nedoručené: adresa je nesprávna alebo neaktuálna. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Nedoručené: požadované miesto SEUR Pickup ho nemohlo prijať. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Pripravené na vyzdvihnutie na mieste SEUR Pickup. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Doručené. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Doručené susedovi. |

Správa o meškaní neuvádza dôvod ani dĺžku. Balíky, ktoré prechádzajú colnicou, zobrazujú pred doručením aj colné kroky, ako je príchod na colnicu a preclenie.

## Doručenie SEUR, miesta Pickup a zmeškané doručenia

**Zmeškané doručenie.** Sledovanie zobrazuje `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` a môžete si dohodnúť nový termín. Ak sa doručenie presunie na miesto SEUR Pickup, uvidíte `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**Miesta SEUR Pickup a balíkoboxy.** SEUR má tisíce obchodov Pickup a balíkoboxov; najbližší nájdete na seur.com. Keď tam váš balík dorazí, sledovanie zobrazuje `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, a po vyzdvihnutí v obchode `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Keď požadované miesto Pickup nemohlo balík prijať, sledovanie uvádza `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Ak ho nemohol prijať balíkobox, `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` znamená, že musíte vybrať iné miesto.

## Balík SEUR mešká, stratil sa alebo je poškodený

SEUR dáva rovnakú odpoveď „nenájdené“ pri zásielke, ktorá je príliš nová na zobrazenie, ako aj pri čísle, ktoré nepozná, preto dajte novej zásielke trochu času. Ak sa číslo stále nenachádza, opýtajte sa odosielateľa, či balík odovzdal. Očakávaný deň už prešiel? Pozrite si [sledovanie, ktoré sa neaktualizuje](guide:tracking-not-updating).

Kto koná: ak ste nakupovali online, obráťte sa najprv na obchod. Podľa pravidiel EÚ je predávajúci zodpovedný za poškodenie vášho tovaru dovtedy, kým ho neprevezmete.

Označené ako doručené, ale nemáte ho? Ak sledovanie hovorí `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, najprv sa opýtajte susedov; pozrite si [doručené, ale nedorazilo](guide:delivered-not-received).

## Zákaznícky servis SEUR

Pre zákaznícky servis SEUR prejdite do sekcie podpory miSEUR na seur.com.

> Vo februári 2021 varoval španielsky národný inštitút pre kybernetickú bezpečnosť INCIBE pred falošnými SMS v mene SEUR: odkaz viedol na kópiu stránky SEUR, ktorá žiadala malú platbu na odcudzenie údajov o karte. Jeho rada: neklikajte na odkaz, zadajte adresu SEUR ručne do prehliadača na kontrolu balíka, a ak ste zadali údaje o karte, čo najskôr kontaktujte svoju banku. Dňa 11. decembra 2026 SEUR potvrdil neoprávnený prístup k osobným údajom: môže ísť o mená, poštové adresy, telefónne čísla a e-mailové adresy ([oznámenie SEUR, v španielčine](https://www.seur.com/es/informacion-servicios/)). Falošná správa, ktorá žiada peniaze alebo údaje, preto môže pôsobiť vierohodnejšie ako zvyčajne.

## Sledovanie balíkov SEUR cez Peek

[Peek](/) sa pýta SEUR na 21-miestne čísla priamo. Pri 14 čísliciach sa naraz pýta pravdepodobných dopravcov, pričom pre čitateľov v Španielsku je SEUR na prvom mieste. Uvidíte „Checking tracking services…“ a potom „SEUR has this parcel.“, keď balík pozná len SEUR; inak stlačte „Change“ a vyberte SEUR. Rovnako postupujte pri 7-miestnom čísle: SEUR ich opakovane používa, takže sa Peek na takéto číslo u SEUR sám nepýta. Funguje aj odkaz miSEUR alebo odkaz živého sledovania s `tracking=` a PSČ nie je potrebné. 21-miestne číslo s `000` na 13. až 15. pozícii, ktorého posledná číslica funguje aj ako kontrolná číslica Australia Post, sa považuje za číslo [Australia Post](carrier:australia-post): vyberte SEUR cez „Change“.

Peek zobrazuje stav, históriu a hmotnosť. SEUR pri svojich skenoch neuvádza miesto, takže sa na mape nič nezobrazuje. Časy skenov SEUR nemajú spoľahlivé časové pásmo, preto ich Peek číta v madridskom čase a zobrazuje vlastnú históriu SEUR. Viackusové zásielky sa sledujú len prostredníctvom iných sledovacích služieb. Môžete dostávať upozornenia pri zmene stavu.

## Otázky o sledovaní SEUR

### Prečo sledovanie SEUR nefunguje?

Zásielka môže byť príliš nová: SEUR dáva rovnakú odpoveď „nenájdené“ pre nedávnu zásielku ako pre číslo, ktoré nepozná. Ak to pretrváva, opýtajte sa odosielateľa, či bol balík odovzdaný.

### Čo znamená správa SEUR o meškaní?

SEUR označil meškanie a doručenie môže prísť neskôr, ako bolo plánované; dôvod ani dĺžku neuvádza. Peek ponecháva balík vo fáze, ktorú mal pred správou. Počkajte na ďalší sken a ak očakávaný deň prejde, kontaktujte SEUR alebo obchod.

### Je SEUR to isté ako DPD?

Nie celkom: SEUR je jednou z doručovacích značiek skupiny Geopost popri DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR medzi doručovacími značkami skupiny, spolu s DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – expresná preprava v Španielsku, obchody Pickup a balíkoboxy
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – predávajúci zodpovedá za poškodenie, kým tovar neprevezmete
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (v španielčine)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – upozornenie z februára 2021: falošná SMS, malá platba, údaje o karte, zadať adresu ručne, kontaktovať banku
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – vyhľadanie bez účtu, sledovanie v španielčine a angličtine, tvary čísel, stavy a fázy, odpoveď „nenájdené“, stránka podpory, čo Peek číta
:::
