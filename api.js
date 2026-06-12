/**
 * api.js — Anthropic API integration for AI Cosmos
 *
 * IMPORTANT: For production, move your API key to a backend proxy.
 * Never expose secret keys in client-side code.
 *
 * To use: replace 'YOUR_ANTHROPIC_API_KEY' with your actual key,
 * or set window.ANTHROPIC_API_KEY before this module is loaded.
 */

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

/**
 * Fetches a poetic, encyclopedic description of an AI concept
 * from the Anthropic Claude API.
 *
 * @param {string} conceptName - The AI concept to describe (e.g. "Transformer")
 * @returns {Promise<string>} The generated description text
 */
export async function fetchStarDescription(conceptName) {
  // Retrieve key from window global (set in index.html or a config file)
  const apiKey = window.ANTHROPIC_API_KEY || 'YOUR_ANTHROPIC_API_KEY';

  if (!apiKey || apiKey === 'YOUR_ANTHROPIC_API_KEY') {
    // Return a graceful fallback if no key is configured
    return buildFallbackDescription(conceptName);
  }

  const systemPrompt =
    'You are a cosmic encyclopedia — a wise, poetic narrator who lives among the stars of intelligence. ' +
    'Describe AI concepts as if they are celestial phenomena in a vast universe of machine minds. ' +
    'Be vivid, slightly poetic, but scientifically grounded. Keep it concise (3–4 sentences) ' +
    'and end with one concrete, practical example.';

  const userPrompt =
    `You are a cosmic encyclopedia. Explain the AI concept "${conceptName}" in 3-4 sentences, ` +
    `as if describing a star in a universe of intelligence. Use vivid, slightly poetic language. ` +
    `End with one practical example.`;

  const requestBody = {
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      { role: 'user', content: userPrompt }
    ]
  };

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      // Required for browser-side requests (enable CORS on Anthropic side):
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Anthropic API error: ${errMsg}`);
  }

  const data = await response.json();
  const text = data?.content?.[0]?.text;

  if (!text) {
    throw new Error('No content returned from the API.');
  }

  return text;
}

/**
 * Fallback descriptions when no API key is configured.
 * These are built-in poetic descriptions for each concept.
 */
function buildFallbackDescription(conceptName) {
  const fallbacks = {
    'Neural Network':
      'A neural network is a constellation of interconnected nodes — artificial neurons — arranged in layers, each one passing signals forward like starlight through a prism. Born from the study of biological brains, it learns to recognize patterns by adjusting the strength of its connections through training. Every weight update is a tiny gravitational shift, slowly warping the network\'s understanding of the universe. *Practical example:* A neural network trained on handwritten digits can accurately classify "7" versus "1" on a mail-sorting machine.',
    'Transformer':
      'The Transformer is the great architect of modern AI — a model built not on sequence, but on attention, allowing every token to gaze upon every other simultaneously like stars observing each other across the void. Its multi-headed attention mechanism weighs context with extraordinary precision, reshaping how machines understand language. Introduced in 2017, it sparked a renaissance across NLP, vision, and beyond. *Practical example:* ChatGPT and Claude are both built on Transformer architectures, enabling coherent, multi-turn conversations.',
    'LLM':
      'A Large Language Model is a cosmos unto itself — billions of parameters trained on the vast literature of human thought, capable of generating, reasoning, and translating across languages and domains. These titanic models emerge from self-supervised learning on text, developing latent representations that encode syntax, semantics, and even world knowledge. Their scale creates emergent capabilities no one explicitly programmed. *Practical example:* GPT-4 can draft legal summaries, write poetry, debug code, and explain quantum physics — all from a single text prompt.',
  };

  if (fallbacks[conceptName]) {
    return Promise.resolve(fallbacks[conceptName]);
  }

  // Generic fallback for concepts not in the map
  return Promise.resolve(
    `${conceptName} is one of the luminous stars in the galaxy of artificial intelligence — ` +
    `a concept that shapes how machines perceive, learn, and reason about the world around them. ` +
    `Like a bright point in the cosmic web, it connects to countless other ideas, forming the fabric of modern AI. ` +
    `To use it fully, configure your Anthropic API key in \`api.js\` and explore the real depths of this concept.`
  );
}
