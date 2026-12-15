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
} from 'magik-design-system/react';
import {
  formatDuration,
  logAsText,
  totalSeconds,
  type RunDetails,
  type RunState,
  type StepState,
} from './runData';

const STATUS: Record<RunState | StepState, { tone: 'done' | 'run' | 'error' | 'wait'; label: string }> = {
  done: { tone: 'done', label: 'Done' },
  running: { tone: 'run', label: 'Running' },
  failed: { tone: 'error', label: 'Failed' },
  waiting: { tone: 'wait', label: 'Waiting' },
};

interface Props {
  run: RunDetails;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onRename, onDelete }: Props) {
  return (
    <div className="details">
      <div className="details__nav">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="ghost" size="sm" glyph="←" href="#/">
          Back to run screen
        </Button>
      </div>

      <div className="details__head">
        <Text variant="title" as="h1">
          {run.name}
        </Text>
        <Status tone={STATUS[run.state].tone} size="lg">
          {STATUS[run.state].label}
        </Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {formatDuration(totalSeconds(run))}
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
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>
        <TabPanel value="overview">
          <Overview run={run} />
        </TabPanel>
        <TabPanel value="log">
          <LogTab run={run} />
        </TabPanel>
        <TabPanel value="settings">
          <SettingsTab run={run} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>
    </div>
  );
}

function Overview({ run }: { run: RunDetails }) {
  return (
    <div className="details__panel">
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

      <Table caption="Steps, in the order they ran.">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Step</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
            <TableHeaderCell>Took</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {run.steps.map((step, i) => (
            <TableRow key={step.name}>
              <TableCell>
                <span className="details__step-no">{i + 1}</span> {step.name}
              </TableCell>
              <TableCell>
                <Status tone={STATUS[step.state].tone}>{STATUS[step.state].label}</Status>
              </TableCell>
              <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function LogTab({ run }: { run: RunDetails }) {
  const [copyNote, setCopyNote] = useState('');
  const lines = run.log.slice(-20);

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(logAsText(lines));
      setCopyNote(`Copied ${lines.length} lines`);
    } catch {
      setCopyNote('Could not copy');
    }
  }

  return (
    <div className="details__panel">
      <div className="details__toolbar">
        <Text variant="small">Last {lines.length} lines</Text>
        <Button size="sm" onClick={copyAll}>
          Copy all
        </Button>
        <output className="details__note">{copyNote}</output>
      </div>
      <section className="details__log" aria-label="Run log">
        <RunLog>
          {lines.map((line, i) => (
            <RunLogEntry key={i} time={line.time} kind={line.level} tone={line.level}>
              {line.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </section>
    </div>
  );
}

function SettingsTab({
  run,
  onRename,
  onDelete,
}: {
  run: RunDetails;
  onRename: (name: string) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = name.trim();
  const unchanged = trimmed === run.name;

  return (
    <div className="details__panel">
      <form
        className="details__rename"
        onSubmit={(e) => {
          e.preventDefault();
          if (trimmed && !unchanged) onRename(trimmed);
        }}
      >
        <Field
          label="Run name"
          controlId="run-name"
          error={trimmed ? undefined : 'Give the run a name.'}
        >
          <Input id="run-name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Button type="submit" variant="primary" disabled={!trimmed || unchanged}>
          Rename
        </Button>
      </form>

      <div className="details__danger">
        <Text variant="small">Deleting removes the run and its log.</Text>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete run
        </Button>
      </div>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed."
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
