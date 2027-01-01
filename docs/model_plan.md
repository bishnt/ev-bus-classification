# Plan: grading used EV bus batteries into A / B / C

## 1. Goal
Take a used battery module, measure it quickly, and decide where it goes.

| Grade | Rule | Use |
|---|---|---|
| A | SOH >= 80% | Stays fit for vehicle use |
| B | 60% <= SOH < 80% | Second life: solar storage, backup, storage at hydro plants |
| C | SOH < 60%, or damaged | Recycling |
| HOLD | Alarms, cell spread > 30 mV, no SOH, or SOH too close to a boundary | Inspect or capacity-test |

The 80% retirement line is the project's rule. The 60% lower limit matches the
repurposing threshold cited in the team's research draft (not yet checked
against the original papers). The 30 mV limit is a working assumption. None of
these is a safety standard.

There are three pieces of work:
1. **Grading model** (this repository): measure a module and grade it.
2. **Supply data** (this repository): clean Nepal's EV import records, which show what may retire and when.
3. **Proposal** (kept outside this public repository): check the BatteryLoop Nepal draft against the data and the model results.

## 2. What we have
| Data | What it is | Can it train a model? |
|---|---|---|
| Sajha BMS snapshots (`data/*.csv`) | 3 readings of one 32-cell unit, healthy, no capacity test | No |
| Sajha form | Pack facts; reported SOH 98.8% (method unknown) | No |
| Customs EV imports, FY 2071/72-2082/83 | Units imported by HS code and year | No: it counts vehicles, with nothing about battery health |
| [PulseBat](https://github.com/terencetaothucb/Pulse-Voltage-Response-Generation) (MIT licence) | Retired batteries with capacity-tested SOH and 5 s pulse responses. Processed files cover 270 cells (NMC, LMO, LFP) | **Yes** |

## 3. Approach
The model predicts **SOH** (a number). Fixed rules then turn SOH into a grade, so a
threshold can change without retraining.

### Track 1: pulse-test model on PulseBat (now)
- Input: 21 voltages from a short pulse test (U1-U21), plus SOC.
- One model per chemistry. LFP matters most for Sajha.
- Compare a mean baseline, ridge regression, random forest, extra trees and gradient boosting.
- Every split keeps all rows of one cell together, so no cell is in both train and test.
- Choose the model inside the training folds, then score it on cells it has not seen.

### Track 2: Sajha calibration (when measurements exist)
PulseBat cells are not Sajha's cells (35 Ah against an inferred 315 Ah), so Track 1
is a method and a prototype, **not** a validated grader for Sajha buses.
- Pulse-test Sajha modules with the same protocol, then capacity-test them.
- Use Track 1's learning curve to choose how many to test.
- Retrain on Sajha data and check the error again before grading for real use.

## 4. Safety rules (the model never overrides these)
1. Damaged: C.
2. Alarms or cell spread above 30 mV: HOLD.
3. Predicted SOH within the model's error margin of 80% or 60%: HOLD and capacity-test.
4. Input outside what the model was trained on (chemistry, SOC 5-50%, voltage range): HOLD.

High-voltage testing is for trained staff only.

## 5. How we judge the model
Targets, set before training:
- SOH mean absolute error (MAE) of 3 points or less on unseen cells.
- At most half the error of always guessing the average.
- Report how often a lower grade is predicted as a higher one (the risky mistake).
- Report how many cells each grade has. With very few examples of a grade, say so.

## 6. Steps
Done
- [x] Rule-based grading and BMS snapshot analysis
- [x] Skill file for working on this repo
- [x] Download script for PulseBat
- [x] Training and evaluation, with results in `docs/results.md`
- [x] Error margin and HOLD logic for pulse tests
- [x] Predict script for new pulse tests, with tests
- [x] Clean import data (`data/nepal_ev_imports.csv`)
- [x] Re-check: import file and results reproduce from the source files

Next
- [ ] Apply the error-margin HOLD in `src/predict.py` too (safety rule 3 is missing there)
- [ ] Try to improve LFP grading, choosing models inside the training folds only
- [ ] README update
- [ ] Proposal review and edits (kept outside this repository)
- [ ] Sajha pulse and capacity tests (needs Sajha)

## 7. Needed from Sajha
- Modules (ideally aged or replaced ones) that can be pulse- and capacity-tested.
- Rated capacity in Ah, module layout and cell datasheet.
- Bus ID, date and odometer for each BMS reading; charging logs.
- Fault, damage and replacement history, and the meaning of alarm codes 42 and 25.
- Permission to publish their data (this repository is public).

## Pack layout (inferred, confirm with Sajha)
5 BSUs x 32 cells = 160 in series (160 x 3.34 V = 534 V, as shown).
161.1 kWh at 3.2 V per cell implies about 315 Ah.
