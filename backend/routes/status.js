const express  = require('express');
const router   = express.Router();
const { chargerBassins, chargerEspeces } = require('../modules/csvParser');
const { GROQ_MODEL } = require('../config/config');

// GET /api/status
router.get('/', (req, res) => {
  const rows    = chargerBassins();
  const especes = chargerEspeces();
  res.json({
    status:        'OK',
    source:        'CSV local',
    model:         GROQ_MODEL,
    bassins_count: [...new Set(rows.map(r => r.bassin_id))].length,
    mesures_count: rows.length,
    especes_count: Object.keys(especes).length,
  });
});
/**
 * @swagger
 * /api/status:
 *   get:
 *     summary: Vérifie que le serveur est actif
 *     responses:
 *       200:
 *         description: Serveur opérationnel
 */
module.exports = router;