// Sarvam Prism picks one meaning per unclear symbol and gives a probability for it.
import { MEANINGS } from './repair.js';
import { decideRaw } from './sarvam.js';
export async function prism(text, spans) {
  const questions = Object.fromEntries(spans.map((s, i) => [`s${i}`, { type: 'choice',
    instructions: s.mood ? 'What mood should a voice use when reading this message aloud? Use the words and the emoji together.'
      : s.options.includes('letters') ? `In this message, how is the word inside « » read aloud? ${s.marked}` : `In this message, what does the symbol inside « » mean? ${s.marked}`,
    criteria: Object.fromEntries(s.options.map(k => [k, MEANINGS[k]])) }]));
  const { answers } = await decideRaw(text, questions);
  return spans.map((_, i) => ({ label: answers[`s${i}`].choice, p: answers[`s${i}`].probabilities[answers[`s${i}`].choice] }));
}

// Did the meaning survive? Compares what was typed with what a listener wrote down.
export async function kept(typed, heard) {
  const { answers: { q } } = await decideRaw(`Typed: ${typed}\nHeard: ${heard}`, { q: { type: 'choice', instructions: 'A voice read the typed message aloud and a listener wrote down what they heard. Numbers and short forms may be spelled out, and names may be spelled differently. Did the meaning survive?',
    criteria: { same: 'The heard words carry the same meaning as the typed message', lost: 'A word, symbol, number or "not" is missing or changed, so the meaning is different or unclear' } } });
  return q.choice === 'same' && q.probabilities.same >= 0.65;
}
