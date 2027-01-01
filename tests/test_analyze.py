from analyze import summarise, worst_spread
from classify import grade


def test_pack_spread_holds_snapshot():
    # S1: BSU 1 looks balanced (5 mV) but the whole pack spreads 88 mV
    row = summarise().loc["S1"]
    assert worst_spread(row) == 88
    assert grade(98.8, spread_mv=worst_spread(row))[0] == "HOLD"
