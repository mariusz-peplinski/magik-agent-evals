# magik-agent-evals

Experiments on one question: which parts of a project's set-up make a coding agent build with
the [Magik design system](https://github.com/mariusz-peplinski/magik-design-system) instead of
around it, and what does each part cost?

The results: [the full report](https://cyrkumfleks.pl/en/reports/coding-agent-design-system/) and a shorter
[article](https://cyrkumfleks.pl/en/articles/coding-agents-design-system/) ([po polsku](https://cyrkumfleks.pl/artykuly/agenci-ai-design-system/)). Their sources and the tools that build them
are in `report/`.

- `PROTOCOL.md`: the question, the variants, the outcomes and the analysis plan, written before
  the first scored session. Changes are appended as dated amendments.
- `JOURNAL.md`: the lab notebook, in order of time: what was run, what was seen, what was decided.
- `LEDGER.csv`: one line per agent session, whatever it was for: the 780 sessions of the study and
  22 probe sessions of the day after (rows 781 to 802, entered by hand with one time). `costUsd`
  is the API-equivalent cost that the command-line client reports at list prices; the sessions ran
  on a flat-rate subscription. `fiveHour` and `sevenDay` are the shares of that subscription's
  usage windows in use, as the session reported them.
- `subject/`: the project the agent works in (a frozen copy of `magik-starter`).
- `variants.json`, `tasks/`: what is varied and what is asked.
- `harness/`: `run.mjs` runs an experiment; `lib/score.mjs` scores a run; `accept/` holds the
  acceptance checks; `analyze.mjs` builds the tables.
- `experiments/<id>/`: `plan.json`, `runs/<run>/` (event stream, final sources, diff, reports,
  `result.json`), and the analysis.

```sh
npm install && (cd subject && npm install)
node harness/run.mjs experiments/X0-pipeline --agent "node harness/fake/noop.mjs"   # no API
node harness/run.mjs experiments/E1-where-knowledge-lives --dry-run
node harness/analyze.mjs experiments/E1-where-knowledge-lives
```

## Redaction

The files here are a copy of the working repository, built by `harness/redact-for-publication.mjs`.
What names the machine and the account the sessions ran on is replaced by fixed markers. A value
always gets the same marker, so references between the events of a session still match.

| Marker | Stands for |
| --- | --- |
| `<WORKDIR>` | the temporary folder the session of that run worked in |
| `<TMP>` | the temporary directory of the operating system |
| `<REPO>` | the folder of this repository |
| `<HOME>`, `<USER>` | the home directory and the name of the system user |
| `<UUID-…>` | an identifier of a session, an event or a hook |
| `req_<…>`, `msg_<…>`, `toolu_<…>` | an identifier of a request, a message or a tool call |
| `cc-msg-<…>` | the name of the local socket of a session |
| `<SIGNATURE>` | the encrypted signature of a thinking block |
| `<CREDENTIAL-EXPIRY>` | the time the login of the command-line client expires |
| `<BUNDLED-SKILL-TEXT: n characters>` | the text of a file of a skill bundled with the command-line client, which a session loaded or read |

The twelve characters inside `<…>` are the start of a SHA-256 hash computed from the original value.

## History

The history of this repository starts at its publication. `HISTORY.md` lists the commits of
the working repository with their times and subjects. The `harnessCommit` of a run's
`result.json` is a hash from that list. Its `baseline` is the commit of the run's own working
copy, made before the agent started, and exists nowhere else. The other hashes in the journal
and the findings are commits of the design system and of the starter project.

## Licence

The code is under the MIT licence, see `LICENSE`: `harness/`, `subject/`, `controls/`,
`overlays/`, `report/tools/`, and the scripts and package sources an experiment keeps beside its
`plan.json`.
The protocol, the journal, the findings, the ledger, the tasks and everything under
`experiments/*/runs/`, with the analyses built from it, and the texts, figures and screenshots of
`report/`, are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The records of a session quote what the agent read and ran: files of npm packages, output of
tools, text produced by the models. Material of that kind that comes from someone else keeps
its own terms, and the two licences above do not cover it.
