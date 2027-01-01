"""Grade modules with the trained model: python src/predict.py modules.csv"""
import sys
import joblib
import pandas as pd
from classify import grade, near_boundary
from train import FEATURES, MODEL


def decide(soh, margin, damage, spread):
    """Apply the safety rules around one predicted SOH (soh None: not predictable)."""
    if damage:
        return grade(damage=True)
    if pd.isna(spread):
        return "HOLD", ["cell spread not measured"]
    if soh is None:
        return "HOLD", ["missing model input"]
    letter, reasons = grade(round(float(soh), 1), damage, spread_mv=spread)
    if near_boundary(soh, margin):
        hold = f"SOH {soh:.1f}% is within {margin:.1f} points of a grade limit"
        return "HOLD", (reasons if letter == "HOLD" else []) + [hold]
    return letter, reasons


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage: python src/predict.py modules.csv")
    if not MODEL.exists():
        sys.exit("No trained model yet: run src/train.py first.")
    df = pd.read_csv(sys.argv[1])
    bundle = joblib.load(MODEL)
    usable = df[FEATURES].notna().all(axis=1)
    soh = pd.Series(None, index=df.index, dtype=object)
    if usable.any():
        soh[usable] = bundle["model"].predict(df.loc[usable, FEATURES])
    spreads = df[["spread_top_mv", "spread_bottom_mv"]].max(axis=1, skipna=False)
    for index, row in df.iterrows():
        damage = {"yes": True, "no": False}.get(str(row.get("damage", "")).strip().lower())
        result = decide(soh[index], bundle["margin"], damage, spreads[index])
        print(row.pack_id, row.module_id, *result)


if __name__ == "__main__":
    main()
