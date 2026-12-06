from datetime import datetime
from tools.daily_due import due


def test_late_backup_catches_missed_morning():
    now = datetime.fromisoformat("2026-12-06T11:00:00+02:00")
    assert due(now, "2026-12-05T22:28:03+00:00")
    assert not due(now, "2026-12-06T06:05:00+00:00")
    assert due(now, None)


def test_midnight_and_dst():
    for d in ("2026-03-29T08:01:00+03:00", "2026-10-25T08:01:00+02:00"):
        now = datetime.fromisoformat(d)
        assert due(now, d.replace("08:01", "07:59"))
        assert not due(now, d.replace("08:01", "08:00"))
    assert due(datetime.fromisoformat("2026-12-06T00:01:00+02:00"),
               "2026-12-05T23:59:59+02:00")
