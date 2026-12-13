// Generated from content/guides by scripts/generate-guides.mjs. Do not edit.
import type { GuideLanguage } from '../lib/locale';

/** A guide in one language: its id in every language, and its address and title in this one. */
export interface GuideLink { id: string; slug: string; title: string }

export const GUIDE_LINKS: Record<GuideLanguage, readonly GuideLink[]> = {
  "en": [
    {
      "id": "tracking-number-formats",
      "slug": "tracking-number-formats-by-carrier",
      "title": "Tracking number formats: which carrier is it?"
    },
    {
      "id": "tracking-statuses",
      "slug": "tracking-status-meanings",
      "title": "What does my tracking status mean? Every stage explained"
    },
    {
      "id": "tracking-not-updating",
      "slug": "tracking-not-updating",
      "title": "Package tracking not updating? Why, and when to worry"
    },
    {
      "id": "delivered-not-received",
      "slug": "parcel-delivered-but-not-received",
      "title": "Tracking says delivered but not received? What to do"
    },
    {
      "id": "customs",
      "slug": "parcel-held-at-customs",
      "title": "Parcel held at customs: how long and what you pay"
    },
    {
      "id": "tracking-from-china",
      "slug": "parcel-tracking-from-china",
      "title": "Tracking a parcel from China: AliExpress, Temu and Shein"
    },
    {
      "id": "amazon-orders",
      "slug": "amazon-order-tracking",
      "title": "Amazon order tracking: find your tracking number"
    },
    {
      "id": "ebay-orders",
      "slug": "ebay-tracking",
      "title": "eBay tracking: sellers' carriers, numbers and delays"
    },
    {
      "id": "vinted-orders",
      "slug": "vinted-tracking",
      "title": "Vinted parcel tracking: where to look and why it stalls"
    },
    {
      "id": "etsy-orders",
      "slug": "etsy-order-tracking",
      "title": "Etsy order and parcel tracking: how to track packages"
    },
    {
      "id": "second-hand-orders",
      "slug": "second-hand-tracking",
      "title": "Tracking Depop, Mercari, Poshmark and Marketplace orders"
    },
    {
      "id": "zalando-orders",
      "slug": "zalando-order-tracking",
      "title": "Zalando order tracking: carriers, parcels and delays"
    },
    {
      "id": "allegro-orders",
      "slug": "allegro-order-tracking",
      "title": "Allegro order tracking in English: carriers and statuses"
    },
    {
      "id": "temu-orders",
      "slug": "temu-order-tracking",
      "title": "Temu order tracking: which carrier has your parcel"
    },
    {
      "id": "shein-orders",
      "slug": "shein-order-tracking",
      "title": "Shein order tracking: carriers, statuses and delays"
    },
    {
      "id": "aliexpress-orders",
      "slug": "aliexpress-order-tracking",
      "title": "AliExpress order tracking: carriers, statuses and disputes"
    },
    {
      "id": "otto-orders",
      "slug": "otto-order-tracking",
      "title": "OTTO order tracking: carriers, delivery and problems"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "mediamarkt-order-tracking",
      "title": "MediaMarkt order tracking: carriers, pickup and problems"
    },
    {
      "id": "fnac-orders",
      "slug": "fnac-order-tracking",
      "title": "Fnac order tracking: delivery, Click & Collect and help"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "el-corte-ingles-order-tracking",
      "title": "El Corte Inglés order tracking: delivery and problems"
    },
    {
      "id": "cdiscount-orders",
      "slug": "cdiscount-order-tracking",
      "title": "Cdiscount order tracking: carriers, delivery and problems"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "pccomponentes-order-tracking",
      "title": "PcComponentes order tracking: delivery and problems"
    },
    {
      "id": "worten-orders",
      "slug": "worten-order-tracking",
      "title": "Worten order tracking: delivery and problems"
    },
    {
      "id": "galaxus-orders",
      "slug": "galaxus-order-tracking",
      "title": "Galaxus order tracking: carriers, delivery and problems"
    },
    {
      "id": "ikea-orders",
      "slug": "ikea-order-tracking",
      "title": "IKEA order tracking: parcels, truck delivery and problems"
    },
    {
      "id": "zara-orders",
      "slug": "zara-order-tracking",
      "title": "Zara order tracking: status, delivery, returns and help"
    },
    {
      "id": "decathlon-orders",
      "slug": "decathlon-order-tracking",
      "title": "Decathlon order tracking: delivery, returns and problems"
    },
    {
      "id": "adidas-orders",
      "slug": "adidas-order-tracking",
      "title": "adidas order tracking: delivery, returns and problems"
    },
    {
      "id": "h-m-orders",
      "slug": "hm-order-tracking",
      "title": "H&M order tracking: delivery, returns and problems"
    },
    {
      "id": "xiaomi-orders",
      "slug": "xiaomi-order-tracking",
      "title": "Xiaomi order tracking: delivery, returns and problems"
    },
    {
      "id": "apple-orders",
      "slug": "apple-order-tracking",
      "title": "Apple order tracking: delivery, returns and problems"
    },
    {
      "id": "douglas-orders",
      "slug": "douglas-order-tracking",
      "title": "Douglas order tracking: delivery, returns and problems"
    },
    {
      "id": "lidl-orders",
      "slug": "lidl-order-tracking",
      "title": "Lidl order tracking: delivery, returns and problems"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "leroy-merlin-order-tracking",
      "title": "Leroy Merlin order tracking: delivery, returns and problems"
    },
    {
      "id": "back-market-orders",
      "slug": "back-market-order-tracking",
      "title": "Back Market order tracking: delivery, returns and problems"
    },
    {
      "id": "kaufland-orders",
      "slug": "kaufland-order-tracking",
      "title": "Kaufland order tracking: sellers, delivery and problems"
    },
    {
      "id": "find-tracking-number",
      "slug": "how-to-find-tracking-number",
      "title": "How to find your tracking number, or track without one"
    },
    {
      "id": "universal-tracker",
      "slug": "universal-parcel-tracking",
      "title": "Universal parcel tracking: all your parcels in one place"
    },
    {
      "id": "ai-assistants",
      "slug": "track-parcels-chatgpt-claude-gemini",
      "title": "Track your parcels in ChatGPT, Claude or Gemini"
    },
    {
      "id": "home-assistant",
      "slug": "track-parcels-home-assistant",
      "title": "Track your parcels in Home Assistant"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "add-parcels-by-email",
      "title": "Track parcels from your email: forward it to Peek"
    },
    {
      "id": "parcel-notifications",
      "slug": "parcel-delivery-notifications",
      "title": "Parcel delivery notifications: choose what Peek tells you"
    },
    {
      "id": "iphone-app",
      "slug": "parcel-tracker-app-iphone",
      "title": "Peek for iPhone, iPad and Mac: widget, share and scan"
    },
    {
      "id": "android-app",
      "slug": "parcel-tracker-app-android",
      "title": "Peek for Android on Google Play, with the Parcels widget"
    },
    {
      "id": "share-parcel",
      "slug": "share-parcel-tracking-link",
      "title": "Share a parcel's tracking, or wrap it as a gift"
    },
    {
      "id": "account-or-guest",
      "slug": "track-parcels-without-account",
      "title": "Peek without an account: what you get, and when to sign in"
    },
    {
      "id": "track-without-carrier",
      "slug": "track-parcel-without-knowing-carrier",
      "title": "Track a parcel without knowing the carrier"
    },
    {
      "id": "delivery-passport",
      "slug": "delivery-passport-stamps",
      "title": "Your delivery passport: stamps, stats and friends on Peek"
    },
    {
      "id": "developers",
      "slug": "open-source-parcel-tracking",
      "title": "Open-source parcel tracking: Peek's code and engine"
    },
    {
      "id": "peek-ai",
      "slug": "when-will-my-parcel-arrive",
      "title": "When will my parcel arrive? Peek AI's delivery estimate"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "christmas-posting-dates",
      "title": "Last posting dates for Christmas and shipping deadlines"
    },
    {
      "id": "uncollected-parcel",
      "slug": "parcel-not-collected-from-post-office",
      "title": "Parcel not collected from the post office: what happens?"
    },
    {
      "id": "parcel-lockers",
      "slug": "parcel-locker-collection-code",
      "title": "How to use a parcel locker: collection codes and time limits"
    },
    {
      "id": "damaged-parcel",
      "slug": "parcel-arrived-damaged",
      "title": "What to do if a parcel arrives damaged, and how to claim"
    },
    {
      "id": "lost-parcel",
      "slug": "lost-parcel-claim",
      "title": "Lost parcel claim: how to get your money back"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "parcel-scam-text",
      "title": "Parcel scam texts: how to spot a fake delivery message"
    },
    {
      "id": "change-delivery-address",
      "slug": "change-delivery-address",
      "title": "How to change a delivery address, before or after shipping"
    },
    {
      "id": "returned-to-sender",
      "slug": "returned-to-sender",
      "title": "Returned to sender: why it happens, stopping it, refunds"
    },
    {
      "id": "returns-tracking",
      "slug": "return-tracking",
      "title": "Return tracking: where is my parcel and my refund?"
    },
    {
      "id": "missed-delivery",
      "slug": "missed-delivery",
      "title": "Missed delivery: what to do, redelivery and ID to collect"
    },
    {
      "id": "delivery-times",
      "slug": "what-time-do-parcels-get-delivered",
      "title": "What time do parcels get delivered? Carrier by carrier"
    }
  ],
  "de": [
    {
      "id": "tracking-number-formats",
      "slug": "sendungsnummer-welcher-paketdienst",
      "title": "Sendungsnummer: Welcher Paketdienst steckt dahinter?"
    },
    {
      "id": "tracking-statuses",
      "slug": "sendungsstatus-bedeutung-aller-meldungen",
      "title": "Sendungsstatus: Bedeutung aller Meldungen erklärt"
    },
    {
      "id": "tracking-not-updating",
      "slug": "sendungsverfolgung-aktualisiert-sich-nicht",
      "title": "Sendungsverfolgung aktualisiert sich nicht: was tun?"
    },
    {
      "id": "delivered-not-received",
      "slug": "paket-zugestellt-aber-nicht-erhalten",
      "title": "Paket zugestellt, aber nicht erhalten: was jetzt tun?"
    },
    {
      "id": "customs",
      "slug": "paket-beim-zoll-dauer-kosten",
      "title": "Paket beim Zoll: Dauer, Kosten und Fake-SMS erkennen"
    },
    {
      "id": "tracking-from-china",
      "slug": "paket-aus-china-verfolgen",
      "title": "Paket aus China verfolgen: AliExpress, Temu und Shein"
    },
    {
      "id": "amazon-orders",
      "slug": "amazon-sendungsverfolgung",
      "title": "Amazon-Sendungsverfolgung: So findest du die Sendungsnummer"
    },
    {
      "id": "ebay-orders",
      "slug": "ebay-sendungsverfolgung",
      "title": "eBay Sendungsverfolgung: Versand, Nummern und Verzögerungen"
    },
    {
      "id": "vinted-orders",
      "slug": "vinted-sendungsverfolgung",
      "title": "Vinted Sendungsverfolgung: Versand, Nummern, Verspätung"
    },
    {
      "id": "etsy-orders",
      "slug": "etsy-sendungsverfolgung",
      "title": "Etsy-Sendungsverfolgung: wo deine Bestellung ist"
    },
    {
      "id": "second-hand-orders",
      "slug": "kleinanzeigen-sendungsverfolgung",
      "title": "Kleinanzeigen, willhaben, Ricardo, tutti: Sendung verfolgen"
    },
    {
      "id": "zalando-orders",
      "slug": "zalando-paket-verfolgen",
      "title": "Zalando-Paket verfolgen: Paketdienst, Nummer, Probleme"
    },
    {
      "id": "allegro-orders",
      "slug": "allegro-sendungsverfolgung",
      "title": "Allegro Sendungsverfolgung: Paketdienst, Nummer, Probleme"
    },
    {
      "id": "temu-orders",
      "slug": "temu-sendungsverfolgung",
      "title": "Temu-Sendungsverfolgung: Bestellnummer oder Sendungsnummer?"
    },
    {
      "id": "shein-orders",
      "slug": "shein-paket-verfolgen",
      "title": "Shein-Paket verfolgen: Paketdienste, Status und Verspätung"
    },
    {
      "id": "aliexpress-orders",
      "slug": "aliexpress-sendungsverfolgung",
      "title": "AliExpress-Sendungsverfolgung: Status und Streitfall"
    },
    {
      "id": "otto-orders",
      "slug": "otto-sendungsverfolgung",
      "title": "OTTO Sendungsverfolgung: Wo ist meine Bestellung?"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "mediamarkt-sendungsverfolgung",
      "title": "MediaMarkt-Bestellung verfolgen: Status und Sendungsnummer"
    },
    {
      "id": "fnac-orders",
      "slug": "fnac-bestellung-verfolgen",
      "title": "Fnac-Bestellung verfolgen: Paketdienste, Lieferung, Probleme"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "el-corte-ingles-bestellung-verfolgen",
      "title": "El-Corte-Inglés-Bestellung verfolgen: Lieferung, Probleme"
    },
    {
      "id": "cdiscount-orders",
      "slug": "cdiscount-bestellung-verfolgen",
      "title": "Cdiscount-Bestellung verfolgen: Lieferung und Probleme"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "pccomponentes-sendungsverfolgung",
      "title": "PcComponentes Sendungsverfolgung: Lieferung und Probleme"
    },
    {
      "id": "worten-orders",
      "slug": "worten-bestellung-verfolgen",
      "title": "Worten-Bestellung verfolgen: Lieferung und Probleme"
    },
    {
      "id": "galaxus-orders",
      "slug": "galaxus-sendungsverfolgung",
      "title": "Galaxus Sendungsverfolgung: Wo ist meine Bestellung?"
    },
    {
      "id": "ikea-orders",
      "slug": "ikea-sendungsverfolgung",
      "title": "IKEA Sendungsverfolgung: Paket, Spedition und Probleme"
    },
    {
      "id": "zara-orders",
      "slug": "zara-sendungsverfolgung",
      "title": "Zara Sendungsverfolgung: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "decathlon-orders",
      "slug": "decathlon-sendungsverfolgung",
      "title": "Decathlon Sendungsverfolgung: Lieferung, Retoure, Probleme"
    },
    {
      "id": "adidas-orders",
      "slug": "adidas-sendungsverfolgung",
      "title": "adidas Sendungsverfolgung: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "h-m-orders",
      "slug": "hm-sendungsverfolgung",
      "title": "H&M Sendungsverfolgung: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "xiaomi-orders",
      "slug": "xiaomi-sendungsverfolgung",
      "title": "Xiaomi Sendungsverfolgung: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "apple-orders",
      "slug": "apple-sendungsverfolgung",
      "title": "Apple-Bestellung verfolgen: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "douglas-orders",
      "slug": "douglas-sendungsverfolgung",
      "title": "Douglas Sendungsverfolgung: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "lidl-orders",
      "slug": "lidl-sendungsverfolgung",
      "title": "Lidl Sendungsverfolgung: Lieferung, Rückgabe, Probleme"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "leroy-merlin-bestellung-verfolgen",
      "title": "Leroy-Merlin-Bestellung verfolgen: Lieferung und Probleme"
    },
    {
      "id": "back-market-orders",
      "slug": "back-market-sendungsverfolgung",
      "title": "Back Market Sendungsverfolgung: Versand, Rückgabe, Hilfe"
    },
    {
      "id": "kaufland-orders",
      "slug": "kaufland-sendungsverfolgung",
      "title": "Kaufland Sendungsverfolgung: Verkäufer, Lieferung, Probleme"
    },
    {
      "id": "find-tracking-number",
      "slug": "sendungsnummer-finden-paket-ohne-nummer",
      "title": "Sendungsnummer finden – oder Paket ohne Nummer verfolgen"
    },
    {
      "id": "universal-tracker",
      "slug": "paketverfolgung-aller-anbieter",
      "title": "Paketverfolgung aller Anbieter: alle Pakete an einem Ort"
    },
    {
      "id": "ai-assistants",
      "slug": "pakete-verfolgen-chatgpt-claude-gemini",
      "title": "Pakete mit ChatGPT, Claude oder Gemini verfolgen"
    },
    {
      "id": "home-assistant",
      "slug": "pakete-verfolgen-home-assistant",
      "title": "Pakete in Home Assistant verfolgen"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "versandmail-weiterleiten-paket-verfolgen",
      "title": "Pakete aus deinen E-Mails verfolgen: an Peek weiterleiten"
    },
    {
      "id": "parcel-notifications",
      "slug": "paket-benachrichtigungen",
      "title": "Paketbenachrichtigungen: Wähle, was Peek dir meldet"
    },
    {
      "id": "iphone-app",
      "slug": "sendungsverfolgung-app-iphone",
      "title": "Peek für iPhone, iPad und Mac: Widget, Teilen und Scannen"
    },
    {
      "id": "android-app",
      "slug": "sendungsverfolgung-app-android",
      "title": "Peek für Android bei Google Play, mit dem Widget „Pakete“"
    },
    {
      "id": "share-parcel",
      "slug": "sendungsverfolgung-teilen",
      "title": "Sendungsverfolgung teilen oder als Geschenk verpacken"
    },
    {
      "id": "account-or-guest",
      "slug": "sendungsverfolgung-ohne-konto",
      "title": "Peek ohne Konto: was du bekommst und wann du dich anmeldest"
    },
    {
      "id": "track-without-carrier",
      "slug": "paket-verfolgen-ohne-paketdienst",
      "title": "Paket verfolgen, ohne den Paketdienst zu kennen"
    },
    {
      "id": "delivery-passport",
      "slug": "lieferungen-reisepass-briefmarken",
      "title": "Dein Reisepass in Peek: Briefmarken, Statistiken, Freunde"
    },
    {
      "id": "developers",
      "slug": "open-source-sendungsverfolgung",
      "title": "Open-Source-Sendungsverfolgung: Peeks Code und Engine"
    },
    {
      "id": "peek-ai",
      "slug": "wann-kommt-mein-paket",
      "title": "Wann kommt mein Paket? Die Lieferschätzung von Peek AI"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "weihnachten-paket-letzter-termin",
      "title": "Weihnachtspost: letzter Termin für Pakete und Briefe"
    },
    {
      "id": "uncollected-parcel",
      "slug": "paket-nicht-abgeholt",
      "title": "Paket nicht abgeholt: Was passiert dann?"
    },
    {
      "id": "parcel-lockers",
      "slug": "paketautomat-abholcode",
      "title": "Packstation und Paketautomat: Abholcode, Frist, Probleme"
    },
    {
      "id": "damaged-parcel",
      "slug": "paket-beschaedigt-was-tun",
      "title": "Paket beschädigt: Was tun, wer haftet, wer muss melden?"
    },
    {
      "id": "lost-parcel",
      "slug": "paket-verloren-was-tun",
      "title": "Paket verloren: Was tun, wer haftet und wer zahlt?"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "fake-paket-sms-erkennen",
      "title": "Fake-Paket-SMS erkennen: echt oder Betrug?"
    },
    {
      "id": "change-delivery-address",
      "slug": "paket-umleiten-lieferadresse-aendern",
      "title": "Paket umleiten oder Lieferadresse ändern: So geht’s"
    },
    {
      "id": "returned-to-sender",
      "slug": "paket-zurueck-an-absender",
      "title": "Paket zurück an Absender: Gründe, Kosten, Geld zurück"
    },
    {
      "id": "returns-tracking",
      "slug": "retoure-verfolgen",
      "title": "Retoure verfolgen: Wo ist mein Paket, wann kommt mein Geld?"
    },
    {
      "id": "missed-delivery",
      "slug": "paket-verpasst-was-tun",
      "title": "Paket verpasst: Was tun? Erneut zustellen oder abholen"
    },
    {
      "id": "delivery-times",
      "slug": "wann-liefert-dhl-uhrzeit-paketzustellung",
      "title": "Wann liefert DHL? Uhrzeit der Paketzustellung im Überblick"
    }
  ],
  "fr": [
    {
      "id": "tracking-number-formats",
      "slug": "quel-transporteur-numero-de-suivi",
      "title": "Numéro de suivi\u00a0: à quel transporteur appartient-il\u202f?"
    },
    {
      "id": "tracking-statuses",
      "slug": "etapes-suivi-colis-signification",
      "title": "Étapes du suivi d'un colis\u00a0: que veut dire chaque statut\u202f?"
    },
    {
      "id": "tracking-not-updating",
      "slug": "suivi-colis-ne-bouge-plus",
      "title": "Suivi de colis qui ne bouge plus\u00a0: pourquoi et que faire\u202f?"
    },
    {
      "id": "delivered-not-received",
      "slug": "colis-livre-mais-non-recu",
      "title": "Colis livré mais non reçu\u00a0: que faire, étape par étape"
    },
    {
      "id": "customs",
      "slug": "colis-bloque-en-douane",
      "title": "Colis bloqué en douane\u00a0: délais, frais et faux SMS"
    },
    {
      "id": "tracking-from-china",
      "slug": "suivi-colis-chine-aliexpress-temu-shein",
      "title": "Suivi d'un colis venant de Chine\u00a0: AliExpress, Temu, Shein"
    },
    {
      "id": "amazon-orders",
      "slug": "suivi-commande-amazon",
      "title": "Suivi de commande Amazon\u00a0: trouver le numéro de suivi"
    },
    {
      "id": "ebay-orders",
      "slug": "suivi-colis-ebay",
      "title": "Suivi de colis eBay\u00a0: transporteurs, numéros et retards"
    },
    {
      "id": "vinted-orders",
      "slug": "suivi-colis-vinted",
      "title": "Suivi de colis Vinted\u00a0: transporteurs, numéros et retards"
    },
    {
      "id": "etsy-orders",
      "slug": "suivi-commande-etsy",
      "title": "Suivi Etsy\u00a0: où est ta commande et qui la livre"
    },
    {
      "id": "second-hand-orders",
      "slug": "suivi-colis-leboncoin",
      "title": "Leboncoin, 2ememain, Ricardo, anibis\u00a0: suivre ton colis"
    },
    {
      "id": "zalando-orders",
      "slug": "suivi-commande-zalando",
      "title": "Suivi de commande Zalando\u00a0: transporteurs, colis, retards"
    },
    {
      "id": "allegro-orders",
      "slug": "suivi-commande-allegro",
      "title": "Suivi de commande Allegro\u00a0: transporteurs, numéro, retards"
    },
    {
      "id": "temu-orders",
      "slug": "suivi-commande-temu",
      "title": "Suivi de commande Temu\u00a0: quel transporteur a ton colis\u202f?"
    },
    {
      "id": "shein-orders",
      "slug": "suivi-colis-shein",
      "title": "Suivi de commande Shein\u00a0: transporteurs, statuts et retards"
    },
    {
      "id": "aliexpress-orders",
      "slug": "suivi-colis-aliexpress",
      "title": "Suivi colis AliExpress\u00a0: transporteur, statuts et litige"
    },
    {
      "id": "otto-orders",
      "slug": "suivi-commande-otto",
      "title": "Suivi de commande OTTO\u00a0: transporteurs, livraison, retards"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "suivi-commande-mediamarkt",
      "title": "Suivi de commande MediaMarkt\u00a0: transporteurs et retards"
    },
    {
      "id": "fnac-orders",
      "slug": "suivi-commande-fnac",
      "title": "Suivi de commande Fnac\u00a0: transporteurs, livraison, retards"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "suivi-commande-el-corte-ingles",
      "title": "Suivi de commande El Corte Inglés\u00a0: livraison et problèmes"
    },
    {
      "id": "cdiscount-orders",
      "slug": "suivi-commande-cdiscount",
      "title": "Suivi de commande Cdiscount\u00a0: livraison et retards"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "suivi-commande-pccomponentes",
      "title": "Suivi de commande PcComponentes\u00a0: livraison et problèmes"
    },
    {
      "id": "worten-orders",
      "slug": "suivi-commande-worten",
      "title": "Suivi de commande Worten\u00a0: livraison et problèmes"
    },
    {
      "id": "galaxus-orders",
      "slug": "suivi-commande-galaxus",
      "title": "Suivi de commande Galaxus\u00a0: où est mon colis\u202f?"
    },
    {
      "id": "ikea-orders",
      "slug": "suivi-commande-ikea",
      "title": "Suivi de commande IKEA\u00a0: colis, camion et problèmes"
    },
    {
      "id": "zara-orders",
      "slug": "suivi-commande-zara",
      "title": "Suivi de commande Zara\u00a0: livraison, retours et problèmes"
    },
    {
      "id": "decathlon-orders",
      "slug": "suivi-commande-decathlon",
      "title": "Suivi de commande Decathlon\u00a0: livraison, retours, problèmes"
    },
    {
      "id": "adidas-orders",
      "slug": "suivi-commande-adidas",
      "title": "Suivi de commande adidas\u00a0: livraison, retours et problèmes"
    },
    {
      "id": "h-m-orders",
      "slug": "suivi-commande-hm",
      "title": "Suivi de commande H&M\u00a0: livraison, retours, problèmes"
    },
    {
      "id": "xiaomi-orders",
      "slug": "suivi-commande-xiaomi",
      "title": "Suivi de commande Xiaomi\u00a0: livraison, retours, problèmes"
    },
    {
      "id": "apple-orders",
      "slug": "suivi-commande-apple",
      "title": "Suivi de commande Apple\u00a0: livraison, retours et problèmes"
    },
    {
      "id": "douglas-orders",
      "slug": "suivi-commande-douglas",
      "title": "Suivi de commande Douglas\u00a0: livraison, retours, problèmes"
    },
    {
      "id": "lidl-orders",
      "slug": "suivi-commande-lidl",
      "title": "Suivi de commande Lidl\u00a0: livraison, retours et problèmes"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "suivi-commande-leroy-merlin",
      "title": "Suivi de commande Leroy Merlin\u00a0: livraison et problèmes"
    },
    {
      "id": "back-market-orders",
      "slug": "suivi-commande-back-market",
      "title": "Suivi de commande Back Market\u00a0: livraison, retours, SAV"
    },
    {
      "id": "kaufland-orders",
      "slug": "suivi-commande-kaufland",
      "title": "Suivi de commande Kaufland\u00a0: vendeurs, livraison, problèmes"
    },
    {
      "id": "find-tracking-number",
      "slug": "ou-trouver-numero-de-suivi",
      "title": "Où trouver son numéro de suivi, et comment faire sans"
    },
    {
      "id": "universal-tracker",
      "slug": "suivi-colis-universel-tous-transporteurs",
      "title": "Suivi de colis universel\u00a0: tous tes colis au même endroit"
    },
    {
      "id": "ai-assistants",
      "slug": "suivre-colis-chatgpt-claude-gemini",
      "title": "Suivre ses colis avec ChatGPT, Claude ou Gemini"
    },
    {
      "id": "home-assistant",
      "slug": "suivre-colis-home-assistant",
      "title": "Suivre ses colis dans Home Assistant"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "suivre-colis-depuis-e-mail",
      "title": "Suivre ses colis depuis ses e-mails\u00a0: les transférer à Peek"
    },
    {
      "id": "parcel-notifications",
      "slug": "notifications-livraison-colis",
      "title": "Notifications de livraison\u00a0: choisis ce que Peek te signale"
    },
    {
      "id": "iphone-app",
      "slug": "application-suivi-colis-iphone",
      "title": "Peek pour iPhone, iPad et Mac\u00a0: widget, partage et scan"
    },
    {
      "id": "android-app",
      "slug": "application-suivi-colis-android",
      "title": "Peek pour Android sur Google Play, avec le widget «\u00a0Colis\u00a0»"
    },
    {
      "id": "share-parcel",
      "slug": "partager-suivi-colis",
      "title": "Partager le suivi d'un colis, ou l'emballer en cadeau"
    },
    {
      "id": "account-or-guest",
      "slug": "suivi-colis-sans-compte",
      "title": "Peek sans compte\u00a0: ce que tu obtiens et quand te connecter"
    },
    {
      "id": "track-without-carrier",
      "slug": "suivre-colis-sans-connaitre-transporteur",
      "title": "Suivre un colis sans connaître le transporteur"
    },
    {
      "id": "delivery-passport",
      "slug": "passeport-livraisons-timbres",
      "title": "Ton passeport de livraisons\u00a0: timbres, statistiques et amis"
    },
    {
      "id": "developers",
      "slug": "suivi-colis-open-source",
      "title": "Suivi de colis open source\u00a0: le code et le moteur de Peek"
    },
    {
      "id": "peek-ai",
      "slug": "quand-arrive-mon-colis",
      "title": "Quand mon colis va-t-il arriver\u202f? L'estimation de Peek IA"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "date-limite-envoi-colis-noel",
      "title": "Colis de Noël\u00a0: date limite d'envoi par transporteur"
    },
    {
      "id": "uncollected-parcel",
      "slug": "colis-non-retire",
      "title": "Colis non retiré\u00a0: combien de temps est-il gardé, et après\u202f?"
    },
    {
      "id": "parcel-lockers",
      "slug": "consigne-colis-code-retrait",
      "title": "Consigne à colis\u00a0: code de retrait, délai et problèmes"
    },
    {
      "id": "damaged-parcel",
      "slug": "colis-endommage-que-faire",
      "title": "Colis endommagé\u00a0: que faire et comment réclamer"
    },
    {
      "id": "lost-parcel",
      "slug": "colis-perdu-remboursement",
      "title": "Colis perdu\u00a0: que faire et comment se faire rembourser"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "arnaque-colis-sms",
      "title": "Arnaque colis par SMS\u00a0: comment repérer un faux message"
    },
    {
      "id": "change-delivery-address",
      "slug": "changer-adresse-livraison-colis",
      "title": "Changer l'adresse de livraison d'un colis\u00a0: comment faire"
    },
    {
      "id": "returned-to-sender",
      "slug": "colis-retourne-expediteur",
      "title": "Colis retourné à l'expéditeur\u00a0: pourquoi et que faire"
    },
    {
      "id": "returns-tracking",
      "slug": "suivi-retour-colis",
      "title": "Suivi de retour\u00a0: où est mon colis et mon remboursement\u202f?"
    },
    {
      "id": "missed-delivery",
      "slug": "avis-de-passage-que-faire",
      "title": "Avis de passage\u00a0: que faire et comment retirer ton colis"
    },
    {
      "id": "delivery-times",
      "slug": "a-quelle-heure-livre-colissimo",
      "title": "À quelle heure livre Colissimo\u202f? Horaires par transporteur"
    }
  ],
  "it": [
    {
      "id": "tracking-number-formats",
      "slug": "corriere-dal-numero-di-tracking",
      "title": "Come capire il corriere dal numero di tracking"
    },
    {
      "id": "tracking-statuses",
      "slug": "stati-spedizione-cosa-significano",
      "title": "Stati della spedizione e del tracking: cosa significano"
    },
    {
      "id": "tracking-not-updating",
      "slug": "tracking-non-si-aggiorna",
      "title": "Tracking non si aggiorna: perché e quando preoccuparsi"
    },
    {
      "id": "delivered-not-received",
      "slug": "pacco-consegnato-ma-non-ricevuto",
      "title": "Pacco consegnato ma non ricevuto: cosa fare"
    },
    {
      "id": "customs",
      "slug": "pacco-fermo-in-dogana",
      "title": "Pacco fermo in dogana: cosa fare, quanto dura e cosa paghi"
    },
    {
      "id": "tracking-from-china",
      "slug": "tracciare-pacco-dalla-cina",
      "title": "Tracciare un pacco dalla Cina: AliExpress, Temu e Shein"
    },
    {
      "id": "amazon-orders",
      "slug": "tracciamento-ordine-amazon",
      "title": "Tracciare un ordine Amazon: dov'è il numero di tracciamento"
    },
    {
      "id": "ebay-orders",
      "slug": "tracciare-ordine-ebay",
      "title": "Tracciare un ordine eBay: corrieri, codici e ritardi"
    },
    {
      "id": "vinted-orders",
      "slug": "tracciamento-pacco-vinted",
      "title": "Tracciare un pacco Vinted: corrieri, codici e ritardi"
    },
    {
      "id": "etsy-orders",
      "slug": "tracciamento-ordine-etsy",
      "title": "Tracciamento Etsy: dov'è il tuo ordine e chi lo consegna"
    },
    {
      "id": "second-hand-orders",
      "slug": "tracciamento-pacco-subito",
      "title": "Subito e TuttoSubito: come tracciare il pacco"
    },
    {
      "id": "zalando-orders",
      "slug": "tracciare-ordine-zalando",
      "title": "Tracciare un ordine Zalando: corrieri, pacchi e ritardi"
    },
    {
      "id": "allegro-orders",
      "slug": "tracciare-ordine-allegro",
      "title": "Tracciare un ordine Allegro: corrieri, codici e ritardi"
    },
    {
      "id": "temu-orders",
      "slug": "tracciare-ordine-temu",
      "title": "Tracciare un ordine Temu: codice, corriere e ritardi"
    },
    {
      "id": "shein-orders",
      "slug": "tracciare-ordine-shein",
      "title": "Tracciare un ordine Shein: corrieri, stati e ritardi"
    },
    {
      "id": "aliexpress-orders",
      "slug": "tracciare-ordine-aliexpress",
      "title": "Tracciare un ordine AliExpress: codice, stati e controversie"
    },
    {
      "id": "otto-orders",
      "slug": "tracciare-ordine-otto",
      "title": "Tracciare un ordine OTTO: corrieri, consegna e ritardi"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "tracking-ordine-mediaworld-mediamarkt",
      "title": "Ordini MediaWorld (MediaMarkt): tracking e corrieri"
    },
    {
      "id": "fnac-orders",
      "slug": "tracciare-ordine-fnac",
      "title": "Tracciare un ordine Fnac: corrieri, consegna e problemi"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "tracciare-ordine-el-corte-ingles",
      "title": "Tracciare un ordine El Corte Inglés: corrieri e problemi"
    },
    {
      "id": "cdiscount-orders",
      "slug": "tracciare-ordine-cdiscount",
      "title": "Ordini Cdiscount: tracciamento, consegna e problemi"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "tracciare-ordine-pccomponentes",
      "title": "Tracciare un ordine PcComponentes: corrieri e problemi"
    },
    {
      "id": "worten-orders",
      "slug": "tracciare-ordine-worten",
      "title": "Tracciare un ordine Worten: consegna e problemi"
    },
    {
      "id": "galaxus-orders",
      "slug": "tracking-ordine-galaxus",
      "title": "Tracking ordine Galaxus: dov'è il mio pacco?"
    },
    {
      "id": "ikea-orders",
      "slug": "tracciamento-ordine-ikea",
      "title": "Tracciamento ordine IKEA: pacchi, camion e problemi"
    },
    {
      "id": "zara-orders",
      "slug": "tracciamento-ordine-zara",
      "title": "Tracciamento ordine Zara: spedizione, consegna e problemi"
    },
    {
      "id": "decathlon-orders",
      "slug": "tracciamento-ordine-decathlon",
      "title": "Tracciamento ordine Decathlon: consegna, resi e problemi"
    },
    {
      "id": "adidas-orders",
      "slug": "tracciamento-ordine-adidas",
      "title": "Tracciamento ordine adidas: spedizione, resi e problemi"
    },
    {
      "id": "h-m-orders",
      "slug": "tracciamento-ordine-hm",
      "title": "Tracciamento ordine H&M: spedizione, resi e problemi"
    },
    {
      "id": "xiaomi-orders",
      "slug": "tracciamento-ordine-xiaomi",
      "title": "Tracciamento ordine Xiaomi: spedizione, resi e problemi"
    },
    {
      "id": "apple-orders",
      "slug": "tracciamento-ordine-apple",
      "title": "Tracciamento ordine Apple: spedizione, resi e problemi"
    },
    {
      "id": "douglas-orders",
      "slug": "tracciamento-ordine-douglas",
      "title": "Tracciamento ordine Douglas: spedizione, resi e problemi"
    },
    {
      "id": "lidl-orders",
      "slug": "tracciamento-ordine-lidl",
      "title": "Tracciamento ordine Lidl: spedizione, resi e problemi"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "tracciamento-ordine-leroy-merlin",
      "title": "Tracciamento ordine Leroy Merlin: consegna, resi e problemi"
    },
    {
      "id": "back-market-orders",
      "slug": "tracciamento-ordine-back-market",
      "title": "Tracciamento ordine Back Market: consegna, resi e problemi"
    },
    {
      "id": "kaufland-orders",
      "slug": "tracciamento-ordine-kaufland",
      "title": "Tracciamento ordine Kaufland: venditori e consegne"
    },
    {
      "id": "find-tracking-number",
      "slug": "dove-si-trova-il-codice-tracking",
      "title": "Codice tracking: dove si trova e come fare senza"
    },
    {
      "id": "universal-tracker",
      "slug": "tracking-universale-pacchi",
      "title": "Tracking universale: tutti i pacchi in un posto solo"
    },
    {
      "id": "ai-assistants",
      "slug": "tracciare-pacchi-chatgpt-claude-gemini",
      "title": "Tracciare i pacchi con ChatGPT, Claude o Gemini"
    },
    {
      "id": "home-assistant",
      "slug": "tracciare-pacchi-home-assistant",
      "title": "Tracciare i pacchi in Home Assistant"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "tracciare-pacchi-dalle-email",
      "title": "Tracciare i pacchi dalle tue e-mail: inoltrale a Peek"
    },
    {
      "id": "parcel-notifications",
      "slug": "notifiche-consegna-pacchi",
      "title": "Notifiche di consegna dei pacchi: scegli cosa ti dice Peek"
    },
    {
      "id": "iphone-app",
      "slug": "app-tracking-pacchi-iphone",
      "title": "Peek per iPhone, iPad e Mac: widget, condivisione e scanner"
    },
    {
      "id": "android-app",
      "slug": "app-tracking-pacchi-android",
      "title": "Peek per Android su Google Play, con il widget «Pacchi»"
    },
    {
      "id": "share-parcel",
      "slug": "condividere-tracking-pacco",
      "title": "Condividi il tracciamento del pacco o incartalo come regalo"
    },
    {
      "id": "account-or-guest",
      "slug": "tracking-pacchi-senza-account",
      "title": "Peek senza account: cosa ottieni e quando accedere"
    },
    {
      "id": "track-without-carrier",
      "slug": "tracciare-pacco-senza-sapere-corriere",
      "title": "Tracciare un pacco senza sapere il corriere"
    },
    {
      "id": "delivery-passport",
      "slug": "passaporto-consegne-francobolli",
      "title": "Passaporto delle consegne: francobolli, statistiche e amici"
    },
    {
      "id": "developers",
      "slug": "tracciamento-pacchi-open-source",
      "title": "Tracciamento pacchi open source: codice e motore di Peek"
    },
    {
      "id": "peek-ai",
      "slug": "quando-arriva-il-mio-pacco",
      "title": "Quando arriva il mio pacco? La stima di consegna di Peek IA"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "spedire-pacco-per-natale-ultimo-giorno",
      "title": "Spedire un pacco per Natale: ultimo giorno e scadenze"
    },
    {
      "id": "uncollected-parcel",
      "slug": "pacco-in-giacenza-non-ritirato",
      "title": "Pacco non ritirato: cosa succede e quanti giorni di giacenza"
    },
    {
      "id": "parcel-lockers",
      "slug": "pacco-locker-codice-ritiro",
      "title": "Pacco nel locker: codice di ritiro, tempi e problemi"
    },
    {
      "id": "damaged-parcel",
      "slug": "pacco-danneggiato-cosa-fare",
      "title": "Pacco danneggiato: cosa fare, reclamo e rimborso"
    },
    {
      "id": "lost-parcel",
      "slug": "pacco-smarrito-rimborso",
      "title": "Pacco smarrito: cosa fare e come avere il rimborso"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "truffa-pacco-sms",
      "title": "Truffa pacco via SMS: come riconoscerla e cosa fare"
    },
    {
      "id": "change-delivery-address",
      "slug": "come-cambiare-indirizzo-di-consegna",
      "title": "Come cambiare indirizzo di consegna di un pacco"
    },
    {
      "id": "returned-to-sender",
      "slug": "pacco-rispedito-al-mittente",
      "title": "Pacco rispedito al mittente: perché, cosa fare, rimborso"
    },
    {
      "id": "returns-tracking",
      "slug": "tracciare-reso-rimborso",
      "title": "Reso: dov'è il pacco e quando arriva il rimborso?"
    },
    {
      "id": "missed-delivery",
      "slug": "mancata-consegna-pacco",
      "title": "Mancata consegna per destinatario assente: cosa succede"
    },
    {
      "id": "delivery-times",
      "slug": "a-che-ora-consegna-il-corriere",
      "title": "A che ora consegna il corriere? Poste, BRT, GLS e il sabato"
    }
  ],
  "es": [
    {
      "id": "tracking-number-formats",
      "slug": "que-empresa-es-numero-de-seguimiento",
      "title": "¿De qué empresa es este número de seguimiento?"
    },
    {
      "id": "tracking-statuses",
      "slug": "estados-de-envio-significado",
      "title": "Estados de un envío en Correos, GLS y SEUR: qué significan"
    },
    {
      "id": "tracking-not-updating",
      "slug": "seguimiento-no-se-actualiza",
      "title": "El seguimiento de mi paquete no se actualiza: qué hacer"
    },
    {
      "id": "delivered-not-received",
      "slug": "paquete-entregado-pero-no-recibido",
      "title": "Paquete entregado pero no recibido: qué hacer"
    },
    {
      "id": "customs",
      "slug": "paquete-retenido-en-aduanas",
      "title": "Paquete retenido en aduanas: qué hacer y qué se paga"
    },
    {
      "id": "tracking-from-china",
      "slug": "seguimiento-paquete-de-china",
      "title": "Seguimiento de AliExpress, Temu y Shein: estados y retrasos"
    },
    {
      "id": "amazon-orders",
      "slug": "seguimiento-pedido-amazon",
      "title": "Seguimiento de un pedido de Amazon: dónde está el número"
    },
    {
      "id": "ebay-orders",
      "slug": "seguimiento-pedido-ebay",
      "title": "Seguimiento de pedidos de eBay: transportistas y retrasos"
    },
    {
      "id": "vinted-orders",
      "slug": "seguimiento-envio-vinted",
      "title": "Seguimiento de envío Vinted: empresas, números y retrasos"
    },
    {
      "id": "etsy-orders",
      "slug": "seguimiento-pedido-etsy",
      "title": "Seguimiento de Etsy: dónde está tu pedido y quién lo entrega"
    },
    {
      "id": "second-hand-orders",
      "slug": "seguimiento-envio-wallapop",
      "title": "Wallapop Envíos y Milanuncios: seguir el paquete"
    },
    {
      "id": "zalando-orders",
      "slug": "seguimiento-pedido-zalando",
      "title": "Seguimiento de pedidos Zalando: transportistas y retrasos"
    },
    {
      "id": "allegro-orders",
      "slug": "seguimiento-pedido-allegro",
      "title": "Seguimiento de pedidos de Allegro: transportistas y retrasos"
    },
    {
      "id": "temu-orders",
      "slug": "seguimiento-pedido-temu",
      "title": "Seguimiento de pedidos Temu: número, reparto y retrasos"
    },
    {
      "id": "shein-orders",
      "slug": "seguimiento-pedido-shein",
      "title": "Seguimiento de pedidos Shein: empresas, estados y retrasos"
    },
    {
      "id": "aliexpress-orders",
      "slug": "seguimiento-pedido-aliexpress",
      "title": "Seguimiento de pedidos AliExpress: estados y disputas"
    },
    {
      "id": "otto-orders",
      "slug": "seguimiento-pedido-otto",
      "title": "Seguimiento de pedidos OTTO: transportistas y retrasos"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "seguimiento-pedido-mediamarkt",
      "title": "Pedido de MediaMarkt: seguimiento y transportistas"
    },
    {
      "id": "fnac-orders",
      "slug": "seguimiento-pedido-fnac",
      "title": "Pedidos de Fnac: seguimiento, transportistas y problemas"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "seguimiento-pedido-el-corte-ingles",
      "title": "Seguimiento de pedidos de El Corte Inglés: estado y entregas"
    },
    {
      "id": "cdiscount-orders",
      "slug": "seguimiento-pedido-cdiscount",
      "title": "Pedidos de Cdiscount: seguimiento, envíos y problemas"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "seguimiento-pedido-pccomponentes",
      "title": "Pedido de PcComponentes: seguimiento y entregas"
    },
    {
      "id": "worten-orders",
      "slug": "seguimiento-pedido-worten",
      "title": "Pedidos Worten: seguimiento, entrega y problemas"
    },
    {
      "id": "galaxus-orders",
      "slug": "seguimiento-pedido-galaxus",
      "title": "Pedidos Galaxus: seguimiento, entrega y problemas"
    },
    {
      "id": "ikea-orders",
      "slug": "seguimiento-pedido-ikea",
      "title": "Seguimiento de pedidos IKEA: paquetes, camión y problemas"
    },
    {
      "id": "zara-orders",
      "slug": "seguimiento-pedido-zara",
      "title": "Seguimiento de pedidos Zara: envío, entrega y problemas"
    },
    {
      "id": "decathlon-orders",
      "slug": "seguimiento-pedido-decathlon",
      "title": "Seguimiento de pedidos Decathlon: envío, entrega y problemas"
    },
    {
      "id": "adidas-orders",
      "slug": "seguimiento-pedido-adidas",
      "title": "Seguimiento de pedidos adidas: envío, devolución y problemas"
    },
    {
      "id": "h-m-orders",
      "slug": "seguimiento-pedido-hm",
      "title": "Seguimiento de pedidos H&M: envío, devolución y problemas"
    },
    {
      "id": "xiaomi-orders",
      "slug": "seguimiento-pedido-xiaomi",
      "title": "Seguimiento de pedidos Xiaomi: envío, devolución y problemas"
    },
    {
      "id": "apple-orders",
      "slug": "seguimiento-pedido-apple",
      "title": "Seguimiento de pedidos Apple: envío, devolución y problemas"
    },
    {
      "id": "douglas-orders",
      "slug": "seguimiento-pedido-douglas",
      "title": "Seguir un pedido de Douglas: envío, devolución y problemas"
    },
    {
      "id": "lidl-orders",
      "slug": "seguimiento-pedido-lidl",
      "title": "Seguimiento de pedidos Lidl: envío, devolución y problemas"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "seguimiento-pedido-leroy-merlin",
      "title": "Seguimiento de pedidos Leroy Merlin: envío y devoluciones"
    },
    {
      "id": "back-market-orders",
      "slug": "seguimiento-pedido-back-market",
      "title": "Seguimiento de pedidos Back Market: envío y devoluciones"
    },
    {
      "id": "kaufland-orders",
      "slug": "seguimiento-pedido-kaufland",
      "title": "Seguimiento de pedidos Kaufland: vendedores y entregas"
    },
    {
      "id": "find-tracking-number",
      "slug": "localizar-paquete-sin-numero-de-seguimiento",
      "title": "Cómo localizar un paquete sin número de seguimiento"
    },
    {
      "id": "universal-tracker",
      "slug": "seguimiento-universal-de-paquetes",
      "title": "Seguimiento universal de paquetes: todos en un solo sitio"
    },
    {
      "id": "ai-assistants",
      "slug": "seguimiento-paquetes-chatgpt-claude-gemini",
      "title": "Sigue tus paquetes en ChatGPT, Claude o Gemini"
    },
    {
      "id": "home-assistant",
      "slug": "seguimiento-paquetes-home-assistant",
      "title": "Sigue tus paquetes en Home Assistant"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "seguimiento-paquetes-por-correo",
      "title": "Sigue tus paquetes desde el correo: reenvíalo a Peek"
    },
    {
      "id": "parcel-notifications",
      "slug": "notificaciones-entrega-paquetes",
      "title": "Notificaciones de entrega de paquetes: elige tus avisos"
    },
    {
      "id": "iphone-app",
      "slug": "app-seguimiento-paquetes-iphone",
      "title": "Peek para iPhone, iPad y Mac: widget, compartir y escanear"
    },
    {
      "id": "android-app",
      "slug": "app-seguimiento-paquetes-android",
      "title": "Peek para Android en Google Play, con el widget Paquetes"
    },
    {
      "id": "share-parcel",
      "slug": "compartir-seguimiento-de-paquete",
      "title": "Comparte el seguimiento de un paquete o envuélvelo de regalo"
    },
    {
      "id": "account-or-guest",
      "slug": "seguir-paquetes-sin-cuenta",
      "title": "Peek sin cuenta: qué tienes y cuándo iniciar sesión"
    },
    {
      "id": "track-without-carrier",
      "slug": "seguir-paquete-sin-saber-transportista",
      "title": "Seguir un paquete sin saber el transportista"
    },
    {
      "id": "delivery-passport",
      "slug": "pasaporte-de-entregas-sellos",
      "title": "Pasaporte de entregas de Peek: sellos, estadísticas y amigos"
    },
    {
      "id": "developers",
      "slug": "seguimiento-paquetes-codigo-abierto",
      "title": "Seguimiento de paquetes de código abierto: Peek y su motor"
    },
    {
      "id": "peek-ai",
      "slug": "cuando-llega-mi-paquete",
      "title": "¿Cuándo llega mi paquete? La estimación de Peek IA"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "fecha-limite-envio-paquetes-navidad",
      "title": "Fecha límite de envío en Navidad: Correos, GLS, SEUR y MRW"
    },
    {
      "id": "uncollected-parcel",
      "slug": "paquete-no-recogido",
      "title": "Paquete no recogido: qué pasa y cuánto tiempo lo guardan"
    },
    {
      "id": "parcel-lockers",
      "slug": "taquilla-paquetes-codigo-recogida",
      "title": "Paquete en una taquilla: código de recogida y plazos"
    },
    {
      "id": "damaged-parcel",
      "slug": "paquete-danado-que-hacer",
      "title": "Paquete dañado: qué hacer y cómo reclamar"
    },
    {
      "id": "lost-parcel",
      "slug": "paquete-perdido-como-reclamar",
      "title": "Paquete perdido: cómo reclamar y recuperar tu dinero"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "estafa-paquete-sms-falso",
      "title": "Estafa del paquete por SMS: cómo saber si un aviso es falso"
    },
    {
      "id": "change-delivery-address",
      "slug": "cambiar-direccion-de-entrega",
      "title": "Cómo cambiar la dirección de entrega de un paquete"
    },
    {
      "id": "returned-to-sender",
      "slug": "paquete-devuelto-al-remitente",
      "title": "Paquete devuelto al remitente: qué significa y qué hacer"
    },
    {
      "id": "returns-tracking",
      "slug": "seguimiento-devolucion-reembolso",
      "title": "Devolución: ¿dónde está mi paquete y mi reembolso?"
    },
    {
      "id": "missed-delivery",
      "slug": "intento-de-entrega-ausente",
      "title": "Intento de entrega ausente en Correos: qué hacer"
    },
    {
      "id": "delivery-times",
      "slug": "a-que-hora-reparte-correos",
      "title": "¿A qué hora reparte Correos? Sábados y otras empresas"
    }
  ],
  "pt": [
    {
      "id": "tracking-number-formats",
      "slug": "como-saber-qual-e-a-transportadora",
      "title": "Como saber qual é a transportadora pelo número de seguimento"
    },
    {
      "id": "tracking-statuses",
      "slug": "estados-da-encomenda-significado",
      "title": "Estados da encomenda nos CTT: o que significam"
    },
    {
      "id": "tracking-not-updating",
      "slug": "tracking-nao-atualiza-encomenda-parada",
      "title": "Encomenda parada: porque é que o tracking não atualiza"
    },
    {
      "id": "delivered-not-received",
      "slug": "encomenda-dada-como-entregue-nao-recebi",
      "title": "Encomenda dada como entregue mas não recebi: o que fazer"
    },
    {
      "id": "customs",
      "slug": "encomenda-retida-na-alfandega",
      "title": "Encomenda retida na alfândega: o que fazer e quanto pagar"
    },
    {
      "id": "tracking-from-china",
      "slug": "rastrear-encomenda-da-china",
      "title": "Rastrear encomendas da China: AliExpress, Temu e Shein"
    },
    {
      "id": "amazon-orders",
      "slug": "seguimento-encomenda-amazon",
      "title": "Seguir encomenda da Amazon: onde está o número de seguimento"
    },
    {
      "id": "ebay-orders",
      "slug": "seguir-encomenda-ebay",
      "title": "Seguir encomendas do eBay: transportadoras e atrasos"
    },
    {
      "id": "vinted-orders",
      "slug": "seguimento-encomenda-vinted",
      "title": "Seguir encomenda Vinted: transportadoras, números e atrasos"
    },
    {
      "id": "etsy-orders",
      "slug": "seguimento-encomenda-etsy",
      "title": "Seguimento Etsy: onde está a tua encomenda e quem a entrega"
    },
    {
      "id": "second-hand-orders",
      "slug": "seguimento-encomenda-olx",
      "title": "OLX Portugal e Wallapop: seguir a encomenda"
    },
    {
      "id": "zalando-orders",
      "slug": "seguir-encomenda-zalando",
      "title": "Seguir uma encomenda Zalando: CTT, pacotes e atrasos"
    },
    {
      "id": "allegro-orders",
      "slug": "seguir-encomenda-allegro",
      "title": "Seguir encomendas do Allegro: transportadoras e atrasos"
    },
    {
      "id": "temu-orders",
      "slug": "rastrear-encomenda-temu",
      "title": "Rastrear uma encomenda Temu: número, CTT e atrasos"
    },
    {
      "id": "shein-orders",
      "slug": "rastrear-encomenda-shein",
      "title": "Rastrear encomenda Shein: transportadoras, estados e atrasos"
    },
    {
      "id": "aliexpress-orders",
      "slug": "rastrear-encomenda-aliexpress",
      "title": "Rastrear uma encomenda AliExpress: estados e disputas"
    },
    {
      "id": "otto-orders",
      "slug": "seguir-encomenda-otto",
      "title": "Seguir uma encomenda OTTO: transportadoras e atrasos"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "seguimento-encomenda-mediamarkt-darty",
      "title": "Encomendas MediaMarkt e Darty: seguimento e entregas"
    },
    {
      "id": "fnac-orders",
      "slug": "seguimento-encomenda-fnac",
      "title": "Encomendas Fnac: seguimento, transportadoras e problemas"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "seguimento-encomenda-el-corte-ingles",
      "title": "Encomendas El Corte Inglés: seguimento, entrega e problemas"
    },
    {
      "id": "cdiscount-orders",
      "slug": "seguimento-encomenda-cdiscount",
      "title": "Encomendas Cdiscount: seguimento, entregas e problemas"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "seguimento-encomenda-pccomponentes",
      "title": "Encomendas PcComponentes: seguimento, entrega e problemas"
    },
    {
      "id": "worten-orders",
      "slug": "seguimento-encomenda-worten",
      "title": "Encomendas Worten: seguimento, entrega e problemas"
    },
    {
      "id": "galaxus-orders",
      "slug": "seguimento-encomenda-galaxus",
      "title": "Encomendas Galaxus: seguimento, entrega e problemas"
    },
    {
      "id": "ikea-orders",
      "slug": "seguimento-encomenda-ikea",
      "title": "Seguimento da encomenda IKEA: DPD, camião e problemas"
    },
    {
      "id": "zara-orders",
      "slug": "seguimento-encomenda-zara",
      "title": "Seguimento da encomenda Zara: envio, entrega e problemas"
    },
    {
      "id": "decathlon-orders",
      "slug": "seguimento-encomenda-decathlon",
      "title": "Seguimento da encomenda Decathlon: entregas e problemas"
    },
    {
      "id": "adidas-orders",
      "slug": "seguimento-encomenda-adidas",
      "title": "Seguimento da encomenda adidas: envio, devolução e problemas"
    },
    {
      "id": "h-m-orders",
      "slug": "seguimento-encomenda-hm",
      "title": "Seguimento da encomenda H&M: envio, devolução e problemas"
    },
    {
      "id": "xiaomi-orders",
      "slug": "seguimento-encomenda-xiaomi",
      "title": "Seguimento de encomendas Xiaomi: envio, garantia e problemas"
    },
    {
      "id": "apple-orders",
      "slug": "seguimento-encomenda-apple",
      "title": "Seguimento de encomendas Apple: envio, devolução e problemas"
    },
    {
      "id": "douglas-orders",
      "slug": "seguimento-encomenda-douglas",
      "title": "Seguimento de encomendas Douglas: envio, trocas e problemas"
    },
    {
      "id": "lidl-orders",
      "slug": "seguimento-encomenda-lidl",
      "title": "Seguimento de encomendas Lidl: envio, devolução e problemas"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "seguimento-encomenda-leroy-merlin",
      "title": "Seguimento de encomendas Leroy Merlin: envio e devoluções"
    },
    {
      "id": "back-market-orders",
      "slug": "seguimento-encomenda-back-market",
      "title": "Seguimento de encomendas Back Market: envio e devoluções"
    },
    {
      "id": "kaufland-orders",
      "slug": "seguimento-encomenda-kaufland",
      "title": "Encomendas Kaufland: vendedores, entrega e problemas"
    },
    {
      "id": "find-tracking-number",
      "slug": "onde-encontrar-numero-de-seguimento",
      "title": "Onde encontrar o número de seguimento da encomenda"
    },
    {
      "id": "universal-tracker",
      "slug": "seguir-todas-as-encomendas",
      "title": "Como seguir todas as encomendas num só lugar"
    },
    {
      "id": "ai-assistants",
      "slug": "seguir-encomendas-chatgpt-claude-gemini",
      "title": "Segue as tuas encomendas no ChatGPT, no Claude ou no Gemini"
    },
    {
      "id": "home-assistant",
      "slug": "seguir-encomendas-home-assistant",
      "title": "Segue as tuas encomendas no Home Assistant"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "seguir-encomendas-por-email",
      "title": "Segue as tuas encomendas pelo e-mail: reencaminha-o ao Peek"
    },
    {
      "id": "parcel-notifications",
      "slug": "notificacoes-entrega-encomendas",
      "title": "Notificações de entrega de encomendas: escolhe os avisos"
    },
    {
      "id": "iphone-app",
      "slug": "app-seguimento-encomendas-iphone",
      "title": "Peek para iPhone, iPad e Mac: widget, partilha e leitura"
    },
    {
      "id": "android-app",
      "slug": "app-seguimento-encomendas-android",
      "title": "Peek para Android no Google Play, com o widget Encomendas"
    },
    {
      "id": "share-parcel",
      "slug": "partilhar-seguimento-encomenda",
      "title": "Partilha o seguimento ou embrulha a encomenda como presente"
    },
    {
      "id": "account-or-guest",
      "slug": "seguir-encomendas-sem-conta",
      "title": "O Peek sem conta: o que tens e quando iniciar sessão"
    },
    {
      "id": "track-without-carrier",
      "slug": "seguir-encomenda-sem-saber-transportadora",
      "title": "Seguir uma encomenda sem saber a transportadora"
    },
    {
      "id": "delivery-passport",
      "slug": "passaporte-de-entregas-selos",
      "title": "Passaporte de entregas do Peek: selos, estatísticas e amigos"
    },
    {
      "id": "developers",
      "slug": "seguimento-encomendas-open-source",
      "title": "Seguimento de encomendas open source: código e motor do Peek"
    },
    {
      "id": "peek-ai",
      "slug": "quando-chega-a-minha-encomenda",
      "title": "Quando chega a minha encomenda? A estimativa do Peek IA"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "prazos-envio-encomendas-natal",
      "title": "Prazos de envio no Natal: datas limite dos CTT, DPD e GLS"
    },
    {
      "id": "uncollected-parcel",
      "slug": "quanto-tempo-tenho-para-levantar-encomenda",
      "title": "Quanto tempo tenho para levantar uma encomenda?"
    },
    {
      "id": "parcel-lockers",
      "slug": "cacifo-encomendas-codigo-levantamento",
      "title": "Encomenda no cacifo: código para levantar e prazos"
    },
    {
      "id": "damaged-parcel",
      "slug": "encomenda-danificada",
      "title": "Encomenda danificada: o que fazer e como reclamar"
    },
    {
      "id": "lost-parcel",
      "slug": "encomenda-perdida-o-que-fazer",
      "title": "Encomenda extraviada ou perdida: o que fazer e quem paga"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "burla-ctt-mensagem-falsa",
      "title": "SMS ou e-mail falso dos CTT? Como saber se é burla"
    },
    {
      "id": "change-delivery-address",
      "slug": "mudar-morada-encomenda",
      "title": "Mudar a morada de uma encomenda: CTT, DPD, GLS e InPost"
    },
    {
      "id": "returned-to-sender",
      "slug": "encomenda-devolvida-ao-remetente",
      "title": "«Devolvido ao remetente»: o que significa e o que fazer"
    },
    {
      "id": "returns-tracking",
      "slug": "seguir-devolucao-reembolso",
      "title": "Devolução: onde está a encomenda e o meu reembolso?"
    },
    {
      "id": "missed-delivery",
      "slug": "encomenda-nao-entregue",
      "title": "Encomenda não entregue: o que fazer se não estavas em casa"
    },
    {
      "id": "delivery-times",
      "slug": "a-que-horas-entrega-ctt",
      "title": "A que horas passa o carteiro dos CTT? Sábado e domingo"
    }
  ],
  "pl": [
    {
      "id": "tracking-number-formats",
      "slug": "jaki-kurier-po-numerze-przesylki",
      "title": "Jaki kurier po numerze przesyłki? PX, 1Z, InPost, DPD i inne"
    },
    {
      "id": "tracking-statuses",
      "slug": "statusy-przesylek-co-oznaczaja",
      "title": "„Przesyłka utworzona” – co to znaczy? Statusy przesyłek"
    },
    {
      "id": "tracking-not-updating",
      "slug": "status-przesylki-sie-nie-zmienia",
      "title": "Status przesyłki się nie zmienia – co robić?"
    },
    {
      "id": "delivered-not-received",
      "slug": "paczka-doreczona-a-jej-nie-ma",
      "title": "Przesyłka doręczona, a jej nie ma? Co to znaczy i co zrobić?"
    },
    {
      "id": "customs",
      "slug": "paczka-zatrzymana-przez-urzad-celny",
      "title": "Paczka zatrzymana przez urząd celny: ile trwa i ile płacisz"
    },
    {
      "id": "tracking-from-china",
      "slug": "sledzenie-paczki-z-chin",
      "title": "Śledzenie paczki z Chin: AliExpress, Temu, Shein"
    },
    {
      "id": "amazon-orders",
      "slug": "sledzenie-zamowienia-amazon",
      "title": "Śledzenie przesyłki Amazon: gdzie znaleźć numer śledzenia"
    },
    {
      "id": "ebay-orders",
      "slug": "sledzenie-zamowienia-ebay",
      "title": "Śledzenie zamówienia z eBay: przewoźnicy i opóźnienia"
    },
    {
      "id": "vinted-orders",
      "slug": "sledzenie-paczki-vinted",
      "title": "Śledzenie paczki z Vinted: przewoźnicy, numery, opóźnienia"
    },
    {
      "id": "etsy-orders",
      "slug": "sledzenie-zamowienia-etsy",
      "title": "Śledzenie Etsy: gdzie jest zamówienie i kto je dostarcza"
    },
    {
      "id": "second-hand-orders",
      "slug": "sledzenie-przesylki-olx",
      "title": "Przesyłka OLX i Allegro Lokalnie: śledzenie paczki"
    },
    {
      "id": "zalando-orders",
      "slug": "sledzenie-zamowienia-zalando",
      "title": "Zamówienie z Zalando: jaki kurier i jak je śledzić?"
    },
    {
      "id": "allegro-orders",
      "slug": "sledzenie-przesylki-allegro",
      "title": "Śledzenie przesyłki Allegro: przewoźnik i problem z zakupem"
    },
    {
      "id": "temu-orders",
      "slug": "sledzenie-zamowienia-temu",
      "title": "Śledzenie zamówienia Temu: numer, przewoźnik i opóźnienia"
    },
    {
      "id": "shein-orders",
      "slug": "sledzenie-zamowienia-shein",
      "title": "Śledzenie zamówienia Shein: przewoźnik, statusy i opóźnienia"
    },
    {
      "id": "aliexpress-orders",
      "slug": "sledzenie-zamowienia-aliexpress",
      "title": "Śledzenie zamówienia AliExpress: statusy i spory"
    },
    {
      "id": "otto-orders",
      "slug": "sledzenie-zamowienia-otto",
      "title": "Śledzenie zamówienia OTTO: przewoźnicy, dostawa, problemy"
    },
    {
      "id": "mediamarkt-orders",
      "slug": "sledzenie-zamowienia-mediamarkt",
      "title": "Zamówienie z MediaMarkt: śledzenie i przewoźnicy"
    },
    {
      "id": "fnac-orders",
      "slug": "sledzenie-zamowienia-fnac",
      "title": "Śledzenie zamówienia Fnac: przewoźnicy, dostawa, problemy"
    },
    {
      "id": "el-corte-ingles-orders",
      "slug": "sledzenie-zamowienia-el-corte-ingles",
      "title": "Śledzenie zamówienia El Corte Inglés: dostawa i problemy"
    },
    {
      "id": "cdiscount-orders",
      "slug": "sledzenie-zamowienia-cdiscount",
      "title": "Zamówienia z Cdiscount: śledzenie, dostawa i problemy"
    },
    {
      "id": "pccomponentes-orders",
      "slug": "sledzenie-zamowienia-pccomponentes",
      "title": "Śledzenie zamówienia PcComponentes: dostawa i problemy"
    },
    {
      "id": "worten-orders",
      "slug": "sledzenie-zamowienia-worten",
      "title": "Śledzenie zamówienia Worten: dostawa i problemy"
    },
    {
      "id": "galaxus-orders",
      "slug": "sledzenie-zamowienia-galaxus",
      "title": "Zamówienie z Galaxus: śledzenie, dostawa i problemy"
    },
    {
      "id": "ikea-orders",
      "slug": "sledzenie-zamowienia-ikea",
      "title": "Śledzenie zamówienia IKEA: GLS, InPost, transport i problemy"
    },
    {
      "id": "zara-orders",
      "slug": "sledzenie-zamowienia-zara",
      "title": "Śledzenie zamówienia Zara: dostawa, zwroty i problemy"
    },
    {
      "id": "decathlon-orders",
      "slug": "sledzenie-zamowienia-decathlon",
      "title": "Śledzenie zamówienia Decathlon: dostawa, zwroty i problemy"
    },
    {
      "id": "adidas-orders",
      "slug": "sledzenie-zamowienia-adidas",
      "title": "Śledzenie zamówienia adidas: dostawa, zwroty i problemy"
    },
    {
      "id": "h-m-orders",
      "slug": "sledzenie-zamowienia-hm",
      "title": "Śledzenie zamówienia H&M: dostawa, zwroty i problemy"
    },
    {
      "id": "xiaomi-orders",
      "slug": "sledzenie-zamowienia-xiaomi",
      "title": "Śledzenie zamówienia Xiaomi: dostawa, zwroty i problemy"
    },
    {
      "id": "apple-orders",
      "slug": "sledzenie-zamowienia-apple",
      "title": "Śledzenie zamówienia Apple: dostawa, zwroty i problemy"
    },
    {
      "id": "douglas-orders",
      "slug": "sledzenie-zamowienia-douglas",
      "title": "Śledzenie zamówienia Douglas: dostawa, zwroty i problemy"
    },
    {
      "id": "lidl-orders",
      "slug": "sledzenie-zamowienia-lidl",
      "title": "Śledzenie zamówienia Lidl: dostawa, zwroty i problemy"
    },
    {
      "id": "leroy-merlin-orders",
      "slug": "sledzenie-zamowienia-leroy-merlin",
      "title": "Śledzenie zamówienia Leroy Merlin: dostawa, zwroty, problemy"
    },
    {
      "id": "back-market-orders",
      "slug": "sledzenie-zamowienia-back-market",
      "title": "Śledzenie zamówienia Back Market: dostawa, zwroty, problemy"
    },
    {
      "id": "kaufland-orders",
      "slug": "sledzenie-zamowienia-kaufland",
      "title": "Śledzenie zamówienia Kaufland: sprzedawcy i dostawa"
    },
    {
      "id": "find-tracking-number",
      "slug": "gdzie-znalezc-numer-przesylki",
      "title": "Gdzie znaleźć numer przesyłki i jak śledzić bez niego"
    },
    {
      "id": "universal-tracker",
      "slug": "sledzenie-przesylek-wszystkich-firm",
      "title": "Śledzenie przesyłek wszystkich firm w jednym miejscu"
    },
    {
      "id": "ai-assistants",
      "slug": "sledzenie-przesylek-chatgpt-claude-gemini",
      "title": "Śledź swoje przesyłki w ChatGPT, Claude lub Gemini"
    },
    {
      "id": "home-assistant",
      "slug": "sledzenie-przesylek-home-assistant",
      "title": "Śledź swoje przesyłki w Home Assistant"
    },
    {
      "id": "add-parcels-by-email",
      "slug": "sledzenie-przesylek-z-e-maila",
      "title": "Śledź przesyłki z e-maila: przekaż go do Peek"
    },
    {
      "id": "parcel-notifications",
      "slug": "powiadomienia-o-dostawie-przesylek",
      "title": "Powiadomienia o dostawie przesyłek: wybierz, co mówi ci Peek"
    },
    {
      "id": "iphone-app",
      "slug": "aplikacja-sledzenie-przesylek-iphone",
      "title": "Peek na iPhone’a, iPada i Maca: widżet, linki i skaner"
    },
    {
      "id": "android-app",
      "slug": "aplikacja-sledzenie-przesylek-android",
      "title": "Peek na Androida w Google Play, z widżetem Przesyłki"
    },
    {
      "id": "share-parcel",
      "slug": "udostepnianie-sledzenia-przesylki",
      "title": "Udostępnij śledzenie przesyłki albo zapakuj ją jako prezent"
    },
    {
      "id": "account-or-guest",
      "slug": "sledzenie-przesylek-bez-konta",
      "title": "Peek bez konta: co dostajesz i kiedy się zalogować"
    },
    {
      "id": "track-without-carrier",
      "slug": "sledzenie-przesylki-bez-znajomosci-przewoznika",
      "title": "Śledź przesyłkę, nawet gdy nie znasz przewoźnika"
    },
    {
      "id": "delivery-passport",
      "slug": "paszport-dostaw-znaczki",
      "title": "Paszport dostaw w Peeku: znaczki, statystyki i znajomi"
    },
    {
      "id": "developers",
      "slug": "sledzenie-przesylek-open-source",
      "title": "Śledzenie przesyłek open source: kod i silnik Peeka"
    },
    {
      "id": "peek-ai",
      "slug": "kiedy-przyjdzie-paczka",
      "title": "Kiedy przyjdzie paczka? Prognoza dostawy Peek AI"
    },
    {
      "id": "christmas-posting-dates",
      "slug": "do-kiedy-wyslac-paczke-przed-swietami",
      "title": "Do kiedy wysłać paczkę przed świętami: terminy przewoźników"
    },
    {
      "id": "uncollected-parcel",
      "slug": "paczka-nie-odebrana",
      "title": "Nieodebrana paczka z paczkomatu lub poczty: co dalej?"
    },
    {
      "id": "parcel-lockers",
      "slug": "paczkomat-kod-odbioru-terminy",
      "title": "Paczkomat i automat paczkowy: kod odbioru i terminy"
    },
    {
      "id": "damaged-parcel",
      "slug": "uszkodzona-paczka-co-robic",
      "title": "Uszkodzona paczka – co robić i jak złożyć reklamację"
    },
    {
      "id": "lost-parcel",
      "slug": "zaginiona-paczka",
      "title": "Zaginiona paczka – co zrobić, reklamacja i odszkodowanie"
    },
    {
      "id": "delivery-scam-texts",
      "slug": "oszustwo-paczka-falszywy-sms",
      "title": "Oszustwo na paczkę: jak rozpoznać fałszywy SMS"
    },
    {
      "id": "change-delivery-address",
      "slug": "zmiana-adresu-dostawy-przekierowanie-paczki",
      "title": "Zmiana adresu dostawy i przekierowanie paczki: jak to zrobić"
    },
    {
      "id": "returned-to-sender",
      "slug": "paczka-wraca-do-nadawcy",
      "title": "Paczka wraca do nadawcy: dlaczego, co dalej, zwrot pieniędzy"
    },
    {
      "id": "returns-tracking",
      "slug": "sledzenie-zwrotu-paczki",
      "title": "Śledzenie zwrotu: gdzie jest paczka i moje pieniądze?"
    },
    {
      "id": "missed-delivery",
      "slug": "awizo-jak-odebrac-paczke",
      "title": "Awizo: jak odebrać paczkę po nieudanej próbie doręczenia"
    },
    {
      "id": "delivery-times",
      "slug": "o-ktorej-dostarczaja-paczki",
      "title": "O której dostarczają paczki? Godziny kurierów i soboty"
    }
  ]
};
