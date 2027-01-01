from predict import decide


def test_near_a_limit_is_held():
    assert decide(80.5, 3.0, False, 5)[0] == "HOLD"
    assert decide(59.0, 3.0, False, 5)[0] == "HOLD"
    assert decide(90.0, 3.0, False, 5)[0] == "A"
    assert decide(70.0, 3.0, False, 5)[0] == "B"


def test_damage_and_missing_inputs():
    assert decide(None, 3.0, True, float("nan"))[0] == "C"
    assert decide(None, 3.0, False, 5)[0] == "HOLD"
    assert decide(90.0, 3.0, False, float("nan"))[0] == "HOLD"
