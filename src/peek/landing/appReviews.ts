/** The iPhone app these reviews are about: a site shows them only when the app it offers is this one. */
export const REVIEWED_APP = '6823615370';

export interface Review {
  /** The reviewer's name on the App Store. */
  by: string;
  /** The storefront it was written in. */
  country: string;
  /** The language it is written in. */
  lang: string;
  title: string;
  text: string;
}

/**
 * Five-star reviews of the iPhone app, word for word as the App Store shows them, the most telling first. Each
 * country's are public at https://itunes.apple.com/<country>/rss/customerreviews/id=6823615370/sortBy=mostRecent/json
 */
const REVIEWS: readonly Review[] = [
  { by: 'b1ob', country: 'GB', lang: 'en', title: 'The BEST parcel tracker',
    text: 'Been looking for a good parcel tracker without a subscription or ads, found Peek and it’s absolutely amazing. I love the map feature and unlike other apps, it actually works, so great! This is what a parcel tracker should be. Pure usefulness with a simplistic theme. Thank you for publishing.' },
  { by: 'andersonozin', country: 'BR', lang: 'en', title: 'The best shipment app that I’ve used in my whole life',
    text: 'That app is awesome, it’s fast, responsive, I’ve shared a bug via email with the developer, and he fixed in less than 5 hours, that’s literally a 10/10 experience, good job, recommended to my whole family!' },
  { by: 'rk7410', country: 'NO', lang: 'en', title: 'Amazing',
    text: 'One of my new favourite apps, I love the fact that there’s zero ads, widget support and the ability to implement peek to my AI agents' },
  { by: 'stuckonadream', country: 'CA', lang: 'en', title: 'Fantastic!!',
    text: 'The only parcel tracker anyone will ever need. So glad I found this, and a huge thank you to the developer for taking the time to give this to us!!' },
  { by: 'CupCakeArmy', country: 'DE', lang: 'en', title: 'Very functional and cute',
    text: 'Thought out interface and open source. Love everything about it, thanks!' },
  { by: 'Elis.24', country: 'IT', lang: 'it', title: 'Bellissima',
    text: 'App per monitorare le consegne davvero ben fatta. Adoro la grafica e com’è strutturata. Cinque stelle piene.' },
  { by: 'LS_MTR', country: 'FR', lang: 'fr', title: '19/20',
    text: 'Meilleure application de tracking, pas de pub, pas de micro transactions ou d’abonnement. Une interface vraiment top ! En espérant que ça restera 100% gratuit et sans pub. Le système de passeport est excellent et mérite d’être approfondis.' },
  { by: 'TheLewlew', country: 'FR', lang: 'fr', title: 'Nickel',
    text: 'Merci beaucoup Paul-Louis pour cette application pleine de bonnes idées 💡' },
  { by: 'budegass', country: 'BR', lang: 'pt', title: 'Aplicativo incrível',
    text: 'Simplesmente o melhor e mais bonito aplicativo de rastreio, sem propagandas, completo e funcional' },
];

/** The reviews in the order a reader of `locale` sees them: those in their language, then the English ones, then the rest. */
export function reviewsFor(locale: string): Review[] {
  const mine = locale.slice(0, 2);
  const rank = (review: Review) => (review.lang === mine ? 0 : review.lang === 'en' ? 1 : 2);
  return [...REVIEWS].sort((a, b) => rank(a) - rank(b));
}
