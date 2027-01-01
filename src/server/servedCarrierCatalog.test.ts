import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import contract from '../../contracts/openapi.json';
import { APP_NAMED_ADAPTERS, type CatalogCarrier, type CatalogLinkRule, servedCarriers } from './servedCarrierCatalog';

const catalog = contract['x-carriers'] as unknown as Record<string, CatalogCarrier>;

const carrier = (changes: Partial<CatalogCarrier> = {}): CatalogCarrier => ({
  displayName: 'Example Post', color: '#123456', selectable: true, timezone: 'Europe/Paris',
  tracking: { mode: 'automatic' }, linkRules: [], detectionRules: [], ...changes,
});

describe('served carrier catalog', () => {
  it("leaves out an adapter equal to the carrier's id, unless the apps name it", () => {
    const served = servedCarriers({
      'la-poste': carrier({ tracking: { mode: 'automatic', adapter: 'la-poste' } }),
      'royal-mail': carrier({ tracking: { mode: 'automatic', adapter: 'universal' } }),
      'gls-de': carrier({ tracking: { mode: 'automatic', adapter: 'gls-de' } }),
    });
    expect(served['la-poste'].tracking).toEqual({ mode: 'automatic' });
    expect(served['royal-mail'].tracking).toEqual({ mode: 'automatic', adapter: 'universal' });
    expect(served['gls-de'].tracking).toEqual({ mode: 'automatic', adapter: 'gls-de' });
  });

  it('leaves out a www. domain only where the same rules hold the domain without it', () => {
    const rule = (...domains: string[]) => ({ domains, params: ['n'] });
    const served = servedCarriers({
      'la-poste': carrier({ linkRules: [rule('laposte.fr', 'www.laposte.fr'), rule('laposte.fr', 'www.laposte.fr', 'www.colissimo.fr')] }),
      // Another carrier's rule holds the bare domain: its rank would tie with this one's, and the order is the id's.
      'royal-mail': carrier({ linkRules: [rule('royalmail.com', 'www.royalmail.com')] }),
      dhl: carrier({ linkRules: [rule('royalmail.com')] }),
    });
    expect(served['la-poste'].linkRules).toEqual([rule('laposte.fr'), rule('laposte.fr', 'www.colissimo.fr')]);
    expect(served['royal-mail'].linkRules).toEqual([rule('royalmail.com', 'www.royalmail.com')]);
  });

  it("leaves out an alias equal to the carrier's name, unless Peek translates that name", () => {
    const served = servedCarriers({
      'la-poste': carrier({ aliases: ['Example Post', 'Colissimo'] }),
      'royal-mail': carrier({ aliases: ['Example Post'] }),
      dhl: carrier({ aliases: ['Example Post'], displayNames: { en: 'Example Post', ja: 'エグザンプル' } }),
    });
    expect(served['la-poste'].aliases).toEqual(['Colissimo']);
    expect(served['royal-mail']).not.toHaveProperty('aliases');
    expect(served.dhl.aliases).toEqual(['Example Post']);
  });

  it("serves a carrier's own names in other languages apart from the names Peek translates", () => {
    const served = servedCarriers({
      zto: carrier({ displayName: 'ZTO Express', displayNames: { zh: '中通快递' } }),
      unknown: carrier({ displayName: 'Unknown carrier', displayNames: { en: 'Unknown carrier', zh: '未知快递公司' } }),
    });
    expect(served.zto).toMatchObject({ displayName: 'ZTO Express', localNames: { zh: '中通快递' } });
    expect(served.zto).not.toHaveProperty('displayNames');
    expect(served.unknown.displayNames).toEqual({ en: 'Unknown carrier', zh: '未知快递公司' });
    expect(served.unknown).not.toHaveProperty('localNames');
  });

  it('keeps every carrier and field of the catalog but for those it leaves out', () => {
    const served = servedCarriers(catalog);
    expect(Object.keys(served)).toEqual(Object.keys(catalog));
    for (const [id, entry] of Object.entries(served)) {
      const full = catalog[id];
      const restored: CatalogCarrier = {
        ...entry,
        tracking: entry.tracking.adapter === undefined && full.tracking.adapter === id ? { ...entry.tracking, adapter: id } : entry.tracking,
        linkRules: entry.linkRules.map((rule, index) => ({
          ...rule,
          domains: full.linkRules[index]!.domains.filter((domain) => rule.domains.includes(domain)
            || (domain.startsWith('www.') && rule.domains.includes(domain.slice(4)))),
        })),
        ...(entry.localNames ? { displayNames: entry.localNames } : {}),
        ...(full.aliases ? { aliases: full.aliases.filter((alias) => entry.aliases?.includes(alias) || alias === full.displayName) } : {}),
      };
      delete restored.localNames;
      expect(restored, id).toEqual(full);
      if (Object.values(entry.displayNames ?? {}).some((name) => name !== full.displayName)) expect(entry.aliases, id).toEqual(full.aliases);
      if (full.tracking.adapter === id && APP_NAMED_ADAPTERS.has(id)) expect(entry.tracking.adapter, id).toBe(id);
    }
  });

  it("ranks every link's rules as the apps did with the whole catalog", () => {
    // As the apps' CarrierCatalog: a rule takes a host it or a parent domain lists, ranked by the longest domain that
    // matches, then by carrier id. Their order is kept apart from rules a path pattern leaves out.
    const ranking = (carriers: Record<string, CatalogCarrier>, ids: readonly string[]) => {
      const byDomain = new Map<string, { id: string; index: number; rule: CatalogLinkRule }[]>();
      for (const id of ids) {
        carriers[id].linkRules.forEach((rule, index) => {
          for (const domain of new Set(rule.domains)) byDomain.set(domain, [...byDomain.get(domain) ?? [], { id, index, rule }]);
        });
      }
      return (host: string) => {
        const labels = host.split('.');
        const best = new Map<string, { id: string; index: number; length: number }>();
        for (let start = 0; start < labels.length; start += 1) {
          const domain = labels.slice(start).join('.');
          for (const { id, index } of byDomain.get(domain) ?? []) {
            const key = `${id}#${index}`;
            if ((best.get(key)?.length ?? 0) < domain.length) best.set(key, { id, index, length: domain.length });
          }
        }
        const sorted = [...best.values()].sort((left, right) => right.length - left.length
          || (left.id < right.id ? -1 : left.id > right.id ? 1 : left.index - right.index));
        // Rules of one carrier that tie may come in either order.
        return sorted.map(({ id, index, length }, position) => {
          const previous = sorted[position - 1];
          return `${previous?.id === id && previous.length === length ? '=' : ''}${id}#${index}`;
        });
      };
    };
    const served = servedCarriers(catalog);
    const ids = Object.keys(served);
    const before = ranking(catalog, ids);
    const after = ranking(served, ids);
    const hosts = new Set(ids.flatMap((id) => catalog[id].linkRules.flatMap((rule) => rule.domains)));
    for (const host of hosts) expect(after(host), host).toEqual(before(host));
  });

  it('keeps every adapter the apps name in their code', () => {
    const sources = (directory: string): string[] => readdirSync(directory).flatMap((name) => {
      const path = join(directory, name);
      if (statSync(path).isDirectory()) return /^(build|\.build|\.gradle|DerivedData)$|test/i.test(name) ? [] : sources(path);
      return /\.(swift|kt)$/.test(name) ? [path] : [];
    });
    const named = new Set<string>();
    for (const path of [...sources('ios'), ...sources('android')]) {
      const code = readFileSync(path, 'utf8');
      for (const [, adapter] of code.matchAll(/adapter\s*[!=]=\s*"([^"]+)"/g)) named.add(adapter!);
      for (const [, adapter] of code.matchAll(/"([a-z0-9-]+)"\s*(?::|to)\s*"add\.requirement\.\w+"/g)) named.add(adapter!);
    }
    expect(named.size).toBeGreaterThan(5);
    expect([...named].filter((adapter) => !APP_NAMED_ADAPTERS.has(adapter))).toEqual([]);
  });
});
