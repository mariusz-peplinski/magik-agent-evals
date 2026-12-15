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
import { formatDuration, stateWord, type RunDetails } from './run-data';

interface Props {
  run: RunDetails;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onBack, onRename, onDelete }: Props) {
  const [tab, setTab] = useState('overview');
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState('');

  const trimmed = draft.trim();
  const unchanged = trimmed === run.name;

  async function copyLog() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`Copied ${run.log.length} lines.`);
    } catch {
      setCopied('Error: copying was blocked by the browser.');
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
          {run.name}
        </Text>
        <Status tone={run.state} size="lg">
          {stateWord[run.state]}
        </Status>
      </div>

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

      <Tabs value={tab} onValueChange={setTab}>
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
              <KeyValueItem label="Finished" mono={run.finishedAt !== null}>
                {run.finishedAt ?? 'Not yet'}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{run.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {run.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {run.commit}
              </KeyValueItem>
            </KeyValueList>

            <Table caption="Steps of the run, in order.">
              <TableHead>
                <TableRow>
                  <TableHeaderCell variant="num">#</TableHeaderCell>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell variant="num">Took</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {run.steps.map((step, i) => (
                  <TableRow key={step.name}>
                    <TableCell variant="num">{i + 1}</TableCell>
                    <TableCell>{step.name}</TableCell>
                    <TableCell>
                      <Status tone={step.state}>{stateWord[step.state]}</Status>
                    </TableCell>
                    <TableCell variant="num">
                      {step.seconds === null ? '–' : formatDuration(step.seconds)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <div className="details__toolbar">
              <Text variant="small">Last {run.log.length} lines.</Text>
              <Button onClick={copyLog}>Copy all</Button>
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
            <output>
              <Text variant="small">{copied}</Text>
            </output>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <form
            className="details__panel"
            onSubmit={(e) => {
              e.preventDefault();
              if (trimmed && !unchanged) onRename(trimmed);
            }}
          >
            <Field
              label="Run name"
              hint="Shown in the run list and in notifications."
              error={trimmed ? undefined : 'Error: the name cannot be empty.'}
            >
              <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
            </Field>
            <div className="details__actions">
              <Button variant="primary" type="submit" disabled={!trimmed || unchanged}>
                Save name
              </Button>
              <Button variant="danger" type="button" onClick={() => setConfirmOpen(true)}>
                Delete run
              </Button>
            </div>
          </form>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="The run, its steps and its log are removed. This cannot be undone."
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
