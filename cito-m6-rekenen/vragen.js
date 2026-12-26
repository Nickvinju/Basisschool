/* =========================================================
   Cito M6 rekenen – vragenmaker

   Er zijn twee modellen (1 en 2) van elk 30 vragen. Elke vraag in een
   model oefent steeds dezelfde vaardigheid op hetzelfde niveau; per
   versie veranderen de getallen en het verhaaltje.
   Een versie is altijd hetzelfde: de getallen komen uit een vaste 'seed'.

   Vraag maken: V.<model>.push({ s:<onderdeel>, weg:[antwoorden die niet mogen], maak(r, v) })
     r = hulpjes voor (vaste) toevalsgetallen, v = versienummer 0 t/m 4
     maak geeft terug: { q, beeld?, na?, t, a, opties?, voor?, eenheid?, uit }
     t: 'num'  – getal invullen        a = getal
        'mc'   – meerkeuze             a = tekst uit opties
        'breuk'– breuk invullen        a = [teller, noemer]
        'uurmin' – uren en minuten     a = [uren, minuten]
   ========================================================= */

const AANTAL_VERSIES = 5;

const ONDERDELEN = {
  getal:  { naam: 'Getallen', emoji: '🔢' },
  plusmin:{ naam: 'Plus en min', emoji: '➕' },
  keer:   { naam: 'Keer en delen', emoji: '✖️' },
  schat:  { naam: 'Schatten en afronden', emoji: '🎯' },
  breuk:  { naam: 'Breuken', emoji: '🍕' },
  meten:  { naam: 'Meten', emoji: '📏' },
  tijd:   { naam: 'Tijd', emoji: '🕐' },
  geld:   { naam: 'Geld', emoji: '💶' },
  tabel:  { naam: 'Tabellen en grafieken', emoji: '📊' }
};

/* ---------------- HULPJES ---------------- */
const nl = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');           // 3468 -> 3.468
const euro = c => `€ ${nl(Math.floor(c / 100))},${String(c % 100).padStart(2, '0')}`; // centen -> € 1,15
const klok = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
const som = a => a.reduce((x, y) => x + y, 0);
const uur12 = h => ((h + 11) % 12) + 1;

function toeval(seed) {
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = {
    ri: (a, b, stap = 1) => a + stap * Math.floor(rnd() * (Math.floor((b - a) / stap) + 1)),
    kies: a => a[Math.floor(rnd() * a.length)],
    schud: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    // maak net zo lang iets nieuws tot het aan de voorwaarde voldoet
    tot: (f, ok) => { for (let i = 0; i < 5000; i++) { const x = f(); if (ok(x)) return x; } throw new Error('geen passende getallen'); }
  };
  return r;
}

const EENH = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf', 'dertien', 'veertien', 'vijftien', 'zestien', 'zeventien', 'achttien', 'negentien'];
const TIENT = ['', '', 'twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'zeventig', 'tachtig', 'negentig'];
function woord(n) {
  if (n < 20) return EENH[n];
  if (n < 100) { const e = n % 10, t = TIENT[Math.floor(n / 10)]; return e ? EENH[e] + (e === 2 || e === 3 ? 'ën' : 'en') + t : t; }
  if (n < 1000) { const h = Math.floor(n / 100), rest = n % 100; return (h > 1 ? EENH[h] : '') + 'honderd' + (rest ? woord(rest) : ''); }
  const d = Math.floor(n / 1000), rest = n % 1000;
  return (d > 1 ? woord(d) : '') + 'duizend' + (rest ? ' ' + woord(rest) : '');
}

/* ---------------- PLAATJES ---------------- */
function tabel(kop, rijen) {
  return `<div class="tabel"><table>${kop ? `<thead><tr>${kop.map(k => `<th>${k}</th>`).join('')}</tr></thead>` : ''}<tbody>${
    rijen.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function lijn({ titel, as, max, dik, dun, punten }) {
  const L = 46, T = 30, B = 250, W = 400, R = W - 14;
  const x = i => L + (i / (punten.length - 1)) * (R - L - 8), y = w => B - (w / max) * (B - T);
  let s = `<svg class="grafiek" viewBox="0 0 ${W} 292" role="img" aria-label="Lijngrafiek: ${titel}"><text x="${L}" y="16" class="vet">${titel}</text>`;
  for (let w = 0; w <= max; w += dun) {
    const d = w % dik === 0;
    s += `<line x1="${L}" x2="${R}" y1="${y(w)}" y2="${y(w)}" class="${d ? 'dik' : 'dun'}"/>`;
    if (d) s += `<text x="${L - 6}" y="${y(w) + 4}" text-anchor="end">${w}</text>`;
  }
  s += `<path d="M${L} ${T - 4}V${B}H${R}" class="as"/>`;
  punten.forEach((p, i) => { s += `<line x1="${x(i)}" x2="${x(i)}" y1="${B}" y2="${B + 5}" class="as"/><text x="${x(i)}" y="${B + 19}" text-anchor="middle">${i + 1}</text>`; });
  s += `<polyline points="${punten.map((p, i) => `${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ')}" class="lijn"/>`;
  punten.forEach((p, i) => { s += `<circle cx="${x(i)}" cy="${y(p)}" r="3" class="punt"/>`; });
  return s + `<text x="${R}" y="287" text-anchor="end">tijd in weken →</text></svg><p class="as-uitleg">↑ ${as}</p>`;
}

function cirkel(titel, delen) { // delen: [naam, twaalfde delen]
  const cx = 200, cy = 128, r = 88;
  const p = (a, m) => [cx + m * Math.sin(a), cy - m * Math.cos(a)];
  let t = 0, s = `<svg class="grafiek" viewBox="0 0 400 236" role="img" aria-label="Cirkeldiagram: ${titel}"><text x="200" y="16" text-anchor="middle" class="vet">${titel}</text>`, tekst = '';
  delen.forEach(([naam, n], i) => {
    const a = t / 12 * 2 * Math.PI, b = (t + n) / 12 * 2 * Math.PI, m = (a + b) / 2;
    const [x1, y1] = p(a, r), [x2, y2] = p(b, r), [tx, ty] = p(m, r + 10);
    s += `<path d="M${cx} ${cy}L${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${n > 6 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" class="deel d${i % 6}"/>`;
    const zij = Math.sin(m);
    tekst += `<text x="${tx.toFixed(1)}" y="${(ty + 4 - 4 * Math.cos(m)).toFixed(1)}" text-anchor="${zij > .1 ? 'start' : zij < -.1 ? 'end' : 'middle'}">${naam}</text>`;
    t += n;
  });
  return s + tekst + '</svg>';
}

function getallenlijn(van, stap, n, pijl) {
  const x = i => 30 + i * (340 / n);
  let s = `<svg class="grafiek" viewBox="0 0 400 86" role="img" aria-label="Getallenlijn van ${van} tot ${van + n * stap} in ${n} gelijke stappen, pijl bij streepje ${pijl} na het begin"><path d="M30 26H370" class="as"/>`;
  for (let i = 0; i <= n; i++) s += `<line x1="${x(i)}" x2="${x(i)}" y1="17" y2="35" class="as"/>`;
  s += `<text x="30" y="54" text-anchor="middle" class="vet">${nl(van)}</text><text x="370" y="54" text-anchor="middle" class="vet">${nl(van + n * stap)}</text>`;
  return s + `<path d="M${x(pijl)} 78V44" class="pijl"/><path d="M${x(pijl) - 7} 49L${x(pijl)} 36L${x(pijl) + 7} 49Z" class="pijlpunt"/></svg>`;
}

function wijzerplaat(h, m) {
  const p = (a, l) => `${(100 + l * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(100 - l * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
  let s = `<svg class="klok" viewBox="0 0 200 200" role="img" aria-label="Klok met wijzers"><circle cx="100" cy="100" r="94" class="plaat"/>`;
  for (let i = 0; i < 60; i++) s += `<path d="M${p(i * 6, 94)}L${p(i * 6, i % 5 ? 90 : 84)}" class="${i % 5 ? 'dik' : 'as'}"/>`;
  for (let i = 1; i <= 12; i++) { const [x, y] = p(i * 30, 71).split(' '); s += `<text x="${x}" y="${+y + 6}" text-anchor="middle" class="cijfer">${i}</text>`; }
  return s + `<path d="M100 100L${p((h % 12) * 30 + m / 2, 42)}" class="uurwijzer"/><path d="M100 100L${p(m * 6, 66)}" class="minuutwijzer"/><circle cx="100" cy="100" r="5" class="pijlpunt"/></svg>`;
}

/* ---------------- DE VRAGEN ---------------- */
const V = { 1: [], 2: [] };
const v1 = (s, weg, maak) => V[1].push({ s, weg, maak });
const v2 = (s, weg, maak) => V[2].push({ s, weg, maak });

/* ======== MODEL 1 ======== */

v1('schat', [], (r, v) => { // 1 schattend aftrekken
  const h1 = r.ri(6, 9), h2 = r.ri(2, 4), p = h1 * 100 - r.ri(6, 15), k = h2 * 100 - r.ri(6, 15), a = (h1 - h2) * 100;
  const [ding, wie] = [['Een fiets', 'Lina'], ['Een laptop', 'Sam'], ['Een bank', 'Omar'], ['Een televisie', 'Julia'], ['Een koelkast', 'Thijs']][v];
  const start = a - 100 * r.ri(a > 200 ? 0 : 0, Math.min(3, a / 100 - 1));
  return { q: `${ding} kost € ${p}. ${wie} krijgt € ${k} korting.<br>Hoeveel moet ${wie} ongeveer betalen?`, t: 'mc', a: `€ ${a}`, opties: [0, 1, 2, 3].map(i => `€ ${start + i * 100}`),
    uit: `Rond af: € ${p} is ongeveer € ${h1 * 100} en € ${k} is ongeveer € ${h2 * 100}. ${h1 * 100} − ${h2 * 100} = ${a}.` };
});

v1('breuk', [45], (r, v) => { // 2 van deel naar geheel
  const d = [3, 4, 3, 4, 3][v], n = d === 3 ? r.ri(12, 18) : r.ri(11, 15), w = d === 3 ? 'één derde' : 'één vierde';
  const c = [
    [`Bij voetbal krijgen ${n} kinderen een nieuw shirt. Dat is ${w} van alle kinderen van de club.<br>Hoeveel kinderen zitten er op de club?`, 'kinderen'],
    [`Yara heeft ${n} bladzijden van haar boek gelezen. Dat is ${w} van het hele boek.<br>Hoeveel bladzijden heeft het boek?`, 'bladzijden'],
    [`In de bus zitten ${n} mensen. Dat is ${w} van alle plaatsen in de bus.<br>Hoeveel plaatsen heeft de bus?`, 'plaatsen'],
    [`Finn heeft ${n} knikkers verloren. Dat is ${w} van al zijn knikkers.<br>Hoeveel knikkers had Finn eerst?`, 'knikkers'],
    [`Op de kinderboerderij zijn ${n} kippen. Dat is ${w} van alle dieren.<br>Hoeveel dieren zijn er op de kinderboerderij?`, 'dieren']][v];
  return { q: c[0], t: 'num', a: n * d, eenheid: c[1], uit: `${n} is ${w}. Het geheel is ${d} keer zo veel: ${d} × ${n} = ${n * d}.` };
});

v1('getal', [472], (r, v) => { // 3 kaartjes dicht bij
  const perm = ([a, b, c]) => [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]].map(x => x[0] * 100 + x[1] * 10 + x[2]);
  const [k, doel] = r.tot(() => [r.schud([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), r.ri(3, 8) * 100], ([k, d]) => {
    const p = perm(k).map(x => Math.abs(x - d)).sort((a, b) => a - b); return p[0] >= 10 && p[0] <= 60 && p[1] - p[0] >= 9;
  });
  const a = perm(k).sort((x, y) => Math.abs(x - doel) - Math.abs(y - doel))[0], wie = ['Tess', 'Mees', 'Amira', 'Levi', 'Sofie'][v];
  return { q: `${wie} heeft de kaartjes ${k[0]}, ${k[1]} en ${k[2]}.<br>${wie} maakt met deze drie kaartjes een getal dat zo dicht mogelijk bij ${doel} ligt.<br>Welk getal is dat?`, t: 'num', a,
    uit: `Kijk welke getallen net onder en net boven ${doel} liggen. ${a} ligt het dichtstbij: het verschil is maar ${Math.abs(a - doel)}.` };
});

v1('tabel', [], (r, v) => { // 4 tabel: hoogste totaal
  const [titel, namen, vraag] = [
    ['Aantal gevonden schelpen per dag', ['Kokkels', 'Mossels', 'Nonnetjes', 'Scheermessen'], 'Welke schelpen zijn er van maandag tot en met vrijdag het meest gevonden?'],
    ['Aantal uitgeleende boeken per dag', ['Strips', 'Leesboeken', 'Prentenboeken', 'Weetjesboeken'], 'Welke boeken zijn er van maandag tot en met vrijdag het meest uitgeleend?'],
    ['Aantal getelde vlinders in de tuin per dag', ['Koolwitjes', 'Atalanta’s', 'Citroenvlinders', 'Dagpauwogen'], 'Welke vlinders zijn er van maandag tot en met vrijdag het meest geteld?'],
    ['Aantal verkochte broodjes per dag', ['Broodjes kaas', 'Broodjes ham', 'Broodjes ei', 'Broodjes tonijn'], 'Welke broodjes zijn er van maandag tot en met vrijdag het meest verkocht?'],
    ['Aantal getelde auto’s in de straat per dag', ['Rode auto’s', 'Witte auto’s', 'Zwarte auto’s', 'Blauwe auto’s'], 'Welke auto’s zijn er van maandag tot en met vrijdag het meest geteld?']][v];
  const w = r.tot(() => namen.map(() => [0, 0, 0, 0, 0].map(() => r.ri(0, 9))), x => { const t = x.map(som).sort((a, b) => b - a); return t[0] - t[1] >= 2 && t[0] - t[1] <= 6 && t[3] >= 20 && t[0] <= 36; });
  const t = w.map(som), i = t.indexOf(Math.max(...t));
  return { q: titel, beeld: tabel(['', 'ma', 'di', 'wo', 'do', 'vr'], namen.map((n, k) => [n, ...w[k]])), na: vraag, t: 'mc', a: namen[i], opties: namen,
    uit: `Tel elke rij op: ${namen.map((n, k) => `${n} ${t[k]}`).join(', ')}. Het hoogste totaal hoort bij: ${namen[i]}.` };
});

v1('keer', [13], (r, v) => { // 5 delen met dozen
  const d = [12, 14, 15, 12, 11][v], a = r.ri(12, 16), n = d * a;
  const c = [
    [`De bakker doet ${n} eierkoeken in zakken.<br>In elke zak passen ${d} eierkoeken.<br>Hoeveel zakken kan de bakker vullen?`, 'zakken'],
    [`Noor plakt ${n} foto’s in een album.<br>Op elke bladzijde passen ${d} foto’s.<br>Hoeveel bladzijden plakt Noor vol?`, 'bladzijden'],
    [`Boer Kees doet ${n} appels in kisten.<br>In elke kist passen ${d} appels.<br>Hoeveel kisten kan boer Kees vullen?`, 'kisten'],
    [`Emma zet ${n} flesjes water in kratten.<br>In elk krat passen ${d} flesjes.<br>Hoeveel kratten kan Emma vullen?`, 'kratten'],
    [`Voor een toernooi worden ${n} spelers verdeeld in teams.<br>In elk team zitten ${d} spelers.<br>Hoeveel teams zijn er?`, 'teams']][v];
  return { q: c[0], t: 'num', a, eenheid: c[1], uit: `${n} : ${d} = ${a}. Doe het in stappen: 10 × ${d} = ${10 * d}, dan blijft er ${n - 10 * d} over en dat is ${a - 10} × ${d}.` };
});

v1('tabel', [240], (r, v) => { // 6 beter dan gemiddeld
  const [titel, wat] = [['Mening van bezoekers over het zwembad', 'het zwembad'], ['Mening van bezoekers over het museum', 'het museum'], ['Mening van bezoekers over de dierentuin', 'de dierentuin'], ['Mening van reizigers over de nieuwe trein', 'de nieuwe trein'], ['Mening van kijkers over de film', 'de film']][v];
  const wie = ['bezoekers', 'bezoekers', 'bezoekers', 'reizigers', 'kijkers'][v];
  const u = r.ri(90, 170, 10), g = r.tot(() => r.ri(110, 190, 10), x => x !== u), m = r.ri(50, 90, 10), ma = r.ri(20, 40, 10), sl = r.tot(() => r.ri(10, 40, 10), x => x !== ma);
  return { q: titel, beeld: tabel(['mening', `aantal ${wie}`], [['uitstekend', u], ['goed', g], ['gemiddeld', m], ['matig', ma], ['slecht', sl]]), na: `Hoeveel ${wie} vinden ${wat} beter dan ‘gemiddeld’?`, t: 'num', a: u + g, eenheid: wie,
    uit: `Beter dan gemiddeld zijn ‘uitstekend’ en ‘goed’: ${u} + ${g} = ${u + g}.` };
});

v1('tabel', [9], (r, v) => { // 7 verschil uit tabel
  const [wie, wat, waar] = [['Jasmijn', 'slakken', 'in de moestuin'], ['Bram', 'kikkers', 'bij de sloot'], ['Aya', 'eekhoorns', 'in het park'], ['Luuk', 'egels', 'in het bos'], ['Fien', 'libellen', 'bij de vijver']][v];
  const [x, y] = r.tot(() => [r.ri(5, 9), r.ri(12, 17)], ([x, y]) => y % 10 < x && y - x > 3), z = r.tot(() => r.ri(10, 19), k => k !== y);
  const dg = [['maandag', 'woensdag', 'vrijdag'], ['dinsdag', 'donderdag', 'zaterdag'], ['woensdag', 'vrijdag', 'zondag'], ['maandag', 'dinsdag', 'vrijdag'], ['zaterdag', 'zondag', 'maandag']][v];
  return { q: `${wie} telt op drie dagen het aantal ${wat} ${waar}.`, beeld: tabel(['dag', 'aantal'], [[dg[0], `${x} ${wat}`], [dg[1], `${y} ${wat}`], [dg[2], `${z} ${wat}`]]), na: `Op ${dg[1]} waren er meer ${wat} dan op ${dg[0]}. Hoeveel meer?`, t: 'num', a: y - x, eenheid: wat, uit: `${y} − ${x} = ${y - x}.` };
});

v1('getal', [700], (r, v) => { // 8 getallenlijn
  const [n, stap] = [[6, 25], [5, 20], [8, 25], [6, 50], [4, 25]][v], van = r.ri(3, 8) * 100, p = r.ri(2, n - 1);
  return { q: 'Welk getal moet bij de pijl staan?', beeld: getallenlijn(van, stap, n, p), t: 'num', a: van + p * stap,
    uit: `Van ${van} tot ${nl(van + n * stap)} is ${n * stap}. Dat zijn ${n} gelijke stappen, dus elke stap is ${stap}. De pijl staat ${p} stappen na ${van}: ${van} + ${p * stap} = ${nl(van + p * stap)}.` };
});

v1('tijd', [19], (r, v) => { // 9 overstappen
  const [lijn_, haltes, treinen, wie] = [
    ['Bus 7', ['Markt', 'Stadhuis', 'Station'], ['Utrecht', 'Zwolle', 'Deventer'], 'Hugo'],
    ['Tram 4', ['Museum', 'Kade', 'Centrum'], ['Leiden', 'Gouda', 'Dordrecht'], 'Salma'],
    ['Bus 15', ['Ziekenhuis', 'Dorpsplein', 'Station'], ['Arnhem', 'Tilburg', 'Breda'], 'Daniël'],
    ['Metro 2', ['Haven', 'Beurs', 'Zuidplein'], ['Delft', 'Den Haag', 'Schiedam'], 'Zoë'],
    ['Tram 9', ['Dierentuin', 'Theater', 'Plein'], ['Hoorn', 'Alkmaar', 'Amersfoort'], 'Ilyas']][v];
  const u = r.ri(9, 16) * 60, t1 = r.ri(3, 9), t2 = t1 + r.ri(6, 8), t3 = t2 + r.ri(6, 9), x1 = r.ri(t3 + 8, 42), x2 = x1 + r.ri(9, 16), x3 = 60 + r.ri(3, 12);
  const i = r.ri(0, 2), j = r.ri(0, 1), aan = [t1, t2, t3][i], ver = [x1, x2][j];
  return { q: '', beeld: tabel([`${lijn_} (aankomst)`, '', 'Trein (vertrek)', ''], [0, 1, 2].map(k => [haltes[k], klok(u + [t1, t2, t3][k]), treinen[k], klok(u + [x1, x2, x3][k])])),
    na: `${wie} komt met ${lijn_.toLowerCase()} aan bij halte ${haltes[i]}. Daarna wil ${wie} de trein naar ${treinen[j]} nemen.<br>Hoeveel tijd heeft ${wie} om de trein te halen?`, t: 'num', a: ver - aan, eenheid: 'minuten',
    uit: `Aankomst ${klok(u + aan)}, vertrek ${klok(u + ver)}. Van ${aan} naar ${ver} minuten is ${ver} − ${aan} = ${ver - aan} minuten.` };
});

const rondAf = (r, v) => {
  const n = r.tot(() => r.ri(2111, 9789), x => x % 100 !== 50 && x % 10 && x % 100 > 30 && x % 100 < 80), a = Math.round(n / 100) * 100;
  return { q: `Rond ${nl(n)} af op een honderdtal.`, t: 'num', a, uit: `${nl(n)} ligt tussen ${nl(Math.floor(n / 100) * 100)} en ${nl(Math.floor(n / 100) * 100 + 100)}. ${n % 100} is ${n % 100 < 50 ? 'minder' : 'meer'} dan 50, dus je rondt af naar ${n % 100 < 50 ? 'beneden' : 'boven'}: ${nl(a)}.` };
};
v1('schat', [3500], rondAf); // 10

v1('keer', [528], (r, v) => { // 11 keer
  const [a, b] = r.tot(() => [r.ri(112, 168), r.ri(3, 6)], ([a, b]) => a % 10 > 1 && (a % 10) * b < 40 && a * b < 800);
  return { q: `${a} × ${b} =`, t: 'num', a: a * b, uit: `Splits ${a}: ${b} × 100 = ${b * 100}, ${b} × ${a % 100 - a % 10} = ${b * (a % 100 - a % 10)}, ${b} × ${a % 10} = ${b * (a % 10)}. Samen ${a * b}.` };
});

v1('meten', [68], (r, v) => { // 12 omtrek rechthoek
  const l = r.ri(18, 36), b = r.ri(6, 12), wat = ['Een weiland', 'Een schoolplein', 'Een zwembad', 'Een tuin', 'Een sportveld'][v];
  const ding = ['het weiland', 'het schoolplein', 'het zwembad', 'de tuin', 'het sportveld'][v];
  return { q: `${wat} heeft de vorm van een rechthoek. De lengte is ${l} meter en de breedte is ${b} meter.<br>Wat is de omtrek van ${ding}?`, t: 'num', a: 2 * (l + b), eenheid: 'meter',
    uit: `De omtrek is alle zijden samen: ${l} + ${b} + ${l} + ${b} = ${2 * (l + b)} meter.` };
});

v1('tabel', [50], (r, v) => { // 13 cirkeldiagram
  const [vraag, wat, delen, i] = [
    ['Welke sport vind jij het leukst?', 'kiezen voor', [['voetbal', 4], ['turnen', 2], ['hockey', 2], ['tennis', 2], ['judo', 1], ['dansen', 1]], 3],
    ['Welk ijsje vind jij het lekkerst?', 'kiezen voor', [['vanille', 2], ['aardbei', 1], ['chocola', 4], ['citroen', 2], ['mango', 1], ['banaan', 2]], 0],
    ['Hoe ga jij naar school?', 'komen', [['met de fiets', 5], ['met de step', 1], ['met de auto', 2], ['met de bus', 1], ['lopend', 3]], 2],
    ['Welk huisdier heb jij het liefst?', 'kiezen voor', [['hond', 3], ['konijn', 2], ['cavia', 1], ['poes', 4], ['vis', 1], ['vogel', 1]], 1],
    ['Welk fruit eet jij het liefst?', 'kiezen voor', [['appel', 2], ['peer', 1], ['kiwi', 1], ['druiven', 2], ['banaan', 4], ['mandarijn', 2]], 2]][v];
  const n = r.ri(120, 360, 40), a = n / 4;
  return { q: `Aan ${n} kinderen is een vraag gesteld.`, beeld: cirkel(vraag, delen), na: `Hoeveel kinderen ${wat} ${delen[i][0]} en ${delen[i + 1][0]} <b>samen</b>?`, t: 'num', a, eenheid: 'kinderen',
    uit: `De stukken ‘${delen[i][0]}’ en ‘${delen[i + 1][0]}’ zijn samen precies een kwart van de cirkel. ${n} : 4 = ${a}.` };
});

v1('breuk', [150], (r, v) => { // 14 deel van
  const [t, d, w] = [[3, 4, 'drie kwart'], [2, 3, 'twee derde'], [3, 4, 'drie kwart'], [2, 3, 'twee derde'], [3, 4, 'drie kwart']][v], n = d === 4 ? r.ri(120, 360, 40) : r.ri(120, 270, 30);
  const c = [
    [`In een theater zijn ${n} stoelen. Vanavond is ${w} deel bezet.<br>Hoeveel mensen zitten er in het theater?`, 'mensen'],
    [`Op een parkeerplaats is plek voor ${n} auto’s. Nu is ${w} deel vol.<br>Hoeveel auto’s staan er op de parkeerplaats?`, 'auto’s'],
    [`Een school heeft ${n} leerlingen. Drie kwart deel komt op de fiets.<br>Hoeveel leerlingen komen op de fiets?`, 'leerlingen'],
    [`Een kweker heeft ${n} tulpen. Twee derde deel is rood.<br>Hoeveel rode tulpen heeft de kweker?`, 'tulpen'],
    [`Op een camping zijn ${n} plaatsen. Drie kwart deel is bezet.<br>Hoeveel plaatsen zijn bezet?`, 'plaatsen']][v];
  return { q: c[0], t: 'num', a: n / d * t, eenheid: c[1], uit: `Eerst één ${d === 4 ? 'kwart' : 'derde'}: ${n} : ${d} = ${n / d}. Dan ${t} keer: ${t} × ${n / d} = ${n / d * t}.` };
});

v1('keer', [288], (r, v) => { // 15 rijen
  const [a, b] = r.tot(() => [r.ri(6, 9), r.ri(24, 47)], ([a, b]) => b % 10 > 2);
  const c = [
    [`In een kas staan ${a} rijen met planten. In elke rij staan ${b} planten.<br>Hoeveel planten staan er in de kas?`, 'planten'],
    [`Een trein heeft ${a} wagons. In elke wagon kunnen ${b} reizigers zitten.<br>Hoeveel reizigers kunnen er in de trein zitten?`, 'reizigers'],
    [`In een bioscoopzaal zijn ${a} rijen. Op elke rij staan ${b} stoelen.<br>Hoeveel stoelen staan er in de zaal?`, 'stoelen'],
    [`Een winkel krijgt ${a} dozen met potloden. In elke doos zitten ${b} potloden.<br>Hoeveel potloden krijgt de winkel?`, 'potloden'],
    [`In een boomgaard staan ${a} rijen. In elke rij staan ${b} bomen.<br>Hoeveel bomen staan er in de boomgaard?`, 'bomen']][v];
  return { q: c[0], t: 'num', a: a * b, eenheid: c[1], uit: `${a} × ${b}: ${a} × ${b - b % 10} = ${a * (b - b % 10)} en ${a} × ${b % 10} = ${a * (b % 10)}. Samen ${a * b}.` };
});

v1('tijd', [], (r, v) => { // 16 over het hele uur heen
  const [voor, duur, w] = [[5, 15, 'een kwartier'], [10, 20, '20 minuten'], [5, 20, '20 minuten'], [10, 15, 'een kwartier'], [5, 10, '10 minuten']][v], h = r.ri(3, 11), na = duur - voor;
  const c = [`Pim gaat naar de tandarts. Zijn afspraak begint om ${voor} minuten voor ${h} uur. Na ${w} is hij klaar.`, `Evi kijkt een filmpje. Het begint om ${voor} minuten voor ${h} uur. Na ${w} is het afgelopen.`, `Adam gaat naar de kapper. Hij is aan de beurt om ${voor} minuten voor ${h} uur. Na ${w} is hij klaar.`,
    `Saar oefent op haar gitaar. Ze begint om ${voor} minuten voor ${h} uur. Na ${w} stopt ze.`, `Jip laat de hond uit. Hij vertrekt om ${voor} minuten voor ${h} uur. Na ${w} is hij weer thuis.`][v];
  const o = { 0: `${h} uur`, 5: `5 minuten over ${h}`, 10: `10 minuten over ${h}`, 15: `kwart over ${h}` };
  return { q: `${c}<br>Hoe laat is het dan?`, t: 'mc', a: o[na], opties: [o[0], o[5], o[10], o[15]], uit: `Eerst ${voor} minuten tot ${h} uur. Dan zijn er nog ${duur} − ${voor} = ${na} minuten over: ${o[na]}.` };
});

v1('keer', [500], (r, v) => { // 17 delen met nullen
  const [d, q] = r.tot(() => [r.ri(4, 9), r.ri(4, 9)], ([d, q]) => d * q >= 20 && d * q <= 56 && d !== q);
  return { q: `${nl(d * q * 100)} : ${d} =`, t: 'num', a: q * 100, uit: `${d * q} : ${d} = ${q}, dus ${nl(d * q * 100)} : ${d} = ${q * 100}.` };
});

v1('meten', [24], (r, v) => { // 18 schaal
  const cm = r.ri(6, 9), m = [3, 4, 6, 5, 4][v];
  const [wie, wat, ding] = [['Mila', 'haar slaapkamer en de gang', 'gang'], ['Jesse', 'het schoolplein', 'fietsenstalling'], ['Nora', 'de speeltuin', 'klimbaan'], ['Tim', 'zijn straat', 'stoep'], ['Lotte', 'de boerderij', 'stal']][v];
  return { q: `${wie} heeft een tekening gemaakt van ${wat}. De ${ding} is op de tekening ${cm} centimeter lang. 1 centimeter is in het echt ${m} meter.<br>Hoeveel meter lang is de ${ding} in het echt?`, t: 'num', a: cm * m, eenheid: 'meter', uit: `Elke centimeter is ${m} meter: ${cm} × ${m} = ${cm * m} meter.` };
});

v1('geld', [1.2], (r, v) => { // 19 munten
  const m = [20, 50, 20, 50, 20][v], n = m === 20 ? r.ri(6, 9) : r.kies([5, 7, 9]), c = n * m;
  return { q: `${n} munten van ${m} cent =`, t: 'num', a: c / 100, voor: '€', uit: `${n} × ${m} cent = ${c} cent. Dat is ${euro(c)}.` };
});

v1('breuk', ['1/10'], (r, v) => { // 20 welke breuk
  const d = [5, 8, 4, 6, 10][v], a = r.tot(() => r.ri(4, 9), x => x !== d);
  return { q: `Welk deel van de ${d * a} is ${a}? Vul de breuk in.`, na: '', t: 'breuk', a: [1, d], eenheid: `van de ${d * a} = ${a}`, uit: `${a} past ${d} keer in ${d * a}. Dus ${a} is 1/${d} deel van ${d * a}.` };
});

v1('tijd', [], (r, v) => { // 21 digitale tijd
  const m = [20, 40, 50, 35, 25][v], h = r.ri(13, 22), n = uur12(h + 1), z = uur12(h), T = (x, y) => `${x} minuten ${y}`;
  const o = { 40: [T(20, `voor ${n}`), T(20, `over half ${n}`), T(20, `voor half ${n}`), T(10, `over half ${z}`)], 20: [T(20, `over ${z}`), T(20, `voor half ${n}`), T(10, `over half ${n}`), T(20, `voor ${n}`)],
    50: [T(10, `voor ${n}`), T(10, `over ${n}`), T(10, `voor half ${n}`), T(20, `voor ${n}`)], 35: [T(5, `over half ${n}`), T(5, `voor half ${n}`), T(5, `over half ${z}`), T(25, `over ${n}`)],
    25: [T(5, `voor half ${n}`), T(5, `over half ${n}`), T(5, `voor half ${z}`), T(25, `voor ${z}`)] }[m];
  const hulp = { 40: `Om ${h + 1}:00 is het ${n} uur. Dat duurt nog 20 minuten.`, 20: `Het is 20 minuten na ${h}:00.`, 50: `Over 10 minuten is het ${h + 1}:00.`, 35: `Om ${h}:30 is het half ${n}. Het is 5 minuten later.`, 25: `Om ${h}:30 is het half ${n}. Dat duurt nog 5 minuten.` }[m];
  return { q: `De ${['wekker', 'klok op de oven', 'telefoon', 'klok op het station', 'computer'][v]} geeft ${h}:${m} aan. Hoe laat is het?`, t: 'mc', a: o[0], opties: r.schud(o), uit: `${h}:00 is ${z} uur. ${hulp} Dus: ${o[0]}.` };
});

v1('tabel', [30], (r, v) => { // 22 tabel aflezen
  const [titel, k] = [['Welke les vind je het leukst?', ['gym', 'tekenen', 'muziek']], ['Waar ga je het liefst heen op vakantie?', ['strand', 'bergen', 'stad']], ['Wat eet je het liefst?', ['pizza', 'pasta', 'friet']], ['Welk seizoen vind je het fijnst?', ['lente', 'zomer', 'winter']], ['Wat doe je het liefst na school?', ['gamen', 'buiten spelen', 'lezen']]][v];
  const w = r.schud([10, 20, 30, 40, 50, 60, 70]).slice(0, 6), g = [0, 1, 1, 0, 1][v], i = r.ri(0, 2);
  return { q: titel, beeld: tabel(['', ...k], [['jongens', ...w.slice(0, 3)], ['meisjes', ...w.slice(3)]]), na: `Hoeveel ${['jongens', 'meisjes'][g]} kiezen voor ‘${k[i]}’?`, t: 'num', a: w[g * 3 + i], eenheid: ['jongens', 'meisjes'][g], uit: `Zoek de rij ‘${['jongens', 'meisjes'][g]}’ en de kolom ‘${k[i]}’. Daar staat ${w[g * 3 + i]}.` };
});

v1('plusmin', [630], (r, v) => { // 23 aanvullen
  const [tot, x, y, z] = r.tot(() => [r.ri(14, 19) * 100, r.ri(210, 480, 10), r.ri(420, 690, 10), r.ri(130, 290, 10)], ([t, x, y, z]) => { const a = t - x - y - z; return a >= 320 && a <= 790 && a % 100; });
  const p = r.ri(0, 3), a = tot - x - y - z, rij = [x, y, z]; rij.splice(p, 0, '?');
  return { q: `In totaal moet het ${nl(tot)} zijn.`, beeld: tabel(['deel 1', 'deel 2', 'deel 3', 'deel 4'], [rij]), na: `Hoeveel moet erbij om ${nl(tot)} te krijgen?`, t: 'num', a, uit: `Tel eerst op wat je weet: ${x} + ${y} + ${z} = ${nl(x + y + z)}. Dan ${nl(tot)} − ${nl(x + y + z)} = ${a}.` };
});

v1('meten', [7000], (r, v) => { // 24 cm naar mm
  const n = r.ri(2, 9) * 100;
  return { q: `Hoeveel millimeter is ${n} centimeter?`, t: 'num', a: n * 10, eenheid: 'mm', uit: `1 centimeter is 10 millimeter. ${n} × 10 = ${nl(n * 10)}.` };
});

v1('geld', [11], (r, v) => { // 25 briefjes
  const a = r.ri(2, 5), b = r.ri(4, 9), n = r.ri(7, 13), t = a * 200 + b * 100 + n * 50, waar = ['de kluis', 'de geldkist', 'de kassa van het zwembad', 'de kassa van de fietsenwinkel', 'de spaarpot van de club'][v];
  return { q: `In ${waar} zit € ${nl(t)}: ${a} briefjes van € 200, ${b} briefjes van € 100 en verder alleen briefjes van € 50.<br>Hoeveel briefjes van € 50 zijn dat?`, t: 'num', a: n, eenheid: 'briefjes van € 50',
    uit: `${a} × 200 = ${a * 200} en ${b} × 100 = ${b * 100}. Samen € ${nl(a * 200 + b * 100)}. Over: € ${n * 50}. ${n * 50} : 50 = ${n}.` };
});

const minOver1000 = (r, v) => {
  const [a, b] = r.tot(() => [r.ri(1120, 1640, 10), r.ri(270, 690, 10)], ([a, b]) => a % 100 && b % 100 && a % 100 < b % 100 && a - b < 1000 && a - b > 500);
  const h = Math.ceil(b / 100) * 100;
  return { q: `${nl(a)} − ${b} =`, t: 'num', a: a - b, uit: `Handig: haal er eerst ${h} af: ${nl(a)} − ${h} = ${nl(a - h)}. Dat is ${h - b} te veel, dus ${nl(a - h)} + ${h - b} = ${a - b}.` };
};
v1('plusmin', [970], minOver1000); // 26

v1('keer', [80], (r, v) => { // 27
  const [d, q] = r.tot(() => [r.ri(3, 9), r.ri(4, 9)], ([d, q]) => d * q >= 18 && d * q <= 72 && d !== q);
  return { q: `${d * q * 10} : ${d} =`, t: 'num', a: q * 10, uit: `${d * q} : ${d} = ${q}, dus ${d * q * 10} : ${d} = ${q * 10}.` };
});

v1('tabel', [130], (r, v) => { // 28 lijngrafiek verschil
  const [wat, ww] = [['broden', 'verkocht'], ['kaartjes', 'verkocht'], ['boeken', 'uitgeleend'], ['fietsen', 'gerepareerd'], ['pannenkoeken', 'gebakken']][v];
  const [p, i, j] = r.tot(() => { const p = []; let om = r.ri(0, 1); for (let k = 0; k < 10; k++) { p.push(om ? r.ri(120, 195, 5) : r.ri(45, 110, 5)); if (k % 2 || r.ri(0, 2)) om = 1 - om; } return [p, r.ri(0, 9), r.ri(0, 9)]; },
    ([p, i, j]) => i !== j && p[i] - p[j] >= 60 && (p[i] % 20 || p[j] % 20) && p[i] % 10 === p[j] % 10);
  return { q: `De lijngrafiek gaat over het aantal ${wat} in 10 weken.`, beeld: lijn({ titel: `Aantal ${wat}`, as: `aantal ${wat}`, max: 200, dik: 20, dun: 5, punten: p }), na: `Hoeveel ${wat} werden er in week ${i + 1} meer ${ww} dan in week ${j + 1}?`, t: 'num', a: p[i] - p[j], eenheid: wat,
    uit: `Elk dun lijntje is 5. Week ${i + 1}: ${p[i]}. Week ${j + 1}: ${p[j]}. ${p[i]} − ${p[j]} = ${p[i] - p[j]}.` };
});

v1('getal', [64], (r, v) => { // 29 rij
  const s = [3, 5, 6, 7, 9][v];
  return { q: `Kijk naar de rij getallen: ${[1, 2, 4, 8].map(k => s * k).join(', ')}, …<br>Welk getal komt hierna?`, t: 'num', a: s * 16, uit: `Elk getal is het dubbele van het getal ervoor. 2 × ${s * 8} = ${s * 16}.` };
});

v1('keer', [4], (r, v) => { // 30 nog te doen
  const s = [20, 30, 20, 40, 25][v], a = r.ri(3, 6), n = s * r.ri(5, 8), t = n + a * s;
  const c = [`Roos leest een boek van ${t} bladzijden. Ze is op bladzijde ${n} en leest ${s} bladzijden in een uur.<br>Hoeveel uur heeft Roos nog nodig om het boek uit te lezen?`, `Milan maakt een puzzel van ${t} stukjes. Hij heeft al ${n} stukjes gelegd en legt ${s} stukjes in een uur.<br>Hoeveel uur heeft Milan nog nodig om de puzzel af te maken?`,
    `Een schilder verft een hek met ${t} planken. Er zijn al ${n} planken klaar en hij verft ${s} planken in een uur.<br>Hoeveel uur heeft de schilder nog nodig?`, `Een postbode heeft ${t} pakjes. Er zijn al ${n} pakjes bezorgd en hij bezorgt ${s} pakjes in een uur.<br>Hoeveel uur heeft de postbode nog nodig?`,
    `Hanna schrijft ${t} kaarten. Ze heeft er al ${n} geschreven en schrijft ${s} kaarten in een uur.<br>Hoeveel uur heeft Hanna nog nodig?`][v];
  return { q: c, t: 'num', a, eenheid: 'uur', uit: `Nog te doen: ${t} − ${n} = ${t - n}. ${t - n} : ${s} = ${a} uur.` };
});

/* ======== MODEL 2 ======== */

v2('tijd', [15], (r, v) => { const n = r.ri(6, 18); return { q: `${nl(n * 60)} seconden =`, t: 'num', a: n, eenheid: 'minuten', uit: `1 minuut is 60 seconden. ${nl(n * 60)} : 60 = ${n}.` }; }); // 1

v2('meten', [8000], (r, v) => { const n = r.ri(2, 9) * 10; return { q: `Hoeveel centimeter is ${n} meter?`, t: 'num', a: n * 100, eenheid: 'centimeter', uit: `1 meter is 100 centimeter. ${n} × 100 = ${nl(n * 100)}.` }; }); // 2

v2('tijd', [], (r, v) => { // 3 klok
  const n = r.tot(() => r.ri(2, 11), x => x !== 3), m = [40, 10, 20, 50, 40][v], h = m === 10 ? n : n - 1;
  const o = { 40: `10 over half ${n}`, 20: `10 voor half ${n}`, 50: `10 voor ${n}`, 10: `10 over ${n}` };
  return { q: 'Welke tijd geeft de klok aan?', beeld: wijzerplaat(h, m), t: 'mc', a: o[m], opties: [o[40], o[20], o[50], o[10]],
    uit: { 40: `De grote wijzer staat 10 minuten na het halve uur. De kleine wijzer staat voorbij het midden, onderweg naar de ${n}.`, 20: `De grote wijzer staat 10 minuten vóór het halve uur. De kleine wijzer is onderweg naar de ${n}.`, 50: `De grote wijzer staat 10 minuten vóór het hele uur. De kleine wijzer is bijna bij de ${n}.`, 10: `De grote wijzer staat 10 minuten na het hele uur. De kleine wijzer is net voorbij de ${n}.` }[m] + ` Het is ${o[m]}.` };
});

v2('geld', [125], (r, v) => { // 4 wisselgeld
  const p = r.ri(35, 95, 5), [wie, wat, hij] = [['Lars', 'een appel', 'Hij'], ['Meryem', 'een pen', 'Zij'], ['Siem', 'een krentenbol', 'Hij'], ['Puck', 'een gum', 'Zij'], ['Kai', 'een pakje sap', 'Hij']][v];
  return { q: `${wie} koopt ${wat} in de winkel. Dat kost ${p} cent. ${hij} betaalt met een munt van 2 euro.<br>Hoeveel cent krijgt ${wie} terug?`, t: 'num', a: 200 - p, eenheid: 'cent', uit: `2 euro is 200 cent. 200 − ${p} = ${200 - p} cent.` };
});

v2('tijd', [57], (r, v) => { // 5 reistijd
  const [wie, st, i] = [
    ['Bas', ['Utrecht Centraal', 'Geldermalsen', '’s-Hertogenbosch', 'Eindhoven Centraal', 'Weert', 'Roermond'], 4], ['Maud', ['Groningen', 'Assen', 'Beilen', 'Hoogeveen', 'Meppel', 'Zwolle'], 4],
    ['Karim', ['Rotterdam Centraal', 'Dordrecht', 'Breda', 'Tilburg', 'Eindhoven Centraal', 'Helmond'], 3], ['Isa', ['Leeuwarden', 'Akkrum', 'Heerenveen', 'Steenwijk', 'Meppel', 'Zwolle'], 5], ['Ties', ['Nijmegen', 'Arnhem Centraal', 'Ede-Wageningen', 'Utrecht Centraal', 'Amsterdam Amstel', 'Amsterdam Centraal'], 3]][v];
  const [s, t] = r.tot(() => { const s = r.ri(7, 15) * 60 + r.ri(38, 58), t = [s]; for (let k = 0; k < 5; k++) t.push(t[k] + r.ri(8, 19)); return [s, t]; }, ([s, t]) => { const d = t[i] - s; return d >= 38 && d <= 59 && Math.floor(t[i] / 60) === Math.floor(s / 60) + 1 && t[i] % 60 < 57; });
  const vol = 60 - s % 60;
  return { q: `${wie} neemt de trein in ${st[0]} en reist naar ${st[i]}.`, beeld: tabel(['station', 'aankomsttijd'], st.map((x, k) => [x, klok(t[k])])), na: `Hoelang duurt de treinreis van ${wie}?`, t: 'num', a: t[i] - s, eenheid: 'minuten',
    uit: `Van ${klok(s)} tot ${klok(s + vol)} is ${vol} minuten. Dan nog ${t[i] % 60} minuten tot ${klok(t[i])}. Samen ${vol} + ${t[i] % 60} = ${t[i] - s} minuten.` };
});

v2('plusmin', [343], (r, v) => { // 6
  const [a, b, c] = r.tot(() => [r.ri(415, 785, 5), r.ri(26, 79), r.ri(210, 390, 10)], ([a, b, c]) => a % 10 && b % 10 && (a % 100) + b > 75 && a + b - c > 150);
  return { q: `${a} + ${b} − ${c} =`, t: 'num', a: a + b - c, uit: `Werk van links naar rechts: ${a} + ${b} = ${a + b}. Dan ${a + b} − ${c} = ${a + b - c}.` };
});

v2('getal', [47306], (r, v) => { // 7 getal in cijfers
  const n = r.tot(() => r.ri(21, 98), x => x % 10 && x % 10 !== 1) * 1000 + r.ri(2, 9) * 100 + r.ri(2, 9);
  return { q: `Schrijf dit getal op in cijfers:<br><b>${woord(n)}</b>`, t: 'num', a: n, uit: `${woord(Math.floor(n / 1000))}duizend is ${nl(Math.floor(n / 1000) * 1000)}. Erbij komt ${n % 1000}: ${nl(n)}. Let op de 0 bij de tientallen!` };
});

v2('keer', [3], (r, v) => { // 8 afstand en snelheid
  const [s, z] = [[4, 'maakt een wandeling'], [6, 'gaat hardlopen'], [15, 'maakt een fietstocht'], [5, 'maakt een wandeling'], [8, 'gaat kanoën']][v], a = r.ri(2, 5), [wie, hij] = [['Sven', 'Hij'], ['Liv', 'Zij'], ['Mohamed', 'Hij'], ['Floor', 'Zij'], ['Jan', 'Hij']][v];
  return { q: `${wie} ${z} van ${s * a} kilometer. ${hij} legt ${s} kilometer af in 1 uur.<br>Hoelang doet ${wie} erover?`.replace('gaat hardlopen van', 'loopt hard over een afstand van').replace('gaat kanoën van', 'kanoot een afstand van'), t: 'num', a, eenheid: 'uur', uit: `${s * a} : ${s} = ${a} uur.` };
});

v2('tabel', [230], (r, v) => { // 9 grafiek aflezen
  const [titel, wat, ww] = [['Regen in het regenwoud', 'regen', 'mm'], ['Sneeuwval in Noorwegen', 'sneeuw', 'cm'], ['Regen in de tropen', 'regen', 'mm'], ['Sneeuwval in Oostenrijk', 'sneeuw', 'cm'], ['Regen in de bergen', 'regen', 'mm']][v];
  const top = [210, 220, 190, 230, 170][v], w = r.tot(() => r.ri(2, 10), x => x !== 3);
  const p = r.tot(() => [...Array(12)].map((_, k) => k === w ? top : Math.max(30, Math.min(top - 20, top - Math.abs(k - w) * r.ri(20, 40, 10) + (Math.abs(k - w) > 4 ? r.ri(60, 120, 10) : 0) - (r.ri(0, 1) ? 0 : 10)))), () => true);
  return { q: `In de lijngrafiek zie je hoeveel ${wat} er viel in een periode van 12 weken.`, beeld: lijn({ titel, as: `${wat} in ${ww}`, max: 240, dik: 40, dun: 10, punten: p }), na: `In week ${w + 1} viel de meeste ${wat}. Hoeveel ${ww} ${wat} viel er in week ${w + 1}?`, t: 'num', a: top, eenheid: ww,
    uit: `Elk dun lijntje is 10. In week ${w + 1} staat de lijn ${top % 40 ? `${top % 40 / 10} ${top % 40 === 10 ? 'lijntje' : 'lijntjes'} boven ${top - top % 40}` : `op ${top}`}: ${top} ${ww}.` };
});

v2('plusmin', [790], minOver1000); // 10

v2('meten', [160], (r, v) => { // 11 foto en schaal
  const s = [50, 20, 30, 20, 40][v], n = [r.ri(8, 9), r.ri(6, 7), r.ri(6, 9), 9, r.ri(6, 9)][v], [zin, ding, hoe] = [['Ik heb een foto van een giraf.', 'de giraf', 'hoog'], ['Ik heb een foto van mijn zusje.', 'mijn zusje', 'lang'], ['Ik heb een foto van een tent.', 'de tent', 'hoog'], ['Ik heb een foto van meester Joost.', 'meester Joost', 'lang'], ['Ik heb een foto van een standbeeld.', 'het standbeeld', 'hoog']][v];
  return { q: `${zin} Op die foto is ${ding} ${n} centimeter ${hoe}. 1 centimeter op de foto is in het echt ${s} centimeter.<br>Hoeveel centimeter ${hoe} is ${ding} in het echt?`, t: 'num', a: n * s, eenheid: 'cm', uit: `Elke centimeter is in het echt ${s} centimeter: ${n} × ${s} = ${n * s}.` };
});

v2('schat', [], (r, v) => { // 12 schattend vermenigvuldigen
  const h = [3, 2, 4, 1, 3][v], n = h * 100 + r.kies([-10, 10]), p = [4, 7, 5, 8, 6][v], a = h * p * 100;
  const c = [`${n} kinderen gaan naar het zwembad. Een kaartje kost ${euro(p * 100 - 5)}. De school betaalt voor alle kinderen.<br>Hoeveel moet de school ongeveer betalen?`, `Een club koopt ${n} petjes. Een petje kost ${euro(p * 100 - 5)}.<br>Hoeveel moet de club ongeveer betalen?`, `Een winkel koopt ${n} knuffels. Eén knuffel kost ${euro(p * 100 - 5)}.<br>Hoeveel kost dat ongeveer?`, `${n} mensen gaan naar het museum. Een kaartje kost ${euro(p * 100 - 5)}.<br>Hoeveel kosten alle kaartjes samen ongeveer?`, `Een school koopt ${n} leesboeken. Eén boek kost ${euro(p * 100 - 5)}.<br>Hoeveel moet de school ongeveer betalen?`][v];
  return { q: c, t: 'mc', a: `€ ${nl(a)}`, opties: [1, 2, 3, 4].map(k => `€ ${nl(k * p * 100)}`), uit: `Rond af: ${n} is ongeveer ${h * 100} en ${euro(p * 100 - 5)} is ongeveer € ${p}. ${h * 100} × ${p} = ${nl(a)}.` };
});

v2('breuk', [12], (r, v) => { // 13 deel van groep, meerkeuze
  const d = [4, 3, 4, 3, 5][v], w = { 3: 'Een derde', 4: 'Een vierde', 5: 'Een vijfde' }[d], a = [11, 8, 9, 14, 6][v], n = a * d;
  const [z, e] = [[`Juf Anne telt de zwemdiploma’s. ${w} van de groep heeft diploma C. Er zitten ${n} kinderen in de groep.<br>Hoeveel kinderen hebben diploma C?`, 'kinderen'], [`In een doos zitten ${n} bonbons. ${w} van de bonbons is wit.<br>Hoeveel bonbons zijn wit?`, 'bonbons'], [`Op het schoolplein staan ${n} fietsen. ${w} van de fietsen is blauw.<br>Hoeveel fietsen zijn blauw?`, 'fietsen'], [`Een koor heeft ${n} zangers. ${w} van het koor is jonger dan 12 jaar.<br>Hoeveel zangers zijn jonger dan 12 jaar?`, 'zangers'], [`In de vaas zitten ${n} bloemen. ${w} van de bloemen is geel.<br>Hoeveel bloemen zijn geel?`, 'bloemen']][v];
  return { q: z, t: 'mc', a: `${a} ${e}`, opties: [d, a, n / 2, a < 10 ? a + 2 : a - 3].sort((x, y) => x - y).map(x => `${x} ${e}`), uit: `${w} betekent: delen door ${d}. ${n} : ${d} = ${a}.` };
});

v2('tabel', [24], (r, v) => { // 14 ontbrekend getal
  const [zin, kop, k, vraag] = [['is gevraagd wat hun lievelingskleur is', 'kleur', ['blauw', 'rood', 'groen', 'geel'], 'Voor hoeveel kinderen is dat'], ['is gevraagd wat hun lievelingsvak is', 'vak', ['gym', 'rekenen', 'lezen', 'muziek'], 'Voor hoeveel kinderen is dat'], ['is gevraagd wat hun lievelingsdrankje is', 'drankje', ['limonade', 'melk', 'thee', 'sinaasappelsap'], 'Voor hoeveel kinderen is dat'], ['is gevraagd wat hun lievelingsseizoen is', 'seizoen', ['zomer', 'lente', 'winter', 'herfst'], 'Voor hoeveel kinderen is dat'], ['is gevraagd wat hun lievelingsfruit is', 'fruit', ['aardbei', 'appel', 'banaan', 'peer'], 'Voor hoeveel kinderen is dat']][v];
  const n = [90, 60, 70, 100, 80][v], w = r.tot(() => { const x = [r.ri(18, 34), r.ri(11, 26), r.ri(8, 19)]; return [...x, n - som(x)]; }, x => x[3] >= 9 && x[3] <= 34 && x[3] % 10 && new Set(x).size === 4), g = r.ri(0, 3), rij = r.schud(w);
  const rest = rij.filter((_, i) => i !== g);
  return { q: `Aan ${n} kinderen ${zin}.`, beeld: tabel([kop, 'aantal kinderen'], k.map((x, i) => [x, i === g ? '' : rij[i]])), na: `${vraag} ${k[g]}?`, t: 'num', a: rij[g], voor: 'Voor', eenheid: 'kinderen', uit: `Tel de andere op: ${rest.join(' + ')} = ${som(rest)}. ${n} − ${som(rest)} = ${rij[g]}.` };
});

v2('tijd', ['5,50'], (r, v) => { // 15 minuten naar uren
  const [n, m] = r.tot(() => [r.ri(4, 8), [40, 50, 45, 25, 35][v]], ([n, m]) => n * m % 60), t = n * m;
  const c = [`Tijn volgt ${n} zwemlessen. Elke les duurt ${m} minuten.<br>Hoelang duren alle lessen samen?`, `Fatou kijkt ${n} filmpjes over dieren. Elk filmpje duurt ${m} minuten.<br>Hoelang duren alle filmpjes samen?`, `Een juf geeft ${n} lessen. Elke les duurt ${m} minuten.<br>Hoelang duren alle lessen samen?`, `Lieke bakt ${n} taarten, één voor één. Elke taart staat ${m} minuten in de oven.<br>Hoelang staat de oven in totaal aan?`, `Stan speelt ${n} wedstrijdjes. Elk wedstrijdje duurt ${m} minuten.<br>Hoelang duren alle wedstrijdjes samen?`][v];
  return { q: c, t: 'uurmin', a: [Math.floor(t / 60), t % 60], uit: `${n} × ${m} = ${t} minuten. ${Math.floor(t / 60)} uur is ${Math.floor(t / 60) * 60} minuten, dan blijven er ${t % 60} minuten over.` };
});

v2('meten', [56], (r, v) => { // 16 omtrek vierkant
  const z = r.ri(12, 19), w = ['Een zandbak', 'Een plein', 'Een dansvloer', 'Een moestuin', 'Een ijsbaan'][v], d = ['de zandbak', 'het plein', 'de dansvloer', 'de moestuin', 'de ijsbaan'][v];
  return { q: `${w} is een vierkant met zijden van ${z} meter.<br>Wat is de omtrek van ${d}?`, t: 'num', a: 4 * z, eenheid: 'meter', uit: `Een vierkant heeft 4 gelijke zijden: 4 × ${z} = ${4 * z} meter.` };
});

v2('keer', [10500], (r, v) => { // 17
  const [a, b] = r.tot(() => [r.ri(150, 450, 10), r.ri(2, 4) * 10], ([a, b]) => a % 100 === 50 && a * b >= 4000);
  return { q: `${a} × ${b} =`, t: 'num', a: a * b, uit: `Eerst ${a} × ${b / 10} = ${nl(a * b / 10)}. Dan nog × 10: ${nl(a * b)}.` };
});

v2('plusmin', [1225], (r, v) => { // 18
  const [a, b] = r.tot(() => [r.ri(520, 790, 10), r.ri(385, 695, 5)], ([a, b]) => b % 10 && (a % 100) + (b % 100) > 100 && a + b > 1000 && a > b);
  const c = [['De familie De Wit rijdt in 2 dagen naar Italië. De eerste dag rijden zij A kilometer, de tweede dag B kilometer.<br>Hoeveel kilometer rijden zij in totaal?', 'kilometer'], ['Een vrachtwagen rijdt op maandag A kilometer en op dinsdag B kilometer.<br>Hoeveel kilometer is dat samen?', 'kilometer'], ['Een bakker bakt op vrijdag A broodjes en op zaterdag B broodjes.<br>Hoeveel broodjes zijn dat in totaal?', 'broodjes'], ['Een vliegtuig vliegt eerst A kilometer en na een tussenstop nog B kilometer.<br>Hoeveel kilometer vliegt het in totaal?', 'kilometer'], ['Op de ene school zitten A leerlingen en op de andere school B leerlingen.<br>Hoeveel leerlingen zijn dat samen?', 'leerlingen']][v];
  return { q: c[0].replace('A ', `${a} `).replace('B ', `${b} `), t: 'num', a: a + b, eenheid: c[1], uit: `${a} + ${b} = ${nl(a + b)}. Bijvoorbeeld: ${a} + ${Math.floor(b / 100) * 100} = ${nl(a + Math.floor(b / 100) * 100)} en dan nog ${b % 100} erbij.` };
});

v2('getal', [16], (r, v) => { // 19 gemiddelde
  const x = r.tot(() => [r.ri(8, 24), r.ri(8, 24), r.ri(8, 24)], x => som(x) % 3 === 0 && new Set(x).size === 3 && Math.max(...x) - Math.min(...x) >= 5 && Math.max(...x) - Math.min(...x) <= 11), a = som(x) / 3;
  const c = [[`Ruben doet aan touwtjespringen. Hij springt ${x[0]}, ${x[1]} en ${x[2]} keer achter elkaar.<br>Hoeveel keer springt hij gemiddeld?`, 'keer'], [`Elif leest op drie dagen ${x[0]}, ${x[1]} en ${x[2]} bladzijden.<br>Hoeveel bladzijden leest zij gemiddeld per dag?`, 'bladzijden'], [`Op drie dagen is het ${x[0]} graden, ${x[1]} graden en ${x[2]} graden.<br>Hoeveel graden is het gemiddeld?`, 'graden'], [`Joep gooit een frisbee ${x[0]} meter, ${x[1]} meter en ${x[2]} meter ver.<br>Hoeveel meter gooit hij gemiddeld?`, 'meter'], [`Anouk fietst op drie dagen ${x[0]}, ${x[1]} en ${x[2]} kilometer.<br>Hoeveel kilometer fietst zij gemiddeld per dag?`, 'kilometer']][v];
  return { q: c[0], t: 'num', a, eenheid: c[1], uit: `Tel alles op: ${x.join(' + ')} = ${som(x)}. Deel door 3: ${som(x)} : 3 = ${a}.` };
});

v2('getal', [8650], (r, v) => { // 20 midden
  const d = r.kies([300, 500, 700]), a = r.tot(() => r.ri(2100, 9200, 100), x => x % 1000 && (x + d) < 10000);
  return { q: `Welk getal ligt precies in het midden van ${nl(a)} en ${nl(a + d)}?`, t: 'num', a: a + d / 2, uit: `Het verschil is ${d}. De helft daarvan is ${d / 2}. ${nl(a)} + ${d / 2} = ${nl(a + d / 2)}.` };
});

v2('schat', [], (r, v) => { // 21 helft van de prijs
  const [n, p, wat, een] = [[6, 20, 'T-shirts', 'een T-shirt'], [8, 30, 'lampen', 'een lamp'], [4, 40, 'spellen', 'een spel'], [6, 40, 'kussens', 'een kussen'], [8, 15, 'bekers met naam', 'een beker']][v], a = n * p / 2, wie = ['Femke', 'Yusuf', 'Vera', 'Niels', 'Samira'][v], f = [[1, 1.5, 2, 2.5], [.5, 1, 1.5, 2], [1, 1.5, 2, 2.5], [.5, 1, 2, 2.5], [.5, 1, 1.5, 2]][v];
  return { q: `${wie} koopt ${n} ${wat}. Normaal kost ${een} ${euro(p * 100 - 50)}. Vandaag is alles voor de helft van de prijs.<br>Hoeveel euro moet ${wie} ongeveer betalen?`, t: 'mc', a: `€ ${a}`, opties: f.map(k => `€ ${a * k}`), uit: `${euro(p * 100 - 50)} is ongeveer € ${p}. ${n} × ${p} = ${n * p}. De helft daarvan is ${a}.` };
});

v2('keer', [8], (r, v) => { // 22
  const [d, q] = r.tot(() => [r.ri(3, 9), r.ri(4, 9)], ([d, q]) => d * q >= 18 && d !== q);
  return { q: `${d * q * 10} : ${d * 10} =`, t: 'num', a: q, uit: `Haal bij allebei een nul weg: ${d * q} : ${d} = ${q}.` };
});

v2('plusmin', [6833], (r, v) => { // 23 optellen met onthouden
  const [a, b] = r.tot(() => [r.ri(2300, 5900), r.ri(1600, 3990)], ([a, b]) => a % 10 + b % 10 > 10 && a % 100 + b % 100 > 110 && a % 1000 + b % 1000 > 1000 && a % 10 && b % 10 && a > b && a + b < 9900);
  const c = [['Op zaterdag kwamen A bezoekers naar het pretpark en op zondag B.<br>Hoeveel bezoekers zijn dat samen?', 'bezoekers'], ['In de ene bibliotheek staan A boeken en in de andere B.<br>Hoeveel boeken zijn dat samen?', 'boeken'], ['Bij de eerste wedstrijd zaten A mensen in het stadion en bij de tweede B.<br>Hoeveel mensen zijn dat samen?', 'mensen'], ['Een webwinkel verstuurt in mei A pakjes en in juni B.<br>Hoeveel pakjes zijn dat samen?', 'pakjes'], ['Op vrijdag kwamen A mensen naar het festival en op zaterdag B.<br>Hoeveel mensen zijn dat samen?', 'mensen']][v];
  return { q: c[0].replace('A ', `${nl(a)} `).replace('B.', `${nl(b)}.`), t: 'num', a: a + b, eenheid: c[1], uit: `${nl(a)} + ${nl(b)} = ${nl(a + b)}. Zet de getallen netjes onder elkaar en vergeet niet te onthouden.` };
});

v2('schat', [8600], rondAf); // 24

v2('meten', [3], (r, v) => { const n = r.ri(2, 9); return { q: `Hoeveel meter is ${n * 10} decimeter?`, t: 'num', a: n, eenheid: 'meter', uit: `10 decimeter is 1 meter. ${n * 10} : 10 = ${n}.` }; }); // 25

v2('tabel', [], (r, v) => { // 26 grootste in tabel
  const [wie, wat, kop, k] = [['Bloemenwinkel Roos heeft in vier maanden bossen bloemen verkocht.', 'bossen bloemen', 'maand', ['maart', 'april', 'mei', 'juni']], ['Speeltuin De Wip had in vier maanden bezoekers.', 'bezoekers', 'maand', ['juni', 'juli', 'augustus', 'september']], ['Bakkerij Smit heeft in vier maanden taarten verkocht.', 'taarten', 'maand', ['september', 'oktober', 'november', 'december']], ['Schaatsbaan Het Ei had in vier maanden bezoekers.', 'bezoekers', 'maand', ['november', 'december', 'januari', 'februari']], ['Fietsenwinkel Trap heeft in vier maanden fietsbellen verkocht.', 'fietsbellen', 'maand', ['april', 'mei', 'juni', 'juli']]][v];
  const w = r.schud([450, 550, 600, 650, 700, 750, 800, 850, 900, 950]).slice(0, 4), i = w.indexOf(Math.max(...w));
  return { q: wie, beeld: tabel([kop, `aantal ${wat}`], k.map((x, j) => [x, w[j]])), na: `In welke maand ${['heeft de winkel de meeste bossen bloemen verkocht', 'had de speeltuin de meeste bezoekers', 'heeft de bakkerij de meeste taarten verkocht', 'had de schaatsbaan de meeste bezoekers', 'heeft de winkel de meeste fietsbellen verkocht'][v]}?`, t: 'mc', a: `in ${k[i]}`, opties: k.map(x => `in ${x}`), uit: `Het grootste getal is ${w[i]}. Dat hoort bij ${k[i]}.` };
});

v2('geld', [4.6], (r, v) => { // 27 kommagetal keer
  const n = [3, 4, 5, 5, 3][v], c = r.tot(() => r.ri(105, 185, 5), x => x % 10 && x > 105 && n * (x - 100) <= 140 && n * x % 100), [een, meer] = [['Een reep chocola', 'repen chocola'], ['Een brood', 'broden'], ['Een zak wortels', 'zakken wortels'], ['Een fles sap', 'flessen sap'], ['Een bakje aardbeien', 'bakjes aardbeien']][v];
  return { q: `${een} kost ${euro(c)}.<br>Hoeveel euro kosten ${n} ${meer} samen?`, t: 'num', a: n * c / 100, voor: '€', uit: `${n} × € 1 = € ${n} en ${n} × ${c - 100} cent = ${n * (c - 100)} cent. Samen ${euro(n * c)}.` };
});

v2('tabel', [350], (r, v) => { // 28 verschil tussen jaren
  const [wie, wat, had] = [['Het museum van Pien telde in zes jaar bezoekers.', 'bezoekers', 'Het museum had'], ['De zwemclub telde in zes jaar leden.', 'leden', 'De zwemclub had'], ['Een school telde in zes jaar leerlingen.', 'leerlingen', 'De school had'], ['Een dierenpark telde in zes jaar dieren.', 'dieren', 'Het dierenpark had'], ['Een molen telde in zes jaar bezoekers.', 'bezoekers', 'De molen had']][v], j0 = 2017 + v % 4;
  const [w, i, j] = r.tot(() => [r.schud([650, 700, 750, 800, 850, 900, 950, 1050, 1100, 1150, 1200, 1250, 1300]).slice(0, 6), r.ri(0, 5), r.ri(0, 5)], ([w, i, j]) => i < j && w[i] < 1000 && w[j] > 1000 && w[j] - w[i] >= 200 && w[j] - w[i] <= 550 && (w[j] - w[i]) % 100);
  return { q: wie, beeld: tabel(['jaar', wat], w.map((x, k) => [j0 + k, nl(x)])), na: `${had} in ${j0 + i} minder ${wat} dan in ${j0 + j}. Hoeveel minder?`, t: 'num', a: w[j] - w[i], eenheid: wat, uit: `${j0 + i}: ${nl(w[i])}. ${j0 + j}: ${nl(w[j])}. ${nl(w[j])} − ${w[i]} = ${w[j] - w[i]}.` };
});

v2('breuk', [90], (r, v) => { // 29 deel van
  const [t, d, w] = [[2, 5, 'Twee vijfde'], [3, 5, 'Drie vijfde'], [4, 5, 'Vier vijfde'], [3, 5, 'Drie vijfde'], [2, 5, 'Twee vijfde']][v], n = r.ri(100, 300, 50);
  const c = [[`Op het strand zijn ${n} mensen. ${w} deel zwemt in de zee.<br>Hoeveel mensen zijn dat?`, 'mensen'], [`In het park staan ${n} bomen. ${w} deel is een eik.<br>Hoeveel eiken zijn dat?`, 'eiken'], [`Bij de sportdag zijn ${n} kinderen. ${w} deel doet mee met hardlopen.<br>Hoeveel kinderen zijn dat?`, 'kinderen'], [`Een boer heeft ${n} schapen. ${w} deel staat in de wei.<br>Hoeveel schapen zijn dat?`, 'schapen'], [`In een doos zitten ${n} kralen. ${w} deel is rood.<br>Hoeveel kralen zijn dat?`, 'kralen']][v];
  return { q: c[0], t: 'num', a: n / d * t, eenheid: c[1], uit: `Eerst één vijfde: ${n} : 5 = ${n / 5}. Dan ${t} keer: ${t} × ${n / 5} = ${n / 5 * t}.` };
});

v2('meten', [900], (r, v) => { const n = r.ri(3, 12); return { q: `${n} gram =`, t: 'num', a: n * 100, eenheid: 'centigram', uit: `1 gram is 100 centigram. ${n} × 100 = ${nl(n * 100)}.` }; }); // 30

/* ---------------- TOETSEN SAMENSTELLEN ---------------- */
const TOETSEN = [];
[1, 2].forEach(model => { for (let v = 0; v < AANTAL_VERSIES; v++) TOETSEN.push({ id: `${model}${'abcde'[v]}`, model, v, nr: TOETSEN.length + 1 }); });

const antwoordTekst = q => q.t === 'breuk' ? q.a.join('/') : q.t === 'uurmin' ? q.a.join(',') : q.a;

/* Maakt alle versies van één vraag, zonder dezelfde antwoorden als het voorbeeld of een andere versie (als dat kan). */
const gemaakt = {};
function vraagVersies(model, i) {
  const sleutel = `${model}-${i}`;
  if (gemaakt[sleutel]) return gemaakt[sleutel];
  const bron = V[model][i], gebruikt = new Set(bron.weg), uit = [];
  for (let v = 0; v < AANTAL_VERSIES; v++) {
    let q;
    for (let poging = 0; poging < 60; poging++) {
      q = bron.maak(toeval(model * 1e6 + i * 1e4 + v * 100 + poging), v);
      if (!gebruikt.has(antwoordTekst(q))) break;
    }
    gebruikt.add(antwoordTekst(q));
    uit.push({ ...q, s: bron.s });
  }
  return gemaakt[sleutel] = uit;
}
const maakToets = t => V[t.model].map((_, i) => vraagVersies(t.model, i)[t.v]);
