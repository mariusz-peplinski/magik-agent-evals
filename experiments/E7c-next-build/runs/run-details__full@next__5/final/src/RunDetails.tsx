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
import { run } from './runData';

interface Props {
  onBack: () => void;
  onDeleted: () => void;
}

export function RunDetails({ onBack, onDeleted }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const lines = run.log.slice(-20);
  const draftValid = draft.trim().length > 0;

  function copyLog() {
    const text = lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    navigator.clipboard.writeText(text).then(
      () => toast('Copied 20 log lines.'),
      () => toast('Could not copy the log.', 'error'),
    );
  }

  function save() {
    if (!draftValid) return;
    setName(draft.trim());
    toast('Run renamed.');
  }

  return (
    <div className="details">
      <div className="details__nav">
        <Button variant="ghost" size="sm" glyph="←" onClick={onBack}>
          Back to run screen
        </Button>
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
      </div>

      <header className="details__head">
        <h1 className="details__title">{name}</h1>
        <Status tone={run.state} size="lg">
          {run.stateLabel}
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

            <Table caption="The five steps of this run, in order.">
              <TableHead>
                <TableRow>
                  <TableHeaderCell variant="num">#</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell variant="num">{i + 1}</TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>
                      <Status tone={s.state}>{s.label}</Status>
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
            <div className="details__tools">
              <Button size="sm" glyph="#" onClick={copyLog}>
                Copy all
              </Button>
            </div>
            <section className="details__log" aria-label="Last 20 log lines">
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
          <div className="details__panel details__settings">
            <form
              className="details__form"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <Field label="Run name" error={draftValid ? undefined : 'Give the run a name.'}>
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={!draftValid || draft.trim() === name}>
                  Save name
                </Button>
              </div>
            </form>
            <div>
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Delete run…
              </Button>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its log and its step history are removed for good."
        open={confirmOpen}
        onOpenChange={(next, value) => {
          setConfirmOpen(next);
          if (value === 'confirm') {
            toast(`Deleted run ${run.id}.`);
            onDeleted();
          }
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
