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
  SectionRule,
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
import type { RunDetails, StepState } from './runData';

const stepLabel: Record<StepState, string> = {
  done: 'Done',
  run: 'Running',
  error: 'Failed',
  wait: 'Waiting',
};

interface Props {
  run: RunDetails;
  onBack: () => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onBack, onDelete }: Props) {
  const [tab, setTab] = useState('overview');
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const draftName = draft.trim();
  const renameChanged = draftName !== '' && draftName !== name;

  function rename(e: React.FormEvent) {
    e.preventDefault();
    if (!renameChanged) return;
    setName(draftName);
    setDraft(draftName);
    toast(`Renamed to “${draftName}”.`, 'ok');
  }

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
    <div className="run">
      <div className="run__nav">
        <Breadcrumbs label="Breadcrumbs">
          <BreadcrumbItem
            href="#runs"
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              onBack();
            }}
          >
            Runs
          </BreadcrumbItem>
          <BreadcrumbItem>{run.id}</BreadcrumbItem>
        </Breadcrumbs>
        <Button variant="ghost" size="sm" glyph="←" onClick={onBack}>
          Back to runs
        </Button>
      </div>

      <header className="run__head">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={run.state} size="lg">
          {run.state === 'done' ? 'Done' : 'Failed'}
        </Status>
      </header>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {run.duration}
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
          <div className="run__panel">
            <SectionRule sub level={2}>
              Facts
            </SectionRule>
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

            <SectionRule sub level={2}>
              Steps
            </SectionRule>
            <Table caption={`The ${run.steps.length} steps of run ${run.id}, in order.`}>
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
                  <TableRow key={s.name}>
                    <TableCell variant="num">{i + 1}</TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>
                      <Status tone={s.state} plain>
                        {stepLabel[s.state]}
                      </Status>
                    </TableCell>
                    <TableCell variant="num">{s.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="run__panel">
            <div className="run__toolbar">
              <Text variant="small">Last {run.log.length} lines</Text>
              <Button size="sm" onClick={copyLog}>
                Copy all
              </Button>
            </div>
            {/* tabIndex: a scrolling box must be reachable from the keyboard */}
            <div className="run__log" tabIndex={0} role="region" aria-label="Run log">
              <RunLog>
                {run.log.map((l, i) => (
                  <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
                    {l.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="run__panel">
            <form className="run__form" onSubmit={rename}>
              <Field label="Run name" hint="Shown in the run list and in notifications.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" variant="primary" disabled={!renameChanged}>
                  Rename
                </Button>
              </div>
            </form>

            <SectionRule sub level={2}>
              Danger zone
            </SectionRule>
            <div className="run__danger">
              <Text variant="ui">Delete this run and its log.</Text>
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Delete run
              </Button>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="The run, its log and its step history will be removed. This cannot be undone."
        open={confirmOpen}
        onOpenChange={(next, value) => {
          setConfirmOpen(next);
          if (!next && value === 'confirm') {
            toast(`Deleted run ${run.id}.`, 'ok');
            onDelete();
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
