# EV Battery Classification (RE:VOLT)

Grade used electric vehicle (EV) batteries for reuse or recycling. Our first case is
an LFP pack from a Sajha Yatayat electric bus, Nepal. Other EVs are not yet validated.

| Grade | Rule | Use |
|---|---|---|
| A | SOH >= 80% | Vehicle-grade |
| B | 60% <= SOH < 80% | Second life: solar storage, backup, storage at hydro plants |
| C | SOH < 60%, or damaged | Recycling |
| HOLD | Alarms, cell spread > 30 mV, or no SOH | Inspect before grading |

The 60% and 30 mV limits are starting assumptions, not standards.

## Quick start

    pip install -r requirements.txt
    python src/analyze.py
    pytest

Once capacity-test results are in `data/labels.csv`:

    python src/train.py                  # evaluates, then saves the model
    python src/predict.py modules.csv    # predicts SOH and grades A/B/C

`modules.csv` uses the columns of `data/labels_template.csv` (capacity columns not needed),
plus an optional `damage` column (yes/no).

## Data
- `cell_voltages.csv`, `temperatures.csv`: 3 snapshots of BSU 1 (32 cells each), transcribed by hand from BMS screenshots. A duplicate screenshot and empty slots were removed.
- `snapshots.csv`: pack-level readings.
- `sajha_form.csv`: Sajha's handwritten answers.
- `reference/`: manual for a **different** bus model (105 kWh). Do not use it for these packs.

## Limits
- This data **cannot train a model**: it has no capacity-tested labels and no degraded batteries.
- Resting LFP voltage says little about SOH because the curve is very flat.
- The reported 98.8% SOH is unverified.
- Vehicle IDs are unknown.
- Snapshots S1 and S3 show an 88 mV cell spread across the pack, so both are HOLD.

See [the model plan](docs/model_plan.md).

## Website
`web/` holds the site: `index.html` (3D story), `about.html`, `method.html`, `data.html` (charts), `css/`, `js/`.

    python web/build_data.py          # rebuild data, about and method pages
    python -m http.server -d web      # open http://localhost:8000
