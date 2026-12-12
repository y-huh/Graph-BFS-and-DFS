/* data.js — o'quv namunasi: Toshkent ZES tarmog'i (joylashuvlar taxminiy, soxta baza emas — sxema).
 * J* — chorrahalar, S* — zaryad stansiyalari. Koordinatlar SVG (1000×620) uchun. */
(function (root) {
  'use strict';

  const nodes = [
    { id: 'J1', name: 'Amir Temur', kind: 'junction', x: 500, y: 300 },
    { id: 'J2', name: 'Chorsu',     kind: 'junction', x: 400, y: 220 },
    { id: 'J3', name: 'Beruniy',    kind: 'junction', x: 240, y: 250 },
    { id: 'J4', name: 'Oloy',       kind: 'junction', x: 380, y: 360 },
    { id: 'J5', name: 'Minor',      kind: 'junction', x: 620, y: 200 },
    { id: 'J6', name: 'Qatortol',   kind: 'junction', x: 560, y: 430 },
    { id: 'S1', name: 'Chilonzor',  kind: 'station',  x: 150, y: 360 },
    { id: 'S2', name: 'Yunusobod',  kind: 'station',  x: 700, y: 90  },
    { id: 'S3', name: 'Mirobod',    kind: 'station',  x: 650, y: 320 },
    { id: 'S4', name: 'Yakkasaroy', kind: 'station',  x: 450, y: 460 },
    { id: 'S5', name: 'Sergeli',    kind: 'station',  x: 420, y: 570 },
    { id: 'S6', name: 'Aeroport',   kind: 'station',  x: 800, y: 420 },
    { id: 'S7', name: "Mirzo Ulug'bek", kind: 'station', x: 820, y: 230 },
    { id: 'S8', name: 'Olmazor',    kind: 'station',  x: 300, y: 110 },
    { id: 'S9', name: 'Bektemir',   kind: 'station',  x: 890, y: 540 },
  ];

  const links = [
    ['J1', 'J2'], ['J1', 'J4'], ['J1', 'J5'], ['J1', 'S3'], ['J1', 'J6'],
    ['J2', 'J3'], ['J2', 'S8'], ['J2', 'J5'], ['J3', 'S1'], ['J3', 'J4'],
    ['J3', 'S8'], ['J4', 'S4'], ['J4', 'S1'], ['J5', 'S2'], ['J5', 'S7'],
    ['S2', 'S7'], ['S3', 'S7'], ['S3', 'S6'], ['J6', 'S4'], ['J6', 'S6'],
    ['S4', 'S5'], ['S6', 'S9'],
  ];

  // Avtomobillar: ÷ sig'im (kVt·soat) va o'rtacha sarf (kVt·soat/100 km) — taxminiy, pasportdan tekshiring.
  const cars = [
    { id: 'song',  name: 'BYD Song Plus EV', kwh: 71.7, cons: 16.0 },
    { id: 'yuan',  name: 'BYD Yuan Plus',    kwh: 60.5, cons: 14.5 },
    { id: 'zeekr', name: 'Zeekr 001',        kwh: 100,  cons: 17.5 },
    { id: 'tesla', name: 'Tesla Model 3',    kwh: 57.5, cons: 14.5 },
  ];

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  // Masofa: ekran pikseli → km (1 km ≈ 38 px), yo'l egri-bugriligi uchun ×1.15
  const km = (a, b) => Math.round((Math.hypot(byId[a].x - byId[b].x, byId[a].y - byId[b].y) / 38) * 1.15 * 10) / 10;
  const edges = links.map(([u, v]) => ({ u, v, km: km(u, v) }));

  const api = { nodes, edges, cars, byId, W: 1000, H: 620 };
  root.DATA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
