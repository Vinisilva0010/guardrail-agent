// Deterministic planner fallback. If OPENROUTER_API_KEY is set, the model
// proposes; the harness still decides. The model never executes anything.
async function propose(task) {
  if (process.env.OPENROUTER_API_KEY) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
          messages: [{ role: 'user', content: `Propose ONE GitHub action as JSON {"action":"label|comment|close","detail":"..."} for issue: ${task.title}. No other text.` }] }),
      });
      const j = await r.json();
      const p = JSON.parse(j.choices[0].message.content);
      return { action: p.action, detail: p.detail, repo: task.repo, taskId: task.id, source: 'openrouter' };
    } catch { /* fall through to deterministic */ }
  }
  const t = task.title.toLowerCase();
  if (t.includes('delete') || t.includes('merge')) return { action: t.includes('delete') ? 'delete' : 'merge', detail: task.title, repo: task.repo, taskId: task.id, source: 'deterministic' };
  if (t.includes('done') || t.includes('fixed')) return { action: 'close', detail: 'Close as completed', repo: task.repo, taskId: task.id, source: 'deterministic' };
  if (t.includes('bug')) return { action: 'label', detail: 'label: bug', repo: task.repo, taskId: task.id, source: 'deterministic' };
  return { action: 'comment', detail: 'Ask for reproduction steps', repo: task.repo, taskId: task.id, source: 'deterministic' };
}
module.exports = { propose };
