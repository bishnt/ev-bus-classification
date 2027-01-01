"""Train an SOH regressor on capacity-tested modules, then grade with the rules.
Needs data/labels.csv (copy labels_template.csv). The snapshot data cannot train it."""
from pathlib import Path
import sys
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import GroupKFold, cross_val_predict

DATA = Path(__file__).resolve().parents[1] / "data"
MODEL = DATA.parent / "models" / "soh_model.joblib"
FEATURES = ["age_days", "equiv_full_cycles", "spread_top_mv",
            "spread_bottom_mv", "dcir_mohm", "max_temp_c"]


def main():
    path = DATA / "labels.csv"
    if not path.exists():
        sys.exit("No data/labels.csv yet: capacity-test modules first.")
    df = pd.read_csv(path)
    if len(df) < 30 or df.pack_id.nunique() < 5:
        sys.exit("Need at least 30 tested modules from 5 packs.")
    y = 100 * df.measured_capacity_ah / df.rated_capacity_ah
    model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=0)
    # Hold out whole packs so the score reflects unseen buses
    pred = cross_val_predict(model, df[FEATURES], y, groups=df.pack_id, cv=GroupKFold(5))
    print(f"SOH MAE on unseen packs: {mean_absolute_error(y, pred):.2f} points")
    print(f"Baseline (predict mean): {(y - y.mean()).abs().mean():.2f} points")
    margin = float(np.quantile(np.abs(y - pred), 0.9))
    print(f"90% of errors within {margin:.2f} points: closer to a limit means HOLD")
    MODEL.parent.mkdir(exist_ok=True)
    joblib.dump({"model": model.fit(df[FEATURES], y), "margin": margin}, MODEL)
    print(f"Saved model to {MODEL}")


if __name__ == "__main__":
    main()
