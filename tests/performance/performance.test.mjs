// Display helpers for monitored performance. All figures here are fictional.
//   node --experimental-strip-types --test tests/performance/
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  axisTicks, formatPercent, monitoringPeriod, monthsBefore, periodStart, rebase, since, stateText, withFigures,
} from '../../lib/performance.ts';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test('a period is re-based to the last observation on or before its start', () => {
  const points = [['2026-01-01', 0], ['2026-02-01', 100], ['2026-03-10', 150], ['2026-04-01', 100]];
  const cut = rebase(points, '2026-03-01');
  assert.deepEqual(cut.map(([day]) => day), ['2026-02-01', '2026-03-10', '2026-04-01']);
  near(cut[0][1], 0);
  near(cut[1][1], 25);
  near(cut[2][1], 0);
  assert.deepEqual(since(points, '2026-03-01').map(([, value]) => value), [100, 150, 100]);
});

test('a period longer than the history is not offered', () => {
  const points = [['2026-01-31', 0], ['2026-05-31', 10]];
  assert.equal(periodStart(points, 3), '2026-02-28');
  assert.equal(periodStart(points, 4), '2026-01-31');
  assert.equal(periodStart(points, 6), null);
  assert.equal(periodStart(points, null), '2026-01-31');
  assert.equal(periodStart([['2026-01-31', 0]], null), null);
  assert.equal(monthsBefore('2024-03-31', 1), '2024-02-29');
  assert.equal(monthsBefore('2026-01-15', 12), '2025-01-15');
});

test('percentages carry a sign and never a negative zero', () => {
  assert.equal(formatPercent(1234.5), '+1,234.50%');
  assert.equal(formatPercent(-3.2), '−3.20%');
  assert.equal(formatPercent(-0.001), '0.00%');
  assert.equal(formatPercent(12, { sign: false }), '12.00%');
});

test('the monitoring period is the real one', () => {
  assert.equal(monitoringPeriod('2023-04-01', '2026-12-01'), '2023–2026');
  assert.equal(monitoringPeriod('2026-07-09', '2026-12-01'), 'Jul – Dec 2026');
  assert.equal(monitoringPeriod('2026-12-01', '2026-12-20'), 'Dec 2026');
  assert.equal(monitoringPeriod(null, '2026-12-20'), 'Until Dec 20, 2026');
});

test('only a live state is called live, and a demo account is always named', () => {
  const base = { provider: 'MQL5', sourceUrl: '', accountLabel: '', scopeNote: '', asOf: '2026-12-01', growthPct: 1 };
  assert.match(stateText({ ...base, state: 'live', accountKind: 'real' }), /^Live account/);
  for (const state of ['current', 'recorded', 'stale', 'pending', 'link_only']) assert.doesNotMatch(stateText({ ...base, state }), /live/i);
  assert.match(stateText({ ...base, state: 'live', accountKind: 'demo' }), /^Demo account/);
});

test('figures are displayable only when the server sent them', () => {
  assert.equal(withFigures(null), null);
  assert.equal(withFigures({ state: 'link_only' }), null);
  assert.ok(withFigures({ state: 'recorded', growthPct: 0 }));
});

test('axis ticks cover the values', () => {
  for (const [low, high] of [[0, 677.7], [-12.3, 4], [0, 0.4], [950, 1210]]) {
    const ticks = axisTicks(low, high);
    assert.ok(ticks[0] <= low && ticks[ticks.length - 1] >= high && ticks.length <= 8, `${ticks}`);
  }
});

test("a better result is a stronger green, a loss is red", async () => {
  const { resultTone } = await import("../../lib/performance.ts");
  assert.equal(resultTone("netProfit", -0.01), "growth-negative");
  assert.deepEqual([0, 312.89, 752.24, 3096.82].map((value) => resultTone("netProfit", value)), ["gain-1", "gain-3", "gain-4", "gain-5"]);
  assert.deepEqual([0.4, 0.66, 1.4, 2, 3].map((value) => resultTone("calmar", value)), ["gain-1", "gain-2", "gain-3", "gain-4", "gain-5"]);
  assert.deepEqual([0.9, 1.81, 2.88, 3, 4.41].map((value) => resultTone("sortino", value)), ["gain-1", "gain-2", "gain-3", "gain-4", "gain-5"]);
});
