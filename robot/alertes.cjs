// Robot des alertes : lit les données, calcule les alertes (mêmes règles que l'appli)
// et envoie des notifications push aux appareils abonnés, sans doublon.
const webpush = require('web-push');
const Regles = require('../regles.js');

const { APP_KEY, SUPA_URL, SUPA_ANON, VAPID_PUBLIC, VAPID_PRIVATE, TEST } = process.env;
const TZ_MIN = 60; // Bénin : UTC+1, sans heure d'été

async function rpc(fn, body) {
  const r = await fetch(`${SUPA_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SUPA_ANON, Authorization: 'Bearer ' + SUPA_ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${fn} : HTTP ${r.status} ${await r.text()}`);
  return r.json();
}

(async () => {
  webpush.setVapidDetails('mailto:robot@mon-organisation.invalid', VAPID_PUBLIC, VAPID_PRIVATE);
  const rows = await rpc('app_pull', { k: APP_KEY });
  const D = {};
  for (const r of rows) (D[r.col] = D[r.col] || []).push({ id: r.id, ...r.data });
  const local = new Date(Date.now() + TZ_MIN * 60000);
  const td = local.toISOString().slice(0, 10), nowMin = local.getUTCHours() * 60 + local.getUTCMinutes();
  const subs = D.push || [], sent = new Set((D.pushlog || []).map(x => x.id));
  console.log(`${td} ${Math.floor(nowMin / 60)}h${String(nowMin % 60).padStart(2, '0')} : ${subs.length} appareil(s)`);
  if (!subs.length) return;

  let msgs = [];
  if (TEST === 'true') msgs.push({ key: 'test:' + Date.now(), title: 'Test du robot', body: 'Les alertes arrivent bien, même appli fermée.', url: './#notifications' });
  else {
    const al = Regles.alertes(D, td, nowMin, Date.now()).filter(a => a.push);
    const r = Regles.resume(D, td);
    if (nowMin >= 6 * 60 + 45 && nowMin < 10 * 60) msgs.push({ key: r.key, title: r.title, body: r.text, url: './#accueil' });
    msgs.push(...al.map(a => ({ key: a.key, title: a.title, body: `${a.text} · ${a.when}`, url: './#' + a.go })));
  }
  msgs = msgs.filter(m => !sent.has(m.key.slice(0, 80)));
  // Regroupe s'il y en a beaucoup, pour ne pas inonder le téléphone
  if (msgs.length > 4) {
    const extra = msgs.slice(3);
    msgs = msgs.slice(0, 3).concat([{ key: 'groupe:' + td + ':' + nowMin, title: `${extra.length} autres alertes`, body: extra.map(m => m.title).slice(0, 5).join(' · '), url: './#notifications', also: extra }]);
  }
  const ops = [], dead = new Set();
  for (const m of msgs) {
    for (const s of subs) {
      if (dead.has(s.id)) continue;
      try { await webpush.sendNotification(s.sub, JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.key.slice(0, 60) }), { TTL: 6 * 3600 }); }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) dead.add(s.id); else console.log('échec envoi', e.statusCode || e.message); }
    }
    for (const k of [m.key, ...(m.also || []).map(x => x.key)]) ops.push({ op: 'put', col: 'pushlog', id: k.slice(0, 80), data: { at: Date.now() } });
    console.log('envoyé :', m.title);
  }
  for (const id of dead) ops.push({ op: 'del', col: 'push', id });
  const old = (D.pushlog || []).filter(x => Date.now() - (x.at || 0) > 40 * 864e5).slice(0, 200);
  for (const x of old) ops.push({ op: 'del', col: 'pushlog', id: x.id });
  if (ops.length && TEST !== 'true') await rpc('app_push', { k: APP_KEY, ops });
  else if (dead.size) await rpc('app_push', { k: APP_KEY, ops: [...dead].map(id => ({ op: 'del', col: 'push', id })) });
})().catch(e => { console.error(e.message); process.exit(1); });
