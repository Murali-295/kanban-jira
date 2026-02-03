// src/lib/metrics.js (CommonJS)
function computeMetrics(cards) {
  const throughput = cards.length;
  const cycleTimes = cards
    .map(c => {
      if (!c.created_at || !c.done_at) return null;
      const a = new Date(c.created_at);
      const b = new Date(c.done_at);
      return (b - a) / (1000 * 60 * 60 * 24); // days
    })
    .filter(n => n !== null);
  const avgCycle = cycleTimes.length ? (cycleTimes.reduce((a,b)=>a+b,0) / cycleTimes.length) : null;
  const blockers = cards.filter(c => c.comments && c.comments.some(cm => /block/i.test(cm.text))).length;
  const wip = cards.filter(c => !c.done_at).length;
  return { throughput, avgCycleDays: avgCycle, blockerCount: blockers, wip };
}

function selectTop(cards, n = 5) {
  return cards
    .slice()
    .sort((a,b) => (b.comments ? b.comments.length : 0) - (a.comments ? a.comments.length : 0))
    .slice(0, n)
    .map(c => ({ id: c.id, title: c.title, one_line: (c.description||'').split('\n')[0], owner: (c.assignees && c.assignees[0]) || null, done_at: c.done_at }));
}

module.exports = { computeMetrics, selectTop };
