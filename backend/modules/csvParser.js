const fs   = require('fs');
const path = require('path');
const { CSV_BASSINS, CSV_ESPECES } = require('../config/config');

// ─── Parseur CSV générique ─────────────────────────────────
function parseCSV(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const lines   = fs.readFileSync(filePath, 'utf-8').trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const vals = line.split(',');
    const obj  = {};
    headers.forEach((h, i) => {
      const v = (vals[i] || '').trim();
      obj[h]  = v === '' ? '' : isNaN(v) ? v : parseFloat(v);
    });
    return obj;
  });
}

// ─── Charger les bassins ───────────────────────────────────
function chargerBassins() {
  return parseCSV(CSV_BASSINS);
}

// ─── Charger les espèces (map espece → seuils) ────────────
function chargerEspeces() {
  const rows = parseCSV(CSV_ESPECES);
  const map  = {};
  rows.forEach(r => { if (r.espece) map[r.espece] = r; });
  return map;
}

module.exports = { parseCSV, chargerBassins, chargerEspeces };