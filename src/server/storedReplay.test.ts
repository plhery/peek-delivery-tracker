import { describe, expect, it } from 'vitest';
import { providerEventId } from './eventIdentity';
import { carrierHomeZone, followedScans, replayHolds, replayParcel, replaySql, steppedBack, UNATTENDED_REPLAY, type ReplayedChange, type StoredParcel, type StoredScan } from './storedReplay';
import type { JsonObject } from './types';

const snapshot = { id: 'parcel-1', eventRevision: 'saved-revision' };

const scan = (id: string, source: string, occurredAt: string, stage: string, description: string, raw: JsonObject): StoredScan => ({
  id, providerEventId: `${source}:${id}`, stage, occurredAt, description, location: null, raw: { stage_source: 'carrier_map', ...raw },
});
const parcel = (...events: StoredScan[]): StoredParcel => ({ id: 'parcel-1', destination: 'PL', open: true, events });
/** The release before gave every carrier UTC for its home clock. */
const onUtc = () => 'UTC';

describe('stored scan replay', () => {
  it('stages a scan again where the map now reads its code and wording otherwise', () => {
    const changes = replayParcel(parcel(
      scan('origin', 'gofo', '2026-10-19T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', { provider_code: '202', stage: 'in_transit' }),
      scan('hub', 'gofo', '2026-10-20T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Hub', { provider_code: '202', stage: 'in_transit' }),
    ));

    expect(changes).toEqual([expect.objectContaining({ kind: 'stage', row: 'origin', from: 'in_transit', to: 'accepted', reason: 'mapped', stageSource: 'carrier_map' })]);
  });

  it('leaves a scan its adapter gave the stage of the scan before it, and stages one an earlier release left pending', () => {
    const kept = replayParcel(parcel(
      scan('round', 'chronopost', '2026-10-19T08:00:00Z', 'out_for_delivery', 'Colis en cours de livraison', { provider_code: 'TA', stage: 'out_for_delivery' }),
      scan('drop-off', 'chronopost', '2026-10-19T09:00:00Z', 'out_for_delivery', 'Colis en cours de livraison au point de retrait',
        { provider_code: 'RB', stage: 'out_for_delivery', stage_source: 'none' }),
    ));
    const unread = replayParcel(parcel(
      scan('label', 'chronopost', '2026-10-18T08:00:00Z', 'pending', 'Unread scan', { stage: 'pending', stage_source: 'none' }),
      scan('drop-off', 'chronopost', '2026-10-19T09:00:00Z', 'pending', 'Colis en cours de livraison au point de retrait',
        { provider_code: 'RB', stage: 'pending', stage_source: 'none' }),
    ));

    expect(kept).toEqual([]);
    expect(unread).toEqual([expect.objectContaining({ row: 'drop-off', from: 'pending', to: 'in_transit', reason: 'mapped' })]);
  });

  it("gives a notice stored as a scan the stage of its source's scan before it, and leaves one stored as a notice", () => {
    const changes = replayParcel(parcel(
      scan('data', 'dpd-de', '2026-10-18T10:00:00Z', 'registered', 'Order data received', { provider_code: 'DATA', stage: 'registered' }),
      scan('read', 'dpd-de', '2026-10-18T11:00:00Z', 'in_transit', 'Data exchanged', { provider_code: 'ENA', stage_source: 'wording:language' }),
      scan('kept', 'dpd-de', '2026-10-18T12:00:00Z', 'accepted', 'Data exchanged again', { provider_code: 'ENA', stage: 'accepted', stage_source: 'none' }),
    ));

    expect(changes).toEqual([expect.objectContaining({ row: 'read', from: 'in_transit', to: 'registered', reason: 'notice', stageSource: 'none' })]);
  });

  it("gives a provider's notice the stage of the carrier's scan before it, as the provider's copy of that scan is not stored", () => {
    const relayed = { universal_provider: 'Track123', stage_source: 'none' };
    const replayed = (...events: StoredScan[]) => replayParcel(parcel(
      scan('data', 'dpd-fr', '2026-10-18T10:00:00Z', 'registered', 'Fixture data scan', { stage: 'registered' }),
      ...events, scan('notice', 'unknown', '2026-10-20T08:00:00Z', 'pending', 'Your collection request has been registered', relayed),
    )).filter((change) => change.row === 'notice');
    const waiting = scan('waiting', 'dpd-fr', '2026-10-19T10:00:00Z', 'ready_for_pickup', 'Fixture waiting scan', { stage: 'ready_for_pickup' });
    const told = scan('told', 'unknown', '2026-10-18T12:00:00Z', 'accepted', 'Fixture accepted scan', { ...relayed, stage: 'accepted' });

    expect(replayed(waiting)).toEqual([expect.objectContaining({ from: 'pending', to: 'ready_for_pickup', reason: 'notice', stageSource: 'none' })]);
    // The provider's own older row doesn't hide the carrier's newer one, and its newer one stands.
    expect(replayed(told, waiting)).toEqual([expect.objectContaining({ to: 'ready_for_pickup' })]);
    expect(replayed(waiting, { ...told, occurredAt: '2026-10-19T12:00:00Z' })).toEqual([expect.objectContaining({ to: 'accepted' })]);
    // After the carrier's delivery it is no second delivery: it stays as it is.
    expect(replayed(waiting, scan('done', 'dpd-fr', '2026-10-19T14:00:00Z', 'delivered', 'Fixture delivered scan', { stage: 'delivered' }))).toEqual([]);
  });

  it('reads a notice the map says moves nothing as one that keeps the stage of the scan before it', () => {
    // SZCTC's record of the parcel's data: no scan, so it moves nothing; stored in transit by a release before Peek read it so.
    const changes = replayParcel(parcel(
      scan('accepted', 'szctc', '2026-10-18T10:00:00Z', 'accepted', 'Fixture accepted scan', { stage: 'accepted' }),
      scan('data', 'szctc', '2026-10-18T11:00:00Z', 'in_transit', 'Parcel data received', { stage_source: 'wording:language' }),
    ));

    expect(changes).toEqual([expect.objectContaining({ row: 'data', from: 'in_transit', to: 'accepted', reason: 'notice', stageSource: 'none' })]);
  });

  it('marks a notice that keeps the stage it has, as the sync marks it, and leaves one already marked', () => {
    const changes = replayParcel(parcel(
      scan('hub', 'dpd-de', '2026-10-18T10:00:00Z', 'in_transit', 'At the hub', { provider_code: 'ZZZ', stage: 'in_transit' }),
      scan('unmarked', 'dpd-de', '2026-10-18T11:00:00Z', 'in_transit', 'Delivery notice sent', { provider_code: 'MSDLO', stage_source: 'wording:language' }),
      scan('marked', 'dpd-de', '2026-10-18T12:00:00Z', 'in_transit', 'Delivery notice sent again', { provider_code: 'MSDLO', stage_source: 'none', kept_stage: true }),
    ));

    expect(changes).toEqual([expect.objectContaining({ row: 'unmarked', from: 'in_transit', to: 'in_transit', reason: 'notice', stageSource: 'none' })]);
    expect(replaySql(changes)).toContain(`raw_data = (raw_data - 'kept_stage') || '{"stage":"in_transit","stage_source":"none","kept_stage":true}'::jsonb`);
  });

  it("reads a registration dated after the answer's first movement in transit, as the scraper reads each answer", () => {
    const moved = scan('moved', 'jrt', '2026-10-18T10:00:00Z', 'in_transit', 'Departed from facility', { stage: 'in_transit' });
    // A partner's label written once the parcel is on its way, stored as the sync stores it, and one stored before
    // the scraper read it so; one within the minute of the movement is that movement's record and stays a label.
    const changes = replayParcel(parcel(
      moved,
      scan('partner', 'jrt', '2026-10-19T10:00:00Z', 'in_transit', 'shipment information received', { stage: 'in_transit' }),
      scan('stale', 'jrt', '2026-10-20T10:00:00Z', 'registered', 'Shipment information received', { stage: 'registered' }),
      scan('record', 'jrt', '2026-10-18T10:00:30Z', 'registered', 'shipment information received.', { stage: 'registered' }),
    ));
    const first = replayParcel(parcel(
      scan('label', 'jrt', '2026-10-17T10:00:00Z', 'registered', 'shipment information received', { stage: 'registered' }), moved,
    ));

    expect(changes).toEqual([expect.objectContaining({ row: 'stale', from: 'registered', to: 'in_transit', reason: 'late', stageSource: 'carrier_map' })]);
    expect(first).toEqual([]);
  });

  it('keeps a late registration the sync stored, or whose source answered, since a release read late registrations', () => {
    // The carrier no longer lists the first-mile movement the stored rows date the label after: the answer the sync
    // last read gave the label its stage, and the next check would undo the change.
    const moved = scan('moved', 'jrt', '2026-10-18T10:00:00Z', 'in_transit', 'Departed from facility', { stage: 'in_transit' });
    const label = (createdAt: string): StoredScan => ({
      ...scan('label', 'jrt', '2026-10-20T10:00:00Z', 'registered', 'Shipment information received', { stage: 'registered' }), createdAt,
    });
    const before = '2026-10-20T11:00:00Z';
    const after = '2026-11-01T11:00:00Z';

    expect(replayParcel(parcel(moved, label(after)))).toEqual([]);
    expect(replayParcel({ ...parcel(moved, label(before)), answered: { jrt: after } })).toEqual([]);
    expect(replayParcel({ ...parcel(moved, label(before)), answered: { 'yun-express': after, jrt: before } }))
      .toEqual([expect.objectContaining({ row: 'label', to: 'in_transit', reason: 'late' })]);
    expect(replayParcel({ ...parcel(moved, label(before)), answered: null }))
      .toEqual([expect.objectContaining({ row: 'label', to: 'in_transit', reason: 'late' })]);
  });

  it('keeps a late registration the sync stored in transit, which the map reads as a label', () => {
    // The answer gave the label the movement's stage; read alone, its wording is a label, and the next check would
    // put the stage back.
    const moved = scan('moved', 'jrt', '2026-10-18T10:00:00Z', 'in_transit', 'Departed from facility', { stage: 'in_transit' });
    const partner = (createdAt: string): StoredScan => ({
      ...scan('partner', 'jrt', '2026-10-20T10:00:00Z', 'in_transit', 'Shipment information received', { stage: 'in_transit' }), createdAt,
    });

    expect(replayParcel(parcel(moved, partner('2026-11-01T11:00:00Z')))).toEqual([]);
    expect(replayParcel(parcel(moved, partner('2026-10-20T11:00:00Z')))).toEqual([]);
  });

  it('reads a wording Postal Ninja relays for PostNL with PostNL\'s map, as its adapter does', () => {
    const relayed = (id: string, stage: string, description: string, raw: JsonObject) => scan(id, 'unknown', `2026-11-0${id.length % 9}T10:00:00Z`,
      stage, description, { universal_provider: 'Postal Ninja', stage, ...raw });
    // PostNL's map stages a received shipment as accepted, which the shared reading of the providers' wording reads
    // as in transit: the replay keeps the stage the adapter gave, and reads a row with PostNL's map as it now stands.
    // A row stored before Postal Ninja named its service is read as before.
    const changes = replayParcel(parcel(
      relayed('kept', 'accepted', 'Shipment received by PostNL', { reporting_carrier: 'PostNL' }),
      relayed('reread', 'in_transit', 'Driver is en route', { reporting_carrier: 'PostNL', stage_source: 'wording:provider' }),
      relayed('unnamed', 'in_transit', 'Shipment received by PostNL', {}),
    ));
    // Another provider names the carrier without staging its wording with the carrier's map.
    const other = replayParcel(parcel(scan('17track', 'unknown', '2026-11-01T10:00:00Z', 'in_transit', 'Shipment received by PostNL',
      { universal_provider: '17TRACK', reporting_carrier: 'PostNL', stage: 'in_transit' })));

    expect(changes).toEqual([expect.objectContaining({ row: 'reread', from: 'in_transit', to: 'out_for_delivery', reason: 'mapped', stageSource: 'carrier_map' })]);
    expect(other).toEqual([]);
  });

  it("reads a universal provider's copy with the wording rules scoped to the carrier behind it, the parcel's own when it names none", () => {
    // The scraper reads Poste Italiane's "Processing at warehouse" as Ship24 relays it as in transit, a rule no map holds.
    const copy = (id: string, stage: string, raw: JsonObject) => scan(id, 'unknown', '2026-11-02T10:00:00Z', stage, 'Processing at warehouse',
      { universal_provider: 'Ship24', stage, stage_source: 'none', ...raw });
    const italian = (...events: StoredScan[]): StoredParcel => ({ ...parcel(...events), carriers: ['poste-italiane'] });

    expect(replayParcel(italian(copy('depot', 'pending', {})))).toEqual([expect.objectContaining({
      row: 'depot', source: 'unknown', from: 'pending', to: 'in_transit', reason: 'scoped', stageSource: 'wording:provider',
    })]);
    // Another provider, another carrier's parcel, a handed-over parcel's, or a row that has the stage already.
    expect(replayParcel(italian(copy('depot', 'pending', { universal_provider: '17TRACK' })))).toEqual([]);
    expect(replayParcel({ ...parcel(copy('depot', 'pending', {})), carriers: ['usps'] })).toEqual([]);
    expect(replayParcel({ ...parcel(copy('depot', 'pending', {})), carriers: ['poste-italiane', 'usps'] })).toEqual([]);
    expect(replayParcel(italian(copy('depot', 'in_transit', { stage_source: 'wording:provider' })))).toEqual([]);
  });

  it('stores a notice after the delivery round as the sync does, pending', () => {
    const changes = replayParcel(parcel(
      scan('delivered', 'dpd-de', '2026-10-18T10:00:00Z', 'delivered', 'Delivered', { provider_code: 'DELIVERED', stage: 'delivered' }),
      scan('mapped', 'dpd-de', '2026-10-18T11:00:00Z', 'delivered', 'Delivery notice sent', { provider_code: 'MSDLO', stage: 'delivered' }),
      scan('pending', 'dpd-de', '2026-10-18T12:00:00Z', 'pending', 'Delivery notice sent again', { provider_code: 'MSDLO', stage_source: 'wording:language' }),
    ));

    // The notice stored pending already is marked one too.
    expect(changes).toEqual([
      expect.objectContaining({ row: 'mapped', from: 'delivered', to: 'pending', reason: 'notice', declared: 'delivered', stageSource: 'none' }),
      expect.objectContaining({ row: 'pending', from: 'pending', to: 'pending', reason: 'notice', declared: 'delivered', stageSource: 'none' }),
    ]);
    const sql = replaySql(changes);
    expect(sql).toContain("set stage = 'pending'");
    // Marked a notice, as the sync marks it; a row restaged otherwise loses the mark.
    expect(sql).toContain(`raw_data = (raw_data - 'kept_stage') || '{"stage":"delivered","stage_source":"none","kept_stage":true}'::jsonb`);
    expect(replaySql([{ ...changes[0], kind: 'stage', reason: 'mapped', stageSource: 'carrier_map' } as typeof changes[0]]))
      .toContain(`raw_data = (raw_data - 'kept_stage') || '{"stage":"delivered","stage_source":"carrier_map"}'::jsonb`);
  });

  it('restages a row only while it holds the wording and raw data its stage was read from', () => {
    // A wall clock dated again and its scan restaged: the clock's fields change first, in the same plan.
    const changes = replayParcel(parcel(
      scan('clock', 'gofo', '2026-10-20T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', {
        provider_code: '202', stage: 'in_transit', local_time: '2026-10-20T10:00:00', time: '2026-10-20T10:00:00', time_zone: 'UTC', time_zone_basis: 'carrier',
      }),
    ), onUtc);
    const sql = replaySql(changes);

    expect(changes).toEqual([expect.objectContaining({ kind: 'clock', row: 'clock' }), expect.objectContaining({ kind: 'stage', row: 'clock', to: 'accepted' })]);
    expect(sql).toContain(`where id = 'clock' and stage = 'in_transit' and description = 'Arrived at GOFO Regional Origin Hub'
     and raw_data - '{time,time_zone,time_zone_basis}'::text[] = '{"stage_source":"carrier_map","provider_code":"202","stage":"in_transit","local_time":"2026-10-20T10:00:00"}'::jsonb;`);
  });

  it('gives a notice the stage of the scan its source listed before it in the same second, and leaves one whose order is not known', () => {
    const delivered = scan('z-delivered', 'dpd-de', '2026-10-18T10:00:00Z', 'delivered', 'Delivered', { provider_code: 'DELIVERED', stage: 'delivered' });
    const notice = scan('a-notice', 'dpd-de', '2026-10-18T10:00:00Z', 'delivered', 'Delivery notice sent', { provider_code: 'MSDLO', stage: 'delivered' });
    const listed = replayParcel(parcel({ ...delivered, raw: { ...delivered.raw, tie_order: 0 } }, { ...notice, raw: { ...notice.raw, tie_order: 1 } }));
    const unknown = replayParcel(parcel(delivered, notice));

    expect(listed).toEqual([expect.objectContaining({ row: 'a-notice', from: 'delivered', to: 'pending', reason: 'notice', declared: 'delivered' })]);
    expect(unknown).toEqual([]);
    // A notice its adapter gave pending with no stage source kept no stage: it takes the scan's before it.
    expect(replayParcel(parcel(
      scan('scan', 'dpd-de', '2026-10-18T09:00:00Z', 'in_transit', 'Fixture scan', { provider_code: 'FIXTURE', stage: 'in_transit' }),
      scan('pending', 'dpd-de', '2026-10-18T10:00:00Z', 'pending', 'Delivery notice sent', { provider_code: 'MSDLO', stage: 'pending', stage_source: 'none' }),
    ))).toEqual([expect.objectContaining({ row: 'pending', from: 'pending', to: 'in_transit', reason: 'notice', declared: 'in_transit' })]);
    // A scan its adapter gave the stage of the scan before it, dated like that scan.
    expect(replayParcel(parcel(
      scan('z-round', 'chronopost', '2026-10-19T08:00:00Z', 'out_for_delivery', 'Colis en cours de livraison', { provider_code: 'TA', stage: 'out_for_delivery' }),
      scan('a-drop-off', 'chronopost', '2026-10-19T08:00:00Z', 'out_for_delivery', 'Colis en cours de livraison au point de retrait',
        { provider_code: 'RB', stage: 'out_for_delivery', stage_source: 'none' }),
    ))).toEqual([]);
  });

  it('dates a wall clock again on the zone the release deduces, with the identity the sync would give it', () => {
    const [change] = replayParcel(parcel(
      scan('clock', 'poczta-polska', '2026-10-20T10:00:00Z', 'in_transit', 'Posted abroad', { local_time: '2026-10-20T10:00:00', time_zone: 'UTC', time_zone_basis: 'carrier', stage: 'in_transit' }),
    ), onUtc);

    expect(change).toEqual(expect.objectContaining({
      kind: 'clock', row: 'clock', from: '2026-10-20T10:00:00.000Z', to: '2026-10-20T08:00:00.000Z', timeZone: 'Europe/Warsaw',
      providerEventId: providerEventId('poczta-polska', '2026-10-20T10:00:00+02:00', '', 'Posted abroad'), previousProviderEventId: 'poczta-polska:clock', clash: false,
    }));
  });

  it('leaves a wall clock where the zone the release deduces would date it over an hour after the row was stored', () => {
    const clock = (createdAt: string): StoredScan => ({
      ...scan('clock', 'usps', '2026-10-20T10:00:00Z', 'in_transit', 'Posted abroad',
        { local_time: '2026-10-20T10:00:00', time_zone: 'UTC', time_zone_basis: 'carrier', stage: 'in_transit' }), createdAt,
    });

    expect(replayParcel(parcel(clock('2026-10-20T10:30:00Z')), onUtc)).toEqual([]);
    expect(replayParcel(parcel(clock('2026-10-20T16:00:00Z')), onUtc))
      .toEqual([expect.objectContaining({ kind: 'clock', row: 'clock', to: '2026-10-20T14:00:00.000Z', timeZone: 'America/New_York' })]);
  });

  it("leaves Peek's own rows, sightings without a scan time and clocks that came with their offset", () => {
    expect(replayParcel(parcel(
      scan('own', 'app', '2026-10-19T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', { provider_code: '202' }),
      scan('seen', 'gofo', '2026-10-19T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', { provider_code: '202', observed_without_provider_timestamp: true }),
      scan('stated', 'poczta-polska', '2026-10-20T10:00:00Z', 'in_transit', 'Posted abroad', { time: '2026-10-20T10:00:00Z', stage: 'in_transit' }),
    ))).toEqual([]);
  });

  it("dates an answer's wall clocks on its own places, not on a universal provider's copies beside it", () => {
    expect(replayParcel(parcel(
      {
        ...scan('copy', 'unknown', '2026-10-21T09:00:00Z', 'in_transit', 'Arrived in the destination country', {
          time: '2026-10-21T09:00:00.000Z', universal_provider: '17TRACK', stage: 'in_transit',
        }),
        location: 'Helsinki, Finland',
      },
      scan('own', 'unknown', '2026-10-21T12:09:00Z', 'out_for_delivery', 'Out for delivery', {
        local_time: '2026-10-21T20:09:00', time: '2026-10-21T20:09:00+08:00', time_zone: 'Asia/Shanghai', time_zone_basis: 'carrier', stage: 'out_for_delivery',
      }),
    ))).toEqual([]);
  });

  it("leaves a scan on its carrier's home clock, which its adapter may state itself", () => {
    expect(replayParcel(parcel({
      ...scan('home', 'zto-international', '2026-10-20T02:00:00Z', 'in_transit', 'Arrived at the sorting centre', {
        local_time: '2026-10-20T10:00:00', time: '2026-10-20T10:00:00+08:00', time_zone: 'Asia/Shanghai', time_zone_basis: 'carrier', stage: 'in_transit',
      }),
      location: 'Bangkok, Thailand',
    }))).toEqual([]);
  });

  it("leaves a scan on another carrier's clock its adapter chose, whatever its place says", () => {
    // GlobalPost lists GLS's scans on GLS's clock.
    expect(replayParcel(parcel({
      ...scan('gls', 'globalpost', '2026-10-20T08:00:00Z', 'in_transit', 'Arrived at the gateway', {
        local_time: '2026-10-20T10:00:00', time: '2026-10-20T10:00:00+02:00', time_zone: 'Europe/Berlin', time_zone_basis: 'carrier', stage: 'in_transit',
      }),
      location: 'Los Angeles, CA, US',
    }), carrierHomeZone)).toEqual([]);
  });

  it("dates a scan on its carrier's home clock again once a release moves that clock", () => {
    const home = scan('home', 'zto-international', '2026-10-20T08:00:00Z', 'in_transit', 'Shipment information received', {
      local_time: '2026-10-20T10:00:00', time: '2026-10-20T10:00:00+02:00', time_zone: 'Europe/Berlin', time_zone_basis: 'carrier', stage: 'in_transit',
    });

    expect(replayParcel(parcel(home), () => 'Europe/Berlin').filter(({ kind }) => kind === 'clock'))
      .toEqual([expect.objectContaining({ row: 'home', to: '2026-10-20T02:00:00.000Z', timeZone: 'Asia/Shanghai', basis: 'carrier' })]);
    expect(replayParcel(parcel(home), carrierHomeZone).filter(({ kind }) => kind === 'clock')).toEqual([]);
  });

  it("replays a carrier's scan that took over a universal provider's copy with its carrier's rows", () => {
    // The copy's identity, which no longer hashes the carrier's strings, and no provider's name.
    const taken = {
      ...scan('taken', 'unknown', '2026-10-19T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', { provider_code: '202', stage: 'in_transit' }),
      providerEventId: providerEventId('unknown', '2026-10-19T09:00:00Z', '', 'Arrived at origin'),
    };

    expect(replayParcel({ ...parcel(taken), carriers: ['gofo'] }))
      .toEqual([expect.objectContaining({ kind: 'stage', row: 'taken', source: 'gofo', from: 'in_transit', to: 'accepted', reason: 'mapped' })]);
    // A handed-over parcel's carrier whose map knows the scan; with both or neither, the row stays apart.
    expect(replayParcel({ ...parcel(taken), carriers: ['yunexpress', 'gofo'] })).toEqual([expect.objectContaining({ row: 'taken', source: 'gofo' })]);
    expect(replayParcel({ ...parcel(taken), carriers: ['usps', 'gofo'] })).toEqual([]);
    expect(replayParcel(parcel(taken))).toEqual([]);
  });

  it("leaves a universal provider's copy stored before rows named their provider with the universal rows", () => {
    const time = '2026-10-19T10:00:00Z';
    const copy = scan('copy', 'unknown', time, 'in_transit', 'Arrived at GOFO Regional Origin Hub', { time, provider_code: '202', stage: 'in_transit' });

    expect(replayParcel({ ...parcel({ ...copy, providerEventId: providerEventId('unknown', time, '', copy.description) }), carriers: ['gofo'] })).toEqual([]);
  });

  it("deletes a universal provider's copy to the minute of its row to the second, which takes the copy's place", () => {
    // An answer listed one scan twice in a minute, and both copies were stored (synthetic wording and places).
    const copy = (id: string, time: string, location: string | null, raw: JsonObject = {}): StoredScan => ({
      ...scan(id, 'unknown', time, 'in_transit', 'Departed from sorting center', { time, universal_provider: 'Ship24', stage: 'in_transit', ...raw }),
      providerEventId: providerEventId('unknown', time, location ?? '', 'Departed from sorting center'), location,
    });
    const minute = copy('minute', '2026-10-28T09:14:00Z', 'Example Town');
    const second = copy('second', '2026-10-28T09:14:37Z', null);
    const changes = replayParcel(parcel(second, minute));

    expect(changes).toEqual([expect.objectContaining({
      kind: 'copy', row: 'minute', from: '2026-10-28T09:14:00.000Z', to: 'second', provider: 'Ship24', location: 'Example Town',
      previousProviderEventId: minute.providerEventId, keptProviderEventId: second.providerEventId,
      providerEventId: providerEventId('unknown', '2026-10-28T09:14:37Z', 'Example Town', 'Departed from sorting center'), clash: false,
    })]);
    const sql = replaySql(changes);
    expect(sql).toContain(`delete from public.tracking_events
   where id = 'minute' and package_id = 'parcel-1' and occurred_at = '2026-10-28T09:14:00.000Z'
     and provider_event_id = '${minute.providerEventId}';`);
    expect(sql).toContain(`where id = 'second' and coalesce(location, '') = '' and provider_event_id = '${second.providerEventId}';`);
    expect(sql).toContain('if total <> 1 then raise exception');
    expect(sql).toContain('if filled <> 1 then raise exception');

    const guarded = replaySql(replayParcel(parcel({ ...second, location: 'Example Town' }, minute)));
    for (const id of ['minute', 'second']) {
      expect(guarded).toContain(`where id = '${id}' and package_id = 'parcel-1'`);
    }
    expect(guarded).toContain('for update');
    expect(guarded.indexOf('for update')).toBeLessThan(guarded.indexOf('delete from'));

    // A row to the second with its own place keeps it, and a row whose identity does not hash its strings keeps that.
    expect(replayParcel(parcel({ ...second, location: 'Example Town' }, minute)))
      .toEqual([expect.objectContaining({ kind: 'copy', row: 'minute', location: null, providerEventId: second.providerEventId })]);
    expect(replayParcel(parcel({ ...second, providerEventId: 'unknown:kept' }, minute)))
      .toEqual([expect.objectContaining({ kind: 'copy', location: 'Example Town', providerEventId: 'unknown:kept' })]);
    // Rows that name no provider are read together, as one answer.
    expect(replayParcel(parcel(copy('second', '2026-10-28T09:14:37Z', null, { universal_provider: undefined }),
      copy('minute', '2026-10-28T09:14:00Z', null, { universal_provider: undefined })))).toEqual([expect.objectContaining({ kind: 'copy', row: 'minute' })]);
  });

  it('prints every row and parcel it changes, as they stand, before its first change: its own backup', () => {
    const copy = (id: string, time: string, location: string | null): StoredScan => ({
      ...scan(id, 'unknown', time, 'in_transit', 'Departed from sorting center', { time, universal_provider: 'Ship24', stage: 'in_transit' }),
      providerEventId: providerEventId('unknown', time, location ?? '', 'Departed from sorting center'), location,
    });
    const label = scan('label', 'gofo', '2026-10-19T10:00:00Z', 'in_transit', 'Shipping Label Created', { provider_code: '100', stage: 'in_transit' });
    const open = { ...parcel(label), stage: 'in_transit' };
    const copies = { ...parcel(copy('second', '2026-10-28T09:14:37Z', null), copy('minute', '2026-10-28T09:14:00Z', 'Example Town')), id: 'parcel-2' };
    const changes = [open, copies].flatMap((one) => replayParcel(one));
    expect(changes.map((change) => `${change.kind} ${change.row}`)).toEqual(['stage label', 'copy minute']);
    const stepBacks = steppedBack([open, copies], changes);
    expect(stepBacks).toEqual([{ parcel: 'parcel-1', from: 'in_transit', to: 'registered' }]);

    const sql = replaySql(changes, stepBacks, [snapshot]);
    // The deleted copy, the re-staged row and the row that takes the copy's place, then the parcel's saved stage.
    const events = "select json_build_object('table', 'tracking_events', 'row', to_jsonb(e)) from public.tracking_events e\n"
      + " where e.id = any(array['label', 'minute', 'second']::uuid[]) order by e.id;";
    const packages = "select json_build_object('table', 'packages', 'row', jsonb_build_object('id', p.id, 'current_stage', p.current_stage))\n"
      + "  from public.packages p where p.id = any(array['parcel-1']::uuid[]) order by p.id;";
    expect(() => replaySql(changes, stepBacks)).toThrow(/snapshot/);
    expect(sql).toContain("is distinct from 'saved-revision'");
    expect(sql.indexOf('for update')).toBeLessThan(sql.indexOf(events));
    expect(sql).toContain(events);
    expect(sql).toContain(packages);
    // Inside the transaction, ahead of every change, and printed alone (no header, count or command tag).
    const first = Math.min(...['update public.', 'delete from public.'].map((statement) => sql.indexOf(statement)).filter((at) => at >= 0));
    expect(sql.indexOf('begin;')).toBeLessThan(sql.indexOf(events));
    expect(sql.indexOf(events)).toBeLessThan(sql.indexOf(packages));
    expect(sql.indexOf(packages)).toBeLessThan(first);
    expect(sql.startsWith('\\set ON_ERROR_STOP on\n\\set QUIET on\n\\pset tuples_only on\n\\pset format unaligned\nbegin;\n')).toBe(true);

    // Nothing to change, nothing to print.
    expect(replaySql([])).not.toContain('select json_build_object');
    expect(replaySql(changes)).not.toContain("'table', 'packages'");
  });

  it("leaves rows to the minute another provider, another minute, wording or stage, or two rows to the second share", () => {
    const at = (id: string, time: string, raw: JsonObject = {}, description = 'Departed from sorting center', stage = 'in_transit') =>
      scan(id, 'unknown', time, stage, description, { time, universal_provider: 'Ship24', stage, ...raw });
    const minute = at('minute', '2026-10-28T09:14:00Z');
    const copies = (...scans: StoredScan[]) => replayParcel(parcel(...scans)).filter((change) => change.kind === 'copy');
    for (const second of [
      at('second', '2026-10-28T09:14:37Z', { universal_provider: '17TRACK' }),
      at('second', '2026-10-28T09:15:37Z'),
      at('second', '2026-10-28T09:14:37Z', {}, 'Arrived at sorting center'),
      at('second', '2026-10-28T09:14:37Z', {}, 'Departed from sorting center', 'out_for_delivery'),
    ]) expect(copies(second, minute), JSON.stringify(second)).toEqual([]);
    expect(copies(at('second', '2026-10-28T09:14:37Z'), at('again', '2026-10-28T09:14:52Z'), minute)).toEqual([]);
    // A carrier's scan stored under a copy's identity is the carrier's, not a provider's answer.
    expect(copies(at('second', '2026-10-28T09:14:37Z'), { ...minute, providerEventId: 'dhl:minute' })).toEqual([]);
  });

  // Meiteshun's tracker lists a parcel's whole journey when its order is made; the checks since hold its clocks.
  const ahead = (id: string, source: string, clock: string, stage: string, raw: JsonObject = {}) =>
    scan(id, source, `${clock.replace(' ', 'T')}+08:00`, stage, `Fixture ${id}`, { local_time: clock, time_zone_basis: 'stated', stage, ...raw });
  const label = ahead('label', 'mtscn', '2026-12-10 09:00:00', 'registered');
  const flight = ahead('flight', 'mtscn', '2026-12-14 09:00:00', 'in_transit');
  const landed = ahead('landed', 'unknown', '2026-12-15 09:00:00', 'customs', { universal_provider: '17TRACK' });
  const written = { mtscn: ['2026-12-14 09:00:00', '2026-12-15 09:00:00'] };
  const deleted = (parcels: StoredParcel) => replayParcel(parcels).filter((change) => change.kind === 'written').map((change) => change.row);

  it("deletes a carrier's rows, and a provider's copies of them, at the clocks it holds back as written ahead", () => {
    expect(replayParcel({ ...parcel(label, flight, landed), written })).toEqual([
      { kind: 'written', parcel: 'parcel-1', row: 'flight', source: 'mtscn', open: true, from: '2026-12-14T01:00:00.000Z', to: 'deleted',
        previousProviderEventId: 'mtscn:flight', description: 'Fixture flight', held: { carrier: 'mtscn', clock: '2026-12-14 09:00:00' } },
      expect.objectContaining({ row: 'landed', source: 'unknown', held: { carrier: 'mtscn', clock: '2026-12-15 09:00:00' } }),
    ]);
    // Another carrier's scan at that minute, Peek's own row, one stamped when it was seen, and one at a clock nobody holds stay.
    expect(deleted({ ...parcel(label, { ...flight, providerEventId: 'usps:flight' }, { ...flight, id: 'app', providerEventId: 'app:added' },
      ahead('seen', 'mtscn', '2026-12-14 09:00:00', 'in_transit', { observed_without_provider_timestamp: true }),
      ahead('later', 'mtscn', '2026-12-14 09:01:00', 'in_transit')), written })).toEqual([]);
    // An export without the field, or a parcel whose checks hold nothing.
    const holdNothing: StoredParcel['written'][] = [undefined, null, {}, { mtscn: [] }];
    for (const none of holdNothing) expect(deleted({ ...parcel(label, flight), written: none })).toEqual([]);
    // An archived parcel that ended keeps its rows, as it keeps its stage.
    const ended = { ...parcel(label, flight), stage: 'delivered', open: false, written };
    expect(deleted({ ...ended, archived: false })).toEqual(['flight']);
    expect(deleted({ ...ended, archived: true })).toEqual([]);
    expect(deleted(ended)).toEqual([]);
  });

  it('reads the rows left without the one written ahead before them', () => {
    const rows = [
      scan('data', 'dpd-de', '2026-10-18T10:00:00Z', 'registered', 'Order data received', { provider_code: 'DATA', stage: 'registered' }),
      scan('hub', 'dpd-de', '2026-10-18T11:00:00Z', 'in_transit', 'At the hub', { provider_code: 'ZZZ', stage: 'in_transit', time: '2026-10-18T11:00:00Z' }),
      scan('notice', 'dpd-de', '2026-10-18T12:00:00Z', 'in_transit', 'Data exchanged', { provider_code: 'ENA', stage_source: 'wording:language' }),
    ];
    // The notice takes the stage of the scan before it: the hub's, or the label's once the hub was only planned.
    expect(replayParcel(parcel(...rows))).toEqual([expect.objectContaining({ kind: 'stage', row: 'notice', to: 'in_transit' })]);
    expect(replayParcel({ ...parcel(...rows), written: { 'dpd-de': ['2026-10-18T11:00:00Z'] } })).toEqual([
      expect.objectContaining({ kind: 'stage', row: 'notice', from: 'in_transit', to: 'registered' }),
      expect.objectContaining({ kind: 'written', row: 'hub' }),
    ]);
  });

  it('moves a parcel only rows written ahead had moved, to what its scans left show', () => {
    const moves = (stored: StoredParcel) => {
      const changes = replayParcel(stored);
      const stepBacks = steppedBack([stored], changes);
      return [stepBacks, followedScans([stored], changes, stepBacks)];
    };
    const step = (from: string, to: string) => [{ parcel: 'parcel-1', from, to }];
    const accepted = ahead('accepted', 'mtscn', '2026-12-11 09:00:00', 'accepted');
    const moving = { ...parcel(label, flight), stage: 'in_transit', archived: false, written };
    expect(moves(moving)).toEqual([step('in_transit', 'registered'), []]);
    expect(moves({ ...moving, events: [flight] })).toEqual([step('in_transit', 'pending'), []]);
    expect(moves({ ...moving, events: [label, accepted, flight] })).toEqual([[], step('in_transit', 'accepted')]);
    // A delivery only such a row showed: the newest scan left, or none.
    const delivery = ahead('delivery', 'mtscn', '2026-12-15 09:00:00', 'delivered');
    const delivered = { ...moving, open: false, stage: 'delivered', events: [label, accepted, delivery] };
    expect(moves(delivered)).toEqual([step('delivered', 'accepted'), []]);
    expect(moves({ ...delivered, events: [delivery] })).toEqual([step('delivered', 'pending'), []]);
    // Another row still shows it, or none ever did.
    expect(moves({ ...delivered, events: [label, delivery, ahead('real', 'mtscn', '2026-12-16 09:00:00', 'delivered')] })).toEqual([[], []]);
    expect(moves({ ...delivered, events: [label, accepted, flight] })).toEqual([[], []]);
    expect(replayHolds(replayParcel(moving), steppedBack([moving], replayParcel(moving)), [])).toEqual(['step_back']);
  });

  it('deletes a row written ahead only while its clock is held, and takes its words off the status line', () => {
    const stored = { ...parcel(label, flight), stage: 'in_transit', archived: false, written };
    const changes = replayParcel(stored);
    const sql = replaySql(changes, steppedBack([stored], changes), [snapshot]);
    expect(sql).toContain(`  delete from public.tracking_events
   where id = 'flight' and package_id = 'parcel-1' and occurred_at = '2026-12-14T01:00:00.000Z'
     and provider_event_id = 'mtscn:flight'
     and exists (select 1 from public.packages p where p.id = 'parcel-1'
       and p.carrier_data->'routing'->'written_ahead'->'carriers'->'mtscn' ? '2026-12-14 09:00:00');`);
    expect(sql).toContain('if total <> 1 then raise exception');
    expect(sql).toContain("where p.id = 'parcel-1' and p.last_status_text = any(array['Fixture flight']);");
    // The backup holds the row and the line, before the first change.
    const backup = sql.slice(0, sql.indexOf('do $replay$'));
    expect(backup).toContain("where e.id = any(array['flight']::uuid[])");
    expect(backup).toContain("'last_status_text', p.last_status_text");
    expect(replaySql(replayParcel({ ...stored, written: null }))).not.toContain('last_status_text');
  });

  it('writes one transaction, left open, that fails unless every guarded row changes', () => {
    const changes = replayParcel(parcel(
      scan('origin', 'gofo', '2026-10-19T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', { provider_code: '202', stage: 'in_transit' }),
    ));
    const sql = replaySql(changes);

    expect(sql).toMatch(/^\\set ON_ERROR_STOP on\n(\\[^\n]+\n)*begin;\n/);
    expect(sql).toContain("set stage = 'accepted'");
    expect(sql).toContain("where id = 'origin' and stage = 'in_transit'");
    expect(sql).toContain('if total <> 1 then raise exception');
    expect(sql).not.toMatch(/\bcommit\b|\brollback\b/);
  });

  it('steps an open parcel back with its rows once none shows its progress, guarded on its saved stage', () => {
    // A label scan an earlier release read in transit, the parcel's only progress.
    const label = scan('label', 'gofo', '2026-10-19T10:00:00Z', 'in_transit', 'Shipping Label Created', { provider_code: '100', stage: 'in_transit' });
    const origin = scan('origin', 'gofo', '2026-10-18T10:00:00Z', 'in_transit', 'Arrived at GOFO Regional Origin Hub', { provider_code: '202', stage: 'in_transit' });
    const app = scan('app', 'app', '2026-10-17T10:00:00Z', 'pending', 'Added', {});
    const open = { ...parcel(label, app), stage: 'in_transit' };
    const changes = replayParcel(open);
    expect(changes).toEqual([expect.objectContaining({ row: 'label', from: 'in_transit', to: 'registered' })]);
    expect(steppedBack([open], changes)).toEqual([{ parcel: 'parcel-1', from: 'in_transit', to: 'registered' }]);
    const sql = replaySql(changes, steppedBack([open], changes), [snapshot]);
    expect(sql).toContain("update public.packages set current_stage = 'registered'\n   where id = 'parcel-1' and current_stage = 'in_transit';");
    expect(sql).toContain('if stepped <> 1 then raise exception');
    // The review reads the step back as the replay's, not a check's.
    expect(sql).toContain("begin;\nset local peek.hand_fix = 'stored-scan replay';\n");

    // A row still in transit, a closed or delivered parcel, or an export without the stage: no step back.
    const moved = { ...parcel(label, origin), stage: 'in_transit' };
    expect(steppedBack([moved], replayParcel(moved))).toEqual([]);
    for (const other of [{ ...open, open: false }, { ...open, stage: 'exception' }, parcel(label, app)]) {
      expect(steppedBack([other], replayParcel(other))).toEqual([]);
    }
    expect(replaySql(changes)).toContain('if stepped <> 0 then raise exception');
  });

  it('steps a delivered parcel still checked back once no row shows the delivery, to its newest row', () => {
    // An undelivered attempt an earlier release read as delivered, its row read again as the attempt.
    const round = scan('round', 'ekart', '2026-10-30T02:30:00Z', 'out_for_delivery', 'Out for delivery', { provider_code: 'OFD', stage: 'out_for_delivery' });
    const attempt = scan('attempt', 'ekart', '2026-10-30T09:50:00Z', 'delivered', 'Delivery attempted', { provider_code: 'UA', stage: 'delivered' });
    const notice = scan('notice', 'ekart', '2026-10-30T10:00:00Z', 'pending', 'Message sent', { stage_source: 'none' });
    const reread = { kind: 'stage', parcel: 'parcel-1', row: 'attempt', source: 'ekart', open: false, from: 'delivered', to: 'failed_attempt',
      code: 'UA', reason: 'mapped', declared: 'failed_attempt', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    const delivered = { ...parcel(round, attempt, notice), open: false, stage: 'delivered', archived: false };
    expect(steppedBack([delivered], [reread])).toEqual([{ parcel: 'parcel-1', from: 'delivered', to: 'failed_attempt' }]);
    // A pickup notice once read as delivered, which the carrier's summary named over a later round: the stage its scan
    // reads now, not the round's. Read as a notice, it leaves the delivery to the operator.
    const later = scan('later', 'ekart', '2026-10-30T11:00:00Z', 'out_for_delivery', 'Out for delivery', { provider_code: 'OFD', stage: 'out_for_delivery' });
    expect(steppedBack([{ ...delivered, events: [round, attempt, later] }], [{ ...reread, to: 'ready_for_pickup' }]))
      .toEqual([{ parcel: 'parcel-1', from: 'delivered', to: 'ready_for_pickup' }]);
    expect(steppedBack([delivered], [{ ...reread, to: 'pending' }])).toEqual([]);
    // Of two deliveries read again, the newer one's.
    const handed = scan('handed', 'ekart', '2026-10-29T12:00:00Z', 'delivered', 'Delivered to the counter', { provider_code: 'DL', stage: 'delivered' });
    expect(steppedBack([{ ...delivered, events: [round, handed, attempt] }], [reread, { ...reread, row: 'handed', to: 'ready_for_pickup' }]))
      .toEqual([{ parcel: 'parcel-1', from: 'delivered', to: 'failed_attempt' }]);

    // Another row still showing a delivery, an archived parcel, an export without the field, or rows that showed none: no step back.
    for (const other of [{ ...delivered, events: [round, handed, attempt] }, { ...delivered, archived: true },
      { ...delivered, archived: undefined }, { ...delivered, events: [round, { ...attempt, stage: 'in_transit' }] }]) {
      expect(steppedBack([other], [reread])).toEqual([]);
    }
  });

  it('says a return is under way on a scan an earlier release read as the return, and says nothing on one that ends it', () => {
    const started = scan('started', 'dhl', '2026-12-17T09:00:00Z', 'returned', 'Die Sendung wurde nicht abgeholt und wird zurückgesandt.', { stage: 'returned' });
    const [change] = replayParcel(parcel(started));
    expect(change).toMatchObject({ row: 'started', from: 'returned', to: 'exception', returnState: 'under_way' });
    expect(replaySql([change])).toContain(`raw_data = (raw_data - 'kept_stage') || '{"stage":"exception","stage_source":"carrier_map","return_state":"under_way"}'::jsonb`);

    const back = scan('back', 'inpost', '2026-12-18T10:00:00Z', 'exception', 'Returned to Sender', { stage: 'exception', return_state: 'under_way' });
    const [ended] = replayParcel(parcel(back));
    expect(ended).toMatchObject({ row: 'back', to: 'returned', returnState: null });
    expect(replaySql([ended])).toContain(`raw_data = (raw_data - 'kept_stage' - 'return_state') || '{"stage":"returned","stage_source":"carrier_map"}'::jsonb`);
  });

  it('steps a returned parcel back once no row shows the return, to its newest row', () => {
    // A return to the seller the carrier only announced, which an earlier release read as the return.
    const transit = scan('transit', 'spx-br', '2026-11-16T13:00:00Z', 'in_transit', 'In transit', { provider_code: 'F510', stage: 'in_transit' });
    const announced = scan('announced', 'spx-br', '2026-11-17T09:03:22Z', 'returned', 'Return announced', { provider_code: 'F988', stage: 'returned' });
    const reread = { kind: 'stage', parcel: 'parcel-1', row: 'announced', source: 'spx-br', open: false, from: 'returned', to: 'exception',
      code: 'F988', reason: 'mapped', declared: 'exception', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    const returned = { ...parcel(transit, announced), open: false, stage: 'returned', archived: false };
    expect(steppedBack([returned], [reread])).toEqual([{ parcel: 'parcel-1', from: 'returned', to: 'exception' }]);
    // A row still showing a return, or an archived parcel: no step back.
    const back = scan('back', 'spx-br', '2026-11-18T10:00:00Z', 'returned', 'Returned to the seller', { provider_code: 'F999', stage: 'returned' });
    for (const other of [{ ...returned, events: [transit, announced, back] }, { ...returned, archived: true }]) {
      expect(steppedBack([other], [reread])).toEqual([]);
    }
  });

  it('moves a parcel with its current scan when the changes restage it, guarded on its saved stage', () => {
    // A return an earlier release read as a problem, the parcel's newest carrier scan, under Peek's own row added later.
    const attempt = scan('attempt', 'dpd-pl', '2026-09-08T14:00:00Z', 'failed_attempt', 'Delivery attempt', { provider_code: 'A1', stage: 'failed_attempt' });
    const back = scan('back', 'dpd-pl', '2026-09-09T15:00:00Z', 'exception', 'Return to sender', { provider_code: 'R1', stage: 'exception' });
    const added = scan('added', 'app', '2026-10-16T07:00:00Z', 'pending', 'Tracking added', { stage_source: 'none' });
    const restage = { kind: 'stage', parcel: 'parcel-1', row: 'back', source: 'dpd-pl', open: true, from: 'exception', to: 'returned',
      code: 'R1', reason: 'mapped', declared: 'returned', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    const open = { ...parcel(attempt, back, added), stage: 'exception' };
    expect(steppedBack([open], [restage])).toEqual([]);
    const followed = followedScans([open], [restage]);
    expect(followed).toEqual([{ parcel: 'parcel-1', from: 'exception', to: 'returned' }]);
    const sql = replaySql([restage], followed, [snapshot]);
    // As a return, it is followed for a while (below).
    expect(sql).toContain("update public.packages set current_stage = 'returned', carrier_data = coalesce(carrier_data, '{}'::jsonb) || jsonb_build_object('return_followed_until',");
    expect(sql).toContain("\n   where id = 'parcel-1' and current_stage = 'exception';");
    expect(sql).toContain('if stepped <> 1 then raise exception');

    // An older scan restaged, a saved stage the current scan did not give (the carrier's summary), a delivered or returned
    // parcel, one stepped back, or an export without the stage: the parcel keeps its stage.
    expect(followedScans([open], [{ ...restage, row: 'attempt', from: 'failed_attempt', to: 'out_for_delivery' }])).toEqual([]);
    for (const other of [{ ...open, stage: 'in_transit' }, { ...open, stage: 'delivered' }, { ...open, stage: 'returned' }, parcel(attempt, back, added)]) {
      expect(followedScans([other], [restage])).toEqual([]);
    }
    expect(followedScans([open], [restage], [{ parcel: 'parcel-1', from: 'exception', to: 'pending' }])).toEqual([]);
    // The newest scan read as a notice after the attempt: the attempt is current again, and the parcel follows it.
    expect(followedScans([open], [{ ...restage, to: 'registered' }])).toEqual([{ parcel: 'parcel-1', from: 'exception', to: 'failed_attempt' }]);
    // A parcel on its way whose one moving scan reads as an acceptance takes it, as the sync's next check would (`heldStage`);
    // one whose other row still shows it on its way keeps its stage.
    const sorted = scan('sorted', 'dpd-pl', '2026-09-08T14:00:00Z', 'in_transit', 'Sorted', { provider_code: 'T1', stage: 'in_transit' });
    const toAccepted = { ...restage, row: 'sorted', from: 'in_transit', to: 'accepted' } as const;
    expect(followedScans([{ ...parcel(sorted, added), stage: 'in_transit' }], [toAccepted]))
      .toEqual([{ parcel: 'parcel-1', from: 'in_transit', to: 'accepted' }]);
    const hub = scan('hub', 'dpd-pl', '2026-09-08T09:00:00Z', 'in_transit', 'At the hub', { provider_code: 'T2', stage: 'in_transit' });
    expect(followedScans([{ ...parcel(hub, sorted, added), stage: 'in_transit' }], [toAccepted])).toEqual([]);
    // The scan restaged back to the attempt's stage at an older instant: the current scan, so the parcel follows it there too.
    expect(followedScans([open], [{ ...restage, to: 'in_transit' }])).toEqual([{ parcel: 'parcel-1', from: 'exception', to: 'in_transit' }]);
  });

  it('keeps a return the newer scans carry back on the schedule, as the sync holds it', () => {
    const attempt = scan('attempt', 'dpd-pl', '2026-09-08T14:00:00Z', 'failed_attempt', 'Delivery attempt', { provider_code: 'A1', stage: 'failed_attempt' });
    const back = scan('back', 'dpd-pl', '2026-09-09T15:00:00Z', 'exception', 'Return to sender', { provider_code: 'R1', stage: 'exception' });
    const trip = scan('trip', 'dpd-pl', '2026-09-10T08:00:00Z', 'in_transit', 'Parcel in transit', { provider_code: 'T1', stage: 'in_transit' });
    const restage = { kind: 'stage', parcel: 'parcel-1', row: 'back', source: 'dpd-pl', open: true, from: 'exception', to: 'returned',
      code: 'R1', reason: 'mapped', declared: 'returned', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    const moved = followedScans([{ ...parcel(attempt, back, trip), stage: 'in_transit' }], [restage]);
    expect(moved).toEqual([{ parcel: 'parcel-1', from: 'in_transit', to: 'returned', hold: 'return' }]);
    const sql = replaySql([restage], moved, [snapshot]);
    expect(sql).toContain(`update public.packages set current_stage = 'returned', carrier_data = coalesce(carrier_data, '{}'::jsonb) || '{"return_held": true}'::jsonb || jsonb_build_object('return_followed_until',
    to_char((now() + interval '259200 seconds') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
   where id = 'parcel-1' and current_stage = 'in_transit';`);
    expect(sql).toContain("'return_held', p.carrier_data->'return_held'");
    // The return as the newest scan finishes the parcel.
    expect(followedScans([{ ...parcel(attempt, back), stage: 'exception' }], [restage]))
      .toEqual([{ parcel: 'parcel-1', from: 'exception', to: 'returned' }]);
  });

  it('follows a parcel it moves to returned for a while, as a check that first reads the return does', () => {
    const back = scan('back', 'dpd-pl', '2026-09-09T15:00:00Z', 'exception', 'Return to sender', { provider_code: 'R1', stage: 'exception' });
    const restage = { kind: 'stage', parcel: 'parcel-1', row: 'back', source: 'dpd-pl', open: true, from: 'exception', to: 'returned',
      code: 'R1', reason: 'mapped', declared: 'returned', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    const moved = followedScans([{ ...parcel(back), stage: 'exception' }], [restage]);
    const sql = replaySql([restage], moved, [snapshot]);
    expect(sql).toContain(`update public.packages set current_stage = 'returned', carrier_data = coalesce(carrier_data, '{}'::jsonb) || jsonb_build_object('return_followed_until',
    to_char((now() + interval '259200 seconds') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
   where id = 'parcel-1' and current_stage = 'exception';`);
    // Its backup keeps the follow-up as it stood.
    expect(sql).toContain("'return_followed_until', p.carrier_data->'return_followed_until'");
    // A return stepped back to another stage starts none.
    expect(replaySql([restage], [{ parcel: 'parcel-1', from: 'returned', to: 'exception' }], [snapshot])).not.toContain('return_followed_until');
  });

  it('checks a delivery only a universal provider\'s row shows daily for a while, as the sync does', () => {
    // The carrier was down and Ship24 relayed its newest scan; a release now reads that row as delivered.
    const own = scan('sorted', 'dpd-pl', '2026-09-08T14:00:00Z', 'in_transit', 'Sorted', { provider_code: 'T1', stage: 'in_transit' });
    const relayed: StoredScan = { ...scan('relay', 'unknown', '2026-09-09T09:00:00Z', 'in_transit', 'Parcel handed over to recipient',
      { universal_provider: 'Ship24', stage: 'in_transit' }) };
    const reread = { kind: 'stage', parcel: 'parcel-1', row: 'relay', source: 'unknown', open: true, from: 'in_transit', to: 'delivered',
      code: 'D1', reason: 'mapped', declared: 'delivered', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    const moved = followedScans([{ ...parcel(own, relayed), stage: 'in_transit' }], [reread]);
    expect(moved).toEqual([{ parcel: 'parcel-1', from: 'in_transit', to: 'delivered', hold: 'delivery' }]);
    expect(replaySql([reread], moved, [snapshot])).toContain("jsonb_build_object('unconfirmed_delivery_until',\n    to_char((now() + interval '259200 seconds')");
    // The carrier's own row read as delivered needs no window.
    const ownDelivery = { ...reread, row: 'sorted', source: 'dpd-pl' } as const;
    expect(followedScans([{ ...parcel({ ...own, occurredAt: '2026-09-10T09:00:00Z' }, relayed), stage: 'in_transit' }], [ownDelivery]))
      .toEqual([{ parcel: 'parcel-1', from: 'in_transit', to: 'delivered' }]);
  });

  it('reads a row re-dated in the same run at its new time when it moves the parcel with its current scan', () => {
    // The attempt, read on the wrong clock at 10:00, is re-dated to 14:00 by the same release that reads the 12:00 row
    // in transit: the attempt is then the newest scan.
    const late = scan('attempt', 'dpd-pl', '2026-09-09T10:00:00Z', 'failed_attempt', 'Delivery attempt', { provider_code: 'A1', stage: 'failed_attempt' });
    const noon = scan('noon', 'dpd-pl', '2026-09-09T12:00:00Z', 'exception', 'Parcel delayed', { provider_code: 'X1', stage: 'exception' });
    const clock = { kind: 'clock', parcel: 'parcel-1', row: 'attempt', source: 'dpd-pl', open: true, from: '2026-09-09T10:00:00Z',
      to: '2026-09-09T14:00:00Z', time: '2026-09-09T16:00:00+02:00', timeZone: 'Europe/Warsaw', basis: 'carrier',
      providerEventId: 'dpd-pl:attempt', previousProviderEventId: 'dpd-pl:attempt', clash: false } as const;
    const reread = { kind: 'stage', parcel: 'parcel-1', row: 'noon', source: 'dpd-pl', open: true, from: 'exception', to: 'in_transit',
      code: 'X1', reason: 'mapped', declared: 'in_transit', stageSource: 'carrier_map', read: { description: '', raw: {} } } as const;
    expect(followedScans([{ ...parcel(late, noon), stage: 'exception' }], [clock]))
      .toEqual([{ parcel: 'parcel-1', from: 'exception', to: 'failed_attempt' }]);
    expect(followedScans([{ ...parcel(late, noon), stage: 'exception' }], [clock, reread]))
      .toEqual([{ parcel: 'parcel-1', from: 'exception', to: 'failed_attempt' }]);
  });

  it('holds a replay for a person when it steps back, moves many parcels or to an attended stage, re-dates an open parcel or changes many rows', () => {
    const restage = (row: string, open: boolean, to: string): ReplayedChange => ({ kind: 'stage', parcel: `parcel-${row}`, row, source: 'gofo', open,
      from: 'in_transit', to, code: '1', reason: 'mapped', declared: to, stageSource: 'carrier_map', read: { description: '', raw: {} } });
    const redate = (row: string, open: boolean): ReplayedChange => ({ kind: 'clock', parcel: `parcel-${row}`, row, source: 'gofo', open,
      from: '2026-09-09T10:00:00Z', to: '2026-09-09T12:00:00Z', time: '2026-09-09T14:00:00+02:00', timeZone: 'Europe/Warsaw', basis: 'carrier',
      providerEventId: `gofo:${row}`, previousProviderEventId: `gofo:${row}`, clash: false });
    const move = (parcel: string, to: string) => ({ parcel, from: 'in_transit', to });

    // Rows restaged on their way, a closed parcel re-dated, one parcel moved on its way: it applies unattended.
    expect(replayHolds([restage('a', true, 'customs'), restage('b', false, 'delivered'), redate('c', false)], [], [move('a', 'customs')])).toEqual([]);
    expect(replayHolds([], [], [])).toEqual([]);

    expect(replayHolds([restage('a', true, 'registered')], [move('a', 'registered')], [])).toEqual(['step_back']);
    const moves = Array.from({ length: UNATTENDED_REPLAY.moves + 1 }, (_, n) => move(`p${n}`, 'customs'));
    expect(replayHolds([], [], moves.slice(1))).toEqual([]);
    expect(replayHolds([], [], moves)).toEqual(['moves']);
    for (const to of ['out_for_delivery', 'delivered', 'failed_attempt', 'ready_for_pickup', 'returned', 'exception']) {
      expect(replayHolds([], [], [move('a', to)])).toEqual(['moved_to_attended_stage']);
      expect(replayHolds([restage('a', true, to)], [], [])).toEqual(['restaged_to_attended_stage']);
    }
    expect(replayHolds([redate('a', true)], [], [])).toEqual(['open_clock']);
    const rows = Array.from({ length: UNATTENDED_REPLAY.rows + 1 }, (_, n) => restage(`r${n}`, false, 'customs'));
    expect(replayHolds(rows.slice(1), [], [])).toEqual([]);
    expect(replayHolds(rows, [], [])).toEqual(['rows']);
  });
});
