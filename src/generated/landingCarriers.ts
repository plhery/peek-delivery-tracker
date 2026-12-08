// Generated from Universal Parcel Scraper's catalog by scripts/generate-landing-carriers.mjs. Do not edit.
import type { GuideLanguage } from '../lib/locale';

/** The carriers the landing's sections show: their colour, and their name in each catalog language that differs from English. */
export const LANDING_CARRIERS = {
  "swiss-post": {
    "color": "#ffcc00",
    "names": {
      "en": "Swiss Post"
    }
  },
  "dhl": {
    "color": "#ffcc00",
    "names": {
      "en": "DHL"
    }
  },
  "ups": {
    "color": "#351c15",
    "names": {
      "en": "UPS"
    }
  },
  "dpd": {
    "color": "#dc0032",
    "names": {
      "en": "DPD Switzerland"
    }
  },
  "gls-de": {
    "color": "#ffdd00",
    "names": {
      "en": "GLS"
    }
  },
  "la-poste": {
    "color": "#ffcf00",
    "names": {
      "en": "La Poste / Colissimo"
    }
  },
  "spring-gds": {
    "color": "#ef7d00",
    "names": {
      "en": "PostNL"
    }
  },
  "fedex": {
    "color": "#4d148c",
    "names": {
      "en": "FedEx"
    }
  },
  "royal-mail": {
    "color": "#da202a",
    "names": {
      "en": "Royal Mail"
    }
  },
  "inpost": {
    "color": "#ffcc05",
    "names": {
      "en": "InPost"
    }
  },
  "chronopost": {
    "color": "#0056a7",
    "names": {
      "en": "Chronopost"
    }
  },
  "usps": {
    "color": "#004b87",
    "names": {
      "en": "USPS"
    }
  },
  "poste-italiane": {
    "color": "#eedc00",
    "names": {
      "en": "Poste Italiane"
    }
  },
  "postnord": {
    "color": "#00a0d6",
    "names": {
      "en": "PostNord"
    }
  },
  "mondial-relay": {
    "color": "#ef3026",
    "names": {
      "en": "Mondial Relay"
    }
  },
  "quickpac": {
    "color": "#ed1c24",
    "names": {
      "en": "Quickpac"
    }
  }
} as const satisfies Record<string, { color: string; names: { en: string } & Partial<Record<GuideLanguage, string>> }>;

export type LandingCarrierId = keyof typeof LANDING_CARRIERS;
