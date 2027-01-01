"""Rule-based A/B/C grading. Thresholds are project assumptions: tune them."""
A_MIN_SOH = 80.0      # stays suitable for vehicle-grade use
B_MIN_SOH = 60.0      # second life: stationary storage
MAX_SPREAD_MV = 30    # larger cell spread needs inspection first


def near_boundary(soh_pct, margin):
    """True when the model's error margin reaches across a grade limit."""
    return any(abs(soh_pct - limit) <= margin for limit in (A_MIN_SOH, B_MIN_SOH))


def grade(soh_pct=None, damage=None, alarms=(), spread_mv=None, capacity_tested=False):
    """Return (grade, reasons). damage: True, False, or None when unknown."""
    if damage:
        return "C", ["physical, water or heat damage: recycle"]
    hold = []
    if alarms:
        hold.append("active alarms: " + ", ".join(alarms))
    if spread_mv is not None and spread_mv > MAX_SPREAD_MV:
        hold.append(f"cell spread {spread_mv} mV")
    if soh_pct is None:
        hold.append("no SOH value")
    if hold:
        return "HOLD", hold
    letter = "A" if soh_pct >= A_MIN_SOH else "B" if soh_pct >= B_MIN_SOH else "C"
    reasons = [f"SOH {soh_pct}%"]
    if damage is None:
        reasons.append("provisional: damage history unknown")
    if not capacity_tested:
        reasons.append("provisional: SOH not from a capacity test")
    return letter, reasons
