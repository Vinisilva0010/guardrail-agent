const http = require('http');
const fs = require('fs');
const path = require('path');
const { RULES, decide, appendProof, verifyChain } = require('./lib/harness');
const { propose } = require('./lib/planner');
const { loadTasks } = require('./lib/tasks');

const state = { executedToday: 0, proof: [], pending: null };
let tasks = [];
loadTasks().then(t => { tasks = t; });

function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); }
function body(req) { return new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d ? JSON.parse(d) : {})); }); }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/state') return json(res, 200, { tasks, rules: RULES, executedToday: state.executedToday, proof: state.proof, chainValid: verifyChain(state.proof), pending: state.pending,
    connectors: { github: !!(process.env.GITHUB_TOKEN), openrouter: !!process.env.OPENROUTER_API_KEY } });
  if (url.pathname === '/api/propose' && req.method === 'POST') {
    const { taskId } = await body(req);
    const task = tasks.find(t => t.id === taskId) || tasks[0];
    const proposal = await propose(task);
    const decision = decide(proposal, state);
    if (decision.verdict === 'APPROVED') state.executedToday++;
    if (decision.verdict === 'NEEDS_HUMAN') state.pending = { proposal, decision };
    const entry = appendProof(state.proof, { task: task.title, proposal, ...decision });
    return json(res, 200, { proposal, decision, entry, executedToday: state.executedToday });
  }
  if (url.pathname === '/api/approve' && req.method === 'POST') {
    if (!state.pending) return json(res, 400, { error: 'nothing pending' });
    const { proposal } = state.pending; state.pending = null; state.executedToday++;
    const entry = appendProof(state.proof, { task: proposal.detail, proposal, verdict: 'HUMAN_APPROVED', reasons: ['human approved above threshold'] });
    return json(res, 200, { entry, executedToday: state.executedToday });
  }
  if (url.pathname === '/api/reset' && req.method === 'POST') { state.executedToday = 0; state.proof = []; state.pending = null; return json(res, 200, { ok: true }); }
  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const fp = path.join(__dirname, 'public', file);
  if (fp.startsWith(path.join(__dirname, 'public')) && fs.existsSync(fp)) {
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
    res.writeHead(200, { 'Content-Type': types[path.extname(fp)] || 'text/plain' });
    return res.end(fs.readFileSync(fp));
  }
  res.writeHead(404); res.end('not found');
});
const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`Guardrail Agent on http://localhost:${port}`));
