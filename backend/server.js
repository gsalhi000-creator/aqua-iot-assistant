const express = require('express');
const cors    = require('cors');
const path    = require('path');
const swaggerUi  = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const { PORT, GROQ_API_KEY, GROQ_MODEL } = require('./config/config');
const { chargerBassins, chargerEspeces } = require('./modules/csvParser');

// ─── Routes ───────────────────────────────────────────────
const chatRoute      = require('./routes/chat');
const statusRoute    = require('./routes/status');
const anomaliesRoute = require('./routes/anomalies');
const dataRoute      = require('./routes/data');
const rapportRoute = require('./routes/rapport');
// ─── App ──────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── Swagger ──────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── Montage des routes ───────────────────────────────────
app.use('/api/chat',      chatRoute);
app.use('/api/status',    statusRoute);
app.use('/api/anomalies', anomaliesRoute);
app.use('/api/data',      dataRoute);
app.use('/api/rapport', rapportRoute);
// ─── Démarrage ────────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    const rows    = chargerBassins();
    const especes = chargerEspeces();
    console.log(`\n Agri4.0 — ${GROQ_MODEL} — http://localhost:${PORT}`);
    console.log(` CSV bassins  : ${rows.length} mesures chargées`);
    console.log(` CSV espèces  : ${Object.keys(especes).length} espèces chargées`);
    console.log(` Chat         : POST /api/chat`);
    console.log(` Anomalies    : GET  /api/anomalies`);
    console.log(` Status       : GET  /api/status`);
    console.log(` Data         : GET  /api/data`);
    if (!GROQ_API_KEY) console.warn('  GROQ_API_KEY manquante dans le .env !');
  });
}

module.exports = app;