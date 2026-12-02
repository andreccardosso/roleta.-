/* ROULETA 45° — lógica pura (sem DOM). Funciona no navegador (window.Roleta45) e no Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Roleta45 = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Ordem física oficial da roleta europeia (zero único).
  var ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  // As dez subtrações permitidas (valores positivos; a operação é "n - valor").
  var OPS = [10, 20, 18, 15, 3, 9, 6, 12, 5, 8];
  var SIZE = 37;
  var DEG_PER_POS = 360 / SIZE;
  var LIMIT_DEG = 45; // largura da janela de cada setor
  var HALF_LIMIT_DEG = LIMIT_DEG / 2;
  var SECTOR_CENTERS = { A: 60, B: 180, C: 300 };
  var SECTORS = ['A', 'B', 'C'];
  var NEEDED = 3;
  var REDS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  var STORAGE_KEY = 'roleta45:v1';
  var HISTORY_MAX = 500;

  var POS = {};
  ORDER.forEach(function (n, i) { POS[n] = i; });

  function mod37(x) { return ((x % SIZE) + SIZE) % SIZE; }

  function calc(n, s) { return mod37(n - s); }

  // Menor distância circular entre dois números, em graus, pela posição física na roda.
  function angularDistance(a, b) {
    var d = Math.abs(POS[a] - POS[b]);
    return Math.min(d, SIZE - d) * DEG_PER_POS;
  }

  // A, B e C ocupam setores de 120°. Em cada setor, a janela válida tem 45°,
  // centralizada no meio do setor (±22,5°). O ângulo usa a posição física da roda.
  function wheelAngle(n) { return POS[n] * DEG_PER_POS; }
  function sectorOf(n) {
    var angle = wheelAngle(n);
    for (var i = 0; i < SECTORS.length; i++) {
      var name = SECTORS[i];
      var d = Math.abs(angle - SECTOR_CENTERS[name]);
      d = Math.min(d, 360 - d);
      if (d <= HALF_LIMIT_DEG + 1e-9) return name;
    }
    return null;
  }
  function isValid(n, r) { return sectorOf(r) !== null; }

  function colorOf(n) { return n === 0 ? 'green' : (REDS.indexOf(n) >= 0 ? 'red' : 'black'); }

  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Estado do ciclo: "remaining" = operações ainda não consumidas, já em ordem aleatória.
  function newCycle(cycleNumber, rnd) {
    return { cycle: cycleNumber, remaining: shuffle(OPS, rnd || Math.random) };
  }

  function usedCount(state) { return OPS.length - state.remaining.length; }

  /**
   * Produz um resultado em cada setor A/B/C. Cada operação é consumida uma única vez
   * no ciclo; resultados fora das janelas ou repetidos no mesmo setor são descartados.
   */
  function play(state, n, rnd) {
    rnd = rnd || Math.random;
    var st = state.remaining.length === 0 ? newCycle(state.cycle + 1, rnd) : state;
    var remaining = st.remaining.slice();
    var picks = [], discarded = [], filled = {};
    while (picks.length < NEEDED && remaining.length > 0) {
      var op = remaining.shift();
      var res = calc(n, op);
      var deg = angularDistance(n, res);
      var sector = sectorOf(res);
      var item = { op: op, result: res, deg: deg, sector: sector };
      if (sector && !filled[sector]) {
        picks.push(item);
        filled[sector] = true;
      } else {
        item.reason = sector ? 'setor já preenchido' : 'fora das janelas de 45°';
        discarded.push(item);
      }
    }
    picks.sort(function (a, b) { return SECTORS.indexOf(a.sector) - SECTORS.indexOf(b.sector); });
    return {
      state: { cycle: st.cycle, remaining: remaining },
      play: {
        n: n, cycle: st.cycle, picks: picks, discarded: discarded,
        ok: picks.length === NEEDED, usedAfter: OPS.length - remaining.length,
        missingSectors: SECTORS.filter(function (s) { return !filled[s]; })
      }
    };
  }

  // ---- Persistência ----
  function emptyData(rnd) { return { state: newCycle(1, rnd), history: [] }; }

  function validState(s) {
    if (!s || typeof s.cycle !== 'number' || !Array.isArray(s.remaining)) return false;
    return s.remaining.every(function (o) { return OPS.indexOf(o) >= 0; }) &&
      new Set(s.remaining).size === s.remaining.length;
  }

  function load(storage, rnd) {
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return emptyData(rnd);
      var d = JSON.parse(raw);
      if (!validState(d.state) || !Array.isArray(d.history)) return emptyData(rnd);
      return d;
    } catch (e) { return emptyData(rnd); }
  }

  function save(storage, data) {
    try { storage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
  }

  // Registra uma seleção: atualiza estado e histórico (guarda o estado anterior para permitir desfazer).
  function select(data, n, rnd) {
    var out = play(data.state, n, rnd);
    var entry = out.play;
    entry.t = Date.now();
    entry.before = { cycle: data.state.cycle, remaining: data.state.remaining.slice() };
    var history = data.history.concat([entry]);
    if (history.length > HISTORY_MAX) history = history.slice(history.length - HISTORY_MAX);
    return { state: out.state, history: history };
  }

  function undo(data) {
    if (!data.history.length) return data;
    var last = data.history[data.history.length - 1];
    return { state: { cycle: last.before.cycle, remaining: last.before.remaining.slice() }, history: data.history.slice(0, -1) };
  }

  function restartCycle(data, rnd) {
    return { state: newCycle(data.state.cycle + 1, rnd), history: data.history };
  }

  return {
    ORDER: ORDER, OPS: OPS, SIZE: SIZE, DEG_PER_POS: DEG_PER_POS, LIMIT_DEG: LIMIT_DEG, HALF_LIMIT_DEG: HALF_LIMIT_DEG, SECTOR_CENTERS: SECTOR_CENTERS, SECTORS: SECTORS, NEEDED: NEEDED,
    STORAGE_KEY: STORAGE_KEY, POS: POS,
    mod37: mod37, calc: calc, angularDistance: angularDistance, wheelAngle: wheelAngle, sectorOf: sectorOf, isValid: isValid, colorOf: colorOf,
    shuffle: shuffle, newCycle: newCycle, usedCount: usedCount, play: play,
    emptyData: emptyData, load: load, save: save, select: select, undo: undo, restartCycle: restartCycle
  };
});
