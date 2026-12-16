"""Regression tests against verbatim AMDC 2026 fixed-width files, no synthetic substitute."""
import json
import sys
import unittest
import tempfile
from unittest.mock import patch
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
import import_ame2026 as imp

OFFICIAL={
 "mass_1.mas26":"475e2b8e092ccb12855a2e0f56e51bbc72af797aaa385f173ad5afb4ec0ebe45",
 "rct1_1.mas26":"666c5cb193a06f30b1de4af74daeaa4a9788b66245326f46d4355b9db54d5ea3",
 "rct2_1.mas26":"8cccee9f7a92b4f5755fc7b702188de3d0932d1015f9e5429748762d40da9c18",
 "nubase_1.mas26":"ba2a259fac030247542495f1c76b5c69f78e998e9a8ada517d66afb5f6a0ece5"
}

class OfficialAME2026Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        for name, expected in OFFICIAL.items():
            p=imp.RAW_DIR/name
            if not p.is_file():raise RuntimeError("Missing official AMDC source: "+str(p))
            data=p.read_bytes()
            if imp.sha(data)!=expected:raise RuntimeError("Official source SHA256 mismatch: "+name)
            imp.validate_original(name,data)
        cls.result=imp.build(imp.RAW_DIR)

    def test_source_and_inventory(self):
        m=self.result["ame2026-source-manifest.json"]
        self.assertEqual(m["edition"],"AME2026+NUBASE2026")
        self.assertEqual(m["validation"]["status"],"PASS")
        self.assertGreaterEqual(m["counts"]["masses"],3300)
        self.assertGreaterEqual(m["counts"]["states"],5000)
        self.assertEqual(len(m["sources"]),4)
        self.assertEqual(m["counts"],{"masses":3723,"chart":3725,"states":6151,"reaction_rows":3723})

    def test_build_uses_supplied_sources_without_existing_generated_chart(self):
        # A fresh import must not read its own old output or a hidden global
        # source directory. The checked-in element list is independent input.
        with tempfile.TemporaryDirectory() as directory:
            missing=Path(directory)/"not-generated"
            with patch.object(imp,"DATA_DIR",missing),patch.object(imp,"RAW_DIR",missing):
                result=imp.build(ROOT/"tools/data/ame2026")
        self.assertEqual(result["ame2026-source-manifest.json"]["counts"],
                         self.result["ame2026-source-manifest.json"]["counts"])

    def test_mass_groundstate_original_fixed_column_anchors(self):
        mass=self.result["ame2026.json"]
        me={(z,a-z):v for z,a,el,v,*extra in mass["rows"]}
        self.assertAlmostEqual(me[(0,1)],8071.31807,places=4)
        self.assertAlmostEqual(me[(1,0)],7288.971083,places=6)
        self.assertTrue(all(isinstance(v,(int,float)) for v in me.values()))

    def test_reactions_and_evaluated_uncertainty(self):
        result=self.result["ame2026-reactions.json"]
        self.assertEqual(result["unit"],"keV")
        self.assertEqual(len(result["quantities"]),16)
        tritium=result["records"]["1,2"]["values"]
        self.assertAlmostEqual(tritium["s2n"]["value"],8481.80,places=2)
        deuterium=result["records"]["1,1"]["values"]
        self.assertAlmostEqual(deuterium["sn"]["value"],2224.57,places=2)
        self.assertEqual(result["validation"]["status"],"PASS")
        self.assertGreater(sum(q["checked"] for q in result["validation"]["quantities"].values()),40000)

    def test_isomer_states_not_conflated_with_ground_mass(self):
        states=self.result["nuclear-states2026.json"]
        ids=[s["id"] for s in states["states"]]
        self.assertEqual(len(ids),len(set(ids)))
        self.assertGreater(states["counts"]["ground"],3300)
        self.assertGreater(states["counts"]["excited"],1500)
        self.assertGreater(states["counts"]["isomers"],0)
        self.assertEqual(states["source"]["name"],"NUBASE2026")

    def test_lifetime_limits_do_not_establish_a_long_lived_isomer(self):
        states={s["id"]:s for s in self.result["nuclear-states2026.json"]["states"]}
        # 90Nb[p] has T1/2 <1 us: that upper bound does not establish a
        # lifetime >=100 ns. Its excited record remains available in the chart.
        limited=states["41-49-3"]
        self.assertEqual(limited["half_life"]["qualifier"],"<")
        self.assertEqual(limited["kind"],"unclassified")
        for state in states.values():
            if state["classification_basis"].startswith("NUBASE2026 long-lived"):
                self.assertEqual(state["half_life"]["qualifier"],"")

    def test_reproducible_output_manifest(self):
        outputs=self.result["ame2026-source-manifest.json"]["outputs"]
        for item in outputs:
            path=imp.DATA_DIR/item["filename"]
            self.assertEqual(imp.sha(path.read_bytes()),item["sha256"])
            self.assertEqual(path.stat().st_size,item["bytes"])

if __name__=="__main__":unittest.main()
