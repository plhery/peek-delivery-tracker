import { describe, expect, it } from 'vitest';
import { orderConfirmationSubject } from './orderConfirmation';

// Subjects as shops write them, with made-up names and numbers.
const CONFIRMED: Record<string, string[]> = {
  en: [
    'Order 10000001 confirmed',
    'Fwd: Order #10001 confirmed',
    'Order #100000001 confirmed!',
    'Your order has been processed.',
    'Alex, we got your order.',
    'Order Confirmation',
    'Your Example Shop order confirmation',
    'Thank you for your order',
    'Thanks for your order #1001!',
    'Your order has been received',
    'We\'ve received your order',
    'Order received: #1001',
  ],
  de: ['Fwd: Bestellung bestätigt! #1000000001', 'Bestellbestätigung', 'Ihre Bestellbestätigung Nr. 1001', 'Vielen Dank für Ihre Bestellung', 'Danke für deine Bestellung!', 'Wir haben deine Bestellung erhalten', 'Auftragsbestätigung 1001'],
  fr: ['Confirmation de commande n° 1001', 'Confirmation de votre commande', 'Votre commande est confirmée', 'Merci pour votre commande !', 'Nous avons bien reçu votre commande'],
  it: ['Conferma d\'ordine 1001', 'Il tuo ordine è stato confermato', 'Grazie per il tuo ordine', 'Abbiamo ricevuto il tuo ordine'],
  es: ['Confirmación de tu pedido', 'Confirmación del pedido 1001', 'Pedido confirmado', 'Gracias por tu pedido', 'Hemos recibido tu pedido'],
  pt: ['Confirmação do seu pedido', 'Encomenda confirmada', 'Obrigado pela sua encomenda', 'Recebemos o seu pedido'],
  nl: ['Orderbevestiging 1001', 'Je bestelling is bevestigd', 'Bedankt voor je bestelling', 'We hebben je bestelling ontvangen'],
  pl: ['Potwierdzenie zamówienia nr 1001', 'Zamówienie zostało przyjęte', 'Dziękujemy za zamówienie'],
  ru: ['Подтверждение заказа', 'Заказ №1001 оформлен', 'Спасибо за заказ'],
  uk: ['Підтвердження замовлення', 'Замовлення №1001 прийнято', 'Дякуємо за замовлення'],
  zh: ['订单已确认', '下单成功'],
};

// Subjects of an order already under way, or of no order: its links may lead to the parcel.
const OTHER = [
  'Your order has been dispatched',
  'Alex, your order is on its way.',
  'Fwd: Ihr Paket wurde versendet! 🚚',
  'FW: Your parcel is ready to collect',
  'Thanks for choosing us for your parcel',
  'A shipment from order #1001 is on the way',
  'Order confirmed and shipped',
  'Thanks for your order: it has shipped',
  'Your order has shipped',
  'Order 1001: tracking information',
  'Your order is ready for pickup',
  'Shipping confirmation for order 1001',
  'Order #1001 delivered',
  'Bestellung 1001 versendet',
  'Votre commande a été expédiée',
  'Commande confirmée : votre colis est en route',
  'Pedido enviado',
  'Je bestelling is onderweg',
  'Zamówienie wysłane',
  'Заказ отправлен',
  '订单已发货',
  'Your account was created',
  'Confirm your email address',
];

describe('orderConfirmationSubject', () => {
  it('reads a subject that confirms an order, in each language of the mail filter', () => {
    for (const [language, subjects] of Object.entries(CONFIRMED)) {
      for (const subject of subjects) expect(orderConfirmationSubject(subject), `${language}: ${subject}`).toBe(true);
    }
  });

  it('leaves a subject that says the parcel is under way, or confirms no order, to the email\'s links', () => {
    for (const subject of OTHER) expect(orderConfirmationSubject(subject), subject).toBe(false);
  });
});
