import pandas as pd

from pulse_data import PULSE
from pulse_predict import decide

BUNDLE = {"margin": 5.0, "soc": (5, 50),
          "low": pd.Series(3.0, index=PULSE), "high": pd.Series(3.5, index=PULSE)}


def row(**extra):
    return {"SOC": 20, **{u: 3.3 for u in PULSE}, **extra}


def test_clear_grades():
    assert decide(92, BUNDLE, row(damage="no"))[0] == "A"
    assert decide(70, BUNDLE, row(damage="no"))[0] == "B"


def test_holds():
    assert decide(82, BUNDLE, row())[0] == "HOLD"           # near 80%
    assert decide(92, BUNDLE, row(SOC=70))[0] == "HOLD"     # SOC unseen
    assert decide(92, BUNDLE, row(U1=4.0))[0] == "HOLD"     # voltage unseen
    assert decide(92, BUNDLE, row(spread_mv=88))[0] == "HOLD"
    assert decide(92, BUNDLE, row(alarms="42"))[0] == "HOLD"


def test_damage_always_wins():
    assert decide(92, BUNDLE, row(damage="yes", SOC=70))[0] == "C"
