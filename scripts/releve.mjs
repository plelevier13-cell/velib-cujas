// Relève l'état des 16 stations autour de Paris 1 et prépare le dossier _site à publier.
// Lancé par GitHub Actions toutes les 10 minutes environ (voir .github/workflows/publier.yml).
// Garde les relevés des 50 dernières minutes, pour que le site connaisse la tendance sur 15 et 30 minutes.
import { mkdir, copyFile, writeFile } from "node:fs/promises";

const STATUS = "https://velib-metropole-opendata.smovengo.cloud/opendata/Velib_Metropole/station_status.json";
const CODES = ["5002", "5003", "5005", "5007", "5012", "5030", "5032", "5122", "5201", "5203", "6029", "6031", "13030", "13035", "13037", "13203"];
const GARDE_MIN = 50;
const PAGES = process.env.PAGES_URL || "";

async function json(url) {
  const r = await fetch(url, { headers: { "User-Agent": "velib-cujas-projet-etudiant" } });
  if (!r.ok) throw new Error(`${url} : HTTP ${r.status}`);
  return r.json();
}

const maintenant = Date.now();
let historique = [];
if (PAGES) {
  try {
    const prec = await json(`${PAGES}live.json?t=${maintenant}`);
    if (Array.isArray(prec.historique)) historique = prec.historique;
  } catch (e) {
    console.log("Pas de relevé précédent :", e.message);
  }
}

try {
  const d = await json(STATUS);
  const s = {};
  for (const st of d.data.stations) {
    const c = String(st.stationCode);
    if (!CODES.includes(c)) continue;
    const elec = (st.num_bikes_available_types || []).reduce((a, t) => a + (t.ebike || 0), 0);
    const ouverte = st.is_installed === 1 && st.is_renting === 1 && st.is_returning === 1 ? 1 : 0;
    // [vélos, dont électriques, bornes libres, ouverte]
    s[c] = [st.num_bikes_available, elec, st.num_docks_available, ouverte];
  }
  historique.push({ t: maintenant, s });
  console.log(`Relevé : ${Object.keys(s).length} stations, 5203 = ${JSON.stringify(s["5203"])}`);
} catch (e) {
  console.log("Relevé impossible :", e.message);
}

historique = historique.filter((h) => maintenant - h.t <= GARDE_MIN * 60000).sort((a, b) => a.t - b.t);

await mkdir("_site", { recursive: true });
for (const f of ["index.html", "modele.json"]) await copyFile(f, `_site/${f}`);
await writeFile("_site/live.json", JSON.stringify({ maj: maintenant, historique }));
console.log(`live.json : ${historique.length} relevés gardés`);
