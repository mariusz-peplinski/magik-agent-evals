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
import { lastRun, lastRunLog, lastRunSteps } from './runData';

type Props = {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
};

export function RunDetails({ name, onRename, onDelete }: Props) {
  const run = lastRun;
  const [draft, setDraft] = useState(name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const trimmed = draft.trim();
  const canSave = trimmed !== '' && trimmed !== name;

  async function copyLog() {
    const text = lastRunLog.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="run">
      <div className="run__nav">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="ghost" size="sm" glyph="←" href="#/">
          Back to runs
        </Button>
      </div>

      <div className="run__title">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={run.state} size="lg">
          {run.stateLabel}
        </Status>
      </div>

      <KeyValueList>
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
          <div className="run__panel">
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

            <Table caption="The five steps of the run, in order">
              <TableHead>
                <TableRow>
                  <TableHeaderCell variant="num">No.</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lastRunSteps.map((step, i) => (
                  <TableRow key={step.name}>
                    <TableCell variant="num">{i + 1}</TableCell>
                    <TableCell>{step.name}</TableCell>
                    <TableCell>
                      <Status tone={step.state}>{step.stateLabel}</Status>
                    </TableCell>
                    <TableCell variant="num">{step.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="run__panel">
            <section className="run__log" aria-label="Last twenty log lines">
              <RunLog>
                {lastRunLog.map((line, i) => (
                  <RunLogEntry key={i} time={line.time} kind={line.kind} tone={line.tone}>
                    {line.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </section>
            <div className="run__row">
              <Button onClick={copyLog}>Copy all lines</Button>
              <Text variant="small" as="span">
                <span aria-live="polite">{copied ? 'Copied 20 lines' : ''}</span>
              </Text>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="run__panel">
            <form
              className="run__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (canSave) onRename(trimmed);
              }}
            >
              <Field label="Run name">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div className="run__row">
                <Button type="submit" variant="primary" disabled={!canSave}>
                  Save name
                </Button>
              </div>
            </form>

            <div className="run__row">
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Delete run
              </Button>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed for good."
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
