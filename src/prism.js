// Sarvam Prism picks one meaning per unclear symbol and gives a probability for it.
import { MEANINGS } from './repair.js';
import { decideRaw } from './sarvam.js';
export async function prism(text, spans) {
  const questions = Object.fromEntries(spans.map((s, i) => [`s${i}`, { type: 'choice',
    instructions: `In this message, what does the symbol inside « » mean? ${s.marked}`,
    criteria: Object.fromEntries(s.options.map(k => [k, MEANINGS[k]])) }]));
  const { answers } = await decideRaw(text, questions);
  return spans.map((_, i) => ({ label: answers[`s${i}`].choice, p: answers[`s${i}`].probabilities[answers[`s${i}`].choice] }));
}
