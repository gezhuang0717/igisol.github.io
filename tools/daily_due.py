"""Catch up the most recent Helsinki feed slot, even on delayed Actions runs."""
from datetime import datetime
import json
from pathlib import Path
from zoneinfo import ZoneInfo

HELSINKI = ZoneInfo("Europe/Helsinki")


def due(now, timestamp):
    local = now.astimezone(HELSINKI)
    slot = local.replace(hour=8 if local.hour >= 8 else 0, minute=0,
                         second=0, microsecond=0, fold=0)
    try:
        last = datetime.fromisoformat(timestamp)
    except (ValueError, TypeError):
        return True
    return last.tzinfo is None or not slot.timestamp() <= last.timestamp() <= now.timestamp()


if __name__ == "__main__":
    try:
        checked = json.loads(Path("data/daily/feed-health.json").read_text())["checked_at"]
    except (OSError, ValueError, KeyError, TypeError):
        checked = None
    print("yes" if due(datetime.now(HELSINKI), checked) else "no")
