# ⚡ EV Graph Router — Toshkent ZES tarmog‘i

**«Diskret tuzilmalar» fani · jamoaviy amaliy loyiha №10 · M15 (graflar nazariyasi)**
Elektromobil haydovchisi uchun eng yaxshi zaryad stansiyasini graf algoritmlari yordamida tanlovchi interaktiv veb-ilova.

> Toza JavaScript, **tayyor graf kutubxonasiz**. Serversiz: brauzerda `index.html` ni ochish kifoya.
> 🇷🇺 Русская версия: [README.ru.md](README.ru.md)

| | |
|---|---|
| **Muammo** | Eng yaqin stansiya doim ham eng yaxshisi emas: yo‘l tirband, portlar band, sovuqda zaryad tez tugaydi |
| **Yechim** | Tarmoqni graf sifatida modellashtirish va BFS, DFS, Kruskal, Dijkstra algoritmlarini qo‘llash |
| **Natija** | Xaritada tugunlar, qirralar, qadamma-qadam animatsiya va «eng yaxshi stansiya» tavsiyasi |

![Aqlli tanlov](docs/smart.png)

---

## 1. O‘qituvchi uchun

### 1.1. Uslubiy qo‘llanmaga moslik (10-loyiha: «Tarmoq marshrutizatori»)

| Qo‘llanmadagi talab | Loyihada qayerda bajarilgan |
|---|---|
| Shahar bekatlarini graf ko‘rinishida kiritish | `data.js`: 15 tugun (6 chorraha, 9 stansiya), 22 qirra; xaritada SVG ko‘rinishida |
| Tugunlar darajasini (degree) hisoblash | `graph.js → degrees`; «Darajalar» yorlig‘i, qo‘shnilik matritsasi; tekshiruv Σdeg = 2\|E\| = 44 |
| **BFS** orqali eng qisqa marshrut | `graph.js → bfs`; «BFS yo‘l» yorlig‘i (qadamma-qadam navbat) |
| **DFS** orqali sikllar va kritik tugunlar | `graph.js → dfsAnalysis` (Tarjan low-link); 8 sikl, 2 kritik tugun, 2 ko‘prik |
| **Qoplovchi daraxt** (minimal kabel, sikl yo‘q) | `graph.js → kruskal` + `DSU`; 14 qirra, jami 61,1 km |
| Interaktiv xarita ilovasi | `index.html` + `app.js`: tugunni bosish, animatsiya, UZ/RU |
| Tayyor kutubxonalarsiz asosiy algoritm | barcha algoritmlar qo‘lda (shu jumladan `MinHeap`, `DSU`) |
| Chegaraviy holatlar, README, hisobot | `tests.js` (20 test) va shu README |

### 1.2. Fan mavzulariga moslik (silabus)

| Modul / mavzu | Loyihada |
|---|---|
| **M15** Graflar: tugun, qirra, yo‘l, sikl, daraja, BFS, DFS, qoplovchi daraxt | loyihaning asosi |
| **M14** Binar munosabatlar, munosabat matritsasi | qo‘shnilik matritsasi A — «u va v orasida yo‘l bor» munosabatining matritsasi (simmetrik, diagonal nollar → irrefleksiv); bog‘langan komponentalar — ekvivalentlik sinflari |
| **M8** To‘plamlar, quvvat | G = (V, E), E ⊆ V × V, \|V\| = 15, \|E\| = 22; qoplovchi daraxt T ⊆ E |
| **M4** Isbotlash usullari | Σdeg = 2\|E\| (to‘g‘ridan-to‘g‘ri isbot); \|T\| = \|V\| − 1 (induksiya); **qarshi misol**: BFS har doim eng tez yo‘lni bermaydi (BFS ≠ Dijkstra) |
| **M9–M10** Algoritmlar murakkabligi, Big-O | har bir algoritm uchun O(·) — 4-bo‘limdagi jadval |
| **M13** Rekursiya | `dfsAnalysis` ichidagi rekursiv `visit` (tayanch holat + rekursiv chaqiruv) |
| **M1–M3** Mantiq | stansiya holati — mantiqiy shart: «Ideal» ⇔ (bo‘sh port bor) ∧ (kelganda zaryad ≥ 10%) |

**Ishlatilmagan** (halol ro‘yxat): yo‘naltirilgan graflar, izomorfizm, ikkilik daraxtlar, Uorshall algoritmi, modulli arifmetika/RSA.

### 1.3. Baholash mezonlari bo‘yicha (jamoa rollari)

| Rol (ball) | Nima topshirilgan |
|---|---|
| Matematik-tahlilchi (30) | 3-bo‘limdagi matematik model, formulalar va misollar |
| Algoritm dasturchisi (30) | `graph.js`, `ev.js`: BFS, DFS, Kruskal+DSU, Dijkstra+MinHeap, murakkablik izohlari |
| UI / vizualizator (20) | `index.html`, `style.css`, `app.js`: SVG xarita, animatsiya, 2 til |
| Tester va kotib (20) | `tests.js`, shu README, taqdimot |

### 1.4. Tekshirish uchun 3 daqiqa

1. `index.html` ni brauzerda oching → yorliqlarni birma-bir bosing, **«▶ Ijro»** tugmasi animatsiyani boshlaydi.
2. Xaritada chorrahani (kulrang) bosing — boshlang‘ich nuqta, stansiyani (yashil/qizil) bosing — maqsad.
3. Terminalda `node tests.js` → «Hammasi o‘tdi: 20 ta test».

---

## 2. Talabalar uchun

### 2.1. Ishga tushirish

**Eng oddiy yo‘l:** papkani arxivdan oching (*Extract all*) va `index.html` ni ikki marta bosing (Chrome yoki Edge).

**Lokal server** (ixtiyoriy): papkada `python -m http.server 8000` → `http://localhost:8000`.

**Testlar** (Node.js kerak): `node tests.js`.

### 2.2. Ilovadan foydalanish

| Element | Vazifasi |
|---|---|
| Elektromobil / Zaryad / Harorat | zaryad zaxirasini hisoblaydi: R = batareya·(zaryad − 5%) / (sarf · ob-havo koeff.) |
| 🎲 Tasodifiy holat | yo‘llardagi tirbandlikni va stansiyalar bandligini qayta yaratadi |
| Chorraha / stansiya bosish | boshlang‘ich nuqta / maqsad |
| **Darajalar** | har bir tugunning darajasi, Σdeg = 2\|E\| tekshiruvi |
| **BFS yo‘l** | ko‘k — eng kam qadamli yo‘l (BFS), to‘q sariq nuqtali — eng tez yo‘l (Dijkstra) |
| **DFS: sikl va kritik** | to‘q sariq uzuq — sikl beruvchi qirra; qizil — ko‘prik; qizil halqa — kritik tugun |
| **Qoplovchi daraxt** | yashil — Kruskal qabul qilgan qirra; qizil uzuq — rad etilgan (sikl hosil qilardi) |
| **Aqlli tanlov** | Dijkstra + zaryad cheklovi + kutish → eng yaxshi stansiya |
| ◀ ▶ va slayder | animatsiyani qadamma-qadam ko‘rish |

![BFS](docs/bfs.png)
![DFS](docs/dfs.png)
![Qoplovchi daraxt](docs/mst.png)

### 2.3. Internetga joylash (Vercel, bepul)

1. github.com da yangi repozitoriy yarating, **barcha fayllarni** yuklang (`index.html` ildizda bo‘lsin).
2. vercel.com → GitHub orqali kiring → *Add New → Project* → repozitoriyni tanlang.
3. Framework: **Other**, boshqa sozlamalar o‘zgarmaydi → *Deploy*. Bir daqiqada `nom.vercel.app` havolasi paydo bo‘ladi.

### 2.4. Loyihani o‘zgartirish

- **Yangi stansiya/chorraha:** `data.js` dagi `nodes` ga qator qo‘shing (`id`, `name`, `kind`, `x`, `y`), `links` ga qirra qo‘shing. Masofa avtomatik hisoblanadi. Keyin `node tests.js` ni ishga tushiring — endi `|V|` va `|E|` testlari o‘zgaradi, ularni yangilang.
- **Yangi avtomobil:** `data.js → cars` ga `{ id, name, kwh, cons }` qo‘shing (sig‘im va sarfni pasportdan oling).
- **Haqiqiy ma’lumotlarga o‘tish:** `nodes` ni haqiqiy koordinatalar bilan almashtiring; vaqt uchun real tirbandlik ma’lumoti API orqali olinishi kerak (hozir tasodifiy).

### 2.5. Himoyaga tayyorgarlik

| Savol | Javob |
|---|---|
| Nega BFS yetmaydi, Dijkstra kerakmi? | BFS barcha qirralarni teng deb hisoblaydi (eng kam *qadam*). Bizda qirralarning vazni bor (vaqt, tirbandlik), shuning uchun eng kam *vaqt* uchun Dijkstra kerak. Ilovada ikkalasi farq qiladigan holat bor. |
| Kritik tugun nima? | Olib tashlansa graf uzilib qoladigan tugun (Aeroport: Bektemir ajralib qoladi). DFS da `low(v) ≥ disc(u)` sharti bilan topiladi. |
| Nega qoplovchi daraxtda V − 1 qirra? | Kam bo‘lsa graf bog‘lanmaydi, ko‘p bo‘lsa sikl paydo bo‘ladi. Induksiya bilan isbotlanadi. |
| Sikllar soni nega 8? | μ = \|E\| − \|V\| + C = 22 − 15 + 1 = 8; DFS dagi har bir orqaga qaytuvchi qirra bitta mustaqil sikl beradi. |
| Kod to‘g‘riligini qanday tekshirdingiz? | `tests.js`: Kruskal natijasi Prim bilan, Dijkstra Bellman–Ford bilan 50 ta tasodifiy holatda solishtirilgan. |
| Ma’lumotlar haqiqiymi? | Yo‘q: joylashuvlar sxematik, band/bo‘sh holat va tezlik tasodifiy. Maqsad — algoritmlarni ko‘rsatish. |

---

## 3. Matematik model

Tarmoq — bog‘langan oddiy yo‘naltirilmagan graf **G = (V, E)**.
Har bir qirra e ikki vaznga ega: `km(e)` va `min(e) = km(e) / tezlik(e) · 60`.

| Tushuncha | Formula | Bizda |
|---|---|---|
| Qo‘l siqish lemmasi | Σ deg(v) = 2·\|E\| | 44 = 2·22. Amir Temur: deg = 5 |
| Mustaqil sikllar soni | μ = \|E\| − \|V\| + C | 22 − 15 + 1 = **8** |
| Qoplovchi daraxt | \|T\| = \|V\| − 1 | **14** qirra, 61,1 km |
| Kritik tugun | u kritik ⇔ ∃ bola v: low(v) ≥ disc(u); ildiz uchun ≥ 2 bola | Aeroport, Yakkasaroy |
| Ko‘prik | (u,v) ko‘prik ⇔ low(v) > disc(u) | Aeroport–Bektemir, Yakkasaroy–Sergeli |
| Zaryad zaxirasi | R = kWh·(zaryad − 5)/100 / (sarf·k) · 100 | Song Plus, 40%, 20 °C → 156,8 km |
| Kelgandagi zaryad | zaryad − km·sarf·k/100/kWh·100 | Mirobod: 40 − 4,6·16/71,7 = 39,0% |
| Stansiya narxi | cost = yo‘l vaqti + kutish | Mirobod: 6,9 + 3,1 = 10,0 (eng yaxshisi) |

Kutish: band stansiyada `kutish = clamp(40 − (sessiya + yo‘l vaqti), 3, 40)` daqiqa. Sessiya uzoq bo‘lsa, stansiya tez bo‘shaydi.
Yetib borib bo‘lmaydi, agar kelganda zaryad < 5%.

## 4. Algoritmlar va murakkabligi

| Algoritm | Funksiya | Murakkablik | Vazifa |
|---|---|---|---|
| Daraja | `degrees` | O(V + E) | Σdeg = 2\|E\| tekshiruvi |
| **BFS** | `bfs` | O(V + E) | eng kam qadamli yo‘l |
| **DFS** + Tarjan | `dfsAnalysis` | O(V + E) | sikllar, kritik tugunlar, ko‘priklar |
| **Kruskal** + DSU | `kruskal` | O(E log E) | qoplovchi daraxt (minimal km) |
| **Dijkstra** + MinHeap | `dijkstra` | O((V + E) log V) | eng tez yo‘l (vaqt) |

BFS ning asosiy qismi (`graph.js`):

```js
const queue = [s]; let head = 0;
while (head < queue.length) {
  const u = queue[head++];
  for (const { to } of g.nbrs(u))
    if (!dist.has(to)) { dist.set(to, dist.get(u) + 1); parent.set(to, u); queue.push(to); }
}
```

## 5. Testlar (`node tests.js`, 20 ta)

Uslubiy qo‘llanmadagi A–E grafi (\|V\| = 5, \|E\| = 6, A→B→D→E) · bitta tugun · ulanmagan graf · daraxt (sikl yo‘q, har qirra ko‘prik) · parallel qirralar · Σdeg = 2\|E\| · μ = E − V + C · **Kruskal = Prim** · **Dijkstra = Bellman–Ford** (50 holat) · zaryad ≤ 5% bo‘lsa zaxira 0 · sovuqda zaxira kamayadi.

## 6. Cheklovlar

- Xarita sxematik; joylashuvlar taxminiy, real baza yo‘q.
- Band/bo‘sh holat va tirbandlik tasodifiy (seed bo‘yicha takrorlanadi).
- Avtomobil parametrlari taxminiy — pasportdan tekshiring.
- Real mahsulot uchun stansiya operatorlari bilan ma’lumot almashish kelishuvi va xarita API (tirbandlik bilan) kerak.

## 7. Fayllar

```
index.html, style.css   sahifa va dizayn
graph.js                graf algoritmlari: BFS, DFS, Kruskal, Dijkstra
ev.js                   elektromobil modeli va tavsiya
data.js                 tarmoq ma’lumotlari
app.js                  interfeys va animatsiya
tests.js                avtomatik testlar
docs/                   skrinshotlar
```

## 8. Jamoa

| Rol | Ism familiya |
|---|---|
| Matematik-tahlilchi | Murodalieva Ziyoda  |
| Algoritm dasturchisi | Quvondiqov Valijon |
| UI / vizualizator | Quvondiqov Valijon |
| Tester va kotib | Shohjaxon Jabbarov |

Taqdimot: «BFS va graflar: EV Graph Router» (10 slayd).
