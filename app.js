/* Bitarte Katea — interfazea eta jokoaren fluxua */
(function () {
  'use strict';

  const L = window.BitarteLogika;
  const I18N = window.BitarteI18n;
  const $ = (s) => document.querySelector(s);
  const STORE_KEY = 'bitarte-katea-config-v2';
  const OLD_KEY = 'bitarte-katea-config-v1';
  const FEEDBACK_MS = 1700;   // erantzunaren ondoren mezua zenbat denbora ikusten den
  const GRACE_SEC = 3;        // lehen segundo hauetan puntu guztiak

  /* ---------------- Konfigurazioa ---------------- */
  function defaultCfg() {
    return {
      lang: 'eu',
      names: [],
      durationMin: 10,
      limitSec: 30,
      start: 'random',
      notation: 'solfeo',
      downBonus: true,
      avoidRare: false,
      sound: true,
      intervals: Object.fromEntries(L.INTERVALS.map((iv) => [iv.id, { on: iv.on, points: iv.points }])),
    };
  }

  function loadCfg() {
    const d = defaultCfg();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        const ivs = d.intervals;
        Object.keys(c.intervals || {}).forEach((id) => { if (ivs[id]) ivs[id] = c.intervals[id]; });
        return Object.assign(d, c, { intervals: ivs });
      }
      // Aurreko bertsiotik: izenak eta ezarpen orokorrak bakarrik
      const old = localStorage.getItem(OLD_KEY);
      if (old) {
        const c = JSON.parse(old);
        ['names', 'durationMin', 'limitSec', 'notation', 'downBonus', 'avoidRare', 'sound']
          .forEach((k) => { if (c[k] != null) d[k] = c[k]; });
      }
    } catch (e) { /* localStorage ez dago erabilgarri */ }
    return d;
  }

  function saveCfg() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (e) { /* ezikusi */ }
  }

  let cfg = loadCfg();
  if (!I18N[cfg.lang]) cfg.lang = 'eu';
  let G = null;        // jokoaren egoera
  let audioCtx = null;
  let wakeLock = null;

  /* ---------------- Hizkuntza ---------------- */
  function t(key, vars) {
    let s = (I18N[cfg.lang] || I18N.eu)[key];
    if (s == null) s = I18N.eu[key];
    if (s == null) return key;
    if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
    return s;
  }
  const ivAbbr = (iv) => iv.num + t('iv_abbr')[iv.q];
  const ivName = (iv) => {
    const s = `${t('iv_num')[iv.num]} ${t('iv_qual')[iv.q]}`;
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  function applyStatic() {
    document.documentElement.lang = cfg.lang === 'es' ? 'es' : 'eu';
    document.title = t('doc_title');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $('#hearBtn').title = t('hear_title');
    document.querySelectorAll('[data-lang]').forEach((b) => {
      const on = b.dataset.lang === cfg.lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
    });
  }

  function setLang(lang) {
    if (!I18N[lang] || lang === cfg.lang) return;
    cfg.lang = lang;
    saveCfg();
    applyStatic();
    renderSetup(true);
    if (G) {
      if (G.phase === 'ended') renderEnd();
      else { renderQuestion(); renderBoard(); renderClocks(); renderPauseBtn(); }
    }
  }

  /* ---------------- Laguntzaileak ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nn = (note) => L.noteName(note, cfg.notation);
  const noteKey = (n) => `${n.l},${n.a}`;
  const fmtSec = (s) => s.toFixed(1).replace('.', ',') + ' s';   // koma hamartarra (eu eta es)

  function show(id) {
    ['setup', 'game', 'end'].forEach((s) => { $('#' + s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }

  /* ---------------- Konfigurazio-pantaila ---------------- */
  function renderNames() {
    const ol = $('#nameList');
    if (!cfg.names.length) {
      ol.innerHTML = `<li class="empty">${esc(t('no_players'))}</li>`;
      return;
    }
    ol.innerHTML = cfg.names.map((n, i) => `
      <li>
        <span class="num">${i + 1}</span>
        <span class="nm">${esc(n)}</span>
        <button type="button" class="icon" data-up="${i}" title="${esc(t('move_up'))}" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="icon" data-del="${i}" title="${esc(t('remove'))}">✕</button>
      </li>`).join('');
  }

  function renderStartSelect() {
    const sel = $('#startIn');
    const notes = L.allNotes(cfg.avoidRare);
    sel.innerHTML = `<option value="random">${esc(t('random'))}</option>` +
      notes.map((n) => `<option value="${noteKey(n)}">${nn(n)}</option>`).join('');
    if (cfg.start !== 'random' && !notes.some((n) => noteKey(n) === cfg.start)) cfg.start = 'random';
    sel.value = cfg.start;
    const rare = [{ l: 2, a: 1 }, { l: 6, a: 1 }, { l: 0, a: -1 }].map(nn).join(', ') +
      ` ${t('and')} ` + nn({ l: 3, a: -1 });
    $('#rareLabel').textContent = t('avoid', { notes: rare });
  }

  function renderIntervals() {
    $('#intervalGrid').innerHTML = L.INTERVALS.map((iv) => {
      const c = cfg.intervals[iv.id];
      const ab = ivAbbr(iv);
      return `
        <div class="iv ${c.on ? 'on' : ''}">
          <label>
            <input type="checkbox" data-iv="${iv.id}" ${c.on ? 'checked' : ''}>
            <b>${ab}</b><span class="ivn">${esc(ivName(iv))}</span>
          </label>
          <input type="number" min="0" max="100" step="1" data-pts="${iv.id}" value="${c.points}" aria-label="${esc(t('points_aria', { iv: ab }))}">
        </div>`;
    }).join('');
  }

  function renderSetup(keepError) {
    renderNames();
    renderStartSelect();
    renderIntervals();
    $('#durationIn').value = cfg.durationMin;
    $('#limitIn').value = cfg.limitSec;
    $('#notationIn').value = cfg.notation;
    $('#downIn').checked = cfg.downBonus;
    $('#rareIn').checked = cfg.avoidRare;
    $('#soundIn').checked = cfg.sound;
    if (!keepError) $('#setupError').textContent = '';
    else if ($('#setupError').dataset.key) $('#setupError').textContent = t($('#setupError').dataset.key);
  }

  function setError(key) {
    const el = $('#setupError');
    el.dataset.key = key || '';
    el.textContent = key ? t(key) : '';
  }

  function bindSetup() {
    $('#addForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('#nameInput');
      const parts = inp.value.split(',').map((s) => s.trim()).filter(Boolean);
      if (!parts.length) return;
      cfg.names.push(...parts);
      inp.value = '';
      inp.focus();
      saveCfg();
      renderNames();
    });

    $('#nameList').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.del != null) cfg.names.splice(+b.dataset.del, 1);
      if (b.dataset.up != null) {
        const i = +b.dataset.up;
        [cfg.names[i - 1], cfg.names[i]] = [cfg.names[i], cfg.names[i - 1]];
      }
      saveCfg();
      renderNames();
    });

    $('#shuffleBtn').addEventListener('click', () => {
      for (let i = cfg.names.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cfg.names[i], cfg.names[j]] = [cfg.names[j], cfg.names[i]];
      }
      saveCfg();
      renderNames();
    });

    $('#clearBtn').addEventListener('click', () => {
      if (!cfg.names.length || !confirm(t('confirm_clear'))) return;
      cfg.names = [];
      saveCfg();
      renderNames();
    });

    $('#durationIn').addEventListener('change', (e) => { cfg.durationMin = Math.max(1, Math.round(+e.target.value || 10)); e.target.value = cfg.durationMin; saveCfg(); });
    $('#limitIn').addEventListener('change', (e) => { cfg.limitSec = Math.max(5, Math.round(+e.target.value || 30)); e.target.value = cfg.limitSec; saveCfg(); });
    $('#startIn').addEventListener('change', (e) => { cfg.start = e.target.value; saveCfg(); });
    $('#notationIn').addEventListener('change', (e) => { cfg.notation = e.target.value; saveCfg(); renderStartSelect(); });
    $('#downIn').addEventListener('change', (e) => { cfg.downBonus = e.target.checked; saveCfg(); });
    $('#rareIn').addEventListener('change', (e) => { cfg.avoidRare = e.target.checked; saveCfg(); renderStartSelect(); });
    $('#soundIn').addEventListener('change', (e) => { cfg.sound = e.target.checked; saveCfg(); });

    $('#intervalGrid').addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.iv) {
        cfg.intervals[el.dataset.iv].on = el.checked;
        el.closest('.iv').classList.toggle('on', el.checked);
      }
      if (el.dataset.pts) {
        const v = Math.max(0, Math.min(100, Math.round(+el.value || 0)));
        cfg.intervals[el.dataset.pts].points = v;
        el.value = v;
      }
      saveCfg();
    });

    const setAll = (on) => {
      L.INTERVALS.forEach((iv) => { cfg.intervals[iv.id].on = on; });
      saveCfg();
      renderIntervals();
    };
    $('#ivAll').addEventListener('click', () => setAll(true));
    $('#ivNone').addEventListener('click', () => setAll(false));
    // Puntu maximoak logic.js-eko balio lehenetsietara itzuli
    $('#ivReset').addEventListener('click', () => {
      L.INTERVALS.forEach((iv) => { cfg.intervals[iv.id].points = iv.points; });
      saveCfg();
      renderIntervals();
    });

    $('#startBtn').addEventListener('click', startGame);

    document.querySelectorAll('[data-lang]').forEach((b) => {
      b.addEventListener('click', () => setLang(b.dataset.lang));
    });
  }

  /* ---------------- Soinua ---------------- */
  function ensureAudio() {
    if (!cfg.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { audioCtx = null; }
  }

  function playNote(midi, delay = 0, dur = 0.7) {
    if (!cfg.sound || !audioCtx) return;
    const t0 = audioCtx.currentTime + delay;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const g2 = audioCtx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.value = f;
    osc2.frequency.value = f * 2;
    g2.gain.value = 0.15;
    osc.connect(g);
    osc2.connect(g2).connect(g);
    g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.start(t0); osc2.start(t0);
    osc.stop(t0 + dur + 0.05); osc2.stop(t0 + dur + 0.05);
  }

  // Bitartea entzun: lehen nota eta gero bigarrena, norabidea errespetatuz.
  function playInterval(fromMidi, toMidi) {
    playNote(fromMidi, 0, 0.6);
    playNote(toMidi, 0.55, 0.9);
  }

  /* ---------------- Jokoa ---------------- */
  function randomNote() {
    const notes = L.allNotes(cfg.avoidRare);
    return notes[Math.floor(Math.random() * notes.length)];
  }

  function startGame() {
    const names = cfg.names.map((s) => s.trim()).filter(Boolean);
    const ids = L.INTERVALS.filter((iv) => cfg.intervals[iv.id].on).map((iv) => iv.id);
    if (!names.length) { setError('err_players'); return; }
    if (!ids.length) { setError('err_intervals'); return; }
    setError(null);

    ensureAudio();
    requestWakeLock();

    let note = randomNote();
    if (cfg.start !== 'random') {
      const [l, a] = cfg.start.split(',').map(Number);
      if (L.isAllowed({ l, a }, cfg.avoidRare)) note = { l, a };
    }

    G = {
      players: names.map((name) => ({
        name, score: 0, correct: 0, wrong: 0, turns: 0, okTimes: [],
        counts: {}, dir: { up: 0, down: 0 },
      })),
      ids,
      P: L.buildTransitionMatrix(ids),
      note,
      midi: 60 + L.pitchClass(note),   // aurrekoak utzitako nota, soinurako
      turn: 0,
      totalTurns: 0,
      q: null,
      lastId: null,
      lastDir: null,
      gameMs: 0,
      turnMs: 0,
      durationMs: cfg.durationMin * 60000,
      timeUp: false,
      paused: false,
      phase: 'question',
      fbMs: 0,
      fb: null,
      next: null,
      undo: null,
      flash: null,
    };

    newQuestion();
    show('game');
    $('#banner').hidden = true;
    $('#pauseOverlay').hidden = true;
    $('#undoBtn').disabled = true;
    renderPauseBtn();
    renderQuestion();
    renderBoard();
    renderClocks();
  }

  function assign(p, q) {
    p.counts[q.id] = (p.counts[q.id] || 0) + 1;
    p.dir[q.dir === 1 ? 'up' : 'down']++;
  }

  function newQuestion() {
    const p = G.players[G.turn];
    let q = null;
    for (let tries = 0; !q && tries < 50; tries++) {
      q = L.chooseQuestion({
        note: G.note, ids: G.ids, P: G.P, lastId: G.lastId, lastDir: G.lastDir,
        counts: p.counts, dirCounts: p.dir, avoidRare: cfg.avoidRare,
      });
      if (!q) { G.note = randomNote(); G.midi = 60 + L.pitchClass(G.note); G.lastDir = null; }
    }
    const iv = L.BY_ID[q.id];
    G.q = {
      from: G.note, id: q.id, dir: q.dir, answer: q.answer, fails: 0,
      // Abiapuntua oktaba bat igo/jaitsi daiteke, bi notak erregistro egokian egoteko.
      fromMidi: L.fitRegister(G.midi, iv.semis, q.dir),
    };
    G.lastId = q.id;
    G.lastDir = q.dir;
    assign(p, G.q);
  }

  function snapshot() {
    const keys = ['players', 'note', 'midi', 'turn', 'totalTurns', 'q', 'lastId', 'lastDir', 'turnMs'];
    return JSON.parse(JSON.stringify(Object.fromEntries(keys.map((k) => [k, G[k]]))));
  }

  function judge(ok) {
    if (!G || G.phase !== 'question' || G.paused) return;
    G.undo = snapshot();

    const N = G.players.length;
    const p = G.players[G.turn];
    const q = G.q;
    const iv = L.BY_ID[q.id];
    const elapsed = G.turnMs / 1000;
    p.turns++;
    G.totalTurns++;

    const nextIdx = (G.turn + 1) % N;
    const last = G.timeUp && nextIdx === 0;
    const toMidi = q.fromMidi + q.dir * iv.semis;
    let fb;

    if (ok) {
      const pts = L.computePoints({
        maxPoints: cfg.intervals[q.id].points, dir: q.dir, downBonus: cfg.downBonus,
        elapsed, limit: cfg.limitSec, grace: GRACE_SEC,
      });
      p.score += pts;
      p.correct++;
      p.okTimes.push(elapsed);
      G.midi = toMidi;
      G.note = q.answer;
      G.next = 'new';
      fb = { kind: 'ok', key: 'fb_ok', pts };
      G.flash = { idx: G.turn, kind: 'ok', text: `+${pts}` };
      playInterval(q.fromMidi, toMidi);
    } else {
      p.wrong++;
      q.fails++;
      G.flash = { idx: G.turn, kind: 'bad', text: '+0' };
      if (q.fails >= N) {
        // Denek huts egin dute: erantzuna erakutsi eta katea handik jarraitu.
        G.midi = toMidi;
        G.note = q.answer;
        G.next = 'new';
        fb = { kind: 'reveal', key: 'fb_reveal' };
        playInterval(q.fromMidi, toMidi);
      } else {
        G.next = 'rebound';
        fb = last ? { kind: 'bad', key: 'fb_bad' } : { kind: 'bad', key: 'fb_rebound', nextIdx };
      }
    }
    fb.last = last;
    fb.player = G.turn;
    G.fb = fb;

    G.turn = nextIdx;
    G.phase = 'feedback';
    G.fbMs = FEEDBACK_MS;
    $('#undoBtn').disabled = false;
    renderQuestion();
    renderBoard();
  }

  function advance() {
    if (G.timeUp && G.turn === 0) { endGame(); return; }
    if (G.next === 'new') newQuestion();
    else assign(G.players[G.turn], G.q);   // errebotea: galdera bera hurrengoari
    G.turnMs = 0;
    G.phase = 'question';
    G.fb = null;
    G.flash = null;
    renderQuestion();
    renderBoard();
  }

  function undo() {
    if (!G || !G.undo || G.phase === 'ended') return;
    Object.assign(G, G.undo);
    G.undo = null;
    G.phase = 'question';
    G.fbMs = 0;
    G.fb = null;
    G.flash = null;
    $('#undoBtn').disabled = true;
    renderQuestion();
    renderBoard();
  }

  function renderPauseBtn() {
    $('#pauseBtn').textContent = t(G && G.paused ? 'resume' : 'pause');
  }

  function togglePause(force) {
    if (!G || G.phase === 'ended') return;
    G.paused = typeof force === 'boolean' ? force : !G.paused;
    $('#pauseOverlay').hidden = !G.paused;
    renderPauseBtn();
    if (!G.paused) ensureAudio();
  }

  function endGame() {
    G.phase = 'ended';
    G.paused = false;
    releaseWakeLock();
    renderEnd();
    show('end');
  }

  /* ---------------- Erlojua ---------------- */
  let lastT = performance.now();
  function tick() {
    const now = performance.now();
    const dt = Math.min(now - lastT, 2000);
    lastT = now;
    if (!G || G.phase === 'ended' || G.paused) return;

    G.gameMs += dt;
    if (!G.timeUp && G.gameMs >= G.durationMs) {
      G.timeUp = true;
      $('#banner').hidden = false;
    }
    if (G.phase === 'question') G.turnMs += dt;
    else if (G.phase === 'feedback') {
      G.fbMs -= dt;
      if (G.fbMs <= 0) advance();
    }
    if (G && G.phase !== 'ended') renderClocks();
  }
  setInterval(tick, 100);

  /* ---------------- Marrazketa ---------------- */
  function fbText(fb) {
    const vars = {
      note: nn(G.q.answer),
      pts: fb.pts,
      name: fb.nextIdx != null ? G.players[fb.nextIdx].name : '',
    };
    return t(fb.key, vars) + (fb.last ? t('fb_last') : '');
  }

  function renderQuestion() {
    const q = G.q;
    const iv = L.BY_ID[q.id];
    const inFb = G.phase === 'feedback' && G.fb;
    const N = G.players.length;

    $('#qPlayer').textContent = G.players[inFb ? G.fb.player : G.turn].name;

    const fails = q.fails - (inFb && G.fb.kind !== 'ok' ? 1 : 0);
    const rb = $('#qRebound');
    rb.hidden = fails <= 0;
    rb.textContent = fails === 1 ? t('rebound') : t('rebound_n', { n: fails });

    $('#qFrom').textContent = nn(q.from);
    $('#qInt').textContent = ivAbbr(iv);
    $('#qDir').textContent = t(q.dir === 1 ? 'up' : 'down');
    $('#qDirBox').className = 'fdir ' + (q.dir === 1 ? 'up' : 'down');
    $('#qIntName').textContent = ivName(iv);
    $('#hearBtn').hidden = !cfg.sound;

    const target = $('#qTarget');
    if (inFb && G.fb.kind !== 'bad') {
      $('#qTo').textContent = nn(q.answer);
      target.className = 'fnote target ' + (G.fb.kind === 'ok' ? 'reveal' : 'revealbad');
    } else {
      $('#qTo').textContent = '?';
      target.className = 'fnote target';
    }

    const fbEl = $('#feedback');
    if (inFb) {
      fbEl.className = 'feedback ' + G.fb.kind;
      fbEl.textContent = fbText(G.fb);
      fbEl.hidden = false;
    } else {
      fbEl.hidden = true;
    }

    const done = G.totalTurns - (inFb ? 1 : 0);
    $('#roundInfo').textContent = t('round', { n: Math.floor(done / N) + 1 });
    $('#okBtn').disabled = G.phase !== 'question';
    $('#badBtn').disabled = G.phase !== 'question';
  }

  function renderClocks() {
    const left = Math.max(0, G.durationMs - G.gameMs);
    const s = Math.ceil(left / 1000);
    $('#gameClock').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const clock = $('#gameClock').parentElement;
    clock.classList.toggle('low', !G.timeUp && left < 60000);
    clock.classList.toggle('over', G.timeUp);

    if (G.phase === 'question') {
      const sec = G.turnMs / 1000;
      const frac = Math.min(1, sec / cfg.limitSec);
      const fill = $('#turnFill');
      fill.style.transform = `scaleX(${1 - frac})`;
      fill.style.backgroundPosition = `${frac * 100}% 0`;
      $('#turnTime').textContent = fmtSec(sec);
      $('#potPts').textContent = L.computePoints({
        maxPoints: cfg.intervals[G.q.id].points, dir: G.q.dir, downBonus: cfg.downBonus,
        elapsed: sec, limit: cfg.limitSec, grace: GRACE_SEC,
      });
    }
  }

  function ranked() {
    const arr = G.players.map((p, i) => ({ ...p, idx: i }))
      .sort((a, b) => b.score - a.score || b.correct - a.correct || a.idx - b.idx);
    let rank = 0;
    arr.forEach((p, i) => {
      if (i === 0 || p.score !== arr[i - 1].score) rank = i + 1;
      p.rank = rank;
    });
    return arr;
  }

  function renderBoard() {
    const cur = G.phase === 'question' ? G.turn : -1;
    $('#board').innerHTML = ranked().map((p) => {
      const f = G.flash && G.flash.idx === p.idx ? G.flash : null;
      return `
        <li class="${p.idx === cur ? 'current' : ''} ${f ? 'flash-' + f.kind : ''}">
          <span class="rk">${p.rank}</span>
          <span class="pn">
            <div>${esc(p.name)}${p.idx === cur ? `<span class="now">${esc(t('now'))}</span>` : ''}</div>
            <small>${esc(t('stats', { c: p.correct, w: p.wrong, t: p.turns }))}</small>
          </span>
          <span class="sc">${p.score}</span>
          ${f ? `<span class="delta ${f.kind}">${f.text}</span>` : ''}
        </li>`;
    }).join('');
  }

  function renderEnd() {
    const r = ranked();
    const N = G.players.length;
    $('#endSummary').textContent = t('end_summary', {
      n: N,
      r: Math.floor(G.totalTurns / N),
      t: G.totalTurns,
      m: Math.floor(G.gameMs / 60000),
      s: Math.round((G.gameMs % 60000) / 1000),
    });

    const medals = ['🥇', '🥈', '🥉'];
    const top = r.slice(0, 3);
    const order = top.length === 3 ? [top[1], top[0], top[2]] : top;
    $('#podium').innerHTML = order.map((p) => `
      <div class="pod p${Math.min(p.rank, 3)}">
        <div class="medal">${medals[Math.min(p.rank, 3) - 1]}</div>
        <div class="pname">${esc(p.name)}</div>
        <div class="ppts">${p.score}</div>
      </div>`).join('');

    $('#finalTable').innerHTML = `
      <thead><tr>${t('th').map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${r.map((p) => {
        const avg = p.okTimes.length ? fmtSec(p.okTimes.reduce((a, b) => a + b, 0) / p.okTimes.length) : '—';
        return `<tr><td>${p.rank}</td><td>${esc(p.name)}</td><td class="strong">${p.score}</td><td>${p.correct}</td><td>${p.wrong}</td><td>${p.turns}</td><td>${avg}</td></tr>`;
      }).join('')}</tbody>`;

    $('#distTable').innerHTML = `
      <thead><tr><th>${esc(t('dist_player'))}</th>${G.ids.map((id) => `<th>${ivAbbr(L.BY_ID[id])}</th>`).join('')}<th>↑</th><th>↓</th></tr></thead>
      <tbody>${G.players.map((p) => `
        <tr><td>${esc(p.name)}</td>${G.ids.map((id) => {
          const c = p.counts[id] || 0;
          return `<td class="${c ? '' : 'z'}">${c}</td>`;
        }).join('')}<td>${p.dir.up}</td><td>${p.dir.down}</td></tr>`).join('')}</tbody>`;
  }

  /* ---------------- Pantaila piztuta mantendu ---------------- */
  async function requestWakeLock() {
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* ezikusi */ }
  }
  function releaseWakeLock() {
    try { if (wakeLock) wakeLock.release(); } catch (e) { /* ezikusi */ }
    wakeLock = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && G && G.phase !== 'ended') requestWakeLock();
  });

  /* ---------------- Teklatua eta botoiak ---------------- */
  // O/G (ondo/gaizki) eta B/M (bien/mal) biak dabiltza bi hizkuntzetan.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (!G || G.phase === 'ended' || $('#game').hidden) return;
    const k = e.key.toLowerCase();
    if (k === 'o' || k === 'b') { e.preventDefault(); judge(true); }
    else if (k === 'g' || k === 'm') { e.preventDefault(); judge(false); }
    else if (k === 'p' || k === ' ') { e.preventDefault(); togglePause(); }
    else if (k === 'z') { e.preventDefault(); undo(); }
  });

  $('#okBtn').addEventListener('click', () => judge(true));
  $('#badBtn').addEventListener('click', () => judge(false));
  $('#pauseBtn').addEventListener('click', () => togglePause());
  $('#resumeBtn').addEventListener('click', () => togglePause(false));
  $('#undoBtn').addEventListener('click', undo);
  $('#hearBtn').addEventListener('click', () => { ensureAudio(); if (G && G.q) playNote(G.q.fromMidi, 0, 0.9); });
  $('#quitBtn').addEventListener('click', () => {
    togglePause(true);
    if (confirm(t('confirm_quit'))) endGame();
  });
  $('#againBtn').addEventListener('click', startGame);
  $('#setupBtn').addEventListener('click', () => { renderSetup(); show('setup'); });

  // Botoiek fokua ez gordetzeko (zuriuneak botoia berriz ez sakatzeko)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && !b.closest('form')) b.blur();
  });

  bindSetup();
  applyStatic();
  renderSetup();
})();
