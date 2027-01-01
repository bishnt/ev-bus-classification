"""Load PulseBat features: one row per cell per SOC level."""
import pandas as pd
from fetch_data import DEST, FILES

PULSE = [f"U{i}" for i in range(1, 22)]


def load(name):
    path = DEST / f"{name}.xlsx"
    if not path.exists():
        raise FileNotFoundError(f"{path} missing: run python src/fetch_data.py")
    df = pd.read_excel(path, sheet_name="SOC ALL")
    df["cell_id"] = df["ID"].astype(str)
    df["soh_pct"] = 100 * df["SOH"]
    return df[["cell_id", "SOC", "soh_pct"] + PULSE]


def load_all():
    return {name: load(name) for name in FILES}
