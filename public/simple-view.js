/* FABLE Simple View — isolated, mobile-first decision prototype. */
(function () {
  const MODE_KEY = 'fable_board_mode';
  const SIMPLE_DEFAULT_KEY = 'fable_simple_default_v1';
  const SIMPLE_MODE = 'simple';
  const TUNIS_TZ = 'Africa/Tunis';
  const state = {
    windows: null,
    status: null,
    rules: {},
    forecast: {},
    assessment: [],
    forecastRequest: 0,
    recommendations: {},
    activeDay: 0,
    loading: true,
    error: '',
    verdictModule: null,
  };

  const esc = (value) => String(value ?? '').replace(
    /[&<>"']/g,
    (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])
  );
  const lang = () => {
    const value = (localStorage.getItem('lang') || document.documentElement.lang || 'fr').toLowerCase();
    return value.startsWith('ar') ? 'ar' : value.startsWith('en') ? 'en' : 'fr';
  };
  const copy = () => lang() === 'ar' ? {
    enter:'الوضع المبسّط', exit:'وضع العائلة', decision:'القرار', possible:'يمكن الخروج',
    prudent:'خروج بحذر', watch:'تحت المراقبة', watchDetail:'الظروف قريبة من حدود العائلة. هذه ليست موافقة للخروج، ويجب التحقق من النشرة البحرية قبل القرار.', blocked:'لا يُنصح بالخروج', conditions:'ظروف غير ملائمة',
    why:'لماذا لا يُنصح بالخروج؟', whyNoGo:'لماذا لا يُنصح بالخروج؟', blocking:'مانع', primaryCause:'السبب الرئيسي', hide:'إخفاء الأسباب', route:'فتح الخريطة', forecastQuality:'جودة التوقعات', options:'الخيارات',
    updated:'آخر تحديث', days:'3 أيام', today:'اليوم', tomorrow:'غداً', noWindow:'لا توجد نافذة مؤكدة',
    details:'التفاصيل', map:'الخريطة', more:'المزيد', good:'مناسب', cautious:'بحذر', noGo:'غير مناسب',
    next:'أفضل نافذة عائلية', planning:'نظرة على ثلاثة أيام', fresh:'بيانات حديثة', unavailable:'غير متاح',
    timeline:'التوقعات حسب الساعة', trends:'الظروف أثناء النافذة', wind:'الرياح', wave:'الأمواج', returnBy:'العودة قبل',
    weather:'الطقس', temperature:'الحرارة', feelsLike:'المحسوسة حتى', uv:'الأشعة فوق البنفسجية', humidity:'الرطوبة', sky:'السماء', rain:'الأمطار', visibility:'أدنى رؤية', cloud:'السحب',
    clear:'صافية', partlyCloudy:'قليلة السحب', cloudy:'غائمة', fog:'ضباب', showers:'أمطار أو زخات', storm:'عاصفة رعدية', uvLow:'منخفض', uvModerate:'متوسط', uvHigh:'مرتفع', uvVeryHigh:'مرتفع جداً',
    loading:'جارٍ تحميل التوقعات…', missing:'التوقعات غير متاحة', stale:'البيانات قديمة — تحقّق من النشرة البحرية الرسمية.',
    threshold:'حد العائلة', from:'من', to:'إلى', stable:'مستقر', rising:'في ارتفاع', falling:'في انخفاض', trySimple:'جرّب الوضع المبسّط',
    activities:'أنشطة مقترحة', noActivities:'لا توجد أنشطة متوافقة مع نافذة عائلية مؤكدة.', noActivitiesOffHours:'لا توجد أنشطة ملائمة خلال هذه الفترة خارج الأوقات العائلية.', noActivitiesWatch:'لا نقترح نشاطاً ما دام هذا التوقيت يحتاج إلى تحقق.', activityNote:'ضمن نافذة Family GO المحددة', activityNoteOffHours:'فترة طقس ملائمة خارج الأوقات العائلية', activityNoteWatch:'هذا التوقيت يتطلب التحقق قبل المغادرة', activityPrimary:'اختيار اليوم', activitySecondary:'إضافة', activityWhy:'لماذا هذا الاختيار؟',
    marineMissing:'بيانات الأمواج غير متاحة — بعض الوجهات غير مؤكدة.',
    offHours:'نافذة خارج الأوقات العائلية متاحة', offHoursDetail:'لا توجد نافذة عائلية كاملة في هذا اليوم، لكن توجد فترة طقس ملائمة خارج الأوقات العائلية.',
    travelOnly:'فترة سفر بحري طويلة متاحة', travelOnlyDetail:'هذه نافذة ملاحة لمسافة طويلة وليست موافقة على خرجة عائلية محلية.',
    staleTitle:'بيانات قديمة — لا تخرج اعتماداً عليها', noDataTitle:'بيانات الملاحة غير متاحة',
    windows:'نوافذ الملاحة', viewWindows:'عرض النوافذ', horizon:'أفق 72 ساعة', offHoursSlot:'خارج الأوقات', longTripSlot:'رحلة طويلة',
    qualityHigh:'مرتفعة', qualityMedium:'متوسطة', qualityLimited:'محدودة', qualityUnassessed:'غير مقيّمة', outbound:'ذهاب', return:'عودة', departure:'المغادرة', arrival:'الوصول', beta:'تجريبي', review:'تحقق مطلوب', routeWind:'الرياح على المسار',
    duration:'المدة المتاحة', required:'المدة الدنيا', remaining:'الوقت المتبقي', inProgress:'قيد التنفيذ', fullDurationUnavailable:'لم يعد من الممكن إكمال مدة الخروج العائلية كاملة', showOnMap:'عرض المسار على الخريطة', modelsAgree:'نماذج الطقس متوافقة', transit:'مدة العبور', assumedSpeed:'سرعة القارب (تقديرية)', timeOnZone:'الوقت المستهدف في المنطقة', localDeparture:'خروج محلي من الميناء', conditionsMenu:'الظروف الجوية', activitiesMenu:'الأنشطة المقترحة', familyMenu:'الانتقال إلى وضع العائلة',
  } : lang() === 'en' ? {
    enter:'Simple View', exit:'Family View', decision:'Decision', possible:'OUTING POSSIBLE',
    prudent:'CAUTIOUS OUTING', watch:'WATCH', watchDetail:'Conditions are close to Family limits. This is not a GO; check the marine forecast before deciding.', blocked:'OUTING NOT ADVISED', conditions:'Unfavourable conditions',
    why:'Why NO-GO?', whyNoGo:'Why NO-GO', blocking:'Blocking', primaryCause:'Primary cause', hide:'Hide reasons', route:'Open map', forecastQuality:'Forecast quality', options:'Options',
    updated:'Updated', days:'3 days', today:'Today', tomorrow:'Tomorrow', noWindow:'No validated window',
    details:'Details', map:'Map', more:'More', good:'Good', cautious:'Cautious', noGo:'NO-GO',
    next:'Best family window', planning:'Three-day overview', fresh:'Fresh data', unavailable:'Unavailable',
    timeline:'Hourly outlook', trends:'Conditions during the window', wind:'Wind', wave:'Wave', returnBy:'Return by',
    weather:'Weather', temperature:'Temperature', feelsLike:'Feels like up to', uv:'UV index', humidity:'Humidity', sky:'Sky', rain:'Rain', visibility:'Minimum visibility', cloud:'Cloud',
    clear:'Clear', partlyCloudy:'Partly cloudy', cloudy:'Cloudy', fog:'Fog', showers:'Rain or showers', storm:'Thunderstorm', uvLow:'Low', uvModerate:'Moderate', uvHigh:'High', uvVeryHigh:'Very high',
    loading:'Loading forecast…', missing:'Forecast unavailable', stale:'Data is out of date — check the official marine bulletin.',
    threshold:'Family limit', from:'from', to:'to', stable:'stable', rising:'rising', falling:'falling', trySimple:'Try Simple View',
    activities:'Suggested activities', noActivities:'No compatible activity in a validated Family window.', noActivitiesOffHours:'No compatible activity during this out-of-hours weather slot.', noActivitiesWatch:'No activity is proposed while this slot still requires a check.', activityNote:'Inside the selected Family GO window', activityNoteOffHours:'Favourable weather slot outside family hours', activityNoteWatch:'This slot must be checked before departure', activityPrimary:'Today’s pick', activitySecondary:'To combine', activityWhy:'Why this choice?',
    marineMissing:'Wave data unavailable — some destinations are not confirmed.',
    offHours:'Out-of-hours window available', offHoursDetail:'There is no complete family window on this day, but favourable weather exists outside family hours.',
    travelOnly:'Long-distance navigation slot available', travelOnlyDetail:'This is a long-distance navigation window, not a local family-outing approval.',
    staleTitle:'Stale data — do not depart on this basis', noDataTitle:'Navigation data unavailable',
    windows:'Navigation windows', viewWindows:'View windows', horizon:'72-hour horizon', offHoursSlot:'Out of hours', longTripSlot:'Long trip',
    qualityHigh:'High', qualityMedium:'Medium', qualityLimited:'Limited', qualityUnassessed:'Not assessed', outbound:'Outbound', return:'Return', departure:'Departure', arrival:'Arrival', beta:'Beta', review:'Review required', routeWind:'Wind along the route',
    duration:'Available duration', required:'Minimum duration', remaining:'Time remaining', inProgress:'In progress', fullDurationUnavailable:'The complete family-outing duration can no longer be completed', showOnMap:'Show route on map', modelsAgree:'weather models agree', transit:'Transit time', assumedSpeed:'Boat speed (assumed)', timeOnZone:'Target time on zone', localDeparture:'Local departure from port', conditionsMenu:'Weather conditions', activitiesMenu:'Suggested activities', familyMenu:'Switch to Family View',
  } : {
    enter:'Vue Simple', exit:'Vue Famille', decision:'Décision', possible:'Sortie possible',
    prudent:'Sortie prudente', watch:'À SURVEILLER', watchDetail:'Conditions proches des seuils Family. Ce créneau n’est pas un GO : vérifiez la météo marine avant de décider.', blocked:'Sortie déconseillée', conditions:'Conditions défavorables',
    why:'Voir les contrôles', whyNoGo:'Pourquoi NO-GO', blocking:'Bloquant', primaryCause:'Cause principale', hide:'Masquer les raisons', route:'Ouvrir la carte', forecastQuality:'Qualité des prévisions', options:'Options',
    updated:'Mise à jour', days:'3 jours', today:'Aujourd’hui', tomorrow:'Demain', noWindow:'Aucune fenêtre validée',
    details:'Détails', map:'Carte', more:'Plus', good:'Bonne', cautious:'Prudente', noGo:'NO-GO',
    next:'Meilleure fenêtre familiale', planning:'Aperçu sur trois jours', fresh:'Données fraîches', unavailable:'Indisponible',
    timeline:'Frise horaire', trends:'Conditions pendant la fenêtre', wind:'Vent', wave:'Houle', returnBy:'Retour avant',
    weather:'Météo', temperature:'Température', feelsLike:'Ressenti jusqu’à', uv:'Indice UV', humidity:'Humidité', sky:'Ciel', rain:'Pluie', visibility:'Visibilité minimale', cloud:'Nuages',
    clear:'Dégagé', partlyCloudy:'Peu nuageux', cloudy:'Couvert', fog:'Brume ou brouillard', showers:'Pluie ou averses', storm:'Orage', uvLow:'Faible', uvModerate:'Modéré', uvHigh:'Élevé', uvVeryHigh:'Très élevé',
    loading:'Chargement des prévisions…', missing:'Prévisions indisponibles', stale:'Données périmées — vérifiez le bulletin maritime officiel.',
    threshold:'Limite famille', from:'de', to:'à', stable:'stable', rising:'en hausse', falling:'en baisse', trySimple:'Essayer la Vue Simple',
    activities:'Activités conseillées', noActivities:'Aucune activité compatible dans une fenêtre Famille validée.', noActivitiesOffHours:'Aucune activité compatible pendant ce créneau hors horaires.', noActivitiesWatch:'Aucune activité proposée tant que ce créneau nécessite une vérification.', activityNote:'Dans la fenêtre Family GO sélectionnée', activityNoteOffHours:'Créneau météo favorable hors horaires familiaux', activityNoteWatch:'Créneau à vérifier avant le départ', activityPrimary:'Choix du jour', activitySecondary:'En complément', activityWhy:'Pourquoi ce choix ?',
    marineMissing:'Données de vagues indisponibles — certaines destinations ne sont pas confirmées.',
    offHours:'Fenêtre hors horaires disponible', offHoursDetail:'Aucune fenêtre familiale complète ce jour, mais un créneau météo favorable existe hors horaires familiaux.',
    travelOnly:'Créneau de navigation longue distance', travelOnlyDetail:'Ce créneau concerne une navigation longue distance, pas une validation de sortie familiale locale.',
    staleTitle:'Données périmées — ne pas partir sur cette base', noDataTitle:'Données de navigation indisponibles',
    windows:'Fenêtres de navigation', viewWindows:'Voir les fenêtres', horizon:'Horizon 72 h', offHoursSlot:'Hors horaires', longTripSlot:'Long trajet',
    qualityHigh:'Élevée', qualityMedium:'Moyenne', qualityLimited:'Limitée', qualityUnassessed:'Non évaluée', outbound:'Aller', return:'Retour', departure:'Départ', arrival:'Arrivée', beta:'Bêta', review:'Vérification requise', routeWind:'Vent sur le trajet',
    duration:'Durée disponible', required:'Durée minimale', remaining:'Temps restant', inProgress:'En cours', fullDurationUnavailable:'La durée familiale complète n’est plus réalisable', showOnMap:'Voir le trajet sur la carte', modelsAgree:'modèles météo d’accord', transit:'Temps de trajet', assumedSpeed:'Vitesse bateau (hyp.)', timeOnZone:'Fenêtre cible sur zone', localDeparture:'Sortie locale depuis le port', conditionsMenu:'Conditions météo', activitiesMenu:'Activités conseillées', familyMenu:'Passer en Vue Famille',
  };

  function installStyles() {
    if (document.getElementById('fable-simple-view-styles')) return;
    const style = document.createElement('style');
    style.id = 'fable-simple-view-styles';
    style.textContent = `
      #simple-view{display:none}
      .simple-entry{white-space:nowrap}
      body.simple-board-mode{padding-bottom:86px}
      body.simple-board-mode #simple-view{display:block}
      body.simple-board-mode #family-board-nav,body.simple-board-mode #family-summary,
      body.simple-board-mode #family-verdict-hero,body.simple-board-mode #family-planning-host,
      body.simple-board-mode #dashboard-content,body.simple-board-mode footer{display:none!important}
      body.simple-board-mode #viewToggleBtn,body.simple-board-mode #simpleViewBtn{display:none!important}
      .simple-shell{max-width:760px;margin:0 auto;padding:4px 0 22px}
      .simple-hero{position:relative;overflow:hidden;padding:22px;border:1px solid var(--br);border-radius:24px;background:linear-gradient(145deg,color-mix(in srgb,var(--ok) 18%,var(--card)),var(--card) 62%);box-shadow:var(--shadow)}
      .simple-hero.prudent{background:linear-gradient(145deg,color-mix(in srgb,var(--warn) 19%,var(--card)),var(--card) 62%)}
      .simple-hero.watch{background:linear-gradient(145deg,color-mix(in srgb,#f59e0b 20%,var(--card)),var(--card) 62%);border-color:color-mix(in srgb,#f59e0b 58%,var(--br))}
      .simple-hero.off-hours{background:linear-gradient(145deg,color-mix(in srgb,#22d3ee 18%,var(--card)),var(--card) 62%);border-color:color-mix(in srgb,#22d3ee 55%,var(--br))}
      .simple-hero.travel{background:linear-gradient(145deg,color-mix(in srgb,#60a5fa 16%,var(--card)),var(--card) 62%);border-color:color-mix(in srgb,#60a5fa 50%,var(--br))}
      .simple-hero.blocked{background:linear-gradient(145deg,color-mix(in srgb,var(--bad) 13%,var(--card)),var(--card) 62%)}
      .simple-hero-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(180px,.5fr);gap:18px;align-items:center}
      .simple-verdict{display:flex;align-items:center;gap:10px;margin:0 0 4px;font-size:clamp(1.45rem,7vw,2.2rem);line-height:1.08}
      .simple-verdict-icon{display:grid;place-items:center;width:42px;height:42px;flex:0 0 42px;border-radius:14px;background:color-mix(in srgb,var(--ok) 25%,var(--pill-bg))}
      .simple-hero.prudent .simple-verdict-icon{background:color-mix(in srgb,var(--warn) 27%,var(--pill-bg))}
      .simple-hero.watch .simple-verdict-icon{background:color-mix(in srgb,#f59e0b 29%,var(--pill-bg))}
      .simple-hero.off-hours .simple-verdict-icon{background:color-mix(in srgb,#22d3ee 24%,var(--pill-bg))}
      .simple-hero.travel .simple-verdict-icon{background:color-mix(in srgb,#60a5fa 23%,var(--pill-bg))}
      .simple-hero.blocked .simple-verdict-icon{background:color-mix(in srgb,var(--bad) 20%,var(--pill-bg))}
      .simple-destination{margin:13px 0 3px;font-size:1.18rem;font-weight:900}.simple-window{color:var(--muted);font-weight:700}
      .simple-hero-detail{max-width:48ch;margin:10px 0 0;color:var(--muted);font-weight:650;line-height:1.45}
      .simple-confidence{--quality-color:var(--muted);display:grid;align-content:center;justify-items:start;min-height:116px;padding-inline-start:18px;border-inline-start:1px solid var(--br)}
      .simple-confidence[data-quality-level="high"]{--quality-color:var(--ok)}.simple-confidence[data-quality-level="medium"],.simple-confidence[data-quality-level="limited"]{--quality-color:var(--warn)}
      .simple-confidence-label{display:block;max-width:150px;margin-bottom:8px;color:var(--muted);font-size:.82rem;line-height:1.25}
      .quality-value{display:flex;align-items:center;gap:9px;color:var(--quality-color);font-size:.94rem;font-weight:900;line-height:1.2}
      .quality-bars{display:inline-flex;align-items:flex-end;gap:3px;height:18px;color:var(--quality-color)}.quality-bars i{display:block;width:5px;border-radius:2px;background:color-mix(in srgb,currentColor 22%,transparent)}.quality-bars i:nth-child(1){height:7px}.quality-bars i:nth-child(2){height:12px}.quality-bars i:nth-child(3){height:17px}
      [data-quality-level="limited"] .quality-bars i:nth-child(1),[data-quality-level="medium"] .quality-bars i:nth-child(-n+2),[data-quality-level="high"] .quality-bars i{background:currentColor}
      .simple-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:18px}
      .simple-action{min-height:48px;border:1px solid var(--br);border-radius:14px;background:var(--pill-bg);color:var(--fg);font-weight:900;cursor:pointer}
      .simple-action:focus-visible,.simple-day:focus-visible,.simple-nav-action:focus-visible,.simple-entry:focus-visible,.simple-window-card:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
      .simple-action.primary{border-color:transparent;background:var(--accent);color:#041019}
      [data-theme="nautical"] .simple-action.primary{color:#fff}
      .simple-reasons{margin-top:12px;padding:14px;border:1px solid color-mix(in srgb,var(--bad) 45%,var(--br));border-radius:14px;background:color-mix(in srgb,var(--bad) 7%,var(--pill-bg))}
      .simple-reasons[hidden]{display:none}.simple-reasons-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:11px}.simple-reasons-title{font-size:1rem;font-weight:900}.simple-reason-status{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border:1px solid color-mix(in srgb,var(--bad) 52%,var(--br));border-radius:999px;color:var(--bad);font-size:.78rem;font-weight:900}.simple-reason-status::before{content:'×';font-size:1rem;line-height:1}.simple-reason-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start}.simple-reason-mark{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:color-mix(in srgb,var(--bad) 18%,transparent);color:var(--bad);font-size:1.2rem;font-weight:950}.simple-reason-row strong{display:block;font-size:.92rem;line-height:1.45}.simple-reason-row small{display:block;margin-top:6px;color:var(--muted);font-size:.81rem;line-height:1.35}
      .simple-reasons .decision-checks{margin-top:13px;padding-top:12px;border-top:1px solid var(--br)}.simple-reasons .decision-check-head{font-size:.73rem}.simple-reasons .decision-checks-empty{margin:10px 0 0}
      .simple-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:12px 0}
      .simple-metric{min-width:0;padding:12px;border:1px solid var(--br);border-radius:16px;background:var(--card)}
      .simple-metric span{display:block;color:var(--muted);font-size:.72rem}.simple-metric strong{display:block;margin-top:4px;font-size:.95rem;overflow:hidden;text-overflow:ellipsis}
      .simple-panel{margin-top:12px;padding:17px;border:1px solid var(--br);border-radius:20px;background:var(--card);box-shadow:var(--shadow)}
      .simple-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.simple-panel h2{margin:0;font-size:1rem}.simple-panel-note{color:var(--muted);font-size:.76rem}
      .simple-day-context{--selection-color:var(--bad);position:relative;margin-top:4px}.simple-day-context.good{--selection-color:var(--ok)}.simple-day-context.prudent,.simple-day-context.stale{--selection-color:var(--warn)}.simple-day-context.watch{--selection-color:#f59e0b}.simple-day-context.off-hours{--selection-color:#22d3ee}.simple-day-context.travel{--selection-color:#60a5fa}.simple-day-context.loading,.simple-day-context.unavailable{--selection-color:var(--muted)}
      .simple-day-selector{position:relative;z-index:2;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}.simple-day-selector .simple-panel-head{margin:0 2px 10px}
      .simple-selected-day-content{position:relative;z-index:1;margin-top:14px;padding:12px;border:2px solid var(--selection-color);border-radius:20px;background:color-mix(in srgb,var(--selection-color) 5%,var(--card));box-shadow:var(--shadow)}.simple-selected-day-content>.simple-hero{margin-top:0}
      .simple-days{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      .simple-day{--day-color:var(--bad);position:relative;width:100%;display:flex;flex-direction:column;align-items:stretch;gap:7px;min-width:0;min-height:116px;padding:10px;border:1px solid var(--br);border-top:4px solid var(--day-color);border-radius:15px;background:var(--pill-bg);color:var(--fg);text-align:start;cursor:pointer}
      .simple-day.good{--day-color:var(--ok)}.simple-day.prudent,.simple-day.stale{--day-color:var(--warn)}.simple-day.watch{--day-color:#f59e0b}.simple-day.off-hours{--day-color:#22d3ee}.simple-day.travel{--day-color:#60a5fa}.simple-day.loading,.simple-day.unavailable{--day-color:var(--muted)}
      .simple-day[aria-selected="true"]{z-index:3;border-color:var(--day-color);border-end-start-radius:7px;border-end-end-radius:7px;background:color-mix(in srgb,var(--day-color) 12%,var(--card));box-shadow:0 0 0 2px color-mix(in srgb,var(--day-color) 26%,transparent),var(--shadow)}
      .simple-day[aria-selected="true"]::after{content:'';position:absolute;inset-inline:14px;bottom:-17px;height:17px;border-inline:2px solid var(--day-color);background:color-mix(in srgb,var(--day-color) 5%,var(--card));pointer-events:none}
      .simple-day-heading{display:flex;align-items:baseline;justify-content:space-between;gap:5px;min-width:0}.simple-day-title{font-weight:900;overflow:hidden;text-overflow:ellipsis}.simple-day-calendar{flex:0 0 auto;color:var(--muted);font-size:.64rem}
      .simple-day-state{color:var(--day-color);font-size:.75rem;font-weight:950;line-height:1.15}.simple-day-date{display:block;min-height:2.3em;color:var(--muted);font-size:.68rem;line-height:1.15}
      .simple-day-track{height:7px;margin-top:auto;overflow:hidden;border-radius:999px;background:color-mix(in srgb,var(--muted) 18%,transparent)}
      .simple-day-segment{height:100%;border-radius:inherit;background:var(--day-color)}.simple-day.blocked .simple-day-segment{width:100%!important;background:color-mix(in srgb,var(--bad) 35%,transparent)}
      .simple-data-state{margin:12px 0;padding:12px 14px;border:1px solid var(--br);border-radius:14px;background:var(--pill-bg);font-weight:800}.simple-data-state.stale,.simple-data-state.error{border-color:color-mix(in srgb,var(--warn) 55%,var(--br))}
      .simple-data-state.marine{border-color:color-mix(in srgb,var(--warn) 65%,var(--br));background:color-mix(in srgb,var(--warn) 10%,var(--card))}
      .simple-timeline{display:grid;grid-template-columns:repeat(17,1fr);gap:2px;margin-top:10px}.simple-hour{height:22px;border-radius:5px;background:color-mix(in srgb,var(--bad) 35%,var(--pill-bg))}.simple-hour.good{background:var(--ok)}.simple-hour.prudent{background:var(--warn)}.simple-hour.watch{background:#f59e0b}
      .simple-hour.off-hours{background:#22d3ee}.simple-hour.travel{background:#60a5fa}
      .simple-axis{display:flex;justify-content:space-between;margin-top:5px;color:var(--muted);font-size:.68rem}.simple-legend{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px;color:var(--muted);font-size:.72rem}.simple-key::before{content:'';display:inline-block;width:9px;height:9px;margin-right:5px;border-radius:3px;background:var(--bad)}.simple-key.good::before{background:var(--ok)}.simple-key.prudent::before{background:var(--warn)}
      .simple-key.watch::before{background:#f59e0b}.simple-key.off-hours::before{background:#22d3ee}.simple-key.travel::before{background:#60a5fa}
      .simple-condition-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.simple-condition{min-width:0;padding:14px;border-radius:16px;background:var(--pill-bg)}.simple-condition.return{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:12px}.simple-condition-label{display:block;color:var(--muted);font-size:.76rem}.simple-condition-value{display:block;margin-top:4px;font-size:1.18rem}.simple-condition-range{margin-left:6px;color:var(--muted);font-size:.72rem;font-weight:600}.simple-chart{margin:10px 0 0}.simple-spark{display:block;width:100%;height:88px;overflow:visible}.simple-spark .grid{stroke:color-mix(in srgb,var(--muted) 22%,transparent);stroke-width:1}.simple-spark .safe-zone{fill:color-mix(in srgb,var(--ok) 10%,transparent)}.simple-spark .threshold{stroke:var(--warn);stroke-width:1.5;stroke-dasharray:4 3}.simple-spark .area{fill:color-mix(in srgb,var(--accent) 13%,transparent)}.simple-spark .line{fill:none;stroke:var(--accent);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.simple-spark .point{fill:var(--card);stroke:var(--accent);stroke-width:2;vector-effect:non-scaling-stroke}.simple-condition.wave .simple-spark .area{fill:color-mix(in srgb,var(--ok) 13%,transparent)}.simple-condition.wave .simple-spark .line,.simple-condition.wave .simple-spark .point{stroke:var(--ok)}.simple-chart-axis{display:flex;justify-content:space-between;margin-top:4px;color:var(--muted);font-size:.65rem}.simple-chart-threshold{margin-top:7px;color:var(--muted);font-size:.68rem}.simple-chart-threshold::before{content:'';display:inline-block;width:15px;margin-right:5px;border-top:2px dashed var(--warn);vertical-align:middle}html[dir="rtl"] .simple-chart-threshold::before{margin-right:0;margin-left:5px}
      .simple-weather-grid{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.simple-weather-item{--weather-color:var(--accent);min-width:0;min-height:108px;display:grid;grid-template-columns:42px minmax(0,1fr);grid-template-areas:"icon label" "icon value" "icon detail";align-content:center;align-items:center;column-gap:12px;row-gap:2px;padding:14px 15px;border:1px solid color-mix(in srgb,var(--weather-color) 28%,var(--br));border-inline-start:3px solid var(--weather-color);border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--weather-color) 9%,var(--card)),color-mix(in srgb,var(--card) 62%,var(--pill-bg)));box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 5%,transparent)}.simple-weather-item[data-weather-kind="temperature"]{--weather-color:#fb7185}.simple-weather-item[data-weather-kind="uv"]{--weather-color:#fbbf24}.simple-weather-item[data-weather-kind="sky"]{--weather-color:#38bdf8}.simple-weather-item[data-weather-kind="rain"]{--weather-color:#60a5fa}.simple-weather-icon{grid-area:icon;display:grid;place-items:center;width:42px;height:42px;border:1px solid color-mix(in srgb,var(--weather-color) 38%,transparent);border-radius:13px;background:color-mix(in srgb,var(--weather-color) 14%,var(--pill-bg));color:var(--weather-color)}.simple-weather-icon svg{display:block;width:25px;height:25px}.simple-weather-label{grid-area:label;display:block;color:var(--muted);font-size:.75rem;font-weight:750;line-height:1.2}.simple-weather-value{grid-area:value;display:block;font-size:clamp(1.08rem,2.5vw,1.3rem);line-height:1.15;letter-spacing:-.015em}.simple-weather-detail{grid-area:detail;display:block;color:var(--muted);font-size:.7rem;line-height:1.3}
      .simple-activities{display:grid;gap:8px}.simple-activity{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:10px;padding:12px;border:1px solid var(--br);border-radius:14px;background:var(--pill-bg)}.simple-activity-icon{font-size:1.35rem}.simple-activity strong{display:block}.simple-activity small{display:block;margin-top:5px;color:var(--muted);line-height:1.45}.simple-activity-badge{display:inline-flex;margin-top:7px;padding:3px 7px;border-radius:999px;background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok);font-size:.7rem;font-weight:900}.simple-activity-badge.secondary{background:var(--pill-bg);color:var(--muted)}.simple-activity-slot{display:block;margin-top:2px;color:var(--ok);font-size:.8rem;font-style:normal;font-weight:700}.simple-activity-why{margin-top:7px;color:var(--muted);font-size:.72rem}.simple-activity-why summary{cursor:pointer}.simple-empty{color:var(--muted);line-height:1.45}.simple-blocked{margin:7px 0 0;padding-left:9px;border-left:2px solid var(--br);list-style:none;display:flex;flex-direction:column;gap:4px;font-size:.86rem}
      .simple-navigation{display:grid;gap:8px}.simple-window-item{overflow:hidden;border:1px solid var(--br);border-radius:15px;background:var(--pill-bg)}.simple-window-item.in-progress{border-color:color-mix(in srgb,var(--warn) 58%,var(--br));background:color-mix(in srgb,var(--warn) 7%,var(--pill-bg))}.simple-window-item.expanded{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 18%,transparent)}.simple-window-card{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:11px;min-height:68px;padding:12px;border:0;background:transparent;color:var(--fg);text-align:start;cursor:pointer}.simple-window-card:hover{background:color-mix(in srgb,var(--accent) 7%,transparent)}.simple-window-badge{padding:4px 8px;border-radius:999px;background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok);font-size:.68rem;font-weight:900;text-transform:uppercase}.simple-window-badge.prudent{background:color-mix(in srgb,var(--warn) 17%,transparent);color:var(--warn)}.simple-window-badge.watch{background:color-mix(in srgb,#f59e0b 18%,transparent);color:#f59e0b}.simple-window-badge.off-hours{background:color-mix(in srgb,#22d3ee 16%,transparent);color:#22d3ee}.simple-window-badge.travel{background:color-mix(in srgb,#60a5fa 16%,transparent);color:#60a5fa}.simple-window-badge.in-progress{background:color-mix(in srgb,var(--warn) 20%,transparent);color:var(--warn)}.simple-window-main strong,.simple-window-main small{display:block}.simple-window-main small{margin-top:4px;color:var(--muted)}.simple-window-main .simple-window-status{color:var(--warn);font-weight:800}.simple-window-arrow{font-size:1.4rem;color:var(--muted);transition:transform .16s ease}.simple-window-card[aria-expanded="true"] .simple-window-arrow{transform:rotate(90deg)}.simple-window-details{display:grid;gap:7px;margin:0 12px 12px;padding:12px;border-top:1px solid var(--br);color:var(--muted);font-size:.78rem;line-height:1.35}.simple-window-details[hidden]{display:none}.simple-window-detail{display:flex;justify-content:space-between;gap:12px}.simple-window-detail strong{color:var(--fg);text-align:end}.simple-window-warning{margin:2px 0;padding:9px;border-radius:10px;background:color-mix(in srgb,var(--warn) 12%,transparent);color:var(--warn);font-weight:800}.simple-window-map{justify-self:start;min-height:42px;margin-top:3px;padding:8px 12px;border:0;border-radius:12px;background:var(--accent);color:#041019;font-weight:900;cursor:pointer}
      .simple-window-card{position:relative;display:block;min-height:0;padding:14px 42px 14px 14px}.simple-window-heading{display:flex;flex-wrap:wrap;align-items:center;gap:7px}.simple-window-name{font-size:1rem;line-height:1.2}.simple-window-quality{--quality-color:var(--muted);display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:8px;color:var(--muted);font-size:.72rem;font-weight:750}.simple-window-quality[data-quality-level="high"]{--quality-color:var(--ok)}.simple-window-quality[data-quality-level="medium"],.simple-window-quality[data-quality-level="limited"]{--quality-color:var(--warn)}.simple-window-quality .quality-bars{height:15px;color:var(--quality-color)}.simple-window-quality .quality-bars i{width:4px}.simple-window-quality strong{color:var(--quality-color)}.simple-window-time,.simple-window-models,.simple-window-status{display:block;margin-top:5px;color:var(--muted);font-size:.74rem;line-height:1.35}.simple-window-models{color:color-mix(in srgb,var(--ok) 86%,var(--fg));font-weight:750}.simple-window-status{color:var(--warn);font-weight:800}.simple-window-arrow{position:absolute;inset-inline-end:14px;top:50%;transform:translateY(-50%)}.simple-window-card[aria-expanded="true"] .simple-window-arrow{transform:translateY(-50%) rotate(90deg)}.simple-window-details{padding:12px 0 0}.simple-window-route{display:grid;gap:8px;padding:12px;border:1px dashed color-mix(in srgb,var(--accent) 34%,var(--br));border-radius:12px;background:color-mix(in srgb,var(--accent) 4%,transparent);color:var(--fg)}.simple-window-route-row{display:grid;grid-template-columns:22px minmax(0,1fr);gap:7px;align-items:start}.simple-window-route-row strong{font-size:.8rem;line-height:1.4}.simple-window-route-row small{display:block;margin-top:2px;color:var(--muted);font-size:.7rem}.simple-window-route-meta{display:flex;flex-wrap:wrap;gap:6px;padding-top:2px}.simple-window-route-meta span{padding:4px 7px;border:1px solid var(--br);border-radius:999px;background:var(--pill-bg);color:var(--muted);font-size:.69rem;font-weight:800}.simple-window-route-winds{display:grid;gap:6px;padding-top:8px;border-top:1px solid var(--br)}.simple-window-wind-title{color:var(--muted);font-size:.69rem;font-weight:800}.simple-window-wind-flow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:5px}.simple-window-wind-leg{display:flex;align-items:center;gap:3px;min-width:0;font-size:.66rem}.simple-window-wind-leg+ .simple-window-wind-leg{padding-inline-start:5px;border-inline-start:1px solid var(--br)}.simple-window-wind-leg strong{white-space:nowrap}.simple-window-wind-leg small{overflow:hidden;color:var(--muted);font-size:.64rem;text-overflow:ellipsis;white-space:nowrap}.simple-window-wind-dot{flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 2px color-mix(in srgb,var(--ok) 13%,transparent)}.simple-window-wind-leg.return .simple-window-wind-dot{background:#60a5fa;box-shadow:0 0 0 2px color-mix(in srgb,#60a5fa 13%,transparent)}.simple-window-wind-arrow{display:none}.simple-window-map{width:100%;min-height:44px;margin-top:5px}.simple-window-map:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
      html[dir="rtl"] .simple-shell{direction:rtl;text-align:right}html[dir="rtl"] .simple-day{text-align:right}html[dir="rtl"] .simple-key::before{margin-right:0;margin-left:5px}
      .simple-more-menu{position:fixed;z-index:1099;left:max(18px,env(safe-area-inset-left));right:max(18px,env(safe-area-inset-right));bottom:84px;display:grid;gap:7px;max-width:520px;margin:auto;padding:10px;border:1px solid var(--br);border-radius:16px;background:color-mix(in srgb,var(--card) 97%,transparent);box-shadow:0 12px 35px #0008;backdrop-filter:blur(14px)}.simple-more-menu[hidden]{display:none}.simple-more-action{min-height:46px;padding:10px 12px;border:1px solid var(--br);border-radius:12px;background:var(--pill-bg);color:var(--fg);font-weight:850;text-align:start;cursor:pointer}.simple-more-action:hover{border-color:var(--accent)}
      .simple-bottom-nav{position:fixed;z-index:1100;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(4,1fr);max-width:560px;margin:auto;padding:7px;border:1px solid var(--br);border-radius:18px;background:color-mix(in srgb,var(--card) 94%,transparent);box-shadow:0 12px 35px #0007;backdrop-filter:blur(14px)}
      .simple-nav-action{min-height:48px;border:0;border-radius:12px;background:transparent;color:var(--muted);font-size:.7rem;font-weight:800;cursor:pointer}.simple-nav-action span{display:block;font-size:1.15rem;margin-bottom:2px}.simple-nav-action.active{background:color-mix(in srgb,var(--accent) 18%,var(--pill-bg));color:var(--fg)}
      @media(max-width:640px){.simple-hero-grid{grid-template-columns:1fr;gap:13px;align-items:start}.simple-confidence{min-height:0;padding:12px 0 0;border-inline-start:0;border-top:1px solid var(--br);align-self:start}.simple-confidence-label{max-width:none;margin-bottom:7px;font-size:.8rem}.quality-value{flex-direction:row;align-items:center;gap:8px;font-size:.92rem}.simple-verdict{font-size:clamp(1.3rem,7vw,1.9rem)}.simple-window-card{grid-template-columns:1fr auto}.simple-window-badge{grid-column:1/-1;justify-self:start}}
      @media(max-width:520px){.simple-shell{padding-top:2px}.simple-hero{padding:18px;border-radius:18px}.simple-selected-day-content{padding:9px;border-radius:18px}.simple-metrics{grid-template-columns:1fr 1fr}.simple-metric:last-child{grid-column:1/-1}.simple-condition-grid{grid-template-columns:1fr}.simple-condition.return{grid-column:auto}.simple-day{min-height:112px;padding:8px}.simple-day-heading{display:block}.simple-day-calendar{display:block;margin-top:2px}.simple-entry{font-size:0}.simple-entry::after{content:'✨';font-size:1rem}.simple-weather-item{min-height:102px;grid-template-columns:36px minmax(0,1fr);column-gap:9px;padding:11px 10px}.simple-weather-icon{width:36px;height:36px;border-radius:11px}.simple-weather-icon svg{width:22px;height:22px}.simple-weather-label{font-size:.68rem}.simple-weather-value{font-size:clamp(1rem,4.4vw,1.18rem)}.simple-weather-detail{font-size:.63rem}}
      @media(max-width:350px){.simple-actions{grid-template-columns:1fr}.simple-days{gap:5px}.simple-day{min-height:108px;padding:7px 6px}.simple-day[aria-selected="true"]::after{inset-inline:8px}.simple-day-title{font-size:.76rem}.simple-day-state{font-size:.66rem}.simple-day-date{font-size:.61rem}.simple-bottom-nav{left:4px;right:4px;padding:5px}.simple-nav-action{font-size:.64rem}.simple-panel{padding:13px}.simple-selected-day-content{padding:7px}.simple-weather-grid{grid-template-columns:1fr}}
      @media(min-width:521px) and (max-width:900px){.simple-shell{max-width:680px}.simple-hero{padding:24px}}
      @media(min-width:901px){body.simple-board-mode{padding-bottom:24px}.simple-bottom-nav{position:sticky;bottom:12px;margin-top:14px}}
      @media(prefers-reduced-motion:reduce){.simple-action,.simple-day,.simple-nav-action{scroll-behavior:auto}*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
      @media(forced-colors:active){.simple-hour{border:1px solid CanvasText}.simple-hour.good{background:Highlight}.simple-hour.prudent{background:Canvas}.simple-key::before{border:1px solid CanvasText}.simple-day[aria-selected="true"]{outline:3px solid Highlight}}
    `;
    document.head.appendChild(style);
  }

  function formatTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleTimeString(lang() === 'ar' ? 'ar-TN' : lang() === 'en' ? 'en-GB' : 'fr-FR', {timeZone:TUNIS_TZ,hour:'2-digit',minute:'2-digit',hour12:false});
  }
  function formatWindowStart(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    const weekday = date.toLocaleDateString(lang() === 'ar' ? 'ar-TN' : lang() === 'en' ? 'en-GB' : 'fr-FR', {timeZone:TUNIS_TZ,weekday:'long'});
    return `${weekday} ${formatTime(value)}`;
  }
  function dateKey(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone:TUNIS_TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date)
      .reduce((result, part) => ({...result, [part.type]:part.value}), {});
    return `${parts.year}-${parts.month}-${parts.day}`;
  }
  function dayKey(offset) {
    const now = new Date();
    return dateKey(new Date(now.getTime() + offset * 86400000));
  }
  function dayLabel(key, index) {
    const c = copy();
    if (index === 0) return c.today;
    if (index === 1) return c.tomorrow;
    return new Date(`${key}T12:00:00Z`).toLocaleDateString(lang() === 'ar' ? 'ar-TN' : lang() === 'en' ? 'en-GB' : 'fr-FR', {weekday:'long',timeZone:'UTC'});
  }
  function shortDate(key) {
    return new Date(`${key}T12:00:00Z`).toLocaleDateString(
      lang() === 'ar' ? 'ar-TN' : lang() === 'en' ? 'en-GB' : 'fr-FR',
      {day:'numeric',month:'short',timeZone:'UTC'},
    );
  }
  function verdictForDay(offset = state.activeDay) {
    if (!state.verdictModule) return null;
    return state.verdictModule.navigationVerdictForDay({
      windows:state.windows,
      status:state.status,
      rules:state.rules,
      selectedDay:dayKey(offset),
      now:new Date(),
    });
  }
  function bestForDay(offset = state.activeDay) {
    return verdictForDay(offset)?.row || null;
  }
  const ROW_RANK = {family: 0, prudent: 1, off_hours: 2, watch: 3};

  function rowRank(row) {
    const item = row?.windowItem || {};
    const destination = row?.destination || {};
    const tripMode = String(item.trip_mode || destination.trip_mode || '');
    const routeKind = String(item.route_kind || destination.route_kind || '');
    if (tripMode === 'one_way_multi_day'
      || ['long_trip_one_way', 'offshore_one_way_beta'].includes(routeKind)) return 4;
    const category = String(row?.category || item.category || 'family').toLowerCase();
    if (category === 'family'
      && String(item.family_tier || destination.family_tier || '').toLowerCase() === 'prudent') {
      return ROW_RANK.prudent;
    }
    return ROW_RANK[category] ?? 3;
  }

  /* La liste est coupee a cinq lignes. En ordre purement chronologique, une
     journee portant cinq creneaux hors horaires a 05:00 puis deux fenetres
     FAMILY GO a 11:00 n'affichait aucune des deux fenetres familiales : elles
     etaient poussees hors de la coupe par des creneaux qu'on ne peut pas
     utiliser en famille. On ordonne donc par utilite, puis par heure. */
  function displayRows(result) {
    const rows = [...(result?.rows || [])];
    rows.sort((a, b) => (
      rowRank(a) - rowRank(b)
      || String(a.windowItem?.start || '').localeCompare(String(b.windowItem?.start || ''))
    ));
    return [...rows, ...(result?.late_rows || [])];
  }
  const navigationContext = () => window.FABLENavigationContext?.get?.() || {
    day:dayKey(state.activeDay), port:'', window:null,
  };
  function rowMatchesWindow(row, selected = navigationContext().window) {
    if (!row || !selected) return false;
    return (row.destination?.dest_slug || '') === selected.slug
      && (row.windowItem?.start || '') === selected.start
      && (row.windowItem?.end || '') === selected.end
      && String(row.windowItem?.direction || '') === String(selected.direction || '');
  }
  function navigationRows(result = verdictForDay()) {
    const rows = displayRows(result);
    const selected = navigationContext().window;
    const selectedIndex = rows.findIndex((row) => rowMatchesWindow(row, selected));
    if (selectedIndex < 5) return rows.slice(0, 5);
    // Une selection encore valide ne disparait pas seulement parce que l'ordre
    // des meilleures fenetres a change pendant un rafraichissement.
    return [...rows.slice(0, 4), rows[selectedIndex]];
  }
  function bestForDisplayDay(offset = state.activeDay) {
    const result = verdictForDay(offset);
    return result?.row || result?.late_rows?.[0] || null;
  }
  function forecastQuality(best) {
    const c = copy();
    const value = String(best?.windowItem?.confidence || best?.destination?.confidence || '').toLowerCase();
    if (value === 'high') return {level:'high', label:c.qualityHigh};
    if (value === 'medium') return {level:'medium', label:c.qualityMedium};
    if (value === 'low') return {level:'limited', label:c.qualityLimited};
    return {level:'unassessed', label:c.qualityUnassessed};
  }
  function selectedDayOffset(key) {
    return [0, 1, 2].find((offset) => dayKey(offset) === key) ?? 0;
  }
  function tunisHour(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return -1;
    return Number(new Intl.DateTimeFormat('en-GB', {
      timeZone:TUNIS_TZ,
      hour:'2-digit',
      hourCycle:'h23',
    }).format(date));
  }
  function local(fr, en, ar) {
    return lang() === 'ar' ? ar : lang() === 'en' ? en : fr;
  }
  function timeRange(item) {
    const stamp = value => shortDate(dateKey(value)) + ' ' + formatTime(value);
    const end = dateKey(item.start) === dateKey(item.end) ? formatTime(item.end) : stamp(item.end);
    return stamp(item.start) + ' – ' + end;
  }
  function gustChart() {
    const day = dayKey(state.activeDay);
    const start = state.activeDay === 0 ? tunisHour(new Date()) : 8;
    const index = state.assessment.findIndex(row => dateKey(row.time) === day && tunisHour(row.time) === start);
    if (index < 0) return '';
    const series = state.assessment.slice(index,index+8);
    const values = series.map(row => row.metrics?.wind?.max_gust_kmh);
    if (series.length < 2 || !values.every(Number.isFinite)) return '';
    const peak = Math.max(10,Math.ceil(Math.max(...values)/10)*10);
    const points = values.map((v,i) => [8+i*304/(values.length-1), 94-v*84/peak]);
    const labels = series.map((item,i) =>
      (dateKey(item.time) !== day ? shortDate(dateKey(item.time)) + ' · ' : '') +
      formatTime(item.time) + ' · ' + Math.round(values[i]) + ' km/h');
    const end = series.at(-1).time;
    state.gustSeries = {series, points, labels};
    const key = state.gustTime;
    const selected = Math.max(0,series.findIndex(row => row.time === key));
    const [x,y] = points[selected];
    return `<section class="port-gusts">
      <label for="port-hour">${local('Rafales maximales','Peak gusts','أقصى الهبّات')}
      <output id="port-reading" dir="ltr" for="port-hour">${esc(labels[selected])}</output></label>
      <div dir="ltr">
        <svg viewBox="0 0 320 100" aria-hidden="true" fill="none">
          <path d="M8 10H312 M8 38H312 M8 66H312 M8 94H312" stroke="var(--line)"/>
          <polyline points="${points.join(' ')}" stroke="var(--port)" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="${x}" cy="${y}" r="5" fill="var(--port)" stroke="var(--card)" stroke-width="2"/>
        </svg>
        <input type="range" id="port-hour" aria-label="${local('Heure des rafales','Gust forecast time','ساعة الهبّات')}"
          aria-valuetext="${esc(labels[selected])}" min="0" max="${values.length-1}" value="${selected}">
        <div class="ends"><span>${esc(formatTime(series[0].time))}</span>
        <span>${dateKey(end) !== day ? esc(shortDate(dateKey(end))) + ' · ' : ''}${esc(formatTime(end))}</span></div>
      </div></section>`;
  }
  function currentReading() {
    if (state.activeDay !== 0) return '';
    const now = new Date();
    const hour = state.assessment.find(item => dateKey(item.time) === dateKey(now) &&
      tunisHour(item.time) === tunisHour(now));
    if (!hour) return '';
    const gust = hour.metrics?.wind?.max_gust_kmh;
    const hs = hour.metrics?.wave?.display_hs_m;
    const items = [formatTime(hour.time)];
    if (Number.isFinite(gust)) items.push(local('rafales', 'gusts', 'هبّات') + ' ' + Math.round(gust) + ' km/h');
    if (Number.isFinite(hs)) items.push(local('vagues', 'waves', 'الأمواج') + ' ' +
      hs.toLocaleString(lang(), {maximumFractionDigits:2}) + ' m');
    return items.length > 1 ? items.join(' · ') : '';
  }
  function navIcon(key) {
    const paths = {
      decision:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M16 8l-3 5-5 3 3-5Z',
      days:'M4 5h16v15H4zM4 10h16M8 3v4m8-4v4',
      map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
      more:'M4 12h2m5 0h2m5 0h2',
    };
    return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
  }
  function blockerText(blocked) {
    const diagnostics = blocked?.diagnostics || {};
    if (lang() === 'ar') return diagnostics.first_blocker?.reason_ar || diagnostics.summary_ar;
    return lang() === 'en'
      ? diagnostics.first_blocker?.reason_en || diagnostics.summary_en
      : diagnostics.first_blocker?.reason_fr || diagnostics.summary_fr;
  }
  function hasMarineDataError(data) {
    return (data?.windows || []).some((destination) => {
      const diagnostics = destination?.diagnostics || {};
      const values = [
        diagnostics.summary_fr, diagnostics.summary_en,
        diagnostics.first_blocker?.reason_fr, diagnostics.first_blocker?.reason_en,
        ...(diagnostics.first_blocker?.reasons || []),
      ].filter(Boolean).join(' ').toLowerCase();
      return /marine_error|données de vagues|wave data|houle.*indisponible/.test(values);
    });
  }
  function freshness(generatedAt) {
    const c = copy();
    const minutes = Math.max(0, Math.round((Date.now() - new Date(generatedAt).getTime()) / 60000));
    return Number.isFinite(minutes) ? `${minutes} min` : c.unavailable;
  }
  function hourlyTone(rows, key, hour) {
    const match = rows.find(({windowItem}) => {
      if (dateKey(windowItem.start) !== key) return false;
      const startHour = tunisHour(windowItem.start);
      const endHour = tunisHour(windowItem.end);
      return endHour <= startHour
        ? hour >= startHour || hour < endHour
        : hour >= startHour && hour < endHour;
    });
    if (!match) return 'blocked';
    const tripMode = String(match.windowItem.trip_mode || match.destination.trip_mode || '');
    const routeKind = String(match.windowItem.route_kind || match.destination.route_kind || '');
    if (tripMode === 'one_way_multi_day' || ['long_trip_one_way', 'offshore_one_way_beta'].includes(routeKind)) return 'travel';
    if (String(match.category || match.windowItem.category || '').toLowerCase() === 'off_hours') return 'off-hours';
    if (String(match.category || match.windowItem.category || '').toLowerCase() === 'watch') return 'watch';
    return (match.windowItem.family_tier || match.destination.family_tier) === 'prudent' ? 'prudent' : 'good';
  }
  function renderTimeline(rows, counts = {}) {
    const c = copy(); const key = dayKey(state.activeDay);
    const hours = Array.from({length:17}, (_, index) => index + 5);
    const offHoursKey = counts.offHours ? `<span class="simple-key off-hours">${esc(c.offHoursSlot)}</span>` : '';
    const watchKey = counts.watch ? `<span class="simple-key watch">${esc(c.watch)}</span>` : '';
    const travelKey = counts.longTrip ? `<span class="simple-key travel">${esc(c.longTripSlot)}</span>` : '';
    return `<section id="simple-timeline" class="simple-panel"><div class="simple-panel-head"><h2>${esc(c.timeline)}</h2><span class="simple-panel-note">05–21 h</span></div><div class="simple-timeline" role="img" aria-label="${esc(c.timeline)} — ${esc(dayLabel(key,state.activeDay))}">${hours.map((hour) => `<span class="simple-hour ${hourlyTone(rows,key,hour)}" title="${String(hour).padStart(2,'0')}:00"></span>`).join('')}</div><div class="simple-axis"><span>05 h</span><span>13 h</span><span>21 h</span></div><div class="simple-legend"><span class="simple-key good">GO</span><span class="simple-key prudent">${esc(c.cautious)}</span>${watchKey}${offHoursKey}${travelKey}<span class="simple-key">${esc(c.noGo)}</span></div></section>`;
  }
  function seriesForWindow(best, key) {
    const hourly = state.forecast?.hourly || {}; const times = hourly.time || [];
    // Offset-less samples are local wall times at the port, never at the viewer.
    const localTime = value => Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : value + '+01:00');
    const start = best ? localTime(best.windowItem.start) : localTime(`${key}T00:00:00`);
    const end = best ? localTime(best.windowItem.end) : localTime(`${key}T23:59:59`);
    const indexes = times.map((value,index) => ({index,time:localTime(value)})).filter(({time}) => time >= start && time <= end).map(({index}) => index);
    // Use the same published model selection as the current reading and /mobile/.
    const byTime = new Map(state.assessment.map(row => [localTime(row.time), row.metrics]));
    const values = (name) => indexes.map(index => {
      const metrics = byTime.get(localTime(times[index]));
      if (name === 'hs' && metrics) return metrics.wave?.display_hs_m;
      if (name === 'wind_speed_10m' && metrics) return metrics.wind?.display_speed_kmh;
      return hourly[name]?.[index];
    })
      .filter((value) => value !== null && value !== undefined && value !== '')
      .map(Number).filter(Number.isFinite);
    return {
      wind:values('wind_speed_10m'), wave:values('hs'), rain:values('precipitation'),
      temperature:values('temperature_2m'), apparent:values('apparent_temperature'),
      humidity:values('relative_humidity_2m'), cloud:values('cloud_cover'), uv:values('uv_index'),
      visibility:values('visibility'),
      weatherCodes:indexes.map((index) => hourly.weather_code?.[index])
        .filter((value) => value !== null && value !== undefined && value !== '')
        .map(Number).filter(Number.isFinite),
      indexes,
    };
  }
  function trend(values) {
    if (values.length < 2) return copy().stable;
    const delta = values.at(-1) - values[0];
    const tolerance = Math.max(...values, 1) * .08;
    return Math.abs(delta) <= tolerance ? copy().stable : delta > 0 ? copy().rising : copy().falling;
  }
  function chart(values, {unit, threshold, start, end}) {
    if (!values.length) return '';
    const c = copy(); const width = 240; const height = 82; const top = 8; const bottom = 70;
    const min = Math.min(0, ...values); const max = Math.max(threshold, ...values, 1); const span = max - min || 1;
    const y = (value) => bottom - (value - min) / span * (bottom - top);
    const points = values.map((value,index) => `${values.length === 1 ? width/2 : index * width/(values.length-1)},${y(value)}`);
    const line = points.join(' '); const area = `0,${bottom} ${line} ${width},${bottom}`; const thresholdY = y(threshold);
    const label = `${c.from} ${Math.min(...values).toFixed(unit === 'm' ? 2 : 0)} ${unit} ${c.to} ${Math.max(...values).toFixed(unit === 'm' ? 2 : 0)} ${unit}, ${trend(values)}. ${c.threshold} ${threshold} ${unit}.`;
    return `<figure class="simple-chart" role="img" aria-label="${esc(label)}"><svg class="simple-spark" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true"><rect class="safe-zone" x="0" y="${thresholdY}" width="${width}" height="${bottom-thresholdY}"></rect><line class="grid" x1="0" y1="${top}" x2="${width}" y2="${top}"></line><line class="grid" x1="0" y1="${bottom}" x2="${width}" y2="${bottom}"></line><line class="threshold" x1="0" y1="${thresholdY}" x2="${width}" y2="${thresholdY}"></line><polygon class="area" points="${area}"></polygon><polyline class="line" points="${line}"></polyline>${points.map((point) => `<circle class="point" cx="${point.split(',')[0]}" cy="${point.split(',')[1]}" r="2.5"></circle>`).join('')}</svg><div class="simple-chart-axis"><span>${esc(start)}</span><span>${esc(end)}</span></div><figcaption class="simple-chart-threshold">${esc(c.threshold)} ${threshold} ${esc(unit)} · ${esc(trend(values))}</figcaption></figure>`;
  }
  function uvLevel(value) {
    const c = copy();
    return value >= 8 ? c.uvVeryHigh : value >= 6 ? c.uvHigh : value >= 3 ? c.uvModerate : c.uvLow;
  }
  function weatherDescription(codes) {
    const c = copy();
    if (codes.some((code) => code >= 95)) return c.storm;
    if (codes.some((code) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82))) return c.showers;
    if (codes.some((code) => code === 45 || code === 48)) return c.fog;
    if (codes.some((code) => code >= 3)) return c.cloudy;
    if (codes.some((code) => code === 1 || code === 2)) return c.partlyCloudy;
    return c.clear;
  }
  function weatherIcon(kind) {
    const common = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
    const icons = {
      temperature:`<svg ${common}><path d="M14 14.8V5a4 4 0 0 0-8 0v9.8a6 6 0 1 0 8 0Z"></path><path d="M10 9v8"></path><circle cx="10" cy="18" r="1.7" fill="currentColor" stroke="none"></circle></svg>`,
      uv:`<svg ${common}><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>`,
      sky:`<svg ${common}><path d="M8 16H6.5a3.5 3.5 0 1 1 1-6.9A5 5 0 0 1 17 11a3 3 0 0 1 0 6H8"></path><path d="M15.5 4.5V2.8M19.3 6.1l1.2-1.2M21 10h1.7"></path></svg>`,
      rain:`<svg ${common}><path d="M7 16h10a3 3 0 0 0 0-6 5 5 0 0 0-9.5-1.9A4 4 0 0 0 7 16Z"></path><path d="m8 19-1 2M13 19l-1 2M18 19l-1 2"></path></svg>`,
    };
    return icons[kind] || '';
  }
  function renderConditions(best) {
    const c = copy(); const data = seriesForWindow(best, dayKey(state.activeDay));
    const maxWind = data.wind.length ? Math.max(...data.wind) : null;
    const maxWave = data.wave.length ? Math.max(...data.wave) : null;
    const windLimit = Number(state.forecast?.meta?.rules?.wind?.family_max_kmh || 22);
    const waveLimit = Number(state.forecast?.meta?.rules?.sea?.family_max_hs_m || .5);
    const stamps = state.forecast?.hourly?.time || [];
    const start = best ? formatTime(best.windowItem.start) : stamps[data.indexes[0]]?.slice(11,16);
    const end = best ? formatTime(best.windowItem.end) : stamps[data.indexes.at(-1)]?.slice(11,16);
    const range = (values, digits, unit) => values.length ? `${Math.min(...values).toFixed(digits)}–${Math.max(...values).toFixed(digits)} ${unit}` : '—';
    const weatherItems = [];
    const item = (kind, label, value, detail = '') => `<div class="simple-weather-item" data-weather-kind="${kind}"><span class="simple-weather-icon">${weatherIcon(kind)}</span><span class="simple-weather-label">${esc(label)}</span><strong class="simple-weather-value">${esc(value)}</strong>${detail ? `<small class="simple-weather-detail">${esc(detail)}</small>` : ''}</div>`;
    if (data.temperature.length) {
      const feelsLike = data.apparent.length ? `${c.feelsLike} ${Math.max(...data.apparent).toFixed(0)} °C` : '';
      weatherItems.push(item('temperature', c.temperature, range(data.temperature,0,'°C'), feelsLike));
    }
    if (data.uv.length) {
      const maxUv = Math.max(...data.uv);
      weatherItems.push(item('uv', c.uv, maxUv.toFixed(1), uvLevel(maxUv)));
    }
    if (data.weatherCodes.length || data.cloud.length || data.humidity.length) {
      const skyDetail = [
        data.cloud.length ? `${c.cloud} ${Math.round(data.cloud.reduce((sum,value) => sum + value,0) / data.cloud.length)} %` : '',
        data.humidity.length ? `${c.humidity} ${range(data.humidity,0,'%')}` : '',
      ].filter(Boolean).join(' · ');
      weatherItems.push(item('sky', c.sky, weatherDescription(data.weatherCodes), skyDetail));
    }
    if (data.rain.length || data.visibility.length) {
      const rainTotal = data.rain.length ? `${data.rain.reduce((sum,value) => sum + value,0).toFixed(1)} mm` : '—';
      const visibility = data.visibility.length ? `${c.visibility} ${(Math.min(...data.visibility) / 1000).toFixed(1)} km` : '';
      weatherItems.push(item('rain', c.rain, rainTotal, visibility));
    }
    const weather = weatherItems.length ? `<div class="simple-weather-grid" aria-label="${esc(c.weather)}">${weatherItems.join('')}</div>` : '';
    const trendCharts = `<div class="simple-condition"><span class="simple-condition-label">${esc(c.wind)}</span><strong class="simple-condition-value">${maxWind === null ? '—' : `${maxWind.toFixed(0)} km/h`}<small class="simple-condition-range">${esc(range(data.wind,0,'km/h'))}</small></strong>${chart(data.wind,{unit:'km/h',threshold:windLimit,start,end})}</div><div class="simple-condition wave"><span class="simple-condition-label">${esc(c.wave)}</span><strong class="simple-condition-value">${maxWave === null ? '—' : `${maxWave.toFixed(2)} m`}<small class="simple-condition-range">${esc(range(data.wave,2,'m'))}</small></strong>${chart(data.wave,{unit:'m',threshold:waveLimit,start,end})}</div>`;
    return `<section id="simple-conditions" class="simple-panel"><div class="simple-panel-head"><h2>${esc(best ? c.trends : local('Conditions du jour','Daily conditions','ظروف اليوم'))}</h2></div><div class="simple-condition-grid">${trendCharts}${weather}<div class="simple-condition return" ${best && !window.FABLENavigationWindows?.isLongTripNavigationWindow?.(best) ? '' : 'hidden'}><span class="simple-condition-label">${esc(c.returnBy)}</span><strong class="simple-condition-value">${best ? formatTime(best.windowItem.end) : '—'}</strong></div></div></section>`;
  }
  /* Le moteur publie les activites principales ecartees et la limite qui les
     bloque : autant le dire ici plutot que de laisser un message generique. */
  function blockedNote(records, c) {
    const blocked = records.flatMap((record) => record.blocked_primary || []);
    if (!blocked.length) return '';
    const english = lang() === 'en';
    return `<ul class="simple-blocked">${blocked.slice(0, 2).map((item) => (
      `<li>${esc(item.icon || '•')} ${esc(english ? item.label_en : item.label_fr)} : ${esc(english ? item.reason_en : item.reason_fr)}</li>`
    )).join('')}</ul>`;
  }

  /* La section etait toujours calculee sur la meilleure fenetre du jour. Deplier
     Ras Fartass laissait donc les activites sur Gammarth : la carte semblait
     figee alors qu'elle repondait simplement a une autre question. */
  function activityRow() {
    const context = navigationContext();
    const selected = context.window;
    if (selected) {
      const match = displayRows(verdictForDay()).find((row) => (
        rowMatchesWindow(row, selected)
      ));
      if (match) return match;
    }
    if (context.port) {
      const portMatch = displayRows(verdictForDay()).find(
        (row) => (row.destination?.dest_slug || '') === context.port
      );
      if (portMatch) return portMatch;
    }
    return bestForDisplayDay();
  }

  function refreshActivities() {
    const section = document.getElementById('simple-activities');
    if (!section) return;
    section.outerHTML = renderActivities(activityRow());
  }

  const activityTechnique = (activityId) => ({
    'bottom-fishing':'bottom-fishing',
    'soft-lure-fishing':'soft-lure',
    'light-jigging':'light-jigging',
    'coastal-trolling':'coastal-trolling',
  })[activityId] || '';
  const knowledgeText = (value) => String(value ?? '').replace(/_/g, ' ').trim();
  const knowledgeList = (values, limit = 2) => (Array.isArray(values) ? values : [])
    .slice(0, limit).map(knowledgeText).filter(Boolean);
  const knowledgeRange = (value, suffix = '') => Array.isArray(value) && value.length === 2
    ? `${value[0]}–${value[1]}${suffix}` : '';

  /* Le score explique le classement au moteur, pas la sortie a la famille.
     Cette phrase part des donnees structurees du port et de la saison : cible,
     montage, appat et hamecon ne sont jamais inventes par la vue. */
  function familyActivityTip(item, record) {
    const english = lang() === 'en';
    const profile = record.fishing || {};
    const techniqueId = activityTechnique(item.activity_id);
    const fish = (profile.species_details || []).find((candidate) => (
      !techniqueId || (candidate.targeting?.technique_ids || []).includes(techniqueId)
    ));
    const technique = (profile.technique_details || []).find((candidate) => candidate.id === techniqueId);
    if (fish && techniqueId) {
      const targeting = fish.targeting || {};
      const tackle = targeting.terminal_tackle || {};
      const target = english ? fish.label_en : fish.label_fr;
      const rig = knowledgeList(technique?.gear?.rigs || profile.rigs, 1)[0];
      const bait = knowledgeList(targeting.natural_baits?.length ? targeting.natural_baits : profile.baits, 2).join(', ');
      const lure = knowledgeList(targeting.artificial_lures, 1)[0];
      const hooks = tackle.hook_sizes?.system === 'not_applicable' ? '' : knowledgeRange(tackle.hook_sizes?.range);
      const parts = [];
      if (rig) parts.push(english ? `start with a ${rig} rig` : `commencez avec un montage ${rig}`);
      if (bait || lure) parts.push(english ? `try ${bait || lure}` : `essayez ${bait || lure}`);
      if (hooks) parts.push(english ? `hooks ${hooks}` : `hameçons ${hooks}`);
      const practical = parts.length ? ` ; ${parts.join(', ')}.` : '.';
      return english
        ? `Family idea: look for ${target || 'the seasonal target'}${practical}`
        : `Idée famille : cherchez ${target || 'la cible de saison'}${practical}`;
    }
    const nature = record.nature || {};
    const natureText = english ? nature.detail_en : nature.detail_fr;
    if (natureText) return natureText;
    const advice = (record.advisories || [])[0];
    if (advice) return english ? advice.en : advice.fr;
    return english
      ? 'Conditions match the comfort limits for this activity during the selected slot.'
      : 'Les conditions respectent les limites de confort de cette activité pendant ce créneau.';
  }

  function activityContext(best, c) {
    /* Le sous-titre doit reprendre la categorie du creneau affiche. Un
       creneau hors horaires passe les memes seuils meteo, mais n'est pas un
       Family GO ; un WATCH n'est jamais une autorisation de sortie. */
    const category = String(best?.category || best?.windowItem?.category || 'family').toLowerCase();
    if (category === 'off_hours') {
      return {note:c.activityNoteOffHours, empty:c.noActivitiesOffHours};
    }
    if (category === 'watch') {
      return {note:c.activityNoteWatch, empty:c.noActivitiesWatch};
    }
    return {note:c.activityNote, empty:c.noActivities};
  }

  function renderActivities(best) {
    const c = copy();
    /* La section exigeait une fenetre de categorie `family` des deux cotes.
       Une journee dont les seules fenetres sont hors horaires affichait donc
       « aucune activite compatible » alors que le moteur en avait calcule pour
       ces fenetres precisement. Le libelle HORS HORAIRES est deja porte par la
       fenetre : masquer son contenu n'apprenait rien a personne. */
    const activityContextLabel = activityContext(best, c);
    const records = (state.recommendations?.recommendations || []).filter((record) => (
      best &&
      record.dest_slug === best.destination.dest_slug &&
      record.start === best.windowItem.start && record.end === best.windowItem.end
    ));
    /* On garde le lien activite -> recommandation : sans le nom du port ni
       l'horaire, la section ne disait pas a quoi elle se rapportait. */
    const activities = records.flatMap((record) => (record.activities || []).map(
      (item) => ({item, record})
    )).sort((a, b) => (
      (a.item.tier === 'secondary' ? 1 : 0) - (b.item.tier === 'secondary' ? 1 : 0)
      || Number(b.item.rank_score ?? b.item.score ?? 0) - Number(a.item.rank_score ?? a.item.score ?? 0)
    )).slice(0, 3);
    const content = activities.length ? activities.map(({item, record}) => {
      const label = lang() === 'en' ? item.label_en : item.label_fr;
      const why = lang() === 'en' ? item.why_en : item.why_fr;
      const port = record.dest_name || record.dest_slug || '';
      // Une activite peut ne tenir que sur une partie de la fenetre : c'est son
      // creneau qui compte, pas celui affiche en tete de section.
      const slot = item.slot || {};
      // Creneau propre a l'activite s'il est reduit, sinon celui de la fenetre.
      const from = slot.partial ? slot.start : record.start;
      const to = slot.partial ? slot.end : record.end;
      const when = from && to ? `${formatTime(from)} → ${formatTime(to)}` : '';
      const slotText = `<em class="simple-activity-slot">📍 ${esc(port)}${
        when ? ` · ${esc(when)}` : ''}${slot.partial ? ' ⏱' : ''}</em>`;
      const secondary = item.tier === 'secondary';
      const badge = secondary ? c.activitySecondary : c.activityPrimary;
      const rationale = why
        ? `<details class="simple-activity-why"><summary>${esc(c.activityWhy)}</summary>${esc(why)}</details>`
        : '';
      return `<article class="simple-activity"><span class="simple-activity-icon" aria-hidden="true">${esc(item.icon || '🌊')}</span><div><strong>${esc(label || c.activities)}</strong>${slotText}<small>${esc(familyActivityTip(item, record))}</small><span class="simple-activity-badge${secondary ? ' secondary' : ''}">${esc(badge)}</span>${rationale}</div></article>`;
    }).join('') : `<div class="simple-empty">${esc(activityContextLabel.empty)}${blockedNote(records, c)}</div>`;
    return `<section id="simple-activities" class="simple-panel"><div class="simple-panel-head"><h2>${esc(c.activities)}</h2><span class="simple-panel-note">${esc(activityContextLabel.note)}</span></div><div class="simple-activities">${content}</div></section>`;
  }
  /* L'entete annoncait le nombre brut de lignes (49) au-dessus d'une liste de
     cinq. On annonce ce que l'utilisateur peut reellement choisir. */
  function navigationNote(rows) {
    const c = copy();
    /* `navigationWindowCounts` calcule `family = total - longTrip` : il est fait
       pour une liste deja filtree sur la categorie famille. Ici les lignes
       contiennent aussi hors horaires et watch, qui etaient donc comptes comme
       des options famille. L'entete annoncait 7 la ou la carte du jour
       annoncait 2. `navigationWindowBreakdown` separe les categories. */
    const counts = window.FABLENavigationWindows?.navigationWindowBreakdown?.(rows);
    if (!counts) return String(rows.length);
    if (!rows.length) return '';
    const parts = [`${counts.family} ${local(counts.family > 1 ? 'sorties famille' : 'sortie famille','family','عائلية')}`];
    if (counts.offHours) parts.push(`${counts.offHours} ${c.offHoursSlot.toLowerCase()}`);
    if (counts.watch) parts.push(`${counts.watch} ${c.watch.toLowerCase()}`);
    if (counts.longTrip) {
      const trips = counts.longTrip > 1 ? local('longs trajets','long trips','رحلات طويلة') : c.longTripSlot.toLowerCase();
      parts.push(`${counts.longTrip} ${trips}`);
    }
    return parts.join(' · ');
  }

  function renderNavigation(result) {
    const c = copy();
    const rows = navigationRows(result);
    const content = rows.length ? rows.map((row, index) => {
      const item = row.windowItem;
      const destination = row.destination;
      const tripMode = String(item.trip_mode || destination.trip_mode || '');
      const routeKind = String(item.route_kind || destination.route_kind || '');
      const longTrip = tripMode === 'one_way_multi_day' || ['long_trip_one_way', 'offshore_one_way_beta'].includes(routeKind);
      const offHours = String(row.category || item.category || '').toLowerCase() === 'off_hours';
      const watch = String(row.category || item.category || '').toLowerCase() === 'watch';
      const prudent = String(item.family_tier || destination.family_tier || '').toLowerCase() === 'prudent';
      const late = (result?.late_rows || []).some((candidate) => (
        candidate === row || rowMatchesWindow(candidate, {
          slug:row.destination?.dest_slug || '',
          start:row.windowItem?.start || '',
          end:row.windowItem?.end || '',
          direction:row.windowItem?.direction || '',
        })
      ));
      const tone = late ? 'in-progress' : longTrip ? 'travel' : offHours ? 'off-hours' : watch ? 'watch' : prudent ? 'prudent' : '';
      const label = late ? c.inProgress : longTrip ? c.longTripSlot : offHours ? c.offHoursSlot : watch ? c.review : prudent ? c.cautious : 'FAMILY GO';
      const origin = item.origin_name || '';
      const target = item.destination_name || destination.dest_name || destination.dest_slug || '—';
      const name = longTrip && origin ? `${origin} → ${target}` : target;
      const duration = Math.max(0, (new Date(item.end) - new Date(item.start)) / 3600000);
      const direction = item.direction === 'outbound' ? c.outbound : item.direction === 'return' ? c.return : '';
      const beta = item.beta || destination.beta ? c.beta : '';
      const contextDetails = [direction, beta].filter(Boolean).join(' · ');
      const required = Number(item.required_hours ?? destination.required_hours);
      const requiredLabel = Number.isFinite(required) ? `${required} h` : '—';
      const remaining = Math.max(0, (new Date(item.end) - Date.now()) / 3600000);
      const remainingLabel = `${Math.floor(remaining)} h ${String(Math.floor((remaining % 1) * 60)).padStart(2,'0')} min`;
      const quality = forecastQuality(row);
      const confidenceDetails = item.confidence_details || destination.confidence_details || {};
      const modelCount = Number(confidenceDetails.min_wind_models_per_hour || 0);
      const modelAgreement = Number.isFinite(modelCount) && modelCount > 0 ? `<small class="simple-window-models">✓ ${Math.round(modelCount)} ${esc(c.modelsAgree)}</small>` : '';
      const route = window.FABLEMapUI?.describeWindowRoute?.({
        file:destination.dest_slug,originFile:item.origin_slug || '',destinationFile:item.destination_slug || '',oneWay:longTrip,
      }) || window.FABLEMapUI?.describe?.(destination.dest_slug) || null;
      const routeDetails = route?.local
        ? `<div class="simple-window-route"><div class="simple-window-route-row"><span aria-hidden="true">⚓</span><strong>${esc(c.localDeparture)} · ${esc(route.label)}</strong></div></div>`
        : route
          ? `<div class="simple-window-route"><div class="simple-window-route-row"><span aria-hidden="true">⛵</span><strong>${esc(route.transit_label)} · ${esc(route.label)}<small>${esc(`${route.distance_km.toFixed(1)} km · ${route.distance_nm.toFixed(1)} NM`)}</small></strong></div><div class="simple-window-route-row"><span aria-hidden="true">🧭</span><strong>${esc(c.assumedSpeed)} · ${esc(route.speed_label)}</strong></div>${route.one_way ? '' : `<div class="simple-window-route-row"><span aria-hidden="true">⚓</span><strong>${esc(route.anchor_label)} · ${esc(c.timeOnZone)}</strong></div>`}<div class="simple-window-route-meta"><span>${esc(c.duration)} ${esc(`${duration.toFixed(duration % 1 ? 1 : 0)} h`)}</span><span>${esc(c.required)} ${esc(requiredLabel)}</span></div><div class="simple-window-route-winds" data-simple-route-winds="${index}" aria-live="polite"><span class="simple-window-wind-title">${esc(c.routeWind)}</span><div class="simple-window-wind-flow"><span class="simple-window-wind-leg"><i class="simple-window-wind-dot" aria-hidden="true"></i><strong>${esc(route.one_way ? c.departure : c.outbound)}</strong><small data-simple-wind="${route.one_way ? 'departure' : 'outbound'}">…</small></span>${route.one_way || route.requires_return ? `<span class="simple-window-wind-arrow" aria-hidden="true">→</span><span class="simple-window-wind-leg return"><i class="simple-window-wind-dot" aria-hidden="true"></i><strong>${esc(route.one_way ? c.arrival : c.return)}</strong><small data-simple-wind="${route.one_way ? 'arrival' : 'return'}">…</small></span>` : ''}</div></div></div>`
          : '';
      const status = late ? `<small class="simple-window-status">${esc(c.remaining)} : ${esc(remainingLabel)} · ${esc(c.fullDurationUnavailable)} (${esc(requiredLabel)})</small>` : '';
      const warning = late ? `<p class="simple-window-warning">⚠️ ${esc(c.fullDurationUnavailable)} : ${esc(c.required)} ${esc(requiredLabel)}.</p>` : '';
      const expanded = rowMatchesWindow(row);
      return `<article class="simple-window-item${late ? ' in-progress' : ''}${expanded ? ' expanded' : ''}"><button class="simple-window-card" data-simple-action="window-details" data-simple-window-index="${index}" type="button" aria-expanded="${expanded}" aria-controls="simple-window-details-${index}"><span class="simple-window-heading"><strong class="simple-window-name">${esc(name)}</strong><span class="simple-window-badge ${tone}">${esc(label)}</span></span><span class="simple-window-quality" data-quality-level="${esc(quality.level)}"><span>${esc(c.forecastQuality)}</span><span class="quality-bars" aria-hidden="true"><i></i><i></i><i></i></span><strong>${esc(quality.label)}</strong></span><small class="simple-window-time"><bdi dir="ltr">${esc(timeRange(item))}</bdi> · ${esc(`${duration.toFixed(duration % 1 ? 1 : 0)} h`)}${contextDetails ? ` · ${esc(contextDetails)}` : ''}</small>${modelAgreement}${status}<span class="simple-window-arrow" aria-hidden="true">›</span></button><div id="simple-window-details-${index}" class="simple-window-details"${expanded ? '' : ' hidden'}>${routeDetails}${late ? `<div class="simple-window-detail"><span>${esc(c.remaining)}</span><strong>${esc(remainingLabel)}</strong></div>` : ''}${warning}<button class="simple-window-map" data-simple-action="map-window" data-simple-window-index="${index}" type="button">${esc(c.showOnMap)}</button></div></article>`;
    }).join('') : `<div class="simple-empty">${esc(c.noWindow)}</div>`;
    return `<section id="simple-navigation" class="simple-panel"><div class="simple-panel-head"><h2>${esc(c.windows)} <span class="simple-panel-note">(${esc(dayLabel(dayKey(state.activeDay),state.activeDay))})</span></h2><span class="simple-panel-note">${esc(navigationNote(rows))}</span></div><div class="simple-navigation">${content}</div></section>`;
  }
  async function hydrateWindowRoute(index, row) {
    const host = document.querySelector(`[data-simple-route-winds="${index}"]`);
    const item = row?.windowItem;
    const file = row?.destination?.dest_slug;
    if (!host || !item || !file || host.dataset.loaded === '1') return;
    host.dataset.loaded = '1';
    try {
      const oneWay = item.same_day_round_trip_required === false || item.trip_mode === 'one_way_multi_day';
      const summary = await window.FABLEMapUI?.describeWindow?.({
        file,start:item.start,end:item.end,originFile:item.origin_slug || '',destinationFile:item.destination_slug || '',oneWay,
      });
      if (!host.isConnected || !summary) return;
      const outbound = host.querySelector('[data-simple-wind="outbound"]');
      const inbound = host.querySelector('[data-simple-wind="return"]');
      const departure = host.querySelector('[data-simple-wind="departure"]');
      const arrival = host.querySelector('[data-simple-wind="arrival"]');
      // Le degre et le cardinal disent deux fois la meme chose. Sur mobile on
      // garde la fleche + le cardinal afin que les deux jambes tiennent sur
      // une ligne sans tronquer la vitesse du vent.
      const compactWind = (value) => String(value || '—')
        .replace(/\s+\d+°(?=\s|$)/, '')
        .replace(/\s*\(([^\s)]+)[^)]*\)/, ' $1');
      const setWind = (node, value) => {
        if (!node) return;
        node.textContent = compactWind(value);
        node.title = String(value || '—');
      };
      setWind(outbound, summary.outbound_wind);
      setWind(inbound, summary.return_wind);
      setWind(departure, summary.departure_wind);
      setWind(arrival, summary.arrival_wind);
    } catch {
      host.querySelectorAll('[data-simple-wind]').forEach((node) => { node.textContent = '—'; });
    }
  }
  function toneForState(value) {
    return {
      GO_FAMILY:'good', GO_PRUDENT:'prudent', WATCH:'watch', OFF_HOURS:'off-hours', TRAVEL_ONLY:'travel',
      STALE:'stale', NO_DATA:'unavailable', NO_GO:'blocked',
    }[value] || 'loading';
  }
  function renderDays() {
    const c = copy();
    return [0, 1, 2].map((index) => {
      const key = dayKey(index);
      const result = verdictForDay(index);
      const best = result?.row || null;
      const startHour = best ? tunisHour(best.windowItem.start) : 0;
      const duration = best ? Math.max(1, (new Date(best.windowItem.end) - new Date(best.windowItem.start)) / 3600000) : 0;
      const width = Math.min(100, Math.max(12, duration / 16 * 100));
      const offset = Math.min(88, Math.max(0, (startHour - 5) / 16 * 100));
      const tone = toneForState(result?.state);
      const label = {
        GO_FAMILY:c.good, GO_PRUDENT:c.cautious, WATCH:c.watch, OFF_HOURS:c.offHoursSlot, TRAVEL_ONLY:c.longTripSlot,
        STALE:c.unavailable, NO_DATA:c.unavailable,
      }[result?.state] || (result?.state === 'NO_GO' ? c.noGo : c.loading);
      const counts = result?.counts || {};
      const lateCount = result?.late_rows?.length || 0;
      // On compte les fenetres famille, comme la Vue Famille. `counts.total`
      // additionnait hors horaires, watch et chaque heure de depart des longs
      // trajets : il affichait 49 pour une journee a 4 sorties.
      const familyText = `${counts.family || 0} ${c.options}`;
      const tripText = counts.longTrip ? ` · ${counts.longTrip} ${c.longTripSlot.toLowerCase()}` : '';
      const countText = lateCount && !counts.family && !counts.longTrip
        ? `${lateCount} ${c.inProgress.toLowerCase()}`
        : `${familyText}${tripText}`;
      const windowText = best ? `${formatTime(best.windowItem.start)}–${formatTime(best.windowItem.end)} · ${countText}` : countText;
      const selected = index === state.activeDay;
      return `<button id="simple-day-tab-${index}" class="simple-day ${tone}" data-simple-day="${index}" type="button" role="tab" aria-selected="${selected}" aria-controls="simple-selected-day-content" tabindex="${selected ? 0 : -1}"${selected ? ' aria-current="date"' : ''}><span class="simple-day-heading"><span class="simple-day-title">${esc(dayLabel(key,index))}</span><time class="simple-day-calendar" datetime="${esc(key)}">${esc(shortDate(key))}</time></span><strong class="simple-day-state">${esc(label)}</strong><span class="simple-day-date">${esc(windowText)}</span><span class="simple-day-track" aria-hidden="true"><span class="simple-day-segment" style="width:${width}%;margin-left:${best ? offset : 0}%"></span></span></button>`;
    }).join('');
  }

  function render() {
    const root = document.getElementById('simple-view');
    if (!root) return;
    const c = copy();
    const result = verdictForDay();
    const selectedTone = toneForState(result?.state);
    const best = result?.row || null;
    const contextRow = best || result?.late_rows?.[0] || null;
    const lateDetail = result?.late_rows?.length ? `${c.inProgress} : ${c.fullDurationUnavailable}.` : '';
    const presentation = {
      GO_FAMILY:{tone:'good', title:c.possible, icon:'✓', detail:''},
      GO_PRUDENT:{tone:'prudent', title:c.prudent, icon:'⚠️', detail:''},
      WATCH:{tone:'watch', title:c.watch, icon:'◐', detail:c.watchDetail},
      OFF_HOURS:{tone:'off-hours', title:c.offHours, icon:'🕒', detail:c.offHoursDetail},
      TRAVEL_ONLY:{tone:'travel', title:c.travelOnly, icon:'🧭', detail:c.travelOnlyDetail},
      STALE:{tone:'blocked', title:c.staleTitle, icon:'⚠️', detail:c.stale},
      NO_DATA:{tone:'blocked', title:c.noDataTitle, icon:'⛔', detail:c.missing},
      NO_GO:{tone:'blocked', title:c.blocked, icon:'⛔', detail:lateDetail || c.conditions},
    }[result?.state] || {tone:'blocked', title:c.loading, icon:'⏳', detail:''};
    const blocked = result?.blocker || result?.spot || null;
    const blockedForDay = blocked ? {
      ...blocked,
      diagnostics:blocked.daily_diagnostics?.[result?.selected_day] || blocked.diagnostics || {},
    } : null;
    const destination = best ? best.destination.dest_name || best.destination.dest_slug :
      state.forecast?.meta?.name || blocked?.dest_name || '';
    const noGo = result?.state === 'NO_GO';
    const unavailable = !result || ['NO_DATA','STALE'].includes(result.state);
    const reading = noGo ? currentReading() : '';
    const active = document.activeElement;
    const restore = root.contains(active) ? active.dataset.simpleAction : null;
    const keepReasons = root.querySelector('#simple-reasons:not([hidden])') &&
      root.dataset.day === dayKey(state.activeDay) && root.dataset.place === destination;
    const keepMenu = root.querySelector('#simple-more-menu:not([hidden])');
    root.dataset.day = dayKey(state.activeDay);
    root.dataset.place = destination;
    const windowText = best ? timeRange(best.windowItem) : c.noWindow;
    const quality = forecastQuality(contextRow);
    const generatedAt = state.windows?.generated_at || state.status?.generated_at;
    const reason = lateDetail || blockerText(blockedForDay) || local(
      'Aucun créneau famille validé. Le motif du trajet est indisponible.',
      'No confirmed family outing. Route details unavailable.',
      'لا توجد فترة عائلية مؤكدة. سبب القرار غير متاح.');
    if (noGo) presentation.detail = reason;
    const future = noGo && state.activeDay === 0 ? [verdictForDay(1),verdictForDay(2)].find(v => v?.row) : null;
    const futureLabel = future && {
      GO_FAMILY:c.possible, GO_PRUDENT:c.prudent, WATCH:c.watch, OFF_HOURS:c.offHoursSlot,
      TRAVEL_ONLY:c.longTripSlot,
    }[future.state];
    const showActivities = !unavailable && !!activityRow() && result.state !== 'TRAVEL_ONLY';
    const canExplain = noGo && !!blockedForDay?.diagnostics?.first_blocker;
    const reasonChecks = window.FABLEDecisionWidgets?.checksHtml(blockedForDay,state.rules,lang()) || '';
    const dataState = state.loading ? `<div class="simple-data-state" role="status">⏳ ${esc(c.loading)}</div>` : state.error ? `<div class="simple-data-state error" role="alert">⚠️ ${esc(c.missing)}</div>` : result?.state === 'STALE' ? `<div class="simple-data-state stale" role="alert">⚠️ ${esc(c.stale)}</div>` : '';
    const marineState = hasMarineDataError(state.windows) ? `<div class="simple-data-state marine" role="alert">${esc(c.marineMissing)}</div>` : '';
    root.innerHTML = `<div class="simple-shell">${dataState}${marineState}<div class="simple-day-context ${selectedTone}" data-selected-tone="${selectedTone}">
      <section id="simple-three-days" class="simple-panel simple-day-selector"><div class="simple-panel-head"><h2>${esc(c.planning)}</h2><span class="simple-panel-note">${generatedAt ? esc(c.updated) + ' ' + esc(formatTime(generatedAt)) + ' · ' : ''}${local('Tunis','Tunis','تونس')}</span></div><div class="simple-days" role="tablist" aria-label="${esc(c.planning)}">${renderDays()}</div></section>
      <div id="simple-selected-day-content" class="simple-selected-day-content" role="tabpanel" aria-labelledby="simple-day-tab-${state.activeDay}" tabindex="0">
      <section id="simple-decision" class="simple-hero ${presentation.tone}" data-verdict-state="${esc(result?.state || 'LOADING')}" aria-live="polite">
        <div class="simple-hero-grid"><div>
        <div class="port-line">${!unavailable && destination ? esc(destination) + ' · ' : ''}${esc(shortDate(dayKey(state.activeDay)))}</div>
        <h1 class="simple-verdict">${esc(presentation.title)}</h1>
        ${best ? `<div class="simple-window"><bdi dir="ltr">${esc(windowText)}</bdi></div>` : ''}
        ${presentation.detail ? `<p class="simple-hero-detail">${esc(presentation.detail)}</p>` : ''}
        ${reading ? `<p class="port-reading">${esc(reading)}</p>` : ''}
        <div class="simple-actions">${displayRows(result).length ? `<button class="simple-action primary" data-simple-action="windows" type="button">${esc(c.viewWindows)}</button><button class="simple-action" data-simple-action="map" type="button">${esc(c.map)}</button>` : `<button ${canExplain ? '' : 'hidden'} class="simple-action primary" aria-expanded="false" aria-controls="simple-reasons" data-simple-action="reasons" type="button">${esc(c.why)}</button><button class="simple-action" data-simple-action="map" type="button">${esc(c.map)}</button>`}</div>
        <div id="simple-reasons" class="simple-reasons" hidden><div class="simple-reasons-head"><span class="simple-reasons-title">${esc(c.whyNoGo)}</span><span class="simple-reason-status">${esc(c.blocking)}</span></div><div class="simple-reason-row"><span class="simple-reason-mark" aria-hidden="true">×</span><div><strong>${esc(reason)}</strong><small>${esc(c.primaryCause)} · ${esc(blocked?.dest_name || blocked?.dest_slug || '—')}</small></div></div>${reasonChecks}</div></div>
        <aside ${contextRow ? '' : 'hidden'} class="simple-confidence" data-quality-level="${esc(quality.level)}" aria-label="${esc(c.forecastQuality)} : ${esc(quality.label)}"><span class="simple-confidence-label">${esc(c.forecastQuality)}</span><div class="quality-value"><span class="quality-bars" aria-hidden="true"><i></i><i></i><i></i></span><strong>${esc(quality.label)}</strong></div></aside></div>
      </section>
      ${noGo ? gustChart() : ''}
      ${futureLabel ? `<aside class="port-next"><strong>${esc(futureLabel)} · ${esc(future.row.destination.dest_name)}</strong>
        <bdi dir="ltr">${esc(timeRange(future.window))}</bdi></aside>` : ''}
      ${unavailable ? '' : renderTimeline(result?.rows || [], result?.counts || {})}
      ${unavailable ? '' : renderNavigation(result) + renderConditions(contextRow)}
      ${showActivities ? renderActivities(activityRow()) : ''}
      </div>
      </div>
    </div><div id="simple-more-menu" class="simple-more-menu" hidden><button class="simple-more-action" data-simple-action="conditions" ${unavailable ? 'hidden' : ''} type="button">${esc(c.conditionsMenu)}</button><button class="simple-more-action" data-simple-action="activities" ${showActivities ? '' : 'hidden'} type="button">${esc(c.activitiesMenu)}</button><button class="simple-more-action" data-simple-action="family" type="button">${esc(c.familyMenu)}</button></div><nav class="simple-bottom-nav" aria-label="${esc(c.enter)}"><button class="simple-nav-action active" data-simple-action="decision" type="button">${navIcon('decision')}${esc(c.decision)}</button><button class="simple-nav-action" data-simple-action="days" type="button">${navIcon('days')}${esc(c.days)}</button><button class="simple-nav-action" data-simple-action="map" type="button">${navIcon('map')}${esc(c.map)}</button><button class="simple-nav-action" data-simple-action="more" type="button" aria-expanded="false" aria-controls="simple-more-menu">${navIcon('more')}${esc(c.more)}</button></nav>`;
    const slider = root.querySelector('#port-hour');
    if (slider) {
      slider.addEventListener('input', () => {
        const {series, points, labels} = state.gustSeries;
        const i = Number(slider.value);
        const cursor = root.querySelector('.port-gusts circle');
        state.gustTime = series[i].time;
        cursor.setAttribute('cx',points[i][0]);
        cursor.setAttribute('cy',points[i][1]);
        slider.setAttribute('aria-valuetext',labels[i]);
        root.querySelector('#port-reading').textContent = labels[i];
      });
      if (active.id === slider.id) slider.focus({preventScroll:true});
    }
    if (keepReasons && canExplain) root.querySelector('[data-simple-action="reasons"]').click();
    if (keepMenu) {
      root.querySelector('#simple-more-menu').hidden = false;
      root.querySelector('[data-simple-action="more"]').setAttribute('aria-expanded','true');
    }
    if (active?.dataset?.simpleDay) root.querySelector('[aria-selected="true"]')?.focus({preventScroll:true});
    if (restore) {
      const buttons = [...root.querySelectorAll('[data-simple-action]')];
      const target = buttons.find(el => el.dataset.simpleAction === restore &&
        (active.dataset.simpleWindowIndex == null || el.dataset.simpleWindowIndex === active.dataset.simpleWindowIndex));
      target?.focus({preventScroll:true});
    }
    const selectedIndex = navigationRows(result).findIndex((row) => rowMatchesWindow(row));
    if (selectedIndex >= 0) {
      const selectedRow = navigationRows(result)[selectedIndex];
      queueMicrotask(() => hydrateWindowRoute(selectedIndex, selectedRow));
    }
  }

  function setMode(mode, persist = true) {
    const simple = mode === SIMPLE_MODE;
    document.body.classList.remove('simple-map-open');
    document.body.classList.toggle('simple-board-mode', simple);
    if (simple) {
      document.body.classList.remove('family-board-mode', 'expert-board-mode', 'simplified-view');
      if (persist) localStorage.setItem(MODE_KEY, SIMPLE_MODE);
      render();
      window.scrollTo({top:0,behavior:'smooth'});
    } else {
      document.body.classList.remove('simple-board-mode');
      if (persist) localStorage.setItem(MODE_KEY, 'family');
      document.getElementById('viewToggleBtn')?.click();
      if (!persist) localStorage.setItem(MODE_KEY, SIMPLE_MODE);
    }
  }
  async function loadForecast(best) {
    const destinations = state.windows?.windows || [];
    const slug = best?.destination?.dest_slug || navigationContext().port
      || state.windows?.home_slug || destinations[0]?.dest_slug;
    const request = ++state.forecastRequest;
    state.assessment = [];
    state.forecast = {};
    if (!slug) return;
    const source = destinations.find(d => d.dest_slug === slug);
    const path = source?.hourly_assessment?.path;
    const read = async file => {
      const response = await (window.FABLEData?.fetch || fetch)(file,{cache:'no-store'});
      return response.ok ? response.json() : null;
    };
    const [forecast, assessment] = await Promise.all([
      read(slug).catch(() => null),
      !best && path ? read(path).catch(() => null) : null,
    ]);
    if (request !== state.forecastRequest) return;
    state.forecast = forecast || {};
    state.assessment = assessment?.generated_at === state.windows?.generated_at && Array.isArray(assessment?.hours)
      ? assessment.hours : [];
    if (!forecast) state.error = 'forecast-unavailable';
  }
  function openFamilyTab(tab) {
    const selectedKey = dayKey(state.activeDay);
    window.FABLENavigationContext?.setDay?.(selectedKey, {source:'simple-open-family'});
    window.FABLEDaySelection?.setSelectedDay?.(selectedKey, {persist:true, announce:false});
    setMode('family', false);
    setTimeout(() => document.querySelector(`[data-family-tab="${tab}"]`)?.click(), 120);
  }
  function openSelectedMap(best = bestForDisplayDay()) {
    const slug = best?.destination?.dest_slug;
    document.body.classList.add('simple-map-open');
    const item = best?.windowItem || {};
    if (slug && item.start && item.end) {
      window.FABLENavigationContext?.selectWindow?.({
        slug, start:item.start, end:item.end, direction:item.direction || '',
      }, {source:'simple-map'});
    } else if (slug) {
      window.FABLENavigationContext?.setPort?.(slug, {source:'simple-map'});
    }
    // FABLEMapUI waits for two animation frames before measuring Leaflet.
    // The map is hidden until simple-map-open is applied, so measuring it
    // synchronously produces incorrect bounds on the first visit.
    if (window.FABLEMapUI?.openWindow && slug) {
      window.FABLEMapUI.openWindow({file:slug, start:item.start, end:item.end, direction:item.direction || ''});
    } else {
      window.FABLEMapUI?.open?.(slug);
    }
    setTimeout(() => {
      document.getElementById('map-card')?.scrollIntoView({block:'start'});
    }, 100);
  }
  let refreshPromise = null;
  function refresh() {
    if (!refreshPromise) refreshPromise = refreshData().finally(() => { refreshPromise = null; });
    return refreshPromise;
  }
  async function refreshData() {
    state.loading = true; state.error = ''; if (!state.status) render();
    try {
      state.verdictModule ||= await import('./js/verdict.js');
      const [windowsResponse, statusResponse, recommendationsResponse, rulesResponse] = await Promise.all([
        (window.FABLEData?.fetch || fetch)('windows.json',{cache:'no-store'}),
        (window.FABLEData?.fetch || fetch)('status.json',{cache:'no-store'}),
        (window.FABLEData?.fetch || fetch)('recommendations.json',{cache:'no-store'}).catch(() => null),
        (window.FABLEData?.fetch || fetch)('rules.normalized.json',{cache:'no-store'}).catch(() => null),
      ]);
      state.windows = windowsResponse.ok ? await windowsResponse.json() : null;
      state.status = statusResponse.ok ? await statusResponse.json() : null;
      state.recommendations = recommendationsResponse?.ok ? await recommendationsResponse.json() : {};
      state.rules = rulesResponse?.ok ? await rulesResponse.json() : {};
      if (!windowsResponse.ok || !statusResponse.ok) state.error = 'published-data-unavailable';
      window.FABLENavigationContext?.reconcile?.(state.windows, {
        validDays:[0, 1, 2].map(dayKey), source:'simple-refresh',
      });
      state.activeDay = selectedDayOffset(navigationContext().day || dayKey(0));
      await loadForecast(activityRow());
    } catch { state.windows = null; state.status = null; state.assessment = []; state.forecast = {}; state.recommendations = {}; state.rules = {}; state.error = 'network'; }
    state.loading = false;
    render();
  }
  function build() {
    installStyles();
    const headerTools = document.querySelector('.hdr-tools');
    const dashboard = document.getElementById('dashboard-content');
    if (!headerTools || !dashboard) return;
    if (!document.getElementById('simpleViewBtn')) {
      const button = document.createElement('button');
      button.id = 'simpleViewBtn'; button.type = 'button'; button.className = 'btn simple-entry';
      button.textContent = `${copy().trySimple}`;
      button.addEventListener('click', () => setMode(SIMPLE_MODE));
      headerTools.insertBefore(button, document.getElementById('viewToggleBtn'));
      document.dispatchEvent(new CustomEvent('fable:simple-view-ready'));
    }
    if (!document.getElementById('simple-view')) {
      const view = document.createElement('main'); view.id = 'simple-view';
      dashboard.insertAdjacentElement('beforebegin', view);
      view.addEventListener('click', async (event) => {
        const action = event.target.closest('[data-simple-action]')?.dataset.simpleAction;
        if (action === 'reasons') {
          const panel = document.getElementById('simple-reasons'); const button = event.target.closest('button');
          panel.hidden = !panel.hidden; button.setAttribute('aria-expanded', String(!panel.hidden)); button.textContent = panel.hidden ? copy().why : copy().hide;
        }
        if (action === 'windows') document.getElementById('simple-navigation')?.scrollIntoView({behavior:'smooth',block:'start'});
        if (action === 'window-details') {
          const button = event.target.closest('[data-simple-window-index]');
          const panel = document.getElementById(`simple-window-details-${button?.dataset.simpleWindowIndex}`);
          const opening = panel?.hidden;
          view.querySelectorAll('.simple-window-details').forEach((item) => { item.hidden = true; });
          view.querySelectorAll('[data-simple-action="window-details"]').forEach((item) => item.setAttribute('aria-expanded', 'false'));
          view.querySelectorAll('.simple-window-item').forEach((item) => item.classList.remove('expanded'));
          const rows = navigationRows(verdictForDay());
          window.FABLENavigationContext?.clearWindow?.({source:'simple-view'});
          if (panel && opening) {
            panel.hidden = false;
            button.setAttribute('aria-expanded', 'true');
            button.closest('.simple-window-item')?.classList.add('expanded');
            const index = Number(button.dataset.simpleWindowIndex);
            const row = rows[index] || null;
            if (row) {
              window.FABLENavigationContext?.selectWindow?.({
                slug: row.destination?.dest_slug || '',
                start: row.windowItem?.start || '',
                end: row.windowItem?.end || '',
                direction: row.windowItem?.direction || '',
              }, {source:'simple-view'});
              await loadForecast(row);
              render();
            }
          } else {
            render();
          }
          refreshActivities();
        }
        if (action === 'more') {
          const menu = document.getElementById('simple-more-menu');
          const button = event.target.closest('button');
          const opening = menu?.hidden;
          if (menu) menu.hidden = !opening;
          button?.setAttribute('aria-expanded', String(Boolean(opening)));
          button?.classList.toggle('active', Boolean(opening));
          if (opening) menu?.querySelector('button')?.focus();
        }
        if (action === 'conditions') document.getElementById('simple-conditions')?.scrollIntoView({behavior:'smooth',block:'start'});
        if (action === 'activities') document.getElementById('simple-activities')?.scrollIntoView({behavior:'smooth',block:'start'});
        if (action === 'family') setMode('family');
        if (action === 'map') openSelectedMap();
        if (action === 'map-window') {
          const index = Number(event.target.closest('[data-simple-window-index]')?.dataset.simpleWindowIndex);
          const row = navigationRows(verdictForDay())?.[index] || null;
          openSelectedMap(row);
        }
        if (action === 'days') document.getElementById('simple-three-days')?.scrollIntoView({behavior:'smooth',block:'start'});
        if (action === 'decision') document.getElementById('simple-decision')?.scrollIntoView({behavior:'smooth',block:'start'});
        if (['conditions', 'activities'].includes(action)) {
          const menu = document.getElementById('simple-more-menu');
          if (menu) menu.hidden = true;
          const more = view.querySelector('[data-simple-action="more"]');
          more?.setAttribute('aria-expanded', 'false');
          more?.classList.remove('active');
        }
        if (['decision', 'days'].includes(action)) {
          view.querySelectorAll('.simple-nav-action').forEach((button) => button.classList.toggle('active', button.dataset.simpleAction === action));
        }
        const dayButton = event.target.closest('[data-simple-day]');
        const day = dayButton?.dataset.simpleDay;
        if (day !== undefined) {
          state.activeDay = Number(day);
          const selectedKey = dayKey(state.activeDay);
          window.FABLENavigationContext?.setDay?.(selectedKey, {source:'simple-view'});
          window.FABLEDaySelection?.setSelectedDay?.(selectedKey, {persist:true, announce:true});
          state.loading = true; state.assessment = []; state.forecast = {}; render();
          loadForecast(activityRow()).finally(() => {
            state.loading = false; render();
            document.querySelector(`[data-simple-day="${day}"]`)?.focus();
          });
        }
      });
      view.addEventListener('keydown', (event) => {
        const menu = document.getElementById('simple-more-menu');
        if (event.key === 'Escape' && menu && !menu.hidden) {
          menu.hidden = true;
          const more = view.querySelector('[data-simple-action="more"]');
          more?.setAttribute('aria-expanded', 'false');
          more?.classList.remove('active');
          more?.focus();
          return;
        }
        const tab = event.target.closest('[data-simple-day][role="tab"]');
        if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const current = Number(tab.dataset.simpleDay);
        const rtl = document.documentElement.dir === 'rtl';
        const step = event.key === 'ArrowRight' ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (current + step + 3) % 3;
        view.querySelector(`[data-simple-day="${next}"]`)?.click();
      });
    }
    const initialDay = navigationContext().day || localStorage.getItem('fable_selected_day') || dayKey(0);
    window.FABLENavigationContext?.setDay?.(initialDay, {source:'simple-start'});
    state.activeDay = selectedDayOffset(initialDay);
    refresh();
    let savedMode = localStorage.getItem(MODE_KEY);
    if (!localStorage.getItem(SIMPLE_DEFAULT_KEY)) {
      localStorage.setItem(SIMPLE_DEFAULT_KEY, '1');
      localStorage.setItem(MODE_KEY, SIMPLE_MODE);
      savedMode = SIMPLE_MODE;
    }
    if (!savedMode || savedMode === SIMPLE_MODE) setTimeout(() => setMode(SIMPLE_MODE, false), 0);
    document.addEventListener('fable:dashboard-updated', refresh);
    setInterval(refresh, 60 * 1000);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
    window.addEventListener('fable:map-ui-ready', render);
    const updateLanguage = () => setTimeout(() => { document.getElementById('simpleViewBtn').textContent = `${copy().trySimple}`; render(); }, 0);
    document.getElementById('langToggle')?.addEventListener('click', updateLanguage);
    window.addEventListener('fable:languagechange', updateLanguage);
    window.addEventListener('fable:navigation-context-changed', (event) => {
      if (event.detail?.source === 'simple-view' || event.detail?.source === 'simple-map') return;
      const context = event.detail?.context || navigationContext();
      const offset = selectedDayOffset(context.day || '');
      const changes = event.detail?.changes || [];
      const dayChanged = changes.includes('day') && offset !== state.activeDay;
      const selectionChanged = changes.includes('port') || changes.includes('window');
      if (!dayChanged && !selectionChanged) return;
      if (dayChanged) state.activeDay = offset;
      state.loading = true;
      render();
      loadForecast(activityRow()).finally(() => { state.loading = false; render(); });
    });
    // Compatibilite si le module de contexte n'a pas pu etre charge.
    window.addEventListener('fable:day-selected', (event) => {
      if (window.FABLENavigationContext) return;
      const offset = selectedDayOffset(event.detail?.dateKey || '');
      if (offset === state.activeDay) return;
      state.activeDay = offset;
      state.loading = true;
      render();
      loadForecast(bestForDisplayDay()).finally(() => { state.loading = false; render(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build, {once:true}); else build();
})();
