"""Grade modules with the trained model: python src/predict.py modules.csv"""
import sys
import joblib
import pandas as pd
from classify import grade
from train import FEATURES, MODEL


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage: python src/predict.py modules.csv")
    if not MODEL.exists():
        sys.exit("No trained model yet: run src/train.py first.")
    df = pd.read_csv(sys.argv[1])
    soh = joblib.load(MODEL).predict(df[FEATURES])
    spreads = df[["spread_top_mv", "spread_bottom_mv"]].max(axis=1, skipna=False)
    for row, value, spread in zip(df.itertuples(), soh, spreads):
        damage = {"yes": True, "no": False}.get(str(getattr(row, "damage", "")).strip().lower())
        if pd.isna(spread) and not damage:
            result = ("HOLD", ["cell spread not measured"])
        else:
            result = grade(round(float(value), 1), damage, spread_mv=spread)
        print(row.pack_id, row.module_id, *result)


if __name__ == "__main__":
    main()
