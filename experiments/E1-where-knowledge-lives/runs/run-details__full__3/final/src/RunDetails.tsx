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
import { logLines, run, steps } from './run-data';

type Props = { onBack: () => void; onDeleted: () => void };

export function RunDetails({ onBack, onDeleted }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyLog() {
    const text = logLines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  const draftValid = draft.trim().length > 0;

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#/">Runs</BreadcrumbItem>
        <BreadcrumbItem>{run.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <Text variant="heading" as="h1" className="details__h1">
          {name}
        </Text>
        <Status tone={run.state.tone}>{run.state.label}</Status>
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
                {run.facts.started}
              </KeyValueItem>
              <KeyValueItem label="Finished" mono>
                {run.facts.finished}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{run.facts.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {run.facts.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {run.facts.commit}
              </KeyValueItem>
            </KeyValueList>

            <Table caption="Steps of this run, in order">
              <TableHead>
                <TableRow>
                  <TableHeaderCell variant="num">#</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {steps.map((s, i) => (
                  <TableRow key={s.name}>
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
            <div className="details__bar">
              <Text variant="ui" as="span">
                Last {logLines.length} lines
              </Text>
              <Button onClick={copyLog}>{copied ? 'Copied' : 'Copy all'}</Button>
            </div>
            <section className="details__log" aria-label="Log lines">
              <RunLog>
                {logLines.map((l, i) => (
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
                if (draftValid) setName(draft.trim());
              }}
            >
              <Field label="Name" hint="Shown in the title and in lists.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" disabled={!draftValid || draft.trim() === name}>
                  Rename
                </Button>
              </div>
            </form>
            <div className="details__danger">
              <Text variant="ui" as="p">
                Delete this run and its log.
              </Text>
              <div>
                <Button variant="danger" onClick={() => setConfirming(true)}>
                  × Delete run
                </Button>
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run and its log are removed for good."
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
              × Delete run
            </Button>
          </>
        }
      />

      <div>
        <Button variant="ghost" onClick={onBack}>
          ← Back to runs
        </Button>
      </div>
    </div>
  );
}
