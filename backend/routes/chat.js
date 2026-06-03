const express  = require('express');
const router   = express.Router();
const { buildRapport } = require('../modules/rapport');
const { appelGroq }    = require('../modules/groq');

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { question, history = [] } = req.body;
    const rapport = buildRapport();
    const answer  = await appelGroq(rapport, history, question);
    res.json({ answer });
  } catch (err) {
    console.error(' Erreur Groq :', err.message);
    res.status(500).json({ error: 'Erreur Groq : ' + err.message });
  }
});
/**
 * @swagger
 * /api/chat:
 *   post:
 *     summary: Envoie une question à l'assistant IA Groq
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question:
 *                 type: string
 *                 example: "État du bassin 1 ?"
 *               historique:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Réponse générée par le LLM
 */
module.exports = router;