#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""How long the first token of an answer takes, and each next one. Seven rounds, four threads, median. About 10 minutes when it is quiet.

./wait.py [minutes to wait for a load under 10, default 30]. It writes each run and the load before it. If it does not get quiet, it runs all the same and says so.
A round: first (nothing kept), again (the same text), end (the last mark of the question is "!" and not "."), letter ("alice" and not "Alice", the first word of the chapter),
other (another question about the same chapter), and one next token with nothing kept. The kept part is what chat services keep: the longest common beginning, in tokens.
"""
import platform, subprocess, time
from model import *

LIMIT, ROUNDS = float(sys.argv[1]) if len(sys.argv) > 1 else 30, 7
load = lambda: round(os.getloadavg()[0], 1)
started, seen = time.time(), []
while load() >= 10 and time.time() - started < LIMIT * 60:
    seen.append(load())
    time.sleep(15)
quiet = load() < 10
waited = round((time.time() - started) / 60, 1)
print("quiet", quiet, "load", load(), "waited", round((time.time() - started) / 60, 1), "minutes; loads", seen[::4], flush=True)
tok, m = chat()
ids = lambda text, q: tok(prompt(text, q)).input_ids
made = [0]
m.model.layers[0].self_attn.k_proj.register_forward_hook(lambda mod, i, o: made.__setitem__(0, made[0] + o.shape[1]))


@torch.no_grad()
def step(feed, cache):
    t, c = time.perf_counter(), time.process_time()
    o = m(torch.tensor([feed]), past_key_values=cache, use_cache=cache is not None, logits_to_keep=1)
    k = int(o.logits[0, -1].argmax())
    return k, round(time.perf_counter() - t, 3), round(time.process_time() - c, 2)


def answer(x, cache=None, keep=True, n=60):
    cache = DynamicCache() if cache is None else cache
    start, out, secs, cpu, work, x = cache.get_seq_length(), [], [], [], [], list(x)
    for i in range(n):
        made[0] = 0
        k, s, c = step(x[cache.get_seq_length():] if keep else x, cache if keep else None)
        x.append(k); out.append(k); secs.append(s); cpu.append(c); work.append(made[0])
        if k == tok.eos_token_id: break
    return out, secs, cpu, work, cache


def common(a, b):
    n = 0
    while n < min(len(a), len(b)) and a[n] == b[n]: n += 1
    return n


TURNS = dict(again=ids(CHAPTER, QUESTION), end=ids(CHAPTER, QUESTION.replace("sentence.", "sentence!")), letter=ids(CHAPTER.replace("Alice", "alice", 1), QUESTION),
             other=ids(CHAPTER, "What is the name of Alice's cat? Answer in one sentence."))
x = ids(CHAPTER, QUESTION)
answer(x[:60], n=3)  # warm up, not counted
runs, texts, work = [], {}, {}
for r in range(ROUNDS):
    row = dict(round=r + 1, load_before=load())
    out, secs, cpu, w, full = answer(x)
    row["first"] = dict(first=secs[0], next=secs[1:], answer=round(sum(secs), 2), cpu=cpu[0])
    texts["first"], work["first"] = tok.decode(out), dict(tokens=len(x), kept=0, worked_through=w)
    for name, y in TURNS.items():
        n = min(common(x, y), len(y) - 1)  # the last token always runs, for the next token
        o2, secs, cpu, w, _ = answer(y, copy(full, n))
        row[name] = dict(first=secs[0], next=secs[1:], answer=round(sum(secs), 2), cpu=cpu[0])
        texts[name], work[name] = tok.decode(o2), dict(tokens=len(y), kept=n, worked_through=w)
    k, s, c = step(x + out[:1], None)
    row["second_token_with_nothing_kept"] = dict(seconds=s, cpu=c, same_token=k == out[1])
    row["load_after"] = load()
    runs.append(row)
    print(row, flush=True)
o3, secs, cpu, w, _ = answer(x, keep=False)
med = lambda v: sorted(v)[len(v) // 2]
names = ["first", *TURNS]
facts = dict(model=CHAT, revision=CHAT_REV, machine=subprocess.run(["sysctl", "-n", "machdep.cpu.brand_string"], capture_output=True, text=True).stdout.strip(), threads=torch.get_num_threads(), precision="float32",
             quiet=quiet, waited_minutes=waited, minutes_wait_and_runs=round((time.time() - started) / 60, 1), loads_while_waiting=seen, rounds=ROUNDS, work=work, texts=texts,
             median_first={n: med([r[n]["first"] for r in runs]) for n in names}, range_first={n: [min(r[n]["first"] for r in runs), max(r[n]["first"] for r in runs)] for n in names},
             median_next={n: med([s for r in runs for s in r[n]["next"]]) for n in names}, range_next={n: [min(s for r in runs for s in r[n]["next"]), max(s for r in runs for s in r[n]["next"])] for n in names},
             median_answer={n: med([r[n]["answer"] for r in runs]) for n in names}, median_rest_of_the_answer={n: med([round(r[n]["answer"] - r[n]["first"], 2) for r in runs]) for n in names},
             median_second_token_with_nothing_kept=med([r["second_token_with_nothing_kept"]["seconds"] for r in runs]),
             whole_answer_with_nothing_kept=dict(same_tokens=o3 == out, seconds=secs, sum=round(sum(secs), 1), worked_through=w, tokens_in_all=sum(w), tokens_in_all_with_cache=sum(work["first"]["worked_through"])), runs=runs)
shown = next(r for r in runs if r["first"]["first"] == facts["median_first"]["first"])
facts["shown_run"] = dict(rule="the run whose first wait is the median of the seven", round=shown["round"], load_before=shown["load_before"], first=shown["first"]["first"], next=shown["first"]["next"],
                          again=shown["again"]["first"], end=shown["end"]["first"], other=shown["other"]["first"], letter=shown["letter"]["first"], letter_next=shown["letter"]["next"])
ratio = lambda a, b: round(min(a(r) / b(r) for r in runs), 1)
facts["agree"] = dict(first_at_least=min(r["first"]["first"] for r in runs), letter_at_least=min(r["letter"]["first"] for r in runs), again_at_most=max(r["again"]["first"] for r in runs), end_at_most=max(r["end"]["first"] for r in runs),
                      smallest_first_over_its_own_next=ratio(lambda r: r["first"]["first"], lambda r: max(r["first"]["next"])), smallest_first_over_again=ratio(lambda r: r["first"]["first"], lambda r: r["again"]["first"]),
                      smallest_first_over_end=ratio(lambda r: r["first"]["first"], lambda r: r["end"]["first"]), smallest_letter_over_end=ratio(lambda r: r["letter"]["first"], lambda r: r["end"]["first"]))
facts["agree"] |= {f"first_token_over_the_{n}": {k: [round(r[k]["first"] / f(r[k]["next"]), 2) for r in runs] for k in ("first", "letter")} for n, f in (("sum_of_the_12_later_ones", sum), ("slowest_later_one", max))}
save("wait", facts)
