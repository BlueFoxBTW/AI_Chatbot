/**
 * NovaStudio Context-Aware Knowledge Engine
 * Provides grounded responses based on the host website's services, pricing,
 * timelines, and OpenAI integration guidelines when running in safe Demo Mode.
 */
window.NovaBotKnowledge = (function () {
  const intents = [
    {
      keywords: ['service', 'offer', 'build', 'wordpress', '3d', 'three', 'chatbot', 'do'],
      reply:
        'NovaStudio specializes in three core services:\n• Custom WordPress & Gutenberg Blocks (2–4 weeks)\n• Interactive 3D & WebGL Experiences with Three.js (3–5 weeks)\n• Context-Aware AI Chatbot Integration (1–2 weeks).'
    },
    {
      keywords: ['price', 'cost', 'package', 'pricing', 'much', 'budget', 'fee'],
      reply:
        'Our transparent packages:\n• Launchpad Site: $650 (5-section responsive site)\n• Growth + AI Assistant: $1,450 (multi-page WordPress + embedded AI chatbot)\n• Enterprise Custom: $2,800+ (bilingual portals, 3D scenes & custom APIs).'
    },
    {
      keywords: ['time', 'long', 'timeline', 'turnaround', 'deadline', 'week', 'delivery'],
      reply:
        'Typical turnaround times: AI Chatbot integrations ship in 1–2 weeks, WordPress websites in 2–4 weeks, and bespoke Three.js 3D experiences in 3–5 weeks.'
    },
    {
      keywords: ['openai', 'api', 'key', 'secure', 'backend', 'proxy', 'php', 'node'],
      reply:
        'For security, API keys must NEVER live in frontend JavaScript. Use the Backend Proxy section below to connect a Node/Express (/api/chat) or WordPress REST route (wp-json/novabot/v1/chat) that reads OPENAI_API_KEY from server environment variables.'
    },
    {
      keywords: ['contact', 'email', 'location', 'dhaka', 'hire', 'book', 'talk'],
      reply:
        'You can reach NovaStudio in Dhaka, Bangladesh at hello@novastudio-demo.dev. Tell me your project type and timeline and I can suggest the right package!'
    },
    {
      keywords: ['hello', 'hi', 'hey', 'salam', 'help'],
      reply:
        'Hello! I’m NovaBot, NovaStudio’s context-aware assistant. Ask me about our services, pricing packages, project turnaround, or how to wire up the OpenAI API safely.'
    }
  ];

  function generateDemoResponse(userText, history) {
    const q = userText.toLowerCase();
    let bestIntent = null;
    let bestScore = 0;

    for (const item of intents) {
      let score = 0;
      for (const kw of item.keywords) {
        if (q.includes(kw)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        bestIntent = item;
      }
    }

    if (bestIntent) return bestIntent.reply;

    // Context-aware fallback referencing recent history if available
    const lastUserTopics = history
      .filter((m) => m.role === 'user')
      .slice(-2)
      .map((m) => m.text)
      .join(' ');

    if (lastUserTopics.toLowerCase().includes('price') || q.includes('discount') || q.includes('student')) {
      return 'We offer a 15% academic & startup discount on the Launchpad ($650) and Growth + AI ($1,450) packages. Contact hello@novastudio-demo.dev for details.';
    }

    return 'I’m tuned specifically to NovaStudio’s website knowledge (services, pricing, timelines, WordPress integration, and OpenAI proxy setup). Try asking: "What packages do you offer?" or "How do you connect the OpenAI API securely?"';
  }

  return { generateDemoResponse };
})();
