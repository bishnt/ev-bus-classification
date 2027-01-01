"""Summarise each BMS snapshot and flag those needing inspection."""
from pathlib import Path
import pandas as pd
from classify import grade

DATA = Path(__file__).resolve().parents[1] / "data"


def summarise():
    cells = pd.read_csv(DATA / "cell_voltages.csv")
    snaps = pd.read_csv(DATA / "snapshots.csv").set_index("snapshot_id")
    out = cells.groupby("snapshot_id").voltage_mv.agg(["min", "max", "mean", "std"])
    out["bsu_spread_mv"] = out["max"] - out["min"]
    out["pack_spread_mv"] = snaps.pack_max_cell_mv - snaps.pack_min_cell_mv
    out["alarms"] = snaps.alarms.fillna("")
    return out.round(2)


def worst_spread(row):
    """The larger of the BSU 1 and whole-pack cell spreads."""
    return int(max(row.bsu_spread_mv, row.pack_spread_mv))


if __name__ == "__main__":
    table = summarise()
    print(table.to_string())
    for sid, row in table.iterrows():
        alarms = [a for a in row.alarms.split(";") if a]
        # 98.8 is the form value; it is not known which bus each snapshot is from
        print(sid, *grade(98.8, None, alarms, worst_spread(row)))
