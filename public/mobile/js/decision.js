/** Ecran Decision : verdict, frise 72 h, jours suivants. */

import { renderTimeline, renderTable } from './chart.js';
import { dailyBest } from './runs.js';
import {
  dayShort, firstReasonText, hourLabel, num,
} from './format.js';
import {
  card, h, icon, metric, STATE_VAR,
} from './ui.js';

import { bulletin, currentIndex } from './bulletin.js';

const RANGE_ALL = 'all';

function confidenceLevel(rows) {
  const spreads = rows.map((row) => row.spreadSpeed).filter(Number.isFinite);
  if (!spreads.length) return { level: 'low', label: 'faible', mean: null };
  const mean = spreads.reduce((a, b) => a + b, 0) / spreads.length;
  if (mean < 5) return { level: 'high', label: 'haute', mean };
  if (mean < 8) return { level: 'medium', label: 'moyenne', mean };
  return { level: 'low', label: 'faible', mean };
}

function verdictHero(ctx, range) {
  const info = bulletin(ctx.spot, ctx.catalog, ctx.rows, range);
  return h('section', { class: 'fb-bulletin', role: 'status', dataset: { verdict: info.state } }, [
    h('div', { class: 'fb-date', text: 'Sortie en famille · ' + dayShort(info.selectedDay + 'T12:00') }),
    h('h1', { class: 'fb-verdict__title', text: info.title }),
    ...info.detail.map(text => h('div', { class: 'fb-body', text })),
  ]);
}

function patternSwatch(fill) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '8');
  svg.setAttribute('viewBox', '0 0 14 8');
  svg.setAttribute('aria-hidden', 'true');
  const rect = document.createElementNS(ns, 'rect');
  rect.setAttribute('width', '14');
  rect.setAttribute('height', '8');
  rect.setAttribute('fill', fill);
  svg.append(rect);
  return h('span', { class: 'fb-key__swatch' }, [svg]);
}

function legend() {
  const key = (label, style, cls = 'fb-key__line') => h('span', { class: 'fb-key' }, [
    h('span', { class: cls, style }),
    h('span', { text: label }),
  ]);
  const patternKey = (label, fill) => h('span', { class: 'fb-key' }, [
    patternSwatch(fill),
    h('span', { text: label }),
  ]);
  return h('div', { class: 'fb-legend' }, [
    h('div', { class: 'fb-legend__row' }, [
      key('Vent soutenu', 'background:var(--wind)'),
      key('Rafales', 'background:var(--gust)'),
      key('Houle Hs', 'background:var(--swell)'),
    ]),
    h('div', { class: 'fb-legend__row' }, [
      patternKey('GO', 'var(--go)'),
      patternKey('Prudence', 'url(#fbPrudence)'),
      patternKey('No-go', 'url(#fbNogo)'),
      h('span', { class: 'fb-key' }, [
        h('span', { class: 'fb-key__swatch fb-key__swatch--night' }),
        h('span', { text: 'nuit' }),
      ]),
    ]),
  ]);
}

function readout(row, th) {
  const dot = h('span', { class: 'fb-reason__dot' });
  dot.style.background = STATE_VAR[row.state];
  return h('div', {}, [
    h('div', { class: 'fb-readout' }, [
      h('div', { class: 'fb-readout__when' }, [
        h('span', { class: 'fb-readout__hour', text: hourLabel(row.time) }),
        h('span', { class: 'fb-readout__day', text: row.dayLabel }),
      ]),
      h('div', { class: 'fb-readout__sep' }),
      h('div', { class: 'fb-readout__grid' }, [
        metric('VENT', num(row.wind, 0), 'km/h'),
        metric('RAFALE', num(row.gust, 0), 'km/h'),
        metric('HOULE', num(row.hs, 2), 'm'),
      ]),
      h('span', { class: `fb-tag fb-tag--${row.state}`, text: { go: 'GO', prudent: 'PRUD.', nogo: 'NO-GO' }[row.state] }),
    ]),
    h('div', { class: 'fb-reason', style: 'margin-top:6px' }, [
      dot,
      h('span', {
        text: row.state === 'go'
          ? `Dans les limites famille : vent < ${num(th.windFamilyMax, 0)} km/h, houle < ${num(th.hsFamilyMax, 2)} m.`
          : `${firstReasonText(row.familyReasons ?? row.reasons, row.metrics)}.`,
      }),
    ]),
  ]);
}

export function renderDecision(host, ctx) {
  const { rows, th, spot, state } = ctx;
  host.textContent = '';

  const hero = h('div', {});
  host.append(hero);

  // ---- carte frise ----
  const chartHost = h('div');
  const tableHost = h('div', { class: 'fb-table-wrap' });
  const readoutHost = h('div');

  const chartBtn = h('button', { type: 'button', 'aria-pressed': 'true', text: 'Courbes' });
  const tableBtn = h('button', { type: 'button', 'aria-pressed': 'false', text: 'Tableau' });
  const toggle = h('div', { class: 'fb-toggle' }, [chartBtn, tableBtn]);

  const days = dailyBest(rows);
  const chips = [{ id: RANGE_ALL, label: `${rows.length} h` }]
    .concat(days.map((day) => ({ id: day.key, label: day.label })));
  const chipRow = h('div', { class: 'fb-chip-row' });

  const saved = state.decision?.slug === spot.slug ? state.decision : null;
  const range = chips.some(c => c.id === saved?.range) ? saved.range : RANGE_ALL;
  const view = { slug: spot.slug, range, selected: 0, mode: saved?.mode ?? 'chart' };
  const cursor = h('input', {
    type: 'range', class: 'fb-hour', min: '0', step: '1', 'aria-label': 'Heure des conditions',
    onInput: event => { view.selected = Number(event.target.value); view.manual = true; paint(); },
  });

  const visibleRows = () => (view.range === RANGE_ALL
    ? rows
    : rows.filter((row) => row.time.startsWith(view.range)));

  const agreement = confidenceLevel(rows);
  function selectHour() {
    const subset = visibleRows();
    const index = saved?.manual ? subset.findIndex(row => row.time === saved.time) : -1;
    view.manual = index >= 0;
    view.selected = view.manual ? index : Math.max(0, currentIndex(subset));
    if (saved && (range !== saved.range || (saved.manual && index < 0))) {
      host.prepend(h('p', {role:'status', text:'La période consultée est sortie des prévisions.'}));
    }
  }
  selectHour();

  function paint() {
    const subset = visibleRows();
    view.selected = Math.max(0, Math.min(subset.length - 1, view.selected));
    const selected = subset[view.selected];
    view.time = selected.time;
    hero.replaceChildren(verdictHero(ctx, view.range));
    cursor.hidden = view.mode !== 'chart';
    cursor.max = subset.length - 1;
    cursor.value = view.selected;
    cursor.setAttribute('aria-valuetext', selected.dayLabel + ' ' + hourLabel(selected.time));
    chartHost.hidden = view.mode !== 'chart';
    tableHost.hidden = view.mode !== 'table';
    readoutHost.hidden = view.mode !== 'chart';
    chartBtn.setAttribute('aria-pressed', String(view.mode === 'chart'));
    tableBtn.setAttribute('aria-pressed', String(view.mode === 'table'));
    for (const button of chipRow.children) {
      button.setAttribute('aria-pressed', String(button.dataset.range === view.range));
    }
    if (view.mode === 'chart') {
      renderTimeline(chartHost, {
        rows: subset,
        th,
        selected: view.selected,
        onSelect: (index) => { view.selected = index; view.manual = true; paint(); },
      });
      readoutHost.textContent = '';
      readoutHost.append(readout(subset[view.selected], th));
    } else {
      renderTable(tableHost, subset);
    }
  }

  for (const chip of chips) {
    const button = h('button', {
      type: 'button',
      class: 'fb-chip',
      dataset: { range: chip.id },
      'aria-pressed': 'false',
      text: chip.label,
      onClick: () => { view.range = chip.id; view.manual = false; view.selected = Math.max(0, currentIndex(visibleRows())); paint(); },
    });
    chipRow.append(button);
  }

  chartBtn.addEventListener('click', () => { view.mode = 'chart'; paint(); });
  tableBtn.addEventListener('click', () => { view.mode = 'table'; paint(); });

  const timelineCard = h('div', { class: 'fb-card' }, [
    h('div', { class: 'fb-card__head' }, [
      h('span', { class: 'fb-card__title', text: `Vent et mer` }),
      toggle,
    ]),
    chipRow,
    chartHost,
    cursor,
    legend(),
    readoutHost,
    h('span', {class:'fb-card__note', text: 'Accord des modèles de vent sur ' + rows.length + ' h · ' +
      (agreement.mean === null ? 'non évalué' : num(agreement.mean) + ' km/h d’écart moyen') }),
    tableHost,
  ]);
  host.append(timelineCard);

  // ---- jours suivants ----
  const list = h('div', { class: 'fb-list' });
  const upcoming = days.slice(1, 4);
  for (const day of upcoming) {
    const rail = h('span', { class: 'fb-row__rail' });
    const best = day.best;
    rail.style.background = best
      ? (best.hours >= th.windowMinHours ? 'var(--go)' : 'var(--prudent)')
      : 'var(--nogo)';
    const title = best
      ? `${day.label} · ${hourLabel(best.from.time)} → ${hourLabel(best.after?.time ?? best.to.time)}`
      : `${day.label} · aucune heure GO`;
    const sub = best
      ? `${best.hours} h${day.closer ? `, puis ${firstReasonText(day.closer.familyReasons, day.closer.metrics)}` : ''}`
      : firstReasonText(day.rows.find((row) => row.daylight)?.familyReasons ?? [], day.rows[0]?.metrics);
    list.append(h('button', {
      type: 'button',
      class: 'fb-row',
      onClick: () => { view.range = day.key; view.manual = false; view.selected = Math.max(0, currentIndex(visibleRows())); paint(); timelineCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    }, [
      rail,
      h('div', { class: 'fb-row__body' }, [
        h('span', { class: 'fb-row__title', text: title }),
        h('span', { class: 'fb-row__sub', text: sub }),
      ]),
      icon('chevronRight', { size: 15, stroke: 'var(--ink-3)', width: 2 }),
    ]));
  }


  host.append(card(
    'Conditions par jour',
    'Hors validation du trajet',
    [list],
  ));

  paint();
  state.decision = view;
}

export { confidenceLevel };
