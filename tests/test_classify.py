from classify import grade, near_boundary


def test_soh_boundaries():
    for soh, letter in [(80, "A"), (79.9, "B"), (60, "B"), (59.9, "C")]:
        assert grade(soh, False, capacity_tested=True)[0] == letter


def test_safety_overrides_soh():
    assert grade(99, damage=True)[0] == "C"
    assert grade(99, False, alarms=["x"])[0] == "HOLD"
    assert grade(99, False, spread_mv=41)[0] == "HOLD"
    assert grade(None, False)[0] == "HOLD"


def test_margin_around_both_limits():
    assert near_boundary(82, 3) and near_boundary(58, 3)
    assert not near_boundary(90, 3) and not near_boundary(70, 3)
