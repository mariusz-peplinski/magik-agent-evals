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
import { run } from './run-data';

interface Props {
  onBack: () => void;
  onDelete: () => void;
}

const logText = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');

export function RunDetailsPage({ onBack, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');

  const draftName = draft.trim();
  const renameError = draftName === '' ? 'Error: the name cannot be empty.' : undefined;
  const unchanged = draftName === name;

  async function copyLog() {
    try {
      await navigator.clipboard.writeText(logText);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem
          href="#runs"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
        >
          Runs
        </BreadcrumbItem>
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

      <KeyValueList aria-label="Run totals">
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

            <Table caption="Steps of this run, in order.">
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
            <div className="details__logbar">
              <Text variant="small">Last {run.log.length} lines</Text>
              <Button size="sm" onClick={copyLog}>
                Copy log
              </Button>
              <output className="details__copied">
                {copy === 'done' && 'Copied'}
                {copy === 'failed' && 'Error: could not copy'}
              </output>
            </div>
            {/* browsers make a scrolling box focusable, so the keyboard can scroll it */}
            <section className="details__log" aria-label="Run log">
              <RunLog>
                {run.log.map((line) => (
                  <RunLogEntry key={line.time + line.message} time={line.time} kind={line.kind} tone={line.tone}>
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
                if (!renameError) {
                  setName(draftName);
                  setDraft(draftName);
                }
              }}
            >
              <Field label="Run name" hint="Shown in the title and in lists." error={renameError}>
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={unchanged || !!renameError}>
                  Rename run
                </Button>
              </div>
            </form>

            <div className="details__danger">
              <Text variant="small">Deleting removes the run, its steps and its log.</Text>
              <div>
                <Button variant="danger" onClick={() => setConfirming(true)}>
                  Delete run
                </Button>
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <div>
        <Button variant="ghost" glyph="←" onClick={onBack}>
          Back to runs
        </Button>
      </div>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This deletes the run and its log. It cannot be undone."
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
