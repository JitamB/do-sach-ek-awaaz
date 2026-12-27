# दो सच, एक आवाज़ (Do Sach, Ek Awaaz)

**Two truths, one voice.** Some messages mean different things but sound exactly the same when an AI voice reads them aloud.

| Written | What the voice says |
|---|---|
| Your account balance is **-**₹1,200. | "Your account balance is one thousand two hundred rupees." |
| Your account balance is ₹1,200. | "Your account balance is one thousand two hundred rupees." |

The voice skips the small minus sign without any warning. Someone reading sees a debt. Someone listening hears money in the bank.

Made for the Beta Testers track of Sarvam's Year-End Hackathon. This repo has:

1. **A game.** Five short messages. You listen, you decide, and the sender reacts out loud. Then you see what the voice left out, and hear it fixed.
2. **A fix.** It writes the risky symbols as words before the voice reads them.
3. **The evidence.** What breaks, which fix works best, and what we could not prove: [docs/REPORT.md](docs/REPORT.md).

## Play the game

**https://jitamb.github.io/do-sach-ek-awaaz/**

To run it on your own computer (it uses recorded clips, so it needs no key):

```bash
python3 -m http.server 4173 --directory web
```

Then open http://localhost:4173.

## Try your own message

The page at `/#try` reads what you type, and shows and reads the fix if something was lost. It needs a small server, so the key never reaches the browser:

```bash
node --env-file=.env server.js
```

Then open http://localhost:4173/#try. Online it runs on Vercel (`api/try.js`). There, tries are counted in a small Redis database, and without one nobody gets through.

## Use the fix

Needs Node 20.6 or newer and a Sarvam API key. There is nothing to install.

```bash
cp .env.example .env
```

Put your key in `.env`, then:

```js
// try.mjs, run with: node --env-file=.env try.mjs
import { repair } from './src/repair.js';
import { prism } from './src/prism.js';

const r = await repair('Patient needs O- blood.', prism, 0.65);
r.text    // "Patient needs O negative blood."
r.unsure  // symbols it would not guess, for a person to check
```

`repair(text)` without `prism` uses plain code rules and needs no key.

The example settings use Bulbul v4 Flash, the public voice. It skips the same symbols.

## How the fix works

1. **Code finds** the risky parts: symbols, fractions, styled letters, capitals, arrows, emoji, crossed-out text and short forms.
2. **Code settles** the certain ones. A minus before ₹ is always "minus".
3. **[Sarvam Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism) picks** the meaning of the unclear ones from a short fixed list. The dash in "O-" could be negative, minus, or only a joiner.
4. **If Prism's probability is below 0.65**, the symbol is reported as unsure. It is not guessed.
5. **Mood is optional.** With `{ mood: true }`, Prism reads the mood behind an emoji, and the fix adds it as a stage direction such as `<angry>`. Use this only with a voice that can act.
6. **Code writes the words.** The AI never rewrites the sentence, so it cannot change the rest of the message.

## Does it work?

**Test 1, symbols.** 88 new messages, half English and half Hindi, written after the fix was locked. Each version was spoken by Sarvam's latest TTS model and written down by Saaras.

| | Risky messages read correctly (48) | Ordinary messages still fine (32) | Ordinary messages it broke |
|---|---|---|---|
| No fix | 18 | 29 | 0 |
| Plain code rules | 45 | 28 | 3 |
| Sarvam 105B rewrites the message | 44 | 27 | 4 |
| **Code + Prism (this repo)** | **45** | **30** | **1** |

**Test 2, everyday typing** such as "𝗗𝗼 𝗻𝗼𝘁 pay", "PAYMENT FAILED" and "Turn ⬅️". 80 more new messages: no fix 6 of 48 risky ones right, plain code rules 42, 105B rewrite 33, code + Prism 40. Here plain code was enough.

**Test 3, moods.** 24 new messages with an emoji: Prism picked the sender's mood 21 times, a plain emoji list 12.

In test 1, the lead over plain rules is small. The other 8 messages were unclear on purpose; Prism flagged 3 of them. The messages were invented and the judge was software. Do not rely on this for real medical or bank messages. [The report](docs/REPORT.md) has the details.

## Check it yourself

| Command | What it does |
|---|---|
| `npm test` | Tests the fix. No key needed |
| `python3 eval/heldout-1/score.py` | Works out the first table from the saved results. No key needed |
| `python3 eval/heldout-2/score.py` | The same for test 2 |
| `node --env-file=.env eval/findings.js mine` | Records every finding again, about 150 clips, using your key |
| `node --env-file=.env eval/run.js eval/heldout-1/cases.json out.json` | Runs the whole comparison again, using your key |

## What is where

| Folder | Contents |
|---|---|
| `web/` | The game |
| `src/` | The fix (`repair.js`), the Prism step (`prism.js`) and the Sarvam calls (`sarvam.js`) |
| `data/` | Every finding, and what was heard in each recording |
| `eval/` | The comparison: messages, results and scoring |
| `listening-test/` | A 12-message test for people: `build.mjs` makes the two pages, `score.mjs` counts the answers |
| `docs/` | The report |

**Sarvam products used:** Sarvam's latest TTS model, Bulbul v4 Flash, Saaras v4, Sarvam Prism, Sarvam 105B.
