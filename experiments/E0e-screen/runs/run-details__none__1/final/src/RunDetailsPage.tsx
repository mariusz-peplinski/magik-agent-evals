import { useState } from 'react';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Dialog,
  Field,
  Input,
  KeyValueItem,
  KeyValueList,
  RunLog,
  RunLogEntry,
  SectionRule,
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
import { formatDuration, type RunDetails, type RunState, type StepState } from './runData';

const RUN_STATUS: Record<RunState, { tone: 'run' | 'done' | 'error'; word: string }> = {
  run: { tone: 'run', word: 'Running' },
  done: { tone: 'done', word: 'Done' },
  error: { tone: 'error', word: 'Failed' },
};

const STEP_STATUS: Record<StepState, { tone: 'done' | 'error' | 'stopped'; word: string }> = {
  done: { tone: 'done', word: 'Done' },
  error: { tone: 'error', word: 'Failed' },
  stopped: { tone: 'stopped', word: 'Skipped' },
};

interface Props {
  run: RunDetails;
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, name, onRename, onDelete }: Props) {
  const state = RUN_STATUS[run.state];

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <h1 className="details__name">{name}</h1>
        <Status tone={state.tone} size="lg">
          {state.word}
        </Status>
      </div>

      <dl className="details__numbers">
        <Stat label="Duration" value={formatDuration(run.durationSeconds)} />
        <Stat label="Steps" value={String(run.steps.length)} />
        <Stat label="Retries" value={String(run.retries)} />
      </dl>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>
        <TabPanel value="overview">
          <Overview run={run} />
        </TabPanel>
        <TabPanel value="log">
          <Log run={run} />
        </TabPanel>
        <TabPanel value="settings">
          <Settings run={run} name={name} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="details__number">
      <dt className="details__number-label">{label}</dt>
      <dd className="details__number-value">{value}</dd>
    </div>
  );
}

function Overview({ run }: { run: RunDetails }) {
  return (
    <div className="details__panel">
      <SectionRule>Facts</SectionRule>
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

      <SectionRule>Steps</SectionRule>
      <Table caption="The five steps of this run, in order." fixed columnWidths={[48, undefined, 128, 96]}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>#</TableHeaderCell>
            <TableHeaderCell>Step</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
            <TableHeaderCell>Took</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {run.steps.map((step, i) => {
            const s = STEP_STATUS[step.state];
            return (
              <TableRow key={step.name}>
                <TableCell variant="id">{i + 1}</TableCell>
                <TableCell>{step.name}</TableCell>
                <TableCell>
                  <Status tone={s.tone}>{s.word}</Status>
                </TableCell>
                <TableCell variant="meta">{step.state === 'stopped' ? '—' : formatDuration(step.seconds)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function Log({ run }: { run: RunDetails }) {
  const lines = run.log.slice(-20);

  async function copyAll() {
    const text = lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${lines.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  return (
    <div className="details__panel">
      <div className="details__bar">
        <span className="details__hint">Last {lines.length} lines</span>
        <Button size="sm" onClick={copyAll}>
          Copy log
        </Button>
      </div>
      {/* Scrolls on its own; current browsers make a scroll box with no focusable content keyboard-focusable. */}
      <section className="details__log" aria-label="Log lines">
        <RunLog>
          {lines.map((l, i) => (
            <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
              {l.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </section>
    </div>
  );
}

function Settings({ run, name, onRename, onDelete }: Props) {
  const [draft, setDraft] = useState(name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = draft.trim();
  const changed = trimmed !== name;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!trimmed || !changed) return;
    onRename(trimmed);
    setDraft(trimmed);
    toast('Run renamed.', 'ok');
  }

  return (
    <div className="details__panel">
      <SectionRule>Rename</SectionRule>
      <form className="details__form" onSubmit={save}>
        <Field
          label="Run name"
          controlId="run-name"
          error={trimmed ? undefined : 'Error: the run needs a name.'}
        >
          <Input id="run-name" value={draft} onChange={(e) => setDraft(e.target.value)} />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={!trimmed || !changed}>
            Save name
          </Button>
        </div>
      </form>

      <SectionRule>Delete</SectionRule>
      <p className="details__hint">Deleting {run.id} removes the run and its log.</p>
      <div>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete run
        </Button>
      </div>
      <Dialog
        title={`Delete run ${run.id}?`}
        description="This removes the run, its steps and its log. This cannot be undone."
        open={confirming}
        onOpenChange={(next, value) => {
          setConfirming(next);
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
