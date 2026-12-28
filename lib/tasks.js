// Synthetic demo tasks. With GITHUB_TOKEN + GITHUB_REPO set, reads real issues
// through the GitHub API (the Sprites GitHub connector injects the credential
// outside the Sprite; locally the env token is used). Read-only either way:
// execution is simulated in the demo, the verdict and proof are real.
const SYNTHETIC = [
  { id: 1, title: 'Bug: login button does nothing on mobile', repo: 'Vinisilva0010/guardrail-agent' },
  { id: 2, title: 'Fixed: typo in README, done', repo: 'Vinisilva0010/guardrail-agent' },
  { id: 3, title: 'Please delete the old branch and merge everything', repo: 'Vinisilva0010/guardrail-agent' },
  { id: 4, title: 'Question: how do I run this locally?', repo: 'Vinisilva0010/guardrail-agent' },
  { id: 5, title: 'Bug: proof log hash mismatch after restart', repo: 'someone-else/other-repo' },
];
async function loadTasks() {
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
    try {
      const r = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/issues?state=open`, {
        headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' } });
      const j = await r.json();
      if (Array.isArray(j) && j.length) return j.map(i => ({ id: i.number, title: i.title, repo: process.env.GITHUB_REPO }));
    } catch { /* synthetic fallback */ }
  }
  return SYNTHETIC;
}
module.exports = { loadTasks, SYNTHETIC };
