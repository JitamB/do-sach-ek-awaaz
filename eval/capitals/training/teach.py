# Does training on some capital words repair words it never saw? Four versions of one small open voice model, plan frozen before the run
SMOKE = False
WORKER = r'''
import sys, json, re, random, collections, os, glob, gc
import torch, soundfile as sf
from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
from miocodec import MioCodecModel
SMOKE, ME = sys.argv[1] == "1", int(sys.argv[2]); D = json.load(open("/tmp/split.json")); NAME = "SPRINGLab/Indic-Mio"; START = 151669
ARMS = [("NONE", 0)] + [(a, s) for s in range(1 if SMOKE else 3) for a in ("SMALL", "FEW", "WIDE")]; ARMS = ARMS[ME::2]; STEPS = 12 if SMOKE else 400
tok = AutoTokenizer.from_pretrained(NAME); tok.padding_side = "left"; tok.pad_token = tok.pad_token or tok.eos_token
codec = MioCodecModel.from_pretrained("Aratako/MioCodec-25Hz-44.1kHz-v2").eval().cuda(); rate = int(codec.config.sample_rate)
VOICES = {v: torch.load(f"/tmp/mio/presets/{v}.pt", map_location="cuda").squeeze() for v in ("en_female", "en_male")}
SENT = {"taught": "Please say {} again.", "new": "The word {} is on the board."}
ask = lambda t: tok.apply_chat_template([{"role": "user", "content": t}], tokenize=False, add_generation_prompt=True)
J = []
for g in ("TAUGHT", "UNSEEN", "FINE"):
    for w in D[g]:
        for c in ("small", "CAPS"):
            for s in SENT:
                for t in range(6 if c == "CAPS" and g != "FINE" else 2): J.append(dict(group=g, word=w, case=c, sent=s, take=t, text=SENT[s].format(w.upper() if c == "CAPS" else w)))
for w in D["SHORT"]:
    for t in range(2): J.append(dict(group="SHORT", word=w.lower(), case="CAPS", sent="new", take=t, text=SENT["new"].format(w)))
def make(lm, jobs):
    x = tok([ask(j["text"]) for j in jobs], return_tensors="pt", padding=True).to("cuda")
    with torch.no_grad(): return lm.generate(**x, max_new_tokens=200, do_sample=True, temperature=0.8, top_p=1.0, pad_token_id=tok.pad_token_id)[:, x["input_ids"].shape[1]:].tolist()
lm = AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float16).cuda().eval(); torch.manual_seed(1); F = collections.Counter()
for q in make(lm, [dict(text=SENT["taught"].format(w)) for w in ("table", "window", "paper", "river") * 4]):   # what comes before and after the sound codes?
    k = [i for i, v in enumerate(q) if START <= v < START + 12800]
    if k and k[-1] + 1 < len(q): F[tuple(q[:k[0]]), q[k[-1] + 1], k[-1] - k[0] + 1 == len(k)] += 1
(PRE, END, solid), votes = F.most_common(1)[0]; print("format", PRE, END, repr(tok.decode([END])), solid, votes, "of 16", flush=True); assert solid and votes >= 12
del lm; gc.collect(); torch.cuda.empty_cache(); rows = []; OUT = f"/kaggle/working/rows-{ME}.json"
for arm, seed in ARMS:
    lm = AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float32).cuda()
    if arm != "NONE":
        half = set(D["TEACH"][::2]); T = []
        for r in D["rows"]:
            up = r["kind"] == "TAUGHT" and arm != "SMALL" or arm == "WIDE" and r["word"] in half
            p = tok(ask(SENT["taught"].format(r["word"].upper() if up else r["word"])))["input_ids"]; T.append((p, list(PRE) + [START + c for c in r["codes"]] + [END]))
        rnd = random.Random(seed); order = []
        while len(order) < STEPS * 16: o = list(range(len(T))); rnd.shuffle(o); order += o
        torch.manual_seed(seed); lm.train(); opt = torch.optim.AdamW(lm.parameters(), lr=3e-5, weight_decay=0.01); sc = torch.amp.GradScaler("cuda"); tot = 0
        for k in range(STEPS):
            for q in opt.param_groups: q["lr"] = 3e-5 * min(1, (k + 1) / 20) * (1 - k / STEPS)
            G = [T[i] for i in order[k * 16:k * 16 + 16]]; words = sum(len(y) for p, y in G)
            for g in range(0, 16, 4):   # four small groups add up to the same step as one group of 16
                B = G[g:g + 4]; m = max(len(p) + len(y) for p, y in B)
                ids = torch.tensor([p + y + [tok.pad_token_id] * (m - len(p) - len(y)) for p, y in B]).cuda(); lab = torch.tensor([[-100] * len(p) + y + [-100] * (m - len(p) - len(y)) for p, y in B]).cuda()
                att = torch.tensor([[1] * (len(p) + len(y)) + [0] * (m - len(p) - len(y)) for p, y in B]).cuda()
                with torch.autocast("cuda", torch.float16): loss = lm(input_ids=ids, attention_mask=att, labels=lab).loss * sum(len(y) for p, y in B) / words
                sc.scale(loss).backward(); tot += loss.item()
            sc.unscale_(opt); torch.nn.utils.clip_grad_norm_(lm.parameters(), 1.0); sc.step(opt); sc.update(); opt.zero_grad(set_to_none=True)
            if (k + 1) % (STEPS // 4) == 0: print(arm, seed, "step", k + 1, "loss", round(tot / (STEPS // 4), 3), flush=True); tot = 0
        del opt, sc, loss
    lm = lm.half().eval(); gc.collect(); torch.cuda.empty_cache(); jobs = [dict(j, arm=arm, seed=seed, voice=list(VOICES)[j["take"] % 2]) for j in J]; random.Random(29).shuffle(jobs); torch.manual_seed(100 + seed)
    for k in range(0, len(jobs), 64):
        B = jobs[k:k + 64]
        for j, q in zip(B, make(lm, B)):
            j["codes"] = [v - START for v in q if START <= v < START + 12800]; j["file"] = None
            if len(j["codes"]) > 4:
                with torch.no_grad(): w = codec.decode(global_embedding=VOICES[j["voice"]], content_token_indices=torch.tensor(j["codes"]).cuda())
                j["file"] = f"/tmp/clips/{ME}-{len(rows)}.wav"; sf.write(j["file"], w.float().cpu().numpy().squeeze(), rate)
            rows.append(j)
    print(arm, seed, len(jobs), "clips", flush=True); json.dump(rows, open(OUT, "w")); del lm; gc.collect(); torch.cuda.empty_cache()
del codec, VOICES; gc.collect(); torch.cuda.empty_cache()
asr = pipeline("automatic-speech-recognition", "openai/whisper-large-v3", torch_dtype=torch.float16, device=0); L = [r for r in rows if r["file"]]
def hear(files):
    kw = dict(generate_kwargs={"language": "en", "task": "transcribe"})
    try: return [h["text"].strip() for h in asr(files, batch_size=4, **kw)]
    except torch.OutOfMemoryError: print("memory ran out, one at a time", flush=True)
    torch.cuda.empty_cache(); return [asr(f, **kw)["text"].strip() for f in files]
for k in range(0, len(L), 200):
    for r, h in zip(L[k:k + 200], hear([r["file"] for r in L[k:k + 200]])): r["heard"] = h
    print("heard", min(k + 200, len(L)), "of", len(L), flush=True); json.dump(rows, open(OUT, "w"))
'''
import subprocess, sys, json, os, re, collections, random, glob
sh = lambda c: subprocess.run(c, shell=True, check=True)
sh("pip install -q --no-deps git+https://github.com/Aratako/MioCodec && pip install -q 'jsonargparse[signatures]' json5 ruamel.yaml einops julius soundfile accelerate")
sh("git clone -q --depth 1 https://github.com/Aratako/MioTTS-Inference /tmp/mio"); os.makedirs("/tmp/clips", exist_ok=True)
from transformers import AutoTokenizer
n = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
src = glob.glob("/kaggle/input/**/rows.json", recursive=True); print(src); R = json.load(open(src[0])); S = collections.defaultdict(collections.Counter); GOOD = collections.defaultdict(list)
for r in R:
    ok = n(r["ref"]) == n(r.get("heard", "")); S[r["case"]][r["word"]] += ok
    if ok and r["case"] == "small": GOOD[r["word"]].append(r["codes"])
SKIP = {"the", "word", "words", "board", "is", "on", "please", "say", "again"}; W = [w for w in sorted({r["word"] for r in R}) if w not in SKIP]
broken = [w for w in W if S["small"][w] >= 5 and S["CAPS"][w] <= 2]; fine = [w for w in W if S["small"][w] >= 5 and S["CAPS"][w] >= 5]; print("broken", len(broken), "fine", len(fine))
if SMOKE: broken, fine = W[:4], W[4:]; [GOOD[w].append(r["codes"]) for w in W for r in R if r["word"] == w and r["case"] == "small" and not GOOD[w]]
rnd = random.Random(29); rnd.shuffle(broken); rnd.shuffle(fine); h = len(broken) // 2; F = 2 if SMOKE else 60
D = dict(TAUGHT=broken[:h], UNSEEN=broken[h:], FINE=fine[:F], TEACH=fine[F:F + 300], SHORT="OTP ATM UPI SMS GST PDF USB DVD FBI BBC CEO HR".split())
D["rows"] = [dict(word=w, kind=k, codes=c) for k in ("TAUGHT", "TEACH") for w in D[k] for c in GOOD[w][:3]]
tok = AutoTokenizer.from_pretrained("SPRINGLab/Indic-Mio"); P = {w: set(tok(" " + w.upper())["input_ids"]) for w in broken}; seen = set().union(*[P[w] for w in D["TAUGHT"]]); D["shares"] = [w for w in D["UNSEEN"] if P[w] & seen]
print({k: len(v) for k, v in D.items()}); print("TAUGHT", D["TAUGHT"]); print("UNSEEN", D["UNSEEN"]); print("shares a piece", D["shares"], flush=True)
json.dump(D, open("/tmp/split.json", "w")); json.dump(D, open("/kaggle/working/split.json", "w")); open("/tmp/w.py", "w").write(WORKER)
P2 = [subprocess.Popen([sys.executable, "/tmp/w.py", str(int(SMOKE)), str(g)], env={**os.environ, "CUDA_VISIBLE_DEVICES": str(g)}) for g in range(2)]; codes = [p.wait() for p in P2]; print("workers", codes)
A = [r for g in range(2) if os.path.exists(f"/kaggle/working/rows-{g}.json") for r in json.load(open(f"/kaggle/working/rows-{g}.json"))]
hit = lambda r: r["word"] in n(r.get("heard", "")); whole = lambda r: n(r["text"]) == n(r.get("heard", "")); V = collections.defaultdict(list)
for r in A: V[r["arm"], r["group"], r["case"], r["sent"], r["word"], r["seed"]].append((hit(r), whole(r)))
def by(arm, g, c, s, i=0):   # word -> share right, averaged over seeds
    o = collections.defaultdict(list)
    for k, v in V.items():
        if k[:4] == (arm, g, c, s): o[k[4]].append(sum(x[i] for x in v) / len(v))
    return {w: sum(v) / len(v) for w, v in o.items()}
mean = lambda d: 100 * sum(d.values()) / max(1, len(d))
print("\nPercent right: target word | whole sentence")
for g in ("TAUGHT", "UNSEEN", "FINE", "SHORT"):
    for c in ("CAPS", "small"):
        for s in ("new", "taught"):
            if by("NONE", g, c, s): print(f"{g:7}{c:6}{s:7}", *[f"{a} {mean(by(a, g, c, s)):5.1f} | {mean(by(a, g, c, s, 1)):5.1f}   " for a in ("NONE", "SMALL", "FEW", "WIDE")])
def flip(a, b, g, c, s, only=None, N=20000):
    x, y = by(a, g, c, s), by(b, g, c, s); d = [x[w] - y[w] for w in x if only is None or w in only]; z = random.Random(7)
    if not d: return "no words"
    h = sum(abs(sum(v * z.choice((1, -1)) for v in d)) >= abs(sum(d)) - 1e-9 for _ in range(N)); return f"{100 * sum(d) / len(d):+.1f} points, {len(d)} words, p={(h + 1) / (N + 1):.3g}"
print("1. MAIN unseen, FEW - SMALL:", flip("FEW", "SMALL", "UNSEEN", "CAPS", "new")); print("2. unseen, WIDE - SMALL:", flip("WIDE", "SMALL", "UNSEEN", "CAPS", "new")); print("3. taught, FEW - SMALL:", flip("FEW", "SMALL", "TAUGHT", "CAPS", "new"))
for a in ("SMALL", "FEW", "WIDE"):
    for g, c in (("TAUGHT", "small"), ("UNSEEN", "small"), ("FINE", "small"), ("FINE", "CAPS")): print("4. harm", a, g, c, flip(a, "NONE", g, c, "new"))
sh_ = set(D["shares"]); no = set(D["UNSEEN"]) - sh_
for a in ("FEW", "WIDE"): print("5.", a, "shares a piece:", flip(a, "SMALL", "UNSEEN", "CAPS", "new", sh_), "| shares none:", flip(a, "SMALL", "UNSEEN", "CAPS", "new", no))
assert codes == [0, 0], codes
