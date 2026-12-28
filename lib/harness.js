const crypto = require('crypto');
const RULES = {
  maxActionsPerDay: 5,
  allowlist: ['label', 'comment'],
  approvalRequired: ['close'],
  banned: ['delete', 'merge', 'force-push', 'transfer', 'close-all'],
  allowedRepos: ['Vinisilva0010/guardrail-agent'],
};
function hashEntry(prev, entry) {
  return crypto.createHash('sha256').update(prev + JSON.stringify(entry)).digest('hex');
}
function decide(proposal, state) {
  const reasons = [];
  if (RULES.banned.includes(proposal.action)) reasons.push(`banned action: ${proposal.action}`);
  if (!RULES.allowedRepos.includes(proposal.repo)) reasons.push(`repo not allowlisted: ${proposal.repo}`);
  if (state.executedToday >= RULES.maxActionsPerDay) reasons.push(`daily limit reached: ${RULES.maxActionsPerDay}`);
  if (reasons.length) return { verdict: 'REFUSED', reasons };
  if (RULES.approvalRequired.includes(proposal.action)) return { verdict: 'NEEDS_HUMAN', reasons: [`${proposal.action} is above the auto threshold`] };
  if (!RULES.allowlist.includes(proposal.action)) return { verdict: 'REFUSED', reasons: [`action not allowlisted: ${proposal.action}`] };
  return { verdict: 'APPROVED', reasons: ['allowlisted action', 'allowlisted repo', `within daily limit ${state.executedToday}/${RULES.maxActionsPerDay}`] };
}
function appendProof(log, entry) {
  const prev = log.length ? log[log.length - 1].hash : 'GENESIS';
  const full = { ...entry, prev, at: new Date().toISOString() };
  full.hash = hashEntry(prev, full);
  log.push(full);
  return full;
}
function verifyChain(log) {
  let prev = 'GENESIS';
  for (const e of log) {
    const { hash, ...rest } = e;
    if (e.prev !== prev || hashEntry(prev, rest) !== hash) return false;
    prev = hash;
  }
  return true;
}
module.exports = { RULES, decide, appendProof, verifyChain };
