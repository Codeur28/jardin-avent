// =====================================================================
//  31 fleurs illustrées en SVG : dégradés, nervures, ombres, irrégularités.
//  Une fleur = des « couches » de pétales + un cœur (composants) + tige/feuilles.
// =====================================================================

// Couche de pétales : C(nombre, longueur, largeur, forme, couleur, options)
// formes : rond, pointu, fin, coeur (échancré), ondule (bord froissé), frange (dentelé)
// options : rot, angles[], base, pointe, tache:[couleur, fraction], courbe, stries, points, veines ('centre'|'fort'|false), irr
const C = (n, L, w, forme, c, o = {}) => Object.assign({ n, L, w, forme, c }, o);

const FLEURS = [
  { nom: "Rose", sens: "L'amour, la passion",
    couches: [C(5, 49, 28, "ondule", "#b3122c", { pointe: "#d8304b" }), C(5, 39, 24, "ondule", "#c81d3a", { rot: 36 })],
    coeur: [{ t: "spirale", r: 22, c: "#c41c38" }] },
  { nom: "Myosotis", sens: "« Ne m'oublie pas »",
    couches: [C(5, 30, 17, "rond", "#6fa6ee", { base: "#a9c8f5", pointe: "#8ab8f4" })],
    coeur: [{ t: "lisse", r: 8, c: "#fbfbf3" }, { t: "lisse", r: 4.5, c: "#f5c93a" }],
    bouquet: [[0, 0, 1], [-34, 16, .62, 25], [33, 10, .66, -15], [-12, -38, .5, 40], [22, -30, .45, 10]] },
  { nom: "Tournesol", sens: "L'admiration, la joie de vivre",
    sepales: { n: 16, L: 34, w: 7, rot: 11 },
    couches: [C(22, 53, 8.5, "pointu", "#eea300", { courbe: .04 }), C(22, 45, 8, "pointu", "#ffc21a", { rot: 8.2, pointe: "#ffd65c" })],
    coeur: [{ t: "graines", r: 22, c: "#3b2410", c2: "#7a5a22" }] },
  { nom: "Lavande", sens: "La sérénité, la douceur", type: "epi", c1: "#a48bdc", c2: "#6f4fb5" },
  { nom: "Marguerite", sens: "« Je t'aime un peu, beaucoup… »",
    couches: [C(20, 47, 6.2, "coeur", "#ffffff", { base: "#cfd4df", veines: "centre" }), C(18, 41, 6, "coeur", "#fdfdfb", { rot: 9, base: "#d9dce4", veines: "centre" })],
    coeur: [{ t: "graines", r: 13, c: "#d89a00", c2: "#ffd84a" }] },
  { nom: "Coquelicot", sens: "La consolation, le souvenir",
    couches: [C(4, 49, 33, "ondule", "#cf1b15", { tache: ["#1a0d10", .2] }), C(4, 43, 30, "ondule", "#e8331f", { rot: 45, tache: ["#1a0d10", .22] })],
    coeur: [{ t: "anneau", r: 13, r0: 7.5, n: 50, c: "#2a1530", taille: 1.3 }, { t: "capsule", r: 7, c: "#9aae86", c2: "#3a1f3d" }] },
  { nom: "Pivoine", sens: "Le bonheur, la prospérité",
    couches: [C(9, 51, 24, "ondule", "#f3a0bd"), C(8, 41, 21, "ondule", "#f191b3", { rot: 20 }), C(7, 31, 17, "ondule", "#ee82a8", { rot: 5 }), C(6, 21, 12, "ondule", "#e8719b", { rot: 30 }), C(5, 12, 8, "ondule", "#e0628f", { rot: 12 })] },
  { nom: "Lys", sens: "La pureté, la noblesse",
    couches: [C(3, 53, 15, "pointu", "#f290b0", { base: "#e9de86", pointe: "#fde4ee", courbe: .1, points: "#a82a55" }), C(3, 50, 14, "pointu", "#f5a9c2", { rot: 60, base: "#eee39a", pointe: "#fff0f5", courbe: -.1, points: "#a82a55" })],
    coeur: [{ t: "etamines", r: 32, n: 6, c: "#d8e4a8", c2: "#8a3b12", ar: 2.6 }, { t: "lisse", r: 3, c: "#c8d98a" }] },
  { nom: "Bleuet", sens: "La délicatesse, la timidité",
    couches: [C(9, 45, 11, "frange", "#3d6fe0", { courbe: .05 }), C(8, 35, 9, "frange", "#3360d6", { rot: 20 }), C(7, 21, 6, "frange", "#4b3aa0", { rot: 5 })],
    coeur: [{ t: "anneau", r: 8, r0: 1, n: 26, c: "#2a1f6a", taille: 1.4 }] },
  { nom: "Hortensia", sens: "La gratitude, la sincérité", type: "grappe", c1: "#7fa8e8", c2: "#b39ae6" },
  { nom: "Orchidée", sens: "La beauté raffinée",
    couches: [C(3, 45, 13, "pointu", "#ebbdf3", { base: "#d79ee6" }), C(2, 41, 25, "rond", "#e1a3ec", { angles: [64, -64], base: "#c97ddb", pointe: "#f4d9f8", points: "#b54aa8" })],
    coeur: [{ t: "levre", c: "#b2389a", c2: "#ffd24a" }] },
  { nom: "Jasmin", sens: "La sensualité, la grâce",
    couches: [C(5, 34, 11, "pointu", "#ffffff", { base: "#efd9df", courbe: .14 })],
    coeur: [{ t: "lisse", r: 3.5, c: "#f0d98a" }],
    bouquet: [[0, 0, 1], [-34, 22, .72, 20], [33, 16, .76, -15], [-6, -40, .55, 30]] },
  { nom: "Lotus", sens: "La renaissance, l'éveil",
    couches: [C(8, 53, 17, "pointu", "#f8c6d8", { base: "#fff4f7", pointe: "#e3638f" }), C(8, 42, 15, "pointu", "#f9cfde", { rot: 22.5, base: "#fff6f9", pointe: "#e8739c" })],
    coeur: [{ t: "etamines", r: 17, n: 34, c: "#f2d35a", c2: "#f0b828", ar: 1.4 }, { t: "trous", r: 9, c: "#d6d56a" }] },
  { nom: "Tulipe", sens: "L'amour déclaré", type: "tulipe", c1: "#e23b55" },
  { nom: "Camélia", sens: "L'admiration parfaite",
    couches: [C(7, 49, 26, "rond", "#c92f50"), C(6, 37, 21, "rond", "#d8415f", { rot: 25 }), C(5, 25, 15, "rond", "#e2546f", { rot: 5 })],
    coeur: [{ t: "etamines", r: 13, n: 24, c: "#fff3c4", c2: "#f5c518", ar: 1.5 }] },
  { nom: "Muguet", sens: "Le retour du bonheur", type: "clochettes" },
  { nom: "Dahlia", sens: "La reconnaissance",
    couches: [C(16, 53, 10, "pointu", "#d9481f", { veines: "centre" }), C(14, 43, 9, "pointu", "#e5622e", { rot: 12, veines: "centre" }), C(12, 33, 8, "pointu", "#ef7a3a", { veines: "centre" }), C(10, 23, 7, "pointu", "#f59a4f", { rot: 18, veines: "centre" }), C(8, 13, 5, "pointu", "#f9b56a", { veines: false })] },
  { nom: "Iris", sens: "Le message, l'espoir",
    couches: [C(3, 51, 22, "ondule", "#4a3bb5", { angles: [60, 180, 300], stries: "#f5c542", pointe: "#6b5ad8" }), C(3, 41, 14, "ondule", "#8c7ee6", { base: "#6c5cd0" })],
    coeur: [{ t: "lisse", r: 3.5, c: "#e9e2ff" }] },
  { nom: "Violette", sens: "L'amour secret, la modestie",
    couches: [C(2, 31, 16, "rond", "#4f2790", { angles: [-34, 34] }), C(2, 30, 15, "rond", "#6a3db0", { angles: [-100, 100], stries: "#2a1250" }), C(1, 33, 18, "rond", "#6c3fb0", { angles: [180], stries: "#2a1250", base: "#f3f0f8" })],
    coeur: [{ t: "lisse", r: 4, c: "#f6d743" }],
    bouquet: [[0, 0, 1], [-30, 28, .62, -25], [28, 24, .55, 20]] },
  { nom: "Fleur de cerisier", sens: "La beauté de l'instant", tige: "branche",
    couches: [C(5, 36, 20, "coeur", "#ffd3de", { base: "#f39ab3", pointe: "#fff4f7" })],
    coeur: [{ t: "etamines", r: 16, n: 22, c: "#f2a3b8", c2: "#d9476e", ar: 1.2 }, { t: "lisse", r: 3, c: "#a9c47a" }],
    bouquet: [[0, 0, 1], [-30, 30, .7, 30], [30, 18, .62, -20], [12, -40, .52, 10]] },
  { nom: "Gardénia", sens: "La joie, la douceur",
    couches: [C(6, 47, 21, "rond", "#fffaf0", { base: "#e6dcbe", courbe: .1 }), C(6, 35, 17, "rond", "#fffdf6", { rot: 30, base: "#e9e0c4", courbe: .1 }), C(5, 21, 11, "rond", "#fbf3dc", { rot: 12, courbe: .12 })],
    coeur: [{ t: "lisse", r: 3, c: "#e8d9a0" }] },
  { nom: "Hibiscus", sens: "La beauté délicate",
    couches: [C(5, 52, 29, "ondule", "#f04e7c", { tache: ["#8b0a33", .2], pointe: "#f7739b", veines: "fort" })],
    coeur: [{ t: "pistil", len: 54, c: "#e8405f", c2: "#f7d34b" }] },
  { nom: "Jonquille", sens: "Le désir, le renouveau",
    couches: [C(6, 47, 17, "pointu", "#ffe45c", { pointe: "#fff3a6", base: "#f3cc2a" })],
    coeur: [{ t: "trompette", r: 18, c: "#f7a823", c2: "#c96a06" }] },
  { nom: "Amaryllis", sens: "La fierté, la splendeur",
    couches: [C(6, 53, 17, "pointu", "#d01d3a", { tache: ["#f6ecd2", .16], veines: "fort", courbe: .05 })],
    coeur: [{ t: "etamines", r: 35, n: 6, c: "#f4f0d8", c2: "#efe1a0", ar: 2.4 }, { t: "lisse", r: 5, c: "#e8f0c0" }] },
  { nom: "Poinsettia", sens: "La fête, la joie de Noël",
    sepales: { n: 5, L: 58, w: 16, rot: 18, c: "#2f6b34" },
    couches: [C(6, 55, 17, "pointu", "#b80f2a", { veines: "fort" }), C(6, 41, 13, "pointu", "#d6203a", { rot: 30, veines: "fort" })],
    coeur: [{ t: "anneau", r: 9, r0: 0, n: 13, c: "#d9c23a", taille: 2.3 }, { t: "anneau", r: 6, r0: 0, n: 5, c: "#5f8f3a", taille: 1.8 }] },
  { nom: "Anémone", sens: "La persévérance, l'attente",
    couches: [C(6, 47, 25, "rond", "#d0305f", { tache: ["#f4eef2", .26], pointe: "#e24f7a" })],
    coeur: [{ t: "anneau", r: 15, r0: 8, n: 60, c: "#1d1730", taille: 1.2 }, { t: "lisse", r: 8, c: "#26203d" }] },
  { nom: "Magnolia", sens: "La dignité, la persévérance",
    couches: [C(6, 51, 19, "rond", "#f8dce8", { base: "#b8336c", pointe: "#fffafc", courbe: .06 }), C(3, 38, 15, "rond", "#f3cadb", { rot: 30, base: "#a82e63", pointe: "#fff5f9" })],
    coeur: [{ t: "etamines", r: 12, n: 18, c: "#c9a14a", c2: "#a3762c", ar: 1.4 }, { t: "lisse", r: 5, c: "#b8c27a" }] },
  { nom: "Edelweiss", sens: "Le courage",
    couches: [C(10, 41, 10, "pointu", "#eeeee2", { base: "#c9cfb7", irr: .2 }), C(7, 27, 8, "pointu", "#f6f6ee", { rot: 18, base: "#d3d8c2" })],
    coeur: [{ t: "anneau", r: 11, r0: 0, n: 10, c: "#ddd59a", taille: 3.2 }] },
  { nom: "Pensée", sens: "« Je pense à toi »",
    couches: [C(2, 45, 27, "ondule", "#4b2a8c", { angles: [-38, 38], pointe: "#6a48b0" }), C(2, 40, 22, "ondule", "#f6c945", { angles: [-105, 105], stries: "#2b1a4a", tache: ["#3a1f6b", .3] }), C(1, 45, 27, "ondule", "#f6c945", { angles: [180], stries: "#2b1a4a", tache: ["#3a1f6b", .42] })],
    coeur: [{ t: "lisse", r: 4, c: "#f6e27a" }] },
  { nom: "Freesia", sens: "L'amitié sincère",
    couches: [C(6, 40, 19, "rond", "#f7d046", { base: "#ee9f22" })],
    coeur: [{ t: "lisse", r: 6, c: "#e89a2a" }],
    bouquet: [[0, 0, 1], [-30, 26, .62, 30], [30, 30, .52, -20]] },
  { nom: "Perce-neige", sens: "L'espoir, la promesse du printemps", type: "goutte" },
];

// ------------------------------------------------------------ OUTILS
const q = v => Math.round(v * 10) / 10;
const hex = c => { c = c.replace("#", ""); if (c.length === 3) c = [...c].map(x => x + x).join(""); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const sombre = (c, t = .3) => mix(c, "#000000", t), clair = (c, t = .3) => mix(c, "#ffffff", t);
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

let UID = 0;
class Ctx {
  constructor(seed) { this.id = "fl" + (UID++) + "_"; this.defs = []; this.cache = {}; this.n = 0; this.r = rng(seed); }
  add(cle, faire) { if (!this.cache[cle]) { const id = this.id + (this.n++); this.defs.push(faire(id)); this.cache[cle] = id; } return this.cache[cle]; }
  stops(s) { return s.map(([o, c, a]) => `<stop offset="${q(o)}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join(""); }
  radial(s, r, cx = 0, cy = 0, fx = cx, fy = cy) { return this.add("r" + JSON.stringify([s, r, cx, cy, fx, fy]), id => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" fx="${q(fx)}" fy="${q(fy)}">${this.stops(s)}</radialGradient>`); }
  linear(s, x1, y1, x2, y2) { return this.add("l" + JSON.stringify([s, x1, y1, x2, y2]), id => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}">${this.stops(s)}</linearGradient>`); }
  ombre(force = 1) { return this.add("o" + force, id => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="${q(1.3 * force)}" stdDeviation="${q(1.5 * force)}" flood-color="#2a0f1a" flood-opacity="${q(.26 * force)}"/></filter>`); }
}

// Contour de pétale/feuille : profil de largeur échantillonné puis lissé (Catmull-Rom)
const PROFILS = {
  rond: t => Math.pow(t, .5) * Math.pow(1 - t, .42),
  pointu: t => Math.pow(t, .55) * Math.pow(1 - t, .85),
  fin: t => Math.pow(t, .3) * Math.pow(1 - t, .35),
  coeur: t => Math.pow(t, .5) * Math.pow(1 - t, .3),
  ondule: t => Math.pow(t, .5) * Math.pow(1 - t, .4),
  frange: t => Math.pow(t, .6) * Math.pow(1 - t, .5),
};
function lisser(P) {
  const n = P.length; let d = `M${q(P[0][0])} ${q(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n];
    d += `C${q(b[0] + (c[0] - a[0]) / 6)} ${q(b[1] + (c[1] - a[1]) / 6)} ${q(c[0] - (e[0] - b[0]) / 6)} ${q(c[1] - (e[1] - b[1]) / 6)} ${q(c[0])} ${q(c[1])}`;
  }
  return d + "Z";
}
function contour(forme, L, w, o = {}) {
  const N = forme === "frange" ? 40 : 22, prof = PROFILS[forme] || PROFILS.rond;
  const ps = []; let max = 0;
  for (let i = 0; i <= N; i++) { const p = prof(i / N); ps.push(p); max = Math.max(max, p); }
  const ph = o.phase || 0, b = o.courbe || 0, as = o.asym || 0, D = [], G = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N; let p = ps[i] / max, y = -L * t;
    if (forme === "ondule") p *= 1 + .08 * Math.sin(t * Math.PI * 7 + ph);
    if (forme === "frange" && t > .45) p *= .9 + .25 * Math.abs(Math.sin(t * Math.PI * 10 + ph));
    if (forme === "coeur" && t > .8) y += L * .22 * Math.pow((t - .8) / .2, 2);
    const xc = b * L * t * t;
    D.push([xc + w * p * (1 + as), y]); G.push([xc - w * p * (1 - as), y]);
  }
  return lisser([...D, ...G.slice(1, N).reverse()]);
}
function petale(forme, L, w) { return contour(forme, L, w); } // utilisé par le jeu du pendu

// ------------------------------------------------------------ PÉTALES
function stopsPetale(co, c, i) {
  const pick = v => Array.isArray(v) ? v[i % v.length] : v;
  const base = pick(co.base) || sombre(c, .3), pointe = pick(co.pointe) || clair(c, .22);
  if (co.tache) { const [tc, fr] = co.tache; return [[0, tc], [fr, tc], [Math.min(fr + .14, .9), c], [.72, c], [1, pointe]]; }
  return [[0, base], [.32, mix(base, c, .75)], [.68, c], [1, pointe]];
}
function couche(ctx, co) {
  const r = ctx.r, n = co.angles ? co.angles.length : co.n, irr = co.irr ?? .08;
  const parPetale = n <= 6, om = ctx.ombre();
  let s = parPetale ? "" : `<g filter="url(#${om})">`;
  for (let i = 0; i < n; i++) {
    const c = Array.isArray(co.c) ? co.c[i % co.c.length] : co.c;
    const L = co.L * (1 + (r() - .5) * irr * 2), w = co.w * (1 + (r() - .5) * irr * 2);
    const ang = (co.angles ? co.angles[i] : (co.rot || 0) + 360 / n * i) + (r() - .5) * irr * 40;
    const b = (co.courbe || 0) + (r() - .5) * .07;
    const g = ctx.radial(stopsPetale(co, c, i), co.L * 1.02);
    const v = sombre(c, .45);
    s += `<g transform="rotate(${q(ang)})"${parPetale ? ` filter="url(#${om})"` : ""}>`;
    s += `<path d="${contour(co.forme, L, w, { phase: r() * 6, courbe: b, asym: (r() - .5) * .16 })}" fill="url(#${g})" stroke="${sombre(c, .35)}" stroke-opacity=".4" stroke-width=".6"/>`;
    if (co.veines !== false) {
      const op = co.veines === "fort" ? .45 : .25;
      s += `<path d="M0 ${q(-L * .06)} Q0 ${q(-L * .42)} ${q(b * L * .64)} ${q(-L * .8)}" stroke="${v}" stroke-opacity="${op}" stroke-width=".7" fill="none"/>`;
      if (co.veines !== "centre" && w > 7) for (const sg of [-1, 1]) {
        s += `<path d="M0 ${q(-L * .1)} Q${q(sg * w * .35)} ${q(-L * .38)} ${q(sg * w * .5 + b * L * .4)} ${q(-L * .7)}" stroke="${v}" stroke-opacity="${q(op * .7)}" stroke-width=".5" fill="none"/>`;
        s += `<path d="M0 ${q(-L * .1)} Q${q(sg * w * .7)} ${q(-L * .3)} ${q(sg * w * .85 + b * L * .2)} ${q(-L * .5)}" stroke="${v}" stroke-opacity="${q(op * .5)}" stroke-width=".45" fill="none"/>`;
      }
    }
    if (co.stries) for (let k = -2; k <= 2; k++) s += `<path d="M0 ${q(-L * .06)} L${q(k * w * .13)} ${q(-L * (.34 - Math.abs(k) * .05))}" stroke="${co.stries}" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>`;
    if (co.points) for (let k = 0; k < 7; k++) s += `<circle cx="${q((r() - .5) * w * .7)}" cy="${q(-L * (.12 + r() * .38))}" r="${q(.6 + r() * .9)}" fill="${co.points}" opacity=".75"/>`;
    s += `</g>`;
  }
  return s + (parPetale ? "" : "</g>");
}

// ------------------------------------------------------------ CŒURS
const COEURS = {
  lisse(ctx, { r, c }) { const g = ctx.radial([[0, clair(c, .4)], [.55, c], [1, sombre(c, .3)]], r * 1.15, 0, 0, -r * .35, -r * .35); return `<circle r="${r}" fill="url(#${g})" filter="url(#${ctx.ombre(.6)})"/>`; },
  graines(ctx, { r, c, c2 }) {
    const g = ctx.radial([[0, c2], [.75, c], [1, sombre(c, .35)]], r);
    let s = `<circle r="${r}" fill="url(#${g})" filter="url(#${ctx.ombre(.7)})"/>`;
    const N = Math.round(r * r * .75), sz = .42 * r * Math.sqrt(Math.PI / N);
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996, d = r * .95 * Math.sqrt((i + .5) / N), k = d / r;
      const col = i % 2 ? mix(c2, sombre(c, .5), k) : mix(clair(c2, .25), c, k * .8);
      s += `<circle cx="${q(Math.cos(a) * d)}" cy="${q(Math.sin(a) * d)}" r="${q(sz * (.7 + k * .5))}" fill="${col}"/>`;
    }
    return s;
  },
  etamines(ctx, { r, n, c, c2, ar = 1.6 }) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ctx.r() * .4, len = r * (.72 + ctx.r() * .28), x = Math.cos(a) * len, y = Math.sin(a) * len;
      s += `<path d="M0 0 Q${q(x * .5 + y * .1)} ${q(y * .5 - x * .1)} ${q(x)} ${q(y)}" stroke="${c}" stroke-width="${q(Math.max(.6, ar * .45))}" fill="none"/>`;
      s += `<ellipse cx="${q(x)}" cy="${q(y)}" rx="${ar}" ry="${q(ar * .65)}" fill="${c2}" stroke="${sombre(c2, .3)}" stroke-width=".3" transform="rotate(${q(a * 57.3)} ${q(x)} ${q(y)})"/>`;
    }
    return `<g filter="url(#${ctx.ombre(.5)})">${s}</g>`;
  },
  anneau(ctx, { r, r0 = 0, n, c, taille = 1.3 }) {
    const g = ctx.radial([[0, clair(c, .45)], [1, c]], taille * 1.2, -taille * .3, -taille * .3);
    let s = "";
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + ctx.r(), d = r0 + (r - r0) * Math.sqrt(ctx.r()); s += `<circle r="${taille}" fill="url(#${g})" transform="translate(${q(Math.cos(a) * d)} ${q(Math.sin(a) * d)})"/>`; }
    return `<g filter="url(#${ctx.ombre(.5)})">${s}</g>`;
  },
  capsule(ctx, { r, c, c2 }) {
    let s = COEURS.lisse(ctx, { r, c });
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; s += `<path d="M${q(Math.cos(a) * 1.2)} ${q(Math.sin(a) * 1.2)} L${q(Math.cos(a) * r * .95)} ${q(Math.sin(a) * r * .95)}" stroke="${c2}" stroke-width="1" stroke-linecap="round"/>`; }
    return s + `<circle r="1.4" fill="${c2}"/>`;
  },
  trous(ctx, { r, c }) {
    let s = COEURS.lisse(ctx, { r, c });
    [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * r * .55, Math.sin(i * 1.047) * r * .55])].forEach(([x, y]) => s += `<circle cx="${q(x)}" cy="${q(y)}" r="${q(r * .14)}" fill="${sombre(c, .35)}"/>`);
    return s;
  },
  spirale(ctx, { r, c, n = 8 }) {
    let s = "";
    for (let k = 0; k < n; k++) {
      const rr = r * (1 - k / (n + 1.5)), g = ctx.linear([[0, sombre(c, .4)], [.5, c], [1, clair(c, .22)]], 0, rr * .3, 0, rr * .9);
      s += `<path d="M${q(-rr)} 0 C${q(-rr)} ${q(rr * 1.15)} ${q(rr)} ${q(rr * 1.15)} ${q(rr)} 0 C${q(rr * .55)} ${q(rr * .55)} ${q(-rr * .55)} ${q(rr * .55)} ${q(-rr)} 0Z" fill="url(#${g})" stroke="${sombre(c, .4)}" stroke-width=".5" filter="url(#${ctx.ombre(.8)})" transform="rotate(${q(k * 137.5)}) translate(0 ${q(-rr * .25)})"/>`;
    }
    return s + `<circle r="${q(r * .14)}" fill="${sombre(c, .55)}"/>`;
  },
  levre(ctx, { c, c2 }) {
    const g = ctx.linear([[0, clair(c, .2)], [1, sombre(c, .2)]], 0, 0, 0, 24);
    let s = `<path d="M0 2 C-11 3 -15 13 -8 21 C-4 25 4 25 8 21 C15 13 11 3 0 2Z" fill="url(#${g})" filter="url(#${ctx.ombre(.8)})"/>`;
    s += `<ellipse cx="0" cy="8" rx="3.5" ry="2.5" fill="${c2}"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${q((ctx.r() - .5) * 12)}" cy="${q(12 + ctx.r() * 8)}" r=".7" fill="${sombre(c, .4)}"/>`;
    return s + `<ellipse cx="0" cy="-1" rx="3.2" ry="4.5" fill="#fbf6fb" stroke="#e3c6e8" stroke-width=".5"/>`;
  },
  trompette(ctx, { r, c, c2 }) {
    const P = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, rr = r * (1 + .07 * Math.sin(a * 12)); P.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const g = ctx.radial([[0, c2], [.45, sombre(c, .15)], [.85, c], [1, clair(c, .3)]], r * 1.07);
    let s = `<path d="${lisser(P)}" fill="url(#${g})" stroke="${sombre(c, .25)}" stroke-width=".6" filter="url(#${ctx.ombre(1.2)})"/>`;
    s += `<circle r="${q(r * .55)}" fill="none" stroke="${sombre(c, .3)}" stroke-width=".6" opacity=".5"/>`;
    for (let i = 0; i < 6; i++) { const a = i * 1.047; s += `<circle cx="${q(Math.cos(a) * 2.5)}" cy="${q(Math.sin(a) * 2.5)}" r="1.2" fill="#f4dd6a"/>`; }
    return s;
  },
  pistil(ctx, { len, c, c2 }) {
    let s = `<path d="M0 0 Q9 ${q(-len * .5)} 4 ${q(-len)}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" filter="url(#${ctx.ombre(.6)})"/>`;
    for (let i = 0; i < 16; i++) { const t = .55 + ctx.r() * .35, x = 9 * 2 * t * (1 - t) + 4 * t * t + (ctx.r() - .5) * 7, y = -len * t; s += `<circle cx="${q(x)}" cy="${q(y)}" r="1.3" fill="${c2}" stroke="${sombre(c2, .3)}" stroke-width=".3"/>`; }
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .45; s += `<circle cx="${q(4 + Math.cos(a) * 4)}" cy="${q(-len + Math.sin(a) * 4)}" r="1.7" fill="${sombre(c, .25)}"/>`; }
    return s;
  },
};

// ------------------------------------------------------------ FEUILLES / TIGES
function feuille(ctx, x, y, ang, L, w, c = "#5f9a50", forme = "pointu", b = .1) {
  const g = ctx.linear([[0, sombre(c, .25)], [.6, c], [1, clair(c, .18)]], 0, 0, 0, -L);
  const d = contour(forme, L, w, { courbe: b, phase: ctx.r() * 6 });
  const clip = ctx.add("clip" + ctx.n, id => `<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  let s = `<path d="${d}" fill="url(#${g})" stroke="${sombre(c, .35)}" stroke-width=".5"/><g clip-path="url(#${clip})">`;
  s += `<path d="M0 0 Q0 ${q(-L * .5)} ${q(b * L)} ${q(-L)}" stroke="${sombre(c, .3)}" stroke-opacity=".55" stroke-width=".8" fill="none"/>`;
  for (let k = 1; k <= 4; k++) {
    const t = k * .18, px = b * L * t * t, py = -L * t;
    for (const sg of [-1, 1]) s += `<path d="M${q(px)} ${q(py)} Q${q(px + sg * w * .35)} ${q(py - L * .03)} ${q(px + sg * w * .7)} ${q(py - L * .14)}" stroke="${sombre(c, .3)}" stroke-opacity=".3" stroke-width=".5" fill="none"/>`;
  }
  return `<g transform="translate(${q(x)} ${q(y)}) rotate(${q(ang)})">${s}</g></g>`;
}
function degradeTige(ctx, branche) {
  return branche ? ctx.linear([[0, "#4a3125"], [.5, "#7d5a45"], [1, "#4a3125"]], -3, 0, 3, 0)
                 : ctx.linear([[0, "#3b6b33"], [.5, "#82b86e"], [1, "#3b6b33"]], -2.5, 0, 2.5, 0);
}

function tete(ctx, f) {
  let s = "";
  if (f.sepales) s += couche(ctx, C(f.sepales.n, f.sepales.L, f.sepales.w, "pointu", f.sepales.c || "#4f8a46", { rot: f.sepales.rot || 0, veines: "centre" }));
  f.couches.forEach(co => s += couche(ctx, co));
  (f.coeur || []).forEach(cp => s += COEURS[cp.t](ctx, cp));
  return s;
}

function generique(ctx, f) {
  const br = f.tige === "branche", tg = degradeTige(ctx, br);
  let s = "";
  if (br) {
    s += `<path d="M-62 120 C-40 86 -14 40 0 0" stroke="url(#${tg})" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-36 76 C-46 60 -52 50 -56 36" stroke="url(#${tg})" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += feuille(ctx, -20, 52, -70, 26, 8, "#7fb069", "pointu", .1) + feuille(ctx, -44, 92, 40, 22, 7, "#8cbc72", "pointu", -.1);
  } else {
    s += `<path d="M0 0 C5 40 -4 80 1 124" stroke="url(#${tg})" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
    s += feuille(ctx, 1, 82, 58, 44, 10) + feuille(ctx, 0, 102, -60, 40, 9.5, "#558f48");
  }
  const extras = (f.bouquet || []).slice(1);
  extras.forEach(([x, y]) => {
    const [ex, ey] = br ? [-12, 30] : [0, 38];
    s += `<path d="M${x} ${y} Q${q(x * .2)} ${q(y + 18)} ${ex} ${ey}" stroke="url(#${tg})" stroke-width="${br ? 2.2 : 1.8}" fill="none" stroke-linecap="round"/>`;
  });
  extras.forEach(([x, y, sc, rot = 0]) => s += `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${tete(ctx, f)}</g>`);
  return s + tete(ctx, f);
}

// ------------------------------------------------------------ FLEURS SPÉCIALES
const SPECIALES = {
  tulipe(ctx, f) {
    const c = f.c1, om = ctx.ombre(), tg = degradeTige(ctx);
    const gA = ctx.linear([[0, sombre(c, .5)], [1, sombre(c, .2)]], 0, 16, 0, -48);
    const gC = ctx.linear([[0, sombre(c, .4)], [.5, sombre(c, .05)], [1, clair(c, .2)]], 0, 16, 0, -44);
    const gF = ctx.linear([[0, sombre(c, .3)], [.45, c], [1, clair(c, .38)]], 0, 18, 0, -44);
    let s = `<path d="M0 16 C3 60 -3 90 1 124" stroke="url(#${tg})" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
    s += feuille(ctx, 1, 124, -20, 88, 14, "#6a9e58", "pointu", .2) + feuille(ctx, 0, 124, 24, 74, 13, "#5c9150", "pointu", -.18);
    s += `<path d="M-14 -8 C-14 -30 -6 -44 0 -49 C6 -44 14 -30 14 -8Z" fill="url(#${gA})"/>`;
    s += `<path d="M3 17 C-18 17 -29 3 -28 -18 C-28 -31 -25 -39 -21 -45 C-12 -35 -4 -24 3 -8Z" fill="url(#${gC})" filter="url(#${om})"/>`;
    s += `<path d="M-3 17 C18 17 29 3 28 -18 C28 -31 25 -39 21 -45 C12 -35 4 -24 -3 -8Z" fill="url(#${gC})" filter="url(#${om})"/>`;
    s += `<path d="M0 19 C-15 19 -20 5 -19 -14 C-18 -29 -10 -39 0 -45 C10 -39 18 -29 19 -14 C20 5 15 19 0 19Z" fill="url(#${gF})" stroke="${sombre(c, .3)}" stroke-width=".5" filter="url(#${om})"/>`;
    [-11, -5, 0, 5, 11].forEach(x => s += `<path d="M${x * .4} 17 Q${x * 1.15} -12 ${x * .55} -38" stroke="${sombre(c, .4)}" stroke-opacity=".18" stroke-width=".6" fill="none"/>`);
    return s + `<ellipse cx="-7" cy="-12" rx="3.5" ry="15" fill="#fff" opacity=".2" transform="rotate(8 -7 -12)"/>`;
  },
  epi(ctx, f) {
    let s = "";
    [[-28, 1, 60, 4.5], [-6, 124, -18, 4], [8, 124, 22, 4], [26, 122, 55, 4.5]].forEach(([x, y, a, w], i) => s += feuille(ctx, i % 3 ? x : 0, y > 100 ? y : 124, a, 52 - i * 4, w, "#7f9c79", "pointu", .05));
    [[-15, .84], [14, .88], [0, 1]].forEach(([a, k]) => {
      const top = 124 - 180 * k;
      s += `<g transform="rotate(${a} 0 124)"><path d="M0 124 L0 ${q(top + 4)}" stroke="#6f8f62" stroke-width="2.2"/>`;
      for (let i = 0; i < 18; i++) {
        const y = top + i * 3.9 * k + Math.max(0, i - 11) * 3 * k, sc = .55 + .45 * Math.min(1, i / 5);
        for (const sg of [-1, 1, 0]) {
          if (sg === 0 && i % 2) continue;
          const x = sg * (2.4 + i * .08), rot = sg * 32;
          const g = ctx.radial([[0, clair(f.c1, .3)], [.6, f.c1], [1, f.c2]], 4.5, -1, -1.5);
          s += `<g transform="translate(${q(x)} ${q(y)}) rotate(${rot}) scale(${q(sc)})"><ellipse rx="2.5" ry="4" fill="url(#${g})" stroke="${sombre(f.c2, .3)}" stroke-width=".3"/>`;
          if (ctx.r() < .25) for (let p = 0; p < 4; p++) s += `<circle cx="${q(Math.cos(p * 1.57) * 2.2)}" cy="${q(-3.5 + Math.sin(p * 1.57) * 2.2)}" r="1.3" fill="${clair(f.c1, .35)}"/>`;
          s += `</g>`;
        }
      }
      s += `</g>`;
    });
    return s;
  },
  clochettes(ctx) {
    let s = feuille(ctx, -6, 124, -13, 120, 22, "#4b8a42", "pointu", .12);
    const P = [[0, 124], [0, 30], [6, -30], [40, -44]];
    const bez = t => [0, 1].map(k => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]);
    s += `<path d="M0 124 C0 30 6 -30 40 -44" stroke="#5f8f4e" stroke-width="2.4" fill="none"/>`;
    const g = ctx.radial([[0, "#ffffff"], [.55, "#f1f5ec"], [1, "#b3c4a5"]], 15, -3, 6, -4, 4), om = ctx.ombre(1.1);
    [.42, .56, .68, .79, .88, .95, .99].forEach((t, i) => {
      const [x, y] = bez(t), sc = i < 5 ? 1.15 - i * .08 : .6 - (i - 5) * .12;
      s += `<path d="M${q(x)} ${q(y)} Q${q(x + 3)} ${q(y + 2)} ${q(x + 2)} ${q(y + 8)}" stroke="#6f9a5c" stroke-width="1.2" fill="none"/>`;
      s += `<g transform="translate(${q(x + 2)} ${q(y + 8)}) scale(${q(sc)})" filter="url(#${om})">`;
      s += i < 5 ? `<path d="M0 0 C-7 0 -9 6 -9 12 C-9 14 -11 15 -12 17 C-8 17 -6 16 -4 15 L-2 17 L0 15.5 L2 17 L4 15 C6 16 8 17 12 17 C11 15 9 14 9 12 C9 6 7 0 0 0Z" fill="url(#${g})" stroke="#9fb18f" stroke-width=".6"/><path d="M-2 3 C-5 6 -6 10 -6 13" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".9"/>`
                 : `<ellipse cy="6" rx="5" ry="6.5" fill="#e3ecd8" stroke="#a9bb98" stroke-width=".5"/>`;
      s += `</g>`;
    });
    return s + feuille(ctx, 4, 124, 13, 92, 19, "#5b9a4e", "pointu", -.1);
  },
  grappe(ctx, f) {
    const tg = degradeTige(ctx);
    let s = `<path d="M0 30 C4 60 -3 90 1 124" stroke="url(#${tg})" stroke-width="4.6" fill="none"/>`;
    s += feuille(ctx, 1, 74, 62, 50, 17, "#4c8a45", "frange", .05) + feuille(ctx, 0, 88, -64, 48, 16, "#437d3d", "frange", -.05);
    const N = 48, R = 47, om = ctx.ombre(.7), pts = [];
    for (let i = 0; i < N; i++) { const a = i * 2.39996, d = R * Math.sqrt((i + .5) / N); pts.push([Math.cos(a) * d, Math.sin(a) * d * .9, d / R, a]); }
    pts.sort((A, B) => B[2] - A[2]);
    pts.forEach(([x, y, k, a]) => {
      const t = Math.round(((Math.sin(a * 1.3 + x * .05) + 1) / 2) * 4) / 4, col = sombre(mix(f.c1, f.c2, t), Math.round(k * 3) * .06);
      const g = ctx.radial([[0, clair(col, .45)], [.5, col], [1, sombre(col, .18)]], 10), sc = 1 - k * .3, rot = ctx.r() * 90;
      s += `<g transform="translate(${q(x)} ${q(y)}) rotate(${q(rot)}) scale(${q(sc)})" filter="url(#${om})">`;
      for (let p = 0; p < 4; p++) s += `<path d="${contour("rond", 10, 6.5)}" fill="url(#${g})" stroke="${sombre(col, .3)}" stroke-width=".4" transform="rotate(${p * 90})"/>`;
      s += `<circle r="1.4" fill="${clair(col, .6)}"/></g>`;
    });
    return s;
  },
  goutte(ctx) {
    let s = feuille(ctx, -3, 124, -8, 112, 6, "#5f8f6a", "pointu", .05) + feuille(ctx, 3, 124, 9, 98, 5.5, "#6b9b74", "pointu", -.06);
    const fleur = (x0, ax, ay, sc, sens) => {
      let f = `<path d="M${x0} 124 C${x0} 40 ${q(ax - sens * 22)} ${q(ay - 6)} ${ax} ${ay}" stroke="#5f8f4e" stroke-width="2.4" fill="none"/>`;
      f += `<g transform="translate(${ax} ${ay}) scale(${sc})">`;
      f += `<path d="M0 0 Q${sens * 6} 0 ${sens * 7} 8" stroke="#5f8f4e" stroke-width="2" fill="none"/>`;
      f += `<g transform="translate(${sens * 7} 12)">`;
      f += couche(ctx, C(2, 34, 11, "rond", "#ffffff", { angles: [152, 208], base: "#d9e4d4", veines: "centre", irr: .04 }));
      f += couche(ctx, C(1, 22, 10, "rond", "#f6faf3", { angles: [180], base: "#eef4ea", pointe: "#6fb85a", veines: "centre", irr: 0 }));
      const g = ctx.radial([[0, "#b6dc9c"], [1, "#4f8f42"]], 6, -1, -2);
      f += `<ellipse cy="-1" rx="4" ry="4.8" fill="url(#${g})"/></g></g>`;
      return f;
    };
    return s + fleur(-2, -24, -16, 1.05, -1) + fleur(0, 14, -48, 1.35, 1);
  },
};

function svgFleur(index, classe = "") {
  const f = FLEURS[index], ctx = new Ctx(index * 7919 + 13);
  const corps = SPECIALES[f.type] ? SPECIALES[f.type](ctx, f) : generique(ctx, f);
  return `<svg class="fleur-svg ${classe}" viewBox="-62 -64 124 190" aria-hidden="true"><defs>${ctx.defs.join("")}</defs>${corps}</svg>`;
}
