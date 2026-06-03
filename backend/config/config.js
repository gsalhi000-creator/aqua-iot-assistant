require('dotenv').config();
const path = require('path');

module.exports = {
  PORT:       process.env.PORT || 3001,

  GROQ_API_KEY: process.env.GROQ_API_KEY,
  GROQ_MODEL:   process.env.GROQ_MODEL || 'qwen-qwq-32b',
  GROQ_URL:     'https://api.groq.com/openai/v1/chat/completions',

  CSV_BASSINS: path.join(__dirname, '../data/donnees_bassins.csv'),
  CSV_ESPECES: path.join(__dirname, '../data/especes_poissons_maroc.csv'),
};