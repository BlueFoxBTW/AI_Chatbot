/**
 * Secure Node.js / Express Backend Proxy Example for OpenAI API
 * Keeps OPENAI_API_KEY strictly on the server (never in browser JS).
 * Usage:
 *   npm install express openai dotenv
 *   OPENAI_API_KEY=sk-... node server.example.js
 */
const express = require('express');
const app = express();
app.use(express.json());

const SITE_CONTEXT = `
You are NovaBot, the AI assistant for NovaStudio Web & Creative Agency.
Services: Custom WordPress ($650-$2800+), Interactive 3D/Three.js, AI Chatbots.
Contact: hello@novastudio-demo.dev, Dhaka, Bangladesh.
Answer concisely and stay grounded in NovaStudio offerings.
`;

app.post('/api/chat', async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OPENAI_API_KEY not configured on server.' });
    }

    const { message, history = [] } = req.body;
    const messages = [
      { role: 'system', content: SITE_CONTEXT },
      ...history.map((m) => ({
        role: m.role === 'bot' ? 'assistant' : 'user',
        content: m.text
      })),
      { role: 'user', content: message }
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.4
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Unable to generate reply.';
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log('Secure OpenAI proxy listening on port 3000'));
