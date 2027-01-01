# Model plan

## 1. Now: rules
Use `src/classify.py`. Mark results provisional until SOH is capacity-tested.

## 2. Collect data
Per snapshot: bus ID, date, odometer, all 5 BSUs, current, SOC.
Per bus over time:
- Charging logs (time, current, voltage, SOC, cell max/min) at 1-10 s intervals
- Readings near full charge and near 20% SOC, where cell differences show more
- Service start date, fault history, repairs, damage
- Meaning of alarm codes 42 and 25 (ask the BMS supplier)

## 3. Labels
Capacity-test modules (controlled full charge and discharge, trained staff,
high-voltage safety procedure). Record DC internal resistance too.
Fill `data/labels_template.csv` and save as `data/labels.csv`.

## 4. Model
Predict SOH (regression), then apply the grade rules, so thresholds can change
without retraining. Compare with a mean baseline and hold out whole packs
(`src/train.py`).

## 5. While labels are scarce
Prototype on public LFP ageing data, e.g. Severson et al. 2019 (MIT/Stanford/Toyota,
124 cells cycled to about 80% capacity). Those are small cells under fast charging,
so results will not transfer directly to bus packs, and will not cover the B/C range.

## Pack layout (inferred)
5 BSUs x 32 cells = 160 in series (160 x 3.34 V = 534 V, as shown).
161.1 kWh at 3.2 V per cell implies about 315 Ah. Confirm with Sajha.
