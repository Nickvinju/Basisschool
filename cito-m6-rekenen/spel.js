/* =========================================================
   Cito m6 rek – toetsen maken, nakijken en bewaren
   ========================================================= */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- OPSLAG ---------------- */
const STORE = 'citoM6Rek_v1';
// bezig:  { toetsId: { ant: [...], i } }   laatst: { toetsId: [...antwoorden] }   toetsen: [{ id, goed, totaal, cijfer, datum }]
const leeg = () => ({ bezig: {}, laatst: {}, toetsen: [] });
let data;
try { data = Object.assign(leeg(), JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { data = leeg(); }
function save() { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch { /* geen opslag */ } }

/* ---------------- NAKIJKEN ---------------- */
// Leest 1200, 1.200, 1 200, 1,20 en 1.20 allemaal goed
function leesGetal(s) {
  s = String(s ?? '').replace(/[\s€]/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  return /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? Number(s) : NaN;
}
const ingevuld = a => Array.isArray(a) ? a.some(x => String(x).trim()) : a != null && String(a).trim() !== '';
function isGoed(q, a) {
  if (!ingevuld(a)) return false;
  if (q.t === 'mc') return a === q.a;
  if (q.t === 'num') return Math.abs(leesGetal(a) - q.a) < 0.001;
  const [x, y] = a.map(leesGetal);
  if (q.t === 'breuk') return x > 0 && y > 0 && x * q.a[1] === y * q.a[0];
  return x === q.a[0] && y === q.a[1];
}
const metEenheid = (q, s) => `${q.voor ? q.voor + ' ' : ''}${s}${q.eenheid && q.t === 'num' ? ' ' + q.eenheid : ''}`;
const goedTekst = q => q.t === 'mc' ? q.a : q.t === 'breuk' ? q.a.join('/') : q.t === 'uurmin' ? `${q.a[0]} uur en ${q.a[1]} minuten`
  : metEenheid(q, q.voor === '€' ? euro(Math.round(q.a * 100)).slice(2) : nl(q.a));
const gegevenTekst = (q, a) => !ingevuld(a) ? 'niet ingevuld' : q.t === 'breuk' ? a.map(x => x || '…').join('/') : q.t === 'uurmin' ? `${a[0] || '…'} uur en ${a[1] || '…'} minuten` : q.t === 'mc' ? a : metEenheid(q, a);
const cijferTekst = c => c.toFixed(1).replace('.', ',');

/* ---------------- SCHERMEN ---------------- */
function toon(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('hidden', s.id !== id));
  scrollTo(0, 0);
}
// twee keer tikken om te bevestigen (pop-ups werken niet overal)
function tweeTikken(btn, vraag, actie) {
  if (btn.dataset.orig) { btn.textContent = btn.dataset.orig; delete btn.dataset.orig; actie(); return; }
  const orig = btn.dataset.orig = btn.textContent; btn.textContent = vraag;
  setTimeout(() => { if (btn.dataset.orig) { btn.textContent = orig; delete btn.dataset.orig; } }, 4000);
}

function home() {
  toon('home');
  $('#lijst').innerHTML = [1, 2].map(m => `<h2>Soort ${m} <small>zoals oefentoets ${m} uit het boek</small></h2><div class="kaarten">${TOETSEN.filter(t => t.model === m).map(t => {
    const b = data.bezig[t.id], beste = data.toetsen.filter(x => x.id === t.id).sort((x, y) => y.goed - x.goed)[0];
    const n = b ? b.ant.filter(ingevuld).length : 0;
    return `<button class="kaart${beste ? ' klaar' : ''}" data-id="${t.id}"><b>Toets ${t.nr}</b>
      <span>${b ? `✏️ ${n} van de 30 ingevuld` : beste ? `✅ Beste: ${beste.goed} van de ${beste.totaal} goed` : '30 vragen'}</span>
      <span class="ga">${b ? 'Verder ▶' : beste ? 'Bekijk ▶' : 'Start ▶'}</span></button>`;
  }).join('')}</div>`).join('');
  document.querySelectorAll('.kaart').forEach(k => k.onclick = () => {
    const t = TOETSEN.find(x => x.id === k.dataset.id);
    if (!data.bezig[t.id] && data.laatst[t.id]) resultaat(t); else start(t);
  });
}
$('#resetBtn').onclick = e => tweeTikken(e.currentTarget, 'Echt alles wissen? Tik nog een keer', () => { data = leeg(); save(); home(); });

/* ---------------- TOETS ---------------- */
let toets, vragen, staat;
function start(t) {
  toets = t; vragen = maakToets(t);
  staat = data.bezig[t.id] = data.bezig[t.id] || { ant: Array(vragen.length).fill(null), i: 0 };
  $('#tNaam').textContent = `Toets ${t.nr}`;
  $('#nummers').innerHTML = vragen.map((_, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join('');
  document.querySelectorAll('#nummers button').forEach(b => b.onclick = () => ga(Number(b.dataset.i)));
  toon('toets'); vraag();
}
function ga(i) { staat.i = i; save(); vraag(); scrollTo(0, 0); $('#vNr').focus({ preventScroll: true }); }

const inhoud = q => `${q.q ? `<p>${q.q}</p>` : ''}${q.beeld || ''}${q.na ? `<p>${q.na}</p>` : ''}`;
function vak(label, waarde, k = 0, breed = '') {
  return `<input class="vak ${breed}" data-k="${k}" inputmode="decimal" enterkeyhint="next" maxlength="9" aria-label="${label}" value="${esc(waarde || '')}">`;
}

function vraag() {
  const i = staat.i, q = vragen[i], a = staat.ant[i], f = $('#vAntwoord');
  $('#vNr').textContent = `Vraag ${i + 1}`;
  $('#vInhoud').innerHTML = inhoud(q);
  if (q.t === 'mc') {
    f.innerHTML = `<div class="opties">${q.opties.map((o, k) => `<label class="optie"><input type="radio" name="mc" value="${esc(o)}"${a === o ? ' checked' : ''}><span class="letter">${'ABCD'[k]}</span><span>${esc(o)}</span></label>`).join('')}</div>`;
  } else if (q.t === 'breuk') {
    f.innerHTML = `<div class="invul"><span class="breuk">${vak('teller (boven de streep)', a && a[0], 0, 'smal')}<i></i>${vak('noemer (onder de streep)', a && a[1], 1, 'smal')}</span><span>${q.eenheid}</span></div>`;
  } else if (q.t === 'uurmin') {
    f.innerHTML = `<div class="invul">${vak('uren', a && a[0], 0, 'smal')}<span>uur en</span>${vak('minuten', a && a[1], 1, 'smal')}<span>minuten</span></div>`;
  } else {
    f.innerHTML = `<div class="invul">${q.voor ? `<span>${q.voor}</span>` : ''}${vak('jouw antwoord', a)}${q.eenheid ? `<span>${q.eenheid}</span>` : ''}</div>`;
  }
  $('#vorige').disabled = i === 0;
  $('#volgende').disabled = i === vragen.length - 1;
  status();
}
$('#vAntwoord').oninput = () => {
  const q = vragen[staat.i], f = $('#vAntwoord');
  if (q.t === 'mc') staat.ant[staat.i] = (f.querySelector(':checked') || {}).value || null;
  else { const w = [...f.querySelectorAll('.vak')].map(x => x.value.trim()); staat.ant[staat.i] = q.t === 'num' ? w[0] : w; }
  save(); status();
};
$('#vAntwoord').onsubmit = e => e.preventDefault();
$('#vAntwoord').onkeydown = e => { // Enter = volgende vak of volgende vraag
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const v = [...document.querySelectorAll('#vAntwoord .vak')], n = v[v.indexOf(e.target) + 1];
  if (n) n.focus(); else if (staat.i < vragen.length - 1) ga(staat.i + 1);
};
function status() {
  document.querySelectorAll('#nummers button').forEach((b, k) => {
    const vol = ingevuld(staat.ant[k]);
    b.className = (vol ? 'vol' : '') + (k === staat.i ? ' nu' : '');
    b.setAttribute('aria-label', `Vraag ${k + 1}${vol ? ', ingevuld' : ''}`);
    if (k === staat.i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  const open = staat.ant.filter(a => !ingevuld(a)).length;
  $('#openTekst').textContent = open ? `Nog ${open} ${open === 1 ? 'vraag' : 'vragen'} open.` : 'Alles is ingevuld. Kijk nog eens terug of lever in!';
  $('#inleverBtn').classList.toggle('ghost', open > 0);
}
$('#vorige').onclick = () => ga(staat.i - 1);
$('#volgende').onclick = () => ga(staat.i + 1);
$('#stopBtn').onclick = () => { if (!staat.ant.some(ingevuld)) delete data.bezig[toets.id]; save(); home(); };
$('#inleverBtn').onclick = e => {
  const open = staat.ant.filter(a => !ingevuld(a)).length;
  tweeTikken(e.currentTarget, open ? `Nog ${open} open. Toch inleveren? Tik nog eens` : 'Zeker weten? Tik nog eens', () => {
    const goed = vragen.filter((q, i) => isGoed(q, staat.ant[i])).length, totaal = vragen.length;
    data.toetsen.unshift({ id: toets.id, goed, totaal, cijfer: Math.round((1 + 9 * goed / totaal) * 10) / 10, datum: new Date().toISOString() });
    data.toetsen = data.toetsen.slice(0, 200);
    data.laatst[toets.id] = staat.ant; delete data.bezig[toets.id];
    save(); resultaat(toets);
  });
};

/* ---------------- RESULTAAT ---------------- */
function resultaat(t) {
  toets = t; vragen = maakToets(t);
  const ant = data.laatst[t.id], ok = vragen.map((q, i) => isGoed(q, ant[i])), goed = ok.filter(Boolean).length, n = vragen.length;
  $('#rTitel').textContent = `Toets ${t.nr}`;
  $('#rScore').textContent = `${goed} van de ${n} goed`;
  $('#rTekst').textContent = `Cijfer: ${cijferTekst(1 + 9 * goed / n)}. ` + (goed === n ? 'Alles goed, wat knap! 🏆' : goed >= 24 ? 'Heel goed gedaan! 🌟' : goed >= 17 ? 'Goed bezig! Lees de uitleg bij je foute vragen. 💪' : 'Goed geoefend. Bekijk samen met iemand de uitleg en probeer het nog eens. 🌱');
  $('#rDelen').innerHTML = Object.entries(ONDERDELEN).map(([k, o]) => {
    const ix = vragen.map((q, i) => q.s === k ? i : -1).filter(i => i >= 0), g = ix.filter(i => ok[i]).length;
    return ix.length ? `<div class="deelrij"><span>${o.emoji} ${o.naam}</span><span class="balk"><i style="width:${g / ix.length * 100}%"></i></span><b>${g}/${ix.length}</b></div>` : '';
  }).join('');
  $('#rAlleen').checked = false; $('#rLijst').classList.remove('alleen');
  $('#rLijst').innerHTML = vragen.map((q, i) => `<li class="panel ${ok[i] ? 'goed' : 'fout'}"><h3>${ok[i] ? '✅' : '❌'} Vraag ${i + 1}</h3>${inhoud(q)}
    <p class="ant">Jouw antwoord: <b>${esc(gegevenTekst(q, ant[i]))}</b>${ok[i] ? '' : `<br>Goed antwoord: <b>${esc(goedTekst(q))}</b>`}</p>
    ${ok[i] ? '' : `<p class="uitleg">💡 ${q.uit}</p>`}</li>`).join('');
  toon('resultaat');
}
$('#rAlleen').onchange = e => $('#rLijst').classList.toggle('alleen', e.target.checked);
$('#rHome').onclick = home;
$('#rOpnieuw').onclick = () => start(toets);

home();
