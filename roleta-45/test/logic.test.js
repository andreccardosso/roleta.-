'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../web/logic.js');

// PRNG determinístico para testes reproduzíveis
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function fakeStorage() {
  const m = {};
  return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m };
}

test('37 números, 0..36 sem repetição, na ordem europeia exata', () => {
  assert.equal(R.ORDER.length, 37);
  assert.deepEqual([...R.ORDER].sort((a, b) => a - b), Array.from({ length: 37 }, (_, i) => i));
  assert.equal(R.ORDER.join(','), '0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26');
});

test('as dez subtrações são exatamente as especificadas', () => {
  assert.deepEqual([...R.OPS].sort((a, b) => a - b), [3, 5, 6, 8, 9, 10, 12, 15, 18, 20]);
});

test('módulo 37 com negativos: 5-10 = 32', () => {
  assert.equal(R.calc(5, 10), 32);
  assert.equal(R.calc(0, 20), 17);
  assert.equal(R.calc(0, 3), 34);
  for (let n = 0; n <= 36; n++) for (const s of R.OPS) {
    const r = R.calc(n, s);
    assert.ok(r >= 0 && r <= 36);
    assert.equal((r - (n - s)) % 37, 0);
  }
});

test('ângulo: vizinhos físicos e simetria circular', () => {
  assert.ok(Math.abs(R.angularDistance(0, 32) - 360 / 37) < 1e-9);
  assert.ok(Math.abs(R.angularDistance(0, 26) - 360 / 37) < 1e-9); // 26 é vizinho de 0 do outro lado
  assert.equal(R.angularDistance(7, 7), 0);
  for (const a of R.ORDER) for (const b of R.ORDER) {
    assert.equal(R.angularDistance(a, b), R.angularDistance(b, a));
    assert.ok(R.angularDistance(a, b) <= 180);
  }
});

test('setores A/B/C: janela de 45° centrada em 60°, 180° e 300°', () => {
  assert.deepEqual(R.SECTORS, ['A', 'B', 'C']);
  assert.equal(R.sectorOf(R.ORDER[6]), 'A');
  assert.equal(R.sectorOf(R.ORDER[18]), 'B');
  assert.equal(R.sectorOf(R.ORDER[31]), 'C');
  assert.equal(R.isValid(0, 0), false);
  for (const n of R.ORDER) {
    const s = R.sectorOf(n);
    if (s) {
      const center = R.SECTOR_CENTERS[s];
      const a = R.wheelAngle(n);
      const d = Math.min(Math.abs(a-center), 360-Math.abs(a-center));
      assert.ok(d <= 22.5 + 1e-9);
    }
  }
});

test('jogada: no máximo um resultado por setor e operações distintas', () => {
  const rnd = seeded(1);
  let st = R.newCycle(1, rnd);
  for (let k = 0; k < 2000; k++) {
    const out = R.play(st, k % 37, rnd);
    const p = out.play;
    assert.ok(p.picks.length <= 3);
    assert.equal(p.ok, p.picks.length === 3);
    assert.equal(new Set(p.picks.map(x => x.sector)).size, p.picks.length);
    for (const x of p.picks) {
      assert.ok(['A', 'B', 'C'].includes(x.sector));
      assert.equal(R.sectorOf(x.result), x.sector);
      assert.equal(x.result, R.calc(p.n, x.op));
    }
    const ops = p.picks.concat(p.discarded).map(x => x.op);
    assert.equal(new Set(ops).size, ops.length);
    assert.deepEqual(p.missingSectors, R.SECTORS.filter(s => !p.picks.some(x => x.sector === s)));
    st = out.state;
  }
});

test('nenhuma operação repete antes de completar o ciclo; ciclo reinicia sozinho', () => {
  const rnd = seeded(7);
  let st = R.newCycle(1, rnd);
  let seen = new Set(), cycle = 1, cyclesCompleted = 0;
  for (let k = 0; k < 3000; k++) {
    const out = R.play(st, (k * 7) % 37, rnd);
    const p = out.play;
    if (p.cycle !== cycle) { // novo ciclo começou: o anterior consumiu as 10
      assert.equal(seen.size, 10, 'ciclo anterior terminou sem consumir as dez');
      seen = new Set(); cycle = p.cycle; cyclesCompleted++;
    }
    for (const x of p.picks.concat(p.discarded)) {
      assert.ok(!seen.has(x.op), `op ${x.op} repetida no ciclo ${cycle}`);
      seen.add(x.op);
    }
    assert.equal(p.usedAfter, seen.size);
    st = out.state;
  }
  assert.ok(cyclesCompleted > 100);
});

test('informa setores faltantes quando as dez operações não completam A/B/C', () => {
  const out = R.play({ cycle: 3, remaining: [10, 20] }, 5, seeded(2));
  assert.equal(out.play.ok, false);
  assert.equal(out.state.remaining.length, 0);
  assert.equal(out.play.missingSectors.length, 3 - out.play.picks.length);
  const next = R.play(out.state, 5, seeded(3));
  assert.equal(next.play.cycle, 4);
});

test('ordem das operações é embaralhada (não fixa)', () => {
  const seqs = new Set();
  for (let s = 1; s <= 30; s++) seqs.add(R.newCycle(1, seeded(s)).remaining.join(','));
  assert.ok(seqs.size > 20);
  for (const q of seqs) assert.deepEqual(q.split(',').map(Number).sort((a, b) => a - b), [3, 5, 6, 8, 9, 10, 12, 15, 18, 20]);
});

test('histórico, desfazer e persistência (fecha/abre o app)', () => {
  const rnd = seeded(11), store = fakeStorage();
  let d = R.load(store, rnd);
  assert.equal(d.history.length, 0);
  const d0 = JSON.stringify(d.state);
  d = R.select(d, 5, rnd); d = R.select(d, 17, rnd); d = R.select(d, 0, rnd);
  assert.equal(d.history.length, 3);
  assert.equal(R.save(store, d), true);
  const reopened = R.load(store, rnd); // simula reabrir
  assert.deepEqual(reopened, JSON.parse(JSON.stringify(d)));
  assert.deepEqual(reopened.history.map(h => h.n), [5, 17, 0]);
  // desfazer restaura exatamente o estado do ciclo
  let u = R.undo(reopened); u = R.undo(u); u = R.undo(u);
  assert.equal(u.history.length, 0);
  assert.equal(JSON.stringify(u.state), d0);
  assert.equal(R.undo(u).history.length, 0); // desfazer vazio é seguro
});

test('novo ciclo manual e dados corrompidos', () => {
  const rnd = seeded(5);
  let d = R.select(R.emptyData(rnd), 9, rnd);
  const r = R.restartCycle(d, rnd);
  assert.equal(r.state.remaining.length, 10);
  assert.equal(r.state.cycle, d.state.cycle + 1);
  assert.equal(r.history.length, 1);
  const store = fakeStorage();
  store.setItem(R.STORAGE_KEY, '{lixo');
  assert.equal(R.load(store, rnd).history.length, 0);
  store.setItem(R.STORAGE_KEY, JSON.stringify({ state: { cycle: 1, remaining: [99] }, history: [] }));
  assert.equal(R.load(store, rnd).state.remaining.length, 10);
});

test('relatório de viabilidade: operações válidas por número (informativo)', () => {
  const rows = [];
  for (let n = 0; n <= 36; n++) rows.push(R.OPS.filter(s => R.isValid(n, R.calc(n, s))).length);
  console.log('válidas por número (0..36):', rows.join(' '));
  assert.ok(rows.every(v => v >= 0));
});
