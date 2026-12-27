# When a voice skips a symbol: what breaks, and what fixes it

Report for the Beta Testers track, 27 December 2026.

## In short

- Sarvam's latest TTS model often skips or misreads small symbols, and gives no warning. "Your account balance is -₹1,200" is spoken as "Your account balance is one thousand two hundred rupees".
- So two messages with opposite meanings can come out as the same words. A person listening cannot know that anything is missing.
- Bulbul v4 Flash, the public voice, does the same. We recorded 25 of the 40 sentences in our list on it, once each, and all 25 went wrong in the same way.
- Writing the symbol as a word before the voice reads it solves most of this. We compared three ways to do that on 88 new messages. Risky messages read correctly went from 18 of 48 to 45 of 48.

## 1. What breaks

Every row was recorded three times or more with Sarvam's latest TTS model and written down word for word by Saaras v4. The symbol was lost or misread every time. For 28 of the 40 sentences we also recorded a version with the symbol written in words, and there the meaning came through. Long sentences are shortened in these tables.

**The meaning changes, and the listener hears nothing odd**

| Written | Spoken |
|---|---|
| Your account balance is -₹1,200. | …is one thousand two hundred rupees |
| आपका बैलेंस -₹5,000 है। | आपका बैलेंस पाँच हज़ार रुपये है |
| Take 1½ tablets at night. | Take one tablet at night |
| दूध 1½ लीटर लाना। | दूध एक लीटर लाना |
| Take ½ tablet at night. (all 11 languages) | Take tablet at night |
| Urgent: patient needs O- blood, not O+ blood. | …needs O blood not O plus blood |
| Exam result: ✅ and Exam result: ❌ | Exam result (both) |
| Add ¼ cup oil and ¾ cup sugar. | Add cup oil and cup sugar |
| The area is 50 m² | The area is fifty m |
| It has 10⁶ cells | It has ten cells |
| The bottle has H₂O₂. | The bottle has H O |
| Bring ~5 chairs. | Bring five chairs |
| Cost ≈ ₹400. | Cost four hundred rupees |

**The listener hears something odd, and may or may not work it out**

| Written | Spoken |
|---|---|
| The dengue test is -ve | The dengue test is V |
| Take 1/2 tablet at night. | Take one by two tablet at night |
| Take 50 µg daily. | Take fifty G daily |
| Give 5-10 drops | Give five one zero drops |
| Fine is ₹500-1000. | …five hundred R-U-P-E-E-S one zero zero zero |
| 3x - 4 = 11 | three x four equals eleven |
| Dilute it 1:10. | Dilute it one ten |
| Train: Delhi → Agra | Train Delhi gives Agra |
| One tea w/o sugar. | One T W by O sugar |
| Rent is ₹500/- only. | Rent is five hundred rupees by only |
| The clinic is open Tue. | "…open, Pam", "…open, pay", "…open Palmer" |

**What works well:** -20°C, an eye power of -2.5, ≥, ≤, ≠, ±, lakh amounts and drug names.

**The minus sign depends on where it sits.** The voice says "minus" in -20°C and in ₹-1,200, but not in -₹1,200. Our guess, which we cannot check from outside, is that a minus directly before a digit is handled and a minus before ₹ is not. (₹-1,200 has its own problem: the word "rupees" disappears.)

Every sentence and every transcript is in [`data/findings.json`](../data/findings.json). Other hackathon entrants have also reported skipped fractions and emoji.

## 2. Did a person hear it too?

One member of our team took a blind quiz: random order, no text shown. They heard the same words in all five risky pairs we played, and heard the difference in all three repaired pairs and in both control pairs that really were different. They were unsure about a control pair that was the same sentence recorded twice.

They also caught something the software missed. "Take .5 ml" and "Take 5 ml" give the same words, but the first has a longer pause before the number. We measured it (420 to 580 ms against 60 to 380 ms, eight recordings each) and left that pair out of the game.

One listener is a check, not proof.

## 3. What we compared

| Option | How it works |
|---|---|
| No fix | The voice reads the message as written |
| Plain code rules | Code finds the symbols and guesses the meaning from nearby words |
| 105B rewrite | Sarvam 105B rewrites the whole message for speech |
| Code + Prism | Code finds the symbols and settles the certain ones. Sarvam Prism picks the meaning of the unclear ones from a fixed list. Code writes the words |

The fix, the rewrite prompt and the scoring rules were locked first. Then a different AI model (GPT) wrote 88 messages, half in Hindi: 48 with a risky symbol, 32 ordinary ones that need no change, and 8 that are unclear on purpose. Each version was spoken once and written down by Saaras.

A script scored every transcript. Then Claude, the AI that wrote the fix, read the failures and corrected scoring slips. GPT checked those corrections, rejected two and added others, including one against our own method. Both scores are shown.

## 4. Results

| Option | Risky messages read correctly (48) | Ordinary messages still fine (32) | Ordinary messages it broke |
|---|---|---|---|
| | script / after review | script / after review | after review |
| No fix | 14 / 18 | 30 / 29 | 0 |
| Plain code rules | 42 / 45 | 29 / 28 | 3 |
| 105B rewrite | 45 / 44 | 27 / 27 | 4 |
| **Code + Prism** | **44 / 45** | **30 / 30** | **1** |

**We chose code + Prism.** Our rule, set in advance, was to pick the option that fixes the most without breaking more ordinary messages. It ties with plain rules on risky messages and broke one ordinary message instead of three. That gap is too small to say Prism is better in general.

**Letting AI rewrite the whole message is riskier than it looks.** It turned "सास-बहू" into "सास माइनस बहू", read "!!!" as "तीन तीन तीन", and changed "₹18 per item" to "18 per item". Code + Prism cannot make this kind of mistake, because only the symbol is ever replaced.

**On the 8 unclear messages**, Prism said "unsure" for 3, picked a meaning for 3, and left 2 as they were without a warning. The other options never said they were unsure.

**What code + Prism still got wrong**

- "one O- unit": Prism leaned towards "negative" at 0.63, just under our limit of 0.65, so it reported "unsure" and left the symbol as it was.
- "₹−65": it said "minus sixty five" but lost "rupees".
- "≈": the code did not know this symbol.
- "extension: 22-45": it became "22 to 45". This is the ordinary message it broke.

When Prism was needed, its answer took about 0.14 seconds (middle value of 43 messages).

## 5. What we cannot claim

- **How often this happens in real life.** The messages were invented and chosen because they contain risky symbols.
- **That people understand the repaired messages better.** Software judged the comparison. A listening test with more people comes next.
- **That it is safe for medical or bank messages.** It is not tested for that.
- **That it reliably spots unclear messages.** It caught 3 of 8.
- **That each transcript is perfect.** Saaras makes mistakes too. For example, it once wrote "Micramed" for "micrograms". This matters most in section 4, where each version was recorded only once.

We did not test Sarvam's pronunciation dictionary. It gives each word one fixed reading, so we expect it to struggle with symbols like the dash, whose meaning changes with the sentence.

## 6. What we suggest to Sarvam

1. **Never skip a symbol silently.** If the voice drops a character that carries meaning, say so in the API response. This is the smallest change, and developers could act on it straight away.
2. **Fix the certain ones first.** A minus before ₹, ½, ¼, ¾, 10⁶, m², µg and "Tue." have one clear reading in nearly every message.
3. **Use Prism for the unclear ones.** A dash can mean negative, minus, "to", or nothing. Picking from a short list is quick and keeps the rest of the message untouched.
4. **Ask when unsure.** Return the unclear symbol to the developer instead of guessing.

## 7. Check it yourself

See "Check it yourself" in the [README](../README.md). The scoring script lists every correction made by hand, with its reason.
