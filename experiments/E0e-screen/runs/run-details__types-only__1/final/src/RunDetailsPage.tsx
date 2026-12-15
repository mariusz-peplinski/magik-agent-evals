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
  Text,
  toast,
} from 'magik-design-system/react';
import { formatDuration, STATE_LABEL, type RunDetails, type StepState } from './run-data';

type StatusTone = 'run' | 'error' | 'done' | 'wait' | 'warn';
const TONE: Record<StepState, StatusTone> = {
  done: 'done',
  error: 'error',
  warn: 'warn',
  run: 'run',
  wait: 'wait',
};

interface Props {
  run: RunDetails;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onBack, onRename, onDelete }: Props) {
  const totalSeconds = run.steps.reduce((sum, s) => sum + s.seconds, 0);
  const lastLines = run.log.slice(-20);

  return (
    <div className="details">
      <div className="details__top">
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

      <header className="details__head">
        <Text variant="title" as="h1">
          {run.name}
        </Text>
        <Status tone={TONE[run.state]} size="lg">
          {STATE_LABEL[run.state]}
        </Status>
      </header>

      <dl className="details__stats">
        <Stat label="Duration" value={formatDuration(totalSeconds)} />
        <Stat label="Steps" value={String(run.steps.length)} />
        <Stat label="Retries" value={String(run.retries)} />
      </dl>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview" className="details__panel">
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

          <Table caption="Steps of this run, in order." fixed columnWidths={[48, undefined, 140, 110]}>
            <TableHead>
              <TableRow>
                <TableHeaderCell variant="num">#</TableHeaderCell>
                <TableHeaderCell>Step</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {run.steps.map((step, i) => (
                <TableRow key={step.name}>
                  <TableCell variant="num">{i + 1}</TableCell>
                  <TableCell>{step.name}</TableCell>
                  <TableCell>
                    <Status tone={TONE[step.state]}>{STATE_LABEL[step.state]}</Status>
                  </TableCell>
                  <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabPanel>

        <TabPanel value="log" className="details__panel">
          <div className="details__log-bar">
            <Text variant="small">Last {lastLines.length} lines</Text>
            <Button
              size="sm"
              onClick={() => copyLog(lastLines)}
              aria-label={`Copy all ${lastLines.length} log lines`}
            >
              Copy log
            </Button>
          </div>
          {/* Focusable so the keyboard can scroll it. */}
          <div className="details__log" tabIndex={0} role="region" aria-label="Run log">
            <RunLog>
              {lastLines.map((line, i) => (
                <RunLogEntry key={i} time={line.time} kind={line.kind} tone={line.tone}>
                  {line.message}
                </RunLogEntry>
              ))}
            </RunLog>
          </div>
        </TabPanel>

        <TabPanel value="settings" className="details__panel">
          <SettingsPanel run={run} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="details__stat">
      <dt className="mg-text-label">{label}</dt>
      <dd className="mg-text-title details__stat-value">{value}</dd>
    </div>
  );
}

async function copyLog(lines: RunDetails['log']) {
  const text = lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    toast(`Copied ${lines.length} log lines.`, 'ok');
  } catch {
    toast('Could not copy the log.', 'error');
  }
}

function SettingsPanel({
  run,
  onRename,
  onDelete,
}: Pick<Props, 'run' | 'onRename' | 'onDelete'>) {
  const [name, setName] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = name.trim();
  const error = trimmed === '' ? 'Error: the name cannot be empty.' : undefined;

  return (
    <div className="details__settings">
      <form
        className="details__form"
        onSubmit={(e) => {
          e.preventDefault();
          if (error) return;
          onRename(trimmed);
          setName(trimmed);
          toast('Run renamed.', 'ok');
        }}
      >
        <Field label="Run name" hint="Shown at the top of this page." error={error}>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={!!error || trimmed === run.name}>
            Rename
          </Button>
        </div>
      </form>

      <section className="details__danger" aria-labelledby="delete-title">
        <Text variant="subhead" as="h2" id="delete-title">
          Delete this run
        </Text>
        <Text variant="small" as="p">
          Removes {run.id} with its log and steps.
        </Text>
        <div>
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Delete run
          </Button>
        </div>
      </section>

      <Dialog
        open={confirming}
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed."
        onOpenChange={(open, returnValue) => {
          setConfirming(open);
          if (!open && returnValue === 'delete') onDelete();
        }}
        footer={
          <>
            <Button variant="ghost" data-mg-close="" data-mg-autofocus="">
              Cancel
            </Button>
            <Button variant="danger" type="submit" value="delete">
              Delete run
            </Button>
          </>
        }
      />
    </div>
  );
}
