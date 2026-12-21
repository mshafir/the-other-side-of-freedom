"""Build non-destructive edit points for voice takes.

Run from this folder after recording, with numpy and soundfile installed.
Use a conservative gate. Only shorten long stretches below -49 dBFS, leaving
room for breaths and the deliberately longer beats in a handful of scenes.
The original takes stay intact. The browser and test clock share the same cuts.
"""
from pathlib import Path
import base64
import hashlib
import json
from sessions import session_keys
import numpy as np
import soundfile as sf

HOLD = {
    "hallSecond", "hallAfter", "netPause", "why2", "remember", "pPromise",
    "dinnerNo", "dinnerName", "dinnerBack", "dinnerAsk", "grBook", "grTime",
    "bc63", "bc69", "bc70", "bc72", "homeWater", "homeWhere", "homeLast",
    "homeSeat", "homeKeep", "homeFirst", "sheetWord", "sheetAfter", "apNews",
    "wharfGap", "wharfOther", "wharfLook", "wharfNo", "wharfWhy",
    "thMan", "thYes", "farThanks", "farWait", "westWait",
    "bc41", "why", "drag", "low", "listen", "road", "ferryman", "answer",
    "saCarolina", "saCharge", "saTook", "saDown", "pWages4", "pTaken",
    "slitOne", "slitOther", "slitWarm", "slitSlow", "slitTwo", "slitPocket",
}

# The same inhalation printed on the front of several of Toby's lines.
# Keep the intake before the apology. Each cue is tied to the take's
# length so a replacement voice can't lose its first consonant.
TOBY_LEAD = {
    "lpMistake":(94609,540), "lpCotton":(109969,470), "lpCotton2":(85009,500),
    "lpChair":(100369,385), "lpFold":(94609,620), "lpBack":(71569,590),
    "lpAwake":(90769,550), "lpEnd":(88849,440), "lpBit":(92689,660),
    "lpHave2":(86929,500), "lpBag":(81169,560),
}

def phrases(key, filename):
    data, rate = sf.read(filename)
    assert rate == 24000 and data.ndim == 1, filename
    step = int(rate * .015)
    length = len(data) // step * step
    energy = np.mean(data[:length].reshape(-1, step) ** 2, axis=1)
    active = energy > 10 ** (-49 / 10)
    assert np.any(active), filename
    bounds = np.flatnonzero(np.diff(np.r_[True, active, True]))
    sections = []
    for low, high in bounds.reshape(-1, 2):
        begin, end = map(int, (low * step, high * step))
        length = (end - begin) / rate
        # In an exchange two adjacent takes can already contribute half
        # a second of dead air. Keep room for consonants and the mic noise
        # floor. The actors' rhythms inside a phrase stay independent.
        if low == 0:
            if length > (.38 if key in HOLD else .138):
                sections.append([0, end - (3456 if key in HOLD else 2040)])
        elif high == len(active):
            if length > (.45 if key in HOLD else .194):
                sections.append([begin + (4416 if key in HOLD else 2976), len(data)])
        else:
            room = 1.32 if key in HOLD else .746
            if length > room + .252:
                keep = int(room * rate / 2)
                sections.append([begin + keep, end - keep])
    if key in TOBY_LEAD and len(data)==TOBY_LEAD[key][0]:
        start = int(TOBY_LEAD[key][1] * rate / 1000)
        sections = [[0, start]] + [s for s in sections if s[0] > start]
    return [len(data), sections]

def choose_take(ids, pickups, row):
    key, part, words = row.split('|')
    legacy, current = session_keys(key, part, words)
    for folder in ("pickups", "studio", "voices"):
        filename = Path(folder, key + ".mp3")
        if not filename.exists():
            continue
        if folder == "pickups":
            if pickups.get(key, {}).get("text") != words:
                continue
        elif ids[folder].get(key) not in (legacy, current):
            continue
        return filename
    raise ValueError(f"{key} has no recording for the current dialogue")

def main():
    cuts, performances = {}, {}
    ids = {folder: json.loads(Path(folder, "index.json").read_text()) for folder in ("studio", "voices")}
    pickups = json.loads(Path("pickups/takes.json").read_text())
    for stem in sorted(Path("dialogue").glob("*.txt")):
        for row in stem.read_text().splitlines():
            if not row or row[0] == "#":
                continue
            key = row.split("|")[0]
            filename = choose_take(ids, pickups, row)
            digest = hashlib.sha256(row.encode() + b"\0" + filename.read_bytes())
            performances[key] = [filename.parent.name, base64.b64encode(digest.digest()).decode('ascii')]
            length, sections = phrases(key, filename)
            if sections:
                name = str(int(key[2:])) if key.startswith("bc") and key[2:].isdigit() else key
                cuts[name] = [length, sections]
    Path("dialogue/performances.json").write_text(json.dumps(performances, sort_keys=True, indent=1) + "\n")
    Path("dialogue/edits.json").write_text(json.dumps(cuts, sort_keys=True, separators=(",", ":")) + "\n")
    seconds = sum(b-a for length, ranges in cuts.values() for a, b in ranges)/24000
    print(f"{len(cuts)} takes with edits, {seconds:.1f}s of excess quiet removed.")

if __name__ == "__main__":
    main()

