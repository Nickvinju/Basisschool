/* =========================================================
   Oliver Oefeneiland – lijst met onderwerpen (tegels)

   Nieuw onderwerp toevoegen?
   1. Zet het oefenspel in een eigen map naast deze, bv. "breuken/index.html".
   2. Voeg hieronder een nieuw blok { ... } toe aan ONDERWERPEN.
   Klaar! De tegel verschijnt vanzelf op de startpagina.
   ========================================================= */

const ONDERWERPEN = [
  {
    titel: 'Wereldreis groep 6',
    vak: 'Groep 6 oefenen (Leerling in beeld)',
    uitleg: 'Begrijpend lezen, spelling, rekenen (ook liters en kilo’s) en klokkijken, met dezelfde soort vragen als in de toets. Verdien vlag-stempels voor je paspoort!',
    emoji: '🌍',
    kleur: '#1f6fb2',
    link: 'wereldreis-groep-6/index.html',
    voortgang() {
      const d = leesOpslag('wereldreis6_v1');
      if (!d) return null;
      const totaal = 48;
      const vragen = Object.entries(d.stats || {}).filter(([k]) => !k.startsWith('tekst:')).reduce((a, [, s]) => a + (s.t || 0), 0);
      return {
        regels: [
          `🛂 ${(d.stempels || []).length} / ${totaal} vlag-stempels`,
          `✏️ ${vragen} vragen geoefend`,
          `🔁 ${(d.historie || []).length}× een ronde gespeeld`
        ],
        procent: Math.round(((d.stempels || []).length / totaal) * 100)
      };
    }
  },
  {
    titel: 'Cito m6 rek',
    vak: 'Rekenen',
    uitleg: 'Tien oefentoetsen rekenen op M6-niveau, elk met 30 vragen. Aan het eind kijk je alles na, met uitleg.',
    emoji: '🧮',
    kleur: '#0f766e',
    link: 'cito-m6-rekenen/index.html',
    voortgang() {
      const d = leesOpslag('citoM6Rek_v1');
      if (!d) return null;
      const totaal = 10; // aantal toetsen in cito-m6-rekenen/vragen.js
      const klaar = new Set((d.toetsen || []).map(t => t.id)).size;
      const beste = (d.toetsen || []).reduce((m, t) => Math.max(m, t.cijfer), 0);
      const bezig = Object.keys(d.bezig || {}).length;
      return {
        regels: [
          `📝 ${klaar} / ${totaal} toetsen gemaakt`,
          beste ? `🏆 Beste cijfer: ${beste.toFixed(1).replace('.', ',')}` : '🏆 Nog geen toets ingeleverd',
          ...(bezig ? [`✏️ ${bezig} ${bezig === 1 ? 'toets' : 'toetsen'} nog niet af`] : [])
        ],
        procent: Math.round((klaar / totaal) * 100)
      };
    }
  },
  {
    titel: 'Tafels',
    vak: 'Rekenen',
    uitleg: 'De tafels van 1 t/m 10 door elkaar: 20 sommen tegen de klok. Foute sommen komen aan het eind terug.',
    emoji: '✖️',
    kleur: '#b4341f',
    link: 'tafels/index.html',
    voortgang() {
      const d = leesOpslag('tafels_v1');
      if (!d || !(d.rondes || []).length) return null;
      const s = Math.floor(d.record / 1000), laatste = d.rondes[0];
      return {
        regels: [
          `🏆 Snelste tijd: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`,
          `✅ Laatste keer: ${laatste.goed} / 20 in één keer goed`,
          `🔁 ${d.gespeeld}× gespeeld`
        ],
        procent: Math.round((laatste.goed / 20) * 100)
      };
    }
  },
  {
    titel: 'Kapitein van de Polder',
    vak: 'Aardrijkskunde',
    uitleg: 'Meander thema 6: Pas op voor de zee, Nieuw land en de topo van Flevoland en Zeeland.',
    emoji: '⚓',
    kleur: '#0e7cc2',
    link: 'kapitein-van-de-polder/index.html',
    // Leest de opgeslagen scores van dit spel en laat ze op de tegel zien
    voortgang() {
      const d = leesOpslag('kapiteinPolder_v1');
      if (!d) return null;
      const toetsen = (d.history || []).filter(h => h.mode === 'test');
      const beste = toetsen.reduce((m, h) => Math.max(m, h.grade), 0);
      const sterren = Object.values(d.adventure || {}).reduce((a, b) => a + b, 0);
      return {
        regels: [
          `⭐ ${sterren} / 18 sterren in het Leer-avontuur`,
          beste ? `🏆 Beste cijfer: ${beste.toFixed(1).replace('.', ',')}` : '🏆 Nog geen oefentoets gemaakt',
          `🔁 ${(d.history || []).length}× geoefend`
        ],
        procent: Math.round((sterren / 18) * 100)
      };
    }
  },
  {
    titel: 'Begrijpend lezen groep 6',
    vak: 'Taal',
    uitleg: 'Leesraket: lees teksten over computers, geschiedenis, ruimte, technologie, landen en feitjes, en train je leesvaardigheden.',
    emoji: '🚀',
    kleur: '#6c4bd8',
    link: 'begrijpend-lezen-groep-6/index.html',
    voortgang() {
      const d = leesOpslag('leesraket_v1');
      if (!d) return null;
      const max = 12 * 3 + 4 * 3; // 12 teksten + 4 trainingsspelletjes, elk 3 sterren
      const sterren = [...Object.values(d.teksten || {}), ...Object.values(d.spellen || {})].reduce((a, b) => a + b, 0);
      const gelezen = Object.keys(d.teksten || {}).length;
      return {
        regels: [
          `⭐ ${sterren} / ${max} sterren brandstof`,
          `📖 ${gelezen} van de 12 teksten gelezen`,
          `🔁 ${(d.historie || []).length}× een missie gespeeld`
        ],
        procent: Math.round((sterren / max) * 100)
      };
    }
  },
  {
    titel: 'Woorden blok 2',
    vak: 'Taal',
    uitleg: 'Woordenschat les 1 t/m 9: flitskaarten, koppelen, woordclusters, een oefentoets en Woord-invaders.',
    emoji: '🔤',
    kleur: '#e8590c',
    link: 'woorden-blok-2/index.html',
    voortgang() {
      const d = leesOpslag('woordenBlok2_v1');
      if (!d) return null;
      const totaal = 55; // aantal woorden in woorden-blok-2/woorden.js
      const bekend = Object.values(d.bekend || {}).filter(Boolean).length;
      const beste = (d.toetsen || []).reduce((m, t) => Math.max(m, t.cijfer), 0);
      return {
        regels: [
          `🃏 ${bekend} / ${totaal} woorden gekend`,
          beste ? `🏆 Beste cijfer: ${beste.toFixed(1).replace('.', ',')}` : '🏆 Nog geen oefentoets gemaakt',
          `👾 Highscore Woord-invaders: ${(d.inv && d.inv.best) || 0}`
        ],
        procent: Math.round((bekend / totaal) * 100)
      };
    }
  },
  {
    titel: 'Woorden blok 3',
    vak: 'Taal',
    uitleg: 'Woordenschat blok 3, les 1 t/m 9: flitskaarten, koppelen, woordclusters, een oefentoets en Woord-invaders.',
    emoji: '🔠',
    kleur: '#d6336c',
    link: 'woorden-blok-3/index.html',
    voortgang() {
      const d = leesOpslag('woordenBlok3_v1');
      if (!d) return null;
      const totaal = 55; // aantal woorden in woorden-blok-3/woorden.js
      const bekend = Object.values(d.bekend || {}).filter(Boolean).length;
      const beste = (d.toetsen || []).reduce((m, t) => Math.max(m, t.cijfer), 0);
      return {
        regels: [
          `🃏 ${bekend} / ${totaal} woorden gekend`,
          beste ? `🏆 Beste cijfer: ${beste.toFixed(1).replace('.', ',')}` : '🏆 Nog geen oefentoets gemaakt',
          `👾 Highscore Woord-invaders: ${(d.inv && d.inv.best) || 0}`
        ],
        procent: Math.round((bekend / totaal) * 100)
      };
    }
  },
  {
    titel: 'Naut thema 6',
    vak: 'Natuur & techniek',
    uitleg: 'Begrippen oefenen over sterke constructies: flitskaarten, koppelen, een oefentoets, Woord-invaders en Meteorietenregen.',
    emoji: '🏗️',
    kleur: '#2b8a3e',
    link: 'naut-thema-6/index.html',
    voortgang() {
      const d = leesOpslag('nautThema6_v1');
      if (!d) return null;
      const totaal = 13; // aantal begrippen in naut-thema-6/woorden.js
      const bekend = Object.values(d.bekend || {}).filter(Boolean).length;
      const beste = (d.toetsen || []).reduce((m, t) => Math.max(m, t.cijfer), 0);
      return {
        regels: [
          `🃏 ${bekend} / ${totaal} begrippen gekend`,
          beste ? `🏆 Beste cijfer: ${beste.toFixed(1).replace('.', ',')}` : '🏆 Nog geen oefentoets gemaakt',
          `👾 Highscore invaders: ${(d.inv && d.inv.best) || 0} · ☄️ meteorieten: ${(d.met && d.met.best) || 0}`
        ],
        procent: Math.round((bekend / totaal) * 100)
      };
    }
  },
  {
    titel: 'Brandaan thema 7',
    vak: 'Geschiedenis',
    uitleg: 'Slavernij in de tijd van pruiken en revoluties: begrippen, kennisvragen uit de lesteksten en een oefentoets.',
    emoji: '⛓️',
    kleur: '#c92a2a',
    link: 'brandaan-thema-7/index.html',
    voortgang() {
      const d = leesOpslag('brandaanThema7_v1');
      if (!d) return null;
      const totaal = 13; // aantal begrippen in brandaan-thema-7/woorden.js
      const bekend = Object.values(d.bekend || {}).filter(Boolean).length;
      const beste = (d.toetsen || []).reduce((m, t) => Math.max(m, t.cijfer), 0);
      return {
        regels: [
          `🃏 ${bekend} / ${totaal} begrippen gekend`,
          beste ? `🏆 Beste cijfer: ${beste.toFixed(1).replace('.', ',')}` : '🏆 Nog geen oefentoets gemaakt',
          `🔁 ${(d.toetsen || []).length}× de oefentoets gemaakt`
        ],
        procent: Math.round((bekend / totaal) * 100)
      };
    }
  }

  // Voorbeeld voor later (haal de // weg en vul in):
  // ,{
  //   titel: 'Tafelkampioen',
  //   vak: 'Rekenen',
  //   uitleg: 'Oefen de tafels van 1 t/m 10.',
  //   emoji: '✖️',
  //   kleur: '#e5484d',
  //   link: 'tafels/index.html'
  // }
];

function leesOpslag(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
