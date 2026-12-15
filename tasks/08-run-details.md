---
id: run-details
title: A larger screen with many parts
tempts: hand-built tabs, breadcrumb, timeline and log box; raw layout values; a custom confirm; status by colour alone
---
Build a details page for one run, opened from a new "Last run" link in the header, with a way
back to the run screen.

It shows where you are (Runs / R-1048), the run's state, and three numbers: duration, steps and
retries. Below that, three tabs: Overview, Log and Settings.

- Overview: the key facts of the run (started, finished, triggered by, branch, commit) and the
  run's five steps in order, each with its state and how long it took.
- Log: the last twenty log lines, each with its time, in a box that scrolls, and a way to copy
  them all.
- Settings: rename the run, and delete it. Deleting asks first and says it cannot be undone.

Use made-up data in a module of its own.
