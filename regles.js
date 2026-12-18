/* Règles d'alerte communes : utilisées par l'appli (centre de notifications)
   et par le robot GitHub Actions (notifications push quand l'appli est fermée).
   Entrée : D (toutes les collections), td = date locale 'AAAA-MM-JJ', nowMin = minutes depuis minuit (heure locale). */
(function (root) {
  const P = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const ddiff = (a, b) => Math.round((P(a) - P(b)) / 864e5); // a - b en jours
  const mins = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const week = td => { const d = new Date(P(td)); const day = (d.getUTCDay() + 6) % 7; return new Date(P(td) - day * 864e5).toISOString().slice(0, 10); };
  const fcfa = n => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';

  function projets(D, td) {
    const names = [...new Set([...(D.projects || []).map(p => p.name), ...(D.tasks || []).map(t => t.area)].filter(Boolean))];
    return names.map(name => {
      const doc = (D.projects || []).find(p => p.name === name) || null;
      const ts = (D.tasks || []).filter(t => t.area === name);
      const steps = (doc && doc.steps) || [];
      const total = ts.length + steps.length, done = ts.filter(t => t.done).length + steps.filter(s => s.done).length;
      const prog = doc && doc.done ? 100 : total ? Math.round(done / total * 100) : 0;
      const lateTasks = ts.filter(t => !t.done && t.due && t.due < td);
      const finished = (doc && doc.done) || (total > 0 && done === total);
      const late = !finished && (lateTasks.length > 0 || !!(doc && doc.due && doc.due < td));
      const acts = [doc && doc.updated, doc && doc.created, ...ts.map(t => Math.max(t.updated || 0, t.created > 1e6 ? t.created : 0, t.doneAt || 0))].filter(Boolean);
      const last = acts.length ? Math.max(...acts) : 0;
      return { name, doc, tasks: ts, steps, total, done, prog, late, lateTasks, finished, last,
        status: finished ? 'termine' : late ? 'retard' : 'encours' };
    });
  }

  function alertes(D, td, nowMin, nowMs) {
    const out = [], add = (o) => out.push(o);
    const tasks = (D.tasks || []).filter(t => !t.done);
    for (const t of tasks) {
      if (t.due && t.due < td) add({ key: `late:${t.id}:${td}`, lvl: 'urgent', icon: 'clock', title: 'Tâche en retard', text: t.title, when: `Échéance dépassée de ${ddiff(td, t.due)} j`, go: 'taches', id: t.id, push: nowMin >= 8 * 60 && nowMin < 21 * 60 });
      else if (t.due === td) add({ key: `today:${t.id}:${td}`, lvl: 'info', icon: 'check', title: "À faire aujourd'hui", text: t.title, when: "Aujourd'hui", go: 'taches', id: t.id, push: nowMin >= 7 * 60 && nowMin < 21 * 60 });
      if (t.remind && t.remind.slice(0, 10) === td) {
        const rm = mins(t.remind.slice(11, 16));
        if (rm <= nowMin && nowMin - rm < 360) add({ key: `remind:${t.id}:${t.remind}`, lvl: 'info', icon: 'bell', title: 'Rappel', text: t.title, when: t.remind.slice(11, 16), go: 'taches', id: t.id, push: true });
      }
      const age = (nowMs - Math.max(t.updated || 0, t.created > 1e6 ? t.created : 0)) / 864e5;
      if (!t.due && (t.updated || t.created > 1e6) && age > 14) add({ key: `oubli:${t.id}:${week(td)}`, lvl: 'info', icon: 'info', title: 'Tâche oubliée ?', text: t.title, when: `Rien depuis ${Math.floor(age)} j`, go: 'taches', id: t.id, push: nowMin >= 9 * 60 && nowMin < 20 * 60 });
    }
    for (const e of (D.agenda || [])) {
      if (!e.done && e.date < td && ddiff(td, e.date) <= 3) add({ key: `clore:${e.id}`, lvl: 'info', icon: 'calendar', title: 'Rendez-vous à clôturer', text: e.title, when: `Le ${e.date.slice(8, 10)}/${e.date.slice(5, 7)} à ${e.start}`, go: 'agenda', push: false });
      if (e.date !== td || e.done) continue;
      if (mins(e.end) < nowMin && nowMin - mins(e.end) <= 180) add({ key: `clore:${e.id}`, lvl: 'info', icon: 'calendar', title: 'Rendez-vous à clôturer', text: e.title, when: `Terminé à ${e.end} ?`, go: 'agenda', push: false });
      const s = mins(e.start);
      if (s - nowMin <= 45 && s - nowMin >= -5) add({ key: `ev:${e.id}:${e.date}:${e.start}`, lvl: 'info', icon: 'calendar', title: s > nowMin ? `Rendez-vous dans ${s - nowMin} min` : 'Rendez-vous maintenant', text: `${e.start} · ${e.title}`, when: e.start, go: 'agenda', push: true });
    }
    for (const p of projets(D, td)) {
      if (p.finished) continue;
      const due = p.doc && p.doc.due;
      if (due && due < td) add({ key: `projlate:${p.name}:${td}`, lvl: 'urgent', icon: 'alert', title: 'Projet en retard', text: p.name, when: `Échéance dépassée de ${ddiff(td, due)} j`, go: 'projets', push: nowMin >= 8 * 60 && nowMin < 21 * 60 });
      else if (due && ddiff(due, td) <= 2) add({ key: `projdue:${p.name}:${td}`, lvl: 'eleve', icon: 'alert', title: 'Projet non terminé', text: p.name, when: ddiff(due, td) === 0 ? "Échéance : aujourd'hui" : ddiff(due, td) === 1 ? 'Échéance : demain' : 'Échéance : dans 2 j', go: 'projets', push: nowMin >= 8 * 60 && nowMin < 21 * 60 });
      if (p.last && (nowMs - p.last) / 864e5 > 7) add({ key: `stag:${p.name}:${week(td)}`, lvl: 'eleve', icon: 'trend', title: 'Projet stagnant', text: p.name, when: `Aucune avancée depuis ${Math.floor((nowMs - p.last) / 864e5)} j`, go: 'projets', push: nowMin >= 9 * 60 && nowMin < 20 * 60 });
    }
    for (const d of (D.debts || [])) {
      if (d.settled || !d.due) continue;
      const n = ddiff(d.due, td);
      if (n <= 3) add({ key: `debt:${d.id}:${td}`, lvl: n < 0 ? 'urgent' : 'eleve', icon: 'wallet', title: d.kind === 'creance' ? 'Créance à récupérer' : 'Dette à rembourser', text: `${d.person} · ${fcfa((d.amount || 0) - (d.paid || 0))}`, when: n < 0 ? `En retard de ${-n} j` : n === 0 ? "Aujourd'hui" : `Dans ${n} j`, go: 'finances', push: nowMin >= 8 * 60 && nowMin < 21 * 60 });
    }
    const month = td.slice(0, 7), bud = ((D.settings || []).find(s => s.id === 'budget') || {}).cats || {};
    for (const [cat, b] of Object.entries(bud)) {
      const spent = (D.expenses || []).filter(x => x.kind !== 'in' && (x.date || '').startsWith(month) && (x.cat || 'Autre') === cat).reduce((s, x) => s + (+x.amount || 0), 0);
      if (b > 0 && spent > b) add({ key: `budget:${cat}:${month}`, lvl: 'eleve', icon: 'wallet', title: 'Budget dépassé', text: `${cat} : ${fcfa(spent)} sur ${fcfa(b)}`, when: 'Ce mois', go: 'finances', push: nowMin >= 9 * 60 && nowMin < 20 * 60 });
    }
    for (const o of (D.objectives || [])) {
      const pct = o.target ? (o.current || 0) / o.target * 100 : 0;
      if (pct >= 100) add({ key: `obj:${o.id}`, lvl: 'succes', icon: 'target', title: 'Objectif atteint', text: o.title, when: 'Bravo', go: 'objectifs', push: nowMin >= 8 * 60 && nowMin < 21 * 60 });
      else if (o.due && ddiff(o.due, td) <= 7 && ddiff(o.due, td) >= 0) add({ key: `objdue:${o.id}:${td}`, lvl: 'eleve', icon: 'target', title: 'Objectif bientôt échu', text: `${o.title} (${Math.round(pct)} %)`, when: `Dans ${ddiff(o.due, td)} j`, go: 'objectifs', push: false });
    }
    const rank = { urgent: 0, eleve: 1, info: 2, succes: 3 };
    return out.sort((a, b) => rank[a.lvl] - rank[b.lvl]);
  }

  function resume(D, td) {
    const t = (D.tasks || []).filter(x => !x.done && x.due && x.due <= td).length;
    const e = (D.agenda || []).filter(x => x.date === td).length;
    return { key: `resume:${td}`, title: 'Ta journée', text: `${t} tâche${t > 1 ? 's' : ''} à traiter, ${e} rendez-vous aujourd'hui.` };
  }

  const api = { projets, alertes, resume, ddiff, week };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Regles = api;
})(typeof self !== 'undefined' ? self : this);
