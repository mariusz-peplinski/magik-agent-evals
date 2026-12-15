import { useState, type FormEvent } from 'react';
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
} from 'magik-design-system/react';
import { logLines, run, steps } from './runData';

interface RunDetailsPageProps {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function RunDetailsPage({ name, onRename, onDelete, onBack }: RunDetailsPageProps) {
  return (
    <div className="details">
      <div className="details__top">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem
            href="#/"
            onClick={(event) => {
              event.preventDefault();
              onBack();
            }}
          >
            Runs
          </BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="ghost" glyph="←" href="#/" onClick={(event) => {
          event.preventDefault();
          onBack();
        }}>
          Back to run screen
        </Button>
      </div>

      <div className="details__title">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone="done" size="lg">
          {run.stateLabel}
        </Status>
      </div>

      <KeyValueList aria-label="Run numbers" className="details__numbers">
        <KeyValueItem label="Duration" mono>
          {run.duration}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.steps}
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
  return (
    <div className="details__panel">
      <section className="details__section" aria-labelledby="facts-heading">
        <Text variant="heading" as="h2" id="facts-heading">
          Facts
        </Text>
        <KeyValueList wrap>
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
      </section>

      <section className="details__section" aria-labelledby="steps-heading">
        <Text variant="heading" as="h2" id="steps-heading">
          Steps
        </Text>
        <Table caption="The five steps of the run, in order.">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Step</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
              <TableHeaderCell variant="num">Duration</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {steps.map((step, index) => (
              <TableRow key={step.name}>
                <TableCell>
                  <span className="details__index">{index + 1}</span> {step.name}
                </TableCell>
                <TableCell>
                  <Status tone={step.state}>{step.stateLabel}</Status>
                </TableCell>
                <TableCell variant="num">{step.duration}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

function LogPanel() {
  const [copied, setCopied] = useState(false);

  async function copyAll() {
    const text = logLines.map((line) => `${line.time} ${line.kind} ${line.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="details__panel">
      <div className="details__logbar">
        <Text variant="ui" as="p">
          Last {logLines.length} lines
        </Text>
        <Button variant="secondary" onClick={copyAll}>
          Copy all lines
        </Button>
        <output>{copied ? '✓ Copied' : ''}</output>
      </div>
      <Layer level={1} as="section" className="details__log" aria-label="Log lines" tabIndex={0}>
        <RunLog>
          {logLines.map((line) => (
            <RunLogEntry key={line.time + line.message} time={line.time} kind={line.kind} tone={line.tone}>
              {line.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </Layer>
    </div>
  );
}

interface SettingsPanelProps {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
}

function SettingsPanel({ name, onRename, onDelete }: SettingsPanelProps) {
  const [draft, setDraft] = useState(name);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const trimmed = draft.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!trimmed) return;
    onRename(trimmed);
    setDraft(trimmed);
    setSaved(true);
  }

  return (
    <div className="details__panel">
      <section className="details__section" aria-labelledby="rename-heading">
        <Text variant="heading" as="h2" id="rename-heading">
          Rename
        </Text>
        <form className="details__form" onSubmit={submit}>
          <Field
            label="Run name"
            error={trimmed ? undefined : 'Error: the name cannot be empty'}
          >
            <Input
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setSaved(false);
              }}
            />
          </Field>
          <div className="details__row">
            <Button variant="primary" type="submit" disabled={!trimmed || trimmed === name}>
              Save name
            </Button>
            <output>{saved ? '✓ Name saved' : ''}</output>
          </div>
        </form>
      </section>

      <section className="details__section" aria-labelledby="delete-heading">
        <Text variant="heading" as="h2" id="delete-heading">
          Delete
        </Text>
        <Text variant="ui" as="p">
          Removes the run, its steps and its log.
        </Text>
        <div className="details__row">
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Delete run…
          </Button>
        </div>
      </section>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed for good."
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
