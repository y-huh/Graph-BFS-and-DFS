# ⚡ EV Graph Router — Toshkent ZES tarmog‘i

«Diskret tuzilmalar» fani, jamoaviy loyiha **№10: Graflar nazariyasi, BFS/DFS va qoplovchi daraxt (M15)**.
Mavzu: elektromobil haydovchisi uchun eng yaxshi zaryad stansiyasini graf algoritmlari bilan tanlash.

Hech qanday kutubxona ishlatilmagan: barcha algoritmlar `graph.js` da qo‘lda yozilgan.

## Ishga tushirish

```bash
# brauzerda to‘g‘ridan-to‘g‘ri index.html ni oching, yoki:
npx serve .            # / python3 -m http.server
node tests.js          # 20 ta avtomatik test
```

## Matematik model

Tarmoq — oddiy bog‘langan, yo‘naltirilmagan graf **G = (V, E)**:

- V — 15 tugun: 6 chorraha (J1–J6) va 9 zaryad stansiyasi (S1–S9);
- E — 22 qirra (yo‘llar); har bir qirra e uchun ikkita vazn: `km(e)` masofa va
  `min(e) = km(e) / tezlik(e) · 60` — tirbandlikni hisobga olgan vaqt;
- tezliklar va stansiyalar bandligi tasodifiy (seed bo‘yicha takrorlanadi).

| Tushuncha | Formula | Loyihada |
|---|---|---|
| Qo‘l siqish lemmasi | Σ deg(v) = 2·\|E\| | 44 = 2·22 (matritsa va «Darajalar» yorlig‘i) |
| Fundamental sikllar soni | μ = \|E\| − \|V\| + C | 22 − 15 + 1 = **8** |
| Qoplovchi daraxt | \|T\| = \|V\| − 1 | **14** qirra |
| Kritik tugun (artikulyatsiya) | u kritik ⇔ ∃ bola v: low(v) ≥ disc(u) (ildiz: ≥ 2 bola) | Aeroport, Yakkasaroy |
| Ko‘prik | (u,v) ko‘prik ⇔ low(v) > disc(u) | Aeroport–Bektemir, Yakkasaroy–Sergeli |
| Zaryad zaxirasi | R = batareya·(zaryad − 5%) / (sarf · ob-havo koeff.) | 5% — kamaytirib bo‘lmaydigan bufer |
| Stansiya narxi | cost(s) = d_vaqt(start, s) + kutish(s) | Dijkstra bilan, shart: kelganda zaryad ≥ 5% |

## Algoritmlar va murakkabligi

| Algoritm | Fayl / funksiya | Murakkablik | Nima uchun |
|---|---|---|---|
| Daraja va qo‘l siqish tekshiruvi | `degrees` | O(V + E) | Σdeg = 2\|E\| |
| BFS | `bfs` | O(V + E) | qirralar soni bo‘yicha eng qisqa yo‘l |
| DFS + Tarjan low-link | `dfsAnalysis` | O(V + E) | sikllar, kritik tugunlar, ko‘priklar |
| Kruskal + DSU (path compression, union by rank) | `kruskal`, `DSU` | O(E log E) | qoplovchi daraxt (minimal masofa) |
| Dijkstra + o‘zimiz yozgan MinHeap | `dijkstra`, `MinHeap` | O((V + E) log V) | vaqt bo‘yicha eng tez yo‘l |

**Muhim kuzatuv (himoya uchun):** BFS «eng kam qadam»ni topadi, lekin vazn (masofa, tirbandlik) hisobga olinmaydi.
Dijkstra «eng kam vaqt»ni topadi. «BFS yo‘l» yorlig‘ida ikkalasi ham ko‘rsatiladi — ba’zan yo‘llar farq qiladi.

## Rollar bo‘yicha

- **Matematik-tahlilchi** — yuqoridagi jadval + `tests.js` dagi misol (metodichkadagi A–E grafi: \|V\|=5, \|E\|=6, A→B→D→E).
- **Algoritm dasturchisi** — `graph.js`, `ev.js` (tayyor kutubxonasiz).
- **UI / vizualizator** — `index.html`, `style.css`, `app.js`: SVG xarita, qadamma-qadam animatsiya, UZ/RU.
- **Tester va kotib** — `tests.js`: chegaraviy holatlar va qarshi misollar (quyida), shu README.

## Testlar (`node tests.js`)

Namuna graf (metodichka) · bitta tugun · ulanmagan graf · daraxt (sikl yo‘q, har qirra ko‘prik) ·
parallel qirralar · Σdeg = 2\|E\| · μ = E − V + C · **Kruskal = Prim** (bir xil og‘irlik) ·
**Dijkstra = Bellman–Ford** (50 ta tasodifiy holat) · zaryad ≤ 5% bo‘lsa zaxira 0 · sovuqda zaxira kamayadi.

## Cheklovlar (halol)

- Xarita sxematik, joylashuvlar taxminiy; real bazaga ulanilmagan.
- Stansiya bandligi va tirbandlik tasodifiy generatsiya qilingan.
- Avtomobil parametrlari (sig‘im, sarf) taxminiy — pasportdan tekshiring.
- Haqiqiy mahsulot uchun: real ma’lumot manbalari (operatorlar bilan kelishuv) va API xaritalar kerak.

## Fayllar

```
index.html  style.css   — sahifa va dizayn
graph.js                — graf algoritmlari (BFS, DFS, Kruskal, Dijkstra)
ev.js                   — elektromobil modeli va tavsiya
data.js                 — tarmoq ma’lumotlari
app.js                  — interfeys va animatsiya
tests.js                — avtomatik testlar
```
