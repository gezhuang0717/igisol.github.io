#!/usr/bin/env python3
"""Refresh the existing 366 homepage cards from the pinned NUBASE2026 states.

Handwritten background and identity explanations are preserved. Generated
half-lives, spin/parity and decay/abundance fields use the actual evaluated
records, retaining raw limits, uncertainties and # flags. No online fetch.
Run normally to regenerate data/nuclides.yaml; --check verifies reproduction.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data/nuclides.yaml"
SOURCE = ROOT / "static/data/nuclear-states2026.json"
UNSUPER = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹", "0123456789")
WORDS = {
    "en": ("half-life", "stable", "unknown", "particle unstable", "spin/parity", "decay / natural abundance", "Background"),
    "zh": ("半衰期", "稳定", "未知", "粒子不稳定", "自旋/宇称", "衰变 / 天然丰度", "背景资料"),
    "fi": ("puoliintumisaika", "stabiili", "tuntematon", "hiukkasepävakaa", "spin/pariteetti", "hajoaminen / luonnollinen runsaus", "Tausta"),
    "de": ("Halbwertszeit", "stabil", "unbekannt", "teilcheninstabil", "Spin/Parität", "Zerfall / natürliche Häufigkeit", "Hintergrund"),
    "ja": ("半減期", "安定", "不明", "粒子不安定", "スピン/パリティ", "崩壊 / 天然存在比", "背景資料"),
}


def identity(symbol):
    match = re.fullmatch(r"(\d+)([A-Z][a-z]?)", symbol.translate(UNSUPER))
    if not match:
        raise ValueError(f"Unsupported ground-state card identity: {symbol}")
    return int(match[1]), match[2]


def lifetime_text(life, lang):
    word = WORDS[lang]
    if life["status"] == "stable":
        return word[1]
    if life["status"] == "particle_unstable":
        return word[3]
    value = life["raw"].strip()
    if not value:
        return word[2]
    uncertainty = life["raw_uncertainty"].strip()
    # Asymmetric and bounded uncertainty strings stay verbatim, not a false ±.
    if uncertainty:
        value += (" " if uncertainty.startswith(("+", "-", "<", ">")) else " ± ") + uncertainty
    return (value + " " + life["unit"]).strip()


def evaluated_text(state, lang):
    word = WORDS[lang]
    return (f"NUBASE2026: {word[0]} {lifetime_text(state['half_life'], lang)}; "
            f"{word[4]} {state['spin_parity'] or word[2]}; "
            f"{word[5]}: {state['decay'] or word[2]}.")


def build(document, catalogue):
    if catalogue.get("source", {}).get("name") != "NUBASE2026":
        raise ValueError("Homepage cards require the actual NUBASE2026 catalogue")
    result = copy.deepcopy(document)
    ground = {(s["A"], s["element"]): s for s in catalogue["states"]
              if s["source_state_index"] == 0}
    seen = set()
    for item in result["nuclides"]:
        key = identity(item["sym"])
        if key in seen:
            raise ValueError(f"Duplicate daily card: {item['sym']}")
        seen.add(key)
        if key not in ground:
            raise ValueError(f"Daily card absent from NUBASE2026: {item['sym']}")
        state = ground[key]
        current = {lang: evaluated_text(state, lang) for lang in WORDS}
        if item.get("generated"):
            item["fact"] = current
            item.pop("evaluated", None)
        else:
            # Keep authored background and its original reference separately.
            item.setdefault("background_source", item.get("source", ""))
            item["background_label"] = {lang: words[6] for lang, words in WORDS.items()}
            item["evaluated"] = current
        item["source"] = catalogue["source"]["url"]
        item["source_label"] = "NUBASE2026"
        item["evaluation"] = {"edition": "2026", "state_id": state["id"],
                              "source_line": state["source_line"],
                              "sha256": catalogue["source"]["sha256"]}
    if len(seen) != 366:
        raise ValueError(f"Expected 366 distinct homepage cards, found {len(seen)}")
    return result


def encoded(document):
    return yaml.safe_dump(document, allow_unicode=True, sort_keys=False, width=110)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)
    document = yaml.safe_load(OUT.read_text(encoding="utf-8"))
    catalogue = json.loads(SOURCE.read_text(encoding="utf-8"))
    text = encoded(build(document, catalogue))
    if args.check:
        if OUT.read_text(encoding="utf-8") != text:
            raise SystemExit("Homepage card data differ; run tools/refresh_nuclide_facts.py")
    else:
        OUT.write_text(text, encoding="utf-8")
    print(f"PASS 366 NUBASE2026 homepage cards; sha256={hashlib.sha256(text.encode()).hexdigest()}")


if __name__ == "__main__":
    main()
