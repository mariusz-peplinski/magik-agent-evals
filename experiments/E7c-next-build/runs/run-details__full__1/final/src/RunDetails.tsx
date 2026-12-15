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
  Layer,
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
import { formatDuration, logAsText, logLines, run, steps } from './runData';

interface RunDetailsProps {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetails({ name, onRename, onDelete }: RunDetailsProps) {
  const totalSeconds = steps.reduce((sum, s) => sum + s.seconds, 0);

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={run.state} size="lg">
          {run.stateLabel}
        </Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {formatDuration(totalSeconds)}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {steps.length}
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
          <OverviewPanel />
        </TabPanel>
        <TabPanel value="log">
          <LogPanel />
        </TabPanel>
        <TabPanel value="settings">
          <SettingsPanel name={name} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>
    </div>
  );
}

function OverviewPanel() {
  const f = run.facts;
  return (
    <div className="details__panel">
      <KeyValueList>
        <KeyValueItem label="Started" mono>
          {f.started}
        </KeyValueItem>
        <KeyValueItem label="Finished" mono>
          {f.finished}
        </KeyValueItem>
        <KeyValueItem label="Triggered by">{f.triggeredBy}</KeyValueItem>
        <KeyValueItem label="Branch" mono>
          {f.branch}
        </KeyValueItem>
        <KeyValueItem label="Commit" mono>
          {f.commit}
        </KeyValueItem>
      </KeyValueList>

      <Table caption="Steps of the run, in order.">
        <TableHead>
          <TableRow>
            <TableHeaderCell variant="num">No.</TableHeaderCell>
            <TableHeaderCell>Step</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
            <TableHeaderCell variant="num">Took</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {steps.map((s, i) => (
            <TableRow key={s.name}>
              <TableCell variant="num">{i + 1}</TableCell>
              <TableCell>{s.name}</TableCell>
              <TableCell>
                <Status tone={s.state}>{s.stateLabel}</Status>
              </TableCell>
              <TableCell variant="num">{formatDuration(s.seconds)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function LogPanel() {
  async function copy() {
    try {
      await navigator.clipboard.writeText(logAsText(logLines));
      toast(`Copied ${logLines.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  return (
    <div className="details__panel">
      <div className="details__bar">
        <Text variant="small">Last {logLines.length} lines</Text>
        <Button size="sm" onClick={copy}>
          Copy all
        </Button>
      </div>
      <Layer level={1} as="section" className="details__log" tabIndex={0} aria-label="Log lines">
        <RunLog>
          {logLines.map((l) => (
            <RunLogEntry key={l.time + l.message} time={l.time} kind={l.kind} tone={l.tone}>
              {l.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </Layer>
    </div>
  );
}

function SettingsPanel({ name, onRename, onDelete }: RunDetailsProps) {
  const [draft, setDraft] = useState(name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = draft.trim();

  return (
    <div className="details__panel">
      <form
        className="details__form"
        onSubmit={(e) => {
          e.preventDefault();
          if (trimmed) {
            onRename(trimmed);
            toast('Run renamed.', 'ok');
          }
        }}
      >
        <Field label="Run name" error={trimmed ? undefined : 'Error: the name cannot be empty'}>
          <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={!trimmed || trimmed === name}>
            Rename
          </Button>
        </div>
      </form>

      <div className="details__danger">
        <Text variant="heading" as="h2">
          Delete this run
        </Text>
        <Text variant="body">Removes the run, its steps and its log.</Text>
        <div>
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Delete run
          </Button>
        </div>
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
