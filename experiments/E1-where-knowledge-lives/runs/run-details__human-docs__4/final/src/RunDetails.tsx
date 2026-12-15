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
  Text,
  toast,
} from 'magik-design-system/react';
import { formatDuration, logAsText, totalRetries, totalSeconds, type Run } from './runData';

interface Props {
  run: Run;
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetails({ run, name, onRename, onDelete }: Props) {
  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__head">
        <Text variant="title" as="h2">
          {name}
        </Text>
        <Status tone={run.tone}>{run.label}</Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {formatDuration(totalSeconds(run))}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.steps.length}
        </KeyValueItem>
        <KeyValueItem label="Retries" mono>
          {totalRetries(run)}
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
          <Log run={run} />
        </TabPanel>
        <TabPanel value="settings">
          <Settings run={run} name={name} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>
    </div>
  );
}

function Overview({ run }: { run: Run }) {
  return (
    <div className="details__panel">
      <SectionRule sub>Facts</SectionRule>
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

      <SectionRule sub>Steps</SectionRule>
      <Table caption={`The ${run.steps.length} steps of run ${run.id}, in order.`} fixed columnWidths={[48, undefined, 120, 112]}>
        <TableHead>
          <TableRow>
            <TableHeaderCell variant="num">#</TableHeaderCell>
            <TableHeaderCell>Step</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
            <TableHeaderCell variant="num">Time</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {run.steps.map((step, i) => (
            <TableRow key={step.id}>
              <TableCell variant="num">{i + 1}</TableCell>
              <TableCell>{step.name}</TableCell>
              <TableCell>
                <Status tone={step.tone}>{step.label}</Status>
              </TableCell>
              <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Log({ run }: { run: Run }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(logAsText(run.log));
      toast(`Copied ${run.log.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  return (
    <div className="details__panel">
      <div className="details__bar">
        <Text variant="small">Last {run.log.length} lines</Text>
        <Button size="sm" onClick={copy}>
          Copy all
        </Button>
      </div>
      {/* tabIndex: a scrolling box must be reachable from the keyboard. */}
      <div className="details__log" tabIndex={0} role="region" aria-label={`Log of run ${run.id}`}>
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

function Settings({ run, name, onRename, onDelete }: Props) {
  const [draft, setDraft] = useState(name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = draft.trim();
  const error = trimmed === '' ? 'Error: the name cannot be empty.' : undefined;

  function save() {
    if (error || trimmed === name) return;
    onRename(trimmed);
    setDraft(trimmed);
    toast(`Renamed run ${run.id}.`, 'ok');
  }

  return (
    <div className="details__panel">
      <SectionRule sub>Rename</SectionRule>
      <form
        className="details__form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Field label="Run name" error={error}>
          <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={!!error || trimmed === name}>
            Save name
          </Button>
        </div>
      </form>

      <SectionRule sub>Delete</SectionRule>
      <Text variant="ui" as="p">
        Removes run {run.id} with its log and steps.
      </Text>
      <div>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete run…
        </Button>
      </div>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="The run, its steps and its log are removed. This cannot be undone."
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
