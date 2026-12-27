import test from 'node:test';
import assert from 'node:assert/strict';
import { repair } from '../src/repair.js';
const pick = label => async (t, spans) => spans.map(() => ({ label, p: 0.9 }));
const eq = async (input, want, d) => assert.equal((await repair(input, d)).text, want);

test('certain symbols need no decision', async () => {
  const never = () => { throw new Error('should not ask'); };
  for (const [a, b] of [
    ['Take .5 ml', 'Take 0.5 ml'], ['Balance: -₹840.', 'Balance: minus ₹840.'], ['The freezer is at -18°C.', 'The freezer is at minus 18°C.'],
    ['Take 1½ tablet', 'Take 1 and a half tablet'], ['½ tablet', 'half tablet'], ['Malaria screen: -ve.', 'Malaria screen: negative.'],
    ['Give 25 µg', 'Give 25 micrograms'], ['Give 25mcg', 'Give 25 micrograms'], ['covers 12 m².', 'covers 12 square metres.'], ['x² = 9', 'x squared = 9'], ['10⁻³ m', '10 to the power minus 3 m'],
    ['H₂O₂ is ready', 'H 2 O 2 is ready'], ['Exam result: ✅', 'Exam result: tick'], ['Rent is ₹500/- only', 'Rent is ₹500 only'], ['Tea w/o sugar', 'Tea without sugar'],
    ['दूध 1½ लीटर', 'दूध डेढ़ लीटर'], ['दूध ½ लीटर ही लाना।', 'दूध आधा लीटर ही लाना।'], ['3½ किलो', 'साढ़े 3 किलो'], ['1¾ किलो', 'पौने 2 किलो'], ['शेष राशि -₹३५० है।', 'शेष राशि माइनस ₹३५० है।'],
  ]) await eq(a, b, never);
});
test('messages that are already fine stay untouched', async () => {
  const never = () => { throw new Error('should not ask'); };
  for (const s of ['Please bring your chest X-ray.', 'School re-opens on 18-07-2027.', 'Call +91-11-2345-6789.', 'Call 98765-43210', 'माता-पिता की बैठक है।', 'अगली बैठक २१/०८/२०२७ को है।',
    'Dr. Sen is in room 6. Please wait.', 'It weighs 2.05 kg.', 'Pay ₹1,200.', 'See https://a.in/b-1/2?x=-3', 'Mail a-b@c-d.in', 'Ages 18+ only', '₹450 + 18 = ₹468', 'Two five-rupee stamps']) await eq(s, s, never);
});
test('unclear symbols follow the chosen meaning', async () => {
  await eq('Need B- donors.', 'Need B negative donors.', pick('negative'));
  await eq('ब्लड ग्रुप बी- है।', 'ब्लड ग्रुप बी नेगेटिव है।', pick('negative'));
  await eq('Your B-12 report', 'Your B 12 report', pick('hyphen'));
  await eq('Take 5-10 drops', 'Take 5 to 10 drops', pick('range'));
  await eq('कक्षा ६-८', 'कक्षा ६ से ८', pick('range'));
  await eq('solve 4x-7=9.', 'solve 4x minus 7=9.', pick('minus'));
  await eq('₹५००-₹८०=₹४२०।', '₹५०० माइनस ₹८०=₹४२०।', pick('minus'));
  await eq('Your group is A+.', 'Your group is A positive.', pick('positive'));
  await eq('Bill + GST', 'Bill + GST', pick('plus'));
  await eq('₹85/kg', '₹85 per kg', pick('per')); await eq('passport/voter card', 'passport or voter card', pick('or'));
  await eq('Camp: 23/04.', 'Camp: 23 April.', pick('date')); await eq('Got 45/50 marks', 'Got 45 out of 50 marks', pick('outof'));
  await eq('3/4 cup', 'three quarters cup', pick('fraction')); await eq('Dilute 1:10', 'Dilute 1 to 10', pick('ratio')); await eq('Meet at 1:10', 'Meet at 1:10', pick('time'));
});
test('a low probability is reported, not guessed', async () => {
  const r = await repair('Report -', async (t, s) => s.map(() => ({ label: 'hyphen', p: 0.4 })), 0.6);
  assert.equal(r.text, 'Report -'); assert.equal(r.unsure.length, 1);
});
test('numbers survive: digits only change where a fraction or month is written as a word', async () => {
  const digits = s => (s.match(/[0-9०-९]+/g) || []).join(' ');
  for (const s of ['AB- 12 units', 'Rooms 4-7, 9-11', '₹85/kg for 5 kg', '-₹1,200 on 3-4 Jan', 'x-4=2', '₹५००-₹८०=₹४२०', '45 + 5', 'BP 120/80'])
    for (const k of ['minus', 'negative', 'range', 'hyphen', 'per', 'or', 'other', 'plus', 'positive'])
      assert.equal(digits((await repair(s, async (t, sp) => sp.map(x => ({ label: x.options.includes(k) ? k : x.options.at(-1) })))).text), digits(s), s + k);
});
