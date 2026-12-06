"""Regression checks for the public six-language configuration and translations."""
import json
from pathlib import Path
import re
import yaml

ROOT = Path(__file__).resolve().parents[1]
LANGS = ("en", "zh", "fi", "de", "ja", "fr")

def read_yaml(path):
    return yaml.safe_load((ROOT / path).read_text(encoding="utf-8"))

def test_six_language_menu_and_i18n():
    cfg = read_yaml("site.yaml")
    assert tuple(l["code"] for l in cfg["languages"]) == LANGS
    assert cfg["languages"][-1]["locale"] == "fr-FR"
    for item in cfg["menu"]:
        assert all(item["label"].get(lang) for lang in LANGS)
        for lang in LANGS:
            if item.get("page"):
                root = ROOT / "content" / lang
                assert (root / (item["page"] + ".md")).exists() or (root / item["page"] / "_index.md").exists()
    base = read_yaml("i18n/en.yaml")
    for lang in LANGS:
        local = read_yaml(f"i18n/{lang}.yaml")
        assert set(local) == set(base)
        assert all(local.values())

def test_french_full_dictionaries():
    for name in ("measured_labels", "nobel_labels"):
        data = json.loads((ROOT / "data" / (name + ".json")).read_text(encoding="utf-8"))
        assert set(data["fr"]) == set(data["en"])
        for key, value in data["en"].items():
            target = data["fr"][key]
            assert type(target) is type(value)
            if isinstance(value, dict):
                assert set(target) == set(value)
            elif isinstance(value, list):
                assert len(target) == len(value)
            elif isinstance(value, str):
                assert sorted(re.findall(r"\{\w+\}", target)) == sorted(re.findall(r"\{\w+\}", value))
    cal = read_yaml("data/calibration_labels.yaml")
    assert set(cal["fr"]) == set(cal["en"])
    hints = read_yaml("data/chart_hints.yaml")
    assert len(hints["fr"]["entries"]) == len(hints["en"]["entries"]) == 15

def test_french_reading_fallback_is_explicit():
    page = (ROOT / "layouts/_shortcodes/nuclide-of-the-day.html").read_text(encoding="utf-8")
    assert 'cond (eq $base "fr") "en" $base' in page
    assert "Textes de lecture en anglais" in page
    assert (ROOT / "static/data/daily-readings/en.json").exists()
