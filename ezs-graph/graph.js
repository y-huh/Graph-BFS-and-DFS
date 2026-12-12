/* graph.js — диskret graflar algoritmlari, TAYYOR KUTUBXONASIZ (M15).
 *
 * Murakkablik (V = tugunlar, E = qirralar):
 *   degrees ........ O(V + E)
 *   bfs ............ O(V + E)
 *   dfsAnalysis .... O(V + E)   (sikllar, kritik tugunlar, ko'priklar — Tarjan low-link)
 *   kruskal ........ O(E log E) (DSU: path compression + union by rank)
 *   dijkstra ....... O((V + E) log V) (qo'lda yozilgan binar uyum / MinHeap)
 */
(function (root) {
  'use strict';

  const edgeKey = (u, v) => (u < v ? u + '|' + v : v + '|' + u);

  class Graph {
    constructor() {
      this.ids = [];            // tugunlar tartibi (BFS/DFS deterministik bo'lishi uchun)
      this.index = new Map();
      this.edges = [];
      this.adj = new Map();     // id -> [{to, e}]
    }
    addNode(id) {
      if (!this.adj.has(id)) {
        this.index.set(id, this.ids.length);
        this.ids.push(id);
        this.adj.set(id, []);
      }
      return this;
    }
    addEdge(u, v, attrs) {
      this.addNode(u); this.addNode(v);
      const e = Object.assign({ u, v, key: edgeKey(u, v) }, attrs || {});
      this.edges.push(e);
      this.adj.get(u).push({ to: v, e });
      this.adj.get(v).push({ to: u, e });
      return e;
    }
    get V() { return this.ids.length; }
    get E() { return this.edges.length; }
    nbrs(u) {                   // qo'shnilar, tartiblangan
      return this.adj.get(u).slice().sort((a, b) => this.index.get(a.to) - this.index.get(b.to));
    }
  }

  /* ---------- Yordamchi: ikkilik uyum ---------- */
  class MinHeap {
    constructor(cmp) { this.a = []; this.cmp = cmp; }
    get size() { return this.a.length; }
    push(x) {
      const a = this.a; a.push(x);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (this.cmp(a[i], a[p]) < 0) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break;
      }
    }
    pop() {
      const a = this.a, top = a[0], last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l;
          if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r;
          if (m === i) break;
          [a[i], a[m]] = [a[m], a[i]]; i = m;
        }
      }
      return top;
    }
  }

  /* ---------- 1. Tugun darajalari (qo'l bilan sanash lemmasi) ---------- */
  function degrees(g) {
    const deg = new Map();
    for (const id of g.ids) deg.set(id, g.adj.get(id).length);
    let sum = 0;
    for (const d of deg.values()) sum += d;
    return { deg, sum, handshakeOk: sum === 2 * g.E };   // Σ deg(v) = 2|E|
  }

  /* ---------- 2. BFS: qirralar soni bo'yicha eng qisqa yo'l ---------- */
  function buildPath(parent, t) {
    if (!parent.has(t)) return null;
    const p = [];
    for (let v = t; v !== null; v = parent.get(v)) p.push(v);
    return p.reverse();
  }

  function bfs(g, s, t) {
    const dist = new Map([[s, 0]]);
    const parent = new Map([[s, null]]);
    const queue = [s], trace = [];
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      for (const { to } of g.nbrs(u)) {
        if (!dist.has(to)) { dist.set(to, dist.get(u) + 1); parent.set(to, u); queue.push(to); }
      }
      trace.push({ node: u, dist: dist.get(u), queue: queue.slice(head) });
    }
    return { dist, parent, trace, path: t == null ? null : buildPath(parent, t) };
  }

  function componentsCount(g) {
    const seen = new Set();
    let c = 0;
    for (const s of g.ids) {
      if (seen.has(s)) continue;
      c++;
      for (const v of bfs(g, s).dist.keys()) seen.add(v);
    }
    return c;
  }

  /* ---------- 3. DFS: sikllar, kritik tugunlar (artikulyatsiya), ko'priklar ---------- */
  function dfsAnalysis(g, root) {
    const disc = new Map(), low = new Map(), parent = new Map();
    const order = [], treeEdges = [], backEdges = [], bridges = [];
    const critical = new Set();
    let time = 0;

    function visit(u, parentEdge) {
      disc.set(u, ++time); low.set(u, disc.get(u)); order.push(u);
      let children = 0;
      for (const { to: v, e } of g.nbrs(u)) {
        if (e === parentEdge) continue;
        if (!disc.has(v)) {
          children++;
          parent.set(v, u); treeEdges.push(e);
          visit(v, e);
          low.set(u, Math.min(low.get(u), low.get(v)));
          if (parent.get(u) !== null && low.get(v) >= disc.get(u)) critical.add(u);
          if (low.get(v) > disc.get(u)) bridges.push(e);
        } else if (disc.get(v) < disc.get(u)) {      // orqaga qaytuvchi qirra → sikl
          backEdges.push(e);
          low.set(u, Math.min(low.get(u), disc.get(v)));
        }
      }
      if (parent.get(u) === null && children > 1) critical.add(u);
    }

    const roots = root == null ? g.ids : [root, ...g.ids];     // ixtiyoriy boshlang'ich tugun
    for (const s of roots) if (!disc.has(s)) { parent.set(s, null); visit(s, null); }

    // Har bir orqaga qaytuvchi qirra bitta fundamental sikl beradi
    const cycles = backEdges.map((e) => {
      const [low_, high_] = disc.get(e.u) > disc.get(e.v) ? [e.v, e.u] : [e.u, e.v]; // high — chuqurroq
      const cyc = [];
      for (let x = high_; x !== low_; x = parent.get(x)) cyc.push(x);
      cyc.push(low_);
      return cyc.reverse();
    });
    return { disc, low, parent, order, treeEdges, backEdges, bridges, critical, cycles };
  }

  /* ---------- 4. Qoplovchi daraxt: Kruskal + DSU ---------- */
  class DSU {
    constructor(items) {
      this.p = new Map(items.map((x) => [x, x]));
      this.r = new Map(items.map((x) => [x, 0]));
    }
    find(x) {
      while (this.p.get(x) !== x) { this.p.set(x, this.p.get(this.p.get(x))); x = this.p.get(x); }
      return x;
    }
    union(a, b) {
      let x = this.find(a), y = this.find(b);
      if (x === y) return false;
      if (this.r.get(x) < this.r.get(y)) [x, y] = [y, x];
      this.p.set(y, x);
      if (this.r.get(x) === this.r.get(y)) this.r.set(x, this.r.get(x) + 1);
      return true;
    }
  }

  function kruskal(g, weight) {
    const w = weight || ((e) => e.km);
    const sorted = g.edges.map((e, i) => ({ e, i })).sort((a, b) => w(a.e) - w(b.e) || a.i - b.i).map((x) => x.e);
    const dsu = new DSU(g.ids);
    const tree = [], steps = [];
    let total = 0;
    for (const e of sorted) {
      const accepted = dsu.union(e.u, e.v);       // sikl hosil qilmasa — qabul
      if (accepted) { tree.push(e); total += w(e); }
      steps.push({ edge: e, accepted, total: +total.toFixed(6), size: tree.length });
    }
    return { tree, total, steps };
  }

  /* ---------- 5. Dijkstra: vaznli eng qisqa yo'l (vaqt, min) ---------- */
  function dijkstra(g, s, weight) {
    const w = weight || ((e) => e.km);
    const dist = new Map(g.ids.map((id) => [id, Infinity]));
    const parent = new Map(), parentEdge = new Map(), trace = [], done = new Set();
    dist.set(s, 0); parent.set(s, null);
    const heap = new MinHeap((a, b) => a[0] - b[0]);
    heap.push([0, s]);
    while (heap.size) {
      const [d, u] = heap.pop();
      if (done.has(u)) continue;                    // eskirgan yozuv
      done.add(u);
      trace.push({ node: u, dist: d });
      for (const { to, e } of g.nbrs(u)) {
        const nd = d + w(e);
        if (nd < dist.get(to)) { dist.set(to, nd); parent.set(to, u); parentEdge.set(to, e); heap.push([nd, to]); }
      }
    }
    return { dist, parent, parentEdge, trace };
  }

  function pathEdges(res, t) {
    const out = [];
    for (let v = t; res.parent.get(v) != null; v = res.parent.get(v)) out.push(res.parentEdge.get(v));
    return out.reverse();
  }

  const api = { Graph, MinHeap, DSU, edgeKey, degrees, bfs, componentsCount, dfsAnalysis, kruskal, dijkstra, buildPath, pathEdges };
  root.Algo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
