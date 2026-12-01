// Transforme mots.js (lisible, privé, jamais publié) en donnees.js (encodé, publié).
// À relancer après chaque modification de mots.js :   node encoder.js
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");

const src = fs.readFileSync(path.join(__dirname, "mots.js"), "utf8");
const ctx = {};
vm.runInNewContext(src + "\n;this.CONFIG = CONFIG; this.JOURS = JOURS;", ctx);

const cle = crypto.randomBytes(24);
const octets = Buffer.from(JSON.stringify(ctx.JOURS), "utf8").map((b, i) => b ^ cle[i % cle.length]);

const sortie = `// Fichier généré par encoder.js — ne pas modifier à la main.
const CONFIG = ${JSON.stringify(ctx.CONFIG, null, 2)};
const JOURS = ((d, k) => {
  const b = Uint8Array.from(atob(d), c => c.charCodeAt(0)), K = Uint8Array.from(atob(k), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(b.map((x, i) => x ^ K[i % K.length])));
})("${Buffer.from(octets).toString("base64")}", "${cle.toString("base64")}");
`;
fs.writeFileSync(path.join(__dirname, "donnees.js"), sortie);
console.log(`donnees.js généré : ${Object.keys(ctx.JOURS).length} jours encodés.`);
