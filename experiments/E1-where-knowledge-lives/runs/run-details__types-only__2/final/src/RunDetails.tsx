import { useState } from 'react';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Dialog,
  Field,
  Input,
  KeyValueList,
  KeyValueItem,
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
import { RUN, formatDuration, totalSeconds } from './runData';

interface RunDetailsProps {
  /** Back to the run screen. */
  onBack: () => void;
  /** The run was deleted; the app returns to the run screen. */
  onDeleted: () => void;
}

export function RunDetails({ onBack, onDeleted }: RunDetailsProps) {
  const run = RUN;
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const trimmed = draft.trim();
  const nameError = trimmed === '' ? 'Error: the run needs a name' : undefined;

  function rename(event: React.FormEvent) {
    event.preventDefault();
    if (nameError) return;
    setName(trimmed);
    setDraft(trimmed);
    toast('Run renamed.', 'ok');
  }

  async function copyLog() {
    const text = run.log.map((line) => `${line.time} ${line.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${run.log.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem
          href="#runs"
          onClick={(event) => {
            event.preventDefault();
            onBack();
          }}
        >
          Runs
        </BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__head">
        <div className="details__titles">
          <Text variant="heading" as="h1" className="details__title">
            {name}
          </Text>
          <Text variant="mono" className="details__id">
            {run.id}
          </Text>
        </div>
        <Status tone={run.tone} size="lg">
          {run.state}
        </Status>
      </div>

      <dl className="details__stats">
        <Stat label="Duration" value={formatDuration(totalSeconds(run))} />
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

          <Table caption="The five steps of the run, in order, with their state and duration.">
            <TableHead>
              <TableRow>
                <TableHeaderCell variant="num">#</TableHeaderCell>
                <TableHeaderCell>Step</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {run.steps.map((step, index) => (
                <TableRow key={step.name}>
                  <TableCell variant="num">{index + 1}</TableCell>
                  <TableCell>{step.name}</TableCell>
                  <TableCell>
                    <Status tone={step.tone}>{step.state}</Status>
                  </TableCell>
                  <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabPanel>

        <TabPanel value="log" className="details__panel">
          <div className="details__logbar">
            <Text variant="small">Last {run.log.length} lines</Text>
            <Button size="sm" glyph="#" onClick={copyLog}>
              Copy log
            </Button>
          </div>
          {/* Focusable so the keyboard can scroll it. */}
          <div className="details__log" tabIndex={0} role="region" aria-label="Run log">
            <RunLog>
              {run.log.map((line) => (
                <RunLogEntry key={line.time + line.message} time={line.time}>
                  {line.message}
                </RunLogEntry>
              ))}
            </RunLog>
          </div>
        </TabPanel>

        <TabPanel value="settings" className="details__panel">
          <form className="details__form" onSubmit={rename}>
            <Field
              label="Run name"
              hint="Shown in the title of this page."
              error={nameError}
            >
              <Input value={draft} onChange={(event) => setDraft(event.target.value)} />
            </Field>
            <div>
              <Button type="submit" variant="primary" disabled={!!nameError || trimmed === name}>
                Rename
              </Button>
            </div>
          </form>

          <div className="details__danger">
            <Text variant="subhead" as="h2">
              Delete this run
            </Text>
            <Text variant="small" as="p">
              Removes the run, its log and its steps.
            </Text>
            <div>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                Delete run
              </Button>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        open={confirmDelete}
        onOpenChange={(open) => setConfirmDelete(open)}
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its log and its steps are removed for good."
        footer={
          <>
            <Button variant="ghost" data-mg-close="" data-mg-autofocus="">
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmDelete(false);
                toast(`Run ${run.id} deleted.`, 'ok');
                onDeleted();
              }}
            >
              Delete run
            </Button>
          </>
        }
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="details__stat">
      <dt>
        <Text variant="label">{label}</Text>
      </dt>
      <dd>
        <Text variant="title" className="mg-mono">
          {value}
        </Text>
      </dd>
    </div>
  );
}
