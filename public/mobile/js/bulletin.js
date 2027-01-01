import { navigationVerdictForDay } from '../../js/navigation-verdicts.js';
import { tunisNavigationDateKey } from '../../js/navigation-windows.js';
import { hourLabel, dayShort, firstReasonText } from './format.js';

const hour = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Africa/Tunis', hour: '2-digit', hourCycle: 'h23',
});

export function currentIndex(rows, now = new Date()) {
  const key = tunisNavigationDateKey(now) + 'T' + hour.formatToParts(now).find(part => part.type === 'hour').value + ':00';
  return rows.findIndex(row => row.time.slice(0, 16) === key);
}

export function period(item) {
  const stamp = t => dayShort(t) + ' à ' + hourLabel(t);
  return stamp(item.start) + ' – ' + stamp(item.end);
}

// The hourly assessment describes local conditions, never a departure permit.
export function bulletin(spot, catalog, rows, range, now = new Date()) {
  const today = tunisNavigationDateKey(now);
  const selectedDay = range === 'all' ? today : range;
  if (selectedDay < today) {
    return {state:'PAST', title:'Journée terminée', detail:['Données passées · aucun départ à prévoir.'], selectedDay};
  }
  const current = rows[currentIndex(rows, now)];
  const engine = spot.engine;
  const result = navigationVerdictForDay({
    windows: Array.isArray(engine?.windows) ? {windows:[engine]} : null,
    status: catalog.status, rules: catalog.rules, selectedDay, now,
  });
  const titles = {
    GO_FAMILY: 'Créneau famille', GO_PRUDENT: 'Créneau famille avec prudence',
    WATCH: 'À surveiller · départ non confirmé',
    OFF_HOURS: 'Hors horaires familiaux',
    TRAVEL_ONLY: 'Trajet simple · retour à vérifier séparément',
    NO_GO: 'Aucun départ famille validé', STALE: 'Données périmées',
    NO_DATA: 'Décision de trajet indisponible',
  };
  const w = result.window;
  const detail = [];
  if (w) {
    detail.push(period(w));
    if (result.state === 'TRAVEL_ONLY') {
      const direction = result.row?.windowItem?.direction;
      if (direction === 'return') detail.push('Sens retour');
      if (direction === 'outbound') detail.push('Sens aller');
    }
    if (result.state === 'OFF_HOURS') detail.push('Ce créneau est exclu des sorties en famille.');
    const confidence = {high:'élevée', medium:'moyenne', low:'limitée'}[String(w.confidence).toLowerCase()];
    if (confidence) detail.push('Qualité du créneau ' + confidence);
  } else if (result.state === 'NO_DATA') {
    detail.push('Prévisions horaires indicatives uniquement.');
  } else if (result.state === 'NO_GO') {
    const diagnostic = engine.daily_diagnostics?.[selectedDay];
    const reason = diagnostic?.first_blocker?.reason_fr || diagnostic?.summary_fr;
    if (reason) detail.push(reason);
    if (result.late_rows.length) detail.push('Durée restante insuffisante.');
  }
  if (selectedDay === today) {
    if (!current) detail.push('Conditions de l’heure en cours indisponibles.');
    else if (current.reasons?.length) {
      detail.push('À ' + hourLabel(current.time) + ', ' + firstReasonText(current.reasons, current.metrics) + '.');
    }
  }
  if (range === 'all' && result.state === 'NO_GO') {
    const dates = [...new Set(rows.map(row => row.day))].filter(date => date > today).sort();
    for (const day of dates) {
      const next = navigationVerdictForDay({
        windows: {windows:[engine]}, status: catalog.status, rules: catalog.rules, selectedDay:day, now,
      });
      if (!next.window) continue;
      detail.push(titles[next.state] + ' · ' + period(next.window));
      break;
    }
  }
  return {state: result.state, title: titles[result.state], detail, selectedDay};
}
