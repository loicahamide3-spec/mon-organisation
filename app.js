'use strict';
{
/* ================= outils ================= */
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => ymd(new Date());
const diff = s => Math.round((parse(s) - parse(today())) / 864e5);
const mins = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const fnum = n => new Intl.NumberFormat('fr-FR').format(Math.round(n || 0)).replace(/\u202f|\u00a0/g, ' ');
const fcfa = n => `<span class="money">${fnum(n)} FCFA</span>`;
const fdate = (s, o = { day: 'numeric', month: 'short' }) => s ? parse(s).toLocaleDateString('fr-FR', o) : '';
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const monday = d => addDays(d, -((d.getDay() + 6) % 7));
const JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const PAL = ['#2563eb', '#f97316', '#22c55e', '#8b5cf6', '#e11d48', '#eab308', '#0ea5e9', '#14b8a6', '#a855f7', '#64748b'];
const colorOf = a => { let h = 0; for (const c of a || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const PRIO = { haute: ['Urgent', 'red'], normale: ['Moyenne', 'blue'], basse: ['Faible', 'green'] };
const CATS = ['Alimentation', 'Transport', 'Logement', 'Communication', 'Études', 'Santé', 'Famille', 'Business et projets', 'Loisirs', 'Épargne', 'Autre'];
const COLS = ['tasks', 'agenda', 'habits', 'expenses', 'journal', 'settings', 'projects', 'objectives', 'notes', 'debts', 'push', 'pushlog'];
const QUOTES = ['Une bonne organisation est la clé d\'une vie équilibrée et réussie.', 'Planifie aujourd\'hui, réussis demain.', 'La discipline est la clé de la réussite.', 'Petit à petit, l\'oiseau fait son nid.', 'Ce qui est noté est à moitié fait.', 'Un pas chaque jour vaut mieux qu\'un bond une fois par mois.', 'Commence par le plus important, le reste suivra.'];

/* icônes (traits simples) */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 17h2"/>',
  wallet: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  note: '<path d="M6 3h9l5 5v13H6zM14 3v6h6M9 13h8M9 17h6"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  power: '<path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cloud: '<path d="M17.5 19H7a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 11 4 4 0 0 1 17.5 19z"/>',
  rain: '<path d="M16 13V9a4 4 0 0 0-7.7-1.5A4 4 0 1 0 6 15h10a3 3 0 0 0 0-6M8 19l-1 2M12 19l-1 2M16 19l-1 2"/>',
  brief: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  logo: ''
};
const I = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="26" width="8" height="16" rx="2" fill="#2563eb"/><rect x="18" y="18" width="8" height="24" rx="2" fill="#3b82f6"/><rect x="30" y="10" width="8" height="32" rx="2" fill="#60a5fa"/><path d="M6 20 18 12l8 5L42 6" fill="none" stroke="#f97316" stroke-width="3" stroke-linecap="round"/><path d="M36 5h7v7" fill="none" stroke="#f97316" stroke-width="3" stroke-linecap="round"/></svg>';

/* ================= données & synchronisation ================= */
const D = {}; COLS.forEach(c => D[c] = []);
const LS = 'mon-organisation-v1', OB = 'mon-organisation-attente', KY = 'mon-organisation-cle', PIN = 'mon-organisation-pin', MASK = 'mon-organisation-masque';
const SB = 'https://ezvrvbtisxudpqumaizc.supabase.co/rest/v1/rpc/';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6dnJ2YnRpc3h1ZHBxdW1haXpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MjExMDgsImV4cCI6MjExMzA5NzEwOH0.4tZQf9Q5IIJhLa4pzuMW_VNrnzivGCsJgSMN5lXIIkA'; // clé publique Supabase : seule, elle n'ouvre rien
const VAPID = 'BOw0bHObv7SWrDV0DXs2DrydSSi0MHLHhmmxbEEH9L64MhqAICo64ZUUMrEBsTxsyadgHALCkj7g9V4XYZrpQPc';
const ls = { get: (k, d = null) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
let key = ls.get(KY, ''), outbox = JSON.parse(ls.get(OB, '[]') || '[]'), flushing = false, online = true, lastPull = 0;
{ const m = location.hash.match(/^#cle=([A-Za-z0-9_-]{32,})$/); if (m) { key = m[1]; ls.set(KY, key); history.replaceState(null, '', location.pathname + '#accueil'); } }
const lsLoad = () => { try { const o = JSON.parse(ls.get(LS, '{}')); COLS.forEach(c => D[c] = o[c] || []); } catch (e) {} };
const lsSave = () => ls.set(LS, JSON.stringify(D));
const obSave = () => ls.set(OB, JSON.stringify(outbox));
const setSync = (t, ok) => { $('sync').textContent = t; online = ok; const s = $('pState'); s.classList.toggle('off', !ok); s.lastChild.textContent = ok ? 'En ligne' : 'Hors ligne'; };
function applyOp(o) { const a = D[o.col]; if (!a) return; const i = a.findIndex(x => x.id === o.id); if (o.op === 'del') { if (i >= 0) a.splice(i, 1); } else { const v = { id: o.id, ...o.data }; if (i >= 0) a[i] = v; else a.push(v); } }
async function api(pull, ops) {
  const r = await fetch(SB + (pull ? 'app_pull' : 'app_push'), { method: 'POST', cache: 'no-store', headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(pull ? { k: key } : { k: key, ops }) });
  if (r.status === 403) { lockKey("Cette clé n'est pas la bonne."); throw new Error('cle'); }
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function flush() {
  if (flushing || !key || !outbox.length) return;
  flushing = true; const batch = outbox.slice(0, 200);
  try { await api(false, batch); outbox = outbox.slice(batch.length); obSave(); setSync('', true); }
  catch (e) { if (e.message !== 'cle') setSync(`Hors ligne : ${outbox.length} changement(s) en attente, envoyé(s) au retour du réseau.`, false); }
  flushing = false; if (outbox.length && navigator.onLine) setTimeout(flush, 4000);
}
async function pull() {
  if (!key) return;
  try {
    const rows = await api(true);
    COLS.forEach(c => D[c] = []);
    rows.forEach(r => { if (D[r.col]) D[r.col].push({ id: r.id, ...r.data }); });
    outbox.forEach(applyOp); lsSave(); lastPull = Date.now();
    setSync('', true); flush();
  } catch (e) { console.warn('synchro', e); if (e.message !== 'cle') setSync('Hors ligne : affichage des dernières données enregistrées sur cet appareil.', false); return; }
  // l'affichage est hors du try : une erreur d'affichage ne doit pas passer pour une coupure réseau
  if (!$('dlg').open && !$('dlgP').open && !document.activeElement?.matches('input,textarea,select')) render();
}
function queue(op) { outbox.push(op); obSave(); lsSave(); flush(); }
function put(c, o, quiet) {
  o = { ...o, updated: Date.now() };
  const i = D[c].findIndex(x => x.id === o.id); if (i >= 0) D[c][i] = o; else D[c].push(o);
  if (!quiet) render();
  const { id, ...data } = o; queue({ op: 'put', col: c, id, data });
  return o;
}
function drop(c, id) { D[c] = D[c].filter(x => x.id !== id); render(); queue({ op: 'del', col: c, id }); }
const setting = id => D.settings.find(s => s.id === id) || { id };

/* ================= verrou (clé + code de l'appareil) ================= */
let lockMode = '';
function lockKey(msg) { lockMode = 'key'; ls.del(KY); key = ''; $('lockText').textContent = "Cette appli est privée. Ouvre-la avec ton lien personnel, ou colle ici ta clé d'accès."; $('lockInput').type = 'password'; $('lockInput').inputMode = 'text'; $('lockMsg').textContent = msg || ''; $('lock').hidden = false; }
function lockPin() { if (!ls.get(PIN)) return; lockMode = 'pin'; $('lockText').textContent = 'Entre ton code de verrouillage.'; $('lockInput').type = 'password'; $('lockInput').inputMode = 'numeric'; $('lockMsg').textContent = ''; $('lock').hidden = false; setTimeout(() => $('lockInput').focus(), 50); }
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
$('lockForm').addEventListener('submit', async e => {
  e.preventDefault(); const v = $('lockInput').value.trim(); $('lockInput').value = '';
  if (lockMode === 'key') { if (v.length < 32) return $('lockMsg').textContent = 'Clé trop courte.'; key = v; ls.set(KY, v); $('lock').hidden = true; pull(); if (ls.get(PIN)) lockPin(); }
  else { const [salt, h] = ls.get(PIN).split(':'); if (await sha(salt + v) === h) { $('lock').hidden = true; } else $('lockMsg').textContent = 'Code incorrect.'; }
});
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else { if (hiddenAt && Date.now() - hiddenAt > 5 * 60e3 && lockMode !== 'key') lockPin(); if (Date.now() - lastPull > 15e3) pull(); } });

/* ================= navigation ================= */
const PAGES = [['accueil', 'Accueil', 'home'], ['taches', 'Tâches', 'check'], ['projets', 'Projets', 'folder'], ['agenda', 'Agenda', 'calendar'], ['finances', 'Finances', 'wallet'], ['objectifs', 'Objectifs', 'target'], ['notes', 'Notes', 'note'], ['notifications', 'Notifications', 'bell'], ['rapports', 'Rapports', 'chart'], ['parametres', 'Paramètres', 'gear']];
let page = 'accueil';
$('nav').innerHTML = PAGES.map(([id, l, ic]) => `<a href="#${id}" data-p="${id}">${I(ic)}<span>${l}</span>${id === 'notifications' ? '<em class="cnt" id="navCnt" hidden></em>' : ''}</a>`).join('');
$('menuBtn').innerHTML = I('menu'); $('gear').innerHTML = I('gear'); $('logo').innerHTML = LOGO; $('mask').innerHTML = I('eye');
$('logout').innerHTML = I('power') + '<span>Verrouiller</span>';
$('dlgX').innerHTML = I('x');
document.querySelector('.lk-logo').innerHTML = LOGO;
function route() {
  const h = location.hash.slice(1); page = PAGES.some(p => p[0] === h) ? h : 'accueil';
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.id === 'p-' + page));
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.p === page));
  $('side').classList.remove('open'); $('scrim').classList.remove('on');
  render(); scrollTo(0, 0);
}
addEventListener('hashchange', route);
$('menuBtn').addEventListener('click', () => { $('side').classList.add('open'); $('scrim').classList.add('on'); });
$('scrim').addEventListener('click', () => { $('side').classList.remove('open'); $('scrim').classList.remove('on'); });
$('logout').addEventListener('click', () => { if (ls.get(PIN)) lockPin(); else toast('Ajoute un code de verrouillage dans Paramètres pour protéger cet appareil.'); });

/* ================= toast ================= */
let undoFn = null;
function toast(m, fn) { undoFn = fn; $('tmsg').textContent = m; $('tundo').hidden = !fn; $('toast').classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 6500); }
$('tundo').addEventListener('click', () => { if (undoFn) undoFn(); undoFn = null; $('toast').classList.remove('on'); });

/* ================= formulaires ================= */
const sel = (v, o) => o.map(([a, b]) => `<option value="${esc(a)}" ${String(v) === String(a) ? 'selected' : ''}>${esc(b)}</option>`).join('');
const FORMS = {
  task: { col: 'tasks', t: ['Nouvelle tâche', 'Modifier la tâche'], def: () => ({ done: false, focus: false, prio: 'normale', status: 'afaire', progress: 0, created: Date.now() }),
    f: [['title', 'Tâche', 'text', 1], ['area', 'Projet', 'list:areas'], ['two', ['due', 'Échéance', 'date'], ['remind', 'Rappel (notification)', 'datetime-local']], ['two', ['prio', 'Priorité', 'select', [['haute', 'Urgent'], ['normale', 'Moyenne'], ['basse', 'Faible']]], ['status', 'Statut', 'select', [['afaire', 'À faire'], ['encours', 'En cours']]]], ['progress', 'Avancement', 'range'], ['note', 'Description, prochaine étape', 'textarea']] },
  event: { col: 'agenda', t: ['Nouveau rendez-vous', 'Modifier le rendez-vous'], def: () => ({ date: today(), start: '09:00', end: '10:00', created: Date.now() }),
    f: [['title', 'Titre', 'text', 1], ['two', ['date', 'Date', 'date', 1], ['kind', 'Type', 'select', [['rdv', 'Rendez-vous'], ['reunion', 'Réunion'], ['activite', 'Activité'], ['perso', 'Personnel']]]], ['two', ['start', 'Début', 'time', 1], ['end', 'Fin', 'time', 1]], ['area', 'Projet lié', 'list:areas'], ['place', 'Lieu', 'text'], ['done', 'Terminé', 'check'], ['report', 'Compte rendu (ce qui a été dit ou décidé)', 'textarea']] },
  exp: { col: 'expenses', t: ['Nouvelle opération', "Modifier l'opération"], def: () => ({ kind: 'out', pay: 'Espèces', date: today(), created: Date.now() }),
    f: [['two', ['amount', 'Montant (FCFA)', 'number', 1], ['kind', 'Type', 'select', [['out', 'Dépense'], ['in', 'Revenu']]]], ['label', 'Libellé', 'text'], ['two', ['cat', 'Catégorie', 'list:cats'], ['date', 'Date', 'date', 1]], ['pay', 'Moyen de paiement', 'select', [['Espèces', 'Espèces'], ['Mobile Money', 'Mobile Money'], ['Carte', 'Carte'], ['Virement', 'Virement']]]] },
  debt: { col: 'debts', t: ['Nouvelle dette ou créance', 'Modifier'], def: () => ({ kind: 'dette', paid: 0, settled: false, date: today(), created: Date.now() }),
    f: [['kind', 'Type', 'select', [['dette', 'Dette (je dois de l\'argent)'], ['creance', 'Créance (on me doit de l\'argent)']]], ['person', 'Personne ou organisme', 'text', 1], ['two', ['amount', 'Montant total (FCFA)', 'number', 1], ['paid', 'Déjà remboursé (FCFA)', 'number']], ['two', ['date', 'Date', 'date'], ['due', 'Échéance', 'date']], ['note', 'Note', 'textarea'], ['settled', 'Soldé', 'check']] },
  proj: { col: 'projects', t: ['Nouveau projet', 'Modifier le projet'], def: () => ({ done: false, steps: [], created: Date.now() }),
    f: [['name', 'Nom du projet', 'text', 1], ['desc', 'Description', 'textarea'], ['two', ['start', 'Début', 'date'], ['due', 'Échéance', 'date']], ['issues', 'Difficultés rencontrées', 'textarea'], ['done', 'Projet terminé', 'check']] },
  obj: { col: 'objectives', t: ['Nouvel objectif', "Modifier l'objectif"], def: () => ({ type: 'personnel', current: 0, target: 100, unit: '%', created: Date.now() }),
    f: [['title', 'Objectif', 'text', 1], ['type', 'Type', 'select', [['professionnel', 'Professionnel'], ['financier', 'Financier'], ['personnel', 'Personnel']]], ['two', ['current', 'Valeur actuelle', 'number'], ['target', 'Cible', 'number', 1]], ['two', ['unit', 'Unité (FCFA, livres, %…)', 'text'], ['due', 'Échéance', 'date']]] },
  note: { col: 'notes', t: ['Nouvelle note', 'Modifier la note'], def: () => ({ cat: 'Idées', pinned: false, created: Date.now() }),
    f: [['title', 'Titre', 'text', 1], ['cat', 'Classement', 'list:ncats'], ['body', 'Contenu', 'textarea'], ['tags', 'Mots-clés (séparés par des virgules)', 'text'], ['pinned', 'Épingler sur l\'accueil', 'check']] }
};
let fKind = '', fItem = null;
const spec = f => ({ k: f[0], l: f[1], type: f[2], req: f[3] === 1, opts: Array.isArray(f[3]) ? f[3] : f[4] });
function field(f, v) {
  const { k, l, type, req, opts } = spec(f), id = 'f_' + k, r = req ? 'required' : '';
  if (type === 'textarea') return `<label>${l}<textarea id="${id}" ${r}>${esc(v)}</textarea></label>`;
  if (type === 'select') return `<label>${l}<select id="${id}">${sel(v, opts)}</select></label>`;
  if (type === 'check') return `<label class="ck"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}>${l}</label>`;
  if (type === 'range') return `<label>${l} : <output id="o_${k}">${+v || 0} %</output><input type="range" id="${id}" min="0" max="100" step="5" value="${+v || 0}" oninput="this.previousElementSibling.textContent=this.value+' %'"></label>`;
  if (type.startsWith('list:')) return `<label>${l}<input id="${id}" list="${type.slice(5)}" value="${esc(v)}" ${r}></label>`;
  return `<label>${l}<input id="${id}" type="${type}" value="${esc(v)}" ${r} ${type === 'number' ? 'inputmode="numeric" min="0" step="any"' : ''}></label>`;
}
function openForm(kind, item, preset) {
  const F = FORMS[kind]; fKind = kind; fItem = item || null;
  const v = { ...F.def(), ...(preset || {}), ...(item || {}) };
  $('dlgTitle').textContent = F.t[item ? 1 : 0];
  const lists = `<datalist id="areas">${projets().map(p => `<option value="${esc(p.name)}">`).join('')}</datalist><datalist id="cats">${[...new Set([...CATS, ...D.expenses.map(x => x.cat)].filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist><datalist id="ncats">${[...new Set(['Idées', 'Travail', 'Études', 'Perso', ...D.notes.map(n => n.cat)].filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
  $('dlgBody').innerHTML = lists + F.f.map(x => x[0] === 'two' ? `<div class="two">${field(x[1], v[x[1][0]] ?? '')}${field(x[2], v[x[2][0]] ?? '')}</div>` : field(x, v[x[0]] ?? '')).join('');
  $('dlgDel').hidden = !item;
  $('dlg').showModal();
  setTimeout(() => $('dlgBody').querySelector('input,textarea')?.focus(), 30);
}
$('dlgForm').addEventListener('submit', e => {
  e.preventDefault();
  const F = FORMS[fKind], vals = {};
  const flat = F.f.flatMap(x => x[0] === 'two' ? [x[1], x[2]] : [x]);
  for (const { k, l, type, req } of flat.map(spec)) {
    const el = $('f_' + k); let val = type === 'check' ? el.checked : el.value.trim();
    if (type === 'number' || type === 'range') val = val === '' ? 0 : +val;
    if (req && (val === '' || (type === 'number' && !(val > 0) && k !== 'current'))) { el.focus(); return toast(`Renseigne : ${l}`); }
    vals[k] = val;
  }
  if (fKind === 'event' && mins(vals.end) <= mins(vals.start)) vals.end = pad(Math.min(23, Math.floor(mins(vals.start) / 60) + 1)) + ':' + vals.start.slice(3);
  if (fKind === 'proj') {
    const clash = D.projects.find(p => p.name === vals.name && p.id !== fItem?.id);
    if (clash) return toast('Un projet porte déjà ce nom.');
    const old = fItem?.name;
    if (old && old !== vals.name) D.tasks.filter(t => t.area === old).forEach(t => put('tasks', { ...t, area: vals.name }, true));
  }
  if (fKind === 'debt' && vals.paid >= vals.amount && vals.amount > 0) vals.settled = true;
  if (fKind === 'event') vals.doneAt = vals.done ? (fItem?.doneAt || Date.now()) : null;
  const o = put(F.col, { ...F.def(), ...(fItem || { id: newId(F.col[0]) }), ...vals });
  $('dlg').close();
  if (fKind === 'task') selTask = o.id;
});
$('dlgCancel').addEventListener('click', () => $('dlg').close());
$('dlgX').addEventListener('click', () => $('dlg').close());
$('dlgDel').addEventListener('click', () => { const it = fItem, col = FORMS[fKind].col; $('dlg').close(); if (!it) return; drop(col, it.id); toast('Élément supprimé.', () => put(col, it)); });
document.addEventListener('click', e => { const b = e.target.closest('[data-new]'); if (!b) return; const pre = b.dataset.pre ? JSON.parse(b.dataset.pre) : null; openForm(b.dataset.new, null, pre); });

/* ================= calculs ================= */
const projets = () => Regles.projets(D, today());
const alertes = () => Regles.alertes(D, today(), nowMin(), Date.now());
const monthOps = m => D.expenses.filter(x => (x.date || '').startsWith(m));
const sumK = (ops, k) => ops.filter(x => k === 'in' ? x.kind === 'in' : x.kind !== 'in').reduce((s, x) => s + (+x.amount || 0), 0);
const shiftMonth = (m, n) => { const d = parse(m + '-01'); d.setMonth(d.getMonth() + n); return ymd(d).slice(0, 7); };
const mLabel = m => parse(m + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
const tStatus = t => t.done ? ['Terminée', 'green'] : t.status === 'encours' ? ['En cours', 'blue'] : t.due && t.due < today() ? ['En retard', 'red'] : ['À faire', 'gray'];
const dueLab = s => { if (!s) return ''; const d = diff(s); return d < 0 ? `En retard de ${-d} j` : d === 0 ? "Aujourd'hui" : d === 1 ? 'Demain' : fdate(s); };
function doneIn(a, b) { return D.tasks.filter(t => t.done && t.doneAt && t.doneAt >= a && t.doneAt < b); }
function donut(parts, center, sub) {
  const tot = parts.reduce((s, p) => s + p[1], 0); let acc = 0;
  const segs = tot ? parts.map(([, v, c]) => { const p = v / tot * 100, s = `<circle r="15.915" cx="21" cy="21" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${p} ${100 - p}" stroke-dashoffset="${25 - acc}"/>`; acc += p; return s; }).join('') : '<circle r="15.915" cx="21" cy="21" fill="none" stroke="#e8edf6" stroke-width="6"/>';
  return `<svg viewBox="0 0 42 42" aria-hidden="true">${segs}<text x="21" y="21" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="6" fill="#0f1b3d" class="money">${esc(center)}</text><text x="21" y="27" text-anchor="middle" font-size="3.2" fill="#5d6b8a">${esc(sub || '')}</text></svg>`;
}
function ring(p, c = '#2563eb') { return `<svg class="ring" viewBox="0 0 42 42" aria-label="${p} %"><circle r="15.915" cx="21" cy="21" fill="none" stroke="#e8edf6" stroke-width="5"/><circle r="15.915" cx="21" cy="21" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${p} ${100 - p}" stroke-dashoffset="25"/><text x="21" y="23.5" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="8" fill="#0f1b3d">${p}%</text></svg>`; }
const bar = (p, c) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, p))}%;${c ? 'background:' + c : ''}"></i></div>`;
function bars(items, opts = {}) { const mx = Math.max(1, ...items.map(x => x[1])); return `<div class="bars">${items.map(([l, v, hl]) => `<div><em>${v ? (opts.money ? fnum(v) : v) : ''}</em><i class="${hl ? 't' : ''}" style="height:${v / mx * 100}%"></i><small>${esc(l)}</small></div>`).join('')}</div>`; }

/* ================= illustrations ================= */
function palm(x, y, s, c) { return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="${c}"><path d="M0 0 C 4 -40 2 -80 10 -120" fill="none" stroke-width="5"/><path d="M10 -120 C -20 -130 -45 -115 -60 -95 C -35 -112 -15 -115 10 -118z"/><path d="M10 -120 C 40 -135 65 -122 78 -100 C 52 -116 32 -118 10 -118z"/><path d="M10 -120 C -5 -150 -30 -158 -50 -150 C -25 -146 -8 -138 10 -121z"/><path d="M10 -120 C 25 -155 50 -160 68 -148 C 45 -146 28 -138 10 -121z"/><path d="M10 -120 C 8 -150 15 -170 30 -178 C 22 -160 18 -142 11 -121z"/></g>`; }
const BANNER = `<svg class="land" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset=".45" stop-color="#7c3aed"/><stop offset=".75" stop-color="#f97316"/><stop offset="1" stop-color="#fbbf24"/></linearGradient><linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#7c2d12"/></linearGradient><linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b1f4b" stop-opacity=".85"/><stop offset=".55" stop-color="#0b1f4b" stop-opacity=".15"/><stop offset="1" stop-color="#0b1f4b" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="200" fill="url(#sky)"/><circle cx="860" cy="150" r="95" fill="#fde68a" opacity=".35"/><circle cx="860" cy="150" r="42" fill="#fef3c7"/><path d="M0 150 Q150 128 300 146 T620 140 T900 146 T1200 138 V200H0z" fill="#4c1d95" opacity=".55"/><rect y="158" width="1200" height="42" fill="url(#wat)"/><path d="M780 166h160M800 176h120M830 186h60" stroke="#fde68a" stroke-width="3" opacity=".7"/><path d="M0 172 Q200 160 420 170 T760 168 V200H0z" fill="#1c1033"/><path d="M960 170 Q1080 158 1200 166 V200H960z" fill="#1c1033"/>${palm(560, 175, .62, '#1c1033')}${palm(640, 172, .5, '#1c1033')}${palm(1020, 172, .7, '#1c1033')}${palm(1110, 176, .55, '#1c1033')}${palm(700, 174, .4, '#2a1745')}${palm(470, 176, .45, '#2a1745')}<rect width="1200" height="200" fill="url(#fade)"/></svg>`;
const PLANT = '<svg viewBox="0 0 90 110" aria-hidden="true"><path d="M45 70 C 44 50 40 35 30 22" stroke="#3f8f4a" stroke-width="3" fill="none"/><path d="M30 22 C 18 20 10 30 12 40 C 24 40 32 32 30 22z" fill="#4caf50"/><path d="M45 60 C 52 42 60 30 72 26 C 76 38 66 50 45 60z" fill="#5cbf60"/><path d="M45 55 C 30 50 20 52 14 62 C 26 68 38 64 45 55z" fill="#43a047"/><path d="M46 48 C 48 30 46 16 40 6 C 32 18 36 34 46 48z" fill="#66bb6a"/><path d="M46 66 C 60 60 72 62 80 70 C 70 78 56 76 46 66z" fill="#4caf50"/><path d="M26 72h38l-5 32a4 4 0 0 1-4 3H35a4 4 0 0 1-4-3z" fill="#f1f5f9"/><path d="M24 70h42v6H24z" fill="#e2e8f0"/></svg>';
function projImg(name, st) {
  const c = colorOf(name), h = [...name].reduce((s, x) => s + x.charCodeAt(0), 0);
  const kind = h % 3;
  const sky = st === 'retard' ? ['#fecdd3', '#fb7185'] : st === 'termine' ? ['#bbf7d0', '#4ade80'] : ['#bfdbfe', '#60a5fa'];
  const land = kind === 0 ? `<path d="M0 80 Q80 60 160 75 T320 70 V110H0z" fill="#65a30d"/><path d="M150 110 L170 70 L190 70 L230 110z" fill="#a16207"/><path d="M168 110 L178 72 L182 72 L192 110" stroke="#fde68a" stroke-width="2" fill="none" stroke-dasharray="6 6"/>` : kind === 1 ? `<path d="M0 85 Q90 70 180 82 T320 78 V110H0z" fill="#4d7c0f"/><rect x="190" y="48" width="70" height="40" fill="#f8fafc"/><path d="M184 50 L225 26 L266 50z" fill="${c}"/><rect x="215" y="66" width="14" height="22" fill="#94a3b8"/>` : `<path d="M0 82 Q100 66 200 80 T320 74 V110H0z" fill="#15803d"/><circle cx="70" cy="62" r="18" fill="#16a34a"/><rect x="67" y="70" width="6" height="18" fill="#713f12"/><circle cx="250" cy="58" r="22" fill="#22c55e"/><rect x="247" y="70" width="6" height="18" fill="#713f12"/>`;
  return `<svg viewBox="0 0 320 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="g${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="320" height="110" fill="url(#g${h})"/><circle cx="270" cy="26" r="12" fill="#fff7ed" opacity=".9"/>${land}<rect width="320" height="6" y="104" fill="${c}"/></svg>`;
}

/* ================= rendu commun ================= */
function renderChrome() {
  const prof = setting('profil'), name = prof.name || 'Mon profil';
  const av = (el) => { el.style.backgroundImage = prof.photo && /^data:image\//.test(prof.photo) ? `url("${prof.photo}")` : ''; el.textContent = prof.photo ? '' : name.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase(); };
  av($('avatar')); av($('avatar2')); $('pName').textContent = name;
  const n = new Date();
  $('when').innerHTML = `${I('calendar')}<div>${esc(n.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(/^./, c => c.toUpperCase()))}<small>${pad(n.getHours())}:${pad(n.getMinutes())}</small></div>`;
  const al = alertes(), nb = al.filter(a => a.lvl !== 'succes').length;
  $('bell').innerHTML = I('bell') + (nb ? `<span class="dot">${nb}</span>` : '');
  const nc = $('navCnt'); if (nc) { nc.hidden = !nb; nc.textContent = nb; }
  $('sideQuote').textContent = '« ' + QUOTES[(new Date().getDate()) % QUOTES.length] + ' »';
  document.body.classList.toggle('masked', ls.get(MASK) === '1');
}
function render() {
  renderChrome();
  ({ accueil: rAccueil, taches: rTaches, projets: rProjets, agenda: rAgenda, finances: rFinances, objectifs: rObjectifs, notes: rNotes, notifications: rNotifs, rapports: rRapports, parametres: rParams })[page]?.();
}

/* ================= 1. ACCUEIL ================= */
function alertRow(a) { return `<a class="al ${a.lvl}" href="#${a.go}" ${a.id ? `data-seltask="${esc(a.id)}"` : ''}><span class="ai">${I(a.icon)}</span><div><b>${esc(a.title)}</b><p>${esc(a.text)}</p><small>${esc(a.when)}</small></div><span class="pill ${{ urgent: 'red', eleve: 'orange', info: 'blue', succes: 'green' }[a.lvl]}">${{ urgent: 'Urgent', eleve: 'À suivre', info: 'Rappel', succes: 'Succès' }[a.lvl]}</span></a>`; }
function taskLine(t) { const [pl, pc] = PRIO[t.prio] || PRIO.normale; return `<div class="trow ${t.done ? 'done' : ''}" data-task="${esc(t.id)}"><input type="checkbox" data-done="${esc(t.id)}" ${t.done ? 'checked' : ''} aria-label="Terminer"><span class="tt">${esc(t.title)}</span>${t.done ? '<span class="pill green">Réalisée</span>' : `<span class="pill ${pc}">${pl}</span>`}<span class="mute ${t.due && t.due < today() && !t.done ? 'due-late' : ''}">${dueLab(t.due)}</span><span></span></div>`; }
function rAccueil() {
  const td = today(), prof = setting('profil'), first = (prof.name || '').split(/\s+/)[0];
  const h = new Date().getHours(), hello = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  const open = D.tasks.filter(t => !t.done);
  const todayT = D.tasks.filter(t => (!t.done && ((t.due && t.due <= td) || t.focus)) || (t.done && t.doneAt && ymd(new Date(t.doneAt)) === td));
  const doneToday = todayT.filter(t => t.done).length;
  const late = open.filter(t => t.due && t.due < td).length;
  $('banner').innerHTML = BANNER + `<div class="bt"><h2>${hello}${first ? ', ' + esc(first) : ''} !</h2><p>${late ? `${late} tâche${late > 1 ? 's' : ''} en retard à rattraper. Commence par là.` : todayT.length ? 'Une excellente journée pour atteindre tes objectifs.' : 'Rien d\'urgent : avance sur tes projets.'}</p></div><q>${esc(QUOTES[(new Date().getDate() + 3) % QUOTES.length])}</q>`;
  const P = projets(), act = P.filter(p => !p.finished), pl = act.filter(p => p.late).length;
  const m = td.slice(0, 7), out = sumK(monthOps(m), 'out'), prev = sumK(monthOps(shiftMonth(m, -1)), 'out');
  const ev = prev ? Math.round((out - prev) / prev * 100) : null;
  const objs = D.objectives, objAvg = objs.length ? Math.round(objs.reduce((s, o) => s + Math.min(100, pct(o.current || 0, o.target)), 0) / objs.length) : 0;
  $('kpis').innerHTML = [
    ['blue', 'check', todayT.length, "Tâches du jour", `${doneToday} réalisée${doneToday > 1 ? 's' : ''}`, pct(doneToday, todayT.length), '#taches'],
    [pl ? 'red' : 'purple', 'folder', act.length, 'Projets en cours', pl ? `${pl} en retard` : 'Aucun retard', act.length ? Math.round(act.reduce((s, p) => s + p.prog, 0) / act.length) : 0, '#projets'],
    ['green', 'wallet', `<span class="money">${fnum(out)}</span>`, 'FCFA dépensés ce mois', ev === null ? 'Pas de mois précédent' : `<span class="${ev > 0 ? 'down' : 'up'}">${ev > 0 ? '↑' : '↓'} ${Math.abs(ev)} %</span> vs mois dernier`, null, '#finances'],
    ['orange', 'target', objs.length, 'Objectifs actifs', `${objs.filter(o => pct(o.current || 0, o.target) >= 100).length} atteint(s)`, objAvg, '#objectifs']
  ].map(([c, ic, v, l, s, p, href]) => `<a class="kpi ${c}" href="${href}" style="text-decoration:none;color:inherit"><span class="ic">${I(ic)}</span><b>${v}</b><span>${l}</span><small><span>${s}</span>${p !== null ? `<span>${p} %</span>` : ''}</small>${p !== null ? bar(p, { blue: '#22c55e', purple: '#8b5cf6', red: '#e11d48', orange: '#f97316' }[c]) : ''}</a>`).join('');
  const al = alertes().filter(a => a.lvl !== 'succes');
  $('hAlerts').innerHTML = `<div class="ch"><h3>${I('bell')}Alertes importantes</h3><span class="count">${al.length}</span></div>${al.slice(0, 3).map(alertRow).join('') || '<div class="empty">Aucune alerte. Tout est sous contrôle.</div>'}<a class="more" href="#notifications">Voir toutes les alertes →</a>`;
  $('hTasks').innerHTML = `<div class="ch"><h3>${I('check')}Mes tâches d'aujourd'hui <span class="mute">(${todayT.length})</span></h3><button class="btn small" type="button" data-new="task" data-pre='{"due":"${td}"}'>+ Ajouter</button></div>${todayT.sort((a, b) => a.done - b.done || (PRIO[a.prio] ? Object.keys(PRIO).indexOf(a.prio) : 1) - Object.keys(PRIO).indexOf(b.prio)).slice(0, 7).map(taskLine).join('') || '<div class="empty">Aucune tâche pour aujourd\'hui. Touche l\'étoile d\'une tâche pour l\'ajouter ici.</div>'}<a class="lnk" href="#taches">Voir toutes mes tâches →</a>`;
  const tm = ymd(addDays(new Date(), 1));
  const evs = D.agenda.filter(e => e.date === td && !e.done).sort((a, b) => mins(a.start) - mins(b.start)), evDoneT = D.agenda.filter(e => e.date === td && e.done).length;
  const tmr = D.agenda.filter(e => e.date === tm).sort((a, b) => mins(a.start) - mins(b.start))[0];
  $('hAgenda').innerHTML = `<div class="ch"><h3>${I('calendar')}Mon agenda</h3><a href="#agenda">Voir plus →</a></div>${evs.map(evLine).join('') || '<div class="empty">Plus rien au programme aujourd\'hui.</div>'}${evDoneT ? `<div class="mute" style="margin:6px 0">${evDoneT} rendez-vous terminé(s) aujourd'hui.</div>` : ''}${tmr ? `<div class="ev" style="background:var(--blueS)" data-ev="${esc(tmr.id)}"><span class="ei" style="background:var(--blue)">${I('calendar')}</span><b>Demain ${esc(tmr.start)}</b><span>${esc(tmr.title)}</span></div>` : ''}`;
  const cats = catSplit(m);
  $('hFin').innerHTML = `<div class="ch"><h3>${I('wallet')}Mes finances</h3><a href="#finances">Voir détails →</a></div><b class="h" style="font-size:26px">${fcfa(out)}</b><div class="mute">Dépenses ce mois-ci</div><div class="donutw" style="margin-top:10px">${donut(cats.slice(0, 5).map((c, i) => [c[0], c[1], PAL[i]]), fnum(out / 1000) + 'K', 'FCFA')}<div class="legend">${cats.slice(0, 5).map((c, i) => `<div><i style="background:${PAL[i]}"></i><span>${esc(c[0])}</span><b>${pct(c[1], out)} %</b></div>`).join('') || '<span class="mute">Aucune dépense ce mois.</span>'}</div></div>${savingsLine()}`;
  const wk = monday(new Date()), days = Array.from({ length: 7 }, (_, i) => addDays(wk, i));
  const per = days.map(d => [JOURS[d.getDay()], doneIn(d.getTime(), addDays(d, 1).getTime()).length, ymd(d) === td]);
  const due = D.tasks.filter(t => t.due && t.due >= ymd(wk) && t.due <= ymd(addDays(wk, 6))).length + late;
  $('hStats').innerHTML = `<div class="ch"><h3>${I('chart')}Mes statistiques</h3><a href="#rapports">Voir plus →</a></div><div class="mute">Tâches réalisées cette semaine : <b>${per.reduce((s, x) => s + x[1], 0)}</b>${due ? ` · productivité <b>${Math.min(100, pct(per.reduce((s, x) => s + x[1], 0), due))} %</b>` : ''}</div>${bars(per)}`;
  $('hProj').innerHTML = `<div class="ch"><h3>${I('folder')}Mes projets</h3><a href="#projets">Voir tous →</a></div>${act.slice().sort((a, b) => b.late - a.late).slice(0, 3).map(p => `<div style="margin-bottom:10px"><div class="drow"><b style="font-size:14px">${esc(p.name)}</b><span class="pill ${p.late ? 'red' : 'blue'}">${p.late ? 'En retard' : 'En cours'}</span></div><div class="drow" style="gap:8px">${bar(p.prog, p.late ? '#e11d48' : '#2563eb').replace('class="bar"', 'class="bar" style="flex:1"')}<span class="mute">${p.prog} %</span></div></div>`).join('') || '<div class="empty">Aucun projet en cours.</div>'}`;
  $('hObj').innerHTML = `<div class="ch"><h3>${I('trophy')}Mes objectifs</h3><a href="#objectifs">Voir tous →</a></div>${objs.slice(0, 2).map(o => { const p = Math.min(100, pct(o.current || 0, o.target)); return `<div style="margin-bottom:8px"><div class="drow"><span style="font-size:14px">${esc(o.title)}</span><b>${p} %</b></div>${bar(p, '#22c55e')}</div>`; }).join('') || '<div class="empty">Fixe ton premier objectif.</div>'}`;
  const pin = D.notes.filter(n => n.pinned).sort((a, b) => (b.updated || 0) - (a.updated || 0))[0] || D.notes.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0))[0];
  $('hNote').innerHTML = `${I('bulb')}<div style="flex:1"><b>Mes notes rapides</b><p>${pin ? esc(pin.title + (pin.body ? ' : ' + pin.body.slice(0, 120) : '')) : 'Aucune note pour l\'instant.'}</p></div><button class="btn small ghost" type="button" data-new="note">+ Note</button>`;
  const bad = late + pl;
  $('hOk').className = 'okline' + (bad ? ' bad' : '');
  $('hOk').innerHTML = `<span class="ai">${I(bad ? 'alert' : 'ok')}</span>${bad ? `${bad} point${bad > 1 ? 's' : ''} en retard à traiter.` : 'Tout est en ordre pour une journée productive !'}`;
}
function evLine(e) { const c = e.done ? '#22c55e' : e.area ? colorOf(e.area) : ({ reunion: '#8b5cf6', activite: '#22c55e', perso: '#f97316' }[e.kind] || '#2563eb'); return `<div class="ev ${e.done ? 'done' : ''}" data-ev="${esc(e.id)}"><span class="ei" style="background:${c}">${I(e.done ? 'ok' : e.kind === 'reunion' ? 'users' : e.kind === 'activite' ? 'chart' : e.kind === 'perso' ? 'heart' : 'brief')}</span><b>${esc(e.start)} – ${esc(e.end)}${e.done ? ' · terminé' : ''}</b><span>${esc(e.title)}${e.place ? ' · ' + esc(e.place) : ''}</span><button type="button" class="evdone ${e.done ? 'on' : ''}" data-evdone="${esc(e.id)}" aria-label="${e.done ? 'Rouvrir' : 'Marquer terminé'}">${e.done ? 'Rouvrir' : '✓ Terminer'}</button></div>`; }
function catSplit(m) { const ops = monthOps(m).filter(x => x.kind !== 'in'), by = {}; ops.forEach(x => { const c = x.cat || 'Autre'; by[c] = (by[c] || 0) + (+x.amount || 0); }); return Object.entries(by).sort((a, b) => b[1] - a[1]); }
function savingsLine() { const o = D.objectives.find(x => x.type === 'financier'); if (!o) return ''; const p = Math.min(100, pct(o.current || 0, o.target)); return `<div style="margin-top:12px"><div class="drow"><span style="font-size:14px">${esc(o.title)}</span><b>${p} %</b></div>${bar(p, '#22c55e')}</div>`; }

/* ================= 2. TÂCHES ================= */
let tf = { s: 'all', q: '', area: '', prio: '', sort: 'due' }, selTask = null;
function rTaches() {
  const td = today(), T = D.tasks;
  const cnt = { all: T.length, afaire: T.filter(t => !t.done && t.status !== 'encours').length, encours: T.filter(t => !t.done && t.status === 'encours').length, retard: T.filter(t => !t.done && t.due && t.due < td).length, done: T.filter(t => t.done).length };
  $('tChips').innerHTML = [['all', 'Toutes'], ['afaire', 'À faire'], ['encours', 'En cours'], ['retard', 'En retard'], ['done', 'Terminées']].map(([k, l]) => `<button type="button" class="chip ${k === 'retard' ? 'redc' : ''} ${tf.s === k ? 'on' : ''}" data-tf="${k}">${l} (${cnt[k]})</button>`).join('');
  const areas = [...new Set(T.map(t => t.area).filter(Boolean))].sort();
  $('tArea').innerHTML = `<option value="">Tous les projets</option>` + sel(tf.area, areas.map(a => [a, a]));
  const q = tf.q.toLowerCase();
  let L = T.filter(t => (tf.s === 'all' || (tf.s === 'done' ? t.done : tf.s === 'retard' ? !t.done && t.due && t.due < td : tf.s === 'encours' ? !t.done && t.status === 'encours' : !t.done && t.status !== 'encours'))
    && (!tf.area || t.area === tf.area) && (!tf.prio || t.prio === tf.prio) && (!q || (t.title + ' ' + (t.note || '') + ' ' + (t.area || '')).toLowerCase().includes(q)));
  const po = { haute: 0, normale: 1, basse: 2 };
  L.sort(tf.sort === 'prio' ? (a, b) => a.done - b.done || po[a.prio] - po[b.prio] : tf.sort === 'new' ? (a, b) => (b.created || 0) - (a.created || 0) : (a, b) => a.done - b.done || (a.due || '9999').localeCompare(b.due || '9999') || po[a.prio] - po[b.prio]);
  $('tList').innerHTML = L.map(t => { const [pl, pc] = PRIO[t.prio] || PRIO.normale; const late = !t.done && t.due && t.due < td; return `<div class="trow ${t.done ? 'done' : ''} ${selTask === t.id ? 'sel' : ''}" data-task="${esc(t.id)}"><input type="checkbox" data-done="${esc(t.id)}" ${t.done ? 'checked' : ''} aria-label="Terminer ${esc(t.title)}"><span class="tt">${esc(t.title)}</span><span class="pill ${pc}">${pl}</span><span class="${late ? 'due-late' : 'mute'}">${dueLab(t.due)}</span><button type="button" class="star ${t.focus ? 'on' : ''}" data-focus="${esc(t.id)}" aria-label="Priorité du jour">★</button><div class="sub">${t.area ? `<span class="tag" style="background:${colorOf(t.area)}">${esc(t.area)}</span>` : ''}${bar(t.done ? 100 : t.progress || 0, t.done ? '#22c55e' : '')}<span>${t.done ? 100 : t.progress || 0} %</span>${t.remind ? `<span>${I('bell')} ${esc(t.remind.slice(8, 10) + '/' + t.remind.slice(5, 7) + ' ' + t.remind.slice(11, 16))}</span>` : ''}</div></div>`; }).join('') || '<div class="empty">Aucune tâche ici.</div>';
  const t = T.find(x => x.id === selTask) || L[0];
  if (!t) { $('tDetail').innerHTML = '<div class="empty">Sélectionne une tâche pour voir son détail.</div>'; return; }
  selTask = t.id;
  const [pl, pc] = PRIO[t.prio] || PRIO.normale, [sl, sc] = tStatus(t), p = t.done ? 100 : t.progress || 0;
  $('tDetail').innerHTML = `<div class="ch"><h3>Détail de la tâche</h3><span class="pill ${pc}">${pl}</span></div><b class="h" style="font-size:18px">${esc(t.title)}</b>${t.note ? `<p style="white-space:pre-wrap">${esc(t.note)}</p>` : ''}<div class="drow"><dl class="kv"><dt>Projet</dt><dd>${esc(t.area || '—')}</dd><dt>Échéance</dt><dd>${t.due ? esc(fdate(t.due, { day: 'numeric', month: 'long', year: 'numeric' })) : '—'}</dd><dt>Rappel</dt><dd>${t.remind ? esc(t.remind.replace('T', ' à ')) : '—'}</dd><dt>Statut</dt><dd><span class="pill ${sc}">${sl}</span></dd></dl>${ring(p, t.done ? '#22c55e' : '#2563eb')}</div><div class="actions"><button class="btn" type="button" data-edit="${esc(t.id)}">Modifier</button>${t.done ? `<button class="btn ghost" type="button" data-done="${esc(t.id)}">Rouvrir</button>` : `<button class="btn green" type="button" data-done="${esc(t.id)}">Marquer comme terminée</button>`}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tf],[data-done],[data-focus],[data-edit],[data-task],[data-seltask]'); if (!b) return;
  if (b.dataset.tf) { tf.s = b.dataset.tf; return render(); }
  if (b.dataset.seltask) { selTask = b.dataset.seltask; return; }
  if (b.dataset.done) { e.preventDefault(); const t = D.tasks.find(x => x.id === b.dataset.done); if (!t) return; const old = { ...t }; put('tasks', t.done ? { ...t, done: false, doneAt: null } : { ...t, done: true, focus: false, doneAt: Date.now(), progress: 100 }); if (!t.done) toast('Bravo, tâche terminée.', () => put('tasks', old)); return; }
  if (b.dataset.focus) { const t = D.tasks.find(x => x.id === b.dataset.focus); if (t) put('tasks', { ...t, focus: !t.focus }); return; }
  if (b.dataset.edit) { const t = D.tasks.find(x => x.id === b.dataset.edit); if (t) openForm('task', t); return; }
  if (b.dataset.task) { if (page === 'taches') { selTask = b.dataset.task; render(); if (innerWidth < 1100) $('tDetail').scrollIntoView({ behavior: 'smooth' }); } else { selTask = b.dataset.task; location.hash = '#taches'; } }
});
for (const [id, k] of [['tQ', 'q'], ['tArea', 'area'], ['tPrio', 'prio'], ['tSort', 'sort']]) $(id).addEventListener('input', e => { tf[k] = e.target.value; rTaches(); });

/* ================= 3. PROJETS ================= */
let pf = 'all';
function rProjets() {
  const P = projets(), td = today();
  const c = { all: P.length, encours: P.filter(p => p.status === 'encours').length, termine: P.filter(p => p.status === 'termine').length, retard: P.filter(p => p.status === 'retard').length };
  $('pChips').innerHTML = [['all', 'Tous'], ['encours', 'En cours'], ['termine', 'Terminés'], ['retard', 'En retard']].map(([k, l]) => `<button type="button" class="chip ${k === 'retard' ? 'redc' : ''} ${pf === k ? 'on' : ''}" data-pf="${k}">${l} (${c[k]})</button>`).join('');
  const L = P.filter(p => pf === 'all' || p.status === pf).sort((a, b) => ({ retard: 0, encours: 1, termine: 2 }[a.status] - { retard: 0, encours: 1, termine: 2 }[b.status]));
  $('pGrid').innerHTML = L.map(p => { const st = { retard: ['En retard', 'red'], encours: ['En cours', 'blue'], termine: ['Terminé', 'green'] }[p.status]; const stag = !p.finished && p.last && (Date.now() - p.last) / 864e5 > 7;
    return `<div class="pc ${p.status}"><div class="pimg">${projImg(p.name, p.status)}<span class="pill ${st[1]}">${st[0]}</span></div><div class="pb"><b class="h" style="font-size:17px">${esc(p.name)}</b>${p.doc?.desc ? `<p>${esc(p.doc.desc)}</p>` : ''}${stag ? `<p style="color:#c2410c;font-weight:600">${I('trend')} Stagnant : rien depuis ${Math.floor((Date.now() - p.last) / 864e5)} j</p>` : ''}<div class="drow" style="gap:8px">${bar(p.prog, p.status === 'retard' ? '#e11d48' : p.status === 'termine' ? '#22c55e' : '#2563eb').replace('class="bar"', 'class="bar" style="flex:1"')}<b>${p.prog} %</b></div><ul>${p.tasks.filter(t => !t.done).slice(0, 3).map(t => `<li class="${t.due && t.due < td ? 'l' : ''}"><span>${esc(t.title)}</span><span>${dueLab(t.due)}</span></li>`).join('')}</ul><div class="pf"><span>${p.doc?.due ? 'Échéance : ' + esc(fdate(p.doc.due, { day: 'numeric', month: 'short', year: 'numeric' })) : `${p.done} / ${p.total} terminé(s)`}</span><button class="lnk" type="button" data-pd="${esc(p.name)}">Voir la fiche →</button></div></div></div>`; }).join('') || '<div class="empty">Aucun projet. Crée-en un, ou donne un projet à tes tâches.</div>';
}
function openProj(name) {
  const p = projets().find(x => x.name === name); if (!p) return;
  const doc = p.doc || { id: newId('p'), name, steps: [], done: false, created: Date.now() };
  const td = today();
  $('dlgPBody').innerHTML = `<div class="dh"><h2>${esc(name)}</h2><button type="button" class="ico-btn" data-pclose aria-label="Fermer">${I('x')}</button></div>
  <div class="drow"><div>${doc.desc ? `<p style="white-space:pre-wrap;margin-top:0">${esc(doc.desc)}</p>` : '<p class="mute">Pas encore de description.</p>'}<dl class="kv"><dt>Statut</dt><dd>${{ retard: '<span class="pill red">En retard</span>', encours: '<span class="pill blue">En cours</span>', termine: '<span class="pill green">Terminé</span>' }[p.status]}</dd><dt>Début</dt><dd>${esc(fdate(doc.start, { day: 'numeric', month: 'long', year: 'numeric' }) || '—')}</dd><dt>Échéance</dt><dd>${esc(fdate(doc.due, { day: 'numeric', month: 'long', year: 'numeric' }) || '—')}</dd></dl></div>${ring(p.prog, p.status === 'retard' ? '#e11d48' : '#2563eb')}</div>
  <h3 style="margin:10px 0 8px">Étapes</h3><div class="steps" id="psteps">${(doc.steps || []).map((s, i) => `<div class="st"><input type="checkbox" data-step="${i}" ${s.done ? 'checked' : ''} aria-label="Étape faite"><span style="flex:1;${s.done ? 'text-decoration:line-through;color:var(--mute)' : ''}">${esc(s.t)}</span><button type="button" class="lnk" data-stepdel="${i}" style="color:var(--red)">retirer</button></div>`).join('') || '<span class="mute">Aucune étape.</span>'}</div>
  <form class="inl" id="stepForm" style="margin-top:8px" autocomplete="off"><input id="stepIn" placeholder="Nouvelle étape" aria-label="Nouvelle étape"><button class="btn" type="submit">Ajouter</button></form>
  <h3 style="margin:16px 0 8px">Tâches du projet</h3>${p.tasks.slice().sort((a, b) => a.done - b.done).map(taskLine).join('') || '<span class="mute">Aucune tâche.</span>'}
  <button class="btn ghost small" type="button" data-new="task" data-pre='${esc(JSON.stringify({ area: name }))}' style="margin-top:8px">+ Tâche dans ce projet</button>
  <h3 style="margin:16px 0 8px">Difficultés</h3>${doc.issues ? `<p style="white-space:pre-wrap">${esc(doc.issues)}</p>` : '<p class="mute">Aucune difficulté notée.</p>'}
  <div class="dact"><button class="btn danger ghost" type="button" data-pdel>${p.doc ? 'Supprimer la fiche' : ''}</button><span><button class="btn ghost" type="button" data-pedit>Modifier la fiche</button>${p.finished ? '' : '<button class="btn green" type="button" data-pfin>Marquer terminé</button>'}</span></div>`;
  const save = ch => { const n = put('projects', { ...doc, ...ch }, true); Object.assign(doc, n); openProj(name); render(); };
  $('dlgPBody').onclick = e => {
    const t = e.target;
    if (t.closest('[data-pclose]')) return $('dlgP').close();
    if (t.dataset.step !== undefined) { const st = [...(doc.steps || [])]; st[+t.dataset.step] = { ...st[+t.dataset.step], done: t.checked }; return save({ steps: st }); }
    if (t.dataset.stepdel !== undefined) { const st = [...(doc.steps || [])]; st.splice(+t.dataset.stepdel, 1); return save({ steps: st }); }
    if (t.closest('[data-pedit]')) { $('dlgP').close(); return openForm('proj', p.doc || doc); }
    if (t.closest('[data-pfin]')) return save({ done: true });
    if (t.closest('[data-pdel]') && p.doc) { const old = p.doc; $('dlgP').close(); drop('projects', old.id); toast('Fiche supprimée (les tâches restent).', () => put('projects', old)); }
    if (t.closest('[data-new]')) $('dlgP').close();
  };
  $('dlgPBody').querySelector('#stepForm').onsubmit = e => { e.preventDefault(); const v = $('stepIn').value.trim(); if (v) save({ steps: [...(doc.steps || []), { t: v, done: false }] }); };
  if (!$('dlgP').open) $('dlgP').showModal();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-pf],[data-pd]'); if (!b) return; if (b.dataset.pf) { pf = b.dataset.pf; render(); } else openProj(b.dataset.pd); });

/* ================= 4. AGENDA ================= */
let aMode = 'semaine', aDay = today(), calM = today().slice(0, 7);
function itemsOn(d) { return D.agenda.filter(e => e.date === d).sort((a, b) => mins(a.start) - mins(b.start)); }
function rAgenda() {
  document.querySelectorAll('#aMode button').forEach(b => b.classList.toggle('on', b.dataset.m === aMode));
  $('journalBox').style.display = aMode === 'jour' ? '' : 'none';
  const td = today();
  if (aMode === 'semaine') {
    const w = monday(parse(aDay)), days = Array.from({ length: 7 }, (_, i) => addDays(w, i));
    $('aMain').innerHTML = `<div class="ch"><button class="ico-btn" type="button" data-ash="-7" aria-label="Semaine précédente">‹</button><h3>${esc(fdate(ymd(days[0]), { day: 'numeric' }))} – ${esc(fdate(ymd(days[6]), { day: 'numeric', month: 'long', year: 'numeric' }))}</h3><button class="ico-btn" type="button" data-ash="7" aria-label="Semaine suivante">›</button></div>` +
      days.map(d => { const k = ymd(d), ev = itemsOn(k), ts = D.tasks.filter(t => !t.done && t.due === k); return `<div class="wday ${k === td ? 'today' : ''}"><div class="dn">${JOURS[d.getDay()]}<b>${d.getDate()}</b>${esc(d.toLocaleDateString('fr-FR', { month: 'short' }))}</div><div>${ev.map(evLine).join('')}${ts.map(t => `<div class="ev" data-task="${esc(t.id)}"><span class="ei" style="background:#94a3b8">${I('check')}</span><b>Tâche</b><span>${esc(t.title)}</span></div>`).join('') || `<button type="button" class="lnk" data-new="event" data-pre='{"date":"${k}"}'>+ Ajouter</button>`}</div></div>`; }).join('');
  } else if (aMode === 'jour') {
    const ev = itemsOn(aDay), H0 = 6, HP = 50; const lanes = [];
    ev.forEach(b => { let l = lanes.findIndex(x => x <= mins(b.start)); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = mins(b.end); b._l = l; });
    const w = 100 / Math.max(1, lanes.length);
    let h = ''; for (let i = H0; i < 24; i++) h += `<div class="hr"><span>${pad(i)} h</span></div>`;
    h += ev.map(b => `<button type="button" class="blk" data-ev="${esc(b.id)}" style="top:${(mins(b.start) - H0 * 60) / 60 * HP}px;height:${Math.max(26, (mins(b.end) - mins(b.start)) / 60 * HP)}px;left:calc(${b._l * w}% + 3px);width:calc(${w}% - 6px);background:${b.done ? '#22c55e' : b.area ? colorOf(b.area) : '#2563eb'};${b.done ? 'opacity:.7' : ''}">${b.done ? '✓ ' : ''}${esc(b.title)}<small>${esc(b.start)} – ${esc(b.end)}</small></button>`).join('');
    if (aDay === td && nowMin() >= H0 * 60) h += `<div class="now" style="top:${(nowMin() - H0 * 60) / 60 * HP}px"></div>`;
    $('aMain').innerHTML = `<div class="ch"><button class="ico-btn" type="button" data-ash="-1" aria-label="Jour précédent">‹</button><h3>${esc(parse(aDay).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()))}</h3><button class="ico-btn" type="button" data-ash="1" aria-label="Jour suivant">›</button></div><div class="tl">${h}</div>`;
    const j = D.journal.find(x => x.id === 'j' + aDay); if (document.activeElement !== $('jNote')) $('jNote').value = j?.text || '';
  } else {
    const f = parse(aDay.slice(0, 7) + '-01'), st = monday(f);
    let g = JOURS.slice(1).concat(JOURS[0]).map(x => `<div class="mute" style="text-align:center;font-weight:700;font-size:12.5px">${x}</div>`).join('');
    for (let i = 0; i < 42; i++) { const d = addDays(st, i), k = ymd(d); g += `<div class="mc ${d.getMonth() !== f.getMonth() ? 'o' : ''} ${k === td ? 't' : ''}" data-aday="${k}"><b>${d.getDate()}</b>${itemsOn(k).slice(0, 3).map(e => `<i style="background:${e.area ? colorOf(e.area) : '#2563eb'}">${esc(e.start)} ${esc(e.title)}</i>`).join('')}${D.tasks.filter(t => !t.done && t.due === k).length ? `<i style="background:#94a3b8">${D.tasks.filter(t => !t.done && t.due === k).length} tâche(s)</i>` : ''}</div>`; }
    $('aMain').innerHTML = `<div class="ch"><button class="ico-btn" type="button" data-amsh="-1" aria-label="Mois précédent">‹</button><h3>${esc(mLabel(aDay.slice(0, 7)))}</h3><button class="ico-btn" type="button" data-amsh="1" aria-label="Mois suivant">›</button></div><div class="scroll"><div class="mgrid" style="min-width:560px">${g}</div></div>`;
  }
  const f = parse(calM + '-01'), st = monday(f);
  let c = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map(x => `<span class="h">${x}</span>`).join('');
  for (let i = 0; i < 42; i++) { const d = addDays(st, i), k = ymd(d); c += `<button type="button" class="${d.getMonth() !== f.getMonth() ? 'o' : ''} ${k === td ? 't' : ''} ${k === aDay ? 's' : ''} ${D.agenda.some(e => e.date === k) ? 'e' : ''}" data-aday="${k}">${d.getDate()}</button>`; }
  $('aCal').innerHTML = `<div class="ch"><button class="ico-btn" type="button" data-cm="-1" aria-label="Mois précédent">‹</button><h3>${esc(mLabel(calM))}</h3><button class="ico-btn" type="button" data-cm="1" aria-label="Mois suivant">›</button></div><div class="cal">${c}</div>`;
  const up = D.agenda.filter(e => !e.done && (e.date > td || (e.date === td && mins(e.end) >= nowMin()))).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 6);
  $('aNext').innerHTML = `<h3 style="margin-bottom:8px">Événements à venir</h3>${up.map(e => `<div class="ev" data-ev="${esc(e.id)}"><span class="ei" style="background:${e.area ? colorOf(e.area) : '#2563eb'}">${I('calendar')}</span><b>${esc(e.title)}</b><span class="mute">${esc(e.date === td ? "Aujourd'hui" : fdate(e.date, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${esc(e.start)}</span></div>`).join('') || '<div class="empty">Rien de prévu.</div>'}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-evdone],[data-m],[data-ash],[data-amsh],[data-aday],[data-cm],[data-ev]'); if (!b) return;
  if (b.dataset.evdone) { const ev = D.agenda.find(x => x.id === b.dataset.evdone); if (!ev) return; const old = { ...ev }; if (ev.done) { put('agenda', { ...ev, done: false, doneAt: null }); } else { put('agenda', { ...ev, done: true, doneAt: Date.now() }); toast('Rendez-vous terminé. Touche-le pour ajouter un compte rendu.', () => put('agenda', old)); } return; }
  if (b.dataset.m) { aMode = b.dataset.m; return render(); }
  if (b.dataset.ash) { aDay = ymd(addDays(parse(aDay), +b.dataset.ash)); calM = aDay.slice(0, 7); return render(); }
  if (b.dataset.amsh) { const d = parse(aDay.slice(0, 7) + '-01'); d.setMonth(d.getMonth() + +b.dataset.amsh); aDay = ymd(d); calM = aDay.slice(0, 7); return render(); }
  if (b.dataset.cm) { const d = parse(calM + '-01'); d.setMonth(d.getMonth() + +b.dataset.cm); calM = ymd(d).slice(0, 7); return render(); }
  if (b.dataset.aday) { aDay = b.dataset.aday; aMode = 'jour'; if (page !== 'agenda') location.hash = '#agenda'; return render(); }
  if (b.dataset.ev) { const ev = D.agenda.find(x => x.id === b.dataset.ev); if (ev) openForm('event', ev); }
});
let jt = null;
$('jNote').addEventListener('input', () => { clearTimeout(jt); $('jSaved').textContent = '…'; const day = aDay, txt = $('jNote').value; jt = setTimeout(() => { put('journal', { id: 'j' + day, date: day, text: txt }, true); $('jSaved').textContent = 'Enregistré'; }, 700); });

/* ================= 5. FINANCES ================= */
let fm = today().slice(0, 7), xq = '';
function rFinances() {
  $('mLab').textContent = mLabel(fm);
  const ops = monthOps(fm), out = sumK(ops, 'out'), inn = sumK(ops, 'in');
  const p = monthOps(shiftMonth(fm, -1)), po = sumK(p, 'out'), pi = sumK(p, 'in');
  const ch = (a, b) => b ? Math.round((a - b) / b * 100) : null;
  const dl = (v, good) => v === null ? '<span class="mute">—</span>' : `<span class="${(v >= 0) === good ? 'up' : 'down'}">${v >= 0 ? '↑' : '↓'} ${Math.abs(v)} %</span>`;
  const debts = D.debts.filter(d => !d.settled), owe = debts.filter(d => d.kind !== 'creance').reduce((s, d) => s + (d.amount || 0) - (d.paid || 0), 0), due = debts.filter(d => d.kind === 'creance').reduce((s, d) => s + (d.amount || 0) - (d.paid || 0), 0);
  $('fK').innerHTML = [['green', 'trend', fcfa(inn), 'Revenus', dl(ch(inn, pi), true)], ['red', 'wallet', fcfa(out), 'Dépenses', dl(ch(out, po), false)], [inn - out < 0 ? 'red' : 'blue', 'chart', fcfa(inn - out), 'Solde du mois', ''], ['orange', 'users', fcfa(owe), 'Je dois', `On me doit : ${fcfa(due)}`]].map(([c, ic, v, l, s]) => `<div class="kpi ${c}"><span class="ic">${I(ic)}</span><b>${v}</b><span>${l}</span><small><span>${s}</span></small></div>`).join('');
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(fm, i - 5)), R = months.map(m => sumK(monthOps(m), 'in')), X = months.map(m => sumK(monthOps(m), 'out')), mx = Math.max(1, ...R, ...X);
  const pts = a => a.map((v, i) => `${40 + i * 100},${170 - v / mx * 140}`).join(' ');
  $('fEvo').innerHTML = `<div class="ch"><h3>Évolution mensuelle</h3><div class="legend" style="grid-auto-flow:column"><div><i style="background:#22c55e"></i><span>Revenus</span><span></span></div><div><i style="background:#f97316"></i><span>Dépenses</span><span></span></div></div></div><svg viewBox="0 0 580 200" style="width:100%;height:auto" aria-label="Revenus et dépenses sur 6 mois">${[0, .5, 1].map(f => `<line x1="30" x2="570" y1="${170 - f * 140}" y2="${170 - f * 140}" stroke="#e8edf6"/><text x="26" y="${174 - f * 140}" font-size="11" fill="#5d6b8a" text-anchor="end" class="money">${fnum(mx * f / 1000)}k</text>`).join('')}<polyline points="${pts(R)}" fill="none" stroke="#22c55e" stroke-width="3"/><polyline points="${pts(X)}" fill="none" stroke="#f97316" stroke-width="3"/>${R.map((v, i) => `<circle cx="${40 + i * 100}" cy="${170 - v / mx * 140}" r="4" fill="#22c55e"/>`).join('')}${X.map((v, i) => `<circle cx="${40 + i * 100}" cy="${170 - v / mx * 140}" r="4" fill="#f97316"/>`).join('')}${months.map((m, i) => `<text x="${40 + i * 100}" y="192" font-size="12" fill="#5d6b8a" text-anchor="middle">${esc(parse(m + '-01').toLocaleDateString('fr-FR', { month: 'short' }))}</text>`).join('')}</svg>`;
  const cats = catSplit(fm);
  $('fCat').innerHTML = `<h3 style="margin-bottom:10px">Dépenses par catégorie</h3><div class="donutw">${donut(cats.map((c, i) => [c[0], c[1], PAL[i % PAL.length]]), fnum(out / 1000) + 'K', 'FCFA')}<div class="legend" style="flex:1">${cats.map((c, i) => `<div><i style="background:${PAL[i % PAL.length]}"></i><span>${esc(c[0])}</span><b>${pct(c[1], out)} %</b></div>`).join('') || '<span class="mute">Aucune dépense ce mois.</span>'}</div></div>`;
  const B = setting('budget').cats || {}, bc = [...new Set([...Object.keys(B).filter(k => B[k]), ...cats.map(c => c[0])])], bt = Object.values(B).reduce((s, v) => s + (+v || 0), 0);
  $('fBud').innerHTML = `<div class="ch"><h3>Mes budgets</h3>${bt ? `<b>${pct(out, bt)} % utilisé</b>` : ''}</div>${bc.map(c => { const s = (cats.find(x => x[0] === c) || [0, 0])[1], b = +B[c] || 0; return `<div class="brow"><span>${esc(c)}</span>${bar(b ? pct(s, b) : 0, b && s > b ? '#e11d48' : '#22c55e')}<span class="mute">${fcfa(s)} / <input type="number" min="0" step="1000" inputmode="numeric" data-bud="${esc(c)}" value="${b || ''}" placeholder="budget" aria-label="Budget ${esc(c)}"></span></div>`; }).join('') || '<div class="empty">Ajoute des dépenses ou un budget.</div>'}<div class="frow" style="grid-template-columns:minmax(0,1fr) auto;margin-top:8px"><select id="budNew" aria-label="Catégorie">${sel('', CATS.filter(c => !bc.includes(c)).map(c => [c, c]))}</select><button class="btn ghost" type="button" id="budAdd">+ Budget</button></div>`;
  $('fDebt').innerHTML = `<div class="ch"><h3>Dettes et créances</h3><button class="btn small" type="button" data-new="debt">+ Ajouter</button></div>${D.debts.slice().sort((a, b) => a.settled - b.settled || (a.due || '9999').localeCompare(b.due || '9999')).map(d => { const rest = (d.amount || 0) - (d.paid || 0); return `<div class="debt" data-debt="${esc(d.id)}" style="${d.settled ? 'opacity:.55' : ''}"><b>${esc(d.person)} <span class="pill ${d.kind === 'creance' ? 'green' : 'orange'}">${d.kind === 'creance' ? 'Me doit' : 'Je dois'}</span></b><b>${fcfa(d.settled ? d.amount : rest)}</b><small>${d.settled ? 'Soldé' : `${d.paid ? 'Déjà remboursé ' + fnum(d.paid) + ' FCFA · ' : ''}${d.due ? 'Échéance ' + esc(dueLab(d.due)) : 'Sans échéance'}`}</small>${bar(pct(d.paid || 0, d.amount), '#22c55e')}</div>`; }).join('') || '<div class="empty">Aucune dette ni créance.</div>'}`;
  const q = xq.toLowerCase(), L = ops.filter(x => !q || ((x.label || '') + ' ' + (x.cat || '') + ' ' + (x.pay || '')).toLowerCase().includes(q)).sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));
  $('fOps').innerHTML = `<table class="stack"><thead><tr><th>Date</th><th>Libellé</th><th>Catégorie</th><th>Moyen</th><th style="text-align:right">Montant</th></tr></thead><tbody>${L.map(x => `<tr class="op" data-op="${esc(x.id)}" tabindex="0"><td>${esc(fdate(x.date))}</td><td>${esc(x.label || 'Sans libellé')}</td><td>${esc(x.cat || 'Autre')}</td><td>${esc(x.pay || '')}</td><td class="n ${x.kind === 'in' ? 'in' : ''}">${x.kind === 'in' ? '+ ' : '− '}${fcfa(x.amount)}</td></tr>`).join('') || `<tr><td colspan="5" class="empty">Aucune opération en ${esc(mLabel(fm))}.</td></tr>`}</tbody></table>`;
}
$('mPrev').addEventListener('click', () => { fm = shiftMonth(fm, -1); render(); });
$('mNext').addEventListener('click', () => { fm = shiftMonth(fm, 1); render(); });
$('mLab').addEventListener('click', () => { fm = today().slice(0, 7); render(); });
$('mask').addEventListener('click', () => { ls.set(MASK, ls.get(MASK) === '1' ? '0' : '1'); render(); });
$('xQ').addEventListener('input', e => { xq = e.target.value; rFinances(); });
document.addEventListener('change', e => { const c = e.target.dataset?.bud; if (c === undefined) return; const b = { ...(setting('budget').cats || {}) }, v = +e.target.value; if (v > 0) b[c] = v; else delete b[c]; put('settings', { ...setting('budget'), id: 'budget', cats: b }); });
document.addEventListener('click', e => {
  if (e.target.id === 'budAdd') { const c = $('budNew').value; if (!c) return; put('settings', { ...setting('budget'), id: 'budget', cats: { ...(setting('budget').cats || {}), [c]: 10000 } }); return; }
  const r = e.target.closest('[data-op],[data-debt]'); if (!r) return;
  if (r.dataset.op) { const x = D.expenses.find(o => o.id === r.dataset.op); if (x) openForm('exp', x); }
  else { const d = D.debts.find(o => o.id === r.dataset.debt); if (d) openForm('debt', d); }
});
$('fOps').addEventListener('keydown', e => { const r = e.target.closest('[data-op]'); if (r && e.key === 'Enter') r.click(); });

/* ================= 6. OBJECTIFS ================= */
let of = 'all';
function rObjectifs() {
  $('oChips').innerHTML = [['all', 'Tous'], ['professionnel', 'Professionnels'], ['financier', 'Financiers'], ['personnel', 'Personnels']].map(([k, l]) => `<button type="button" class="chip ${of === k ? 'on' : ''}" data-of="${k}">${l} (${k === 'all' ? D.objectives.length : D.objectives.filter(o => o.type === k).length})</button>`).join('');
  const ic = { professionnel: ['brief', '#2563eb'], financier: ['wallet', '#22c55e'], personnel: ['heart', '#8b5cf6'] };
  $('oGrid').innerHTML = D.objectives.filter(o => of === 'all' || o.type === of).map(o => { const p = Math.min(100, pct(o.current || 0, o.target)), [i, c] = ic[o.type] || ic.personnel; const money = /fcfa/i.test(o.unit || ''); return `<div class="card oc" data-obj="${esc(o.id)}"><div class="oh"><span class="oi" style="background:${c}">${I(p >= 100 ? 'trophy' : i)}</span><div style="flex:1"><b>${esc(o.title)}</b><div class="mute">${money ? fcfa(o.current) + ' / ' + fcfa(o.target) : `${fnum(o.current || 0)} / ${fnum(o.target)} ${esc(o.unit || '')}`}</div></div><b class="h" style="font-size:20px">${p} %</b></div>${bar(p, p >= 100 ? '#22c55e' : c)}<div class="drow mute" style="font-size:13px"><span>${o.due ? 'Échéance : ' + esc(fdate(o.due, { day: 'numeric', month: 'long', year: 'numeric' })) : 'Sans échéance'}</span><button type="button" class="btn small ghost" data-oplus="${esc(o.id)}">Mettre à jour</button></div></div>`; }).join('') || '<div class="empty card">Aucun objectif. Par exemple : épargner 1 000 000 FCFA, lire 12 livres.</div>';
  const hb = D.habits.slice().sort((a, b) => (a.created || 0) - (b.created || 0)), td = today();
  $('habs').innerHTML = hb.map(h => { const days = h.days || {}; let s = 0, c = parse(td); if (!days[td]) c = addDays(c, -1); while (days[ymd(c)]) { s++; c = addDays(c, -1); } return `<div class="hab" data-hab="${esc(h.id)}"><input type="checkbox" data-hk="tick" ${days[td] ? 'checked' : ''} aria-label="${esc(h.name)} fait aujourd'hui"><span>${esc(h.name)}</span><span class="dots" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i class="${days[ymd(addDays(parse(td), i - 6))] ? 'y' : ''}"></i>`).join('')}</span><b>${s} j</b><button type="button" class="lnk" data-hk="del" style="color:var(--red)">retirer</button></div>`; }).join('') || '<div class="empty">Aucune habitude suivie.</div>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-of],[data-oplus],[data-obj],[data-hk]'); if (!b) return;
  if (b.dataset.of) { of = b.dataset.of; return render(); }
  if (b.dataset.oplus) { e.stopPropagation(); const o = D.objectives.find(x => x.id === b.dataset.oplus); if (o) openForm('obj', o); return; }
  if (b.dataset.obj) { const o = D.objectives.find(x => x.id === b.dataset.obj); if (o) openForm('obj', o); return; }
  const h = D.habits.find(x => x.id === b.closest('[data-hab]')?.dataset.hab); if (!h) return;
  if (b.dataset.hk === 'del') { drop('habits', h.id); return toast('Habitude retirée.', () => put('habits', h)); }
  const days = { ...(h.days || {}) }, td = today(); if (days[td]) delete days[td]; else days[td] = true; put('habits', { ...h, days });
});
$('hForm').addEventListener('submit', e => { e.preventDefault(); const n = $('hName').value.trim(); if (!n) return; put('habits', { id: newId('h'), name: n, days: {}, created: Date.now() }); $('hName').value = ''; });

/* ================= 7. NOTES ================= */
let nf = '', nq = '';
function rNotes() {
  const cats = [...new Set(D.notes.map(n => n.cat).filter(Boolean))].sort();
  $('nChips').innerHTML = ['', ...cats].map(c => `<button type="button" class="chip ${nf === c ? 'on' : ''}" data-nf="${esc(c)}">${c ? esc(c) : 'Toutes'} (${c ? D.notes.filter(n => n.cat === c).length : D.notes.length})</button>`).join('');
  const q = nq.toLowerCase();
  const L = D.notes.filter(n => (!nf || n.cat === nf) && (!q || [n.title, n.body, n.tags, n.cat].join(' ').toLowerCase().includes(q))).sort((a, b) => b.pinned - a.pinned || (b.updated || 0) - (a.updated || 0));
  $('nGrid').innerHTML = L.map(n => `<div class="card nc" data-note="${esc(n.id)}" style="border-top-color:${colorOf(n.cat || 'x')}"><div class="drow"><b>${n.pinned ? '★ ' : ''}${esc(n.title)}</b><span class="pill soft">${esc(n.cat || '')}</span></div><p>${esc(n.body || '')}</p>${n.tags ? `<small>${esc(n.tags.split(',').map(t => '#' + t.trim()).join(' '))}</small>` : ''}<small>Modifiée le ${esc(new Date(n.updated || n.created || Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }))}</small></div>`).join('') + `<div class="card nc" style="border-top-color:var(--purple);background:#f7f4ff"><b>${I('bulb')} Citation du jour</b><p>« ${esc(QUOTES[(new Date().getDate() + 1) % QUOTES.length])} »</p></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-nf],[data-note]'); if (!b) return; if (b.dataset.nf !== undefined) { nf = b.dataset.nf; return render(); } const n = D.notes.find(x => x.id === b.dataset.note); if (n) openForm('note', n); });
$('nQ').addEventListener('input', e => { nq = e.target.value; rNotes(); });

/* ================= 8. NOTIFICATIONS ================= */
function rNotifs() {
  const al = alertes();
  $('nCount').textContent = `${al.filter(a => a.lvl !== 'succes').length} active(s)`;
  $('notifList').innerHTML = `<div class="alert-card" style="border-radius:14px;overflow:hidden;box-shadow:none">${al.map(alertRow).join('') || '<div class="empty">Aucune alerte en ce moment.</div>'}</div>`;
  $('pushBox').innerHTML = `<h3>Alertes quand l'appli est fermée</h3><p class="mute">Un robot vérifie tes données toutes les 15 minutes environ et t'envoie une notification sur chaque appareil où tu l'as activée : tâches du jour (7 h), retards (8 h), rappels à l'heure choisie, rendez-vous 45 min avant, projets stagnants ou en retard, dettes, budgets dépassés.</p>${pushUi()}`;
}

/* ================= 9. RAPPORTS ================= */
let rm = 'semaine', ro = 0;
function period() {
  const n = new Date(); let a, b, lab, buckets = [];
  if (rm === 'jour') { a = addDays(new Date(n.getFullYear(), n.getMonth(), n.getDate()), ro); b = addDays(a, 1); lab = a.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); buckets = [[lab, a, b]]; }
  else if (rm === 'semaine') { a = addDays(monday(n), ro * 7); a.setHours(0, 0, 0, 0); b = addDays(a, 7); lab = `${fdate(ymd(a))} – ${fdate(ymd(addDays(b, -1)))}`; buckets = Array.from({ length: 7 }, (_, i) => [JOURS[addDays(a, i).getDay()], addDays(a, i), addDays(a, i + 1)]); }
  else if (rm === 'mois') { a = new Date(n.getFullYear(), n.getMonth() + ro, 1); b = new Date(a.getFullYear(), a.getMonth() + 1, 1); lab = mLabel(ymd(a).slice(0, 7)); const nd = Math.round((b - a) / 864e5); buckets = Array.from({ length: nd }, (_, i) => [String(i + 1), addDays(a, i), addDays(a, i + 1)]); }
  else { a = new Date(n.getFullYear() + ro, 0, 1); b = new Date(a.getFullYear() + 1, 0, 1); lab = String(a.getFullYear()); buckets = Array.from({ length: 12 }, (_, i) => [new Date(a.getFullYear(), i, 1).toLocaleDateString('fr-FR', { month: 'short' }), new Date(a.getFullYear(), i, 1), new Date(a.getFullYear(), i + 1, 1)]); }
  return { a, b, lab, buckets };
}
function rRapports() {
  document.querySelectorAll('#rMode button').forEach(x => x.classList.toggle('on', x.dataset.r === rm));
  const { a, b, lab, buckets } = period(), A = ymd(a), B = ymd(addDays(b, -1)), td = today();
  $('rLab').textContent = lab.replace(/^./, c => c.toUpperCase());
  const done = doneIn(a.getTime(), b.getTime()), created = D.tasks.filter(t => t.created > 1e6 && t.created >= a.getTime() && t.created < b.getTime());
  const dueP = D.tasks.filter(t => t.due && t.due >= A && t.due <= B), dueDone = dueP.filter(t => t.done), lateNow = D.tasks.filter(t => !t.done && t.due && t.due < td && t.due >= A && t.due <= B);
  const ops = D.expenses.filter(x => x.date >= A && x.date <= B), out = sumK(ops, 'out'), inn = sumK(ops, 'in');
  const evL = D.agenda.filter(e => e.date >= A && e.date <= B), ev = evL.length ? `${evL.filter(e => e.done).length} / ${evL.length}` : 0;
  const ndays = Math.min(Math.round((b - a) / 864e5), Math.max(1, Math.round((Math.min(Date.now(), b) - a) / 864e5) + 0));
  const habRate = D.habits.length ? Math.round(D.habits.reduce((s, h) => s + Object.keys(h.days || {}).filter(d => d >= A && d <= B).length, 0) / (D.habits.length * Math.max(1, ndays)) * 100) : null;
  $('rK').innerHTML = [['blue', 'check', done.length, 'Tâches réalisées', `${created.length} créée(s)`], ['green', 'ok', dueP.length ? pct(dueDone.length, dueP.length) + ' %' : '—', 'Échéances tenues', `${dueDone.length} / ${dueP.length} prévues`], ['red', 'clock', lateNow.length, 'En retard', 'Échéances de la période'], ['orange', 'wallet', fcfa(out), 'Dépenses', `Revenus : ${fcfa(inn)}`], ['purple', 'calendar', ev, 'Rendez-vous terminés', habRate === null ? '' : `Habitudes tenues : ${Math.min(100, habRate)} %`]].map(([c, ic, v, l, s]) => `<div class="kpi ${c}"><span class="ic">${I(ic)}</span><b>${v}</b><span>${l}</span><small><span>${s}</span></small></div>`).join('');
  const tb = buckets.map(([l, x, y]) => [l, doneIn(x.getTime(), y.getTime()).length, ymd(x) === td]);
  $('rTasks').innerHTML = `<h3>Tâches réalisées</h3>${rm === 'jour' ? `<div class="mute" style="margin-top:8px">${done.map(t => '• ' + esc(t.title)).join('<br>') || 'Aucune tâche terminée ce jour.'}</div>` : bars(tb)}`;
  const xb = buckets.map(([l, x, y]) => [l, sumK(D.expenses.filter(o => o.date >= ymd(x) && o.date < ymd(y)), 'out'), ymd(x) === td]);
  const cats = {}; ops.filter(x => x.kind !== 'in').forEach(x => cats[x.cat || 'Autre'] = (cats[x.cat || 'Autre'] || 0) + (+x.amount || 0));
  $('rMoney').innerHTML = `<h3>Dépenses</h3>${rm === 'jour' ? '' : bars(xb, { money: 1 })}<div class="legend" style="margin-top:10px">${Object.entries(cats).sort((p, q) => q[1] - p[1]).map(([c, v], i) => `<div><i style="background:${PAL[i % PAL.length]}"></i><span>${esc(c)}</span><b>${fcfa(v)}</b></div>`).join('') || '<span class="mute">Aucune dépense sur la période.</span>'}</div><p class="mute">Solde de la période : <b>${fcfa(inn - out)}</b></p>`;
  const P = projets();
  $('rProj').innerHTML = `<h3 style="margin-bottom:10px">Projets</h3><div class="scroll"><table class="stack"><thead><tr><th>Projet</th><th>Statut</th><th>Avancement</th><th>Tâches faites (période)</th></tr></thead><tbody>${P.map(p => `<tr><td>${esc(p.name)}</td><td>${{ retard: '<span class="pill red">En retard</span>', encours: '<span class="pill blue">En cours</span>', termine: '<span class="pill green">Terminé</span>' }[p.status]}</td><td>${p.prog} %</td><td>${done.filter(t => t.area === p.name).length}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Aucun projet.</td></tr>'}</tbody></table></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rm = b.dataset.r; ro = 0; render(); });
$('rPrev').addEventListener('click', () => { ro--; render(); });
$('rNext').addEventListener('click', () => { ro++; render(); });
$('rLab').addEventListener('click', () => { ro = 0; render(); });
$('rPdf').addEventListener('click', () => print());
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
const csv = rows => '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
$('rCsvT').addEventListener('click', () => download(`taches-${today()}.csv`, csv([['Tâche', 'Projet', 'Échéance', 'Priorité', 'Statut', 'Avancement', 'Terminée le', 'Notes'], ...D.tasks.map(t => [t.title, t.area, t.due, (PRIO[t.prio] || [''])[0], tStatus(t)[0], (t.done ? 100 : t.progress || 0) + ' %', t.doneAt ? ymd(new Date(t.doneAt)) : '', t.note])]), 'text/csv'));
$('rCsvX').addEventListener('click', () => download(`operations-${today()}.csv`, csv([['Date', 'Type', 'Libellé', 'Catégorie', 'Moyen', 'Montant FCFA'], ...D.expenses.slice().sort((a, b) => a.date.localeCompare(b.date)).map(x => [x.date, x.kind === 'in' ? 'Revenu' : 'Dépense', x.label, x.cat, x.pay, x.amount])]), 'text/csv'));

/* ================= 10. PARAMÈTRES ================= */
function rParams() {
  const p = setting('profil');
  if (document.activeElement !== $('pfName')) $('pfName').value = p.name || '';
  if (p.city) $('pfCity').value = p.city;
  $('pushSet').innerHTML = pushUi();
  $('pinSet').innerHTML = ls.get(PIN) ? `<p>Code de verrouillage <b>activé</b> sur cet appareil (demandé à l'ouverture et après 5 min d'absence).</p><div class="actions"><button class="btn ghost" type="button" id="pinOff">Retirer le code</button></div>` : `<form class="inl" id="pinForm" autocomplete="off"><input id="pinIn" type="password" inputmode="numeric" pattern="[0-9]{4,8}" placeholder="Code de 4 à 8 chiffres" aria-label="Nouveau code"><button class="btn" type="submit">Activer</button></form>`;
  $('bkInfo').textContent = `${COLS.filter(c => !['push', 'pushlog'].includes(c)).reduce((s, c) => s + D[c].length, 0)} éléments enregistrés.`;
}
$('profForm').addEventListener('submit', e => { e.preventDefault(); put('settings', { ...setting('profil'), id: 'profil', name: $('pfName').value.trim(), city: $('pfCity').value }); meteo(); toast('Profil enregistré.'); });
$('photo').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return; const img = new Image();
  img.onload = () => { const c = document.createElement('canvas'), s = 200, r = Math.max(s / img.width, s / img.height); c.width = c.height = s; c.getContext('2d').drawImage(img, (s - img.width * r) / 2, (s - img.height * r) / 2, img.width * r, img.height * r); put('settings', { ...setting('profil'), id: 'profil', photo: c.toDataURL('image/jpeg', .82) }); URL.revokeObjectURL(img.src); };
  img.src = URL.createObjectURL(f); e.target.value = '';
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'pinForm') return; e.preventDefault();
  const v = $('pinIn').value.trim(); if (!/^\d{4,8}$/.test(v)) return toast('Le code doit faire 4 à 8 chiffres.');
  const salt = Math.random().toString(36).slice(2); ls.set(PIN, salt + ':' + await sha(salt + v)); render(); toast('Code de verrouillage activé.');
});
document.addEventListener('click', e => { if (e.target.id === 'pinOff') { ls.del(PIN); render(); toast('Code retiré.'); } });
$('forget').addEventListener('click', () => { ls.del(KY); ls.del(LS); ls.del(OB); ls.del(PIN); location.reload(); });
$('bkDown').addEventListener('click', () => { const data = {}; COLS.filter(c => !['push', 'pushlog'].includes(c)).forEach(c => data[c] = D[c]); download(`sauvegarde-mon-organisation-${today()}.json`, JSON.stringify({ app: 'mon-organisation', version: 1, date: new Date().toISOString(), data }, null, 1), 'application/json'); });
$('bkUp').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); if (j.app !== 'mon-organisation' || !j.data) throw new Error('format');
    const ops = []; for (const c of COLS.filter(c => !['push', 'pushlog'].includes(c))) for (const it of j.data[c] || []) { if (!it.id) continue; const { id, ...data } = it; ops.push({ op: 'put', col: c, id, data }); }
    if (!ops.length) return toast('Sauvegarde vide.');
    ops.forEach(o => { outbox.push(o); applyOp(o); }); obSave(); lsSave(); render(); flush();
    toast(`${ops.length} éléments restaurés (les éléments existants sont conservés ou mis à jour).`);
  } catch (err) { toast("Ce fichier n'est pas une sauvegarde de Mon Dashboard."); }
});

/* ================= notifications push ================= */
const b64 = s => { const p = (s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(p), c => c.charCodeAt(0)); };
let mySub = null;
function pushUi() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return '<p class="mute">Ce navigateur ne gère pas les notifications. Sur iPhone, installe d\'abord l\'appli sur l\'écran d\'accueil.</p>';
  const perm = Notification.permission, nb = D.push.length;
  if (perm === 'denied') return '<p class="mute">Les notifications sont bloquées pour ce site. Autorise-les dans les réglages du navigateur (icône du cadenas à gauche de l\'adresse), puis reviens ici.</p>';
  return mySub ? `<p><span class="pill green">Activées</span> sur cet appareil. ${nb} appareil(s) au total.</p><div class="actions"><button class="btn ghost" type="button" data-push="test">Tester ici</button><button class="btn danger ghost" type="button" data-push="off">Désactiver sur cet appareil</button></div>` : `<p class="mute">${nb ? nb + ' autre(s) appareil(s) reçoivent déjà les alertes.' : 'Aucun appareil ne reçoit encore les alertes.'}</p><button class="btn" type="button" data-push="on">Activer les notifications ici</button>`;
}
async function subId(sub) { return 'd' + (await sha(sub.endpoint)).slice(0, 24); }
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-push]'); if (!b) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    if (b.dataset.push === 'on') {
      if (await Notification.requestPermission() !== 'granted') return render();
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) });
      mySub = sub; put('push', { id: await subId(sub), sub: sub.toJSON(), device: (navigator.userAgentData?.platform || navigator.platform || 'appareil') + (matchMedia('(display-mode: standalone)').matches ? ' (appli)' : ''), created: Date.now() });
      reg.showNotification('Mon Dashboard', { body: 'Les alertes arriveront ici, même appli fermée.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' });
    } else if (b.dataset.push === 'off' && mySub) { const id = await subId(mySub); await mySub.unsubscribe(); mySub = null; drop('push', id); }
    else if (b.dataset.push === 'test') reg.showNotification('Test réussi', { body: 'Les notifications fonctionnent sur cet appareil.', icon: 'icons/icon-192.png' });
    render();
  } catch (err) { toast("Impossible d'activer les notifications : " + err.message); }
});

/* ================= météo ================= */
async function meteo() {
  const [lat, lon, city] = (setting('profil').city || '6.3703,2.3912,Cotonou').split(',');
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`);
    const j = await r.json(), c = j.current.weather_code, t = Math.round(j.current.temperature_2m);
    $('meteo').innerHTML = `${I(c <= 1 ? 'sun' : c >= 51 ? 'rain' : 'cloud')}<div>${t}°C<small>${esc(city)}</small></div>`;
  } catch (e) { $('meteo').innerHTML = ''; }
}

/* ================= installation & démarrage ================= */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').hidden = false; });
const UA = navigator.userAgent, isIOS = /iphone|ipad|ipod/i.test(UA), isStandalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (!isStandalone && (isIOS || /android/i.test(UA))) $('install').hidden = false;
function installHelp() {
  if (isIOS && /CriOS/i.test(UA)) return "Chrome sur iPhone : touche l'icône Partager (carré avec une flèche) à droite de la barre d'adresse, fais défiler la liste vers le bas, puis « Ajouter à l'écran d'accueil ». Si tu ne la vois pas, fais-le depuis Safari.";
  if (isIOS) return "Safari : touche Partager (carré avec une flèche, en bas), fais défiler vers le bas, puis « Sur l'écran d'accueil ».";
  if (/SamsungBrowser/i.test(UA)) return "Samsung Internet : menu ≡ en bas, puis « Ajouter page à » et « Écran d'accueil ».";
  return "Chrome : touche les trois points ⋮ en haut à droite, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».";
}
$('install').addEventListener('click', async () => { if (deferred) { deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; $('install').hidden = true; } else { toast(installHelp()); clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 15000); } });
addEventListener('appinstalled', () => { $('install').hidden = true; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(async reg => { mySub = await reg.pushManager?.getSubscription().catch(() => null) || null; if (page === 'parametres' || page === 'notifications') render(); }).catch(() => {});
$('plant').innerHTML = PLANT;
lsLoad(); outbox.forEach(applyOp);
route();
if (!key) lockKey(); else { if (ls.get(PIN)) lockPin(); setSync('Connexion…', true); pull(); }
meteo();
setInterval(() => { renderChrome(); if (page === 'accueil' || (page === 'agenda' && aMode === 'jour')) { if (!$('dlg').open && !$('dlgP').open && !document.activeElement?.matches('input,textarea,select')) render(); } }, 60000);
setInterval(() => { if (!document.hidden) pull(); }, 30000);
addEventListener('online', () => { flush(); pull(); });
}
