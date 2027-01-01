from pathlib import Path

import pandas as pd


def test_saved_imports_match_customs_totals():
    df = pd.read_csv(Path(__file__).parents[1] / "data" / "nepal_ev_imports.csv")
    assert df.quantity.sum() == 327638
    assert df.groupby("fiscal_year_bs").quantity.sum()["2081/82"] == 49496
    assert (df.quantity > 0).all()
