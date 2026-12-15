import { useState } from 'react';
import {
  Breadcrumbs,
  BreadcrumbItem,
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
import { formatDuration, lastRun } from './runData';

interface Props {
  onBack: () => void;
}

export function RunDetailsPage({ onBack }: Props) {
  const run = lastRun;
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [saved, setSaved] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');

  const totalSeconds = run.steps.reduce((sum, s) => sum + s.seconds, 0);
  const draftName = draft.trim();

  function rename(e: React.FormEvent) {
    e.preventDefault();
    if (!draftName) return;
    setName(draftName);
    setDraft(draftName);
    setSaved(true);
  }

  async function copyLog() {
    const text = run.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
    window.setTimeout(() => setCopied('idle'), 2000);
  }

  return (
    <>
      <div className="run__top">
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
        <Button variant="ghost" glyph="←" size="sm" onClick={onBack}>
          Back to run screen
        </Button>
      </div>

      <section className="run__head" aria-label="Run summary">
        <div className="run__title">
          <Text variant="title" as="h1">
            {name}
          </Text>
          <Status tone={run.state} size="lg">
            {run.stateLabel}
          </Status>
        </div>
        <dl className="run__stats">
          <div>
            <dt>Duration</dt>
            <dd>{formatDuration(totalSeconds)}</dd>
          </div>
          <div>
            <dt>Steps</dt>
            <dd>{run.steps.length}</dd>
          </div>
          <div>
            <dt>Retries</dt>
            <dd>{run.retries}</dd>
          </div>
        </dl>
      </section>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview" className="run__panel">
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

          <Text variant="subhead" as="h2">
            Steps
          </Text>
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
                <TableRow key={s.name}>
                  <TableCell variant="num">{i + 1}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>
                    <Status tone={s.state}>{s.stateLabel}</Status>
                  </TableCell>
                  <TableCell variant="num">{formatDuration(s.seconds)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabPanel>

        <TabPanel value="log" className="run__panel">
          <div className="run__logbar">
            <Text variant="small">Last {run.log.length} lines</Text>
            <Button size="sm" glyph="#" onClick={copyLog}>
              Copy all
            </Button>
            <span className="run__copied" role="status">
              {copied === 'done' && 'Copied to clipboard'}
              {copied === 'failed' && 'Could not copy'}
            </span>
          </div>
          {/* tabIndex so keyboard users can scroll the box. */}
          <div className="run__log" tabIndex={0} role="region" aria-label="Run log">
            <RunLog>
              {run.log.map((l, i) => (
                <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
                  {l.message}
                </RunLogEntry>
              ))}
            </RunLog>
          </div>
        </TabPanel>

        <TabPanel value="settings" className="run__panel">
          <form className="run__form" onSubmit={rename}>
            <Field label="Run name" hint="Shown at the top of this page.">
              <Input
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setSaved(false);
                }}
              />
            </Field>
            <div className="run__row">
              <Button type="submit" variant="primary" disabled={!draftName || draftName === name}>
                Rename
              </Button>
              <span role="status" className="run__copied">
                {saved && 'Renamed'}
              </span>
            </div>
          </form>

          <div className="run__danger">
            <Text variant="subhead" as="h2">
              Delete this run
            </Text>
            <Text variant="small" as="p">
              Removes the run, its log and its steps.
            </Text>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete run
            </Button>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete ${run.id}?`}
        description="This cannot be undone. The run, its log and its steps will be gone."
        footer={
          <>
            <Button type="submit" value="cancel" variant="secondary" data-mg-autofocus="">
              Cancel
            </Button>
            <Button
              type="submit"
              value="delete"
              variant="danger"
              onClick={() => {
                setConfirmOpen(false);
                onBack();
              }}
            >
              Delete run
            </Button>
          </>
        }
      />
    </>
  );
}
