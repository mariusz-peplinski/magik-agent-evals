import { useState } from 'react';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Count,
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
} from 'magik-design-system/react';
import { STATE_LABEL, formatDuration, totalSeconds, type RunDetails } from './runData';

interface Props {
  run: RunDetails;
  /** Address of the run screen, for "Runs" in the path and the back button. */
  backHref: string;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, backHref, onBack, onRename, onDelete }: Props) {
  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem
          href={backHref}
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
        <Text variant="title" as="h2">
          {run.name}
        </Text>
        <Status tone={run.state} size="lg">
          {STATE_LABEL[run.state]}
        </Status>
      </div>

      <KeyValueList className="details__numbers" aria-label="Run numbers">
        <KeyValueItem label="Duration" mono>
          {formatDuration(totalSeconds(run))}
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
          <Overview run={run} />
        </TabPanel>
        <TabPanel value="log">
          <Log run={run} />
        </TabPanel>
        <TabPanel value="settings">
          <Settings run={run} onRename={onRename} onDelete={onDelete} />
        </TabPanel>
      </Tabs>

      <div>
        <Button variant="ghost" glyph="←" href={backHref} onClick={(e) => {
          e.preventDefault();
          onBack();
        }}>
          Back to run screen
        </Button>
      </div>
    </div>
  );
}

function Overview({ run }: { run: RunDetails }) {
  return (
    <div className="details__panel">
      <section aria-labelledby="facts-h">
        <SectionRule sub labelId="facts-h">
          Key facts
        </SectionRule>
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
      </section>

      <section aria-labelledby="steps-h">
        <SectionRule sub labelId="steps-h">
          Steps
        </SectionRule>
        <Table caption={`The ${run.steps.length} steps of ${run.id}, in order.`}>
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
                <TableCell>{i + 1}</TableCell>
                <TableCell>{step.name}</TableCell>
                <TableCell>
                  <Status tone={step.state}>{STATE_LABEL[step.state]}</Status>
                </TableCell>
                <TableCell>{formatDuration(step.seconds)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

function Log({ run }: { run: RunDetails }) {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'failed'>('idle');
  const lines = run.log.slice(-20);

  async function copyAll() {
    const text = lines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('ok');
    } catch {
      setCopied('failed');
    }
    window.setTimeout(() => setCopied('idle'), 2000);
  }

  return (
    <div className="details__panel">
      <div className="details__toolbar">
        <Text variant="small" as="span" className="details__mute">
          Last {lines.length} lines <Count>{lines.length}</Count>
        </Text>
        <span className="details__copy">
          <output className="details__mute">
            {copied === 'ok' ? '✓ Copied' : copied === 'failed' ? '× Could not copy' : ''}
          </output>
          <Button size="sm" onClick={copyAll}>
            Copy all
          </Button>
        </span>
      </div>
      <section className="details__log" aria-label="Log lines">
        <RunLog>
          {lines.map((l, i) => (
            <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
              {l.message}
            </RunLogEntry>
          ))}
        </RunLog>
      </section>
    </div>
  );
}

function Settings({
  run,
  onRename,
  onDelete,
}: {
  run: RunDetails;
  onRename: (name: string) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = name.trim();
  const canSave = trimmed !== '' && trimmed !== run.name;

  return (
    <div className="details__panel">
      <section aria-labelledby="rename-h">
        <SectionRule sub labelId="rename-h">
          Rename
        </SectionRule>
        <form
          className="details__form"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSave) onRename(trimmed);
          }}
        >
          <Field
            label="Run name"
            error={trimmed === '' ? 'The name cannot be empty.' : undefined}
          >
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div>
            <Button type="submit" variant="primary" disabled={!canSave}>
              Save name
            </Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="delete-h">
        <SectionRule sub labelId="delete-h">
          Delete
        </SectionRule>
        <p className="details__mute">Removes {run.id} with its steps and log.</p>
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete run
        </Button>
      </section>

      <Dialog
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed for good."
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
