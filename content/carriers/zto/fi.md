---
title: ZTO Express -seuranta: 中通快递-numerot, tilat ja tuki
description: Seuraa ZTO Express (中通快递) -pakettia Kiinassa: 12- ja 14-numeroiset koodit, 已签收 ja 已代收, ZTO International 771 -numerot, toimitusajat ja 95311.
slug: zto-express-paketin-seuranta
published: 2026-12-04
updated: 2026-12-04
---

Seuraa Manner-Kiinassa kulkevaa ZTO Express (中通快递, Zhongtong) -pakettia liittämällä sen 12- tai 14-numeroinen (`7`-alkuinen) rahtikirjanumero (`运单号`) yllä olevaan kenttään tai [ZTO:n kiinalaiseen seurantaan](https://www.zto.com/check). Shanghaissa 8. toukokuuta 2002 perustettu ZTO (38,52 miljardia pakettia vuonna 2025) kuljettaa paketteja Kiinan sisällä, kuten verkkotilauksia kiinalaiseen osoitteeseen tai huolitsijan varastoon, jossa `已签收` ("Signed for") tarkoittaa huolitsijan vastaanottaneen paketin. Kansainväliset lähetykset kulkevat [ZTO Internationalin](carrier:zto-international) kautta `771`-numeroilla osoitteessa ztoglobal.com, ja ZTO:n Manner-Kiinan tukilinja on `95311`.

## ZTO Express -seurantanumero: miltä se näyttää

ZTO kutsuu sitä rahtikirjanumeroksi (`运单号`). Peek tuntee kaksi muotoa. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `784920573280` | 12 numeroa: ZTO Express -rahtikirja, mutta myös [FedEx](carrier:fedex), [SF Express](carrier:sf-express) ja muut käyttävät 12 numeroa. |
| `73184920573649` | 14 numeroa alkaen numerolla 7: myös ZTO Express, muoto jonka DPD, SEUR, BRT ja muut jakavat. |
| `77100000000000` | 771 ja 11 numeroa lisää: ZTO Internationalin muoto. Peek kysyy ensin ZTO Internationalilta. |

Välilyönneillä ei ole merkitystä Peekissä. ZTO:n oma seuranta ottaa enintään 10 numeroa kerrallaan pilkulla tai välilyönnillä erotettuna.

**Mistä se löytyy.** Lähettäjä, yleensä kauppa, säilyttää oman kappaleensa rahtikirjasta (`发件联`) ja antaa numeron tilauksen toimitustiedoissa. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**ZTO:n sivustolla.** Kirjoita numero sivulla zto.com/check ja paina `查询` (haku). Seuranta saattaa ensin pyytää ratkaisemaan palapelin. Saat jokaisen päivityksen heti skannaamalla sivun QR-koodin WeChatilla.

## ZTO Express -seurantatilojen selitykset

Jokaisella skannauksella on lyhyt vaiheen nimi kiinaksi. Peek näyttää sen englanniksi:

| ZTO ilmoittaa | Peek näyttää | Peekin tila | Mitä se tarkoittaa sinulle |
| --- | --- | --- | --- |
| `已取件` | "Collected" | Received by carrier | ZTO:n kuriiri nouti sen lähettäjältä. |
| `已收件` | "Received" | Received by carrier | ZTO:n toimipiste on ottanut sen vastaan. |
| `运输中` | "In transit" | In transit | Matkalla ZTO:n keskusten ja toimipisteiden välillä. |
| `派件中` | "Out for delivery" | Out for delivery | Kuriirilla jakelukierroksella. |
| `已代收` | "Held at a collection point for the recipient" | Ready for pickup | Noutopiste, kuten pakettiasema, otti sen puolestasi vastaan. Käy noutamassa se. |
| `已签收` | "Signed for" | Delivered | Joku kuittasi sen (`签收`): sinä, joku puolestasi tai varasto, johon se lähetettiin. |
| `异常通知` | "Exception notice" | Needs attention | ZTO kirjasi ongelman. Peek näyttää vain vaiheen: koko rivi näkyy ZTO:n omassa seurannassa. |

Muut vaiheet, kuten palautus tai uudelleenohjaus, säilyvät Peekissä ZTO:n kiinankielisinä sanoina.

**Lähetetty huolitsijalle?** Silloin `已签收` tarkoittaa, että huolitsijan varasto kuittasi sen ja ZTO:n osuus on ohi: huolitsijan oma numero jatkaa tästä. ZTO:lla on myös kansainvälinen yhdistelypalvelu (`中通国际集运`), joka pakkaa paketit yhteen varastossa ja lähettää ne yhtenä eteenpäin; soita sitä varten numeroon 95311 Manner-Kiinassa ja pyydä kansainvälistä palvelua.

## ZTO Express -toimitus Kiinassa: kuriirit, asemat ja automaatit

Manner-Kiinassa ZTO:n kuriiri tuo paketin tai se odottaa pakettiasemalla (`驿站`), noutopisteessä tai älypakettiautomaatissa (`智能快件箱`) osoitteen lähellä: ZTO:n palvelusopimus lähettäjien kanssa sallii kaikki nämä. Kiinan pikakuljetusmarkkinoiden hallintosäännöt (Express Market Administration Measures), voimassa 1. maaliskuuta 2024 lähtien, edellyttävät suostumustasi automaatin tai aseman käyttöön ja antavat oikeuden tarkistaa paketti rahtikirjaa vasten toimitettaessa, katsoa sisään tai kieltäytyä siitä, jos pakkaus on näkyvästi vaurioitunut tai sisältö särkyvää.

ZTO:n sopimus pyytää myös kuvaamaan videolle ovelle, automaattiin tai asemalle jätetyn paketin noudon ja avaamisen todisteeksi. Sovitusti tehty toimitus katsotaan vahvistetuksi, ellei kukaan tee kirjallista huomautusta kolmen päivän kuluessa.

ZTO:n UKK:sta:

- **Ei noutokoodia automaattiin?** Etsi osoitettasi palveleva toimipiste ZTO:n [toimipistehaulla](https://www.zto.com/service/station) (`服务网点查询`) ja soita sinne, tai anna rahtikirjanumero numeroon 95311, josta saat kuriirin tai toimipisteen numeron.
- **Pyydetäänkö maksua liian kauan automaatissa olleesta paketista?** ZTO kehottaa painamaan ohita (`跳过`) noutaessasi, jolloin et maksa mitään.
- **Pyydetäänkö toimitusmaksua?** Jakelutoimipiste ei saa periä sinulta minkäänlaista toimitusmaksua.
- **Ilmoitettiinko sinun olevan toimitusalueen ulkopuolella?** Nouda paketti toimipisteestä tai pyydä lähettäjää lähettämään se toisella kuriirilla.
- **Väärä osoite?** Sitä ei voi muuttaa, kun paketti on jakelussa tai toimitettu. Sitä ennen lähettäjä voi kysyä lähettäneeltä ZTO-toimipisteeltä; muutoksen onnistuminen riippuu paketin sijainnista.

## ZTO-paketti ei päivity, katosi tai palautui

**Ei vielä mitään.** Jos ZTO:n seuranta ei löydä numerolla mitään, tarkista se myyjältä. Sillä välin ZTO Expressin alle merkitty paketti näyttää "Waiting for ZTO Express" ja ilman kuljetusyhtiötä oleva "No tracking history yet".

**Ei päivitystä.** Kun matkalla olevalla paketilla ei ole uutta skannausta 4 päivään, Peek mainitsee pakettien usein hiljenevän ja lisää "Get help from ZTO Express" -linkin ZTO:n yhteystietosivulle. Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [pakettien seuranta Kiinasta](guide:tracking-from-china).

**Kadonnut tai vahingoittunut (Manner-Kiinassa).** Kysy myyjältä: ZTO:n sopimuksen mukaan lähettäjä tekee kirjallisen vaatimuksen 30 päivän kuluessa katoamisen tai vahingon havaitsemisesta. Ilman vakuutusta (`保价`) ZTO maksaa enintään 500 juania; vakuutettu paketti korvataan ilmoitettuun arvoon asti. Ehjän pakkauksen sisältä puuttuva tai vahingoittunut sisältö ei kuulu korvauksen piiriin, joten tarkista paketti vastaanottaessasi sen. Katso [kadonneet paketit](guide:lost-parcel).

**Palautettu.** Manner-Kiinassa ZTO voi lähettää paketin takaisin, jos osoite on epäselvä, kieltäydyt siitä tai kaksi toimitusyritystä epäonnistuu ZTO:sta riippumattomasta syystä. Katso [palautettu lähettäjälle](guide:returned-to-sender).

**Toimitettu, mutta pakettia ei löydy.** `已代收` tarkoittaa, että noutopiste säilyttää sitä sinulle, ja `已签收`, että joku kuittasi sen, ei välttämättä sinä. Tarkista lähistön pakettiasemat ja automaatit, rakennuksesi vastaanotto sekä huolitsija, jos paketti meni sinne. Valituksen tekemiseksi Manner-Kiinassa anna rahtikirjanumero ZTO:n asiakaspalveluun numerossa 95311 tai käytä valituslomaketta (`投诉反馈`), joka vaatii kirjautumisen. Jos ZTO:n vastaus ei tyydytä sinua tai ei tule ajoissa, Kiinan säännöt antavat oikeuden valittaa postiviranomaisille. Katso [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

## ZTO Expressin yhteystiedot ja asiakaspalvelu

ZTO ilmoittaa:

- **95311**: valtakunnallinen asiakaspalvelunumero Manner-Kiinassa (`全国统一客服热线`), klo 08:30–17:30 UKK:n mukaan. ZTO:n englanninkielinen sivusto kutsuu sitä nimellä "Customer Service Hotline".
- **95720**: numero, josta ZTO:n kuriirit soittavat sinulle (`中通业务员专属外呼号码`).
- **Verkkoasiakaspalvelu** (`在线客服`) osoitteessa zto.com sekä ZTO:n WeChat-minisovellus ja mobiilisovellus.

ZTO Internationalin numerot löydät sen sivulta. Itse tilausta koskevissa asioissa kysy myyjältä: myyjä tilasi ZTO:n, et sinä.

## ZTO Express -paketin seuranta Peekillä

Liitä numero [Peekiin](/): se seuraa yli 4 500 kuljetusyhtiötä. Pelkkä liitetty ZTO-numero ei riitä siihen, että Peek kysyisi ensin ZTO Expressiltä. Se kysyy osalta muista samaa muotoa käyttävistä kuljetusyhtiöistä (FedEx, DHL, BRT ja Colis Privé 12 numerolle, ei koskaan ZTO; DPD, SEUR ja BRT 14 numerolle; ZTO International ensin 771-numerolle), sitten seurantapalveluilta, ja näyttää sillä välin "Checking tracking services…". Jos ne löytävät paketin ja nimeävät ZTO Expressin, Peek kirjaa sen sinne ja kysyy ZTO:lta seuraavalla tarkistuksella. Seurantapalvelujen jälkeen 73- tai 79-alkuisille 14-numeroisille numeroille Peek tarkistaa ZTO:n oman seurannan selaimessa ja kirjaa paketin ZTO Expressille, jos se on ZTO:lla. Jos mitään ei löydy, numeron alla lukee "not found yet · Peek keeps checking". Jotta Peek lukisi ZTO:n oman seurannan heti alusta, napauta "Change" ja valitse ZTO Express kohdasta "Fits this number", tai hae ZTO tai 中通快递 (pelkkä 中通 tuo esiin myös ZTO Internationalin). Jo lisätyssä paketissa käytä toimintoa "Change carrier". Peekin ZTO-haku hyväksyy vain kaksi yllä mainittua muotoa: kaikille muille se ilmoittaa, että ZTO Express "doesn’t issue numbers like this one".

Peek lukee ZTO:n oman seurannan ja avaa selaimen, kun ZTO pyytää tarkistusta. Jokaisesta skannauksesta se näyttää vaiheen (taulukko yllä), sen tehneen ZTO-toimipisteen paikkakunnan (toimipisteen kiinankielisen nimen, jos Peek ei pysty paikantamaan sitä) ja tarkan ajan laitteesi aikavyöhykkeessä (peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historian alla oleva rivi nimeää sen). Se jättää pois ZTO:n koko rivin kustakin skannauksesta ja sen mukana kuriirien yhteystiedot, puhelinnumerot sekä vastaanottajan nimen ja osoitteen, eikä näytä arvioitua toimituspäivää. ZTO:n julkinen seuranta voi jättää pois paketin varhaisimmat skannaukset, ja samoin voi Peek. Peek seuraa vain ZTO-numeroa: huolitsijan numero lisätään erillisenä pakettina.

Kun pidät paketin auki tai toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa jopa 10 minuutin välein ja jopa 2 minuutin välein (5 minuutin välein, kun ZTO-haku avasi selaimen) klo 6:00 paikallista aikaa alkaen päivänä, jona ZTO skannaa paketin jakeluun, kun ZTO:n oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja samana päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa puolestasi yhteyttä ZTO:hon, huolitsijaan tai myyjään.

## Kysymyksiä ZTO Expressin seurannasta

### Onko ZTO Express (中通快递) luotettava?

Kyllä. Shanghaissa 8. toukokuuta 2002 perustettu ZTO Express listautui New Yorkissa (27. lokakuuta 2016) ja Hongkongissa (29. syyskuuta 2020), käsitteli 38,52 miljardia pakettia vuonna 2025 ja kertoo verkostossaan olleen yli 31 000 palvelupistettä vuonna 2025, kattaen yli 99% Kiinan piireistä ja maakunnista.

### Mikä on ero ZTO Expressin ja ZTO Internationalin välillä?

Yksi konserni, kaksi palvelua ja kaksi seurantaa: ZTO Express toimittaa Manner-Kiinassa (ei Hongkongissa, Macaossa tai Taiwanissa) 12- tai 14-numeroisilla (`7…`) numeroilla osoitteessa zto.com/check, kun taas ZTO International hoitaa rajat ylittävät lähetykset 14-numeroisilla `771`-numeroilla osoitteessa ztoglobal.com.

### Kauanko ZTO Expressin toimitus kestää?

Ohjeena ZTO:n UKK mainitsee seuraavan päivän maakunnan sisällä sekä Jiangsun, Zhejiangin, Shanghain ja Anhuin välillä, 3–5 päivää muiden maakuntien välillä ja 5–7 päivää joillekin syrjäisille alueille. Jos tilaus menee ensin huolitsijan varastoon, lisää siihen huolitsijan kansainvälinen kuljetusaika.

### Mitä 已签收 ja 已代收 tarkoittavat ZTO Express -seurannassa?

`已签收` ("Signed for", Delivered) tarkoittaa, että sinä, joku puolestasi tai huolitsijan varasto kuittasi paketin — jos se meni huolitsijalle, seuraa jatkomatkaa huolitsijan numerolla. `已代收` ("Held at a collection point for the recipient", Ready for pickup) tarkoittaa, että noutopiste, kuten pakettiasema (`驿站`), säilyttää sitä noudettavaksesi.

### Mikä on ZTO Expressin asiakaspalvelunumero?

Manner-Kiinassa soita numeroon `95311` (08:30–17:30 Kiinan aikaa) tai käytä verkkoasiakaspalvelua (`在线客服`) osoitteessa zto.com ja ZTO:n WeChat-minisovelluksessa. Puhelut numerosta `95720` tulevat ZTO:n kuriireilta; hyvityksissä tai kadonneissa tilauksissa ota ensin yhteyttä myyjään.

:::sources
- [ZTO Express: 运单查询 (waybill search)](https://www.zto.com/check) – kiinalainen seuranta, enintään 10 numeroa, WeChat-päivitykset
- [ZTO Express: 关于中通 (about ZTO)](https://www.zto.com/introduce/about/home) – perustaminen, listautumiset, vuoden 2025 paketit ja verkosto, Taobao vuodesta 2008
- [ZTO Express: 首页 (home)](https://www.zto.com/) – 95311, 95720, sovellus ja WeChat
- [ZTO Express: Home (English)](https://en.zto.com/) – "Customer Service Hotline: 95311"
- [ZTO Express: 联系我们 (contact us)](https://www.zto.com/introduce/about/contact) – verkkoasiakaspalvelu
- [ZTO Express: 常见问题 (FAQ)](https://www.zto.com/after/answers) – tukilinjan ajat, pakettiautomaatit, toimitusmaksut ja -alue, osoitteenmuutokset, toimitusajat, rahtikirjakopio
- [ZTO Express: 服务网点查询 (branch search)](https://www.zto.com/service/station) – osoitetta palveleva toimipiste
- [ZTO Express: 投诉反馈 (complaints)](https://www.zto.com/after/complaint/problemTypes) – kirjautumista vaativa valituslomake
- [ZTO Express: 快递服务协议 (express service agreement)](https://mtoc.zto.com/agreement/service-protocol-pc.html) – kattavuus, toimitustavat, tarkistus ja toimituksen vahvistus, palautukset, ohjeajat, korvaukset ja vaatimukset
- [ZTO Express: 中通国际 (ZTO International)](https://www.zto.com/introduce/service/international) – konsernin kansainvälinen kanava vuodesta 2014
- [ZTO Express: 中通集运 (consolidation)](https://www.zto.com/introduce/service/concentrated) – kansainvälinen yhdistely ja sen yhteystiedot
- [Ministry of Transport of China: 快递市场管理办法 (Express Market Administration Measures)](https://xxgk.mot.gov.cn/gz/202401/t20240104_3980684.html) – tarkistus toimitettaessa, suostumus automaatteihin ja asemiin, valitukset
- [Universal Parcel Scraper: ZTO Express](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zto) – numeromuodot, vaiheiden nimet, mitä Peek näyttää ja jättää pois, ZTO:n tarkistuspalapeli ja selainhaut, 73- ja 79-alkuisten 14-numeroisten tunnistus selaimessa
:::
