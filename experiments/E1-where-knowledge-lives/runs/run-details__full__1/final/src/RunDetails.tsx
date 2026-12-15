import { useState } from 'react';
import type { MouseEvent } from 'react';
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
  Link,
  RunLog,
  RunLogEntry,
  Status,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  Timeline,
  TimelineItem,
} from 'magik-design-system/react';
import { logLines, run, steps } from './run-data';

type Props = { onBack: () => void; onDelete: () => void };

export function RunDetails({ onBack, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState('');

  const trimmed = draft.trim();

  async function copyLog() {
    const text = logLines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`Copied ${logLines.length} lines.`);
    } catch {
      setCopied('Error: copy failed. Select the lines and copy them by hand.');
    }
  }

  function back(event: MouseEvent) {
    event.preventDefault();
    onBack();
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#runs" onClick={back}>
          Runs
        </BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__head">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={run.state.tone} size="lg">
          {run.state.label}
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

            <Text variant="subhead" as="h2">
              Steps
            </Text>
            <Timeline>
              {steps.map((step) => (
                <TimelineItem key={step.name} when={step.duration} title={step.name} titleAs="h3">
                  <Status tone={step.state} plain>
                    {step.label}
                  </Status>
                </TimelineItem>
              ))}
            </Timeline>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <Layer level={1} as="section" className="details__log" aria-label="Run log, last 20 lines" tabIndex={0}>
              <RunLog>
                {logLines.map((line) => (
                  <RunLogEntry key={line.time + line.message} time={line.time} kind={line.kind} tone={line.tone}>
                    {line.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </Layer>
            <div className="details__row">
              <Button onClick={copyLog}>Copy all lines</Button>
              <Text variant="small" as="span">
                <output>{copied}</output>
              </Text>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel details__panel--narrow">
            <form
              className="details__form"
              onSubmit={(event) => {
                event.preventDefault();
                if (trimmed) setName(trimmed);
              }}
            >
              <Field label="Run name" error={trimmed ? undefined : 'Error: the name cannot be empty'}>
                <Input value={draft} onChange={(event) => setDraft(event.target.value)} />
              </Field>
              <div>
                <Button type="submit" disabled={!trimmed || trimmed === name}>
                  Save name
                </Button>
              </div>
            </form>

            <div className="details__form">
              <Text variant="subhead" as="h2">
                Delete run
              </Text>
              <Text variant="small" as="p">
                Removes {run.id} with its log and steps.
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

      <div>
        <Link quiet href="#runs" onClick={back}>
          Back to the run screen
        </Link>
      </div>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its log and its steps are removed."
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
