# Can a little training teach capitals? (written before any result, 29 Dec)
**Question:** does training on some capital words repair only those words, or also broken words it never saw?
Open model Indic-Mio only. Its own audio only, never Sarvam's. This cannot show the cause, or the cure, in Sarvam's voice.

**Words** come from the 1,200-word screen. Broken = 5 or 6 of 6 in small letters, 0 to 2 of 6 in capitals. Fine = 5 or 6 of 6 in both. Shuffled with seed 29, then broken words are split in half: TAUGHT and UNSEEN. Fine words: 300 for teaching, 60 others for testing.
**Teaching pairs:** the text in capitals with the model's own correct small-letter sound codes for the same word. Up to 3 takes per word. No new recordings.

**Four versions.** The same rows, sound codes, order, steps, learning rate and seeds; only the letters in the text differ. 3 seeds each (the first needs none). 400 steps of 16 rows, learning rate 3e-5, all weights.
- NONE: no training.
- SMALL: every row in small letters (control: any change from training itself).
- FEW: TAUGHT words in capitals, the 300 fine words in small letters.
- WIDE: TAUGHT words in capitals, and half of the 300 fine words in capitals too.

**Test: fresh clips, 2 voices, Whisper large-v3.** TAUGHT and UNSEEN in capitals: 6 clips per word and sentence. Everything else: 2. The taught sentence is "Please say WORD again."; the new one is "The word WORD is on the board."
**Score: is the target word heard in the NEW sentence?** (Codex's point: "please say" was sometimes misheard, so the whole sentence could improve without the word.) The taught sentence and whole-sentence scores are shown separately.
- **1. Main:** UNSEEN in capitals, FEW against SMALL, by word, averaged over seeds (sign-flip test).
- **2.** The same for WIDE against SMALL.
- **3.** TAUGHT in capitals, FEW against SMALL (did it learn at all? If not, 1 and 2 say nothing).
- **4. Harm:** small letters and the fine words, each version against NONE.
- **5.** UNSEEN words that share a capital piece with a TAUGHT word, and those that share none, shown separately.
- Short forms (OTP, ATM, UPI, SMS, GST, PDF, USB, DVD, FBI, BBC, CEO, HR): sound codes are saved. Whisper cannot tell spelled from pronounced, so no claim until one fixed take of each has been heard by a person.
NONE is measured again here, so words picked as broken by bad luck are not counted as repairs.
Limits: one split of the words, one small model, one judge.
