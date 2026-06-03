const express  = require('express');
const router   = express.Router();
const { chargerBassins, chargerEspeces } = require('../modules/csvParser');
const { toutesLesAnomalies } = require('../modules/anomalies');

// GET /api/anomalies
router.get('/', (req, res) => {
  const rows       = chargerBassins();
  const especesMap = chargerEspeces();
  const anomalies  = toutesLesAnomalies(rows, especesMap);
  res.json({ total: anomalies.length, anomalies: anomalies.slice(-100) });
});
/**
 * @swagger
 * /api/anomalies:
 *   get:
 *     summary: Liste les anomalies détectées par espèce
 *     responses:
 *       200:
 *         description: Tableau d'anomalies avec bassin et paramètre
 */
module.exports = router;