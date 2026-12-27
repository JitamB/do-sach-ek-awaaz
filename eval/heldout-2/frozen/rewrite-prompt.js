// The free-rewrite option. Extended on 27 Dec for the second set; the first set used the shorter version in git history.
export const rewritePrompt = text => `A voice system will read a message aloud. It silently drops or misreads small symbols: minus and plus signs, decimal points, fractions, slashes, ticks, crosses, superscripts and unit symbols. It also drops styled Unicode letters, emoji, arrows and coloured circles, garbles words typed in capitals, reads crossed-out ~text~ as if it still counted, and misreads short forms (Tue., S/o, 10L for lakh, tsp, 5\" and 5'), and times such as 7.05 pm or 0010 hrs. The listener cannot see the text.

Rewrite the message so that the spoken version keeps exactly the written meaning.
- Replace only symbols, emoji, styled letters, capitals and short forms whose loss or misreading would change the meaning. Use the surrounding words to decide what each symbol means here.
- Leave everything else exactly as written: same language, same script, same words, same order.
- Do not add advice, explanations or facts. Do not correct the message.
- If nothing needs changing, return it unchanged.
- If a symbol could honestly mean two different things here, set "unsure" to true.

Return only JSON: {"text":"...","unsure":false}

Message: ` + JSON.stringify(text);
