"""Grade cells from pulse tests: python src/pulse_predict.py LFP_35Ah tests.csv

tests.csv needs cell_id, SOC (percent) and U1..U21. Optional columns: damage
(yes/no), spread_mv, alarms (separated by ";"). Run src/pulse_train.py first.
"""
import sys

import joblib
import pandas as pd

from classify import grade, near_boundary
from pulse_data import PULSE
from pulse_train import MODEL_DIR, features


def decide(soh, bundle, row):
    """Apply the safety rules around one predicted SOH. row: dict of inputs."""
    damage = {"yes": True, "no": False}.get(str(row.get("damage", "")).strip().lower())
    alarms = row.get("alarms")
    alarms = [] if pd.isna(alarms) else [a for a in str(alarms).split(";") if a]
    spread = row.get("spread_mv")
    spread = None if pd.isna(spread) else spread
    letter, reasons = grade(round(float(soh), 1), damage, alarms, spread)
    if damage:
        return letter, reasons
    hold = []
    low, high = bundle["soc"]
    if not low <= row["SOC"] <= high:
        hold.append(f"SOC outside {low}-{high}%")
    volts = pd.Series({u: row[u] for u in PULSE}, dtype=float)
    if not ((volts >= bundle["low"]) & (volts <= bundle["high"])).all():
        hold.append("voltage missing or outside the training range")
    if near_boundary(soh, bundle["margin"]):
        hold.append(f"SOH {soh:.1f}% is within {bundle['margin']:.1f} points of a grade limit")
    if hold:
        return "HOLD", (reasons if letter == "HOLD" else []) + hold
    return letter, reasons


def main():
    if len(sys.argv) != 3:
        sys.exit("Usage: python src/pulse_predict.py MODEL_NAME tests.csv")
    path = MODEL_DIR / f"pulse_{sys.argv[1]}.joblib"
    if not path.exists():
        sys.exit(f"No model at {path}: run src/pulse_train.py and check the name.")
    bundle = joblib.load(path)
    df = pd.read_csv(sys.argv[2], dtype={"cell_id": str})
    usable = df[["SOC"] + PULSE].notna().all(axis=1)
    soh = pd.Series(float("nan"), index=df.index)
    if usable.any():
        soh[usable] = bundle["model"].predict(features(df[usable]))
    for index, row in df.iterrows():
        if usable[index]:
            letter, reasons = decide(soh[index], bundle, row.to_dict())
        else:
            letter, reasons = "HOLD", ["missing SOC or voltage"]
        print(row.cell_id, letter, "; ".join(reasons))


if __name__ == "__main__":
    main()
