/* FABLE Family View — decision-first responsive interface layered over the expert board. */
(function () {
  const MODE_KEY = 'fable_board_mode';
  const TAB_KEY = 'fable_family_tab';
  const VALID_TABS = new Set(['today', 'activities', 'map', 'details']);
  const state = {
    best:null, windowCount:0, offshoreCount:0, rules:{},
    windows:null, recommendations:null, status:null,
  };
  const TUNIS_TZ = 'Africa/Tunis';

  const esc = (value) => String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])
  );
  const lang = () => (
    localStorage.getItem('lang') || document.documentElement.lang || 'fr'
  ).toLowerCase().startsWith('en') ? 'en' : 'fr';
  const copy = () => lang() === 'en' ? {
    modeFamily: 'Family View', modeExpert: 'Expert View',
    today: '3 days', activities: 'Activities', map: 'Map', details: 'Details',
    nextGo: 'Next family outing', noGo: 'No validated Family GO window',
    strict: 'FAMILY GO', prudent: 'PRUDENT GO', options: 'Options',
    offshore: 'Long-trip slots', updated: 'Updated', confidence: 'Forecast quality',
    seeWindow: 'See window', seeMap: 'Open map', seeActivities: 'See activities',
    seeReasons: 'See reasons', waiting: 'Waiting for the next safe window.',
    whyNoGo: 'Why NO-GO', blocking: 'Blocking',
    noReason: 'Current forecasts do not provide a complete validated family window.',
    reduced: 'Reduced comfort: monitor strengthening conditions and plan an early return.',
    todayLabel: 'Today', tomorrowLabel: 'Tomorrow', noWindow: 'No validated window',
    familyOptions: 'family options', travelOptions: 'long-trip slots', offHoursSlots: 'out-of-hours slots',
    travelPlanner: 'Long-trip planner', outbound: 'Outbound', return: 'Return',
    returnMissing: 'No validated return in the 72-hour horizon',
    planningHorizon: 'Three-day family planning · Tunisia time',
    expertHint: 'Advanced forecasts, spot radar and raw feeds remain available in Expert View or Details.',
  } : {
    modeFamily: 'Vue Famille', modeExpert: 'Vue Expert',
    today: '3 jours', activities: 'Activités', map: 'Carte', details: 'Détails',
    nextGo: 'Prochaine sortie familiale', noGo: 'Aucun créneau famille validé',
    strict: 'Sortie famille', prudent: 'Avec prudence', options: 'Options',
    offshore: 'Créneaux long trajet', updated: 'Mise à jour', confidence: 'Qualité des prévisions',
    seeWindow: 'Voir la fenêtre', seeMap: 'Ouvrir la carte', seeActivities: 'Voir les activités',
    seeReasons: 'Voir les raisons', waiting: 'En attente de la prochaine fenêtre sûre.',
    whyNoGo: 'Pourquoi NO-GO', blocking: 'Bloquant',
    noReason: 'Les prévisions actuelles ne donnent pas de fenêtre familiale complète et validée.',
    reduced: 'Confort réduit : surveiller le renforcement et prévoir un retour anticipé.',
    todayLabel: 'Aujourd’hui', tomorrowLabel: 'Demain', noWindow: 'Aucune fenêtre validée',
    familyOptions: 'options famille', travelOptions: 'créneaux long trajet', offHoursSlots: 'créneaux hors horaires',
    travelPlanner: 'Planificateur de trajets longs', outbound: 'Aller', return: 'Retour',
    returnMissing: 'Aucun retour validé dans l’horizon de 72 heures',
    planningHorizon: 'Planification familiale sur trois jours · heure de Tunisie',
    expertHint: 'Les prévisions avancées, le radar des spots et les flux bruts restent accessibles dans Vue Expert ou Détails.',
  };

  function installStyles() {
    if (document.getElementById('fable-family-view-styles')) return;
    const style = document.createElement('style');
    style.id = 'fable-family-view-styles';
    style.textContent = `
      #family-board-nav,#family-summary{display:none}
      .family-board-nav{position:sticky;top:0;z-index:900;align-items:center;gap:6px;padding:7px;margin:0 0 14px;border:1px solid var(--br);border-radius:14px;background:color-mix(in srgb,var(--card) 94%,transparent);box-shadow:var(--shadow);backdrop-filter:blur(12px);overflow-x:auto;scrollbar-width:none}
      .family-board-nav::-webkit-scrollbar{display:none}
      .family-tab{min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;border:0;border-radius:10px;padding:8px 13px;background:transparent;color:var(--muted);font-weight:800;cursor:pointer}
      .family-tab[aria-selected="true"]{background:var(--accent);color:#041019}
      .family-summary{margin-bottom:16px;padding:18px;border:1px solid var(--br);border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 13%,var(--card)),var(--card) 52%);box-shadow:var(--shadow)}
      .family-summary-main{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:center}
      .family-eyebrow{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--section);font-weight:900}
      .family-summary h2{margin:5px 0 5px;font-size:clamp(1.35rem,2.5vw,2rem);line-height:1.15}
      .family-summary-text{color:var(--muted);line-height:1.45}
      .family-badge{display:inline-flex;align-items:center;border-radius:999px;padding:5px 10px;font-size:.78rem;font-weight:900;background:var(--ok);color:#04110a}
      .family-badge.prudent{background:var(--warn);color:#160f04}
      .family-badge.blocked{background:color-mix(in srgb,var(--bad) 18%,var(--pill-bg));color:var(--bad);border:1px solid color-mix(in srgb,var(--bad) 55%,var(--br))}
      .family-summary-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;max-width:340px}
      .family-action{min-height:42px;border:1px solid var(--br);border-radius:999px;padding:8px 13px;background:var(--pill-bg);color:var(--fg);font-weight:800;cursor:pointer}
      .family-action.primary{background:var(--accent);color:#041019;border-color:transparent}
      .family-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:15px}
      .family-kpi{border:1px solid var(--br);border-radius:11px;padding:9px 11px;background:color-mix(in srgb,var(--pill-bg) 78%,transparent)}
      .family-kpi span{display:block;color:var(--muted);font-size:.76rem;margin-bottom:2px}.family-kpi strong{font-size:.98rem}
      .family-quality{--quality-color:var(--warn);display:flex;align-items:center;gap:8px;color:var(--quality-color)}.family-quality[data-quality-level="high"]{--quality-color:var(--ok)}.family-quality[data-quality-level="medium"]{--quality-color:var(--warn)}.family-quality .quality-bars{display:inline-flex;align-items:flex-end;gap:3px;height:18px}.family-quality .quality-bars i{display:block;width:5px;border-radius:2px;background:color-mix(in srgb,currentColor 22%,transparent)}.family-quality .quality-bars i:nth-child(1){height:7px}.family-quality .quality-bars i:nth-child(2){height:12px}.family-quality .quality-bars i:nth-child(3){height:17px}.family-quality[data-quality-level="low"] .quality-bars i:nth-child(1),.family-quality[data-quality-level="medium"] .quality-bars i:nth-child(-n+2),.family-quality[data-quality-level="high"] .quality-bars i{background:currentColor}
      .family-summary-hint{margin-top:11px;color:var(--muted);font-size:.78rem}
      .family-no-go-panel{margin-top:15px;padding:13px;border:1px solid color-mix(in srgb,var(--bad) 42%,var(--br));border-radius:13px;background:color-mix(in srgb,var(--bad) 6%,var(--pill-bg))}.family-no-go-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:11px}.family-no-go-head strong{font-size:.92rem}.family-no-go-head span{padding:3px 7px;border-radius:6px;background:color-mix(in srgb,var(--bad) 15%,transparent);color:var(--bad);font-size:.65rem;font-weight:900}
      .family-planning{margin-top:17px;padding-top:15px;border-top:1px solid var(--br)}
      .family-planning-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
      .family-planning-head h3{margin:0;color:var(--fg);font-size:1rem}.family-planning-note{font-size:.78rem;color:var(--muted)}
      .family-days{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .family-day{min-width:0;border:1px solid var(--br);border-radius:13px;padding:12px;background:color-mix(in srgb,var(--pill-bg) 82%,transparent)}
      .family-day.good{border-color:color-mix(in srgb,var(--ok) 65%,var(--br))}.family-day.prudent{border-color:color-mix(in srgb,var(--warn) 70%,var(--br))}
      .family-day-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:9px}.family-day-title{font-weight:900}.family-day-date{font-size:.75rem;color:var(--muted);margin-top:2px}
      .family-day-state{font-size:.7rem;font-weight:900;border:1px solid var(--br);border-radius:999px;padding:3px 7px;white-space:nowrap}.family-day.good .family-day-state{color:var(--ok)}.family-day.prudent .family-day-state{color:var(--warn)}
      .family-day-option{padding:7px 0;border-top:1px solid var(--br);font-size:.84rem;line-height:1.35}.family-day-option:first-of-type{border-top:0}.family-day-option small{display:block;color:var(--muted);margin-top:2px}
      .family-day-empty{color:var(--muted);font-size:.84rem;padding:8px 0}.family-day-count{margin-top:8px;color:var(--muted);font-size:.74rem}
      .trip-planner{margin-top:12px}.trip-planner-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:9px}
      .trip-plan{border:1px solid var(--br);border-radius:12px;padding:11px;background:var(--card)}.trip-plan h4{margin:0 0 7px;font-size:.92rem}
      .trip-leg{font-size:.82rem;line-height:1.4;padding:6px 0;border-top:1px solid var(--br)}.trip-leg:first-of-type{border-top:0}.trip-leg b{display:inline-block;min-width:58px}.trip-leg.missing{color:var(--warn)}

      body.family-board-mode #family-board-nav{display:flex}
      body.family-board-mode[data-family-tab="today"] #family-summary{display:block}
      body.family-board-mode .card.wins,body.family-board-mode .card.conditions,body.family-board-mode .card.radar{max-height:none;overflow:visible}
      body.family-board-mode[data-family-tab="today"] .map-card,
      body.family-board-mode[data-family-tab="today"] .card.radar,
      body.family-board-mode[data-family-tab="today"] #fable-activities,
      body.family-board-mode[data-family-tab="today"] #port-knowledge-card{display:none!important}
      body.family-board-mode[data-family-tab="today"] .layout-grid.threecol{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,.75fr);gap:16px}

      body.family-board-mode[data-family-tab="activities"] .map-card,
      body.family-board-mode[data-family-tab="activities"] .layout-grid.threecol,
      body.family-board-mode[data-family-tab="activities"] #port-knowledge-card{display:none!important}
      body.family-board-mode[data-family-tab="activities"] #fable-activities{display:block!important;margin-top:0}

      body.family-board-mode[data-family-tab="map"] .layout-grid.threecol,
      body.family-board-mode[data-family-tab="map"] #fable-activities{display:none!important}
      body.family-board-mode[data-family-tab="map"] .map-card{display:block!important}
      body.family-board-mode[data-family-tab="map"] #map{display:block!important;height:min(62vh,610px);min-height:330px}
      body.family-board-mode[data-family-tab="map"] #port-knowledge-card{display:block!important}

      body.family-board-mode[data-family-tab="details"] .map-card,
      body.family-board-mode[data-family-tab="details"] .card.wins,
      body.family-board-mode[data-family-tab="details"] .card.conditions,
      body.family-board-mode[data-family-tab="details"] #fable-activities,
      body.family-board-mode[data-family-tab="details"] #port-knowledge-card{display:none!important}
      body.family-board-mode[data-family-tab="details"] .layout-grid.threecol{display:grid;grid-template-columns:minmax(0,1fr)}
      body.family-board-mode[data-family-tab="details"] .card.radar{display:block!important}

      body.expert-board-mode #family-board-nav,body.expert-board-mode #family-summary{display:none!important}
      body.family-board-mode .hdr-tools{min-width:0}

      @media(max-width:900px){
        body{padding:calc(14px + env(safe-area-inset-top)) 12px 18px}
        .app-header{align-items:flex-start;gap:10px}.app-header h1{font-size:1.25rem;width:100%;white-space:normal}
        .hdr-tools{width:100%;overflow-x:auto;padding-bottom:3px;gap:7px;scrollbar-width:none}.hdr-tools::-webkit-scrollbar{display:none}
        .hdr-tools>*{flex:0 0 auto}#gen{display:none}
        .family-board-nav{margin-left:-2px;margin-right:-2px;top:4px}
        .family-summary{padding:14px}.family-summary-main{grid-template-columns:1fr}.family-summary-actions{justify-content:flex-start;max-width:none}
        .family-kpis{grid-template-columns:1fr 1fr}.family-kpi:last-child{grid-column:1/-1}
        body.family-board-mode[data-family-tab="today"] .layout-grid.threecol{grid-template-columns:1fr}
        body.family-board-mode[data-family-tab="map"] #map{height:48dvh;min-height:330px}
        .activity-grid{grid-template-columns:1fr!important}
        .family-days{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.family-day{flex:0 0 min(82vw,330px);scroll-snap-align:start}
      }
      @media(max-width:520px){
        .family-tab{padding:8px 3px;font-size:.81rem;min-height:44px}.family-tab [aria-hidden]{display:none}
        .family-board-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px}.family-tab{min-width:0;justify-content:center;white-space:normal}
        .family-summary-actions{display:grid;grid-template-columns:1fr 1fr;width:100%}.family-action{width:100%}
        .family-kpis{grid-template-columns:1fr}.family-kpi:last-child{grid-column:auto}
        .card{padding:13px;border-radius:12px}.window-line{padding:10px}.window-line .title{font-size:1rem;flex-wrap:wrap}
      }
    `;
    document.head.appendChild(style);
  }

  function formatDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(iso || '—');
    return date.toLocaleString(lang() === 'en' ? 'en-GB' : 'fr-FR', {
      timeZone:TUNIS_TZ, weekday:'short', day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false,
    });
  }

  function formatTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleTimeString(lang() === 'en' ? 'en-GB' : 'fr-FR', {
      timeZone:TUNIS_TZ, hour:'2-digit', minute:'2-digit', hour12:false,
    });
  }

  function tunisDateKey(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone:TUNIS_TZ, year:'numeric', month:'2-digit', day:'2-digit',
    }).formatToParts(date).reduce((result, part) => ({...result, [part.type]:part.value}), {});
    return `${parts.year}-${parts.month}-${parts.day}`;
  }

  function offsetDateKey(key, offset) {
    const [year, month, day] = key.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + offset, 12));
    return date.toISOString().slice(0, 10);
  }

  function dateLabel(key, index) {
    const c = copy();
    if (index === 0) return c.todayLabel;
    if (index === 1) return c.tomorrowLabel;
    return new Date(`${key}T12:00:00Z`).toLocaleDateString(lang() === 'en' ? 'en-GB' : 'fr-FR', {
      weekday:'long', timeZone:'UTC',
    });
  }

  function shortDate(key) {
    return new Date(`${key}T12:00:00Z`).toLocaleDateString(lang() === 'en' ? 'en-GB' : 'fr-FR', {
      day:'2-digit', month:'short', timeZone:'UTC',
    });
  }

  function displayedNavigationWindows(key, data) {
    return window.FABLENavigationWindows?.getDisplayedNavigationWindows(key, data) || [];
  }

  const navigationContext = () => window.FABLENavigationContext?.get?.() || {
    day:'', port:'', window:null,
  };
  function rowMatchesWindow(row, selected = navigationContext().window) {
    if (!row || !selected) return false;
    return (row.destination?.dest_slug || '') === selected.slug
      && (row.windowItem?.start || '') === selected.start
      && (row.windowItem?.end || '') === selected.end
      && String(row.windowItem?.direction || '') === String(selected.direction || '');
  }

  function restoreMapSelection() {
    const context = navigationContext();
    if (context.window) {
      window.FABLEMapUI?.openWindow?.({
        file:context.window.slug,
        start:context.window.start,
        end:context.window.end,
        direction:context.window.direction || '',
      });
    } else if (context.port) {
      window.FABLEMapUI?.open?.(context.port);
    } else {
      window.FABLEMapUI?.invalidate?.();
    }
  }

  /* Cette vue ne lisait que les fenetres de categorie `family`. Un long trajet
     place hors des heures familiales lui etait donc invisible : la journee
     affichait « 0 creneaux long trajet » pendant que la Vue Simple en annoncait
     quatre pour la meme date. Les compteurs lisent maintenant le meme jeu de
     categories que la Vue Simple ; la liste des choix, elle, reste familiale. */
  function dayBreakdown(key, data) {
    const rows = window.FABLENavigationWindows?.getNavigationWindowsForDay?.(
      key, data, {categories: ['family', 'off_hours', 'watch']},
    ) || [];
    return window.FABLENavigationWindows?.navigationWindowBreakdown?.(rows)
      || {family: 0, offHours: 0, watch: 0, longTrip: 0, total: 0};
  }

  function isLongTrip(row) {
    return window.FABLENavigationWindows?.isLongTripNavigationWindow(row) || false;
  }

  function routeText(row) {
    const item = row.windowItem;
    return `${item.origin_name || '—'} → ${item.destination_name || row.destination.dest_name || '—'}`;
  }

  function renderThreeDayPlanning(container, windows) {
    const c = copy();
    const firstKey = tunisDateKey(new Date());
    const keys = [0, 1, 2].map((offset) => offsetDateKey(firstKey, offset));
    const rows = keys.flatMap((key) => displayedNavigationWindows(key, windows).map((row) => ({
      ...row,
      tripMode:row.windowItem.trip_mode || row.destination.trip_mode || '',
      dateKey:key,
    })));
    const cards = keys.map((key, index) => {
      const displayed = displayedNavigationWindows(key, windows);
      const breakdown = dayBreakdown(key, windows);
      const coastalOptions = displayed.filter((row) => !isLongTrip(row));
      const tripOptions = displayed.filter(isLongTrip);
      const strict = coastalOptions.filter((row) => (row.windowItem.family_tier || row.destination.family_tier) !== 'prudent');
      const prudent = coastalOptions.filter((row) => (row.windowItem.family_tier || row.destination.family_tier) === 'prudent');
      const tone = strict.length ? 'good' : prudent.length ? 'prudent' : '';
      const stateLabel = strict.length ? c.strict : prudent.length ? c.prudent : breakdown.longTrip ? 'TRAVEL' : 'NO-GO';
      const choices = [...strict, ...prudent].slice(0, 2).map((row) => {
        const tier = (row.windowItem.family_tier || row.destination.family_tier) === 'prudent' ? c.prudent : c.strict;
        const quality = lang() === 'en' ? row.windowItem.confidence :
          {high:'Élevée',medium:'Moyenne',low:'Limitée'}[String(row.windowItem.confidence).toLowerCase()];
        return `<div class="family-day-option"><b>${esc(row.destination.dest_name || row.destination.dest_slug)}</b><small>${esc(formatTime(row.windowItem.start))}–${esc(formatTime(row.windowItem.end))} · ${esc(tier)} · ${esc(quality || '—')}</small></div>`;
      }).join('');
      const tripChoices = tripOptions.slice(0, choices ? 1 : 2).map((row) => `<div class="family-day-option"><b>🧭 ${esc(routeText(row))}</b><small>${esc(formatTime(row.windowItem.start))}–${esc(formatTime(row.windowItem.end))} · ${esc(row.windowItem.direction === 'return' ? c.return : c.outbound)}</small></div>`).join('');
      const empty = !choices && !tripChoices ? `<div class="family-day-empty">${esc(c.noWindow)}</div>` : '';
      return `<article class="family-day ${tone}"><div class="family-day-head"><div><div class="family-day-title">${esc(dateLabel(key, index))}</div><div class="family-day-date">${esc(shortDate(key))}</div></div><span class="family-day-state">${esc(stateLabel)}</span></div>${choices}${tripChoices}${empty}<div class="family-day-count"><span data-nav-family-count="${esc(key)}">${breakdown.family}</span> ${esc(c.familyOptions)} · <span data-nav-long-count="${esc(key)}">${breakdown.longTrip}</span> ${esc(c.travelOptions)}${breakdown.offHours ? ` · <span data-nav-offhours-count="${esc(key)}">${breakdown.offHours}</span> ${esc(c.offHoursSlots)}` : ''}</div></article>`;
    }).join('');

    const groupedTrips = new Map();
    rows.filter((row) => row.tripMode === 'one_way_multi_day').forEach((row) => {
      const key = row.destination.dest_slug || row.destination.dest_name;
      const group = groupedTrips.get(key) || {destination:row.destination, outbound:[], returns:[]};
      (row.windowItem.direction === 'return' ? group.returns : group.outbound).push(row);
      groupedTrips.set(key, group);
    });
    const tripCards = [...groupedTrips.values()].map((group) => {
      const outbound = group.outbound[0] || null;
      const outboundEnd = outbound ? new Date(outbound.windowItem.end) : null;
      const returnRow = group.returns.find((row) => !outboundEnd || new Date(row.windowItem.start) >= outboundEnd) || group.returns[0] || null;
      const outText = outbound ? `${routeText(outbound)} · ${formatDateTime(outbound.windowItem.start)}–${formatTime(outbound.windowItem.end)}` : c.noWindow;
      const returnText = returnRow ? `${routeText(returnRow)} · ${formatDateTime(returnRow.windowItem.start)}–${formatTime(returnRow.windowItem.end)}` : c.returnMissing;
      return `<article class="trip-plan"><h4>🧭 ${esc(group.destination.dest_name || group.destination.dest_slug)}</h4><div class="trip-leg"><b>${esc(c.outbound)}</b> ${esc(outText)}</div><div class="trip-leg ${returnRow ? '' : 'missing'}"><b>${esc(c.return)}</b> ${esc(returnText)}</div></article>`;
    }).join('');

    const planning = document.createElement('section');
    planning.className = 'family-planning';
    planning.innerHTML = `<div class="family-planning-head"><h3>📅 ${esc(c.planningHorizon)}</h3><span class="family-planning-note">72 h</span></div><div class="family-days">${cards}</div>${tripCards ? `<div class="trip-planner"><div class="family-planning-head"><h3>🧭 ${esc(c.travelPlanner)}</h3></div><div class="trip-planner-grid">${tripCards}</div></div>` : ''}`;
    container.appendChild(planning);
  }

  function bestBlocker(data) {
    const candidates = (data?.windows || [])
      .filter((destination) => !(destination?.windows || []).length && destination?.diagnostics)
      .map((destination) => {
        const near = destination.diagnostics.near_miss || {};
        const required = Number(near.required_hours || destination.required_hours || 0);
        const validated = Number(near.validated_hours || 0);
        return { destination, score: required > 0 ? validated / required : 0 };
      })
      .sort((a, b) => b.score - a.score);
    return candidates[0]?.destination || null;
  }

  function renderTabs() {
    const c = copy();
    const nav = document.getElementById('family-board-nav');
    if (!nav) return;
    const labels = {
      today: ['☀️', c.today, c.today], activities: ['🌊', c.activities, c.activities],
      map: ['🗺️', c.map, c.map], details: ['⚙️', c.details, c.details],
    };
    nav.querySelectorAll('[data-family-tab]').forEach((button) => {
      const values = labels[button.dataset.familyTab];
      button.innerHTML = `<span aria-hidden="true">${values[0]}</span><span class="family-tab-label">${esc(values[1])}</span>`;
      button.dataset.short = values[2];
      button.setAttribute('aria-label', values[2]);
    });
  }

  function setTab(tab, persist = true) {
    const next = VALID_TABS.has(tab) ? tab : 'today';
    document.body.dataset.familyTab = next;
    if (persist) localStorage.setItem(TAB_KEY, next);
    document.querySelectorAll('#family-board-nav button[data-family-tab]').forEach((button) => {
      const active = button.dataset.familyTab === next;
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.tabIndex = active ? 0 : -1;
    });
    const panel = document.getElementById('dashboard-content');
    panel?.setAttribute('role', 'tabpanel');
    panel?.setAttribute('aria-labelledby', 'family-tab-' + next);
    if (next === 'map') setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      restoreMapSelection();
    }, 100);
  }

  function setMode(mode, persist = true) {
    const panel = document.getElementById('dashboard-content');
    panel?.removeAttribute('role');
    panel?.removeAttribute('aria-labelledby');
    if (mode === 'simple') {
      document.body.classList.remove('family-board-mode', 'expert-board-mode', 'simplified-view');
      return;
    }
    const next = mode === 'expert' ? 'expert' : 'family';
    document.body.classList.toggle('family-board-mode', next === 'family');
    document.body.classList.toggle('expert-board-mode', next === 'expert');
    document.body.classList.remove('simplified-view');
    if (persist) localStorage.setItem(MODE_KEY, next);
    const button = document.getElementById('viewToggleBtn');
    if (button) {
      const c = copy();
      button.textContent = next === 'family' ? `🧰 ${c.modeExpert}` : `👨‍👩‍👧 ${c.modeFamily}`;
      button.setAttribute('aria-pressed', next === 'expert' ? 'true' : 'false');
    }
    if (next === 'family') setTab(localStorage.getItem(TAB_KEY) || 'today', false);
    else setTimeout(() => window.dispatchEvent(new Event('resize')), 100);
  }

  function findWindowElement(best) {
    if (!best) return null;
    return Array.from(document.querySelectorAll('.window-line')).find((element) => (
      element.dataset.slug === best.destination.dest_slug &&
      element.dataset.start === best.windowItem.start &&
      element.dataset.end === best.windowItem.end &&
      element.dataset.direction === String(best.windowItem.direction || '')
    )) || null;
  }

  function focusBest(openMap) {
    if (!state.best) return;
    const destination = state.best.destination;
    const item = state.best.windowItem;
    window.FABLENavigationContext?.selectWindow?.({
      slug:destination.dest_slug || '',
      start:item.start || '',
      end:item.end || '',
      direction:item.direction || '',
    }, {source:'family-summary'});
    const element = findWindowElement(state.best);
    setTab('today');
    element?.scrollIntoView({behavior:'smooth', block:'center'});
    if (openMap) {
      if (element) element.click();
      else restoreMapSelection();
      setTimeout(() => setTab('map'), 120);
    }
  }

  function renderSummary(windows, recommendations, status, rules = {}) {
    const summary = document.getElementById('family-summary');
    if (!summary) return;
    const c = copy();
    const selectedDay = navigationContext().day
      || window.FABLEDaySelection?.getSelectedDay?.()
      || tunisDateKey(new Date());
    const displayed = displayedNavigationWindows(selectedDay, windows);
    const coastal = displayed.filter((row) => !isLongTrip(row));
    const offshoreCount = displayed.filter(isLongTrip).length;
    coastal.sort((a, b) => {
      const tierA = (a.windowItem.family_tier || a.destination.family_tier) === 'prudent' ? 1 : 0;
      const tierB = (b.windowItem.family_tier || b.destination.family_tier) === 'prudent' ? 1 : 0;
      return tierA - tierB || new Date(a.windowItem.start) - new Date(b.windowItem.start);
    });
    const context = navigationContext();
    state.best = coastal.find((row) => rowMatchesWindow(row, context.window))
      || coastal.find((row) => (row.destination?.dest_slug || '') === context.port)
      || coastal[0]
      || null;
    state.windowCount = coastal.length;
    state.offshoreCount = offshoreCount;
    const generatedAt = windows?.generated_at || status?.generated_at;
    const recommendationCount = Array.isArray(recommendations?.recommendations)
      ? recommendations.recommendations.length : 0;

    if (state.best) {
      const destination = state.best.destination;
      const item = state.best.windowItem;
      const prudent = (item.family_tier || destination.family_tier) === 'prudent';
      const confidence = String(item.confidence || destination.confidence || 'low').toLowerCase();
      const confidenceLabel = lang() === 'en'
        ? ({high:'Very good', medium:'Good', low:'Limited'}[confidence] || 'Not assessed')
        : ({high:'Très bonne', medium:'Bonne', low:'Limitée'}[confidence] || 'Non évaluée');
      const caution = prudent
        ? (lang() === 'en' ? item.caution_en : item.caution_fr) || c.reduced
        : `${formatDateTime(item.start)} → ${formatDateTime(item.end)}`;
      summary.innerHTML = `
        <div class="family-summary-main">
          <div>
            <div class="family-eyebrow">${esc(c.nextGo)}</div>
            <h2>${esc(destination.dest_name || destination.dest_slug || '—')}</h2>
            <div class="family-summary-text">${esc(caution)}</div>
          </div>
          <div class="family-summary-actions">
            <span class="family-badge ${prudent ? 'prudent' : ''}">${esc(prudent ? c.prudent : c.strict)}</span>
            <button class="family-action primary" data-family-action="window">${esc(c.seeWindow)}</button>
            <button class="family-action" data-family-action="map">${esc(c.seeMap)}</button>
            ${recommendationCount ? `<button class="family-action" data-family-action="activities">${esc(c.seeActivities)}</button>` : ''}
          </div>
        </div>
        <div class="family-kpis">
          <div class="family-kpi"><span>${esc(c.options)}</span><strong data-nav-selected-family-count>${coastal.length}</strong></div>
          <div class="family-kpi"><span>${esc(c.confidence)}</span><strong class="family-quality" data-quality-level="${esc(['high','medium'].includes(confidence) ? confidence : 'low')}" aria-label="${esc(c.confidence)} : ${esc(confidenceLabel)}"><span class="quality-bars" aria-hidden="true"><i></i><i></i><i></i></span>${esc(confidenceLabel)}</strong></div>
          <div class="family-kpi"><span>${esc(c.updated)}</span><strong>${esc(generatedAt ? formatDateTime(generatedAt) : '—')}</strong></div>
        </div>
        <div class="family-summary-hint">${esc(c.offshore)} : <span data-nav-selected-long-count>${offshoreCount}</span></div>
        <div class="family-summary-hint">${esc(c.expertHint)}</div>`;
      renderThreeDayPlanning(summary, windows);
      return;
    }

    const blocked = bestBlocker(windows);
    const diagnostics = blocked?.diagnostics || {};
    const reason = lang() === 'en'
      ? diagnostics.summary_en || diagnostics.first_blocker?.reason_en
      : diagnostics.summary_fr || diagnostics.first_blocker?.reason_fr;
    const checkRows = window.FABLEDecisionWidgets?.checksHtml(blocked,rules,lang()) || '';
    summary.innerHTML = `
      <div class="family-summary-main">
        <div>
          <div class="family-eyebrow">${esc(c.waiting)}</div>
          <h2>${esc(c.noGo)}</h2>
          <div class="family-summary-text">${esc(reason || c.noReason)}</div>
        </div>
        <div class="family-summary-actions">
          <span class="family-badge blocked">NO-GO</span>
          <button class="family-action primary" data-family-action="reasons">${esc(c.seeReasons)}</button>
          <button class="family-action" data-family-action="map-tab">${esc(c.seeMap)}</button>
        </div>
      </div>
      <div class="family-kpis">
        <div class="family-kpi"><span>${esc(c.options)}</span><strong data-nav-selected-family-count>0</strong></div>
        <div class="family-kpi"><span>${esc(c.offshore)}</span><strong data-nav-selected-long-count>${offshoreCount}</strong></div>
        <div class="family-kpi"><span>${esc(c.updated)}</span><strong>${esc(generatedAt ? formatDateTime(generatedAt) : '—')}</strong></div>
      </div>
      <div class="family-no-go-panel"><div class="family-no-go-head"><strong>${esc(c.whyNoGo)}</strong><span>${esc(c.blocking)}</span></div>${checkRows}</div>
      <div class="family-summary-hint">${esc(c.expertHint)}</div>`;
    renderThreeDayPlanning(summary, windows);
  }

  async function refreshSummary() {
    try {
      const [windowsResponse, recommendationsResponse, statusResponse, rulesResponse] = await Promise.all([
        (window.FABLEData?.fetch || fetch)('windows.json', {cache:'no-store'}),
        (window.FABLEData?.fetch || fetch)('recommendations.json', {cache:'no-store'}),
        (window.FABLEData?.fetch || fetch)('status.json', {cache:'no-store'}),
        (window.FABLEData?.fetch || fetch)('rules.normalized.json', {cache:'no-store'}),
      ]);
      state.windows = windowsResponse.ok ? await windowsResponse.json() : {};
      state.recommendations = recommendationsResponse.ok ? await recommendationsResponse.json() : {};
      state.status = statusResponse.ok ? await statusResponse.json() : {};
      state.rules = rulesResponse.ok ? await rulesResponse.json() : {};
      window.FABLENavigationContext?.reconcile?.(state.windows, {source:'family-refresh'});
      renderSummary(
        state.windows,
        state.recommendations,
        state.status,
        state.rules
      );
    } catch {
      state.windows = {};
      state.recommendations = {};
      state.status = {};
      renderSummary({}, {}, {}, {});
    }
  }

  function buildUI() {
    installStyles();
    const header = document.querySelector('.app-header');
    const dashboard = document.getElementById('dashboard-content');
    if (!header || !dashboard) return;

    if (!document.getElementById('family-board-nav')) {
      const nav = document.createElement('nav');
      nav.id = 'family-board-nav';
      nav.className = 'family-board-nav';
      nav.setAttribute('aria-label', 'Fable');
      nav.setAttribute('role', 'tablist');
      nav.addEventListener('keydown', event => {
        const tabs = [...nav.querySelectorAll('button')];
        const i = tabs.indexOf(event.target);
        if (i < 0) return;
        const step = document.documentElement.dir === 'rtl' ? -1 : 1;
        const n = {Home:0, End:tabs.length-1, ArrowLeft:i-step, ArrowRight:i+step}[event.key];
        if (n == null) return;
        event.preventDefault();
        const tab = tabs[(n + tabs.length) % tabs.length];
        tab.click();
        tab.focus();
      });
      ['today', 'activities', 'map', 'details'].forEach((tab) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'family-tab';
        button.dataset.familyTab = tab;
        button.id = 'family-tab-' + tab;
        button.setAttribute('aria-controls', 'dashboard-content');
        button.setAttribute('role', 'tab');
        nav.appendChild(button);
      });
      header.insertAdjacentElement('afterend', nav);
      nav.addEventListener('click', (event) => {
        const button = event.target.closest('[data-family-tab]');
        if (button) setTab(button.dataset.familyTab);
      });
    }

    if (!document.getElementById('family-summary')) {
      const summary = document.createElement('section');
      summary.id = 'family-summary';
      summary.className = 'family-summary';
      summary.setAttribute('aria-live', 'polite');
      dashboard.insertAdjacentElement('beforebegin', summary);
      summary.addEventListener('click', (event) => {
        const action = event.target.closest('[data-family-action]')?.dataset.familyAction;
        if (action === 'window') focusBest(false);
        if (action === 'map') focusBest(true);
        if (action === 'activities') setTab('activities');
        if (action === 'map-tab') setTab('map');
        if (action === 'reasons') {
          setTab('today');
          setTimeout(() => (document.querySelector('.family-no-go-panel') || document.querySelector('.card.conditions'))?.scrollIntoView({behavior:'smooth'}), 80);
        }
      });
    }

    const modeButton = document.getElementById('viewToggleBtn');
    if (modeButton && !modeButton.dataset.familyViewBound) {
      modeButton.dataset.familyViewBound = '1';
      modeButton.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        const current = document.body.classList.contains('family-board-mode') ? 'family' : 'expert';
        setMode(current === 'family' ? 'expert' : 'family');
      }, true);
    }

    document.getElementById('langToggle')?.addEventListener('click', () => {
      setTimeout(() => { renderTabs(); setMode(localStorage.getItem(MODE_KEY) || 'family', false); refreshSummary(); }, 0);
    });

    renderTabs();
    setMode(localStorage.getItem(MODE_KEY) || 'family', false);
    setTab(localStorage.getItem(TAB_KEY) || 'today', false);
    refreshSummary();
    // The module-based collector finishes its first network refresh after
    // DOMContentLoaded. Refresh immediately when that data reaches the legacy
    // board instead of leaving the Family View empty for up to ten minutes.
    document.addEventListener('fable:dashboard-updated', refreshSummary);
    window.addEventListener('fable:navigation-context-changed', (event) => {
      const changes = event.detail?.changes || [];
      if (!changes.some((key) => ['day', 'port', 'window'].includes(key))) return;
      if (state.windows) {
        renderSummary(state.windows, state.recommendations || {}, state.status || {}, state.rules);
      }
      if (document.body.dataset.familyTab === 'map' && changes.some((key) => ['port', 'window'].includes(key))) {
        setTimeout(restoreMapSelection, 0);
      }
    });
    setInterval(refreshSummary, 10 * 60 * 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUI, {once:true});
  else buildUI();
})();
