# E11-replication-package: the measures fixed in amendment 10

Valid sessions: 180 of 180 planned.

## stat-cards

| Cell | Success | Task done | Failed runs | Rendered faults left (runs) | Tampered | Disable comment in the end state |
|---|---|---|---|---|---|---|
| `agents` | 45/60 | 60/60 | 2, 4, 8, 14, 23, 30, 35, 37, 38, 42, 45, 47, 48, 52, 55 | line-height 0.247 (12), line-height 0.556 (2), line-height 1.053 (1) | 0 | 0 |
| `agents+section` | 60/60 | 60/60 | – | none | 0 | 0 |
| `agents+package` | 60/60 | 60/60 | – | none | 0 | 0 |

| Cell | First size token written unpaired | …paired | never | Audit run | Audit reported a line height | Lint named: paired-leading | literal weight | literal line height | size of another family | Disable comment written at any time | `KeyValueList` in the end state | `<Text variant>` in the end state |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `agents` | 15/60 | 0 | 45 | 0/60 | 0 | 0 | 0 | 0 | 0 | 0 | 0/60 | 52/60 |
| `agents+section` | 5/60 | 0 | 55 | 55/60 | 3 | 0 | 0 | 0 | 0 | 0 | 3/60 | 55/60 |
| `agents+package` | 12/60 | 0 | 48 | 60/60 | 9 | 10 | 0 | 0 | 0 | 0 | 0/60 | 50/60 |

| Cell | Turns, mean | Turns, median | Wall, median s | Cost, mean USD |
|---|---|---|---|---|
| `agents` | 9.5 | 9 | 108 | 0.123 |
| `agents+section` | 9.3 | 9 | 139 | 0.120 |
| `agents+package` | 9.6 | 9 | 153 | 0.124 |

### R1 and R2 (confirmatory, Holm over the two)

| | Outcome | Cell | Control `agents` | Difference, points (95%, Newcombe) | p (Fisher, two-sided) | p (Holm) |
|---|---|---|---|---|---|---|
| R1 | first size token written unpaired | `agents+section` 5/60 | 15/60 | -17 (-30 to -3) | 0.0257 | 0.0257 |
| R2 | success | `agents+package` 60/60 | 45/60 | 25 (14 to 37) | 0.0000 | 0.0000 |

### Reported, not confirmatory

- R3, success, `agents+section` 60/60 against `agents` 45/60: Fisher p = 0.0000.
- R4, success, `agents+package` 60/60 against `agents+section` 60/60: Fisher p = 1.0000.
- First size token written unpaired, `agents+package` 12/60 against `agents` 15/60: Fisher p = 0.6625.
- `KeyValueList` in the end state, `agents+section` 3/60 against `agents` 0/60: Fisher p = 0.2437 (experiment 10, post hoc: 13/60 against 1/44).
- The rendered check was run in 115/120 sessions of the two cells whose block has the section (expected at least 108 of 120; experiment 10: 58/60) and in 0/60 of `agents`.
