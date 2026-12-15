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
import { logAsText, type RunDetails } from './runData';

interface Props {
  run: RunDetails;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const draftTrimmed = draft.trim();

  async function copyLog() {
    try {
      await navigator.clipboard.writeText(logAsText(run.log));
      setCopyFailed(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
    }
  }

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
        <Status tone="done" size="lg">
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

            <Table caption={`The ${run.steps} steps of run ${run.id}, in order.`}>
              <TableHead>
                <TableRow>
                  <TableHeaderCell variant="num">No.</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.stepList.map((step, i) => (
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
          <div className="details__panel">
            <div className="details__toolbar">
              <Text variant="small">Last {run.log.length} lines</Text>
              <Button onClick={copyLog} glyph={copied ? '✓' : undefined}>
                {copied ? 'Copied' : 'Copy log'}
              </Button>
            </div>
            {copyFailed && (
              <Text variant="small" as="p" role="alert">
                <Status tone="error" plain>
                  Copy failed.
                </Status>{' '}
                Select the lines and copy them by hand.
              </Text>
            )}
            <section className="details__log" aria-label={`Log of run ${run.id}`}>
              <RunLog>
                {run.log.map((line) => (
                  <RunLogEntry key={line.time + line.kind + line.message} time={line.time} kind={line.kind} tone={line.tone}>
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
                if (draftTrimmed) setName(draftTrimmed);
              }}
            >
              <Field label="Run name" hint="Shown in the header and in the run list." error={draftTrimmed ? undefined : 'Error: a run needs a name.'}>
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button variant="primary" type="submit" disabled={!draftTrimmed || draftTrimmed === name}>
                  Save name
                </Button>
              </div>
            </form>

            <div className="details__danger">
              <Text variant="heading" as="h2">
                Delete run
              </Text>
              <Text variant="body" as="p">
                Removes {run.id}, its steps and its log.
              </Text>
              <div>
                <Button variant="danger" onClick={() => setConfirming(true)}>
                  Delete run…
                </Button>
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>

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
