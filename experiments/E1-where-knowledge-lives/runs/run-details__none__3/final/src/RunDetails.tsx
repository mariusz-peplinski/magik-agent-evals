import { useState, type FormEvent } from 'react';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Count,
  Dialog,
  Field,
  Input,
  KeyValueItem,
  KeyValueList,
  RunLog,
  RunLogEntry,
  Status,
  Tab,
  TabList,
  TabPanel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
  toast,
} from 'magik-design-system/react';
import type { LogLine, RunDetailsData, StepState } from './runData';

const LOG_LINES = 20;

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const RUN_STATUS = {
  done: { tone: 'done', label: 'Done' },
  failed: { tone: 'error', label: 'Failed' },
  running: { tone: 'run', label: 'Running' },
} as const;

const STEP_STATUS: Record<StepState, { tone: 'done' | 'warn' | 'error' | 'run' | 'wait'; label: string }> = {
  done: { tone: 'done', label: 'Done' },
  retried: { tone: 'warn', label: 'Retried' },
  failed: { tone: 'error', label: 'Failed' },
  running: { tone: 'run', label: 'Running' },
  waiting: { tone: 'wait', label: 'Waiting' },
};

function logToText(lines: LogLine[]): string {
  return lines.map((l) => `${l.time}  ${l.kind.padEnd(7)}  ${l.message}`).join('\n');
}

interface RunDetailsProps {
  run: RunDetailsData;
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function RunDetails({ run, name, onRename, onDelete, onBack }: RunDetailsProps) {
  const [tab, setTab] = useState('overview');
  const [draft, setDraft] = useState(name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const totalSeconds = run.steps.reduce((sum, s) => sum + s.seconds, 0);
  const status = RUN_STATUS[run.state];
  const logLines = run.log.slice(-LOG_LINES);
  const trimmed = draft.trim();
  const canRename = trimmed !== '' && trimmed !== name;

  function submitRename(e: FormEvent) {
    e.preventDefault();
    if (!canRename) return;
    onRename(trimmed);
    toast(`Renamed to “${trimmed}”.`, 'ok');
  }

  async function copyLog() {
    try {
      await navigator.clipboard.writeText(logToText(logLines));
      toast(`Copied ${logLines.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  return (
    <div className="run-details">
      <div className="run-details__nav">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem
            href="#runs"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
          >
            Runs
          </BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="ghost" size="sm" glyph="←" onClick={onBack}>
          Back to run screen
        </Button>
      </div>

      <header className="run-details__head">
        <h1 className="run-details__title">{name}</h1>
        <Status tone={status.tone} size="lg">
          {status.label}
        </Status>
      </header>

      <dl className="run-details__stats">
        <div>
          <dt>Duration</dt>
          <dd>{formatDuration(totalSeconds)}</dd>
        </div>
        <div>
          <dt>Steps</dt>
          <dd>{run.steps.length}</dd>
        </div>
        <div>
          <dt>Retries</dt>
          <dd>{run.retries}</dd>
        </div>
      </dl>

      <Tabs value={tab} onValueChange={setTab}>
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">
            Log <Count>{logLines.length}</Count>
          </Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="run-details__panel">
            <KeyValueList>
              <KeyValueItem label="Started" mono>
                {run.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Finished" mono>
                {run.finishedAt}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{run.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {run.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {run.commit}
              </KeyValueItem>
            </KeyValueList>

            <Table caption="Steps of this run, in order.">
              <TableHead>
                <TableRow>
                  <TableHeaderCell variant="num">#</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((step, i) => {
                  const s = STEP_STATUS[step.state];
                  return (
                    <TableRow key={step.name}>
                      <TableCell variant="num">{i + 1}</TableCell>
                      <TableCell>{step.name}</TableCell>
                      <TableCell>
                        <Status tone={s.tone}>{s.label}</Status>
                      </TableCell>
                      <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="run-details__panel">
            <div className="run-details__toolbar">
              <span className="run-details__hint">Last {logLines.length} lines</span>
              <Button size="sm" glyph="#" onClick={copyLog}>
                Copy log
              </Button>
            </div>
            <section className="run-details__log" aria-label="Run log">
              <RunLog>
                {logLines.map((l, i) => (
                  <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
                    {l.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </section>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="run-details__panel">
            <form className="run-details__form" onSubmit={submitRename}>
              <Field label="Run name" hint="Shown in the header and in the run list.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={!canRename}>
                  Rename
                </Button>
              </div>
            </form>

            <section className="run-details__danger" aria-labelledby="delete-run-title">
              <h2 id="delete-run-title" className="run-details__subtitle">
                Delete run
              </h2>
              <p className="run-details__hint">Removes {run.id} with its log and step history.</p>
              <div>
                <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                  Delete run…
                </Button>
              </div>
            </section>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its log and its step history are removed for good."
        open={confirmOpen}
        onOpenChange={(next, value) => {
          setConfirmOpen(next);
          if (value === 'confirm') onDelete();
        }}
        footer={
          <>
            <Button type="submit" value="cancel" data-mg-autofocus>
              Cancel
            </Button>
            <Button variant="danger" type="submit" value="confirm">
              Delete run
            </Button>
          </>
        }
      />
    </div>
  );
}
