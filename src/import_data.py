"""Rebuild data/nepal_ev_imports.csv from Data.xlsx: python src/import_data.py Data.xlsx

These are customs counts of vehicles imported, not batteries available for reuse.
"""
import sys
from pathlib import Path

import pandas as pd

OUT = Path(__file__).resolve().parents[1] / "data" / "nepal_ev_imports.csv"
COLUMNS = {"Sub-Class": "category", "HS Code": "hs_code",
           "Commodity Description": "description", "Quantity (PCS)": "quantity"}


def clean(sheets):
    """One row per imported HS line, checked against the 'Total' sheet."""
    totals = sheets["Total"].set_index("Fiscal Year").loc["Total"]
    frames = []
    for year, reported in totals.items():
        sheet = f"{year[2:4]}-{year[5:]}"  # "2071/72" is on sheet "71-72"
        lines = sheets[sheet][list(COLUMNS)].rename(columns=COLUMNS)
        lines = lines[lines.quantity > 0]  # zero rows only say "no HS line"
        if int(lines.quantity.sum()) != int(reported):
            raise ValueError(f"{year}: lines sum to {lines.quantity.sum()}, "
                             f"Total sheet says {reported}")
        frames.append(lines.assign(fiscal_year_bs=year))
    out = pd.concat(frames, ignore_index=True)
    out["description"] = out.description.str.strip()
    out = out.astype({"hs_code": int, "quantity": int})
    return out[["fiscal_year_bs", "category", "hs_code", "description", "quantity"]]


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage: python src/import_data.py Data.xlsx")
    out = clean(pd.read_excel(sys.argv[1], sheet_name=None))
    out.to_csv(OUT, index=False)
    print(f"{len(out)} lines, {out.quantity.sum()} vehicles -> {OUT}")


if __name__ == "__main__":
    main()
