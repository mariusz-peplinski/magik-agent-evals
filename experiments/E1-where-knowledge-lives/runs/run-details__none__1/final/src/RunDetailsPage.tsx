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
import { lastRun, type StepState } from './runData';

const STATUS_TONE: Record<StepState, 'done' | 'error' | 'run' | 'wait'> = {
  done: 'done',
  error: 'error',
  run: 'run',
  wait: 'wait',
};

interface Props {
  onBack: () => void;
  onDeleted: () => void;
}

export function RunDetailsPage({ onBack, onDeleted }: Props) {
  const run = lastRun;
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const trimmed = draft.trim();
  const canSave = trimmed !== '' && trimmed !== name;

  async function copyLog() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="details">
      <div className="details__top">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem href="#runs" onClick={(e) => { e.preventDefault(); onBack(); }}>
            Runs
          </BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="ghost" size="sm" glyph="←" onClick={onBack}>
          Back to run screen
        </Button>
      </div>

      <div className="details__title">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={STATUS_TONE[run.state]} size="lg">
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

            <Table caption="Steps in order">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.stepList.map((s, i) => (
                  <TableRow key={s.name}>
                    <TableCell>
                      {i + 1}. {s.name}
                    </TableCell>
                    <TableCell>
                      <Status tone={STATUS_TONE[s.state]}>{s.stateLabel}</Status>
                    </TableCell>
                    <TableCell variant="num">{s.duration}</TableCell>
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
                {copied ? 'Copied' : 'Copy log'}
              </Button>
            </div>
            <section className="details__log" aria-label="Run log">
              <RunLog>
                {run.log.map((l, i) => (
                  <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
                    {l.message}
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
                if (canSave) setName(trimmed);
              }}
            >
              <Field label="Run name" hint="Shown in the title and in the runs list.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button variant="primary" type="submit" disabled={!canSave}>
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
