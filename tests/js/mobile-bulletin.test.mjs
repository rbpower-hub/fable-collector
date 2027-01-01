import test from 'node:test';
import assert from 'node:assert/strict';
import { bulletin, currentIndex } from '../../public/mobile/js/bulletin.js';
import { metricsAtHour } from '../../public/mobile/js/hour-verdict.js';

const now = new Date('2026-12-27T21:30Z');
const rows = ['2026-12-27T20:00', '2026-12-27T22:00', '2026-12-29T18:00']
  .map(time => ({ time, day:time.slice(0,10), reasons:[] }));
const catalog = {status:{generated_at:'2026-12-27T21:00Z'}, rules:{}};
const slot = {start:'2026-12-29T18:00:00+01:00', end:'2026-12-30T00:00:00+01:00'};
const report = (item, range='all') => bulletin({engine:{windows:[item]}},catalog,rows,range,now);

test('Tunis wall time, including midnight and an uncovered hour', () => {
  assert.equal(currentIndex(rows,now),1);
  assert.equal(currentIndex(rows,new Date('2026-12-27T20:30Z')),-1);
  assert.equal(currentIndex([{time:'2026-12-28T00:00'}], new Date('2026-12-27T23:05Z')),0);
});

test('a later off-hours slot never validates a departure today', () => {
  const item = {...slot,category:'off_hours'};
  const summary = report(item);
  assert.equal(summary.state,'NO_GO');
  assert.match(summary.detail.join(' '),/Hors horaires familiaux.*29 à 18:00.*30 à 00:00/);
  assert.equal(report(item,'2026-12-29').state,'OFF_HOURS');
});

test('one-way passage, watch and family remain distinct', () => {
  const day = '2026-12-29';
  assert.equal(report({...slot,trip_mode:'one_way_multi_day'},day).state,'TRAVEL_ONLY');
  assert.equal(report({...slot,category:'watch',family_go:false,review_required:true},day).state,'WATCH');
  assert.equal(report({...slot,category:'family',family_tier:'prudent'},day).state,'GO_PRUDENT');
  assert.equal(report({...slot,category:'family'},day).state,'GO_FAMILY');
});

test('an absent decision cannot be inferred from good local conditions', () => {
  assert.equal(bulletin({},catalog,rows,'all',now).state,'NO_DATA');
});

test('missing values are not calm winds, flat waves or zero visibility', () => {
  const model = value => ({hourly:{wind_speed_10m:[9], wind_gusts_10m:[17], visibility:[value]}});
  const read = value => metricsAtHour({models:{a:model(value),b:model(null),c:model('')}},0,[]);
  assert.equal(read(24140).minVis,24.14);
  assert.equal(read(null).minVis,null);
  assert.equal(read(0).minVis,0);
  const empty = metricsAtHour({hourly:{wind_speed_10m:[null],wind_gusts_10m:[null],hs:[null],tp:[null]}},0,[]);
  assert.equal(empty.maxSpeed,null);
  assert.equal(empty.maxGust,null);
  assert.equal(empty.hs,null);
});

test('yesterday cannot authorize a departure after midnight', () => {
  const item = {start:'2026-12-26T09:00:00+01:00',end:'2026-12-26T15:00:00+01:00'};
  assert.equal(report(item,'2026-12-26').state,'PAST');
});
