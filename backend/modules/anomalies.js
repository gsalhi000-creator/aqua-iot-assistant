// ─── Paramètres surveillés ────────────────────────────────
const CHECKS = [
  ['temperature_C',       'temp_min',        'temp_max',        '°C',    'Température'],
  ['oxygene_dissous_mgL', 'oxygene_min',     'oxygene_max',     'mg/L',  'Oxygène dissous'],
  ['ph',                  'ph_min',          'ph_max',          '',      'pH'],
  ['salinite_ppt',        'salinite_min',    'salinite_max',    'ppt',   'Salinité'],
  ['turbidite_NTU',       'turbidite_min',   'turbidite_max',   'NTU',   'Turbidité'],
  ['conductivite_mScm',   'conductivite_min','conductivite_max','mS/cm', 'Conductivité'],
  ['lumiere_lux',         'lumiere_min',     'lumiere_max',     'lux',   'Lumière'],
];

// ─── Détecter les anomalies d'une mesure ──────────────────
function detecterAnomalies(mesure, seuils) {
  if (!seuils) return [];
  const alertes = [];

  CHECKS.forEach(([champ, cMin, cMax, unite, label]) => {
    const val = mesure[champ];
    if (val === undefined || val === '' || isNaN(val)) return;

    if (seuils[cMin] !== undefined && val < seuils[cMin])
      alertes.push({ label, champ, val, seuil: seuils[cMin], direction: 'TROP BAS', unite });
    else if (seuils[cMax] !== undefined && val > seuils[cMax])
      alertes.push({ label, champ, val, seuil: seuils[cMax], direction: 'TROP ÉLEVÉ', unite });
  });

  return alertes;
}

// ─── Parcourir tout l'historique CSV ──────────────────────
function toutesLesAnomalies(rows, especesMap) {
  const anomalies = [];
  rows.forEach(r => {
    const alertes = detecterAnomalies(r, especesMap[r.espece] || {});
    alertes.forEach(a => {
      anomalies.push({
        date:   `${r.date} ${r.heure}`,
        bassin: `Bassin_${r.bassin_id}`,
        espece: r.espece,
        ...a
      });
    });
  });
  return anomalies;
}

module.exports = { detecterAnomalies, toutesLesAnomalies };