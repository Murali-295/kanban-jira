function normalizeIssueToCard(issue) {
  const fields = issue.fields || {};
  const comments = Array.isArray(fields.comment?.comments)
    ? fields.comment.comments.map(c => ({ author: c.author?.displayName || c.author?.emailAddress, text: c.body, ts: c.created }))
    : [];

  return {
    id: issue.id,
    key: issue.key,
    title: fields.summary || '',
    description: fields.description || '',
    labels: fields.labels || [],
    assignees: fields.assignee ? [fields.assignee.displayName || fields.assignee.emailAddress] : [],
    column: fields.status?.name || null,
    created_at: fields.created || null,
    updated_at: fields.updated || null,
    done_at: fields.resolutiondate || null,
    estimate_hours: null,
    actual_hours: null,
    comments
  };
}

module.exports = { normalizeIssueToCard };
