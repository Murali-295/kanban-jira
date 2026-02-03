// src/lib/llm.js (CommonJS)
// Simple axios wrapper for OpenAI chat completions — replace with official SDK if desired.
const axios = require('axios');

async function callLLM(promptTemplate, payload, apiKey) {
  if (!apiKey) throw new Error('OPENAI_API_KEY not provided');

  const system = "You are an assistant that writes concise, factual Kanban board summaries. Output must be in plain text and human-readable.";
  const content = `${promptTemplate}\n\n### DATA_JSON\n${JSON.stringify(payload, null, 2)}`;

  const body = {
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content }
    ],
    max_tokens: 600
  };

  const r = await axios.post('https://api.openai.com/v1/chat/completions', body, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });

  const text = r.data && r.data.choices && r.data.choices[0] && r.data.choices[0].message && r.data.choices[0].message.content;
  return text || null;
}

module.exports = { callLLM };
