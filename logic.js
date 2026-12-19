function deriveTestStatus(steps) {
  if (!steps || steps.length === 0) return 'waiting';
  if (steps.some(s => s.status === 'failed')) return 'failed';
  if (steps.every(s => s.status === 'passed')) return 'passed';
  return 'waiting';
}

function deriveRequirementStatus(tests) {
  if (!tests || tests.length === 0) return 'waiting';
  const statuses = tests.map(t => deriveTestStatus(t.steps || []));
  if (statuses.some(st => st === 'failed')) return 'failed';
  if (statuses.every(st => st === 'passed')) return 'verified';
  return 'waiting';
}

module.exports = { deriveTestStatus, deriveRequirementStatus };