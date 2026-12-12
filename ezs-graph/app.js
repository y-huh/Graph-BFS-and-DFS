/* app.js — interfeys: SVG xarita, animatsiya, natijalar. Algoritmlar graph.js / ev.js da. */
(function () {
  'use strict';
  const { nodes, edges: EDGES, cars, byId, W, H } = DATA;
  const $ = (s) => document.querySelector(s);

  /* ============ Tillar ============ */
  const I18N = {
    uz: {
      sub: 'Diskret tuzilmalar · M15 · Graflar: BFS, DFS, qoplovchi daraxt va Dijkstra asosida elektromobil uchun zaryad stansiyasini tanlash',
      random: '🎲 Tasodifiy holat', lg_free: 'Bo‘sh port bor', lg_soon: 'Tez orada bo‘shaydi', lg_busy: 'Band', lg_junc: 'Chorraha',
      hint: 'Chorrahani bosing — boshlang‘ich nuqta, stansiyani bosing — maqsad',
      matrix: 'Qo‘shnilik matritsasi A (|V|×|V|) va tugun darajalari',
      car: 'Elektromobil', soc: 'Zaryad', temp: 'Havo harorati', start: 'Boshlang‘ich (chorraha)', target: 'Maqsad (stansiya)',
      play: '▶ Ijro', pause: '⏸ To‘xtatish',
      foot: 'O‘quv loyihasi · «Diskret tuzilmalar» fani · Joylashuvlar sxematik, holatlar tasodifiy (real baza emas)',
      tab_deg: 'Darajalar', tab_bfs: 'BFS yo‘l', tab_dfs: 'DFS: sikl va kritik', tab_mst: 'Qoplovchi daraxt', tab_smart: 'Aqlli tanlov',
      v: 'Tugunlar |V|', e: 'Qirralar |E|', c: 'Komponentalar',
      range: 'Zaxira ≈ <b>{r} km</b> (5% bufer, ob-havo koeff. ×{k})',
      deg_title: 'Tugun darajalari', deg_note: 'deg(v) = 1 bo‘lgan tugun «boshi berk»: unga faqat bitta yo‘l olib boradi — u ustidagi tugun kritik bo‘lishi mumkin.',
      bfs_title: 'BFS — qirralar soni bo‘yicha eng qisqa yo‘l', bfs_step: '<b>{i}-qadam:</b> {name} (masofa {d}). Navbat: {q}', empty: 'bo‘sh',
      bfs_a: '<b>BFS</b> (eng kam qadam): {path} — {steps} qadam, {km} km, {min} min',
      bfs_b: '<b>Dijkstra</b> (eng kam vaqt): {path} — {steps} qadam, {km} km, {min} min',
      bfs_same: '✓ Ikkala yo‘l bir xil.', bfs_diff: '⚠ Yo‘llar farq qiladi: eng qisqa (qadam) ≠ eng tez (vaqt, tirbandlik).', bfs_none: 'Yo‘l topilmadi.',
      dfs_title: 'DFS — sikllar va kritik tugunlar', dfs_step: '<b>{i}-qadam:</b> {name} kashf etildi (disc = {d})',
      dfs_final: '<b>Sikllar:</b> {c} ta = E − V + C = {e} − {v} + {k}. <b>Kritik tugunlar:</b> {crit}. <b>Ko‘priklar:</b> {b}.',
      cycles: 'Fundamental sikllar', crit: 'Kritik tugunlar (olib tashlansa graf uzilib qoladi)', none: 'yo‘q',
      mst_title: 'Qoplovchi daraxt (Kruskal) — barcha nuqtalarni minimal yo‘l bilan siklsiz bog‘lash',
      mst_ok: '<b>{a}–{b}</b> ({km} km): qabul ✓', mst_rej: '<b>{a}–{b}</b> ({km} km): rad ✗ — sikl hosil bo‘ladi', mst_sum: 'Jami: <b>{t} km</b>, qirralar: {k} / V−1 = {n}',
      smart_title: 'Aqlli tanlov: Dijkstra + zaryad cheklovi', smart_step: '<b>{i}-qadam:</b> {name} — {m} min',
      smart_formula: 'narx = yo‘l vaqti (Dijkstra, tirbandlik bilan) + kutish\nshart: kelganda zaryad ≥ 5%',
      ideal: 'Ideal', soon: 'Tez orada bo‘shaydi', edge: 'Chegarada', busy: 'Band — navbat', unreach: 'Yetib bo‘lmaydi',
      row: '{km} km · {min} min · kelganda {arr}% · kutish {w} min · bo‘sh port {f}/{p}',
      none_ok: 'Hech bir stansiyaga yetib bo‘lmaydi — zaryadni oshiring.', best: 'Eng yaxshi', unreach_list: 'Zaxiradan tashqarida',
      tip_station: 'bo‘sh {f}/{p}, sessiya {s} min',
    },
    ru: {
      sub: 'Дискретные структуры · M15 · Графы: BFS, DFS, остовное дерево и Дейкстра для выбора зарядной станции электромобиля',
      random: '🎲 Случайное состояние', lg_free: 'Есть свободный порт', lg_soon: 'Скоро освободится', lg_busy: 'Занято', lg_junc: 'Перекрёсток',
      hint: 'Клик по перекрёстку — старт, по станции — цель',
      matrix: 'Матрица смежности A (|V|×|V|) и степени вершин',
      car: 'Электромобиль', soc: 'Заряд', temp: 'Температура', start: 'Старт (перекрёсток)', target: 'Цель (станция)',
      play: '▶ Пуск', pause: '⏸ Пауза',
      foot: 'Учебный проект · «Дискретные структуры» · Расположение схематично, состояния случайны (не реальная база)',
      tab_deg: 'Степени', tab_bfs: 'BFS путь', tab_dfs: 'DFS: циклы и критич.', tab_mst: 'Остовное дерево', tab_smart: 'Умный выбор',
      v: 'Вершины |V|', e: 'Рёбра |E|', c: 'Компоненты',
      range: 'Запас хода ≈ <b>{r} км</b> (буфер 5%, коэфф. погоды ×{k})',
      deg_title: 'Степени вершин', deg_note: 'Вершина со степенью 1 — «тупик»: к ней ведёт одна дорога, и сосед может оказаться критическим.',
      bfs_title: 'BFS — кратчайший путь по числу рёбер', bfs_step: '<b>Шаг {i}:</b> {name} (расстояние {d}). Очередь: {q}', empty: 'пуста',
      bfs_a: '<b>BFS</b> (меньше шагов): {path} — {steps} шаг., {km} км, {min} мин',
      bfs_b: '<b>Дейкстра</b> (меньше времени): {path} — {steps} шаг., {km} км, {min} мин',
      bfs_same: '✓ Пути совпадают.', bfs_diff: '⚠ Пути различаются: кратчайший по шагам ≠ быстрейший по времени (пробки).', bfs_none: 'Путь не найден.',
      dfs_title: 'DFS — циклы и критические вершины', dfs_step: '<b>Шаг {i}:</b> открыта {name} (disc = {d})',
      dfs_final: '<b>Циклов:</b> {c} = E − V + C = {e} − {v} + {k}. <b>Критические вершины:</b> {crit}. <b>Мосты:</b> {b}.',
      cycles: 'Фундаментальные циклы', crit: 'Критические вершины (без них граф распадается)', none: 'нет',
      mst_title: 'Остовное дерево (Краскал) — соединить все точки минимумом дорог без циклов',
      mst_ok: '<b>{a}–{b}</b> ({km} км): принято ✓', mst_rej: '<b>{a}–{b}</b> ({km} км): отклонено ✗ — образует цикл', mst_sum: 'Итого: <b>{t} км</b>, рёбер: {k} / V−1 = {n}',
      smart_title: 'Умный выбор: Дейкстра + ограничение по заряду', smart_step: '<b>Шаг {i}:</b> {name} — {m} мин',
      smart_formula: 'стоимость = время в пути (Дейкстра, с пробками) + ожидание\nусловие: заряд по прибытии ≥ 5%',
      ideal: 'Идеально', soon: 'Скоро освободится', edge: 'На грани', busy: 'Занято — очередь', unreach: 'Не доедем',
      row: '{km} км · {min} мин · приедете с {arr}% · ожидание {w} мин · свободно {f}/{p}',
      none_ok: 'Ни до одной станции не доехать — увеличьте заряд.', best: 'Лучшая', unreach_list: 'За пределами запаса хода',
      tip_station: 'свободно {f}/{p}, сессия {s} мин',
    },
  };
  const TABS = ['deg', 'bfs', 'dfs', 'mst', 'smart'];

  /* ============ Holat ============ */
  const S = { lang: 'uz', seed: 7, tab: 'bfs', start: 'J1', target: 'S5', carId: 'song', soc: 0, temp: 20, frame: 0, timer: null };
  let g, ST, edgeByKey, frames = [];

  try { const l = localStorage.getItem('ezs-lang'); if (l === 'uz' || l === 'ru') S.lang = l; } catch (e) { /* ixtiyoriy */ }

  const t = (k, v) => {
    let s = (I18N[S.lang][k] != null ? I18N[S.lang][k] : k);
    if (v) for (const key in v) s = s.split('{' + key + '}').join(v[key]);
    return s;
  };
  const nm = (id) => byId[id].name;
  const car = () => cars.find((c) => c.id === S.carId);
  const fmt = (x, d) => (+x).toFixed(d == null ? 1 : d);

  function reseed(seed, keepSoc) {
    S.seed = seed;
    ST = EV.randomState(seed);
    if (!keepSoc) S.soc = ST.soc;
    g = EV.buildGraph(ST.speeds);
    edgeByKey = new Map(g.edges.map((e) => [e.key, e]));
  }

  const stClass = (id) => { const s = ST.status[id]; return s.free > 0 ? 'free' : s.elapsed >= 35 ? 'soon' : 'busy'; };
  const pathEdgesOf = (path) => { const out = []; for (let i = 1; i < path.length; i++) out.push(edgeByKey.get(Algo.edgeKey(path[i - 1], path[i]))); return out; };
  const sumOf = (edges, k) => edges.reduce((s, e) => s + e[k], 0);
  const pathStr = (p) => p.map(nm).join(' → ');

  /* ============ Kadrlar (animatsiya) ============ */
  const frame = (o) => Object.assign({ visited: [], cur: null, labels: {}, edges: {}, crit: [], unreach: [], target: [], text: '' }, o);

  function framesDeg() {
    const d = Algo.degrees(g);
    const labels = {}; d.deg.forEach((v, k) => (labels[k] = v));
    return [frame({ labels, visited: g.ids })];
  }

  function framesBFS() {
    const r = Algo.bfs(g, S.start, S.target);
    const out = [], visited = [], tree = {}, labels = {};
    r.trace.forEach((s, i) => {
      visited.push(s.node); labels[s.node] = s.dist;
      const p = r.parent.get(s.node);
      if (p) tree[Algo.edgeKey(p, s.node)] = 'tree';
      out.push(frame({
        visited: visited.slice(), cur: s.node, labels: Object.assign({}, labels), edges: Object.assign({}, tree),
        text: t('bfs_step', { i: i + 1, name: nm(s.node), d: s.dist, q: s.queue.length ? s.queue.map(nm).join(', ') : t('empty') }),
      }));
    });
    // yakuniy kadr: BFS yo'li va Dijkstra yo'li
    const dj = Algo.dijkstra(g, S.start, (e) => e.min);
    const pb = r.path, pd = Algo.buildPath(dj.parent, S.target);
    const ec = Object.assign({}, tree);
    let text = t('bfs_none');
    if (pb && pd) {
      const eb = pathEdgesOf(pb), ed = pathEdgesOf(pd);
      Object.keys(ec).forEach((k) => delete ec[k]);
      ed.forEach((e) => (ec[e.key] = 'alt'));
      eb.forEach((e) => (ec[e.key] = 'path'));
      const same = pb.join() === pd.join();
      text = t('bfs_a', { path: pathStr(pb), steps: eb.length, km: fmt(sumOf(eb, 'km')), min: fmt(sumOf(eb, 'min'), 0) }) + '<br>' +
        t('bfs_b', { path: pathStr(pd), steps: ed.length, km: fmt(sumOf(ed, 'km')), min: fmt(sumOf(ed, 'min'), 0) }) + '<br>' +
        (same ? t('bfs_same') : t('bfs_diff'));
    }
    out.push(frame({ visited: visited.slice(), labels: Object.assign({}, labels), edges: ec, target: [S.target], text }));
    return out;
  }

  function framesDFS() {
    const a = Algo.dfsAnalysis(g, S.start);
    const out = [], visited = [], labels = {}, tree = {};
    const treeSet = new Map(a.treeEdges.map((e) => [e.key, e]));
    a.order.forEach((id, i) => {
      visited.push(id); labels[id] = a.disc.get(id);
      const p = a.parent.get(id);
      if (p) tree[Algo.edgeKey(p, id)] = 'tree';
      out.push(frame({
        visited: visited.slice(), cur: id, labels: Object.assign({}, labels), edges: Object.assign({}, tree),
        text: t('dfs_step', { i: i + 1, name: nm(id), d: a.disc.get(id) }),
      }));
    });
    const ec = {};
    treeSet.forEach((e, k) => (ec[k] = 'tree'));
    a.backEdges.forEach((e) => (ec[e.key] = 'back'));
    a.bridges.forEach((e) => (ec[e.key] = 'bridge'));
    const crit = [...a.critical];
    out.push(frame({
      visited: visited.slice(), labels: Object.assign({}, labels), edges: ec, crit,
      text: t('dfs_final', {
        c: a.cycles.length, e: g.E, v: g.V, k: Algo.componentsCount(g),
        crit: crit.length ? crit.map(nm).join(', ') : t('none'), b: a.bridges.length ? a.bridges.map((e) => nm(e.u) + '–' + nm(e.v)).join(', ') : t('none'),
      }),
    }));
    out.analysis = a;
    return out;
  }

  function framesMST() {
    const k = Algo.kruskal(g, (e) => e.km);
    const out = [], ec = {};
    k.steps.forEach((s, i) => {
      ec[s.edge.key] = s.accepted ? 'mst' : 'rej';
      const view = Object.assign({}, ec); view[s.edge.key] = 'cur';
      out.push(frame({
        edges: view, visited: [],
        text: t(s.accepted ? 'mst_ok' : 'mst_rej', { a: nm(s.edge.u), b: nm(s.edge.v), km: s.edge.km }) + '<br>' +
          t('mst_sum', { t: fmt(s.total), k: s.size, n: g.V - 1 }),
      }));
    });
    const fin = Object.assign({}, ec);
    out.push(frame({ edges: fin, text: t('mst_sum', { t: fmt(k.total), k: k.tree.length, n: g.V - 1 }) }));
    out.mst = k;
    return out;
  }

  let REC = null;
  function framesSmart() {
    REC = EV.recommend(g, S.start, car(), S.soc, S.temp, ST.status);
    const out = [], visited = [], labels = {}, tree = {};
    const unreach = REC.bad.map((r) => r.id);
    REC.res.trace.forEach((s, i) => {
      visited.push(s.node); labels[s.node] = fmt(s.dist, 0) + '′';
      const pe = REC.res.parentEdge.get(s.node);
      if (pe) tree[pe.key] = 'tree';
      out.push(frame({
        visited: visited.slice(), cur: s.node, labels: Object.assign({}, labels), edges: Object.assign({}, tree), unreach,
        text: t('smart_step', { i: i + 1, name: nm(s.node), m: fmt(s.dist, 0) }),
      }));
    });
    const ec = {};
    let text = t('none_ok'), target = [];
    if (REC.ok.length) {
      const b = REC.ok[0];
      b.path.forEach((e) => (ec[e.key] = 'path'));
      target = [b.id];
      text = '<b>' + t('best') + ':</b> ' + nm(b.id) + ' — ' + t('row', rowVars(b));
    }
    out.push(frame({ visited: visited.slice(), labels: Object.assign({}, labels), edges: ec, unreach, target, text }));
    return out;
  }

  const rowVars = (r) => ({ km: fmt(r.km), min: fmt(r.eta, 0), arr: fmt(r.arr, 0), w: fmt(r.wait, 0), f: r.status.free, p: r.status.ports });

  /* ============ Natija paneli (HTML) ============ */
  const stats = () => `<div class="stats"><div><b>${g.V}</b><small>${t('v')}</small></div><div><b>${g.E}</b><small>${t('e')}</small></div><div><b>${Algo.componentsCount(g)}</b><small>${t('c')}</small></div></div>`;

  function resultHTML() {
    const step = '<div class="step" id="stepText"></div>';
    if (S.tab === 'deg') {
      const d = Algo.degrees(g);
      const chips = [...d.deg.entries()].sort((a, b) => b[1] - a[1]).map(([id, v]) => `<span class="chip">${nm(id)} · <b>${v}</b></span>`).join('');
      return `<h2>${t('deg_title')}</h2>${stats()}
        <div class="formula">Σ deg(v) = 2|E|  →  ${d.sum} = 2·${g.E} ${d.handshakeOk ? '✓' : '✗'}</div>
        <div class="chips">${chips}</div><p class="cx">${t('deg_note')}</p><p class="cx">O(V + E)</p>`;
    }
    if (S.tab === 'bfs') {
      return `<h2>${t('bfs_title')}</h2>${stats()}
        <div class="formula">BFS(${nm(S.start)} → ${nm(S.target)})\nd(v) = d(u) + 1</div>${step}<p class="cx">O(V + E)</p>`;
    }
    if (S.tab === 'dfs') {
      const a = frames.analysis;
      const cyc = a.cycles.map((c) => `<span class="chip">${c.map(nm).join('→')}→${nm(c[0])}</span>`).join('');
      const crit = [...a.critical].map((id) => `<span class="chip crit">${nm(id)}</span>`).join('') || `<span class="chip">${t('none')}</span>`;
      return `<h2>${t('dfs_title')}</h2>${stats()}
        <div class="formula">low(u) = min( disc(u), disc(w) [orqaga qirra], low(v) [bola] )\ncritical(u): low(v) ≥ disc(u)</div>${step}
        <b style="font-size:13px">${t('crit')}</b><div class="chips">${crit}</div>
        <b style="font-size:13px;display:block;margin-top:8px">${t('cycles')} (${a.cycles.length})</b><div class="chips">${cyc}</div><p class="cx">O(V + E)</p>`;
    }
    if (S.tab === 'mst') {
      return `<h2>${t('mst_title')}</h2>${stats()}
        <div class="formula">|T| = |V| − 1 = ${g.V - 1}\nKruskal: qirralarni og‘irlik bo‘yicha tartiblash, DSU bilan sikl tekshirish</div>${step}<p class="cx">O(E log E)</p>`;
    }
    // smart
    const rows = REC.ok.slice(0, 4).map((r, i) => `<li class="${i === 0 ? 'best' : ''}"><b>${i + 1}. ${nm(r.id)}</b><span class="badge ${r.label === 'edge' || r.label === 'busy' ? r.label : r.label}">${t(r.label)}</span><small>${t('row', rowVars(r))}</small></li>`).join('');
    const bad = REC.bad.map((r) => `<span class="chip">${nm(r.id)}</span>`).join('');
    return `<h2>${t('smart_title')}</h2>
      <div class="formula">${t('smart_formula')}</div>${step}
      ${rows ? `<ul class="list">${rows}</ul>` : `<p>${t('none_ok')}</p>`}
      ${bad ? `<b style="font-size:13px;display:block;margin-top:8px">${t('unreach_list')}</b><div class="chips">${bad}</div>` : ''}
      <p class="cx">O((V + E) log V)</p>`;
  }

  /* ============ SVG ============ */
  function drawMap() {
    const f = frames[Math.min(S.frame, frames.length - 1)];
    const vis = new Set(f.visited), crit = new Set(f.crit), unr = new Set(f.unreach), tgt = new Set(f.target);
    let svg = `<path class="bg-water" d="M0 400 C200 340 330 430 520 385 S 800 300 1000 345"/>
      <ellipse class="bg-ring" cx="500" cy="320" rx="410" ry="255"/>
      <text class="bg-label" x="60" y="60">Toshkent</text>`;
    for (const e of g.edges) {
      const a = byId[e.u], b = byId[e.v], cls = f.edges[e.key] || '';
      svg += `<line class="edge ${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    }
    for (const e of g.edges) {
      const a = byId[e.u], b = byId[e.v];
      svg += `<text class="ew" x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 + 4}">${e.km}</text>`;
    }
    for (const n of nodes) {
      const isSt = n.kind === 'station', r = isSt ? 14 : 9;
      const cls = [n.kind, isSt ? stClass(n.id) : '', vis.has(n.id) ? 'visited' : '', f.cur === n.id ? 'cur' : '', crit.has(n.id) ? 'crit' : '', unr.has(n.id) ? 'unreach' : '', tgt.has(n.id) ? 'target' : ''].join(' ');
      const tip = isSt ? `<title>${n.name} — ${t('tip_station', { f: ST.status[n.id].free, p: ST.status[n.id].ports, s: ST.status[n.id].elapsed })}</title>` : `<title>${n.name}</title>`;
      svg += `<g class="node ${cls}" data-id="${n.id}">${tip}<circle class="ring" cx="${n.x}" cy="${n.y}" r="${r + 6}"/><circle class="base" cx="${n.x}" cy="${n.y}" r="${r}"/>`;
      if (isSt) svg += `<path class="bolt" transform="translate(${n.x - 6},${n.y - 8}) scale(.9)" d="M7 0 0 9h5l-2 7 8-10H6z"/>`;
      svg += `<text class="nl" x="${n.x}" y="${n.y + r + 17}">${n.name}</text>`;
      if (f.labels[n.id] != null) svg += `<text class="tag" x="${n.x}" y="${n.y - r - 12}">${f.labels[n.id]}</text>`;
      svg += '</g>';
    }
    const s = byId[S.start];
    svg += `<g class="car" transform="translate(${s.x - 17},${s.y - 40})" pointer-events="none">
      <rect class="body" x="0" y="8" width="34" height="13" rx="5"/><path class="body" d="M7 8 11 1h12l5 7z"/>
      <path class="win" d="M12 3h4v5h-7zM18 3h5l3 5h-8z"/><circle class="wheel" cx="8" cy="22" r="4"/><circle class="wheel" cx="26" cy="22" r="4"/></g>`;
    $('#map').innerHTML = svg;
    const st = $('#stepText'); if (st) st.innerHTML = f.text;
    $('#seek').value = S.frame;
  }

  /* ============ Boshqaruv ============ */
  function buildFrames() {
    stop();
    frames = S.tab === 'deg' ? framesDeg() : S.tab === 'bfs' ? framesBFS() : S.tab === 'dfs' ? framesDFS() : S.tab === 'mst' ? framesMST() : framesSmart();
  }

  function renderAll(keepFrame) {
    buildFrames();
    S.frame = keepFrame ? Math.min(S.frame, frames.length - 1) : frames.length - 1;
    $('#result').innerHTML = resultHTML();
    $('#seek').max = frames.length - 1;
    $('#player').classList.toggle('hidden', frames.length <= 1);
    $('#tabs').innerHTML = TABS.map((k) => `<button data-tab="${k}" class="${k === S.tab ? 'on' : ''}" role="tab">${t('tab_' + k)}</button>`).join('');
    const c = car();
    $('#socv').textContent = S.soc; $('#tempv').textContent = S.temp;
    $('#range').innerHTML = t('range', { r: fmt(EV.rangeKm(c, S.soc, S.temp), 0), k: EV.weather(S.temp) });
    $('#startv').textContent = nm(S.start); $('#targetv').textContent = nm(S.target);
    document.querySelectorAll('[data-i]').forEach((el) => (el.textContent = t(el.dataset.i)));
    $('#play').textContent = S.timer ? t('pause') : t('play');
    document.documentElement.lang = S.lang;
    document.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('on', b.dataset.lang === S.lang));
    drawMap();
  }

  function stop() { if (S.timer) { clearInterval(S.timer); S.timer = null; } const p = $('#play'); if (p) p.textContent = t('play'); }
  function play() {
    if (S.timer) return stop();
    if (S.frame >= frames.length - 1) S.frame = 0;
    drawMap(); $('#play').textContent = t('pause');
    S.timer = setInterval(() => {
      if (S.frame >= frames.length - 1) return stop();
      S.frame++; drawMap();
      if (S.frame >= frames.length - 1) stop();
    }, 650);
  }
  const go = (i) => { stop(); S.frame = Math.max(0, Math.min(i, frames.length - 1)); drawMap(); };

  function buildMatrix() {
    const ids = g.ids;
    let h = '<table class="m"><tr><th></th>' + ids.map((id) => `<th title="${nm(id)}">${id}</th>`).join('') + '<th>deg</th></tr>';
    for (const u of ids) {
      const set = new Set(g.adj.get(u).map((x) => x.to));
      h += `<tr><th title="${nm(u)}">${u}</th>` + ids.map((v) => `<td class="${set.has(v) ? 'one' : ''}">${set.has(v) ? 1 : 0}</td>`).join('') + `<th>${set.size}</th></tr>`;
    }
    $('#matrix').innerHTML = h + '</table>';
  }

  function init() {
    reseed(S.seed);
    $('#car').innerHTML = cars.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
    $('#soc').value = S.soc; $('#temp').value = S.temp;
    buildMatrix();
    renderAll(false);

    $('#car').onchange = (e) => { S.carId = e.target.value; renderAll(false); };
    $('#soc').oninput = (e) => { S.soc = +e.target.value; renderAll(false); };
    $('#temp').oninput = (e) => { S.temp = +e.target.value; renderAll(false); };
    $('#rand').onclick = () => { reseed((Date.now() & 0xffffff) | 1); $('#soc').value = S.soc; buildMatrix(); renderAll(false); };
    $('#tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { S.tab = b.dataset.tab; renderAll(false); } };
    document.querySelector('.seg').onclick = (e) => {
      const b = e.target.closest('[data-lang]'); if (!b) return;
      S.lang = b.dataset.lang; try { localStorage.setItem('ezs-lang', S.lang); } catch (x) { /* ixtiyoriy */ }
      renderAll(true);
    };
    $('#map').onclick = (e) => {
      const n = e.target.closest('.node'); if (!n) return;
      const id = n.dataset.id;
      if (byId[id].kind === 'junction') S.start = id; else S.target = id;
      renderAll(false);
    };
    $('#play').onclick = play;
    $('#prev').onclick = () => go(S.frame - 1);
    $('#next').onclick = () => go(S.frame + 1);
    $('#seek').oninput = (e) => go(+e.target.value);
  }

  init();
})();
