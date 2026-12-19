const test = require('node:test');
const assert = require('node:assert/strict');
const { deriveTestStatus, deriveRequirementStatus } = require('./logic');

test('herhangi bir adim fail ise test failed olur', () => {
  assert.equal(deriveTestStatus([{ status: 'passed' }, { status: 'failed' }]), 'failed');
});

test('tum adimlar pass ise test passed olur', () => {
  assert.equal(deriveTestStatus([{ status: 'passed' }, { status: 'passed' }]), 'passed');
});

test('calismamis adim varsa test waiting olur', () => {
  assert.equal(deriveTestStatus([{ status: 'passed' }, { status: 'pending' }]), 'waiting');
});

test('tum testler pass ise gereksinim verified olur', () => {
  const tests = [
    { steps: [{ status: 'passed' }] },
    { steps: [{ status: 'passed' }, { status: 'passed' }] }
  ];
  assert.equal(deriveRequirementStatus(tests), 'verified');
});

test('herhangi bir test fail ise gereksinim failed olur', () => {
  const tests = [
    { steps: [{ status: 'passed' }] },
    { steps: [{ status: 'failed' }] }
  ];
  assert.equal(deriveRequirementStatus(tests), 'failed');
});

test('bekleyen test varsa veya hic test yoksa gereksinim waiting olur', () => {
  assert.equal(deriveRequirementStatus([]), 'waiting');
  assert.equal(deriveRequirementStatus([{ steps: [{ status: 'pending' }] }]), 'waiting');
});