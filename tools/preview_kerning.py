"""Add incremental pair adjustments to cursive previews. Run after cursive.py."""
from copy import deepcopy
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot

ROOT = Path(__file__).resolve().parents[1]


def add_steps(path):
    font = TTFont(path, recalcTimestamp=False)
    table = font['GPOS'].table
    records = table.FeatureList.FeatureRecord
    if any(r.FeatureTag == 'kr01' for r in records):
        return
    assert [r.FeatureTag for r in records] == ['kern']
    lookups = table.LookupList.Lookup
    for step in (1, 2, 4, 8):
        record = deepcopy(records[0])
        record.FeatureTag = f'kr{step:02}'
        for i, index in enumerate(record.Feature.LookupListIndex):
            lookup = deepcopy(lookups[index])
            assert lookup.LookupType == 2
            for sub in lookup.SubTable:
                if sub.Format == 1:
                    rows = (row.PairValueRecord for row in sub.PairSet)
                else:
                    rows = (row.Class2Record for row in sub.Class1Record)
                for row in rows:
                    for pair in row:
                        for value in (pair.Value1, pair.Value2):
                            if value:
                                for field, n in vars(value).items():
                                    setattr(value, field, round(n * step / 10))
            record.Feature.LookupListIndex[i] = len(lookups)
            lookups.append(lookup)
        records.append(record)
    table.LookupList.LookupCount = len(lookups)
    table.FeatureList.FeatureCount = len(records)
    for script in table.ScriptList.ScriptRecord:
        for lang in [script.Script.DefaultLangSys, *(r.LangSys for r in script.Script.LangSysRecord)]:
            if lang and 0 in lang.FeatureIndex:
                lang.FeatureIndex = list(range(len(records)))
                lang.FeatureCount = len(records)
    font.save(path)


if __name__ == '__main__':
    for folder in ('previews/cuts', 'local-fonts'):
        for file in (ROOT / folder).glob('joined-*.woff2'):
            add_steps(file)
