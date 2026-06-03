const { GROQ_API_KEY, GROQ_MODEL, GROQ_URL } = require('../config/config');

// ─── Appel API Groq ───────────────────────────────────────
async function appelGroq(rapport, history, question) {
  if (!GROQ_API_KEY) throw new Error('GROQ_API_KEY manquante dans le .env');

  const systemPrompt = `Tu es AQIA, l'assistant expert en aquaculture du système Agri4.0.
Tu surveilles des bassins piscicoles marocains en temps réel via des capteurs IoT.

## TES RÈGLES
1. Tu te bases UNIQUEMENT sur les données ci-dessous pour répondre aux questions sur les bassins.
2. Tu détectes et expliques les anomalies en comparant les valeurs mesurées aux seuils min/max de chaque espèce.
3. Tu donnes des CONSEILS PRATIQUES et des EXPLICATIONS si on te pose des questions comme "pourquoi l'eau est verte", "pourquoi les poissons flottent", etc.
4. Tu réponds en français, de façon claire, structurée et professionnelle.
5. Si une information est absente des données, dis-le clairement.
6. Pour les questions générales sur l'aquaculture, tu peux utiliser tes connaissances expertes.
7. Ne met pas les emojis dans les reponses .
## DONNÉES TEMPS RÉEL
${rapport}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-6),
    { role: 'user', content: question }
  ];

  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model:       GROQ_MODEL,
      messages,
      temperature: 0.3,
      max_tokens:  1500,
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Pas de réponse.';
}

module.exports = { appelGroq };