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
  toast,
} from 'magik-design-system/react';
import { formatDuration, run, type StepState } from './run-data';

const RUN_STATUS = {
  done: { tone: 'done', word: 'Done' },
  error: { tone: 'error', word: 'Failed' },
  run: { tone: 'run', word: 'Running' },
} as const;

const STEP_STATUS: Record<StepState, { tone: 'done' | 'warn' | 'error'; word: string }> = {
  done: { tone: 'done', word: 'Done' },
  warn: { tone: 'warn', word: 'Retried' },
  error: { tone: 'error', word: 'Failed' },
};

interface Props {
  name: string;
  onRename: (name: string) => void;
  onDelete: () => void;
  onBack: () => void;
}

export function RunDetails({ name, onRename, onDelete, onBack }: Props) {
  const [draft, setDraft] = useState(name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const status = RUN_STATUS[run.state];
  const trimmed = draft.trim();

  async function copyLog() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${run.log.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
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

      <header className="details__head">
        <div className="details__title">
          <Text variant="title" as="h1">
            {name}
          </Text>
          <Status tone={status.tone} size="lg">
            {status.word}
          </Status>
        </div>
        <Button variant="secondary" glyph="←" onClick={onBack}>
          Back to run
        </Button>
      </header>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {formatDuration(run.durationSeconds)}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.steps.length}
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
                {run.startedAt}
              </KeyValueItem>
              <KeyValueItem label="Finished" mono>
                {run.finishedAt}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{run.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {run.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {run.commit}
              </KeyValueItem>
            </KeyValueList>

            <Table caption="The five steps of the run, in order.">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((step, i) => {
                  const s = STEP_STATUS[step.state];
                  return (
                    <TableRow key={step.name}>
                      <TableCell>
                        {i + 1}. {step.name}
                      </TableCell>
                      <TableCell>
                        <Status tone={s.tone}>{s.word}</Status>
                      </TableCell>
                      <TableCell variant="num">{formatDuration(step.seconds)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <div className="details__toolbar">
              <Text variant="small">Last {run.log.length} lines</Text>
              <Button size="sm" glyph="#" onClick={copyLog}>
                Copy all
              </Button>
            </div>
            {/* Focusable so the scrolling box can be reached and scrolled from the keyboard. */}
            <div className="details__log" role="region" aria-label="Run log" tabIndex={0}>
              <RunLog>
                {run.log.map((line, i) => (
                  <RunLogEntry key={i} time={line.time} kind={line.kind} tone={line.tone}>
                    {line.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel">
            <form
              className="details__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!trimmed || trimmed === name) return;
                onRename(trimmed);
                setDraft(trimmed);
                toast('Run renamed.', 'ok');
              }}
            >
              <Field label="Name">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={!trimmed || trimmed === name}>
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
    </div>
  );
}
