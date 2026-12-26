import { timeZoneCountry } from 'universal-parcel-scraper';
import { US_TIME_ZONE } from './units';

/**
 * The countries of the time zones the carriers' own list (`timeZoneCountry`) leaves out: those of a country that keeps
 * several, those of one whose clock no carrier needed, and the names the tz database has replaced, which browsers still
 * give after CLDR's (Asia/Calcutta) and devices after their own tables (US/Eastern). By area, then country; `*` is the
 * whole area. The United States' are in `US_TIME_ZONE`.
 */
const ZONES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  Africa: {
    CD: 'Kinshasa Lubumbashi', ER: 'Asmera', ES: 'Ceuta', GA: 'Libreville', MA: 'Casablanca', ML: 'Timbuktu',
    NE: 'Niamey', SD: 'Khartoum', TN: 'Tunis',
  },
  America: {
    AR: 'Argentina Buenos_Aires Catamarca Cordoba Jujuy Mendoza Rosario',
    BR: 'Araguaina Bahia Belem Boa_Vista Campo_Grande Cuiaba Eirunepe Fortaleza Maceio Manaus Noronha Porto_Acre '
      + 'Porto_Velho Recife Rio_Branco Santarem Sao_Paulo',
    CA: 'Atikokan Blanc-Sablon Cambridge_Bay Coral_Harbour Creston Dawson Dawson_Creek Edmonton Fort_Nelson '
      + 'Glace_Bay Goose_Bay Halifax Inuvik Iqaluit Moncton Montreal Nipigon Pangnirtung Rainy_River Rankin_Inlet '
      + 'Regina Resolute St_Johns Swift_Current Thunder_Bay Toronto Vancouver Whitehorse Winnipeg Yellowknife',
    CL: 'Coyhaique Punta_Arenas Santiago', EC: 'Guayaquil', GL: 'Danmarkshavn Godthab Nuuk Scoresbysund Thule',
    KY: 'Cayman', MS: 'Montserrat',
    MX: 'Bahia_Banderas Cancun Chihuahua Ciudad_Juarez Ensenada Hermosillo Matamoros Mazatlan Merida Mexico_City '
      + 'Monterrey Ojinaga Santa_Isabel Tijuana',
    PA: 'Panama', PE: 'Lima', PR: 'Puerto_Rico', US: 'Atka Shiprock', VI: 'St_Thomas Virgin',
  },
  Asia: {
    AZ: 'Baku', BD: 'Dacca', BT: 'Thimbu', CN: 'Chongqing Chungking Harbin Kashgar Urumqi', CY: 'Famagusta',
    GE: 'Tbilisi', ID: 'Jakarta Jayapura Makassar Pontianak Ujung_Pandang', IL: 'Tel_Aviv', IN: 'Calcutta',
    KZ: 'Aqtau Aqtobe Atyrau Oral Qostanay Qyzylorda', LA: 'Vientiane', MM: 'Rangoon',
    MN: 'Choibalsan Hovd Ulaanbaatar Ulan_Bator', MO: 'Macao Macau', MY: 'Kuching', NP: 'Katmandu', PS: 'Gaza Hebron',
    RU: 'Anadyr Barnaul Chita Irkutsk Kamchatka Khandyga Krasnoyarsk Magadan Novokuznetsk Novosibirsk Omsk '
      + 'Sakhalin Srednekolymsk Tomsk Ust-Nera Vladivostok Yakutsk Yekaterinburg',
    TM: 'Ashkhabad', TR: 'Istanbul', UZ: 'Samarkand Tashkent', VN: 'Saigon',
  },
  Atlantic: { ES: 'Canary', FO: 'Faeroe', PT: 'Azores Madeira', SJ: 'Jan_Mayen' },
  Australia: { AU: '*' },
  Brazil: { BR: '*' },
  Canada: { CA: '*' },
  Chile: { CL: '*' },
  '': {
    CN: 'PRC', CU: 'Cuba', EG: 'Egypt', GB: 'GB GB-Eire', HK: 'Hongkong', IE: 'Eire', IL: 'Israel', IR: 'Iran',
    IS: 'Iceland', JM: 'Jamaica', JP: 'Japan', KR: 'ROK', LY: 'Libya', MH: 'Kwajalein', NZ: 'NZ NZ-CHAT',
    PL: 'Poland', PT: 'Portugal', RU: 'W-SU', SG: 'Singapore', TR: 'Turkey', TW: 'ROC', US: 'Navajo',
  },
  Europe: {
    AL: 'Tirane', CY: 'Nicosia', DE: 'Busingen', GB: 'Belfast', MD: 'Chisinau Tiraspol', ME: 'Podgorica',
    RU: 'Astrakhan Kaliningrad Kirov Moscow Samara Saratov Ulyanovsk Volgograd',
    UA: 'Kiev Simferopol Uzhgorod Zaporozhye', VA: 'Vatican',
  },
  Indian: { SC: 'Mahe', YT: 'Mayotte' },
  Mexico: { MX: '*' },
  Pacific: {
    AS: 'Pago_Pago Samoa', CL: 'Easter', EC: 'Galapagos', FM: 'Chuuk Kosrae Pohnpei Ponape Truk Yap', GU: 'Guam',
    KI: 'Enderbury Kanton Kiritimati Tarawa', MH: 'Kwajalein Majuro', MP: 'Saipan', NC: 'Noumea', NU: 'Niue',
    NZ: 'Auckland Chatham', PF: 'Gambier Marquesas Tahiti', PG: 'Bougainville Port_Moresby',
    UM: 'Johnston Midway Wake',
  },
  US: { AS: 'Samoa' },
};

const COUNTRIES = new Map(Object.entries(ZONES).flatMap(([area, places]) => Object.entries(places).flatMap(([country, names]) =>
  names.split(' ').map((name): [string, string] => [area ? `${area}/${name}` : name, country]))));

/**
 * The country a time zone is kept in, under the name the tz database gives it now or any it gave it before. None for
 * UTC, an offset, a zone that names no country (CET) and Antarctica's.
 */
export function zoneCountry(zone: string): string | null {
  const [area, place] = zone.split('/', 2);
  return COUNTRIES.get(place ? `${area}/${place}` : zone) ?? COUNTRIES.get(`${area}/*`)
    ?? timeZoneCountry(zone) ?? (US_TIME_ZONE.test(zone) ? 'US' : null);
}
