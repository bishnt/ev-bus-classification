---
name: battery-grading
description: Rules and workflow for grading used EV batteries into A/B/C/HOLD in this repository. Use for any work on SOH models, grading thresholds, BMS snapshots, pulse-test data, Sajha Yatayat data, training, evaluation or prediction, even for a small change.
---

# Battery grading

Read `docs/model_plan.md` first; it holds the goal and the step list.

## Grading rules
- A: SOH >= 80%. B: 60-80%. C: below 60% or damaged. HOLD: inspect first.
- Thresholds live only in `src/classify.py`. Do not copy them elsewhere in code.
- The model predicts SOH; `classify.grade` decides the letter.
- Safety rules override the model. Never loosen one to improve a score.
- Every prediction path applies the same rules, including HOLD near a grade limit.

## Data rules
- Sajha snapshots have no capacity-test labels. Do not train on them or treat the
  reported 98.8% SOH as ground truth.
- `data/reference/` describes a different bus. Do not use it for Sajha packs.
- PulseBat is downloaded to `data/external/` (not committed). Keep the commit pinned.
- A transcribed or inferred value must be marked as such. Never fill gaps by guessing.
- Import records count vehicles, not retired batteries. Never present them as
  available supply, and never use them to train the grading model.
- Rebuild `data/nepal_ev_imports.csv` with `python src/import_data.py Data.xlsx`;
  do not edit it by hand.
- This repository is public. Do not commit tokens, personal details, unpublished
  research, the cohort model workbook, model specification sheets or proposal documents.

## Evaluation rules
- Group every split by cell or pack. A random row split leaks and inflates scores.
- Always report the mean baseline, MAE, grade counts, and lower-grade-predicted-higher errors.
- Add new model types to the candidates so nested CV chooses among them. Do not pick
  a winner by comparing scores on the outer test folds.
- A PulseBat score is not a Sajha score. Say so wherever a result is quoted.

## Workflow
- Make small commits, one change each, and push after each.
- Run `pytest` before every commit.
- Commands: `python src/analyze.py`, `python src/fetch_data.py`,
  `python src/pulse_train.py`, `python src/pulse_predict.py file.csv`,
  `python src/import_data.py Data.xlsx`.
