/*
 * Bitarte Katea — jokoaren logika musikala (DOMik gabe, probatu ahal izateko).
 *
 * Nota bat = { l: letra-indizea 0..6 (Do..Si), a: alterazioa -1 (♭), 0, +1 (♯) }
 * Bitarte bat = { steps: letra-urratsak, semis: tonuerdiak }
 */
(function (root) {
  'use strict';

  const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11];
  const NAMES = {
    solfeo: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    letrak: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  };

  /*
   * Bitarteak. q = kalitatea (barne-kodea): M maiorra, m minorra, J justua,
   * A gehitua/aumentada, d gutxitua/disminuida. Izenak eta laburdurak i18n.js-en.
   * Lehenetsitako puntu maximoak: zenbat eta zailagoa, orduan eta gehiago.
   */
  const DEFS = [
    // num, q, tonuerdiak, puntuak
    [2, 'M', 2, 50], [2, 'm', 1, 60], [2, 'A', 3, 90],
    [3, 'M', 4, 60], [3, 'm', 3, 65],
    [4, 'd', 4, 95], [4, 'J', 5, 65], [4, 'A', 6, 85],
    [5, 'd', 6, 85], [5, 'J', 7, 65], [5, 'A', 8, 95],
    [6, 'M', 9, 75], [6, 'm', 8, 80], [6, 'A', 10, 100],
    [7, 'M', 11, 90], [7, 'm', 10, 80], [7, 'd', 9, 100],
  ];
  const INTERVALS = DEFS.map(([num, q, semis, points]) => ({
    id: num + q, num, q, steps: num - 1, semis, points, on: true,
  }));
  const BY_ID = Object.fromEntries(INTERVALS.map((iv) => [iv.id, iv]));

  const mod = (n, m) => ((n % m) + m) % m;

  function pitchClass(note) {
    return mod(NATURAL_PC[note.l] + note.a, 12);
  }

  // Mi♯, Si♯, Do♭, Fa♭
  function isRare(note) {
    return (note.a === 1 && (note.l === 2 || note.l === 6)) ||
           (note.a === -1 && (note.l === 0 || note.l === 3));
  }

  // Ez da onartzen sostenido edo bemol bikoitzik (|a| > 1).
  function isAllowed(note, avoidRare) {
    if (Math.abs(note.a) > 1) return false;
    return !(avoidRare && isRare(note));
  }

  function transpose(note, interval, dir) {
    const l = mod(note.l + dir * interval.steps, 7);
    const pc = mod(pitchClass(note) + dir * interval.semis, 12);
    const a = mod(pc - NATURAL_PC[l] + 6, 12) - 6;
    return { l, a };
  }

  function noteName(note, notation) {
    const base = (NAMES[notation] || NAMES.solfeo)[note.l];
    if (note.a === 1) return base + '♯';
    if (note.a === -1) return base + '♭';
    if (note.a === 2) return base + '𝄪';
    if (note.a === -2) return base + '𝄫';
    return base;
  }

  function allNotes(avoidRare) {
    const out = [];
    for (let l = 0; l < 7; l++) {
      for (const a of [0, 1, -1]) {
        const n = { l, a };
        if (isAllowed(n, avoidRare)) out.push(n);
      }
    }
    return out;
  }

  /*
   * Trantsizio-matrize estokastikoa: P[a][b] = aurreko bitartea a izanda,
   * hurrengoa b izateko oinarrizko probabilitatea (errenkada bakoitzak 1 batzen du).
   * Bitarte bera jarraian errepikatzea eta "senide" hurbilak (zenbaki bera: 3m→3M;
   * soinu bera: 4G→5g, 2G→3m) jarraian ateratzea zigortzen ditu.
   */
  function buildTransitionMatrix(ids) {
    const P = {};
    ids.forEach((a) => {
      const row = {};
      let sum = 0;
      ids.forEach((b) => {
        let w = 1;
        if (a === b) w = 0.1;
        else if (BY_ID[a].steps === BY_ID[b].steps || BY_ID[a].semis === BY_ID[b].semis) w = 0.5;
        row[b] = w;
        sum += w;
      });
      ids.forEach((b) => { row[b] /= sum; });
      P[a] = row;
    });
    return P;
  }

  /*
   * Hurrengo galdera aukeratu. Hautagai bakoitzaren pisua:
   *   P[aurrekoa][bitartea]                               (Markov katea)
   * × exp(-λ · (partaideak bitarte hori izan duen aldiz − minimoa))  (oreka bitarteka)
   * × exp(-μ · (norabide hori izan duen aldiz − minimoa))           (oreka gora/behera)
   * Emaitzak alterazio bikoitza (edo, hala nahi bada, Mi♯/Si♯/Do♭/Fa♭) badu, baztertu egiten da.
   * Aurreko galderaren alderantzizkoa (bitarte bera, kontrako norabidean) ere baztertzen da.
   */
  function chooseQuestion(opts) {
    const { note, ids, P, lastId, lastDir, counts, dirCounts, avoidRare } = opts;
    const rng = opts.rng || Math.random;
    const LAMBDA = 3;
    const MU = 1.2;
    const minC = Math.min(...ids.map((id) => counts[id] || 0));
    const minD = Math.min(dirCounts.up, dirCounts.down);

    const collect = (allowInverse) => {
      const out = [];
      ids.forEach((id) => {
        const iv = BY_ID[id];
        [1, -1].forEach((dir) => {
          // Aurrekoaren alderantzizkoa (bitarte bera, kontrako norabidean) debekatuta:
          // Do →3M↑→ Mi →3M↓→ Do errazegia da (aurreko notara itzultzen da).
          if (!allowInverse && lastId === id && lastDir === -dir) return;
          const answer = transpose(note, iv, dir);
          if (!isAllowed(answer, avoidRare)) return;
          const pT = lastId && P[lastId] ? P[lastId][id] : 1 / ids.length;
          const dc = dir === 1 ? dirCounts.up : dirCounts.down;
          const w = pT *
            Math.exp(-LAMBDA * ((counts[id] || 0) - minC)) *
            Math.exp(-MU * (dc - minD));
          out.push({ id, dir, answer, w });
        });
      });
      return out;
    };

    let cands = collect(false);
    if (!cands.length) cands = collect(true);   // beste aukerarik ez badago soilik
    if (!cands.length) return null;
    const total = cands.reduce((a, c) => a + c.w, 0);
    let r = rng() * total;
    for (const c of cands) {
      r -= c.w;
      if (r <= 0) return c;
    }
    return cands[cands.length - 1];
  }

  /*
   * Puntuak: 0..100 arteko zenbaki osoa.
   * maximoa = bitartearen puntuak (× 1,1 beherantz, aukeran), gehienez 100.
   * Lehen `grace` segundoetan maximoa; gero linealki jaisten da `limit`-era iristean 0 izan arte.
   */
  function computePoints({ maxPoints, dir, downBonus, elapsed, limit, grace }) {
    let max = Number(maxPoints) || 0;
    if (dir === -1 && downBonus) max *= 1.1;
    max = Math.min(100, Math.max(0, max));
    const g = Math.min(grace, limit * 0.5);
    let f;
    if (elapsed <= g) f = 1;
    else if (elapsed >= limit) f = 0;
    else f = 1 - (elapsed - g) / (limit - g);
    return Math.max(0, Math.min(100, Math.round(max * f)));
  }

  /*
   * Soinuaren erregistroa: abiapuntuko nota (midi) oktaba bat igo edo jaitsi daiteke
   * aurrekoak utzitakotik, bi notak [lo, hi] tartean geratzeko eta norabidea errespetatzeko.
   * Tartea ≥ 23 tonuerdikoa bada, beti dago irtenbidea (bitarteak ≤ 11 tonuerdi).
   */
  function fitRegister(baseMidi, semis, dir, lo = 53, hi = 79) {
    for (const k of [0, -12, 12, -24, 24, -36, 36, -48, 48]) {
      const from = baseMidi + k;
      const to = from + dir * semis;
      if (from >= lo && from <= hi && to >= lo && to <= hi) return from;
    }
    return baseMidi;
  }

  const api = {
    INTERVALS, BY_ID, NAMES,
    pitchClass, isRare, isAllowed, transpose, noteName, allNotes,
    buildTransitionMatrix, chooseQuestion, computePoints, fitRegister,
  };
  root.BitarteLogika = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
