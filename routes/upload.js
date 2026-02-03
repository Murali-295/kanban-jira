// routes/upload.js (CommonJS)
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const { normalizeCardsFromCsv } = require('../src/lib/normalizer');
const { computeMetrics, selectTop } = require('../src/lib/metrics');
const { callLLM } = require('../src/lib/llm');

const router = express.Router();
const upload = multer({ dest: path.join(process.cwd(), 'uploads') });

router.post('/csv', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).send({ error: 'file required' });

    const csv = fs.readFileSync(file.path, 'utf8');
    const cards = normalizeCardsFromCsv(csv);
    fs.unlinkSync(file.path);

    const from = new Date();
    from.setDate(from.getDate() - 30);
    const to = new Date();

    const filtered = cards.filter(c => {
      if (!c.done_at) return false;
      const done = new Date(c.done_at);
      return done >= from && done <= to;
    });

    const metrics = computeMetrics(filtered);
    const top = selectTop(filtered, 5);

    const promptPath = path.join(process.cwd(), 'templates', 'aggregate_prompt.txt');
    const prompt = fs.existsSync(promptPath) ? fs.readFileSync(promptPath, 'utf8') : '';

    const payload = { cards: top, metrics };
    const llmResponse = await callLLM(prompt, payload, process.env.OPENAI_API_KEY);

    res.send({ summary: llmResponse, metrics, top });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: err.message });
  }
});

module.exports = router;
