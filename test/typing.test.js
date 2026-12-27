import test from 'node:test';
import assert from 'node:assert/strict';
import { repair } from '../src/repair.js';
const never = () => { throw new Error('should not ask'); }, pick = (...labels) => async (t, spans) => spans.map((_, i) => ({ label: labels[i] ?? labels.at(-1), p: 0.9 }));
const eq = async (a, b, d = never, o) => assert.equal((await repair(a, d, 0, o)).text, b);
test('everyday typing with one clear reading', async () => {
  for (const [a, b] of [['𝗗𝗼 𝗻𝗼𝘁 pay online.', 'Do not pay online.'], ['Ⓓⓞ ⓝⓞⓣ pay', 'Do not pay'], ['ᴅᴏ ɴᴏᴛ pay', 'do not pay'], ['The exam is 𝗡𝗢𝗧 cancelled.', 'The exam is not cancelled.'], ['Take ① now', 'Take 1 now'], ['Don`t unlock it.', "Don't unlock it."],
    ['Meeting at ~5~ 6 pm', 'Meeting at not 5 but 6 pm'], ['मीटिंग ~5~ 6 बजे है।', 'मीटिंग 5 नहीं, 6 बजे है।'], ['D̶i̶n̶n̶e̶r̶ Lunch at 1', 'not Dinner but Lunch at 1'], ['Bring ~5 chairs', 'Bring about 5 chairs'],
    ['Turn ⬅️ at the temple.', 'Turn left at the temple.'], ['🔵 गोली लेना, 🔴 नहीं।', 'नीली गोली लेना, लाल नहीं।'], ['Sharma family had a baby 👦', 'Sharma family had a baby boy'], ['Rating: ★★★★☆', 'Rating: 4 out of 5 stars'],
    ['Meet at 7.05 pm.', 'Meet at 7:05 pm.'], ['Bus at 0010 hrs.', 'Bus at 12:10 am.'], ['Bus at 1730 hrs', 'Bus at 5:30 pm'], ['The flat costs ₹10L.', 'The flat costs ₹10 lakh.'], ['Balance: ₹-1,200', 'Balance: minus ₹1,200'],
    ['The pipe is 5" wide.', 'The pipe is 5 inches wide.'], ["Order a 5' rod.", 'Order a 5 feet rod.'], ['Add 1 tsp chilli.', 'Add 1 teaspoon chilli.'], ['Closed on Tue.', 'Closed on Tuesday.'], ['Closed Sat. and Sun.', 'Closed Saturday and Sunday.'],
    ['Ravi S/o Mohan', 'Ravi son of Mohan'], ['Need O-ve blood', 'Need O negative blood'], ['He is AB+ve', 'He is AB positive'], ['Dont be late', "Don't be late"], ['I cant come', "I can't come"], ['Rina W/o Mohan', 'Rina wife of Mohan'], ['tea w/o sugar', 'tea without sugar'], ['Symptoms: fever [cough]', 'Symptoms: fever (cough)'], ['OTP IS NOT 5 JAN', 'OTP is not 5 January'], ['মন্দিরে ⬅️ যাও', 'মন্দিরে ⬅️ যাও']]) await eq(a, b);
});
test('ordinary typing stays untouched', async () => {
  for (const s of ['She is 5\'6" tall.', 'She said "I am 5" and left.', 'The score is 7.05.', 'The tank holds 10L.', 'He sat. We left.', 'Do *not* call him.', 'World War II', 'Your OTP is 4521.', 'Vehicle WB02AB1001', 'Class of \'99', 'Temperature 38°C', 'Your order is ready 📦 box']) await eq(s, s);
});
test('capitals and pictures that depend on the message', async () => {
  await eq('Ask IT today', 'Ask IT today', pick('letters')); await eq('NO BUS', 'No bus', pick('word'));
  await eq('He is in the 🏥', 'He is in the hospital', pick('named')); await eq('We won 🔥', 'We won 🔥', pick('decoration')); await eq('Turn ➡️ here', 'Turn right here', pick('right'));
});
test('hours: a duration is never turned into a time', async () => {
  for (const s of ['Training takes 1000 hours.', 'The battery lasts 1200 hours', 'I worked 1500 hrs last year.', 'Rated for 2200 hours of use.', 'Change the oil after 1000 hours.']) await eq(s, s);
  for (const [a, b] of [['Boarding starts at 1500 hrs.', 'Boarding starts at 3:00 pm.'], ['Bus 0045 hrs', 'Bus 12:45 am'], ['बस 0045 hrs पर निकलेगी।', 'बस रात 12:45 बजे निकलेगी।'], ['क्लास 8.02 PM पर है।', 'क्लास रात 8:02 बजे है।'], ['गश्त 0215 hrs से होगी।', 'गश्त रात 2:15 बजे से होगी।']]) await eq(a, b);
});
test('found by the second set of unseen messages', async () => {
  for (const [a, b] of [['PAYMENT FAILED', 'Payment failed'], ['कूपन का कोड 𝙎𝘼𝙑𝙀 है।', 'कूपन का कोड save है।'], ['बाहर जाने के लिए *3 दबाएँ।', 'बाहर जाने के लिए स्टार 3 दबाएँ।'], ['पहले २ फिर * दबाएँ।', 'पहले २ फिर स्टार दबाएँ।'], ['सुमन W/o अजय', 'सुमन वाइफ़ ऑफ़ अजय'], ['अमित S/o दिनेश', 'अमित सन ऑफ़ दिनेश'],
    ['take the lane marked ↗️.', 'take the lane marked up and to the right.'], ['The delay is 15 ms.', 'The delay is 15 milliseconds.'], ['Read the word [happy] aloud.', 'Read the word (happy) aloud.']]) await eq(a, b);
  await eq('Stairs → past the fountain.', 'Stairs right past the fountain.', pick('right')); await eq('Delhi → Agra', 'Delhi to Agra', pick('to')); await eq('Pack my 👓 now', 'Pack my glasses now', pick('named'));
});
test('mood is added only when asked for and only when sure', async () => {
  await eq('कल मत आना 😂', '[LAUGH] कल मत आना', pick('laughing'), { mood: true }); await eq('कल मत आना 😡', '<angry>कल मत आना', pick('angry'), { mood: true }); await eq('Thank you 🙏', 'Thank you', pick('plain'), { mood: true });
  await eq('कल मत आना 😂', 'कल मत आना 😂');
  const r = await repair('Late again 👏', async (t, s) => s.map(() => ({ label: 'happy', p: 0.4 })), 0.65, { mood: true }); assert.equal(r.text, 'Late again 👏'); assert.equal(r.unsure.length, 1);
});
test('the message can be shown in pieces: what was lost and what replaces it', async () => {
  const parts = async (t, d, mood) => (await repair(t, d ?? never, 0, { parts: true, mood })).parts;
  assert.deepEqual(await parts('𝓓𝓸 𝓷𝓸𝓽 pay online.'), [{ from: '𝓓𝓸 𝓷𝓸𝓽', to: 'Do not' }, ' pay online.']);
  assert.deepEqual(await parts('Need O- blood', pick('negative')), ['Need O', { from: '-', to: 'negative' }, ' blood']);
  assert.deepEqual(await parts('PAYMENT FAILED'), [{ from: 'PAYMENT', to: 'Payment' }, ' ', { from: 'FAILED', to: 'failed' }]);
  assert.deepEqual(await parts('Do 𝗡𝗢𝗧 go'), ['Do ', { from: '𝗡𝗢𝗧', to: 'not' }, ' go']);
  assert.deepEqual(await parts('कल मत आना 😡', pick('angry'), true), ['कल मत आना ', { from: '😡', mood: 'angry' }]);
  assert.deepEqual(await parts('Thanks 🙏', pick('plain'), true), ['Thanks 🙏']); assert.deepEqual(await parts('See you at 5.'), ['See you at 5.']);
});
