import { describe, expect, it } from 'vitest';
import {
  destinationOf, lastingDetails, markedTexts, parcelPrivateValues, privateValues, redactedScans, senderMayBePrivate, unmarkedPrivateScans, VIEWER_DELIVERY_DESCRIPTION, viewerLocation, viewerScan,
  viewerScans, viewerStatusText, withPrivateMarks,
} from './privateDetails';

describe('a sender who can be a private person', () => {
  it('is any but one whose every carrier names firms alone', () => {
    for (const carrier of ['la-poste', 'evri-uk', 'veho', 'uniuni']) expect(senderMayBePrivate({ carrier })).toBe(false);
    expect(senderMayBePrivate({ carrier: 'evri-uk', carrier_data: { active_tracking_carrier: 'evri-uk', auto_changed_from: 'unknown' } })).toBe(false);
    for (const carrier of ['packeta', 'dpd-de', 'unknown', undefined]) expect(senderMayBePrivate({ carrier })).toBe(true);
    // The first carrier's sender stays on a parcel another one delivers, and either can have named them.
    expect(senderMayBePrivate({ carrier: 'la-poste', carrier_data: { original_carrier: 'packeta' } })).toBe(true);
    expect(senderMayBePrivate({ carrier: 'la-poste', carrier_data: { active_tracking_carrier: 'dpd-de' } })).toBe(true);
    expect(senderMayBePrivate({ carrier: 'bob-go', carrier_data: { auto_changed_from: 'packeta' } })).toBe(true);
  });
});

describe('a scan as a viewer reads it', () => {
  const scan = (stage: string, description: string, location: string | null = 'Example Town') => ({ stage, description, location, place: { name: 'x' } });
  const values = privateValues({ signed_by: 'A. Example', receiver_name: 'Ann Example', receiver_address: '12 Example Street', pickup_code: '48', other: 'Sorted' });

  it('takes the recipient details of the carrier data, three characters or more, and a name of two in Chinese, Japanese or Korean', () => {
    expect(values).toEqual(['a. example', 'ann example', '12 example street']);
    expect(privateValues({ courier_name: '示例', receiver_name: '예시', signed_by: 'Al', delivery_note: '示', receiver_address: '示例\n12 Example Street\nManchester' }))
      .toEqual(['예시', '12 example street', '示例']);
    expect(privateValues(null)).toEqual([]);
  });

  it('takes the street of an address, not the town a viewer reads', () => {
    const street = (address: string) => privateValues({ receiver_address: address });
    expect(street('12 Example Street\nFlat 3\nM1 1AE Manchester')).toEqual(['12 example street', 'flat 3']);
    expect(street('12 Example Street, M1 1AE Manchester')).toEqual(['12 example street']);
    for (const town of ['Manchester', 'M1 1AE', '28001 Madrid', 'Madrid, ES', 'Springfield, IL 62701', 'São Paulo - SP', 'Lyon, France']) {
      expect(street(town)).toEqual([]);
    }
    // A street named after a town, and a line nobody can place.
    for (const line of ['London Road', 'Calle Madrid 5', 'Example Street']) expect(street(line)).toEqual([line.toLowerCase()]);
    expect(viewerScan(scan('in_transit', 'Sorted', 'Manchester'), street('12 Example Street\nManchester'))?.location).toBe('Manchester');
    expect(viewerScan(scan('in_transit', 'Sorted', '12 Example Street'), street('12 Example Street\nManchester'))?.location).toBeNull();
  });

  it('reads every delivery as a delivery, and any other scan that names the recipient or a code without its words', () => {
    expect(viewerScan(scan('delivered', 'DELIVERED TO RECEPTION'))).toEqual(scan('delivered', VIEWER_DELIVERY_DESCRIPTION));
    const delivered = scan('delivered', VIEWER_DELIVERY_DESCRIPTION);
    expect(viewerScan(delivered)).toBe(delivered);
    expect(viewerScan(scan('out_for_delivery', 'Out for delivery, PIN: 4711'))).toEqual(scan('out_for_delivery', ''));
    expect(viewerScan(scan('ready_for_pickup', 'Ready, Abholcode 123456'))).toEqual(scan('ready_for_pickup', ''));
    expect(viewerScan(scan('failed_attempt', 'ANN EXAMPLE not at home'), values)).toEqual(scan('failed_attempt', ''));
    // Its place goes only when it names one too.
    expect(viewerScan(scan('failed_attempt', 'ANN EXAMPLE not at home', '12 Example Street'), values))
      .toEqual({ ...scan('failed_attempt', '', null), place: null });
    const sorted = scan('in_transit', 'Sorted');
    expect(viewerScan(sorted, values)).toBe(sorted);
  });

  it('reads the handover to the sender by its stage, since it names who took the parcel as a delivery does and no field holds that name', () => {
    for (const words of [
      'Delivered, Ann Example', 'Returned to sender, taken by Ann Example', 'Devolvido ao remetente, recebido por Ann Example',
      'Die Retoure wurde dem Absender Ann Example erfolgreich übergeben.', 'ANN EXAMPLE',
      '已签收，示例', '退回件已由示例签收', '快件已退回，示例已签收', '您的邮件已代签收【示例】，成功退回至寄件人',
    ]) {
      expect(viewerScan({ ...scan('returned', words), template: { id: 'delivered', language: 'en' } })).toEqual(scan('returned', ''));
      expect(viewerStatusText(words, 'returned')).toBeNull();
    }
    // What says why it goes back, or moves it on its way, keeps its words.
    for (const words of ['Parcel returned: incorrect address', 'Arrived at the sorting centre', '快件到达分拨中心']) {
      const kept = scan('returned', words);
      expect(viewerScan(kept)).toBe(kept);
      expect(viewerStatusText(words, 'returned')).toBe(words);
    }
  });

  it('keeps the courier and the note for the delivery to the owner', () => {
    const held = privateValues({ courier_name: 'Sample Rider', courier_phone: '5500000000', delivery_note: 'behind the shed' });
    expect(held).toEqual(['sample rider', '5500000000', 'behind the shed']);
    for (const words of ['Sample Rider is on the way', 'Leave it behind the shed']) {
      expect(viewerScan(scan('out_for_delivery', words), held)).toEqual(scan('out_for_delivery', ''));
    }
    // A phone number the carrier's words give is cut out of them, whoever's it is.
    expect(viewerScan(scan('out_for_delivery', 'On the way, call +55 5500000000'), privateValues({ courier_phone: '+55 5500000000' }))?.description)
      .toBe('On the way, call');
  });

  it('finds a name in whole words, and in the scripts that put no space between them', () => {
    const named = (words: string, name: string) => viewerScan(scan('in_transit', words), privateValues({ receiver_name: name })).description === '';
    expect(named('Left a card for Ana', 'Ana')).toBe(true);
    expect(named('ANA: not at home', 'Ana')).toBe(true);
    for (const words of ['Terminal Guatemalana', 'Anabel Depot', 'Banana 2']) expect(named(words, 'Ana')).toBe(false);
    expect(named('Guatemalana, for Ana', 'Ana')).toBe(true);
    expect(named('示例人名不在家', '示例人名')).toBe(true);
    expect(named('快递员示例正在派件', '示例')).toBe(true);
    expect(named('예시이름님 부재', '예시이름')).toBe(true);
  });

  it('keeps a scan without its words in a history, but no notice in no stage and no other scan\'s copy', () => {
    const read = (stage: string, more = {}) => viewerScans([{ ...scan(stage, 'ANN EXAMPLE not at home'), ...more }], values);
    expect(read('failed_attempt')).toEqual([scan('failed_attempt', '')]);
    expect(read('pending')).toEqual([]);
    expect(read('failed_attempt', { relay_of: 'scan' })).toEqual([]);
    const wordless = scan('pending', '');
    expect(viewerScans([wordless], values)).toEqual([wordless]);
  });

  it('leaves a phone number out of a scan\'s words, never a number that can be the parcel\'s', () => {
    const read = (words: string) => viewerScan(scan('out_for_delivery', words))?.description;
    for (const [words, shown] of [
      ['快件正在派送中（联系电话：13800000000）', '快件正在派送中'],
      ['On the way 【Example Depot，500000000】, please be patient.', 'On the way 【Example Depot】, please be patient.'],
      ['El envío va en camino (5500000000) hoy', 'El envío va en camino hoy'],
      ['Paket 081200000000 sedang diantar', 'Paket sedang diantar'],
      ['On the way, phone +44 7700 900000, today', 'On the way, today'],
      ['In Zustellung, Tel. (030) 1234567', 'In Zustellung'],
      ['El envío será devuelto. Contáctanos al: 5500000000', 'El envío será devuelto.'],
    ]) expect(read(words!)).toBe(shown);
    for (const words of ['Handed to DHL 00340000000000000000', 'DPD 05000000000000 received', 'Order 123456789012 packed', 'AWB 176-12345675',
      'Planned for 02.04.2026 10:00', 'Arrived 2026-04-02 18:00', 'Hotline 95311']) expect(read(words)).toBe(words);
    // Words that were a number alone say nothing; the owner reads them.
    expect(viewerScan(scan('out_for_delivery', 'Contact number: 09170000000'))).toEqual(scan('out_for_delivery', ''));
    expect(viewerStatusText('Out for delivery, 010-0000-0000', 'out_for_delivery')).toBe('Out for delivery');
  });

  it('leaves a person\'s e-mail address out of a scan\'s words, never the one a carrier asks its reader to write to', () => {
    const read = (words: string) => viewerScan(scan('failed_attempt', words)).description;
    for (const [words, shown] of [
      ['A code was sent to ann.example@example.com.', 'A code was sent to ….'],
      ['Notificado a a***e@example.com hoy', 'Notificado a … hoy'],
      ['请联系：10000000＠example.com', '请联系：…'],
      ['Envoyé à andré.exemple@example.com', 'Envoyé à …'],
      // A shop's mailbox, a service's name at a domain of no carrier, and a person's at a carrier's.
      ['Please contact support@example.com', 'Please contact …'],
      ['Ask ann.example@evri.com', 'Ask …'],
      ['Ask service@evri.com.example.com', 'Ask …'],
    ]) expect(read(words!)).toBe(shown);
    for (const words of [
      'An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)',
      'Por favor contacte info@delnext.com', 'Contact GOFO at cs@mail.gofo.com', 'Write to amazon.delivery@ewe.com.au.',
      'Corner shop @ Example Street', 'Contact their details: /@example.com',
    ]) expect(read(words)).toBe(words);
    // An address alone says nothing, and a place that is one names nobody's town.
    expect(viewerScan(scan('failed_attempt', 'ann.example@example.com'))).toEqual(scan('failed_attempt', ''));
    expect(viewerLocation('ann.example@example.com, Example Town')).toBeNull();
    expect(viewerStatusText('Sent to ann.example@example.com', 'in_transit')).toBe('Sent to …');
  });

  it('leaves a link that opens the parcel out of a scan\'s words, never a carrier\'s page or one that holds the number alone', () => {
    const read = (words: string) => viewerScan(scan('in_transit', words)).description;
    // Made-up codes.
    for (const [words, shown] of [
      ['Follow your delivery: https://bdb.ee/aB3dE6', 'Follow your delivery: …'],
      ['Follow it at bdb.ee/aB3dE6 (today)', 'Follow it at … (today)'],
      ['Följ paketet: https://track.budbee.com/sv/9900000000017?authCode=synthetic-code', 'Följ paketet: …'],
      ['See carrier.example/parcel?token=synthetic-code today', 'See … today'],
    ]) expect(read(words!)).toBe(shown);
    for (const words of ['Handed over to GOFO (https://www.gofo.com/track/)', 'See www.carrier.example/#/track/TEST1',
      'Track it at https://www.carrier.example/track?code=TEST1&lang=en', 'A 24/7 locker, 1.5/2 kg']) expect(read(words)).toBe(words);
    expect(viewerScan(scan('in_transit', 'https://bdb.ee/aB3dE6'))).toEqual(scan('in_transit', ''));
    expect(viewerStatusText('Follow it: bdb.ee/aB3dE6', 'in_transit')).toBe('Follow it: …');
  });

  it('knows an address whatever its script or its stars, and a mailbox anyone can open at a carrier\'s domain', () => {
    const read = (words: string) => viewerScan(scan('failed_attempt', words)).description;
    for (const address of ['a***e@g***l.com', 'ann.example@***.com', 'иван@example.ru', 'ann@exämple.de', 'andre\u0301.exemple@example.com', 'o’neil@example.com',
      'info.ann@yandex.ru', 'an@yandex.ru', 'contact.ann@poste.it']) expect(read(`Sent to ${address} today`)).toBe('Sent to … today');
  });

  it('hides a private detail that holds an address or a phone number beside its words, as the scan does', () => {
    for (const contact of ['(kim@example.com)', '010-0000-0000']) {
      const details = { courier_name: `Kim Example ${contact}` };
      const words = `Courier Kim Example ${contact} has your parcel`;
      expect(viewerScan(scan('out_for_delivery', words), privateValues(details)).description).toBe('');
      expect(viewerStatusText(words, 'out_for_delivery', privateValues(details))).toBeNull();
      expect(unmarkedPrivateScans([{ provider_event_id: 'x:1', ...scan('out_for_delivery', words) }], lastingDetails(details)).words).toEqual(['x:1']);
    }
  });

  it('keeps a scan its carrier gave no words for, which the apps name by its stage', () => {
    const wordless = scan('out_for_delivery', '');
    expect(viewerScan(wordless, values)).toBe(wordless);
    expect(viewerScan(scan('in_transit', '', '12 Example Street, Example Town'), values)).toEqual({ ...scan('in_transit', '', null), place: null });
    expect(redactedScans([wordless], () => 'Out for delivery', values)).toEqual([wordless]);
  });

  it('replaces a delivery\'s words without the common scan they were, which a reader of another language reads instead', () => {
    const template = { id: 'delivered_mailbox', language: 'de' };
    const reworded = viewerScan({ ...scan('delivered', 'Paket wurde hinterlegt in: Briefkasten'), template });
    expect(reworded).toStrictEqual(scan('delivered', VIEWER_DELIVERY_DESCRIPTION));
    const sorted = { ...scan('in_transit', 'Sorted'), template: { id: 'arrived_facility', language: 'en' } };
    expect(viewerScan(sorted)).toBe(sorted);
    expect(redactedScans([{ ...scan('ready_for_pickup', 'Bereit, Abholcode 123456'), template }], () => 'Ready')[0]).not.toHaveProperty('template');
  });

  it('replaces a scan\'s words with the language they were in, and leaves the rest theirs', () => {
    const chinese = (stage: string, description: string) => ({ ...scan(stage, description), wording_language: 'zh' });
    expect(viewerScan(chinese('delivered', '快件已签收，签收人：示例'))).toStrictEqual(scan('delivered', VIEWER_DELIVERY_DESCRIPTION));
    expect(viewerScan({ ...scan('failed_attempt', 'ANN EXAMPLE not at home'), wording_language: 'en' }, values)).toStrictEqual(scan('failed_attempt', ''));
    expect(viewerScan(chinese('out_for_delivery', '快件派送中，电话 5500000000'))).toMatchObject({ wording_language: 'zh' });
    const sorted = chinese('in_transit', '快件到达分拨中心');
    expect(viewerScan(sorted)).toBe(sorted);
  });

  it('leaves out a place that names a door or the recipient\'s address, with its point', () => {
    expect(viewerScan(scan('in_transit', 'Sorted', 'House number 4, Example Street')))
      .toEqual({ stage: 'in_transit', description: 'Sorted', location: null, place: null });
    expect(viewerScan(scan('delivered', 'Delivered', '12 Example Street, Example Town'), values))
      .toEqual({ stage: 'delivered', description: 'Delivered', location: null, place: null });
    expect(viewerScan({ stage: 'in_transit', description: 'Sorted', location: 'Door no 3' })).toEqual({ stage: 'in_transit', description: 'Sorted', location: null });
  });

  it('names the town of a delivery, without the postcode of its street', () => {
    const point = { latitude: 53.5, longitude: -2.3, precision: 'city', country: 'GB', name: 'Manchester' };
    const delivery = (location: string, place: unknown = point) => viewerScan({ stage: 'delivered', description: 'Delivered', location, place });
    // The postcode alone: the town and its own point, not the postcode's.
    for (const location of ['M1 1AE', 'M1 1AE, GB']) {
      expect(delivery(location)).toMatchObject({ location: 'Manchester, GB', place: { precision: 'city', country: 'GB', name: 'Manchester' } });
      expect(delivery(location)?.place).not.toEqual(point);
    }
    // A town beside it stays, with its point.
    expect(delivery('Example Town, ZZ9 9ZZ')).toEqual({ stage: 'delivered', description: 'Delivered', location: 'Example Town', place: point });
    expect(delivery('Example Post Office [ZZ9 9ZZ]')?.location).toBe('Example Post Office');
    // One nobody can place names nothing.
    expect(delivery('ZZ9 9ZZ', null)).toMatchObject({ location: null, place: null });
  });

  it('reads another country\'s postcode only where the scan is in that country', () => {
    const located = (location: string, country: string) => viewerScan({ stage: 'in_transit', description: 'Sorted', location,
      place: { latitude: 1, longitude: 1, precision: 'city', country, name: 'Example Town' } })?.location;
    expect(located('Example Town, 9999 ZZ', 'NL')).toBe('Example Town');
    expect(located('Example Town, 9999-999', 'PT')).toBe('Example Town');
    expect(located('Example Town, XX 99999-9999', 'US')).toBe('Example Town, XX 99999');
    // A Swiss canton, and a postcode that is a whole town's.
    expect(located('Example Town 9999 ZH', 'CH')).toBe('Example Town 9999 ZH');
    expect(located('99999 Example Town', 'DE')).toBe('99999 Example Town');
  });

  it('leaves the postcode of the recipient\'s street out of a scan\'s words too', () => {
    const read = (words: string, country?: string) => viewerScan({ ...scan('out_for_delivery', words),
      ...(country ? { place: { latitude: 1, longitude: 1, precision: 'city', country, name: 'Example Town' } } : {}) })?.description;
    expect(read('Out for delivery in Example Town,ZZ9 9ZZ ALL,UNITED KINGDOM')).toBe('Out for delivery in Example Town, ALL,UNITED KINGDOM');
    expect(read('Sorted at the depot in Example Town, X9X 9X9.')).toBe('Sorted at the depot in Example Town.');
    expect(read('出门投递【Example Post Office X9X9X9】')).toBe('出门投递【Example Post Office】');
    expect(read('In delivery (ZZ9 9ZZ)')).toBe('In delivery');
    // A ZIP Code keeps the five digits of its town, whether the scan has a place or not.
    expect(read('Out for delivery, EXAMPLE TOWN,99999-9999 NY,USA')).toBe('Out for delivery, EXAMPLE TOWN,99999 NY,USA');
    expect(read('In zustellung 9999 ZZ', 'NL')).toBe('In zustellung');
    expect(viewerStatusText('Out for delivery in Example Town, ZZ9 9ZZ', 'out_for_delivery')).toBe('Out for delivery in Example Town');
    // A scan without a place, and the status line, are read as in the country the parcel goes to.
    const stationed = 'Sorted at the depot in Example,Town,9999-999';
    expect(viewerScan(scan('in_transit', stationed), [], 'PT').description).toBe('Sorted at the depot in Example,Town');
    expect(viewerScan({ ...scan('in_transit', stationed), place: { country: 'ES' } }, [], 'PT').description).toBe(stationed);
    // China at the start of the map's line is no word of the carrier's.
    expect(viewerScan({ ...scan('in_transit', stationed), location: null, place: { precision: 'country', country: 'CN' } }, [], 'PT').description).toBe('Sorted at the depot in Example,Town');
    expect(viewerScans([scan('in_transit', stationed)], [], 'PT')[0]?.description).toBe('Sorted at the depot in Example,Town');
    expect(redactedScans([scan('in_transit', stationed)], (stage) => stage, [], 'PT')[0]?.description).toBe('Sorted at the depot in Example,Town');
    expect(viewerStatusText(stationed, 'in_transit', [], 'PT')).toBe('Sorted at the depot in Example,Town');
    expect(viewerStatusText(stationed, 'in_transit')).toBe(stationed);
    expect([destinationOf({ destination_country: 'pt' }), destinationOf({}), destinationOf(null)]).toEqual(['PT', '', '']);
    // Another country's shape, a year before a word, and a town's own postcode.
    for (const [words, country] of [['Example Town 9999 ZH', 'CH'], ['Gepland voor 2 december 2026 om 10:00', 'NL'], ['Example Town 99999 ', 'DE'],
      ['Handed to DHL 00340000000000000000'], ['Flight XX9999 landed at T1, 2 pieces']] as const) expect(read(words, country)).toBe(words);
  });

  it('gives an alert the place alone, as a viewer reads it', () => {
    expect(viewerLocation('Example Town, ZZ9 9ZZ')).toBe('Example Town');
    expect(viewerLocation('Example Town')).toBe('Example Town');
    expect(viewerLocation('12 Example Street, Example Town', values)).toBeNull();
  });

  it('reads a scan that loses its words in those of its stage, for an assistant', () => {
    const words = (stage: string) => `Stage ${stage}`;
    const scans = [scan('in_transit', 'Sorted'), scan('ready_for_pickup', 'Ready, Abholcode 123456'), scan('delivered', 'Delivered to Ann Example')];
    expect(redactedScans(scans, words, values)).toEqual([
      scans[0],
      scan('ready_for_pickup', 'Stage ready_for_pickup'),
      scan('delivered', VIEWER_DELIVERY_DESCRIPTION),
    ]);
  });

  it('reads no status line for a delivered parcel, nor one that names the recipient', () => {
    expect(viewerStatusText('Delivered to reception', 'delivered')).toBeNull();
    expect(viewerStatusText('Out for delivery to Ann Example', 'out_for_delivery', values)).toBeNull();
    expect(viewerStatusText('In transit', 'in_transit', values)).toBe('In transit');
    expect(viewerStatusText(null, 'in_transit')).toBeNull();
  });
});

describe('a scan marked while the detail it names is known', () => {
  const details = lastingDetails({ courier_name: 'Ann Example', receiver_address: '12 Example Street\nManchester' });
  const round = { provider_event_id: 'sto:round', stage: 'out_for_delivery', description: 'On its way with Ann Example', location: 'Manchester' };
  const door = { provider_event_id: 'sto:door', stage: 'in_transit', description: 'Sorted', location: 'Ann Example, Manchester' };
  const hub = { provider_event_id: 'sto:hub', stage: 'in_transit', description: 'Sorted', location: 'Manchester' };

  it('is marked for a person, a code or a note, never for an address, which can be a town alone', () => {
    const answer = { signed_by: 'A. Example', receiver_name: 'Ann Example', pickup_code: '4815', courier_name: 'Ben Sample', courier_phone: '07700 900123',
      delivery_note: 'Behind the shed', receiver_address: 'Example Town' };
    expect(lastingDetails(answer).map(({ value }) => value).sort()).toEqual(privateValues(answer).filter((value) => value !== 'example town').sort());
    expect(unmarkedPrivateScans([{ ...hub, location: 'Example Town' }], lastingDetails(answer))).toEqual({ words: [], places: [] });
    expect(lastingDetails(null)).toEqual([]);
  });

  it('is marked for a signatory only where the parcel is handed over: some carriers give an ordinary word for one', () => {
    const signed = lastingDetails({ signed_by: 'SCAN' });
    const scans = ['in_transit', 'delivered', 'returned'].map((stage) => ({ provider_event_id: `dhl:${stage}`, stage, description: 'Export Scan', location: 'Manchester' }));
    expect(unmarkedPrivateScans(scans, signed)).toEqual({ words: ['dhl:delivered', 'dhl:returned'], places: [] });
    expect(unmarkedPrivateScans(scans, lastingDetails({ courier_name: 'SCAN' })).words).toHaveLength(3);
  });

  it('is not marked for a name in the half of its words nobody reads', () => {
    const both = { ...round, description: '快递员张三正在派送。The parcel is out for delivery' };
    const courier = lastingDetails({ courier_name: '张三' });
    expect(unmarkedPrivateScans([both], courier)).toEqual({ words: [], places: [] });
    expect(unmarkedPrivateScans([{ ...both, description: '快递员张三正在派送' }], courier)).toEqual({ words: ['sto:round'], places: [] });
  });

  it('says which part holds one, never the detail, and leaves any other scan as it is', () => {
    const answered = [round, door, hub].map((scan) => ({ ...scan, raw_data: { time: '2026-12-01' } }));
    const marked = withPrivateMarks(answered, details);
    expect(marked.map(({ raw_data }) => raw_data)).toEqual([
      { time: '2026-12-01', private_words: true }, { time: '2026-12-01', private_place: true }, { time: '2026-12-01' },
    ]);
    expect(marked[2]).toBe(answered[2]);
    expect(withPrivateMarks([round], details)[0].raw_data).toEqual({ private_words: true });
    expect(withPrivateMarks(answered, [])).toEqual(answered);
  });

  it('is asked of the stored scans that do not bear it yet', () => {
    expect(unmarkedPrivateScans([round, door, hub], details)).toEqual({ words: ['sto:round'], places: ['sto:door'] });
    expect(unmarkedPrivateScans([{ ...round, private_words: true }, { ...door, private_place: true }, hub], details)).toEqual({ words: [], places: [] });
    expect(unmarkedPrivateScans([round], [])).toEqual({ words: [], places: [] });
    // A courier's phone number goes from the words by itself, and is no reason to lose the rest.
    const phone = { ...round, description: 'With the courier, phone 07700 900123' };
    expect(unmarkedPrivateScans([phone], lastingDetails({ courier_phone: '07700 900123' }))).toEqual({ words: [], places: [] });
  });

  it('is hidden without the detail, with its copies and the status line that repeats it', () => {
    const stored = [{ ...round, private_words: true }, { ...door, private_place: true }, hub];
    const known = parcelPrivateValues({ status: 'out_for_delivery' }, stored);
    expect(viewerScan({ ...round, place: { name: 'Manchester' } }, known)).toMatchObject({ stage: 'out_for_delivery', description: '', location: 'Manchester', place: { name: 'Manchester' } });
    expect(viewerScan(door, known)).toMatchObject({ stage: 'in_transit', description: 'Sorted', location: null });
    expect(viewerScan(hub, known)).toBe(hub);
    expect(viewerStatusText(round.description, 'out_for_delivery', known)).toBeNull();
    // A copy of it, stored under another carrier.
    expect(unmarkedPrivateScans([...stored, { ...round, provider_event_id: 'unknown:round' }], markedTexts(stored).map((value) => ({ value })))).toEqual({ words: ['unknown:round'], places: [] });
    expect(redactedScans([round, hub], (stage) => `Stage ${stage}`, known).map(({ description }) => description)).toEqual(['Stage out_for_delivery', 'Sorted']);
    // Its words alone don't tell that they name someone.
    expect(viewerScan(round, parcelPrivateValues({}, [round]))).toBe(round);
  });

  it('is found in the words a page masks numbers in and cuts phone numbers from', () => {
    const text = 'On its way with Ann Example as TESTPARCEL983456, phone 07700 900123';
    const told = (words: string) => words.replace('TESTPARCEL983456', '••• 3456');
    const known = parcelPrivateValues({}, [{ ...round, description: text, private_words: true }], told);
    expect(viewerScan({ ...round, description: told(text) }, known).description).toBe('');
  });
});
