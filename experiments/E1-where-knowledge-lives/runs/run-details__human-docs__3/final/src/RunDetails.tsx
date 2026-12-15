import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Count,
  Dialog,
  Field,
  Input,
  KeyValueList,
  KeyValueItem,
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
} from 'magik-design-system/react';
import type { RunDetail } from './runData';

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

interface Props {
  run: RunDetail;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetails({ run, onBack, onRename, onDelete }: Props) {
  const totalSeconds = run.steps.reduce((sum, step) => sum + step.seconds, 0);

  return (
    <div className="details">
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

      <header className="details__head">
        <h1 className="app__title">{run.name}</h1>
        <Status tone={run.state} size="lg">
          {run.stateLabel}
        </Status>
      </header>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {formatDuration(totalSeconds)}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.steps.length}
        </KeyValueItem>
        <KeyValueItem label="Retries" mono>
          {run.retries}
        </KeyValueItem>
      </KeyValueList>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">
            Log <Count>{run.log.length}</Count>
          </Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview">
          <OverviewPanel run={run} />
        </TabPanel>
        <TabPanel value="log">
          <LogPanel run={run} />
        </TabPanel>
        <TabPanel value="settings">
          <SettingsPanel run={run} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>

      <div>
        <Button variant="ghost" glyph="←" onClick={onBack}>
          Back to run screen
        </Button>
      </div>
    </div>
  );
}

function OverviewPanel({ run }: { run: RunDetail }) {
  return (
    <div className="details__panel">
      <SectionRule sub level={2}>
        Facts
      </SectionRule>
      <KeyValueList>
        <KeyValueItem label="Started" mono>
          {run.started}
        </KeyValueItem>
        <KeyValueItem label="Finished" mono>
          {run.finished}
        </KeyValueItem>
        <KeyValueItem label="Triggered by">{run.triggeredBy}</KeyValueItem>
        <KeyValueItem label="Branch" mono>
          {run.branch}
        </KeyValueItem>
        <KeyValueItem label="Commit" mono>
          {run.commit}
        </KeyValueItem>
      </KeyValueList>

      <SectionRule sub level={2}>
        Steps
      </SectionRule>
      <Table caption={`The ${run.steps.length} steps of run ${run.id}, in order.`}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Step</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
            <TableHeaderCell variant="num">Took</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {run.steps.map((step, i) => (
            <TableRow key={step.name}>
              <TableCell>
                {i + 1}. {step.name}
              </TableCell>
              <TableCell>
                <Status tone={step.state} plain>
                  {step.stateLabel}
                </Status>
              </TableCell>
              <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function LogPanel({ run }: { run: RunDetail }) {
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyAll() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    let result: 'copied' | 'failed' = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      result = 'failed';
    }
    setCopy(result);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy('idle'), 2000);
  }

  return (
    <div className="details__panel">
      <div className="details__log-bar">
        <SectionRule sub level={2}>
          Last {run.log.length} lines
        </SectionRule>
        <Button size="sm" onClick={copyAll}>
          Copy all lines
        </Button>
        <span className="details__copy-note" role="status">
          {copy === 'copied' && 'Copied'}
          {copy === 'failed' && 'Error: could not copy'}
        </span>
      </div>
      {/* The log scrolls in its own box; tabIndex lets keyboard users scroll it. */}
      <div className="details__log" role="region" aria-label="Log lines" tabIndex={0}>
        <RunLog>
          {run.log.map((line, i) => (
            <RunLogEntry key={i} time={line.time} kind={line.kind} tone={line.tone}>
              {line.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </div>
    </div>
  );
}

function SettingsPanel({
  run,
  onRename,
  onDelete,
}: {
  run: RunDetail;
  onRename: (name: string) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(run.name);
  const [saved, setSaved] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const trimmed = name.trim();
  const error = trimmed === '' ? 'Error: the run needs a name' : undefined;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (error) return;
    onRename(trimmed);
    setName(trimmed);
    setSaved(true);
  }

  return (
    <div className="details__panel">
      <SectionRule sub level={2}>
        Rename
      </SectionRule>
      <form className="details__rename" onSubmit={submit}>
        <Field label="Run name" error={error} hint={saved && !error ? 'Saved.' : undefined}>
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
          />
        </Field>
        <Button type="submit" disabled={!!error || trimmed === run.name}>
          Save name
        </Button>
      </form>

      <SectionRule sub level={2}>
        Delete
      </SectionRule>
      <p className="app__status">Deleting run {run.id} removes its log and its steps.</p>
      <div>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          Delete run
        </Button>
      </div>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its log and its steps are removed for good."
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
