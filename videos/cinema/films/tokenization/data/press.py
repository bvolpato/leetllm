#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers==4.51.3", "tokenizers"]
# ///
"""The case of type of one model: Qwen3-0.6B. Every number that the film shows about pieces and prices.

No weights are loaded, only the tokenizer. It takes a few seconds. Writes press.json next to this file.

The two sentences are article 1 of the Universal Declaration of Human Rights, in English and in Shan,
from the UDHR in Unicode collection (https://github.com/eric-muller/udhr, data/udhr/udhr_eng.xml and
udhr_shn.xml, read on 2026-11-29). They are a translation of each other, so they say the same thing.
"""
import json, os, unicodedata
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from transformers import AutoTokenizer

NAME = "Qwen/Qwen3-0.6B"
ENGLISH = (
    "All human beings are born free and equal in dignity and rights. They are endowed with reason and "
    "conscience and should act towards one another in a spirit of brotherhood."
)
TEXTS = {
    "English": ENGLISH,
    "Shan": (
        "ၵူၼ်းၵူႊၵေႃႉၼႆႉ ပဵၼ်ဢၼ်ၵိူတ်ႇမႃးလူၺ်ႈၵုင်ႇမုၼ်ဢၼ်လွတ်ႈလႅဝ်းၽဵင်ႇပဵင်းၵၼ် လႄႈ သုၼ်ႇလႆႈဢၼ် လွတ်ႈလႅဝ်းၽဵင်ႇ ပဵင်းၵၼ်။ ၶဝ်ၼႆႉ မီးၺၢၼ်ႇဢၼ်မေႃထတ်းသၢင် လႄႈ ၸႂ်ဢၼ်ႁူႉၸၵ်းၾိင်ႈတိုဝ်းၵမ် ၼၼ်ႉလႄႈ ထုၵ်ႇဝႆႉၸႂ်ပီႈဢွၵ်ႇ ၼွင်ႉၶႆႇၵၼ်သေ တိတ်းတေႃႇၵၼ်။"
    ),
    "Burmese": (
        "လူတိုင်းသည် တူညီ လွတ်လပ်သော ဂုဏ်သိက္ခာဖြင့် လည်းကောင်း၊ တူညီလွတ်လပ်သော အခွင့်အရေးများဖြင့် လည်းကောင်း၊ မွေးဖွားလာသူများ ဖြစ်သည်။ ထိုသူတို့၌ ပိုင်းခြား ဝေဖန်တတ်သော ဉာဏ်နှင့် ကျင့်ဝတ် သိတတ်သော စိတ်တို့ရှိကြ၍ ထိုသူတို့သည် အချင်းချင်း မေတ္တာထား၍ ဆက်ဆံကျင့်သုံးသင့်၏။"
    ),
    "Hindi": (
        "सभी मनुष्यों को गौरव और अधिकारों के मामले में जन्मजात स्वतन्त्रता और समानता प्राप्त है । उन्हें बुद्धि और अन्तरात्मा की देन प्राप्त है और परस्पर उन्हें भाईचारे के भाव से बर्ताव करना चाहिए ।"
    ),
    "Portuguese": (
        "Todos os seres humanos nascem livres e iguais em dignidade e direitos. São dotados de razão e "
        "consciência e devem agir em relação uns aos outros com espírito de fraternidade."
    ),
}

tok = AutoTokenizer.from_pretrained(NAME)
raw = json.loads(tok.backend_tokenizer.to_str())
vocab, merges = raw["model"]["vocab"], raw["model"]["merges"]
rank = {tuple(m) if isinstance(m, list) else tuple(m.split(" ")): i for i, m in enumerate(merges)}
ids = lambda s: tok(s, add_special_tokens=False).input_ids


def joins(word):
    """Replay the merges on one word, in the order that the machine learned them."""
    parts, out = list(word.replace(" ", "Ġ")), []
    while True:
        best = None
        for i in range(len(parts) - 1):
            r = rank.get((parts[i], parts[i + 1]))
            if r is not None and (best is None or r < best[0]):
                best = (r, i)
        if best is None:
            return out, [p.replace("Ġ", " ") for p in parts]
        r, i = best
        out.append({"join": r + 1, "left": parts[i].replace("Ġ", " "), "right": parts[i + 1].replace("Ġ", " "),
                    "piece": (parts[i] + parts[i + 1]).replace("Ġ", " ")})
        parts = parts[:i] + [parts[i] + parts[i + 1]] + parts[i + 2:]


out = {
    "model": NAME,
    "vocabulary": len(vocab) + len(raw.get("added_tokens", [])),
    "base": len(vocab) - len(merges),
    "merges": len(merges),
    "added": len(raw.get("added_tokens", [])),
    "first_joins": [{"join": i + 1, "left": m[0].replace("Ġ", "·"), "right": m[1].replace("Ġ", "·"),
                     "piece": (m[0] + m[1]).replace("Ġ", "·")} for i, m in enumerate(merges[:12])],
}
assert out["base"] == 256, out["base"]

ladder, pieces = joins(" strawberry")
out["strawberry"] = {"joins": ladder, "pieces": pieces, "ids": ids(" strawberry"),
                     "bare": {"pieces": [tok.decode([i]) for i in ids("strawberry")], "ids": ids("strawberry")}}
assert len(pieces) == 1 and len(out["strawberry"]["ids"]) == 1

out["sentences"] = {}
for name, text in TEXTS.items():
    text = unicodedata.normalize("NFC", " ".join(text.split()))
    t = ids(text)
    out["sentences"][name] = {"characters": len(text), "bytes": len(text.encode()), "tokens": len(t),
                              "pieces": [tok.decode([i]) for i in t] if name == "English" else None}
eng, shn = out["sentences"]["English"]["tokens"], out["sentences"]["Shan"]["tokens"]
out["sentences"]["Shan"]["times_english"] = round(shn / eng, 2)
for name in out["sentences"]:
    out["sentences"][name]["times_english"] = round(out["sentences"][name]["tokens"] / eng, 2)

Path(__file__).with_name("press.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print(json.dumps({k: v for k, v in out.items() if k != "first_joins"}, ensure_ascii=False, indent=1)[:2600])
print([f"{m['join']}: {m['left']}+{m['right']}" for m in out["first_joins"]])
