const express = require('express');
const router  = express.Router();
const { buildRapport } = require('../modules/rapport');

/**
 * @swagger
 * /api/rapport:
 *   get:
 *     summary: Génère le rapport complet des bassins
 *     description: Retourne l'état actuel, les anomalies et les espèces surveillées
 *     responses:
 *       200:
 *         description: Rapport généré avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rapport:
 *                   type: string
 *                 genere_le:
 *                   type: string
 */
router.get('/', (req, res) => {
  try {
    const rapport = buildRapport();
    res.json({
      rapport,
      genere_le: new Date().toLocaleString('fr-FR')
    });
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});

module.exports = router;