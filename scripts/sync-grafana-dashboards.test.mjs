import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changedPanels, comparableDashboard, loadDashboards, syncedDashboard } from './sync-grafana-dashboards.mjs';

const dashboards = loadDashboards();

describe('the dashboards', () => {
  it('each have a uid and title of their own', () => {
    assert.ok(dashboards.length >= 2);
    assert.equal(new Set(dashboards.map(({ dashboard }) => dashboard.uid)).size, dashboards.length);
    for (const { file, dashboard } of dashboards) assert.ok(dashboard.uid && dashboard.title, file);
  });

  it('gives every panel its own id, including panels in collapsed rows', () => {
    const flatten = panels => panels.flatMap(panel => [panel, ...flatten(panel.panels ?? [])]);
    for (const { file, dashboard } of dashboards) {
      const panels = flatten(dashboard.panels);
      assert.equal(new Set(panels.map(panel => panel.id)).size, panels.length, file);
    }
  });

  it('name no Grafana id, version or data source of one install', () => {
    for (const { file, dashboard } of dashboards) {
      assert.equal(dashboard.id ?? null, null, file);
      assert.equal(dashboard.version, undefined, file);
      const uids = JSON.stringify(dashboard).match(/"datasource":\{[^}]*"uid":"[^"]*"/g) ?? [];
      // Grafana's own pseudo sources, `-- Grafana --` and `-- Mixed --` for a panel whose queries name their sources, are the same on every install.
      for (const uid of uids) assert.match(uid, /"uid":"(\$\{\w+\}|-- Grafana --|-- Mixed --)"/, file);
    }
  });

  it('give each panel its own id, those inside a collapsed row included', () => {
    for (const { file, dashboard } of dashboards) {
      const ids = dashboard.panels.flatMap(panel => [panel, ...(panel.panels ?? [])]).map(panel => panel.id);
      assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), [], file);
    }
  });
});

describe('the panels from Umami', () => {
  const people = 'with website_event as not materialized (select e.* from public.website_event e where not exists '
    + '(select 1 from ops_metrics.mostly_scripts m where m.session_id = e.session_id))';
  const asBefore = panel => panel.title.endsWith(', as before');
  const counting = dashboards.flatMap(({ dashboard }) => dashboard.panels.flatMap(panel => [panel, ...(panel.panels ?? [])]))
    .flatMap(panel => (panel.targets ?? []).map(target => ({ panel, sql: target.rawSql ?? '' })))
    .filter(({ sql }) => /\bwebsite_event\b/.test(sql));

  // The one panel that sets both sides beside each other.
  const setsApart = sql => /"People",\n.*"Mostly scripts"\n/.test(sql);

  it('leave out the visits that are mostly scripts', () => {
    assert.ok(counting.length > 50);
    assert.deepEqual(counting.filter(({ panel, sql }) => !asBefore(panel) && !setsApart(sql) && !sql.startsWith(people)).map(({ panel }) => panel.title), []);
    assert.equal(counting.filter(({ sql }) => setsApart(sql)).length, 1);
  });

  it('count a session in each week it came, not once in the range shown', () => {
    assert.deepEqual(counting.filter(({ panel, sql }) => !asBefore(panel) && /date_trunc\('week', min\(/.test(sql)).map(({ panel }) => panel.title), []);
  });

  it('keep the figures as they were only in the row that goes', () => {
    const row = dashboards.flatMap(({ dashboard }) => dashboard.panels).filter(panel => panel.type === 'row' && panel.title.startsWith('As counted before'));
    assert.deepEqual(counting.filter(({ panel }) => asBefore(panel)).map(({ panel }) => panel), row.flatMap(({ panels }) => panels));
  });
});

describe('a daily bar from Prometheus', () => {
  // An increase over a day at a step of a day: without the interval Grafana draws one event in many bars, and without
  // the offset the bar stands on the day after. A stat reads the last 24 hours, and an hourly line slides over them.
  const daily = dashboards.flatMap(({ dashboard }) => dashboard.panels.flatMap(panel => [panel, ...(panel.panels ?? [])]))
    .filter(panel => panel.type === 'timeseries' && panel.interval !== '1h')
    .flatMap(panel => (panel.targets ?? []).map(target => ({ panel, expr: target.expr ?? '' })))
    .filter(({ expr }) => expr.includes('[1d]'));

  it('stands on the day it counts, once', () => {
    assert.ok(daily.length > 30);
    assert.deepEqual(daily.filter(({ panel, expr }) => panel.interval !== '1d' || /\[1d\](?! offset -[12]d\b)/.test(expr))
      .map(({ panel }) => panel.title), []);
  });
});

describe('a sync', () => {
  const [{ dashboard }] = dashboards;
  const variable = dashboard.templating.list[0];
  const chosen = { text: 'Production', value: 'prod-uid' };
  const live = { ...structuredClone(dashboard), id: 12, version: 9,
    templating: { ...dashboard.templating, list: dashboard.templating.list.map(item => item.name === variable.name ? { ...item, current: chosen } : item) } };

  it('leaves alone what Grafana stored as the source says', () => {
    assert.equal(comparableDashboard(live), comparableDashboard(dashboard));
    assert.deepEqual(changedPanels(dashboard, live), []);
  });

  it('names the panels that changed', () => {
    const edited = structuredClone(live);
    edited.panels[0].description = 'Edited in Grafana';
    assert.notEqual(comparableDashboard(edited), comparableDashboard(dashboard));
    assert.deepEqual(changedPanels(dashboard, edited), [dashboard.panels[0].title]);
  });

  it('writes the source over the version it read, with the data sources chosen in Grafana', () => {
    const synced = syncedDashboard(dashboard, live);
    assert.deepEqual([synced.id, synced.version], [12, 9]);
    assert.deepEqual(synced.templating.list.find(item => item.name === variable.name).current, chosen);
    assert.equal(comparableDashboard(synced), comparableDashboard(dashboard));
    assert.equal(syncedDashboard(dashboard, null).id, null);
  });
});
