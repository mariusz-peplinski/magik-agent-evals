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
} from 'magik-design-system/react';
import type { RunDetails } from './run-data';

interface Props {
  run: RunDetails;
  onBack: () => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onBack, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  const logText = run.log.map((l) => `${l.time}  ${l.kind}  ${l.message}`).join('\n');

  async function copyLog() {
    await navigator.clipboard.writeText(logText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  const draftName = draft.trim();

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <Text variant="heading" as="h2">
          {name}
        </Text>
        <Status tone={run.state} size="lg">
          {run.stateLabel}
        </Status>
        <Button variant="ghost" glyph="←" onClick={onBack}>
          Back to runs
        </Button>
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

            <Table caption={`The ${run.steps} steps of ${run.id}, in order.`}>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.stepList.map((step, i) => (
                  <TableRow key={step.name}>
                    <TableHeaderCell scope="row">
                      {i + 1}. {step.name}
                    </TableHeaderCell>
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
              <Button onClick={copyLog}>Copy all</Button>
              <output className="details__copied">{copied ? '✓ Copied' : ''}</output>
            </div>
            <Layer level={1} className="details__log">
              {/* browsers make a scrollable box focusable, so the keyboard can scroll it */}
              <section className="details__scroll" aria-label="Run log">
                <RunLog>
                  {run.log.map((line) => (
                    <RunLogEntry key={line.time + line.kind + line.message} time={line.time} kind={line.kind} tone={line.tone}>
                      {line.message}
                    </RunLogEntry>
                  ))}
                </RunLog>
              </section>
            </Layer>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel">
            <form
              className="details__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (draftName) setName(draftName);
              }}
            >
              <Field label="Run name" error={draftName ? undefined : 'Enter a name.'}>
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={!draftName || draftName === name}>
                  Save name
                </Button>
              </div>
            </form>

            <div className="details__danger">
              <Text variant="label" as="h3">
                Delete this run
              </Text>
              <Text variant="small" as="p">
                Removes {run.id}, its log and its steps.
              </Text>
              <div>
                <Button variant="danger" onClick={() => setConfirming(true)}>
                  Delete run
                </Button>
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its log and its steps are removed for good."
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
