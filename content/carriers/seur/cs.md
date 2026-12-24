---
title: SEUR sledování zásilky: čísla, stavy a místa Pickup
description: Sledujte zásilku SEUR ve Španělsku: jak číslo vypadá, co znamenají španělské stavy SEUR, místa Pickup, zmeškaná doručení a kontakt na SEUR.
slug: seur-sledovani-zasilek
published: 2026-11-29
updated: 2026-12-24
---

SEUR je španělský balíkový a expresní dopravce, součást skupiny Geopost, která provozuje také DPD. Zásilku můžete sledovat bez účtu na sledovací stránce SEUR miSEUR na seur.com, pomocí sledovacího odkazu SEUR nebo vložením čísla do pole výše.

## Sledovací číslo SEUR: jak vypadá a kde ho najít

Čísla SEUR mají obvykle 14 nebo 21 číslic a funguje také 7místný kód:

| Tvar (vymyšlený) | Co to je |
| --- | --- |
| `19999999999980` | 14 číslic |
| `739204815620374815264` | 21 číslic |
| `7392048` | 7 číslic |

Podívejte se do e-mailu z obchodu o odeslání nebo na stránku své objednávky. Nemáte vůbec žádné číslo? Podívejte se na [jak najít své sledovací číslo](guide:find-tracking-number).

Čtrnáct číslic odpovídá i dopravcům DPD, BRT a dalším, proto zkontrolujte, kterého dopravce uvádí e-mail obchodu.

## Co znamenají sledovací stavy SEUR

Sledovací web SEUR je dostupný ve španělštině a angličtině. Níže uvedené stavy jsou španělské, velkými písmeny, přesně tak, jak je píše SEUR.

| Stav SEUR | Co to pro vás znamená |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Odesílatel vytvořil zásilku. SEUR balík ještě nemá. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Je objednaný svoz: SEUR balík ještě nemá. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Objednaný svoz byl změněn. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kurýr má svoz na trase pro daný den (*REPATIDOR* je pravopis SEUR). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kurýr zásilku nemohl vyzvednout: odesílatel měl zavřeno nebo nebyl přítomen. Nejde o neúspěšné doručení k vám: Peek nadále zobrazuje „Label created“. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kurýr balík vyzvedl: má ho SEUR. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Odesílatel balík podal na výdejním místě SEUR Pickup, odkud ho SEUR vyzvedne. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR balík převzal na svém výchozím depu a je na cestě. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Na cestě do depa, které doručuje ve vaší oblasti. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | Na depu, které doručuje ve vaší oblasti, přičemž rozvozová trasa teprve čeká: ještě není na rozvozu, takže Peek zobrazuje „In transit“ (*EN ENVÍO* je pravopis SEUR). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Byl dohodnut den doručení. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Zpožděno: doručení může proběhnout později, než bylo plánováno. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Dnes na rozvozu. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Na rozvozu, u balíku z jiné země nebo do jiné země. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Zmeškané doručení: nikdo nebyl k zastižení nebo bylo zavřeno. Můžete si domluvit nový termín. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Nedoručeno: doručovací adresa je nesprávná. Peek zobrazuje „Delivery attempted“. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Nedoručeno: adresa je nesprávná nebo neaktuální. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Nedoručeno: požadované místo SEUR Pickup zásilku nemohlo přijmout. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Připraveno k vyzvednutí na místě SEUR Pickup. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Doručeno. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Doručeno sousedovi. |

Zpráva o zpoždění neuvádí důvod ani délku. Zásilky procházející celnicí zobrazují před doručením také celní kroky, například příchod na celnici a proclení.

## Doručování SEUR, místa Pickup a zmeškaná doručení

**Zmeškané doručení.** Sledování ukazuje `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` a můžete si domluvit nový termín. Pokud je doručení přesunuto na místo SEUR Pickup, zobrazí se `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**Místa SEUR Pickup a boxy.** SEUR má tisíce obchodů Pickup a výdejních boxů; nejbližší najdete na seur.com. Jakmile tam váš balík dorazí, sledování ukazuje `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, a po vyzvednutí v obchodě `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Když požadované místo Pickup balík nemohlo přijmout, sledování hlásí `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Pokud ho nemohl přijmout box, stav `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` znamená, že musíte zvolit jiné výdejní místo.

## Balík SEUR je zpožděný, ztracený nebo poškozený

SEUR vrací stejnou odpověď „nenalezeno“ jak pro příliš novou zásilku, která se ještě nezobrazuje, tak pro číslo, které nezná, proto dejte nové zásilce trochu času. Pokud číslo ani poté není nalezeno, zeptejte se odesílatele, zda byl balík předán. Uplynul očekávaný den? Podívejte se na [sledování, které se neaktualizuje](guide:tracking-not-updating).

Kdo jedná: pokud jste nakupovali online, začněte u obchodu. Podle pravidel EU odpovídá prodávající za poškození vašeho zboží, dokud ho neobdržíte.

Označeno jako doručené, ale nemáte ho? Pokud sledování uvádí `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, zeptejte se nejprve sousedů; podívejte se na [doručeno, ale nedorazilo](guide:delivered-not-received).

## Zákaznický servis SEUR

Pro zákaznický servis SEUR přejděte do sekce podpory miSEUR na seur.com.

> V únoru 2021 varoval španělský národní institut pro kybernetickou bezpečnost INCIBE před falešnými SMS se jménem SEUR: odkaz vedl na kopii stránek SEUR, která požadovala malou platbu za účelem krádeže údajů o kartě. Jeho doporučení zní: na odkaz neklikejte, zadejte adresu SEUR ručně do prohlížeče a zásilku zkontrolujte tam; pokud jste zadali údaje o kartě, co nejdříve kontaktujte svou banku. Dne 11. prosince 2026 SEUR potvrdil neoprávněný přístup k osobním údajům: může jít o jména, poštovní adresy, telefonní čísla a e-mailové adresy ([oznámení SEUR, ve španělštině](https://www.seur.com/es/informacion-servicios/)). Falešná zpráva, která chce peníze nebo údaje, proto může působit věrohodněji než obvykle.

## Sledování zásilek SEUR pomocí Peeku

[Peek](/) se SEUR ptá na 21místná čísla přímo. U 14 číslic osloví pravděpodobné dopravce současně, pro čtenáře ve Španělsku se SEUR na prvním místě. Zobrazí se „Checking tracking services…“ a poté „SEUR has this parcel.“, pokud balík zná jen SEUR; jinak stiskněte „Change“ a vyberte SEUR. Stejně postupujte u 7místného čísla: SEUR je používá opakovaně, takže se na ně Peek u SEUR sám neptá. Funguje i odkaz miSEUR nebo odkaz na živé sledování s `tracking=`, a není potřeba PSČ. 21místné číslo s `000` na 13. až 15. pozici, jehož poslední číslice funguje i jako kontrolní číslice Australia Post, se považuje za číslo [Australia Post](carrier:australia-post): vyberte SEUR pomocí „Change“.

Peek zobrazuje stav, historii a hmotnost. SEUR u svých skenů neuvádí místo, takže se na mapě nic nezobrazuje. Časy skenů SEUR nemají spolehlivé časové pásmo, takže je Peek čte v madridském čase a zobrazuje vlastní historii SEUR. Vícekusové zásilky jsou sledovány pouze prostřednictvím jiných sledovacích služeb. Můžete dostávat upozornění při změně stavu.

## Otázky o sledování SEUR

### Proč sledování SEUR nefunguje?

Zásilka může být příliš nová: SEUR vrací stejnou odpověď „nenalezeno“ u čerstvé zásilky i u neznámého čísla. Pokud to přetrvává, zeptejte se odesílatele, zda byl balík předán.

### Co znamená zpráva SEUR o zpoždění?

SEUR označil zpoždění a doručení může proběhnout později, než bylo plánováno; důvod ani délku neuvádí. Peek ponechává balík ve fázi, kterou měl před touto zprávou. Vyčkejte na další sken a pokud uplyne očekávaný den, kontaktujte SEUR nebo obchod.

### Je SEUR totéž co DPD?

Ne tak docela: SEUR je jednou z doručovacích značek skupiny Geopost vedle DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR mezi doručovacími značkami skupiny, spolu s DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – expresní přeprava ve Španělsku, obchody Pickup a výdejní boxy
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – prodávající odpovídá za poškození, dokud zboží neobdržíte
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (španělsky)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – varování z února 2021: falešná SMS, malá platba, údaje o kartě, zadat adresu ručně, kontaktovat banku
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – vyhledání bez účtu, sledování ve španělštině a angličtině, tvary čísel, stavy a fáze, odpověď „nenalezeno“, stránka podpory, co Peek načítá
:::
