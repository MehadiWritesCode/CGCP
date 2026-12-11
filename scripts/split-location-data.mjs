// Run once:  node scripts/split-location-data.mjs
// - unions.full.json  ->  public/data/unions/<upazilaId>.json  (lazy-loaded)
// - districts / upazilas: drop unused fields (url, lat, lon) to shrink the client bundle
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

// 1) unions -> one small file per upazila
const unions = read("scripts/source/unions.full.json");
const byUpazila = new Map();
for (const u of unions) {
  const list = byUpazila.get(u.upazilla_id) ?? [];
  list.push({ id: u.id, name: u.name, bn_name: u.bn_name });
  byUpazila.set(u.upazilla_id, list);
}
const outDir = path.join(root, "public/data/unions");
fs.mkdirSync(outDir, { recursive: true });
for (const [id, list] of byUpazila) {
  fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(list));
}
console.log(`unions: ${unions.length} rows -> ${byUpazila.size} files`);

// 2) slim districts + upazilas
const slim = (file, keys) => {
  const p = path.join(root, "data", file);
  const rows = JSON.parse(fs.readFileSync(p, "utf8"));
  const out = rows.map((r) => Object.fromEntries(keys.map((k) => [k, r[k]])));
  fs.writeFileSync(p, JSON.stringify(out));
  console.log(`${file}: ${fs.statSync(p).size} bytes`);
};
slim("districts.json", ["id", "division_id", "name", "bn_name"]);
slim("upazilas.json", ["id", "district_id", "name", "bn_name"]);
