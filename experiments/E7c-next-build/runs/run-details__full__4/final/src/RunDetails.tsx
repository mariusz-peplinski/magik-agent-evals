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
  Link,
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
import { run, STATE_WORD } from './run-data';

type Props = {
  onDelete: () => void;
};

export function RunDetails({ onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const lines = run.log.slice(-20);
  const trimmed = draft.trim();

  async function copyLog() {
    const text = lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast('Copied 20 log lines.', 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  function rename(event: React.FormEvent) {
    event.preventDefault();
    if (!trimmed) return;
    setName(trimmed);
    toast(`Renamed to “${trimmed}”.`, 'ok');
  }

  return (
    <article className="details">
      <div className="details__top">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Link href="#/">Back to run screen</Link>
      </div>

      <header className="details__head">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={run.state} size="lg">
          {STATE_WORD[run.state]}
        </Status>
      </header>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {run.duration}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.stepCount}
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
          <div className="details__panel">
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
                {run.steps.map((step, i) => (
                  <TableRow key={step.name}>
                    <TableCell variant="num">{i + 1}</TableCell>
                    <TableCell>{step.name}</TableCell>
                    <TableCell>
                      <Status tone={step.state}>{STATE_WORD[step.state]}</Status>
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
              <Text variant="small" as="p">
                Last {lines.length} lines
              </Text>
              <Button onClick={copyLog}>Copy all</Button>
            </div>
            {/* current browsers make a scrolling box focusable, so the keyboard can scroll it */}
            <section className="details__log" aria-label="Log lines">
              <RunLog>
                {lines.map((l) => (
                  <RunLogEntry key={`${l.time}-${l.message}`} time={l.time} kind={l.kind} tone={l.tone}>
                    {l.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </section>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel">
            <form className="details__form" onSubmit={rename}>
              <Field label="Run name" hint="Shown in the header and in the run list.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button variant="primary" type="submit" disabled={!trimmed || trimmed === name}>
                  Save name
                </Button>
              </div>
            </form>

            <div className="details__danger">
              <Text variant="small" as="p">
                Deleting removes the run and its log.
              </Text>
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
    </article>
  );
}
