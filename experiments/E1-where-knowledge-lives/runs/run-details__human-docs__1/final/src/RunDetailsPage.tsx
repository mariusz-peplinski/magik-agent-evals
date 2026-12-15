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
import { formatDuration, run, stateLabel, totalSeconds } from './runData';

interface Props {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function RunDetailsPage({ name, onRename, onDelete, onBack }: Props) {
  return (
    <>
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem
          href="#/"
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            onBack();
          }}
        >
          Runs
        </BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <header className="details__head">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={run.state} size="lg">
          {stateLabel[run.state]}
        </Status>
      </header>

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
          <Overview />
        </TabPanel>
        <TabPanel value="log">
          <Log />
        </TabPanel>
        <TabPanel value="settings">
          <Settings name={name} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>
    </>
  );
}

function Overview() {
  return (
    <div className="details__panel">
      <SectionRule sub level={2}>
        Facts
      </SectionRule>
      <KeyValueList wrap>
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

      <SectionRule sub level={2}>
        Steps
      </SectionRule>
      <Table caption="The five steps of the run, in order, with state and duration.">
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
                <Status tone={step.state}>{stateLabel[step.state]}</Status>
              </TableCell>
              <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Log() {
  const lines = run.log.slice(-20);

  async function copy() {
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
      <div className="details__toolbar">
        <Text variant="small">Last {lines.length} lines</Text>
        <Button size="sm" glyph="#" onClick={copy}>
          Copy all
        </Button>
      </div>
      {/* Focusable so the keyboard can scroll it. */}
      <div className="details__log" tabIndex={0} role="region" aria-label="Run log, scrolls">
        <RunLog>
          {lines.map((l, i) => (
            <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
              {l.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </div>
    </div>
  );
}

function Settings({
  name,
  onRename,
  onDelete,
}: Pick<Props, 'name' | 'onRename' | 'onDelete'>) {
  const [draft, setDraft] = useState(name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = draft.trim();
  const error = trimmed === '' ? 'Error: the run needs a name.' : undefined;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (error) return;
    onRename(trimmed);
    setDraft(trimmed);
    toast('Run renamed.', 'ok');
  }

  return (
    <div className="details__panel">
      <SectionRule sub level={2}>
        Rename
      </SectionRule>
      <form className="details__form" onSubmit={save}>
        <Field label="Run name" error={error}>
          <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={!!error || trimmed === name}>
            Save name
          </Button>
        </div>
      </form>

      <SectionRule sub level={2}>
        Delete
      </SectionRule>
      <Text variant="ui" as="p">
        Deleting removes the run, its steps and its log.
      </Text>
      <div>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete run
        </Button>
      </div>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This removes the run, its steps and its log. It cannot be undone."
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
