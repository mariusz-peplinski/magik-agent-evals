# The report and the article

The sources of the two texts about the study in this repository, and the tools that build them.

- `paper/paper.src.md`: the full report, published at
  <https://cyrkumfleks.pl/en/reports/coding-agent-design-system/>.
- `article/index.src.md` and `article/index.en.src.md`: a shorter article, in Polish and in English,
  published at <https://cyrkumfleks.pl/artykuly/agenci-ai-design-system/> and
  <https://cyrkumfleks.pl/en/articles/coding-agents-design-system/>.
- `data/numbers.json`: every count of sessions that the texts and the figures use, each with what it
  counts, its status (a planned test, a description, or counted after the fact) and the experiment
  it comes from. The figures take their numbers from this file by key.
- `shots/`: screenshots of pages that agent sessions left behind, in the dark and the light theme.
- `tools/`: the build and the checks.

A figure in a source is a fenced block named `chart` with one line of JSON: `runs` (a square per
session), `matrix`, `bars`, `stats`, `flow`, `shots` or `prompt`. `tools/figures.css` styles them
with tokens of the Magik design system.

```sh
cd report
npm install
node tools/build.mjs <a checkout of magik-design-system at v0.6.1>   # paper/paper.html, previews of the article
node tools/check-numbers.mjs      # every "n of N" in the texts is in data/numbers.json
node tools/recount.mjs ..         # the cells of the experiments, counted again from results.csv
node tools/shots.mjs .. <work dir>                                    # the screenshots again, from the kept end states
node tools/figshots.mjs .. paper/paper.html <out dir> 1100 dark       # a picture of every figure, to look at
```

`shots.mjs`, `figshots.mjs` and `readcopy.mjs` use the Playwright that `npm install` in the
repository root provides.

The texts, the figures and the screenshots are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); the tools are under the MIT licence
(`LICENSE` in the repository root).
