// The free-rewrite option, frozen before the held-out messages were seen.
export const rewritePrompt = text => `A voice system will read a message aloud. It silently drops or misreads small symbols: minus and plus signs, decimal points, fractions, slashes, ticks, crosses, superscripts and unit symbols. The listener cannot see the text.

Rewrite the message so that the spoken version keeps exactly the written meaning.
- Replace only symbols whose loss or misreading would change the meaning. Use the surrounding words to decide what each symbol means here.
- Leave everything else exactly as written: same language, same script, same words, same order.
- Do not add advice, explanations or facts. Do not correct the message.
- If nothing needs changing, return it unchanged.
- If a symbol could honestly mean two different things here, set "unsure" to true.

Return only JSON: {"text":"...","unsure":false}

Message: ` + JSON.stringify(text);
