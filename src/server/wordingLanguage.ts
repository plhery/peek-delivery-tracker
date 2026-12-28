import { remembered } from './remembered';
import { latinWordLanguage } from './scanLanguage';

/**
 * The language a scan's words are plainly in, for the apps to name the scan's step above words their reader can't read.
 * Stricter than `scanLanguage`, which only tells two copies of one scan apart: a place name, a code, a line in two
 * languages, or words that several languages write alike name none.
 */

/** What scans say in the languages written in other letters, by its stems: a line of them without one is a place or a name. */
const STEMS: readonly [string, RegExp, RegExp][] = [
  ['zh', /\p{Script=Han}/u, new RegExp('已|将|将由|正在|到达|到達|抵达|抵達|离开|離開|离境|离港|发出|發出|发往|發往|发货|發貨|发送至|派送|派件|投递|投遞|妥投|签收|簽收|揽收|攬收|'
    + '揽件|收寄|收件|取件|清关|清關|通关|通關|报关|報關|海关|海關|查验|放行|出库|入库|出仓|入仓|装车|装机|卸车|封发|转运|轉運|运输|運輸|处理|處理|快件|包裹|邮件|郵件|货物|貨物|货件|貨件|'
    + '航班|起飞|起飛|降落|落地|交付|交航|退回|下单|仓库|倉庫|出境|入境|分拣|分揀|扫描|订单|配送', 'u')],
  ['ja', /[\p{Script=Hiragana}\p{Script=Katakana}]/u, /荷物|配達|発送|到着|引受|受付|通関|お届け|輸送|持ち?出|保管|営業所|郵便局/u],
  ['ko', /\p{Script=Hangul}/u, /배송|배달|접수|도착|발송|출발|집하|통관|완료|상품|수취|우편물/u],
  ['th', /\p{Script=Thai}/u, /พัสดุ|จัดส่ง|นำส่ง|นำจ่าย|ศูนย์|ถึง|ออกจาก|รับ|ส่งมอบ|ผู้รับ|สำเร็จ/u],
  ['he', /\p{Script=Hebrew}/u, /משלוח|חבילה|פריט|דבר[- ]?(?:ה)?דואר|נמסר|נמסרה|הגיע|יצא|מיון|מכס|התקבל|נקלט|בדרך|ממתין|ממתינה|איסוף|הועבר|נשלח/u],
  ['el', /\p{Script=Greek}/u, /αποστολ|παράδοσ|παραδ[όο]|παραλαβ|παραλήπτ|δέμα|δέματ|διανομ|διαλογ|αναχώρησ|άφιξ|τελωνε|κατάστημα/iu],
  ['ar', /\p{Script=Arabic}/u, /الشحنة|شحنة|الطرد|تسليم|توصيل|استلام|وصل|الجمارك|مركز/u],
];

/** Letters of the Cyrillic alphabet that Ukrainian writes and Russian doesn't, the other way round, and that neither does. */
const UKRAINIAN = /[іїєґ]/iu;
const RUSSIAN = /[ыэёъ]/iu;
const OTHER_CYRILLIC = /[^\u0400-\u040f\u0410-\u044f\u0450-\u045f\u0490\u0491]|[ѐѓѕјљњћќѝџђ]/iu;
const RUSSIAN_STEMS = /принят|прибы|покину|вручен|вруч|сортиров|обработ|отправлен|посылк|доставк|достав|таможен|таможн|получател|передан|ожида|хранен|направлен|выпущен|готов|заказ|курьер|прош[её]л|отделени|адресат/iu;
/** Small words of Bulgarian's that Russian lacks, and its word for a parcel. */
const BULGARIAN = /(?<!\p{L})(?:е|се|са|със|пратк\p{L}*)(?!\p{L})/iu;
const UKRAINIAN_STEMS = /прибу|відправ|отрим|одерж|відділен|посилк|митн|достав|вруч|сортув|прям|оброб|переда|очіку|замовл|кур.єр|готов|прийнят/iu;

/** More words of scans that one language alone uses, beside those that tell two copies apart (`latinWordLanguage`). */
const WORDS: Readonly<Record<string, readonly string[]>> = {
  en: ['to', 'this', 'that', 'you', 'not', 'being', 'next', 'through', 'flight', 'landing', 'landed', 'clearance', 'cleared', 'completed', 'collected', 'sent',
    'assigned', 'progress', 'dispatch', 'dispatched', 'acceptance', 'released', 'registered', 'airline', 'leaving', 'number', 'plane', 'scheduled',
    'booked', 'expected', 'cancelled', 'canceled', 'returned', 'return', 'arriving', 'updated', 'update', 'address', 'attempt', 'payment', 'consignee', 'awaiting',
    'waiting', 'failed', 'successful', 'successfully', 'unable', 'held', 'notice', 'inbound', 'outbound', 'redelivery', 'pending', 'loading', 'unloading', 'printed',
    'estimated', 'goods', 'entered', 'packing', 'tendered', 'delay', 'delayed', 'contacted', 'missed', 'changed', 'wrong', 'answer', 'requested', 'notified', 'customer',
    'missing', 'expired', 'abnormal'],
  fr: ['prêt', 'agence', 'entrée', 'aujourd', 'retiré', 'une', 'sont', 'sera', 'vous', 'expéditeur', 'annulé', 'réponse', 'jours', 'traité', 'traitée', 'départ',
    'dédouanement', 'livrer', 'avec', 'préparation', 'préparé', 'chargé', 'transporteur', 'réception', 'étiquette', 'reçu',
    'attente', 'présentation', 'programmée', 'instance'],
  it: ['mittente', 'restituzione', 'spedito', 'giacenza', 'ritirato', 'corriere', 'partenza', 'arrivo', 'magazzino', 'sdoganamento', 'giorno', 'viaggio', 'estero'],
  es: ['recepción', 'lectura', 'delegación', 'recoger', 'recogida', 'hemos', 'recibir', 'almacén', 'aduanas', 'llegado', 'impresa', 'pendiente', 'recibida',
    'recepcionado', 'hacia', 'desde', 'camino', 'mensajero', 'domicilio', 'bodega', 'incidencia'],
  pt: ['transferência', 'aguarde', 'armazém', 'chegou', 'emitida', 'pacote', 'passagem', 'falha', 'entregador', 'contato', 'encaminhado', 'aduaneira', 'aduaneiro',
    'exportação', 'importação', 'rota', 'dúvidas', 'desembaraço', 'coletado', 'coleta', 'devolvido', 'devolução', 'fiscalização', 'sua', 'remessa',
    'recebida', 'concluída', 'problemáticos', 'uma', 'até', 'hoje'],
  de: ['ankunft', 'für', 'heute', 'versender', 'versand', 'verlassen', 'bearbeitung', 'einrichtung', 'nicht', 'unterwegs', 'erhalten', 'zoll', 'eingang',
    'ausgang', 'angekommen', 'übergeben', 'abholbereit', 'elektronisch'],
  pl: ['doręczono', 'wydano', 'odebrano', 'nadano', 'kuriera', 'kurier', 'paczki', 'przekazana', 'przekazano', 'przygotowana', 'gotowa', 'dniu', 'odprawa', 'celna', 'wysłana'],
  tr: ['teslim', 'teslimat', 'edildi', 'gönderi', 'gönderiniz', 'şube', 'şubeye', 'şubesinde', 'dağıtım', 'dağıtıma', 'çıktı', 'çıkarıldı', 'alındı', 'yapıldı',
    'merkezine', 'gerçekleşti', 'eklendi', 'ulaştı', 'alıcı'],
  id: ['pesanan', 'dikirim', 'diproses', 'lokasi', 'gudang', 'penerima', 'diterima', 'telah'],
  cs: ['zásilka', 'zásilky', 'zásilku', 'doručena', 'doručeno', 'převzata', 'převzato', 'přepravě', 'přepravy', 'připravena', 'uložena', 'odeslána'],
  sk: ['zásielka', 'zásielky', 'zásielku', 'doručená', 'doručenie', 'prevzatá', 'pripravená', 'odoslaná', 'prijatá'],
};
const LANGUAGE_OF = new Map(Object.entries(WORDS).flatMap(([language, words]) => words.map((word) => [word, language] as const)));
/** The language of a word in small letters. Without its accents, Italian's "transito" is Spanish and Portuguese too, and "van" is Dutch, English and Hungarian. */
const languageOf = (word: string): string | undefined => word === 'transito' || word === 'van' ? undefined : LANGUAGE_OF.get(word) ?? latinWordLanguage(word);

/** Words that also stand in the names of places and firms, or in other languages, and so show nothing alone. */
const ALSO_NAMES = new Set(['office', 'center', 'airport', 'country', 'origin', 'parcel', 'label', 'information', 'carrier', 'warehouse',
  'collection', 'bureau', 'plateforme', 'avis', 'cours', 'envoi', 'oficina', 'salida', 'llegada', 'origen', 'carico', 'presa', 'stato', 'unidade', 'colis', 'agence', 'progress', 'notice']);

/** The letters a language writes besides a to z. A word of a line's own (no name) with another letter is another language's. */
const LETTERS: Readonly<Record<string, string>> = {
  en: '', fr: 'àâæçéèêëîïôœùûü', it: 'àèéìíòóùú', es: 'áéíñóúü', pt: 'áâãàçéêíóôõúü', de: 'äöüß', nl: 'áéèëïíóöü', pl: 'ąćęłńóśźż', hu: 'áéíóöőúüű',
  tr: 'âçğıîöşüû', cs: 'áčďéěíňóřšťúůýž', sk: 'áäčďéíĺľňóôŕšťúýž',
};

const cyrillicLanguage = (text: string): string | null => {
  if (OTHER_CYRILLIC.test(text.replace(/\P{Script=Cyrillic}/gu, ''))) return null;
  if (UKRAINIAN.test(text)) return !RUSSIAN.test(text) && UKRAINIAN_STEMS.test(text) ? 'uk' : null;
  if (BULGARIAN.test(text)) return 'bg';
  return RUSSIAN_STEMS.test(text) ? 'ru' : null;
};

/** The language of a line in Latin letters: by one long word that it alone uses, or by two of any length, one in small letters (no "Los Angeles, Las Vegas"). */
function latinLanguage(text: string): string | null {
  const words = text.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const small = (word: string) => word.toLocaleLowerCase('en-US');
  // Inside a sentence a capitalised word can be a name, which says nothing of the sentence ("Handed to Colis Privé", "Left Los Angeles").
  const sentence = words.some((word) => word.length > 2 && word === small(word));
  const isName = (word: string, at: number) => sentence && at > 0 && /^\p{Lu}/u.test(word);
  const shown = new Map(words.flatMap((word, at) => {
    const language = languageOf(small(word));
    return !language || (isName(word, at) && (word.length < 5 || ALSO_NAMES.has(small(word)))) ? [] : [[small(word), language] as const];
  }));
  const languages = new Set(shown.values());
  if (languages.size !== 1) return null;
  const language = [...languages][0]!;
  const long = [...shown.keys()].some((word) => word.length >= 5 && !ALSO_NAMES.has(word));
  if (!long && (shown.size < 2 || !words.some((word) => shown.has(word)))) return null;
  const letters = LETTERS[language] ?? '';
  const foreign = (word: string) => [...small(word)].some((letter) => /\p{Script=Latin}/u.test(letter) && !/[a-z]/.test(letter) && !letters.includes(letter));
  return words.some((word, at) => !isName(word, at) && foreign(word)) ? null : language;
}

const read = remembered((words: string): string | null => {
  // The place some carriers put first, in brackets, and the note posts' system adds to a line in any language.
  const text = words.normalize('NFC').replace(/^\s*(?:\[[^\]]*\]|【[^】]*】)(?=.*\p{L})/u, '').replace(/\((?:in|out)bound\)/giu, ' ');
  if (/\p{Script=Cyrillic}/u.test(text)) return STEMS.some(([, letters]) => letters.test(text)) || latinLanguage(text) ? null : cyrillicLanguage(text);
  const written = STEMS.filter(([, letters]) => letters.test(text));
  const said = written.filter(([, , stems]) => stems.test(text));
  // A name or a place in other letters leaves a sentence in its language ("The shipment has arrived at 深圳").
  if (!said.length) return latinLanguage(text);
  // Japanese writes Chinese characters too.
  const [language] = said.at(-1)!;
  if (written.length > (language === 'ja' ? 2 : 1) || (language === 'zh' && said.length > 1)) return null;
  // So does a Latin name in a line of other letters; Latin words that say something make it a line in two languages.
  return text.split(/[^\p{L}\p{N}]+/u).some((word) => languageOf(word.toLocaleLowerCase('en-US'))) ? null : language;
});

/** The language (`en`, `zh`) a carrier's words are plainly in, or null. */
export function wordingLanguage(text: unknown): string | null {
  return typeof text === 'string' && text ? read(text) : null;
}
