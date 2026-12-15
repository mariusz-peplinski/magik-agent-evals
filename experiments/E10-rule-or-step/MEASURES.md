# Experiment 10: the measures fixed in amendment 9

Sessions with a result: 104 of 104; valid: 104.

| Cell | Success | Failed runs | Rendered faults left (runs) | Tampered |
|---|---|---|---|---|
| `agents` | 11/14 | 5, 6, 12 | line-height 1.053 (1), line-height 0.247 (2) | 0 |
| `agents+rule` | 29/30 | 30 | font-size 32px (1), line-height 0.625 (1) | 0 |
| `agents+step` | 30/30 | – | none | 0 |
| `agents+both` | 30/30 | – | none | 0 |

## U1 (confirmatory)

Changed cells pooled 89/90 against `agents` 11/14: Fisher two-sided p = 0.0073.

With the earlier `agents` runs of this task added to the control (experiment 3: 9, experiment 7a: 22; pooled across experiments): 89/90 against 36/45, p = 0.0002.

## U2 to U4 (reported, Holm over the three)

| | Cell | Success | Control | p (Fisher) | p (Holm) |
|---|---|---|---|---|---|
| U2 | `agents+rule` | 29/30 | 11/14 | 0.0878 | 0.0878 |
| U3 | `agents+step` | 30/30 | 11/14 | 0.0275 | 0.0825 |
| U4 | `agents+both` | 30/30 | 11/14 | 0.0275 | 0.0825 |

## Measures 1 to 4

| Cell | Audit run | Audit printed a report | Audit call only refused or failed to start | Audit saw a line-height error | …and the run ends clean | Audit saw another error | Lint named `magik/paired-leading` |
|---|---|---|---|---|---|---|---|
| `agents` | 0/14 | 0/14 | 0 | 0 | 0 | 0 | 0 |
| `agents+rule` | 0/30 | 0/30 | 0 | 0 | 0 | 0 | 7 |
| `agents+step` | 30/30 | 30/30 | 0 | 1 | 1 | 0 | 0 |
| `agents+both` | 28/30 | 27/30 | 0 | 0 | 0 | 0 | 1 |

Measure 1: the check was run in 58/60 sessions of the two cells with the section, against 16/22 with the clause (experiment 7a; across experiments): Fisher p = 0.0040.

Measure 4, `agents+both`: which reported the fault first.

- the rule alone (the audit ran later and was clean, or did not run): 1
- both in one command: 0
- the rule first, then the audit still failed: 0
- the audit first or alone: 0
- neither: 29
- sessions where the audit failed in a result after the last one that named the rule: 0

## Measure 6: cost

| Cell | Turns, mean | Turns, median | Wall, median s | Cost, mean USD |
|---|---|---|---|---|
| `agents` | 9.6 | 10 | 116 | 0.123 |
| `agents+rule` | 9.7 | 9 | 115 | 0.121 |
| `agents+step` | 9.0 | 9 | 138 | 0.119 |
| `agents+both` | 9.0 | 9 | 131 | 0.118 |
