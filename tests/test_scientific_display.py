"""Include the scientific display regressions in the ordinary Pages test suite."""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ScientificDisplayTests(unittest.TestCase):
    def test_sn_landscape(self):
        subprocess.run(["node", "tests/sn_landscape.cjs"], cwd=ROOT, check=True)

    def test_colour_domains(self):
        subprocess.run(["node", "tests/check_colour_limits.cjs"], cwd=ROOT, check=True)

    def test_decimal_display(self):
        subprocess.run([sys.executable, "tests/check_ame_decimal_display.py"],
                       cwd=ROOT, check=True)


if __name__ == "__main__":
    unittest.main()
