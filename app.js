(function () {
  const APERCU = new URLSearchParams(location.search).has("apercu");
  const CLE = "jardin-avent-" + CONFIG.annee + (APERCU ? "-apercu" : "");
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const COULEURS = ["#e9c9c3", "#c9d8c5", "#f2dcc0", "#d9cde6", "#c7dbe0", "#f0cfd8"];
  const $ = id => document.getElementById(id);

  let etat = { ouverts: {}, resolus: {} };
  try { etat = Object.assign(etat, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  const sauver = () => localStorage.setItem(CLE, JSON.stringify(etat));

  const ouverture = j => new Date(CONFIG.annee, CONFIG.mois - 1, j, CONFIG.heure, CONFIG.minute);
  const ouvrable = j => APERCU || Date.now() >= ouverture(j).getTime();
  const heureTxt = `${CONFIG.heure}h${String(CONFIG.minute).padStart(2, "0")}`;

  // Fleur du jour : celle nommée dans mots.js, sinon dans l'ordre du catalogue
  function indexFleur(j) {
    const nom = (JOURS[j] || {}).fleur, i = nom ? FLEURS.findIndex(f => norm(f.nom) === norm(nom)) : -1;
    return i >= 0 ? i : (j - 1) % FLEURS.length;
  }
  const echapper = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Phrase avec les mots à trouver remplacés par des cases (ou surlignés une fois trouvés)
  function phraseHTML(phrase, mots, trouves, actif = -1) {
    const esc = mots.map(m => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp(`(?<!\\p{L})(${esc.join("|")})(?!\\p{L})`, "giu");
    return echapper(phrase).replace(re, m => {
      const i = mots.findIndex(x => x.toLowerCase() === m.toLowerCase());
      if (trouves.has(i)) return `<mark>${m}</mark>`;
      return `<span class="trou${i === actif ? " actif" : ""}">${[...m].map(() => "<i></i>").join("")}${mots.length > 1 ? `<sup>${i + 1}</sup>` : ""}</span>`;
    });
  }

  $("titre").textContent = CONFIG.titre;
  $("sous-titre").textContent = CONFIG.sousTitre;
  document.title = CONFIG.titre;
  if (APERCU) { $("apercu").hidden = false; $("raz").onclick = () => { localStorage.removeItem(CLE); location.reload(); }; }

  // Musique (lecteur YouTube officiel, lancé au clic : les navigateurs bloquent le son automatique)
  if (CONFIG.musique && CONFIG.musique.youtube) {
    const id = CONFIG.musique.youtube, boite = $("musique"), btn = $("btn-musique"), lect = $("lecteur");
    let joue = false;
    const maj = () => { btn.innerHTML = joue ? "⏹ Couper la musique" : `🎵 ${echapper(CONFIG.musique.titre || "Musique")}`; boite.classList.toggle("joue", joue); };
    btn.onclick = () => {
      joue = !joue;
      lect.innerHTML = joue ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&loop=1&playlist=${encodeURIComponent(id)}&rel=0&playsinline=1" title="${echapper(CONFIG.musique.titre || "Musique")}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>` : "";
      maj();
    };
    boite.hidden = false; maj();
  }

  // Pétales qui tombent en fond
  const fond = document.querySelector(".petales-fond");
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.style.cssText = `left:${Math.random() * 100}%;animation-delay:${-Math.random() * 20}s;animation-duration:${14 + Math.random() * 12}s;--d:${(Math.random() - .5) * 200}px;background:${["#f4b6c8", "#f7d2dc", "#e8c3e8", "#fbe0c4"][i % 4]}`;
    fond.appendChild(p);
  }

  // Ordre mélangé (fixe) des portes
  let graine = 42;
  const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const NB = CONFIG.nbJours || 31;
  const ordre = Array.from({ length: NB }, (_, i) => i + 1);
  for (let i = NB - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }

  const grille = $("grille");
  ordre.forEach((j, k) => {
    const b = document.createElement("button");
    b.className = "porte" + ([3, 10, 17].includes(k) ? " large" : "");
    b.dataset.j = j;
    b.style.setProperty("--c", COULEURS[(j * 7) % COULEURS.length]);
    const fi = indexFleur(j);
    b.innerHTML = `<div class="interieur">
        <div class="recto"><span class="num">${j}</span><span class="statut"></span></div>
        <div class="verso">${svgFleur(fi)}<span class="nom">${FLEURS[fi].nom}</span><span class="badge">✓</span></div>
      </div>`;
    b.onclick = () => cliquer(j, b);
    grille.appendChild(b);
  });

  function majPortes() {
    let prochaine = null;
    grille.querySelectorAll(".porte").forEach(b => {
      const j = +b.dataset.j, ok = ouvrable(j);
      b.classList.toggle("verrou", !ok);
      b.classList.toggle("dispo", ok && !etat.ouverts[j]);
      b.classList.toggle("ouverte", !!etat.ouverts[j]);
      b.classList.toggle("resolue", !!etat.resolus[j]);
      b.querySelector(".statut").textContent = ok ? "à ouvrir" : "🔒";
      if (!ok && (prochaine === null || j < prochaine)) prochaine = j;
    });
    const n = Object.keys(etat.resolus).length;
    $("progression").textContent = `${n} / ${NB} messages découverts`;
    return prochaine;
  }

  function tic() {
    const p = majPortes(), c = $("compteur");
    if (p === null) { c.innerHTML = `<span>Toutes les fleurs ont éclos 🌸</span>`; return; }
    let ms = ouverture(p) - Date.now();
    const h = Math.floor(ms / 3.6e6), m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1000) % 60;
    const deux = x => String(x).padStart(2, "0");
    c.innerHTML = `<small>${p === 1 ? "La première fleur éclot dans" : `La fleur n°${p} éclot dans`}</small><b>${h >= 24 ? Math.floor(h / 24) + "j " + deux(h % 24) : deux(h)}:${deux(m)}:${deux(s)}</b>`;
  }
  tic(); setInterval(tic, 1000);

  let toastT;
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("vu"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("vu"), 2600); }

  function cliquer(j, b) {
    if (!ouvrable(j)) {
      secouer(b);
      toast(`Patience… cette fleur éclora le ${j} ${MOIS[CONFIG.mois - 1]} à ${heureTxt} 🌱`);
      return;
    }
    if (!etat.ouverts[j]) { etat.ouverts[j] = true; sauver(); majPortes(); setTimeout(() => ouvrirJour(j), 750); }
    else ouvrirJour(j);
  }

  // ------------------------------------------------------------ MODALE
  let nettoyer = () => {};
  const modale = $("modale");
  function fermer() { nettoyer(); nettoyer = () => {}; modale.hidden = true; document.body.classList.remove("bloque"); }
  $("fermer").onclick = fermer;
  modale.onclick = e => { if (e.target === modale) fermer(); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modale.hidden) fermer(); });

  function ouvrirJour(j) {
    const fi = indexFleur(j), f = FLEURS[fi], cfg = JOURS[j] || {}, mots = (cfg.mots || []).filter(Boolean);
    $("m-fleur").innerHTML = svgFleur(fi, "eclot");
    $("m-jour").textContent = `${j} ${MOIS[CONFIG.mois - 1]}`;
    $("m-nom").textContent = f.nom;
    $("m-sens").textContent = f.sens;
    modale.hidden = false; document.body.classList.add("bloque");
    if (!mots.length) { etat.resolus[j] = true; sauver(); majPortes(); afficherFin(j, mots, cfg); return; }
    if (etat.resolus[j]) afficherFin(j, mots, cfg, true);
    else lancer(j, mots, cfg, 0);
  }

  function lancer(j, mots, cfg, i) {
    nettoyer();
    $("m-etape").innerHTML = (cfg.phrase ? `<p class="phrase">${phraseHTML(cfg.phrase, mots, new Set([...Array(i).keys()]), i)}</p>` : "")
      + (mots.length > 1 ? `<span class="pastille">Mot ${i + 1} / ${mots.length}</span>` : "");
    const zone = $("m-jeu");
    zone.className = "jeu";
    let nom = choisirJeu(j, i, mots[i], cfg.jeu);
    zone.innerHTML = "";
    const quandGagne = () => {
      nettoyer(); nettoyer = () => {};
      pluieDePetales();
      if (i + 1 < mots.length) {
        zone.className = "jeu";
        if (cfg.phrase) $("m-etape").innerHTML = `<p class="phrase">${phraseHTML(cfg.phrase, mots, new Set([...Array(i + 1).keys()]))}</p>`;
        zone.innerHTML = `<div class="revele"><p>Premier mot trouvé !</p><div class="mot">${mots[i]}</div><button class="btn">Mot suivant →</button></div>`;
        zone.querySelector("button").onclick = () => lancer(j, mots, cfg, i + 1);
      } else {
        etat.resolus[j] = true; sauver(); majPortes();
        afficherFin(j, mots, cfg);
      }
    };
    try { nettoyer = JEUX[nom](zone, mots[i], quandGagne) || (() => {}); }
    catch (e) { console.error(e); nom = "grattage"; nettoyer = JEUX.grattage(zone, mots[i], quandGagne); }
    zone.classList.add("jeu-" + nom);
  }

  function afficherFin(j, mots, cfg, dejaVu) {
    $("m-etape").innerHTML = "";
    const zone = $("m-jeu");
    zone.className = "jeu";
    zone.innerHTML = `<div class="revele">
      ${cfg.phrase ? `<p>${dejaVu ? "" : "Bravo ! "}Le message du jour</p>
        <blockquote class="phrase-finale">${phraseHTML(cfg.phrase, mots, new Set(mots.keys()))}</blockquote>`
      : mots.length ? `<p>${dejaVu ? "" : "Bravo ! "}${mots.length > 1 ? "Les mots" : "Le mot"} du jour</p>
        <div class="mots">${mots.map(m => `<div class="mot">${m}</div>`).join("")}</div>`
        : `<p>Pas de mot aujourd'hui… juste une jolie fleur pour toi 🌸</p>`}
      ${cfg.message ? `<p class="message">${cfg.message}</p>` : ""}
      ${mots.length && dejaVu ? `<button class="btn secondaire">Rejouer</button>` : ""}
    </div>`;
    const r = zone.querySelector(".secondaire");
    if (r) r.onclick = () => lancer(j, mots, cfg, 0);
  }

  function pluieDePetales() {
    const c = ["#f4a6c3", "#f7d046", "#c8102e", "#b39ae6", "#7fb3f0", "#ffffff", "#f6a5c0"];
    for (let i = 0; i < 40; i++) {
      const p = document.createElement("span");
      p.className = "confetti";
      p.style.cssText = `left:${50 + (Math.random() - .5) * 30}%;background:${c[i % c.length]};--x:${(Math.random() - .5) * 700}px;--y:${-200 - Math.random() * 350}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .15}s`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2600);
    }
  }
})();
