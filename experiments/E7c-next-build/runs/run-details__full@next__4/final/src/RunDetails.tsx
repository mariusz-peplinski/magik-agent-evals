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
} from 'magik-design-system/react';
import type { RunDetails as RunDetailsData } from './run-data';

interface Props {
  run: RunDetailsData;
  onBack: () => void;
  onDelete: () => void;
}

export function RunDetails({ run, onBack, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  const draftEmpty = draft.trim() === '';

  function save() {
    if (draftEmpty) return;
    setName(draft.trim());
    setSaved(true);
  }

  async function copyLog() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <h1 className="details__h1">{name}</h1>
        <Status tone="done" size="lg">
          Finished
        </Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {run.durationLabel}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {run.stepCount}
        </KeyValueItem>
        <KeyValueItem label="Retries" mono>
          {run.retries}
        </KeyValueItem>
      </KeyValueList>

      <div>
        <Button variant="ghost" glyph="←" onClick={onBack}>
          Back to runs
        </Button>
      </div>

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

            <Table caption="Steps of this run, in order">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((s) => (
                  <TableRow key={s.name}>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>
                      <Status tone={s.state}>{s.stateLabel}</Status>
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
              <Button onClick={copyLog}>Copy all</Button>
              <output className="details__note">{copied ? `Copied ${run.log.length} lines` : ''}</output>
            </div>
            <section className="details__log" aria-label="Last 20 log lines">
              <RunLog>
                {run.log.map((l) => (
                  <RunLogEntry key={l.time + l.kind + l.message} time={l.time} kind={l.kind} tone={l.tone}>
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
                save();
              }}
            >
              <Field
                label="Run name"
                controlId="run-name"
                error={draftEmpty ? 'Error: enter a name' : undefined}
              >
                <Input
                  id="run-name"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setSaved(false);
                  }}
                />
              </Field>
              <div className="details__row">
                <Button type="submit" variant="primary" disabled={draftEmpty}>
                  Save name
                </Button>
                <output className="details__note">{saved ? 'Name saved' : ''}</output>
              </div>
            </form>

            <div className="details__danger">
              <Button variant="danger" onClick={() => setConfirming(true)}>
                Delete run
              </Button>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete run ${run.id}?`}
        description="The run, its log and its steps are removed. This cannot be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)} data-mg-autofocus>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirming(false);
                onDelete();
              }}
            >
              Delete run
            </Button>
          </>
        }
      />
    </div>
  );
}
