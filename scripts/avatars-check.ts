// Basic validation to catch missing sizes/alt; extend as needed.
import fs from "node:fs";
const m=JSON.parse(fs.readFileSync(".tmp.manifest.json","utf8"));
for(const it of m){ if(!it.alt || !it.width || !it.height) { console.error("Invalid:", it.file); process.exit(1);} }
console.log("Manifest looks OK.");
