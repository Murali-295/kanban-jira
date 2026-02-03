// routes/jira.js (CommonJS)
const express = require('express');
const { fetchBoardIssues } = require('../src/lib/jira');

const router = express.Router();

router.get('/:boardId', async (req, res) => {
  try {
    const { boardId } = req.params;
    const { from, to } = req.query;

    const cards = await fetchBoardIssues({ boardId, from, to });
    res.send({ cards });
  } catch (err) {
    console.error('Jira route error:', err.message);
    res.status(500).send({ error: err.message });
  }
});

module.exports = router;
