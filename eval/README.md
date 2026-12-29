# What is in here

| Folder or file | What it is |
|---|---|
| `heldout-1/` | Exam 1: symbols, 88 messages |
| `heldout-2/` | Exam 2: everyday typing, 80 messages, and 24 for moods |
| `heldout-3/` | Exam 3: the fresh exam, 60 messages. Its `score.py` also scores exam 4 |
| `heldout-4/` | Exam 4: the trick exam, 44 messages |
| `independent/` | GPT's own check, 80 messages |
| `capitals/` | The [capital letters study](../docs/CAPITALS.md) and the training experiment |
| `dont-first-word.json` | "Dont" as the first word: all 150 recordings |
| `heard-by-people.json` | What two friends understood, before and after the fix |
| `voice-check.json`, `voice-check-results/` | The 12 bugs, and what two voices did with them |

The `.js` files make the recordings and need a Sarvam key. The `score.py` files only count, and need no key.

"Held-out" means the fix was locked before these messages were written. "Frozen" is the exact code that was tested, kept for reading. To run an exam again, use `eval/run.js`.
