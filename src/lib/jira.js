// src/lib/jira.js (CommonJS)
const axios = require('axios');
const { normalizeIssueToCard } = require('./jira-normalizer');

async function fetchBoardIssues({ boardId, from, to }) {
  const BASE = process.env.JIRA_BASE_URL;
  const EMAIL = process.env.JIRA_EMAIL;
  const TOKEN = process.env.JIRA_API_TOKEN;

  if (!BASE || !EMAIL || !TOKEN) {
    throw new Error('Jira credntials missing. Check your .env.');
  }

  const AUTH = Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64');

  const now = new Date();
  const toDate = to ? new Date(to) : now;
  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const fmt = d => d.toISOString().slice(0, 10);
  const jql = `resolved >= "${fmt(fromDate)}" AND resolved <= "${fmt(toDate)}" ORDER BY resolved DESC`;

  const endpoint = `${BASE}/rest/agile/1.0/board/${boardId}/issue`;
  const pageSize = 50;
  let startAt = 0;
  let total = 1;
  const allIssues = [];

  try {
    while (startAt < total) {
      const url = `${endpoint}?jql=${encodeURIComponent(jql)}&startAt=${startAt}&maxResults=${pageSize}&fields=summary,description,labels,assignee,created,updated,resolutiondate,comment,status,issuetype`;
      const r = await axios.get(url, {
        headers: { Authorization: `Basic ${AUTH}`, Accept: 'application/json' }
      });
      const data = r.data;
      total = data.total || 0;
      allIssues.push(...(data.issues || []));
      startAt += pageSize;
    }

    const cards = allIssues.map(normalizeIssueToCard);
    return cards;
  } catch (err) {
    console.error('Jira fetch error:', err.response?.data || err.message);
    throw new Error('Failed to fetch issues from Jira board.');
  }
}

module.exports = { fetchBoardIssues };
