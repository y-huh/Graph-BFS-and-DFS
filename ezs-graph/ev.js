/* ev.js — elektromobil modeli: zaryad zaxirasi, tirbandlik, "aqlli tanlov". */
(function (root) {
  'use strict';
  const Algo = root.Algo || require('./graph.js');
  const DATA = root.DATA || require('./data.js');

  const SAFETY = 5;     // kamaytirib bo'lmaydigan zaxira, %
  const TIGHT = 10;     // kelganda <10% → "chegarada"

  const weather = (t) => (t >= 35 ? 1.15 : t >= 28 ? 1.08 : t >= 15 ? 1 : t >= 5 ? 1.1 : t >= -5 ? 1.2 : 1.3);
  const rangeKm = (car, soc, t) => (car.kwh * Math.max(soc - SAFETY, 0)) / 100 / (car.cons * weather(t)) * 100;
  const arrivalSoc = (car, soc, km, t) => soc - ((km * car.cons * weather(t)) / 100 / car.kwh) * 100;

  /* Tasodifiy, lekin takrorlanuvchi (seed) — demo uchun */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Holat: har bir qirraning tezligi (tirbandlik) va har bir stansiyaning bandligi */
  function randomState(seed) {
    const r = rng(seed);
    const speeds = {}, status = {};
    for (const e of DATA.edges) speeds[Algo.edgeKey(e.u, e.v)] = Math.round(16 + r() * 34);      // km/soat 16..50
    for (const n of DATA.nodes) {
      if (n.kind !== 'station') continue;
      const ports = 1 + Math.floor(r() * 4);
      const busyPorts = Math.floor(r() * (ports + 1));
      status[n.id] = { ports, free: ports - busyPorts, elapsed: Math.round(5 + r() * 45) };       // sessiya, min
    }
    return { speeds, status, soc: Math.round(12 + r() * 40) };
  }

  function buildGraph(speeds) {
    const g = new Algo.Graph();
    for (const n of DATA.nodes) g.addNode(n.id);
    for (const e of DATA.edges) {
      const speed = speeds[Algo.edgeKey(e.u, e.v)];
      g.addEdge(e.u, e.v, { km: e.km, speed, min: (e.km / speed) * 60 });   // vaqt = masofa / tezlik
    }
    return g;
  }

  /* Dijkstra (vaqt bo'yicha) + zaryad cheklovi + band stansiya jarimasi */
  function recommend(g, start, car, soc, temp, status) {
    const res = Algo.dijkstra(g, start, (e) => e.min);
    const rows = [];
    for (const n of DATA.nodes) {
      if (n.kind !== 'station' || !isFinite(res.dist.get(n.id))) continue;
      const edges = Algo.pathEdges(res, n.id);
      const km = edges.reduce((s, e) => s + e.km, 0);
      const eta = res.dist.get(n.id);
      const arr = arrivalSoc(car, soc, km, temp);
      const st = status[n.id];
      // band bo'lsa: sessiya 35+ daqiqa bo'lgan bo'lsa — tez orada bo'shaydi
      const wait = st.free > 0 ? 0 : Math.min(40, Math.max(3, 40 - (st.elapsed + eta)));
      let label;
      if (arr < SAFETY) label = 'unreachable';
      else if (arr < TIGHT) label = 'edge';
      else if (st.free > 0) label = 'ideal';
      else if (wait <= 10) label = 'soon';
      else label = 'busy';
      rows.push({ id: n.id, km, eta, arr, wait, cost: eta + wait, label, path: edges, status: st });
    }
    const ok = rows.filter((r) => r.label !== 'unreachable').sort((a, b) => a.cost - b.cost);
    const bad = rows.filter((r) => r.label === 'unreachable');
    return { ok, bad, res };
  }

  const api = { SAFETY, TIGHT, weather, rangeKm, arrivalSoc, rng, randomState, buildGraph, recommend };
  root.EV = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
