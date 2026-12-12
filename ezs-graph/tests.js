/* tests.js — node tests.js  (tester roli: chegaraviy holatlar va qarshi misollar) */
const assert = require('assert');
const A = require('./graph.js');
const DATA = require('./data.js');
const EV = require('./ev.js');

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ✓', name); };

/* ---- Metodichkadagi namuna: |V|=5, |E|=6 ---- */
const sample = new A.Graph();
[['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']].forEach(([u, v]) => sample.addEdge(u, v, { km: 1 }));

console.log('Namuna graf (A–E):');
test('Σdeg = 2|E| = 12; deg(B)=deg(C)=3', () => {
  const d = A.degrees(sample);
  assert.strictEqual(d.sum, 12); assert.ok(d.handshakeOk);
  assert.strictEqual(d.deg.get('B'), 3); assert.strictEqual(d.deg.get('C'), 3);
});
test('BFS A→E = A→B→D→E (3 qadam)', () => {
  const r = A.bfs(sample, 'A', 'E');
  assert.deepStrictEqual(r.path, ['A', 'B', 'D', 'E']); assert.strictEqual(r.dist.get('E'), 3);
});
test('Qoplovchi daraxt V−1 = 4 ta qirra', () => assert.strictEqual(A.kruskal(sample).tree.length, 4));
test('Kritik tugun: faqat D (E ni ushlab turadi)', () => {
  assert.deepStrictEqual([...A.dfsAnalysis(sample).critical], ['D']);
});
test('Sikllar soni = E − V + C = 2', () => {
  assert.strictEqual(A.dfsAnalysis(sample).cycles.length, 6 - 5 + 1);
});

/* ---- Chegaraviy holatlar ---- */
console.log('Chegaraviy holatlar:');
test('Bitta tugun: BFS/DFS/Kruskal xato bermaydi', () => {
  const g = new A.Graph().addNode('X');
  assert.strictEqual(A.bfs(g, 'X', 'X').path.length, 1);
  assert.strictEqual(A.dfsAnalysis(g).cycles.length, 0);
  assert.strictEqual(A.kruskal(g).tree.length, 0);
});
test('Ulanmagan graf: yo‘l yo‘q (null), komponentalar = 2', () => {
  const h = new A.Graph(); h.addEdge('A', 'B'); h.addNode('C');
  assert.strictEqual(A.bfs(h, 'A', 'C').path, null);
  assert.strictEqual(A.componentsCount(h), 2);
});
test('Daraxtda sikl yo‘q, har qirra — ko‘prik', () => {
  const t = new A.Graph(); t.addEdge('A', 'B'); t.addEdge('B', 'C');
  const r = A.dfsAnalysis(t);
  assert.strictEqual(r.cycles.length, 0); assert.strictEqual(r.bridges.length, 2);
});
test('Parallel qirralar (multigraf) sikl hisoblanadi', () => {
  const m = new A.Graph(); m.addEdge('A', 'B'); m.addEdge('A', 'B');
  assert.strictEqual(A.dfsAnalysis(m).cycles.length, 1);
});

/* ---- Asosiy tarmoq ---- */
const g0 = EV.buildGraph(EV.randomState(1).speeds);
console.log('Toshkent tarmog‘i (15 tugun, 22 qirra):');
test('|V|=15, |E|=22, bog‘langan', () => {
  assert.strictEqual(g0.V, 15); assert.strictEqual(g0.E, 22); assert.strictEqual(A.componentsCount(g0), 1);
});
test('Σdeg = 2|E| = 44', () => assert.strictEqual(A.degrees(g0).sum, 44));
test('Sikllar soni = E − V + C = 8 (orqaga qaytuvchi qirralar bilan mos)', () => {
  const r = A.dfsAnalysis(g0);
  assert.strictEqual(r.backEdges.length, 22 - 15 + 1);
  r.cycles.forEach((c) => assert.ok(c.length >= 3));
});
test('Kritik tugunlar: S4 (Yakkasaroy), S6 (Aeroport)', () => {
  assert.deepStrictEqual([...A.dfsAnalysis(g0).critical].sort(), ['S4', 'S6']);
});
test('Kruskal = Prim (bir xil minimal og‘irlik), V−1 = 14 qirra', () => {
  const k = A.kruskal(g0, (e) => e.km);
  assert.strictEqual(k.tree.length, 14);
  // Prim — tekshiruv uchun
  const inT = new Set(['J1']); let total = 0;
  while (inT.size < g0.V) {
    let best = null;
    for (const e of g0.edges) if (inT.has(e.u) !== inT.has(e.v) && (!best || e.km < best.km)) best = e;
    total += best.km; inT.add(inT.has(best.u) ? best.v : best.u);
  }
  assert.ok(Math.abs(total - k.total) < 1e-9, `Kruskal ${k.total} != Prim ${total}`);
});
test('Dijkstra = Bellman–Ford (50 ta tasodifiy holat)', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const g = EV.buildGraph(EV.randomState(seed).speeds);
    const d = A.dijkstra(g, 'J1', (e) => e.min).dist;
    const bf = new Map(g.ids.map((i) => [i, Infinity])); bf.set('J1', 0);
    for (let i = 0; i < g.V; i++) for (const e of g.edges) {
      if (bf.get(e.u) + e.min < bf.get(e.v)) bf.set(e.v, bf.get(e.u) + e.min);
      if (bf.get(e.v) + e.min < bf.get(e.u)) bf.set(e.u, bf.get(e.v) + e.min);
    }
    for (const id of g.ids) assert.ok(Math.abs(d.get(id) - bf.get(id)) < 1e-9);
  }
});
test('BFS qadam soni ≤ Dijkstra yo‘lidagi qirralar soni', () => {
  const g = EV.buildGraph(EV.randomState(3).speeds);
  const b = A.bfs(g, 'J1', 'S5').path.length - 1;
  const dj = A.pathEdges(A.dijkstra(g, 'J1', (e) => e.min), 'S5').length;
  assert.ok(b <= dj);
});

/* ---- EV modeli ---- */
console.log('Elektromobil modeli:');
const song = DATA.cars[0];
test('Zaxira: 22% zaryad, 20°C → ~ 76 km (5% bufer hisobga olingan)', () => {
  assert.ok(Math.abs(EV.rangeKm(song, 22, 20) - 76.2) < 1);
});
test('Sovuq (−8°C) zaxirani kamaytiradi', () => assert.ok(EV.rangeKm(song, 30, -8) < EV.rangeKm(song, 30, 20)));
test('Zaryad ≤ 5% bo‘lsa zaxira = 0 (qarshi misol)', () => assert.strictEqual(EV.rangeKm(song, 5, 20), 0));
test('recommend: yetib bo‘lmaydiganlar alohida, ok — narx bo‘yicha tartiblangan', () => {
  const st = EV.randomState(1);
  const r = EV.recommend(g0, 'J1', song, 15, 20, st.status);
  for (let i = 1; i < r.ok.length; i++) assert.ok(r.ok[i - 1].cost <= r.ok[i].cost);
  r.bad.forEach((x) => assert.ok(x.arr < EV.SAFETY));
});

console.log(`\nHammasi o‘tdi: ${passed} ta test`);
