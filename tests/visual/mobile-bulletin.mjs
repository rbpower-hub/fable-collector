import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({
  headless: true, channel: process.env.FABLE_CHROME_CHANNEL || undefined,
});
try {
  const page = await browser.newPage({
    viewport:{width:390,height:844}, isMobile:true, hasTouch:true,
    locale:'fr-FR', timezoneId:'America/Montreal',
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const now = new Date('2026-12-27T22:30:00+01:00');
  await page.clock.setFixedTime(now);
  const times = Array.from({length:72},(_,i) =>
    new Date(Date.parse('2026-12-27T20:00Z') + i*3600000).toISOString().slice(0,16));
  const spot = {slug:'gammarth-port',name:'Gammarth',path:'gammarth-port.json',lat:36.92,lon:10.28};
  const status = {generated_at:'2026-12-27T20:59:00+01:00',build_ok:true};
  const catalog = {
    'status.json':status,
    'index.json':{...status,spots:[spot],home:spot.slug,tz:'Africa/Tunis'},
    'sites.normalized.json':{sites:[spot]},
    'rules.normalized.json':{},
    'windows.json':{windows:[{dest_slug:spot.path,windows:[{
      start:'2026-12-29T18:00:00+01:00',end:'2026-12-30T00:00:00+01:00',category:'off_hours',
    }]}]},
    [spot.path]:{hourly:{time:times,wind_speed_10m:times.map(()=>36),
      wind_gusts_10m:times.map((_,i)=>i===2?71:58),hs:times.map(()=>1.62),
      tp:times.map(()=>5),visibility:times.map(()=>null)}},
  };
  await page.route(/\.json(?:\?|$)/, route => {
    const name = new URL(route.request().url()).pathname.split('/').pop();
    return catalog[name] ? route.fulfill({json:catalog[name]}) : route.fulfill({status:404,body:'{}'});
  });
  const base = process.env.FABLE_VISUAL_URL || 'http://127.0.0.1:4173/';
  await page.goto(new URL('mobile/',base).href);
  const hero = page.locator('.fb-bulletin');
  assert.match(await hero.innerText(),/Hors horaires familiaux.*29 à 18:00.*30 à 00:00/);
  assert.equal(await page.locator('.fb-readout__hour').innerText(),'22:00');
  await page.locator('[data-range="2026-12-29"]').click();
  await page.getByText('Tableau',{exact:true}).click();
  const old = await hero.elementHandle();
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await old.waitForElementState('hidden');
  await page.waitForSelector('[data-busy="false"] .fb-bulletin');
  assert.equal(await page.locator('[data-range="2026-12-29"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator(':focus').textContent(),'Tableau');
  assert.equal(await hero.getAttribute('data-verdict'),'OFF_HOURS');
  delete catalog['windows.json'];
  await page.reload();
  assert.match(await hero.innerText(),/indisponible/);
  assert.doesNotMatch(await hero.innerText(),/visibilité 0/);
  await page.clock.setFixedTime(new Date('2026-12-28T06:00Z'));
  await page.reload();
  await page.waitForSelector('.fb-error');
  assert.equal(await hero.count(),0);
  assert.equal(await page.locator('.fb-freshness__dot').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS /mobile/ · heure de Tunis, créneau, reconnexion et mode dégradé');
} finally {
  await browser.close();
}
