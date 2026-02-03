// src/lib/normalizer.js (CommonJS)
const { parse } = require('csv-parse/sync');

function normalizeCardsFromCsv(csvText) {
  const records = parse(csvText, { columns: true, skip_empty_lines: true });
  return records.map(r => ({
    id: r.id || r.ID || r.Id || null,
    title: r.title || r.Title || r.name || '',
    description: r.description || r.Description || '',
    labels: (r.labels || r.Labels || '').split(',').map(s => s.trim()).filter(Boolean),
    assignees: (r.assignees || r.Assignees || '').split(',').map(s => s.trim()).filter(Boolean),
    column: r.column || r.Column || r.status || '',
    created_at: r.created_at || r.createdAt || r.created || null,
    updated_at: r.updated_at || r.updatedAt || r.updated || null,
    done_at: r.done_at || r.doneAt || r.closedAt || null,
    estimate_hours: r.estimate_hours ? Number(r.estimate_hours) : null,
    actual_hours: r.actual_hours ? Number(r.actual_hours) : null,
    comments: parseComments(r.comments || r.Comments || '')
  }));
}

function parseComments(raw) {
  if (!raw) return [];
  return raw.split('||').map(s => {
    const [authorPart, ...txt] = s.split(':');
    return { author: authorPart ? authorPart.trim() : null, text: txt.join(':').trim() };
  }).filter(c => c.text || c.author);
}

module.exports = { normalizeCardsFromCsv };
