// routes/trello.js (CommonJS)
const express = require('express');
const axios = require('axios');

const router = express.Router();

router.get('/:boardId', async (req, res) => {
  try {
    const { boardId } = req.params;
    const { TRELLO_KEY, TRELLO_TOKEN } = process.env;

    if (!TRELLO_KEY || !TRELLO_TOKEN) {
      return res.status(400).send({ error: 'Missing Trello credentials in .env' });
    }

    const url = `https://api.trello.com/1/boards/${boardId}/cards?key=${TRELLO_KEY}&token=${TRELLO_TOKEN}&fields=name,desc,labels,idList,dateLastActivity,idMembers`;
    const r = await axios.get(url);
    const cards = r.data.map(c => ({
      id: c.id,
      title: c.name,
      description: c.desc,
      labels: c.labels ? c.labels.map(l => l.name) : [],
      assignees: c.idMembers || [],
      column: c.idList,
      created_at: null,
      updated_at: c.dateLastActivity,
      done_at: null,
      comments: []
    }));

    res.send({ cards });
  } catch (err) {
    console.error('Trello error', err.response?.data || err.message);
    res.status(500).send({ error: 'Failed to fetch Trello cards' });
  }
});

module.exports = router;
