import { describe, expect, it } from 'vitest';
import { wordingLanguage } from './wordingLanguage';

const each = (language: string | null, lines: string[]) => expect(Object.fromEntries(lines.map((line) => [line, wordingLanguage(line)])))
  .toEqual(Object.fromEntries(lines.map((line) => [line, language])));

describe('wordingLanguage', () => {
  it('names the language a line is plainly in', () => {
    each('en', ['Departed from Köln', 'Arrived', 'OUT FOR DELIVERY', 'Handed to Colis Privé for delivery', 'Shipment left the hub in São Paulo', 'Loaded on the van']);
    each('fr', ['Livré', 'Votre colis est en cours de livraison', 'Colis pris en charge à Lyon']);
    each('de', ['Zustellung', 'Ihre Sendung wurde in Hannover bearbeitet']);
    each('es', ['Entregado', 'El envío ha salido de la oficina']);
    each('pt', ['Entregue', 'Seu pacote saiu para entrega', 'Objeto em trânsito: aguarde']);
    each('it', ['Consegnata', 'La spedizione è in transito']);
    each('pl', ['Przesyłka przyjęta w oddziale', 'Wysłana z oddziału']);
    each('tr', ['Teslim edildi', 'Gönderi şubeye ulaştı']);
    each('id', ['Pesanan diproses di lokasi transit']);
    each('cs', ['Zásilka byla převzata k přepravě']);
    each('sk', ['Zásielka bola doručená']);
  });

  it('names the language of other letters by what the line says, a Latin place in it aside', () => {
    each('zh', ['快件已到达 Shenzhen 转运中心', '【深圳市】包裹已揽收', '邮件离开广州，发往巴黎']);
    each('ja', ['荷物を受け付けました', '配達中です']);
    each('ko', ['배송 완료']);
    each('ru', ['Принято в отделении связи', 'Посылка прибыла в сортировочный центр']);
    each('bg', ['Пратката е доставена']);
    each('uk', ['Прибуло у відділення']);
    each('he', ['הפריט הגיע למרכז המיון']);
    each('el', ['Η αποστολή παραδόθηκε']);
  });

  it('names none for a place, a name or a code', () => {
    each(null, ['Los Angeles', 'Los Angeles, Las Vegas', 'São Paulo', 'The Hague', 'Port of Entry', 'Colis Privé', 'Center Parcs', '深圳市 宝安区', 'Москва', 'HKG', 'Item 12', 'DEL-AMS 0412',
      '12345', '—', '']);
    expect([wordingLanguage(null), wordingLanguage(undefined), wordingLanguage(7)]).toEqual([null, null, null]);
  });

  it('names none for words several languages write alike, and for a line in two languages', () => {
    each(null, ['In transit', 'Transit', 'En transito', 'Import', 'Hub', 'Votre colis est livré / Your parcel was delivered', '航班落地，the flight landed']);
  });

  it("passes over the English note a postal system adds to a line in another language", () => {
    each(null, ['Envoyer vers le prochain point de traitement (outbound)', 'Zum Export bereit (Inbound)']);
    each('fr', ['Votre envoi est en préparation (outbound)']);
    each('en', ['Send item to the next processing point (Outbound)']);
  });

  it('leaves a sentence its language beside a name or a place in other letters', () => {
    expect(wordingLanguage('The shipment has arrived at 深圳')).toBe('en');
    expect(wordingLanguage('Your parcel is being delivered by สมชาย')).toBe('en');
  });
});
