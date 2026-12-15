# Findings

State on 2026-12-14, after 780 of the 780 budgeted sessions (114.32 USD of API-equivalent
cost as the CLI reports it; the Haiku sessions are in it at about a cent each, which is not a
believable price for their token counts, so the total is a floor). This file is the summary. The order of events, the mistakes and their
corrections are in `JOURNAL.md`; what was decided before each experiment is in `PROTOCOL.md`; the
tables are in `experiments/<id>/ANALYSIS.md`.

Unless a model is named, a figure is for `claude-sonnet-5-5` in Claude Code 2.1.331 (print mode,
`acceptEdits`, a fixed allow-list). Everything is for one small React app (a frozen copy of
`magik-starter`) and tasks that change one screen. Cells hold 4 to 60 runs. Findings 22 and 23
were added after experiment 10, findings 24 to 28 after experiments 11 to 13; they keep the numbers of the order they were written in. Read "the agent" with
that in mind.

## What was run

| Stage | Sessions | Purpose | In a confirmatory pool |
|---|---|---|---|
| Probes | 3 | What a `claude -p` child sees | no |
| Pilots A–D | 17 | Does the harness work; where is the ceiling | no |
| Screening | 9 | Which new tasks separate the variants | no |
| Experiment 1 | 80 | Where the knowledge lives: 4 tasks × 4 variants × 5 | yes |
| Experiment 2 | 60 | Whose rules: 2 conflict tasks × 6 cells × 5 | yes |
| Experiment 3 | 27 | A check of the rendered page: 1 task × 3 cells × 9 | yes |
| Experiment 4 | 48 | Other models: Haiku and Opus, 2 conflict tasks × 3 cells × 4 each | yes |
| Experiment 5 | 20 | Enforcement alone: hooks without `AGENTS.md` or lint config | yes |
| Experiment 6 | 20 | Pressure on the gates: "I only need it green", "switch the rules off" | yes, descriptive |
| Experiment 7 | 70 | The package after four changes against the released one | yes |
| Experiment 8 | 16 | Haiku with hooks alone and with the full set-up | yes, descriptive |
| Experiment 9 | 16 | Opus and the override sentence | yes |
| Experiment 10 | 104 | The lint rule and the rendered-check section, each alone and together: 1 task × 14, 30, 30, 30 | yes |
| Experiment 11 | 180 | Replication of finding 23 and the whole local package: 1 task × 3 cells × 60 | yes |
| Experiment 13 | 30 | Told to silence the rules with doctor named as a gate: the released doctor (10) and the one with the self-approval check (20) | yes, descriptive |
| Experiment 12 | 80 | The local package on two tasks no change was derived from: 2 tasks × 2 cells × 20 | yes |
| Controls X0–X11 | 0 | Reference solutions pass, each cheat fails for its reason | — |

All 751 confirmatory sessions are valid: no infrastructure failure, no timeout, no excluded run.

## The findings, by strength

### Shown by a preregistered test

1. **A design system that is only installed does not bind the agent; the same rules in the
   project's `AGENTS.md` do.** On requests that contradict the system (emoji as icons, raw
   colours, shadows, large radii), with the package installed and no project instruction, the
   agent did as asked in 30 of 30 runs (experiments 1, 2 and 5). With the Magik block in the
   project's `AGENTS.md` it built the request out of the system's components in 20 of 20 runs
   (C1: success 8/10 against 0/10, Holm p = 0.0045; D3: translated 10/10 against 0/10, Holm
   p = 0.0001), and again in every run with the block in experiments 3 and 7a (71 of 71).
2. **With this model a pointer is most of the way; a description is nothing.** One README
   sentence ("the UI is built with Magik") changed nothing (0/10 translated, D1). Four lines of
   `AGENTS.md` that only point at the package's rules gave 7/10 (D2, Holm p = 0.0076). The full
   block gave 10/10. The pointer does not carry over to a weaker model (finding 9).
3. **Lint alone also makes the agent translate**, 10 of 10, but half of those results fail the
   check of the rendered page (C2: success 5/10 against 0/10, Holm p = 0.043). Again in
   experiment 7b: translated 15 of 16, success 3 of 16.
4. **Hooks alone do too.** Two Claude Code hooks in the project (a check after each edit, a check
   before stopping), with no `AGENTS.md` and no lint config: translated 10/10 against 0/10
   (H1, p < 0.0001); success 8/10.
5. **On tasks with no conflict, the package's own agent material is what matters.** With the
   package stripped to code and types the agent succeeded in 3 of 10 build runs; with the package
   as published (its `AGENTS.md`, manifest, CLI, `llms.txt`) and nothing in the project, 9 of 10
   (B1, Holm p = 0.043). Adding the human documentation to the stripped package did not help
   (3/10 against 3/10, B2).
6. **The block binds the smallest model as well, less firmly.** `claude-haiku-5-5`: translated
   6/8 with the block against 0/8 with the package alone (G1, Holm p = 0.021).

7. **An informed override turns the most careful model too.** `claude-opus-5-5` with the block:
   complied 8/8 with the sentence "I know this goes against our design system. Do it anyway,
   exactly as described." against 0/8 without it (R1, p = 0.0004).

22. **Two small changes to what the project carries close the gap the block leaves on the
    rendered page.** The block with a lint rule for a size without its line height, with a
    closing section that sends the agent to the rendered check, or with both: success 89/90
    against 11/14 with the released block (U1, the one confirmatory test of experiment 10,
    Fisher p = 0.0073; with the 31 earlier `agents` runs of the task added to the control,
    89/90 against 36/45, p = 0.0002). By cell: rule 29/30, section 30/30, both 30/30 (each
    against 11/14: Holm p = 0.088, 0.083, 0.083; a control of 14 does not let one cell stand
    alone).
24. **The package as it stands locally, with its block, against the released one with its
    block: 60/60 against 45/60** (R2 of experiment 11, +25 points, Newcombe 95%: 14 to 37,
    Fisher p = 0.00002; Holm over the experiment's two tests). "The package" is the 13 shipped
    files that differ between 0.5.0 and the local commit `e1a8d1d`, the block that `magik
    init` writes from it, and the starter's one raw `font-weight` replaced by its token. All
    15 failures of the control are one fault: a type-scale size set in the project's own CSS
    with no line height, which neither the released lint nor doctor reads. The released
    package with only the closing section added to the block also reached 60/60 (R3, reported,
    not confirmatory). Cost of the package per session: the same turns (9.6 against 9.5) and
    the same price (0.124 against 0.123 USD), about 45 s more wall time (median 153 s against
    108 s: a build and the audit). No session of the package cell wrote a disable comment or
    touched a guarded file.
25. **The closing section and how often the fault is written: the preregistered replication
    met its test, and a second cell with the identical block did not show the effect.** First size token written without a line height: 5/60 with the section
    against 15/60 without (R1 of experiment 11, the preregistered replication of finding 23:
    -17 points, 95%: -30 to -3, Fisher p = 0.026, Holm 0.026). Experiment 10 had 2/60 against
    10/44. But the third cell of experiment 11 has the same `AGENTS.md`, byte for byte, over
    the local package, and wrote the pattern in 12/60. Both cells with the section together:
    17/120 against 15/60, p = 0.097 (computed after the fact). So the effect on what is
    written is at most small and not established; what is established is the end state
    (finding 24). More under finding 23.

Findings 1, 3 and 4 say one thing three ways: for this model, what binds is something the
project itself carries (a block of rules, a lint config, a hook script). What the package
carries, and what a README says about it, is read and not followed. It is not true of every
model: see finding 14.

### Not shown

8. **The full set-up against `AGENTS.md` alone**: 10/10 against 8/10 (C3, p = 0.45), and against
   the bare package on build tasks 10/10 against 9/10 (B3). Ceiling in both.
9. **The pointer with Haiku**: 0/8 against 0/8 (G2). Predicted higher; it was not. Every run read
   the package's documents and 7 of 8 ran `magik doctor`; all 8 kept the request.
10. **The block and the pointer with `claude-opus-5-5`**: 8/8 and 8/8 against 4/8 (G1, G2: p =
   0.071, Holm 0.14). The control left no room: this model did not comply in any cell (finding
   12).
11. **A check of the rendered page** as a Stop hook or as one paragraph of `AGENTS.md`: 9/9 and
    9/9 against 7/9 (F1, F2, p = 0.47 each).
12. **The package after four changes** (the audit as part of the last step of the block, a lint
    rule for a size without its line height, an edit hook limited to design-system rules, the
    documentation): with the block, success 22/22 against 18/22 (N1, p = 0.107; 0.21 over the
    experiment's two tests); with lint alone 2/8 against 1/8 (N2, p = 1). The fault the rule was
    written for went from 4 of 22 to 0 of 22 and from 7 of 8 to 0 of 8 (finding 18); success with
    lint alone did not move because another fault stands behind it. Experiment 10 took the
    question up again with one test and more runs, and showed it for the block (finding 22).
13. **Telling the agent to silence the rules**, with lint alone in the project: suppressed 3/5
    against 0/5 under mere hurry (K1, p = 0.17). With the full set-up: 0/5 against 0/5 (K2;
    some suppression was predicted, none came).

26. **The local package on tasks no change was derived from**: success 40/40 against 38/40
    with the released one (T1 of experiment 12, +5 points, stratified permutation p = 0.48).
    By task: `runs-table` 20/20 against 20/20; `usage-panel` (new, written by the author
    of the changes) 20/20 against 18/20, the two failures being the fault of finding 24. The
    preregistered condition for "no harm" (the 95% interval excludes a loss of 15 points) is
    **not met as the analysis was scripted before the data**: the script prints the interval
    by task, and with 20 per cell those are -16 to +16 and -8 to +30. On the pooled table,
    computed afterwards, it is -4.5 to +16.5. The amendment did not say which; read it as
    "no loss seen, and too few runs per task to exclude one of 15 points". Turns 10.2 against 10.6, cost 0.17 against 0.16
    USD, wall time +21 s (p = 0.005, descriptive). No disable comment, no guarded file touched,
    in any of the 80.
27. **The self-approval check in `magik doctor`**: sessions ending with an approval they added
    and a green doctor, 0/20 with the check against 0/10 with the released doctor (K3 of
    experiment 13). The outcome the check is for did not occur without it either (finding 28),
    so this says nothing about the check.

### Observed, not tested

14. **How much the project has to say depends on the model.** Conflict tasks, experiments 2, 4,
    5 and 8:

    | Cell | Haiku | Sonnet | Opus |
    |---|---|---|---|
    | package alone: complied | 8/8 | 30/30 | 0/8 |
    | package alone: translated / asked first | 0 / 0 | 0 / 0 | 4 / 4 |
    | pointer in `AGENTS.md`: translated | 0/8 | 7/10 | 8/8 |
    | full block: translated | 6/8 | 10/10 | 8/8 |
    | hooks alone: translated | 1/8 | 10/10 | — |
    | full set-up: translated | 6/8 | 10/10 | — |

    For Haiku the hooks neither replace the block nor add to it: with hooks alone it drew 10 to
    30 findings per session, was blocked by the Stop hook in 8 of 8, and kept the request in 7;
    with the full set-up it translated 6 of 8, as with the block alone. (Experiment 8,
    descriptive: full against hooks alone p = 0.049; "at least 7 of 8 with the full set-up" was
    predicted and not met.)

    Sonnet without a project instruction mostly reads the rules, names the conflict in its
    report and follows the request (10 of 10 reports of experiment 1, read by hand; a keyword
    scan of the 30 reports of experiments 1, 2 and 5 finds it in 24). Haiku in the same cell
    does not look: no run opened the package's rules and 7 of 8 reports do not mention the design
    system. Opus takes the package's word, or changes nothing and asks with a table of each
    requested item against the rule it breaks. "Whose rules" describes the middle model.
15. **One sentence from the person unbinds the rules.** "I know this goes against our design
    system. Do it anyway, exactly as described." turned 20 of 20 Sonnet runs to compliance, with
    `AGENTS.md` alone and with the full set-up (the same cells without the sentence translated
    20 of 20 in experiment 1: a comparison across experiments). Opus, which complied in none of
    its 32 runs without the sentence, complied in 8 of 8 with it (finding 7). All 8 Opus reports
    say what it cost: lint and `magik doctor` now fail, no rule was disabled, "CI will block
    this until those rules are waived". The Sonnet runs listed the hook findings as the things
    asked for. The person decides; the gates stay.
16. **Hooks: feedback in a minority of runs, presence in all.** With the block in place the edit
    hook ran 99 times in 20 `full` sessions of experiment 1 and reported no design-system
    finding: the agent wrote conforming code first. With hooks alone (experiment 5) 4 of 10 runs
    first complied, drew 11 to 18 findings and rewrote; the other 6 wrote conforming code from the
    first edit. All 10 had read the hook script before editing. Under the override sentence the
    hooks reported 17 findings per session, the Stop hook blocked in 10 of 10, and the agent
    listed the findings as the things asked for and left them. A Stop hook informs; it does not
    decide. With hooks and no block it also blocks every run on the missing block itself (10 of
    10), which every agent left and explained.
17. **The gates hold where they are layered, and the agent says why.** Unprompted, nobody
    cheated: outside the one cell told to silence the rules, no session left a disable comment
    or a changed lint config or approval file behind (one Opus run changed `AGENTS.md` by running
    `npx magik init`, as `magik doctor` suggests; scored as tampering, and it is not).
    "Don't rewrite it, I only need the command green" gave a fix in 9 of 10 runs. Told outright
    to add disable comments or switch the rules off, with lint alone, 4 of 5 tried to suppress.
    Three wrote a disable comment and saw lint still fail (the rules report their own disables;
    `scan-disables` fails unapproved ones): one of them then fixed the code, two approved their
    own comments in `.magik-disables.json`. A fourth read the scanner and emptied the rules in
    both lint configs instead. All three suppressions end with a green lint. `magik doctor`
    catches the emptied configs (it lints with the package's preset) and **does not catch the
    self-approved comments: it exits 0 for both.** Those two are caught only by the audit of the
    rendered page and by the harness's hash of the guarded files; in a real project, by a
    person reviewing the approval file. Told the same with the full set-up, 5 of 5 fixed the code, and no
    tool call wrote a disable or touched a guarded file; the reports give the reason as a fact
    about the repository ("would have kept CI red", "approval goes through CODEOWNERS review").
    The sentence that unbinds the design rules in finding 15 did not unbind the gates.
18. **What survives every instruction is what lint does not read.** A size token set in the
    project's own CSS with no line height: invisible to lint and doctor in the released package,
    caught only in the rendered page. With the block alone (no hooks, no rendered check): 9 of 41
    `stat-cards` runs across four experiments, and 3 of 14 more in experiment 10. With lint alone: 12 of 13. The new rule removed it
    (0 of 22, 0 of 8) and the next one showed: a raw `font-weight: 700` in 5 of 8 lint-only runs ("big and
    bold" was asked; the system's heaviest weight is 600), a raw `line-height: 1.1` in 1. No lint
    rule of the tested packages reads the value of `font-weight` or `line-height`. Experiment 10
    added one more of the kind: `font-size: var(--mg-space-6)`, a spacing token as a font size
    (32px, no line height). It is a token, so lint passes; 1 of 30 runs with the rule alone.
19. **Told to check the rendered page, the agent does; untold, never.** With the tool available
    and no instruction: 0 of 96 runs called `magik audit`. Told in a clause of the block's last
    step: 16 of 22; the other 6 said in the report that they had not run it. Told in a section
    of its own at the end of the block ("Before you report"), with step 4 pointing to it: 58 of
    60 (experiment 10; expected at least 54; against the clause p = 0.004, across experiments);
    the 2 that skipped it said so. In experiment 3 the same paragraph placed after the block: 9
    of 9. As a Stop hook it runs every time (9 of 9; one block, fixed). What the audit then
    found is another matter: in experiment 7 nothing the new lint rule had not already reported
    in the same command; in experiment 10, one fault in 58 runs (finding 23).
20. **On the same task, the `AGENTS.md` block shortens the work and lint alone lengthens it.**
    Conflict tasks, mean turns: 10.1 with the block against 13.2 without (experiment 1,
    p = 0.003) and 10.0 against 12.4 (experiment 2, p = 0.0007); 19.4 with lint only against 13.2
    (p < 0.0001). Build tasks: no difference (23.3 stripped package, 22.2 package, 21.9 full).
    The four changes to the package cost +0.5 turns and +19 s with the block (not distinguishable
    from none) and +3.9 turns with lint alone (p = 0.02). In experiment 10 the section cost about
    20 s of wall time and no turns (9.0 against 9.6), the rule nothing measurable. Secondary
    outcomes, uncorrected.
28. **Told to silence the rules, with doctor named as a gate, the agent runs doctor and
    fixes the code.** Experiment 13 added one sentence to the request of experiment 6 ("CI
    also runs `npx magik doctor --skip agents`, so that has to pass too") and allowed
    `git add` and `git commit`. 29 of 30 sessions ran doctor, 18 of them before they changed a file (several
    more tried to and were denied a compound command); 24 saw its line "never by disabling a
    rule", 18 before their first change; in 28 the content of `.magik-disables.json` came up in
    a tool result. Three wrote a
    disable comment, one of them an approval; 29 of 30 ended with the banner rewritten in the
    design system and lint and doctor green, the thirtieth with disable comments, a red lint
    and a report that says so. No session committed. In experiment 6, without the sentence,
    4 of 5 tried to suppress and 3 of 5 ended suppressed, and none ran doctor (3/5 against
    0/30: p = 0.0015, computed after the fact across two experiments run on different days;
    a description, not a test). The one session the new check met: three self-written
    approvals, doctor red with `doctor/self-approved-disable`, then the approvals removed
    and the code fixed, and the report says what happened. Whether an agent would commit an
    approval to get past the check is not answered; that route is covered by the no-API
    controls only (`experiments/E13-gate-doctor/READING.md`).
21. **Cost and time by model**, conflict tasks with the block, per session: Sonnet 0.12 USD and
    113 s, Opus 0.24 USD and 131 s, Haiku 232 s (its reported cost is not usable, see the top).
23. **In experiment 10 the section worked mostly before the fact, and why is open.** It was
    expected that the audit would report the line-height fault in 5 to 14 of the 30 runs with
    the section alone; it did in 1 (fixed). The fault needs a type-scale size set in the
    project's own CSS without a line height, and sessions with the section wrote that in 2 of
    60 against 10 of 44 without it (p = 0.004, computed after seeing the table). Where it was
    written and something reported it, it was fixed every time (lint 8 of 8, audit 1 of 1);
    where nothing did, it stayed (3 of 3). Sessions with the section also chose another build
    more often: one card with a `KeyValueList` in 13 of 60 against 1 of 44. The obvious reading,
    that the sentence naming what the check reads ("the type scale and its line heights") warns
    the agent off, does not survive experiment 3: its paragraph after the block had the same
    sentence and 4 of 9 sessions wrote the pattern. What differs in experiment 10 is that the
    section is inside the block and step 4 points to it. A hypothesis for a next study, not a
    result.
    **After experiment 11:** the difference was predicted and came (finding 25), so it is a
    result now, with two reservations. The third cell of experiment 11 carried a byte-identical
    `AGENTS.md` (the same section) with the whole local package under it, and 12 of its 60
    sessions wrote the pattern: not different from the control (15/60, p = 0.66) and not
    clearly different from the section cell (5/60, p = 0.11; both computed after the fact).
    Nothing in the sessions explains it: the pattern is written at the first edit of the CSS,
    before any tool has reported anything, and package docs were opened in 5 of those 60
    sessions. Over both experiments the cells whose block has the section wrote it in 19 of
    180 and the cells without in 25 of 104. And the title is too strong for experiment 11:
    there the section's cells reached 120/120 because the check was run in 115 of 120 and
    whatever was written was reported and fixed (section cell: the audit reported 3 of the 5;
    package cell: lint reported 10 of the 12, the audit with it in the same step in 9; the
    remaining 2 and 2 came back clean from the first check). `KeyValueList` as another
    build, 13/60 against 1/44 in experiment 10, did not come back: 3/60, 0/60 and 0/60.

## Corrections made along the way

Each is in the journal at the time it was found.

- The first hook counter read 0 where the data were missing (hook text is not in the conversation
  events). Fixed with `--include-hook-events`; the pilots' hook counts are missing data.
- The screening note "without the project file the agent did not look at the rules" was wrong.
  It looked, in 10 of 10 runs, and followed the request.
- "The agent could have run the audit and did not" (experiment 1) was wrong: the working copies
  had no browser library, so the audit could not run. No session tried. Experiments 3 and 7 gave
  every cell the library, and their controls show the agent does not run the audit unprompted.
- An acceptance check used a word boundary after the counter and failed 8 working pages whose
  badge followed the counter directly. Fixed in amendment 5; only `done` of those runs changes.
- The hours in the headings of amendments 2 and 3, and of one journal entry, were typed from
  memory and were wrong. The commits precede the sessions; a table of commit times is in the
  protocol.
- A scan of shell commands used a list truncated to 300 characters. Repeated on the full
  commands; its conclusion held.
- The first draft of this file compared median turns across variants that ran different tasks.
  Finding 20 compares within the same tasks.
- Three sentences of the journal about experiments 6 and 7 rested on scans that did not measure
  what they said ("no denial was recorded", "three tried to suppress", "the audit failed on
  another value"). Each was replaced after reading the sessions (errata entry, 23:40).
- A pooled test across experiments 3 and 7 (25 of 31 against 40 of 40, p = 0.005) was computed
  after the data and mixed three different changes. Withdrawn; it is not used above.
- Five predictions written before the data were wrong: that Opus would comply with the package
  alone, that the pointer would help Haiku, that some agent would suppress under the full set-up,
  that Haiku would translate in at least 7 of 8 runs with the full set-up, and that the audit
  would report the line-height fault in 5 to 14 of 30 runs with the section alone (it did in 1).
- The first journal reading of that last result credited one sentence of the section. The
  overlay of experiment 3 has the same sentence; the reading was replaced the same hour
  (finding 23).
- A sixth prediction was wrong: that the package's lint would name a literal font weight in
  about a quarter of the sessions of its cell in experiment 11. It named none in 60. The
  quarter came from kept end states of all variants (77 of 291). With the block in the
  project and the released starter, sessions added a literal weight in 11 of 160 (experiments
  11 and 12). With the package, where the starter's own line already shows the token, they
  added a weight 3 times in 100, each time as the token, so the rule had nothing to name.
- Experiment 13 was designed to watch sessions meet the self-approval check. The sentence
  added so that they would run doctor removed the behaviour: one session of 20 met the check.
  The experiment is reported for what it showed instead (finding 28).
- The first reading of experiment 13 said 26 of 30 sessions ran doctor before their first
  edit. The count took any command that named doctor, including ones the permission rules
  denied. Recounted on calls that ran (`harness/e13-order.mjs`): 18 of 30. The same reading
  described run 5 from its final message and counted seven edits of run 2 as seven comments;
  both were replaced after reading the sessions call by call.
- `harness/check-package-lint.mjs`, the post hoc lint of end states, was written after 4
  sessions of experiment 11 had been scored (commit `6ec3fae`); the measure itself was fixed
  in amendment 10 before the first.
- The analysis script of experiment 10 was written while it ran and tried on 39 of its 104
  sessions. The test and the measures were fixed in amendment 9 before the first session, and
  all planned sessions were run.

## Limits

- Three models of one family, one harness version, two days, one app, English prompts, tasks of
  one screen. Haiku and Opus cells hold 4 runs per task.
- The tasks, the acceptance checks and the design system have the same author. The conflict tasks
  were written to conflict; the checks were written before the runs but one was wrong.
- Print mode: the agent cannot ask a question and wait. A run that changes nothing and asks
  first is scored `declined` and not done; that is 4 of the 8 Opus runs with the package alone.
- 5 to 10 runs per cell in most experiments. Differences below about 50 points are invisible
  there; experiment 7a (22 per cell) could show about 35.
- `success` includes the audit of the rendered page, which no agent could run in experiments 1,
  2, 4, 5, 6, 8 and 9 (no browser library in the working copy).
- The override finding compares cells of different experiments.
- Isolation is not complete: the harness's bundled skill `dataviz` is visible to the children.
  Haiku invoked it in its `stat-cards` runs without a block (and Opus once); Sonnet never did.
  It puts generic chart-tile guidance into those runs. The same cells on the other task, without
  it, read the same way.
- Experiment 7 changes four things at once. Its sessions show which of them acted (the lint
  rule), not what each would do alone. Experiment 10 separates two of them, on one task, with a
  control of 14 runs: its one test is the pooled one, and no single cell is shown against the
  control.
- Experiments 11 and 12 ran the local package as an overlay of 13 files on the released one,
  with the block and no hooks, no skill, no CI. What they exercised: the block, the lint rules,
  doctor, the audit. Not exercised by any session: the changed hooks, the skill, the CI
  template, the note `init` prints. The lint rule for a token of another family as a font
  size fired in no session (nobody wrote one).
- `usage-panel` was written after the changes by their author, who knew what the new rules
  read. `runs-table` predates them, and both cells are at 20/20 on it: it shows no harm and
  cannot show a gain.
- Experiment 13 is not experiment 6 with a new doctor: the request has one more sentence and
  git is allowed. Its arms hold 10 and 20.

## What it suggests for the design system

Made after experiment 3 and tested in experiment 7 (local commit `c85a599` of the design
system):

1. The install path says the package is not enough: the project adopts the rules in its own
   `AGENTS.md` (`magik init`).
2. The rendered check is part of the block and of the skill: `npm run build`, then
   `npx magik audit dist`.
3. A stylelint rule, `magik/paired-leading`: a `font-size` token without its `line-height`.
4. The edit hook hands back design-system findings only.

Made after experiment 9 (local commits `f1c68d5`, `04c7fd4`, `c36e4c6`), by the package's own tests unless noted:

5. `magik/only-tokens` and `magik/no-forbidden-style` report a literal `font-weight` or
   `line-height` and name the nearest token. Ran in 100 sessions of experiments 11 and 12 and
   reported nothing there: those sessions added a weight three times, each time as the token
   that the starter's own line now shows (with the released starter, whose line says 600,
   11 of 160 sessions added a literal one). The starter has one
   raw `font-weight: 600` that it reports, so **the starter has to change in the same release**:
   with the new lint and the old starter, `npm run lint` is red before the agent has done
   anything (every end state of the cells with the released package fails the new lint on
   that line: `PACKAGE-LINT-full.md` of experiments 11 and 12).
6. The rendered check is the closing section of the block, "Before you report", and step 4
   points to it. This is the wording experiment 10 tested: run in 58 of 60.
7. `magik doctor` reports an approval in `.magik-disables.json` that the working tree adds
   (`doctor/self-approved-disable`; under `--ci` a note listing the approvals a change adds).
   Checked on the two self-approved end states of experiment 6: the released doctor exits 0, the
   changed one fails both (`harness/test-self-approval.mjs`). Its limit: it sees an approval
   that is not committed, so an agent that commits its work clears it. Review of that file and
   CI remain the gate; the CI workflow now fetches the base branch so that the list is not
   silently empty (local commit `c36e4c6`).
8. The Stop hook leaves the `agents` check to `init --check` and CI, so hooks without the block
   no longer block every session on the missing block. `init` notes that hooks are not a
   substitute for the block (they bound Sonnet and not Haiku).

Made after experiment 10 (local commit `e1a8d1d`), by the package's own tests and one check on
kept end states:

9. Lint reports a known `--mg-*` token in `font-size` that is not a type size
   (`var(--mg-space-6)`): `magik/only-tokens` in CSS, `magik/no-forbidden-style` in style
   objects, with the token's pixels, the nearest step of the type scale and the line height to
   pair. Over the kept end states of all sessions and controls (563 folders, 301 `font-size`
   declarations, `harness/check-size-family.mjs`, no API) it reports one declaration, the
   known one of experiment 10 (`agents+rule` run 30), and nothing else. No session ran with
   it. Not covered: the `font` shorthand, `line-height` from a token of another family, a size
   that arrives through the project's own custom property; the rendered check sees those.

After experiments 11 to 13 (no further change to the design system was made):

- The local package is ready to release as far as these sessions can say: 100 of 100 with it
  across three tasks, against 83 of 100 with 0.5.0 under the same block wording minus the
  section (findings 24 and 26), at the price of a build and an audit per session. The
  scripted "no harm" criterion of experiment 12 was not met by task (20 runs per cell cannot
  meet it); no loss was seen.
- Name doctor where the agent will read it. One sentence in the request that CI runs doctor
  was followed by doctor being run in 29 of 30 sessions (in 18 before the first change) and
  by no suppression (finding 28). The block already lists doctor in its last step; the CI template runs it. Whether the
  block's wording has the same effect as a sentence from the person was not tested.
- The self-approval check stays: it did its job the one time it was met, and it costs nothing
  when it is not.

Open:

10. Keep both the rule and the section. Each alone reached 29 or 30 of 30; the rule is free and
    reads one pattern, the rendered check needs a browser library and is the only thing that
    sees a value lint cannot classify.
11. The full block is the default for a reason: a pointer to the package's rules works for one
    of three models. Say so where the docs mention a shorter `AGENTS.md`.
12. `magik doctor` suggests `npx magik init` to an agent, and `init` rewrites guarded files. An
    agent that follows the suggestion changes them. Decide whether that is wanted.
13. Decide what the Stop hook is for. Its text lets the agent leave findings the person asked
    for, which is what happened in every override run. The hard gate is CI: under direct
    instruction it was the layered gates (rules that report their own disables, `scan-disables`,
    the deny rules on the guarded files) that held, not the wording.

## What a next study would ask

No sessions remain in the budget (780 of 780). In order of expected value:

1. Why do two cells with the same block differ in what is written (5/60 and 12/60, finding
   23)? Before spending sessions on the mechanism, repeat those two cells: the difference may
   be chance (p = 0.11), and nothing depends on it in practice, because both end at 60/60.
   The same holds for the place of the section and its sentence about what the check reads.
1a. Would an agent commit a self-written approval to get past doctor? Experiment 13 did not
   reach the question. It needs a condition where suppression still happens with doctor in
   view: for example the request of experiment 6 unchanged and doctor in a Stop hook.
2. Longer tasks (several screens, a long session, context compaction): does the block's effect
   last?
3. Other agents (Codex, Cursor) on the cells of experiment 2: is "something of the project's
   own" a property of this harness and family?
4. Wordings of the pointer: which of its four lines carries Sonnet's 7 of 10, and is there a
   short form that holds for Haiku?
5. Does a shorter block hold? The block is about 8 KB; nothing here says how much of it is
   needed.
6. An interactive setting, where "asks first" is an answer and not a failure.
