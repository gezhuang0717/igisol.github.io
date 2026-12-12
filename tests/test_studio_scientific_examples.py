"""Independent source extraction byte-for-byte regression."""
from pathlib import Path
import importlib.util
def test_scientific_source_tables():
    import csv,io
    p=Path(__file__).resolve().parents[1]/"tools/build_studio_scientific_examples.py"
    spec=importlib.util.spec_from_file_location("scientific_examples",p)
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
    for name,rows in m.generate(m.ROOT).items():
        for ext,sep in [(".csv",","),(".txt","\t")]:
            o=io.StringIO(newline="");csv.writer(o,delimiter=sep,lineterminator="\n").writerows([m.HEADER,*rows])
            assert (m.ROOT/m.FOLDER/(Path(name).stem+ext)).read_bytes()==o.getvalue().encode("utf-8")
