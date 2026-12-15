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
  RunLog,
  RunLogEntry,
} from 'magik-design-system/react';
import { lastRun, STATE_LABEL } from './run-data';

interface RunDetailsPageProps {
  onDelete: () => void;
}

export function RunDetailsPage({ onDelete }: RunDetailsPageProps) {
  const run = lastRun;
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const trimmed = draft.trim();
  const canSave = trimmed !== '' && trimmed !== name;

  function save() {
    setName(trimmed);
    setDraft(trimmed);
  }

  async function copyLog() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <section className="details__head" aria-labelledby="run-title">
        <div className="details__title">
          <Text variant="title" as="h1" id="run-title">
            {name}
          </Text>
          <Status tone={run.state} size="lg">
            {run.stateLabel}
          </Status>
        </div>
        <KeyValueList aria-label="Run totals">
          <KeyValueItem label="Duration" mono>
            {run.duration}
          </KeyValueItem>
          <KeyValueItem label="Steps" mono>
            {run.steps.length}
          </KeyValueItem>
          <KeyValueItem label="Retries" mono>
            {run.retries}
          </KeyValueItem>
        </KeyValueList>
      </section>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="details__panel">
            <KeyValueList>
              <KeyValueItem label="Started" mono>
                {run.facts.started}
              </KeyValueItem>
              <KeyValueItem label="Finished" mono>
                {run.facts.finished}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{run.facts.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {run.facts.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {run.facts.commit}
              </KeyValueItem>
            </KeyValueList>

            <Table caption="Steps in the order they ran">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Duration</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((step) => (
                  <TableRow key={step.name}>
                    <TableCell>{step.name}</TableCell>
                    <TableCell>
                      <Status tone={step.state}>{STATE_LABEL[step.state]}</Status>
                    </TableCell>
                    <TableCell variant="num">{step.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <div className="details__tools">
              <Text variant="small">Last {run.log.length} lines</Text>
              <Button size="sm" onClick={copyLog}>
                {copied ? 'Copied' : 'Copy all'}
              </Button>
            </div>
            <section className="details__log" aria-label="Log lines">
              <RunLog>
                {run.log.map((line, i) => (
                  <RunLogEntry key={i} time={line.time} kind={line.kind} tone={line.tone}>
                    {line.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </section>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel">
            <form
              className="details__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (canSave) save();
              }}
            >
              <Field label="Run name" hint="Shown in the title and in the run list.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={!canSave}>
                  Rename
                </Button>
              </div>
            </form>

            <div className="details__danger">
              <Text variant="small">Deleting removes the run and its log.</Text>
              <div>
                <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                  Delete run
                </Button>
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run and its log are removed for good."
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
    </>
  );
}
