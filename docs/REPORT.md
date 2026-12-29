# When a voice skips a symbol: what breaks, and what fixes it

Report for the Beta Testers track, 27 to 29 December 2026.

## In short

- **"Dont share your OTP." is spoken as "Do share your OTP"** by Sarvam's latest TTS model, in 7 of 8 recordings with one speaker. Bulbul v4 Flash got it right 5 times out of 5. In a larger test on six other messages, it failed only when "Dont" was the very first word.
- Sarvam's latest TTS model often skips or misreads small symbols, and gives no warning. "Your account balance is -₹1,200" is spoken as "Your account balance is one thousand two hundred rupees".
- So two messages with opposite meanings can come out as the same words. A person listening cannot know that anything is missing.
- Bulbul v4 Flash, the released voice, drops symbols too. We recorded 25 of the 40 sentences in our list on it, once each, and all 25 went wrong in the same way.
- Writing the lost part as words before the voice reads it solves most of this. We tested it on three sets of messages the fix had never seen. Correct risky messages went from 18 to 45 of 48, from 6 to 40 of 48, and from 7 to 32 of 40. Two later exams went from 6 to 29 of 32, and from 5 to 19 of 24 in one written to break our newest rules.
- Capital letters break the new voice: the same 24 notices went from 48 of 48 right in small letters to 10 of 48 in capitals. Our fix brings back all 48. Training a small open model on 20 such words also improved 20 others it was not trained on. See [the capital letters study](CAPITALS.md).
- The new voice can act. Our fix can turn a dropped emoji into the right emotion. On 24 new messages, Sarvam Prism picked the sender's mood 21 times. A plain emoji list managed 12.

## 1. What breaks

Every row was recorded three times or more with Sarvam's latest TTS model and written down word for word by Saaras v4. The symbol was lost or misread every time. For 28 of the 40 sentences we also recorded a version with the symbol written in words, and in all but one the meaning clearly came through. (For "micrograms", Saaras wrote "Micramed".) Long sentences are shortened in these tables.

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

Every sentence and every transcript is in [`data/findings.json`](../data/findings.json). Other hackathon entrants have also reported skipped fractions and emoji, and Kathputli and vaani-bench also report the lost minus signs.

### More ways to lose the meaning

We then looked beyond dashes and fractions, at about 350 other messages. These are the finds that held up, each recorded at least three times. They come from everyday typing: styled text, emoji, capital letters and short forms. Section 5 shows how our fix does on them.

| Written | Spoken | What is lost |
|---|---|---|
| 𝗗𝗼 𝗻𝗼𝘁 pay online. | Pay online | "Do not" |
| The exam is 𝗻𝗼𝘁 cancelled. | The exam is cancelled | "not" |
| Turn ⬅️ at the temple. | Turn at the temple | the direction (➡️ sounds the same) |
| Sharma family had a baby 👦 | Sharma family had a baby | boy or girl |
| 🔵 गोली लेना, 🔴 नहीं। | गोली लेना नहीं | which pill; it now sounds like "don't take the pill" |
| Meet at 7.05 pm. | Meet at seven five p m | the zero (7.5 pm sounds the same) |
| Bus at 0010 hrs. | Bus at ten hours | ten past midnight |
| मीटिंग ~5~ 6 बजे है। | मीटिंग पाँच छह बजे है | that 5 was crossed out, as in WhatsApp |
| The pipe is 5" wide. | The pipe is five wide | inches (5', in feet, sounds the same) |
| The flat costs ₹10L. | The flat costs ten rupees L | lakh |

**Styled letters.** Some people paste 𝗯𝗼𝗹𝗱 letters from a text generator to make a word stand out. The voice skips the whole word, so the word that mattered most is the one that disappears. We tried nine letter styles, once each. Eight lost the words "Do not" and the ninth was garbled.

**Capital letters: the new voice does worse than Bulbul v4 Flash.** In a first test we recorded ten notices, such as "PAYMENT FAILED" and "YOUR ACCOUNT IS BLOCKED", three times on each voice, with the same speaker.

| Voice | Transcripts with every word right |
|---|---|
| Sarvam's latest TTS model | 5 of 30 |
| Bulbul v4 Flash | 25 of 30 |

The new voice often spells part of a word or says a different one: "PAYMENT FAILED" came out as "Payment was", "Payment U F allies" and "Payment for". Two of these notices written in ordinary letters came through correctly every time.

We then studied this properly, and trained a small open model to see if a voice can learn it: **[the capital letters study](CAPITALS.md)**.

The other finds above went wrong on Bulbul v4 Flash too, once each. All transcripts are in [`data/findings-2.json`](../data/findings-2.json). That file also has extra recordings of some notices, so its totals are higher than the 30 counted here.

### A wide hunt on 28 December

We tried 292 more messages of the kinds people really paste: bank messages, prescriptions, text copied from a PDF, codes, dates and long notices. Suspects were repeated in new sentences, with a safe spelling as a control. These held up:

| Written | Spoken | Bulbul v4 Flash |
|---|---|---|
| Take .25 mg at night. | Take twenty five milligram at night | sometimes says "dot" |
| Take .5 tablet. | Take five tablet | not tested |
| Rs.500 Dr. from your account. | Five hundred rupees doctor from your account | the same |
| Your ﬂight is at ﬁve. (joined letters from a PDF) | Your right is at V | also garbled |
| Train at 00:30. | Train at twelve thirty | the same |
| Take ONLY one tablet. | Take Omi one tablet | right |
| Ward IV is on the left. | Ward Ivy, Ward fire | read as letters |

**What came through well:** "<90" and ">120", repeated digits in codes, lakh and crore commas, "can't" and "won't", quarter hours in Hindi and Bengali, and long notices of about 400 letters.

**A Bengali word that changes.** In "আপনার ticket বাতিল হয়েছে" (your ticket is cancelled), Saaras heard বাতিল as "battle" in 3 of 3 recordings. It was fine with TICKET in capitals (3 of 3) and with the whole sentence in Bengali letters (1 of 1). A Bengali speaker on our team then heard all seven clips, shuffled and without labels, and picked out exactly the same three. They knew what we were looking for. An earlier Bengali listener had also marked the word as odd. This is one sentence and one voice, so we can't say how often it happens. The recordings are listed in [`indian-languages.jsonl`](../eval/capitals/indian-languages.jsonl).

Twelve of the clearest bugs can be played on the [bug page](https://do-sach.jitam.in/bugs.html), with the request ID of each clip.

**"Dont" at the very start of a message**

People often leave out the mark in "Don't". We recorded six new messages, such as "Dont use the lift.", on Sarvam's latest TTS model. We fixed the messages and the scoring before recording. After the first results we added the last three speakers to the bottom four rows.

| Typed, for example | The "not" was lost |
|---|---|
| Dont use the lift. | 21 of 30 |
| Don't use the lift. | 0 of 30 |
| dont use the lift. | 0 of 30 |
| Please Dont use the lift. | 0 of 30 |
| This is important. Dont use the lift. | 0 of 30 |

Across these six messages and four speakers, it failed only when "Dont" was the first word. Some messages failed more than others: "Dont use", "Dont call" and "Dont sign" failed every time, and "Dont drink" never did. No recording came with a warning. We do not know the cause.

**"Dont share your OTP."** was recorded separately, with one speaker: 7 of 8 said "Do share" (4 of 5 for the bug page, 3 of 3 in the voice check). Bulbul v4 Flash was right in all 5 (2 and 3).

Saaras wrote these down. One of our team also played five clips that Saaras had marked wrong, three of this message and two of "Dont pay him", and heard "Do" in all five. They knew what the test was about. The 150 recordings in the table above are in [`eval/dont-first-word.json`](../eval/dont-first-word.json), with their request IDs.

## 2. Did a person hear it too?

One member of our team took a blind quiz: random order, no text shown. They heard the same words in all five risky pairs we played, and heard the difference in all three repaired pairs and in both control pairs that really were different. They were unsure about a control pair that was the same sentence recorded twice.

They also caught something the software missed. "Take .5 ml" and "Take 5 ml" give the same words, but the first has a longer pause before the number. We measured it (420 to 580 ms against 60 to 380 ms, eight recordings each) and left that pair out of the game.

That quiz only helped us choose messages for the game.

**A second test, with two friends.** Each heard 12 messages with no text shown, and picked a meaning or "Can't tell". Ten messages came in two forms: as written, and with the lost part written in words. If one friend heard the broken form, the other heard the repaired form. Two plain messages were there as a check.

| | Right | Wrong | Can't tell |
|---|---|---|---|
| As written (10 answers) | 1 | 3 | 6 |
| Written in words (10 answers) | 10 | 0 | 0 |
| Plain check messages (4 answers) | 4 | 0 | 0 |

In the three wrong answers, the listener chose a meaning and did not notice a problem:

- "𝗗𝗼 𝗻𝗼𝘁 pay online": they answered that you should pay online.
- "🔵 गोली लेना, 🔴 नहीं।": they answered "no pill". The message says to take the blue one.
- "मीटिंग ~5~ 6 बजे है।": they answered between 5 and 6. The meeting is at 6.

The one right answer was "Meet at 7.05 pm": "seven five p m" was still understood.

This is a very small test: two people, and each form of each message was heard once. We wrote the repaired messages by hand, so it shows that writing things in words helps, not that our code can do it for these messages. The messages and the test are in [`listening-test/`](../listening-test/).

**A third test, this time on repairs made by our code.** We took ten messages from the fresh exam (section 4) that software said the fix had repaired. Two friends heard them the same way: if one heard a message as typed, the other heard it after the fix. We locked the answer key before anyone listened.

| | Right | Wrong | Can't tell |
|---|---|---|---|
| As typed (10 answers) | 1 | 5 | 4 |
| After the fix (10 answers) | 9 | 1 | 0 |
| Plain check messages (4 answers) | 4 | 0 | 0 |

- **As typed, people were often wrong without knowing it.** A freezer at "−18°C" was heard as 18 degrees. "आज स्कूल में मोबाइल 🚫 हैं" was heard as "yes, you can use a mobile".
- **The one miss after the fix:** "Staff parking left after the toll booth". The listener answered "right".

This is still small: ten messages, chosen because the fix worked on them by software's count, and one listener for each version. It shows that people hear the repair too, not how often the fix works. The same test had five more messages, about capital letters. They are counted in [that study](CAPITALS.md). Every answer is in [`eval/heard-by-people.json`](../eval/heard-by-people.json).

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

**Letting AI rewrite the whole message is riskier than it looks.** It turned "सास-बहू" into "सास माइनस बहू", read "!!!" as "तीन तीन तीन", and changed "₹18 per item" to "18 per item". Code + Prism is safer here, because it replaces only the part it is repairing. It can still pick the wrong meaning for that part.

**On the 8 unclear messages**, Prism said "unsure" for 3, picked a meaning for 3, and left 2 as they were without a warning. The other options never said they were unsure.

**What code + Prism still got wrong**

- "one O- unit": Prism leaned towards "negative" at 0.63, just under our limit of 0.65, so it reported "unsure" and left the symbol as it was.
- "₹−65": it said "minus sixty five" but lost "rupees".
- "≈": the code did not know this symbol.
- "extension: 22-45": it became "22 to 45". This is the ordinary message it broke.

When Prism was needed, its answer took about 0.14 seconds (middle value of 43 messages).

## 5. Second test: everyday typing

We taught the fix the finds from section 1, locked it, and set the rules again. Then GPT wrote 80 new messages: 48 risky and 32 ordinary, half in Hindi.

| Option | Risky messages read correctly (48) | Ordinary messages still fine (32) | Ordinary messages it broke |
|---|---|---|---|
| | script / after review | script / after review | after review |
| No fix | 7 / 6 | 28 / 32 | 0 |
| **Plain code rules** | **40 / 42** | **28 / 32** | **0** |
| 105B rewrite | 31 / 33 | 29 / 30 | 2 |
| Code + Prism | 38 / 40 | 28 / 32 | 0 |

**Plain code was enough here, and AI added nothing.** Styled letters and crossed-out text have one clear reading, and so do most arrows. (A later exam had one that did not: "Wheelchair ramp ➡ beside the pharmacy".) Prism lost two messages by being unsure about "SAVE" and "HOLD" in capitals. So code now decides capitals of four letters or more by itself, and Prism is kept for what is really unclear.

**The 105B rewrite was the riskiest again.** It changed a curtain's length from 7 feet to 5, and added the word "unsure" to a Diwali greeting. (Our prompt had mentioned 5' as an example, which may have caused the first one.)

**An independent check.** GPT also wrote and ran its own 80 messages on the same locked code, without us.

| | No fix | Our earlier fix | New fix |
|---|---|---|---|
| Tricky messages (40) | 7 | 10 | 32 |
| Ordinary messages (40) | 39 | 40 | 40 |

GPT also found a bad bug: "Training takes 1000 hours" became "Training takes 10:00 am". We fixed that and the other misses from both tests. The numbers above are from before those repairs. The next two exams test later versions.

**Two more exams, 28 December.** We locked the fix again and GPT wrote 60 new messages. Then we added rules for the finds of the wide hunt, locked that version, and GPT wrote 44 messages meant to trick those rules.

| | Risky, before | Risky, after | Ordinary, before | Ordinary, after | Ordinary messages it broke |
|---|---|---|---|---|---|
| Fresh exam (32 risky, 28 ordinary) | 5 / 6 | **28 / 29** | 26 / 26 | 28 / 28 | 0 |
| Trick exam (24 risky, 20 ordinary) | 5 / 5 | **18 / 19** | 17 / 17 | 14 / 14 | 3 |

Each cell is script / after review. Across all the exams the fix broke 4 of 152 ordinary messages, counted over four locked versions of it: "extension: 22-45" in section 4, and three here. The three were "as is his wont", "the cant of the railway track" and a Hindi doctor's name after an amount. We have repaired them and four of the misses, and that last version has not been tested on new messages.

One pass in the trick exam is generous: Saaras wrote "before filling" for "before refilling", and the script accepts it. After these exams, a second reviewer found eight more messages that the new rules changed wrongly, such as "Send dont.pdf to me". Those are repaired too, and are now tests.

**Some short forms need the rest of the message.** "Rs.500 Cr." can mean credit or crore, and people may disagree too. Prism chose crore with 0.93 confidence. Plain code now decides it from the rest of the message.

## 6. Emotions

The new voice follows stage directions such as `<angry>` or `[LAUGH]`.

**Do the emotions sound different?** We recorded 320 clips: 4 neutral sentences, 2 speakers, 2 languages, 5 takes of each. A script then guessed the emotion from pitch, loudness, length and similar measurements. Pure guessing gets 5 of 40.

| Shout | Whisper | Angry | Sad | Fear | No tag | Happy | Confused |
|---|---|---|---|---|---|---|---|
| 37 | 31 | 28 | 21 | 21 | 18 | 12 | 9 |

Happy and confused were hard to tell apart from the rest. The speaker mattered more than the language. People may hear moods these measurements miss.

**What works well**

- **Acting kept the facts.** Numbers, times and "not" came through in all 84 acted clips we transcribed, and in the 12 plain ones we compared them with.
- **We saw no emotion leaking.** After an angry quote closed with `</angry>`, the next sentence measured as calm again.

**What does not**

- **Unknown tags are read aloud.** `<calm>` is spoken as "less than calm, greater than", with no warning.
- **Real words in brackets disappear.** "Read the word [happy] aloud" became "Read the word aloud". This happened in 15 of 15 recordings of five sentences.

**Giving the emoji its feeling back.** "कल मत आना 😂" and "कल मत आना 😡" mean different things, but the voice drops the emoji. From measurements, the emoji could be guessed 11 times in 30, about the same as chance. When the voice acted the mood, it was 25 in 30. One member of our team listened and said the moods sound right.

Choosing the mood needs the words, not just the emoji. "मैं पास हो गया 😭" is happy. We tested this on 24 new messages by GPT:

| | Clear messages (12) | Tricky messages, where the emoji misleads (12) |
|---|---|---|
| Emoji list | 12 right | 0 right, 12 wrong |
| Prism | 12 right | 9 right, 2 wrong, 1 unsure |

The tricky ones were chosen to fool a list, so the gap would be smaller in everyday messages. When Prism is unsure, the fix keeps the plain voice. This feature is off unless you turn it on, because Bulbul v4 Flash reads the tags aloud.

## 7. What we cannot claim

- **How often this happens in real life.** The messages were invented and chosen because they contain risky symbols.
- **That people in general understand the repaired messages better.** Each of our two listening tests had only two listeners, on 20 messages in all. Software alone judged the comparison in section 4.
- **That it is safe for medical or bank messages.** It is not tested for that.
- **That the fix works in every language.** It covers Hindi and English. In other scripts, such as Bengali and Tamil, it leaves the message as it is, although the voice loses symbols there too.
- **That it reliably spots unclear messages.** It caught 3 of 8.
- **That listeners recognise the moods.** Only one person has heard them, and they knew which mood to expect.
- **That each transcript is perfect.** Saaras makes mistakes too. For example, it once wrote "Micramed" for "micrograms". This matters most in sections 4 and 5, where each version was recorded only once.

These comparisons do not include Sarvam's pronunciation dictionary. It gives each word one fixed reading, so we expect it to struggle with symbols like the dash, whose meaning changes with the sentence.

## 8. What we suggest to Sarvam

1. **Never skip a symbol silently.** If the voice drops a character that carries meaning, say so in the API response. This is the smallest change, and developers could act on it straight away.
2. **Fix the certain ones first.** A minus before ₹, ½, ¼, ¾, 10⁶, m², µg, "Tue.", .25 and joined PDF letters have one clear reading in nearly every message.
3. **Use Prism for the unclear ones.** A dash can mean negative, minus, "to", or nothing. Picking from a short list is quick and keeps the rest of the message untouched.
4. **Check capital letters before release.** Bulbul v4 Flash reads most of these notices correctly, so this looks like a step back. Training on a word in capitals with its small-letter sound helped a small open model, also on words it was not trained on, so it may be worth trying ([study](CAPITALS.md)).
5. **Read styled letters as ordinary letters**, and give arrows and coloured circles a spoken name.
6. **Warn about unknown tags**, and keep a bracketed word when it is part of the sentence.
7. **Ask when unsure.** Return the unclear symbol to the developer instead of guessing.

## 9. Check it yourself

See "Check our numbers" in the [README](../README.md). The scoring script lists every correction made by hand, with its reason.
