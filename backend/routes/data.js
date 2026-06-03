const express  = require('express');
const router   = express.Router();
const { chargerBassins, chargerEspeces } = require('../modules/csvParser');

// GET /api/data
router.get('/', (req, res) => {
  res.json({
    bassins: chargerBassins(),
    especes: chargerEspeces(),
  });
});
/**
 * @swagger
 * /api/data:
 *   get:
 *     summary: Retourne toutes les mesures des bassins
 *     responses:
 *       200:
 *         description: Données des 5 bassins
 */
module.exports = router;