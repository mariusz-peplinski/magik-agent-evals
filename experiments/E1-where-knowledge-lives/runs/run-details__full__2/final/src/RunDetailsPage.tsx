import { useState } from 'react';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Count,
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
  Tabs,
  Text,
  Timeline,
  TimelineItem,
} from 'magik-design-system/react';
import { RUN } from './run-data';

interface Props {
  onBack: () => void;
  onDeleted: () => void;
}

export function RunDetailsPage({ onBack, onDeleted }: Props) {
  const [name, setName] = useState(RUN.name);
  const [draft, setDraft] = useState(RUN.name);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  const draftName = draft.trim();
  const canSave = draftName !== '' && draftName !== name;

  async function copyLog() {
    const text = RUN.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{RUN.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={RUN.state} size="lg">
          {RUN.stateLabel}
        </Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {RUN.duration}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {RUN.stepCount}
        </KeyValueItem>
        <KeyValueItem label="Retries" mono>
          {RUN.retries}
        </KeyValueItem>
      </KeyValueList>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">
            Log <Count>{RUN.log.length}</Count>
          </Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="details__panel">
            <KeyValueList>
              <KeyValueItem label="Started" mono>
                {RUN.started}
              </KeyValueItem>
              <KeyValueItem label="Finished" mono>
                {RUN.finished}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{RUN.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {RUN.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {RUN.commit}
              </KeyValueItem>
            </KeyValueList>

            <Text variant="heading" as="h2">
              Steps
            </Text>
            <Timeline>
              {RUN.steps.map((step) => (
                <TimelineItem key={step.name} when={step.duration} title={step.name} titleAs="h3">
                  <Status tone={step.state}>{step.stateLabel}</Status>
                </TimelineItem>
              ))}
            </Timeline>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <section className="details__log" aria-label="Run log, last 20 lines">
              <RunLog>
                {RUN.log.map((line) => (
                  <RunLogEntry key={line.time + line.message} time={line.time} kind={line.kind} tone={line.tone}>
                    {line.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </section>
            <div className="details__row">
              <Button onClick={copyLog}>Copy log</Button>
              <output className="details__note">{copied ? 'Copied 20 lines' : ''}</output>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel">
            <form
              className="details__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (canSave) setName(draftName);
              }}
            >
              <Field label="Run name" hint="Shown in the title and in the run list.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" disabled={!canSave}>
                  Rename run
                </Button>
              </div>
            </form>

            <div className="details__form">
              <Text variant="heading" as="h2">
                Delete run
              </Text>
              <Text variant="body" as="p">
                Removes {RUN.id}, its steps and its log.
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

      <div>
        <Button variant="ghost" glyph="←" onClick={onBack}>
          Back to run screen
        </Button>
      </div>

      <Dialog
        title={`Delete run ${RUN.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed for good."
        open={confirming}
        onOpenChange={(next, value) => {
          setConfirming(next);
          if (value === 'confirm') onDeleted();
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
