/** Mobile_view — point d'entree. Trois ecrans, un seul jeu de donnees. */

import { clearCache, loadCatalog, loadHourlyAssessment, loadSpot } from './data.js';
import { freshnessState } from '../../js/navigation-verdicts.js';
import { parseThresholds } from './thresholds.js';
import { classifySeries, measurement } from './hour-verdict.js';
import {
  applyEngineAssessment, assessmentsByTime,
} from './engine-assessment.js';
import { currentIndex } from './bulletin.js';
import { renderDecision } from './decision.js';
import { renderSpot } from './spot.js';
import { renderCarte, destroyMap } from './carte.js';
import { dayKey, dayShort } from './format.js';
import { h, icon } from './ui.js';

const state = {
  catalog: null,
  th: null,
  spotSlug: null,
  rowsBySlug: new Map(),
  verdicts: new Map(),
  view: 'decision',
  dayKey: null,
  destSlug: null,
};

const app = document.getElementById('fb-app');
const viewHost = document.getElementById('fb-view');
const navHost = document.getElementById('fb-nav');

function buildRows(spot, config, th, assessmentPayload) {
  const hourly = spot?.hourly ?? {};
  const times = hourly.time ?? [];
  const classified = classifySeries(spot, config?.onshore_sectors ?? [], th);
  const assessments = assessmentsByTime(assessmentPayload);
  return times.map((time, index) => {
    const verdict = applyEngineAssessment(classified[index], assessments.get(String(time).slice(0, 16)));
    const display = verdict.display ?? {};
    return {
      index,
      time,
      day: dayKey(time),
      dayLabel: dayShort(time),
      wind: display.wind ?? measurement(hourly.wind_speed_10m?.[index]),
      gust: display.gust ?? measurement(hourly.wind_gusts_10m?.[index]),
      hs: display.hs ?? measurement(hourly.hs?.[index] ?? hourly.wave_height?.[index]),
      tp: display.tp ?? measurement(hourly.tp?.[index] ?? hourly.wave_period?.[index]),
      direction: display.direction ?? measurement(hourly.wind_direction_10m?.[index]),
      temperature: measurement(hourly.temperature_2m?.[index]),
      uv: measurement(hourly.uv_index?.[index]),
      state: verdict.state,
      hard: verdict.hard,
      reasons: verdict.reasons,
      familyReasons: verdict.family,
      metrics: verdict.metrics,
      daylight: verdict.daylight,
      spreadSpeed: verdict.metrics.spreadSpeed,
      spreadHs: verdict.metrics.hsSpread ?? verdict.metrics.spreadHs,
    };
  });
}

async function rowsFor(slug) {
  if (state.rowsBySlug.has(slug)) return state.rowsBySlug.get(slug);
  const entry = state.catalog.spots.find((item) => item.slug === slug);
  if (!entry) return [];
  const [spot, assessment] = await Promise.all([
    loadSpot(entry.path),
    loadHourlyAssessment(entry.engine?.hourly_assessment),
  ]);
  // Les seuils viennent du schema plat republie par le collecteur, complete
  // par rules.normalized.json pour prudent / short_steep / adaptive_window.
  if (!state.th) state.th = parseThresholds(spot?.meta?.rules, state.catalog.rules);
  const rows = buildRows(spot, entry.config, state.th, assessment);
  state.rowsBySlug.set(slug, rows);
  return rows;
}

function navButton(id, label, iconName) {
  return h('button', {
    type: 'button',
    dataset: { view: id },
    'aria-current': state.view === id ? 'page' : 'false',
    onClick: () => navigate(id),
  }, [icon(iconName, { size: 20, stroke: 'currentColor' }), h('span', { text: label })]);
}

function paintNav() {
  navHost.textContent = '';
  navHost.append(
    navButton('decision', 'Décision', 'compass'),
    navButton('spot', 'Détail', 'chart'),
    navButton('carte', 'Carte', 'map'),
  );
}

function writeHash() {
  const parts = [state.view, state.spotSlug];
  if (state.view === 'spot' && state.dayKey) parts.push(state.dayKey);
  if (state.view === 'carte' && state.destSlug) parts.push(state.destSlug);
  const next = `#/${parts.filter(Boolean).join('/')}`;
  if (window.location.hash !== next) {
    window.history.replaceState(null, '', next);
  }
}

function readHash() {
  const [, view, slug, extra] = (window.location.hash || '').split('/');
  if (view) state.view = ['decision', 'spot', 'carte'].includes(view) ? view : 'decision';
  if (slug && state.catalog?.spots.some((item) => item.slug === slug)) state.spotSlug = slug;
  if (extra) {
    if (state.view === 'spot') state.dayKey = extra;
    if (state.view === 'carte') state.destSlug = extra;
  }
}

async function navigate(view, options = {}) {
  state.view = view;
  Object.assign(state, options);
  writeHash();
  paintNav();
  await paint();
}

async function paint() {
  app.dataset.busy = 'true';
  try {
    const status = state.catalog?.status;
    if (!freshnessState(status).fresh || status?.build_ok === false) {
      throw new Error('Données anciennes ou indisponibles. Nouvelle tentative automatique dans une minute.');
    }
    const slug = state.spotSlug;
    const rows = await rowsFor(slug);
    if (state.spotSlug !== slug) return;
    const entry = state.catalog.spots.find((item) => item.slug === state.spotSlug);
    viewHost.textContent = '';
    if (!rows.length) {
      viewHost.append(h('div', { class: 'fb-error', text: 'Aucune donnée horaire pour ce spot.' }));
      return;
    }

    if (state.view === 'decision') {
      destroyMap();
      renderDecision(viewHost, {
        rows,
        th: state.th,
        spot: entry,
        generatedAt: state.catalog.generatedAt,
        catalog: state.catalog,
        state,
      });
    } else if (state.view === 'spot') {
      destroyMap();
      renderSpot(viewHost, {
        rows,
        th: state.th,
        spot: entry,
        dayKey: state.dayKey ?? rows[currentIndex(rows)]?.day ?? rows[0].day,
        rulesDigest: state.th?.digest ?? null,
        onBack: () => navigate('decision'),
        onDay: (key) => navigate('spot', { dayKey: key }),
      });
    } else {
      renderCarte(viewHost, {
        sites: state.catalog.spots.map((item) => item.config).filter(Boolean),
        homeSlug: state.catalog.homeSlug,
        verdicts: state.verdicts,
        windows: state.catalog.windows,
        destSlug: state.destSlug,
        onDest: (slug) => navigate('carte', { destSlug: slug }),
      });
    }
  } catch (error) {
    viewHost.textContent = '';
    viewHost.append(h('div', { class: 'fb-error', text: `Chargement impossible : ${error.message}` }));
  } finally {
    app.dataset.busy = 'false';
  }
}

async function computeVerdicts() {
  await Promise.all(state.catalog.spots.map(async (entry) => {
    const rows = await rowsFor(entry.slug);
    state.verdicts.set(entry.slug, rows[currentIndex(rows)]?.state ?? 'unknown');
  }));
}

function renderTopbar() {
  const home = state.catalog.spots.find((item) => item.slug === state.spotSlug);
  const bar = document.getElementById('fb-topbar');
  bar.textContent = '';

  const select = h('select', {
    class: 'fb-topbar__title fb-spot-select',
    style: 'background:transparent;border:0;color:inherit;font:inherit;padding:0',
    'aria-label': 'Choisir un spot',
    onChange: (event) => {
      state.spotSlug = event.target.value;
      state.dayKey = null;
      writeHash();
      paint();
      renderTopbar();
    },
  }, state.catalog.spots.map((item) => h('option', {
    value: item.slug,
    selected: item.slug === state.spotSlug,
    text: item.name,
  })));

  const freshness = freshnessState(state.catalog.status);
  const stale = !freshness.fresh || state.catalog.status?.build_ok === false;
  bar.append(
    h('div', { class: 'fb-topbar__meta' }, [
      h('div', { style: 'display:flex;align-items:center;gap:4px' }, [
        select,
        icon('chevronDown', { size: 16, stroke: 'var(--ink-3)', width: 2 }),
      ]),
      h('span', {
        class: 'fb-topbar__sub',
        text: 'Heure de Tunis',
      }),
    ]),
    h('span', { class: 'fb-freshness', role: 'status' }, [
      h('span', { text: stale ? 'Données périmées' :
        (freshness.delayed ? 'Retard · ' : 'Actualisé à ') + new Intl.DateTimeFormat('fr', {
          timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit',
        }).format(new Date(state.catalog.status.generated_at)) }),
    ]),
  );
}

let refreshPromise = null;
function boot() {
  if (!refreshPromise) refreshPromise = refreshData().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

async function refreshData() {
  try {
    clearCache();
    state.catalog = await loadCatalog();
    state.rowsBySlug.clear();
    state.verdicts.clear();
    state.th = null;
    if (!state.catalog.spots.some(item => item.slug === state.spotSlug)) {
      state.spotSlug = state.catalog.homeSlug ?? state.catalog.spots[0]?.slug ?? null;
    }
    readHash();
    if (!state.spotSlug) throw new Error('aucun spot publié');
    const active = document.activeElement;
    const controls = () => [...app.querySelectorAll('button,select,input'), ...navHost.querySelectorAll('button')];
    const key = el => [el.tagName, el.dataset.view, el.dataset.range, el.getAttribute('aria-label') || el.textContent].join('|');
    const focus = controls().includes(active) ? key(active) : null;
    const scroll = viewHost.querySelector('.fb-table-wrap')?.scrollTop;
    renderTopbar();
    paintNav();
    await paint();
    const table = viewHost.querySelector('.fb-table-wrap');
    if (table && scroll) table.scrollTop = scroll;
    if (focus && document.activeElement === document.body) {
      controls().find(el => key(el) === focus)?.focus({preventScroll:true});
    }
    await computeVerdicts();
    if (state.view === 'carte') await paint();
  } catch (error) {
    document.getElementById('fb-topbar').replaceChildren();
    state.catalog = null;
    state.rowsBySlug.clear();
    state.verdicts.clear();
    viewHost.textContent = '';
    viewHost.append(h('div', { class: 'fb-error', text: `Chargement impossible : ${error.message}` }));
  }
}

window.addEventListener('hashchange', () => {
  readHash();
  paintNav();
  paint();
});

boot();
setInterval(boot, 60 * 1000);
window.addEventListener('online', boot);
document.addEventListener('visibilitychange', () => { if (!document.hidden) boot(); });
