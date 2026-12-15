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
  toast,
} from 'magik-design-system/react';
import { formatDuration, formatStepTime, type RunDetails } from './run-data';

interface Props {
  run: RunDetails;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

const LOG_LINES = 20;

export function RunDetailsPage({ run, onBack, onRename, onDelete }: Props) {
  const [tab, setTab] = useState('overview');
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const seconds = run.steps.reduce((sum, s) => sum + s.seconds, 0);
  const retries = run.steps.reduce((sum, s) => sum + s.retries, 0);
  const lines = run.log.slice(-LOG_LINES);
  const trimmed = draft.trim();

  async function copyLog() {
    const text = lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${lines.length} log lines.`, 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  function rename() {
    if (!trimmed || trimmed === run.name) return;
    onRename(trimmed);
    toast(`Renamed to “${trimmed}”.`, 'ok');
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem
          href="#/"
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
        <h2 className="details__name">{run.name}</h2>
        <Status tone={run.state} size="lg">
          {run.stateLabel}
        </Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {formatDuration(seconds)}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.steps.length}
        </KeyValueItem>
        <KeyValueItem label="Retries" mono>
          {retries}
        </KeyValueItem>
      </KeyValueList>

      <Tabs value={tab} onValueChange={setTab}>
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="details__panel">
            <KeyValueList wrap>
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

            <Table caption="Steps of this run, in order." fixed columnWidths={[48, undefined, 120, 96]}>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>#</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell>Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((step, i) => (
                  <TableRow key={step.name}>
                    <TableCell variant="id">{i + 1}</TableCell>
                    <TableCell>{step.name}</TableCell>
                    <TableCell>
                      <Status tone={step.state}>{step.label}</Status>
                    </TableCell>
                    <TableCell variant="meta">{formatStepTime(step.seconds)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <div className="details__bar">
              <span className="details__hint">Last {lines.length} lines</span>
              <Button size="sm" onClick={copyLog}>
                Copy all
              </Button>
            </div>
            <section className="details__log" aria-label="Run log">
              <RunLog>
                {lines.map((l, i) => (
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
                rename();
              }}
            >
              <Field label="Run name">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" disabled={!trimmed || trimmed === run.name}>
                  Rename
                </Button>
              </div>
            </form>

            <div className="details__danger">
              <p className="details__hint">Deleting removes the run and its log.</p>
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
