const { chargerBassins, chargerEspeces } = require('./csvParser');
const { detecterAnomalies, toutesLesAnomalies } = require('./anomalies');

// ─── Construire le rapport complet pour l'IA ──────────────
function buildRapport() {
  const especesMap = chargerEspeces();
  const rows       = chargerBassins();
  if (!rows.length) return 'Aucune donnée disponible dans les CSV.';

  // Garder la dernière mesure par bassin
  const derniereMesure = {};
  rows.forEach(r => {
    derniereMesure[String(r.bassin_id || 'inconnu')] = r;
  });

  const toutesAnomalies = toutesLesAnomalies(rows, especesMap);

  let rapport = `=== RAPPORT AQUACULTURE AGRI4.0 ===\n\n`;

  // ── État actuel de chaque bassin ──
  rapport += `── ÉTAT ACTUEL DES BASSINS ──\n`;
  Object.entries(derniereMesure).forEach(([id, m]) => {
    const seuils  = especesMap[m.espece] || {};
    const alertes = detecterAnomalies(m, seuils);

    rapport += `\nBASIN_${id} | Espèce: ${m.espece} | ${m.date} ${m.heure} | Volume: ${m.volume_L}L | Eau: ${m.type_eau}\n`;
    rapport += `  Température   : ${m.temperature_C}°C       [seuil: ${seuils.temp_min ?? '?'}–${seuils.temp_max ?? '?'}°C]\n`;
    rapport += `  Oxygène       : ${m.oxygene_dissous_mgL}mg/L    [seuil: ${seuils.oxygene_min ?? '?'}–${seuils.oxygene_max ?? '?'}mg/L]\n`;
    rapport += `  pH            : ${m.ph}           [seuil: ${seuils.ph_min ?? '?'}–${seuils.ph_max ?? '?'}]\n`;
    rapport += `  Salinité      : ${m.salinite_ppt}ppt       [seuil: ${seuils.salinite_min ?? '?'}–${seuils.salinite_max ?? '?'}ppt]\n`;
    rapport += `  Turbidité     : ${m.turbidite_NTU}NTU       [seuil: ${seuils.turbidite_min ?? '?'}–${seuils.turbidite_max ?? '?'}NTU]\n`;
    rapport += `  Conductivité  : ${m.conductivite_mScm}mS/cm    [seuil: ${seuils.conductivite_min ?? '?'}–${seuils.conductivite_max ?? '?'}mS/cm]\n`;
    rapport += `  Lumière       : ${m.lumiere_lux}lux       [seuil: ${seuils.lumiere_min ?? '?'}–${seuils.lumiere_max ?? '?'}lux]\n`;

    if (alertes.length) {
      alertes.forEach(a => {
        rapport += `  ⚠️  ANOMALIE: ${a.label} = ${a.val}${a.unite} (${a.direction}, seuil = ${a.seuil}${a.unite})\n`;
      });
    } else {
      rapport += `  ✅ Tous les paramètres sont dans les normes.\n`;
    }
    if (m.notes && m.notes !== 'RAS') rapport += `  📝 Note: ${m.notes}\n`;
  });

  // ── Historique anomalies ──
  rapport += `\n── HISTORIQUE ANOMALIES (20 dernières) ──\n`;
  if (toutesAnomalies.length === 0) {
    rapport += `Aucune anomalie détectée dans l'historique.\n`;
  } else {
    toutesAnomalies.slice(-20).forEach(a => {
      rapport += `[${a.date}] ${a.bassin} (${a.espece}): ${a.label}=${a.val}${a.unite} ${a.direction} (seuil: ${a.seuil}${a.unite})\n`;
    });
  }

  // ── Espèces surveillées ──
  rapport += `\n── ESPÈCES SURVEILLÉES ──\n`;
  [...new Set(rows.map(r => r.espece))].forEach(esp => {
    const s = especesMap[esp];
    if (s) rapport += `${esp} (${s.nom_scientifique}) — eau ${s.type_eau} — temp: ${s.temp_min}–${s.temp_max}°C, O2: ${s.oxygene_min}–${s.oxygene_max}mg/L, pH: ${s.ph_min}–${s.ph_max}\n`;
  });

  return rapport;
}

module.exports = { buildRapport };