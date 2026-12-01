// Mini-jeux pour découvrir les mots.
// Chaque jeu : (conteneur, motOriginal, quandGagne) → fonction de nettoyage.

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const norm = s => s.replace(/œ/gi, "oe").replace(/æ/gi, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
const lettresDe = s => norm(s).replace(/[^A-Z]/g, "");
const melanger = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const secouer = el => { el.classList.remove("secoue"); void el.offsetWidth; el.classList.add("secoue"); };

function ecouterClavier(fn) {
  const h = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
  document.addEventListener("keydown", h);
  return () => document.removeEventListener("keydown", h);
}

function clavierVirtuel(el, surTouche, avecEntree = false) {
  const rangs = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN"];
  el.innerHTML = rangs.map((r, i) => `<div class="rang">${i === 2 && avecEntree ? '<button class="touche large" data-k="Backspace">⌫</button>' : ""}${r.split("").map(l => `<button class="touche" data-k="${l}">${l}</button>`).join("")}${i === 2 && avecEntree ? '<button class="touche large" data-k="Enter">OK</button>' : ""}</div>`).join("");
  el.onclick = e => { const b = e.target.closest("[data-k]"); if (b && !b.disabled) surTouche(b.dataset.k); };
}

const JEUX = {
  // ---------------------------------------------------------------- PENDU
  pendu(el, mot, gagne) {
    const MAX = 7, cible = new Set(lettresDe(mot));
    let essais, erreurs, fini;
    el.innerHTML = `<p class="consigne">Devine le mot lettre par lettre. Attention : chaque erreur fait tomber un pétale…</p>
      <svg class="pendu-fleur" viewBox="-50 -50 100 100"></svg>
      <div class="cases"></div><div class="info"></div><div class="clavier"></div>`;
    const fleur = el.querySelector(".pendu-fleur"), cases = el.querySelector(".cases"), info = el.querySelector(".info"), clav = el.querySelector(".clavier");
    clavierVirtuel(clav, jouer);
    function reset() { essais = new Set(); erreurs = 0; fini = false; info.textContent = ""; clav.querySelectorAll(".touche").forEach(b => { b.disabled = false; b.className = "touche"; }); dessiner(); }
    function dessiner() {
      let s = "";
      for (let i = 0; i < MAX; i++) s += `<path class="p ${i >= MAX - erreurs ? "tombe" : ""}" style="--i:${i}" d="${petale("rond", 40, 15)}" transform="rotate(${i * 360 / MAX})"/>`;
      fleur.innerHTML = s + `<circle r="11" fill="#f5c542"/>`;
      cases.innerHTML = [...mot].map(ch => {
        const k = lettresDe(ch);
        if (!k) return ch === " " ? `<span class="espace"></span>` : `<span class="case fixe">${ch}</span>`;
        const vu = [...k].every(l => essais.has(l));
        return `<span class="case ${vu ? "vue" : ""}">${vu ? ch.toUpperCase() : ""}</span>`;
      }).join("");
    }
    function jouer(L) {
      if (fini || essais.has(L)) return;
      essais.add(L);
      const b = clav.querySelector(`[data-k="${L}"]`);
      b.disabled = true; b.classList.add(cible.has(L) ? "bon" : "faux");
      if (!cible.has(L)) erreurs++;
      dessiner();
      if ([...cible].every(l => essais.has(l))) { fini = true; setTimeout(gagne, 500); }
      else if (erreurs >= MAX) {
        fini = true;
        info.innerHTML = `La fleur a fané… <button class="btn petit">Replanter 🌱</button>`;
        info.querySelector("button").onclick = reset;
      }
    }
    reset();
    return ecouterClavier(e => { const k = e.key.length === 1 && lettresDe(e.key); if (k) jouer(k); });
  },

  // ------------------------------------------------------------ ANAGRAMME
  anagramme(el, mot, gagne) {
    const L = lettresDe(mot).split("");
    let pool = melanger(L);
    for (let t = 0; t < 10 && pool.join("") === L.join(""); t++) pool = melanger(L);
    let reponse = [], indices = 0, fini = false;
    el.innerHTML = `<p class="consigne">Les lettres se sont mélangées ! Clique-les dans le bon ordre (ou tape-les au clavier).</p>
      <div class="reponse"></div><div class="tuiles"></div>
      <div class="actions"><button class="btn petit" data-a="eff">Effacer</button><button class="btn petit" data-a="mel">Mélanger</button><button class="btn petit" data-a="ind">Indice 💡</button></div>`;
    const rep = el.querySelector(".reponse"), tuiles = el.querySelector(".tuiles");
    const utilises = () => new Set(reponse);
    function dessiner() {
      const u = utilises();
      rep.innerHTML = L.map((_, i) => reponse[i] !== undefined ? `<button class="tuile ${i < indices ? "fixe" : ""}" data-r="${i}">${pool[reponse[i]]}</button>` : `<span class="tuile vide"></span>`).join("");
      tuiles.innerHTML = pool.map((c, i) => `<button class="tuile ${u.has(i) ? "utilisee" : ""}" data-p="${i}" ${u.has(i) ? "disabled" : ""}>${c}</button>`).join("");
    }
    function ajouter(i) {
      if (fini || reponse.length >= L.length || utilises().has(i)) return;
      reponse.push(i); dessiner();
      if (reponse.length === L.length) {
        if (reponse.map(j => pool[j]).join("") === L.join("")) { fini = true; rep.classList.add("gagne"); setTimeout(gagne, 600); }
        else { secouer(rep); setTimeout(() => { reponse = reponse.slice(0, indices); dessiner(); }, 650); }
      }
    }
    function placerIndices() {
      reponse = [];
      for (let k = 0; k < indices; k++) { const u = utilises(); reponse.push(pool.findIndex((c, i) => c === L[k] && !u.has(i))); }
      dessiner();
    }
    tuiles.onclick = e => { const b = e.target.closest("[data-p]"); if (b) ajouter(+b.dataset.p); };
    rep.onclick = e => { const b = e.target.closest("[data-r]"); if (b && +b.dataset.r >= indices && !fini) { reponse.splice(+b.dataset.r, 1); dessiner(); } };
    el.querySelector(".actions").onclick = e => {
      const a = e.target.dataset.a; if (!a || fini) return;
      if (a === "eff") { reponse = reponse.slice(0, indices); dessiner(); }
      if (a === "mel") { const garde = reponse.map(j => pool[j]); pool = melanger(pool); reponse = []; indices && placerIndices(); dessiner(); }
      if (a === "ind" && indices < L.length - 1) { indices++; placerIndices(); }
    };
    dessiner();
    return ecouterClavier(e => {
      if (e.key === "Backspace") { if (reponse.length > indices) { reponse.pop(); dessiner(); } return; }
      const k = e.key.length === 1 && lettresDe(e.key); if (!k) return;
      const u = utilises(), i = pool.findIndex((c, j) => c === k && !u.has(j));
      if (i >= 0) ajouter(i);
    });
  },

  // --------------------------------------------------------------- MEMORY
  memory(el, mot, gagne) {
    const L = lettresDe(mot), nb = Math.min(Math.max(L.length, 4), 8);
    const emojis = melanger(["🌹", "🌷", "🌻", "🌼", "🌸", "🌺", "🪷", "🪻", "💐", "🍀", "🌿", "🍄"]).slice(0, nb);
    const jeu = melanger([...emojis, ...emojis]);
    const ordre = melanger([...Array(L.length).keys()]);
    let retournees = [], trouvees = 0, bloque = false, devoilees = 0;
    el.innerHTML = `<p class="consigne">Retrouve les paires de fleurs : chaque paire dévoile une partie du mot.</p>
      <div class="cases petites"></div><div class="memo" style="--cols:${jeu.length > 12 ? 4 : 4}"></div>`;
    const cases = el.querySelector(".cases"), grille = el.querySelector(".memo");
    const vues = new Set();
    function dessinerMot() { cases.innerHTML = [...L].map((c, i) => `<span class="case ${vues.has(i) ? "vue" : ""}">${vues.has(i) ? c : ""}</span>`).join(""); }
    grille.innerHTML = jeu.map((e, i) => `<button class="carte" data-i="${i}"><span class="dos">❀</span><span class="face">${e}</span></button>`).join("");
    grille.onclick = e => {
      const b = e.target.closest(".carte");
      if (!b || bloque || b.classList.contains("ret")) return;
      b.classList.add("ret"); retournees.push(b);
      if (retournees.length < 2) return;
      const [a, c] = retournees; retournees = [];
      if (jeu[a.dataset.i] === jeu[c.dataset.i]) {
        a.classList.add("ok"); c.classList.add("ok"); trouvees++;
        const cible = Math.round(trouvees / nb * L.length);
        while (devoilees < cible) vues.add(ordre[devoilees++]);
        dessinerMot();
        if (trouvees === nb) setTimeout(gagne, 700);
      } else { bloque = true; setTimeout(() => { a.classList.remove("ret"); c.classList.remove("ret"); bloque = false; }, 850); }
    };
    dessinerMot();
    return () => {};
  },

  // ---------------------------------------------------------------- MOTUS
  motus(el, mot, gagne) {
    const L = lettresDe(mot), n = L.length, ESSAIS = 6;
    let lignes = [], saisie = "", aides = new Set([0]), fini = false;
    const etatTouches = {};
    el.innerHTML = `<p class="consigne">Trouve le mot en ${ESSAIS} essais. <b class="v">Vert</b> = bien placée, <b class="j">jaune</b> = mal placée. N'importe quelle suite de lettres est acceptée.</p>
      <div class="motus" style="--n:${n}"></div><div class="info"></div><div class="clavier"></div>`;
    const grille = el.querySelector(".motus"), info = el.querySelector(".info"), clav = el.querySelector(".clavier");
    clavierVirtuel(clav, touche, true);
    function evaluer(g) {
      const res = Array(n).fill("absent"), reste = {};
      for (let i = 0; i < n; i++) if (g[i] === L[i]) res[i] = "bien"; else reste[L[i]] = (reste[L[i]] || 0) + 1;
      for (let i = 0; i < n; i++) if (res[i] !== "bien" && reste[g[i]]) { res[i] = "mal"; reste[g[i]]--; }
      return res;
    }
    function dessiner() {
      let h = "";
      for (let r = 0; r < ESSAIS; r++) {
        if (r < lignes.length) h += lignes[r].g.split("").map((c, i) => `<span class="m ${lignes[r].e[i]}">${c}</span>`).join("");
        else if (r === lignes.length && !fini) for (let i = 0; i < n; i++) h += saisie[i] ? `<span class="m saisie">${saisie[i]}</span>` : `<span class="m aide">${aides.has(i) ? L[i] : "·"}</span>`;
        else h += `<span class="m"></span>`.repeat(n);
      }
      grille.innerHTML = h;
      clav.querySelectorAll("[data-k]").forEach(b => { const s = etatTouches[b.dataset.k]; b.className = "touche" + (b.dataset.k.length > 1 ? " large" : "") + (s ? " " + s : ""); });
    }
    function touche(k) {
      if (fini) return;
      if (k === "Backspace") saisie = saisie.slice(0, -1);
      else if (k === "Enter") {
        if (saisie.length < n) { secouer(grille); return; }
        const e = evaluer(saisie);
        lignes.push({ g: saisie, e });
        [...saisie].forEach((c, i) => { const rang = { bien: 3, mal: 2, absent: 1 }; if (!etatTouches[c] || rang[e[i]] > rang[etatTouches[c]]) etatTouches[c] = e[i]; });
        e.forEach((s, i) => s === "bien" && aides.add(i));
        if (saisie === L) { fini = true; dessiner(); setTimeout(gagne, 800); return; }
        saisie = "";
        if (lignes.length >= ESSAIS) {
          const libres = [...Array(n).keys()].filter(i => !aides.has(i));
          if (libres.length) aides.add(libres[Math.floor(Math.random() * libres.length)]);
          info.textContent = "Plus d'essais… mais voilà une lettre en cadeau 🎁";
          lignes = [];
        } else info.textContent = "";
      } else if (saisie.length < n) saisie += k;
      dessiner();
    }
    dessiner();
    return ecouterClavier(e => {
      if (e.key === "Enter" || e.key === "Backspace") { e.preventDefault(); touche(e.key); return; }
      const k = e.key.length === 1 && lettresDe(e.key); if (k) touche(k);
    });
  },

  // ---------------------------------------------------------------- CÉSAR
  cesar(el, mot, gagne) {
    const L = lettresDe(mot), cle = 3 + Math.floor(Math.random() * 20);
    const code = [...L].map(c => ALPHABET[(c.charCodeAt(0) - 65 + cle) % 26]);
    let dec = 0, fini = false;
    el.innerHTML = `<p class="consigne">Ce mot a été codé : chaque lettre a été décalée dans l'alphabet. Tourne la roue jusqu'à lire un vrai mot, puis valide !</p>
      <div class="cesar-mot"></div>
      <div class="roue"><button class="btn rond" data-d="-1">◀</button><div class="roue-alpha"></div><button class="btn rond" data-d="1">▶</button></div>
      <div class="actions"><button class="btn" data-v>C'est ce mot ! ✓</button></div><div class="info"></div>`;
    const motEl = el.querySelector(".cesar-mot"), alpha = el.querySelector(".roue-alpha"), info = el.querySelector(".info");
    const decode = c => ALPHABET[(c.charCodeAt(0) - 65 - dec + 26 * 3) % 26];
    function dessiner() {
      motEl.innerHTML = code.map(c => `<span class="case vue">${decode(c)}</span>`).join("");
      alpha.innerHTML = `<span>A → ${ALPHABET[(dec) % 26]}</span><small>décalage ${dec}</small>`;
    }
    el.querySelector(".roue").onclick = e => { const b = e.target.closest("[data-d]"); if (b && !fini) { dec = (dec + +b.dataset.d + 26) % 26; info.textContent = ""; dessiner(); } };
    el.querySelector("[data-v]").onclick = () => {
      if (fini) return;
      if (dec === cle % 26) { fini = true; motEl.classList.add("gagne"); setTimeout(gagne, 600); }
      else { secouer(motEl); info.textContent = "Hmm… ce n'est pas encore un vrai mot."; }
    };
    dessiner();
    return ecouterClavier(e => {
      if (e.key === "ArrowLeft") el.querySelector('[data-d="-1"]').click();
      if (e.key === "ArrowRight") el.querySelector('[data-d="1"]').click();
      if (e.key === "Enter") { e.preventDefault(); el.querySelector("[data-v]").click(); }
    });
  },

  // ------------------------------------------------------------- GRATTAGE
  grattage(el, mot, gagne) {
    el.innerHTML = `<p class="consigne">Gratte la carte pour découvrir le mot ✨</p>
      <div class="grattage"><div class="dessous">${mot}</div><canvas></canvas></div>`;
    const cv = el.querySelector("canvas"), boite = el.querySelector(".grattage");
    const ctx = cv.getContext("2d");
    let fini = false, n = 0;
    requestAnimationFrame(() => {
      cv.width = boite.clientWidth; cv.height = boite.clientHeight;
      const g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
      g.addColorStop(0, "#d9b8c4"); g.addColorStop(.5, "#ecd3c0"); g.addColorStop(1, "#c7b3dc");
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = "28px serif"; ctx.textAlign = "center";
      for (let i = 0; i < 18; i++) { ctx.globalAlpha = .35; ctx.fillText("❀", Math.random() * cv.width, Math.random() * cv.height); }
      ctx.globalAlpha = 1; ctx.fillStyle = "#6b3a4a"; ctx.font = "600 18px Georgia, serif"; ctx.fillText("Gratte ici !", cv.width / 2, cv.height / 2 + 6);
      ctx.globalCompositeOperation = "destination-out";
    });
    let appui = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const gratter = e => {
      if (!appui || fini) return;
      const [x, y] = pos(e); ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
      if (++n % 12 === 0) {
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let vide = 0;
        for (let i = 3; i < d.length; i += 64) if (d[i] === 0) vide++;
        if (vide / (d.length / 64) > 0.5) { fini = true; cv.classList.add("disparait"); setTimeout(gagne, 700); }
      }
    };
    cv.addEventListener("pointerdown", e => { appui = true; cv.setPointerCapture(e.pointerId); gratter(e); });
    cv.addEventListener("pointermove", gratter);
    cv.addEventListener("pointerup", () => appui = false);
    return () => {};
  },
};

const ROTATION = ["pendu", "anagramme", "memory", "motus", "cesar"];

function choisirJeu(jour, idx, mot, demande) {
  let jeu = Array.isArray(demande) ? demande[idx] : demande;
  if (!jeu || jeu === "auto" || !JEUX[jeu]) jeu = ROTATION[(jour + idx * 2) % ROTATION.length];
  const n = lettresDe(mot).length;
  if (n === 0) return "grattage";
  if (n < 3 && ["motus", "anagramme", "memory"].includes(jeu)) return "pendu";
  if (n > 12 && jeu === "motus") return "pendu";
  return jeu;
}
