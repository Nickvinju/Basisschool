/* =========================================================
   Tafels – 20 sommen door elkaar, fouten komen aan het eind terug
   ========================================================= */
const $ = s => document.querySelector(s);
const AANTAL = 20, MAX_TAFEL = 10;

const STORE = 'tafels_v1'; // rondes: [{ tijd (ms), goed (in één keer), datum }], nieuwste eerst
let data = { rondes: [], record: null, gespeeld: 0 };
try { data = Object.assign(data, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { /* geen opslag */ }
function save() { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch { /* geen opslag */ } }

const tijdTekst = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const schud = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 20 verschillende sommen; 3 × 7 en 7 × 3 komen niet allebei in één ronde
function kiesSommen() {
  const alle = [];
  for (let a = 1; a <= MAX_TAFEL; a++) for (let b = a; b <= MAX_TAFEL; b++) alle.push(Math.random() < .5 ? [a, b] : [b, a]);
  return schud(alle).slice(0, AANTAL);
}

function toon(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('hidden', s.id !== id)); scrollTo(0, 0); }

function home() {
  stopKlok(); ronde = null; toon('home');
  $('#record').innerHTML = data.rondes.length ? `<p class="recordtijd">🏆 Snelste tijd: <b>${tijdTekst(data.record)}</b></p><h3>Laatste rondes</h3><ul>${
    data.rondes.slice(0, 5).map(r => `<li>⏱️ ${tijdTekst(r.tijd)} <span>${r.goed} van de ${AANTAL} in één keer goed</span></li>`).join('')}</ul>` : '';
}

/* ---------------- TIMER ---------------- */
let tik = null;
function stopKlok() { clearInterval(tik); tik = null; }
const verstreken = () => Date.now() - ronde.start;

/* ---------------- RONDE ---------------- */
let ronde = null;
function start() {
  ronde = { rij: kiesSommen(), nr: 0, fout: [], klaar: 0, invoer: '', wacht: false, start: Date.now() };
  toon('spel'); stopKlok();
  tik = setInterval(() => { $('#klok').textContent = tijdTekst(verstreken()); }, 250);
  $('#klok').textContent = '0:00';
  som();
}
const herhaling = () => ronde.nr >= AANTAL;

function som() {
  const [a, b] = ronde.rij[ronde.nr];
  ronde.invoer = ''; ronde.wacht = false;
  $('#kaart').className = 'panel midden';
  $('#teller').textContent = herhaling() ? `Nog ${ronde.rij.length - ronde.nr} te herhalen` : `Som ${ronde.nr + 1} van ${AANTAL}`;
  $('#fase').textContent = herhaling() ? '🔁 Deze had je fout. Nog een keer!' : '';
  $('#vraag').textContent = `${a} × ${b} =`;
  $('#melding').textContent = '';
  $('#balk').style.width = ronde.klaar / AANTAL * 100 + '%';
  invoer();
}
function invoer() { $('#antwoord').textContent = ronde.invoer || '?'; $('#antwoord').classList.toggle('leeg', !ronde.invoer); }

function controleer() {
  if (!ronde.invoer) return;
  const huidig = ronde, s = ronde.rij[ronde.nr], [a, b] = s, ok = Number(ronde.invoer) === a * b;
  ronde.wacht = true;
  $('#kaart').classList.add(ok ? 'goed' : 'fout');
  if (ok) { ronde.klaar++; $('#melding').textContent = '✅ Goed!'; }
  else {
    ronde.rij.push(s); // komt achteraan terug
    if (!ronde.fout.includes(s)) ronde.fout.push(s);
    $('#melding').textContent = `❌ ${a} × ${b} = ${a * b}. Deze komt straks terug.`;
  }
  $('#balk').style.width = ronde.klaar / AANTAL * 100 + '%';
  if (ok && ronde.klaar === AANTAL) { stopKlok(); ronde.tijd = verstreken(); $('#klok').textContent = tijdTekst(ronde.tijd); }
  setTimeout(() => {
    if (ronde !== huidig) return; // intussen gestopt
    ronde.nr++;
    if (ronde.nr < ronde.rij.length) som(); else klaar();
  }, ok ? 450 : 2200);
}

function klaar() {
  const tijd = ronde.tijd, fout = ronde.fout, goed = AANTAL - fout.length;
  const oud = data.record, nieuw = oud !== null && tijd < oud;
  data.record = oud === null ? tijd : Math.min(oud, tijd);
  data.gespeeld++;
  data.rondes.unshift({ tijd, goed, datum: new Date().toISOString() });
  data.rondes = data.rondes.slice(0, 50);
  save(); toon('klaar');
  $('#kTitel').textContent = nieuw ? '🏆 Nieuw record!' : fout.length ? '🎉 Alles af!' : '🌟 Alles in één keer goed!';
  $('#kTijd').textContent = `⏱️ ${tijdTekst(tijd)}`;
  $('#kTekst').textContent = `${goed} van de ${AANTAL} in één keer goed. Snelste tijd: ${tijdTekst(data.record)}.`;
  $('#kFout').classList.toggle('hidden', !fout.length);
  $('#kFout').innerHTML = `<h3>Deze kun je nog oefenen</h3><ul>${fout.map(([a, b]) => `<li><b>${a} × ${b} = ${a * b}</b></li>`).join('')}</ul>`;
}

/* ---------------- TOETSEN ---------------- */
function druk(t) {
  if (!ronde || ronde.wacht || $('#spel').classList.contains('hidden')) return;
  if (t === 'ok') return controleer();
  if (t === 'wis') ronde.invoer = ronde.invoer.slice(0, -1);
  else if (ronde.invoer.length < 3) ronde.invoer += t;
  invoer();
}
$('#toetsen').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'wis', '0', 'ok'].map(t =>
  `<button type="button" data-t="${t}"${t === 'wis' ? ' aria-label="Wissen"' : t === 'ok' ? ' class="ok"' : ''}>${t === 'wis' ? '⌫' : t === 'ok' ? 'OK' : t}</button>`).join('');
$('#toetsen').onclick = e => { const b = e.target.closest('button'); if (b) druk(b.dataset.t); };
document.addEventListener('keydown', e => {
  if (!ronde || $('#spel').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^\d$/.test(e.key)) druk(e.key);
  else if (e.key === 'Backspace') druk('wis');
  else if (e.key === 'Enter' && document.activeElement !== $('#stopBtn')) { e.preventDefault(); if (!e.repeat) druk('ok'); }
});
$('#startBtn').onclick = $('#opnieuwBtn').onclick = start;
$('#stopBtn').onclick = $('#homeBtn').onclick = home;
home();
