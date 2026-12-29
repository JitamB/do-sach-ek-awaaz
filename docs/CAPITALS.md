# Why do capital letters break the voice, and can a voice learn them?

"YOUR APPOINTMENT IS CONFIRMED." came out of Sarvam's latest TTS model as **"Zimmer AP Point Mart is confirmed"**. The same words in small letters were fine.

Many real notices are written in capitals, so we looked closer. This page has two separate parts: tests on **Sarvam's voice**, and a training experiment on **a different, open model**.

## In short

- **It is the capitals.** The same 24 notices: 48 of 48 right in small letters, 10 of 48 in capitals.
- **It breaks Indian-language sentences too.** DANGER and BLOCKED, inside Hindi, Bengali and Marathi sentences: 0 of 24 right.
- **It looks like a step back.** Bulbul v4 Flash gets 45 of 48 in capitals.
- **There is a fix for today.** Our code, run before the voice, gets 48 of 48.
- **Training can help an open model.** Teaching it 20 hard words also improved 20 other hard words that we left out of the training.
- **We don't know the cause in Sarvam's voice.** Only Sarvam can see that.

## Part 1: Sarvam's voice

### The same notice, written five ways

Another AI (GPT) wrote 24 short notices. We fixed the plan and the scoring first, then recorded each notice twice with one speaker. Saaras v4 wrote down what it heard.

| Sarvam's latest TTS model | Every word right |
|---|---|
| small letters | 48 of 48 |
| Sentence case | 47 of 48 |
| Title Case | 47 of 48 |
| Only one word in CAPITALS | 31 of 48 |
| **ALL CAPITALS** | **10 of 48** |
| Bulbul v4 Flash, ALL CAPITALS | 45 of 48 |

- Small letters did better in 20 notices, worse in none, and the same in 4 (p = 0.000002).
- Four other speakers have the same problem: 32 of 32 in Sentence case, 11 of 32 in capitals.
- It rarely fails the same way twice. In 16 of the 18 notices that failed both times, the two recordings had different words.

| Written | What Saaras heard |
|---|---|
| TICKETS SOLD OUT. | Tick Mix Salad Out |
| PLEASE REMOVE FOOTWEAR. | Please empty Mudwear. |
| CALL IF DELAYED. | Cal Life deleted. |
| BEWARE OF WET FLOORS. | Beware of bed clawlers. |

**One change after seeing the results:** our first script accepted "W E T" as "wet". We now count that as wrong. It moved the one-word row from 34 to 31, and neither ALL CAPITALS row.

### In everyday messages

GPT wrote 80 more messages, like "Keep the fire door closed". We recorded each one twice: once in normal letters and once in capitals.

| | Whole message right |
|---|---|
| Normal letters | 79 of 80 |
| ALL CAPITALS | **17 of 80** |

**There was almost no warning.** Of the 63 wrong recordings, 56 came back with no warning from the API.

**Some words are riskier than others.** Before recording, we predicted which key words would break, from how they did on their own. The ones we called risky came out right 16 times in 40, the others 33 in 40. But even messages with a safer key word came out whole only 11 times in 40, so a list of bad words is not enough.

### Inside Hindi, Bengali and Marathi

People often put an English word in capitals inside their own language. We tried this in short sentences, with one voice for each language.

| Word | In CAPITALS | In small letters |
|---|---|---|
| **DANGER** | **0 of 12** | 9 of 9 |
| **BLOCKED** | **0 of 12** | 9 of 9 |
| INSULIN | 4 of 12, all in Hindi | 9 of 9 |
| TICKET, EMERGENCY, PAYMENT | 27 of 27 | 27 of 27 |

- "यहाँ DANGER है, दूर रहें।" came out as "यहाँ डी ए जी है", as if it were spelled "D A G". The other three Hindi recordings were wrong too, each in its own way.
- **None of the 12 DANGER recordings came with a warning.**
- A Bengali listener wrote down "DAG" for DANGER and "blgli" for BLOCKED.

We chose DANGER and BLOCKED because they had already failed in English, so this shows that the problem carries over, not how common it is.

### The same words fail every time

We recorded 170 ordinary words on their own in capitals, twice each: "Please say RIVER again."

| Out of 170 words | |
|---|---|
| Right both times | 70 |
| Right once | 17 |
| Never right | 83 |

**For 153 of the 170 words, both tries agreed** (p = 0.00005), so failing depends on the word. PASSWORD, NURSE and MIDNIGHT were never right. But the mistake itself often changes: only 24 of the 83 gave the same wrong words twice.

### How many capitals does it take?

Ten words that fail in capitals, two recordings each:

| Typed | Right |
|---|---|
| Table | 20 of 20 |
| TAble, the first half | 9 of 20 |
| TABLe, all but the last letter | 0 of 20 |
| TABLE | 1 of 20 |

### Did people hear it too?

- One member of our team wrote down 22 mixed clips without seeing the text. They agreed with Saaras on all 22 about right or wrong. They knew the study was about capitals.
- Two friends heard five service messages. If one heard a message in capitals, the other heard it in normal letters. **In capitals, 0 of 5 understood. In normal letters, 5 of 5.** "YOUR SERVICE REQUEST HAS BEEN REGISTERED" was taken to mean that no more requests are accepted.

### What fixes it today

| Before the voice speaks | Right |
|---|---|
| Nothing | 10 of 48 |
| Our code, which puts ordinary words back in normal letters | **48 of 48** |

The code was written before this study and was not changed for it. Six short forms that should stay as they are, such as OTP and EMI, were fine in 12 of 12 recordings.

Sarvam's own pronunciation dictionary works too: 20 hard words went from 2 of 40 to 40 of 40. But every word has to be listed.

## Part 2: can a voice learn it?

Rewriting the text avoids the problem. It doesn't teach the voice anything. We can't train Sarvam's model, so we asked the question on a small open one: [Indic-Mio](https://huggingface.co/SPRINGLab/Indic-Mio) (0.6B). We used only its own audio, never Sarvam's.

**Finding its hard words.** We tested 1,200 common words. Forty were fine in small letters and usually wrong in capitals. We put 20 in the training and left 20 out.

**Teaching.** We showed the model a word in capitals together with its own correct small-letter recording. In other words: same sound, different letters.

**A fair comparison.** A second copy got exactly the same training, but with every word in small letters. So any difference comes from the capitals.

Then we counted how often Whisper heard the right word in a sentence that was not in the training:

| Words in capitals | No training | Small-letter training | 20 hard words in capitals | The same, plus 150 ordinary words in capitals |
|---|---|---|---|---|
| 20 hard words in the training | 27% | 32% | **89%** | 86% |
| **20 hard words we left out** | 32% | 33% | **44%** | **51%** |
| 60 words that were already fine | 98% | 95% | 95% | 98% |

- **It got better at words we left out:** +11 points (p = 0.006), and +18 points with the ordinary words added (p = 0.006). Both compare with small-letter training, over three runs.
- **It isn't only shared spelling.** Models read words in small pieces. Of the 20 words left out, 17 share no piece with the trained ones when written in capitals, and they improved too.
- **Little harm:** words that were already fine stayed between 95% and 98% in capitals, and at 97% or more in small letters.
- **It is only part of a cure.** About half of the recordings of words we left out were still wrong.

**What we'd try next:** more ordinary words in capitals. The 150 we added seemed to help the learning spread, but we had not planned to compare those two versions.

## What we can't claim

- **Why Sarvam's voice does this.** It could be the voice, or the step that prepares the text before it. One check inside Sarvam would tell: look at the text that reaches the voice for these 24 notices.
- **That this training would work on Sarvam's model.** Indic-Mio is a different model, and it struggles with capitals far less.
- **That it always works.** This was one small model and one split of 40 words.
- **How often this happens in real life.** The messages were made up.
- **That it is the same for every voice.** We used five English voices, and only one each for Hindi, Bengali and Marathi.
- **That software hears like people do.** Apart from the small listening tests, Saaras and Whisper did the listening.

## Check it yourself

The transcripts, the scoring scripts and the training code are in [`eval/capitals/`](../eval/capitals/). These need no key:

```bash
python3 eval/capitals/strict.py
python3 eval/capitals/score-messages.py
python3 eval/capitals/score-more.py
```

- `notices.jsonl`: all 496 recordings of the first study, with what Saaras heard. Here `newest` is Sarvam's latest TTS model and `public` is Bulbul v4 Flash.
- `notices-fixed.jsonl`: the same notices after our fix.
- `messages.jsonl`: the 80 messages, with request IDs and warnings.
- `indian-languages.jsonl`, `words.jsonl`, `how-many-capitals.jsonl`, `dictionary.jsonl`: the smaller tests above. `score-more.py` counts them.
- `training/`: the plan, the training code and the summary it printed. It ran on Kaggle's free GPUs in about two hours. The input file, with the model's own recordings of 1,200 words, is not included.
