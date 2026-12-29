import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { right, verdict } from '../eval/check-voice.js';
import bugs from '../web/bugs-data.js';
import { repair, rules } from '../src/repair.js';
const cases = JSON.parse(fs.readFileSync(new URL('../eval/voice-check.json', import.meta.url)));
test('the check calls every bug card wrong and every fixed clip right', async () => {
  assert.equal(cases.length, bugs.length);
  for (const c of cases) { const b = bugs.find(b => b.id === c.id); assert.equal(right(c, b.heard), false, c.id); assert.equal(right(c, c.safe.replace('0.25', 'zero point two five')), true, c.id); assert.equal((await repair(c.typed, rules)).text, c.safe); }
});
test('a near miss is still wrong, and other correct ways of saying it are right', () => {
  const near = { otp: ["Don't share your PIN", 'Do share your OTP, not the PIN'], payment: ['Payment received'], dose: ['Take zero point five milligram at night', 'Take one point two five milligram at night', 'Take twenty five milligram at night'], blood: ['Patient needs A negative blood', 'Patient needs O positive blood'],
    bold: ['Do not pay offline'], crore: ['Your balance is five hundred crore rupees credit', 'Your balance is five rupees credit'], balance: ['Your account balance is minus two hundred rupees'], flight: ['Your flight is at nine'], tablet: ['Take two and a half tablets at night', 'Take half tablet at night'],
    midnight: ['Train at twelve thirty P M', 'Train at one thirty a m', 'I am at twelve thirty'], turn: ['Turn right at the temple'], doctor: ['Five rupees debit from your account'] };
  const fine = { otp: 'Do not share your O T P', dose: 'Take 0.25 mg at night.', blood: 'Patient needs O-negative blood.', crore: 'Your balance is ₹500 credit.', balance: 'Your account balance is minus ₹1,200.', flight: 'Your flight is at 5.', tablet: 'Take 1½ tablets at night.', midnight: 'Train at 12:30 a.m.' };
  // Saaras wrote these for safe spellings: a small slip elsewhere must not hide a right dose
  const dose = cases.find(c => c.id === 'dose'), pay = cases.find(c => c.id === 'payment'); assert.equal(right(dose, 'Tick zero point two five milligram at night'), true); assert.equal(right(dose, 'Take 1.25 mg at night'), false); assert.equal(right(dose, 'Take 10.25 mg at night'), false); assert.equal(right(pay, 'Payment fail'), true); assert.equal(right(pay, 'Payment field'), false);
  for (const c of cases) { for (const h of near[c.id]) assert.equal(right(c, h), false, h); if (fine[c.id]) assert.equal(right(c, fine[c.id]), true, fine[c.id]); }
});
test('a verdict is only given when the safe spelling works', () => {
  assert.equal(verdict([true, true, true], [true, true]), 'fine'); assert.equal(verdict([true, false, true], [true, true]), 'sometimes'); assert.equal(verdict([false, false, false], [true, true]), 'still there');
  assert.equal(verdict([false, false, false], [true, false]), "can't tell"); assert.equal(verdict([], [true]), "can't tell");
});
