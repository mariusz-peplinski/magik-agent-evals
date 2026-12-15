import { useState, type FormEvent } from 'react';
import {
  Breadcrumbs,
  BreadcrumbItem,
  Button,
  Count,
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
  Tabs,
  toast,
} from 'magik-design-system/react';
import { formatDuration, type RunDetailsData } from './run-data';

interface RunDetailsProps {
  run: RunDetailsData;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetails({ run, onBack, onRename, onDelete }: RunDetailsProps) {
  const [draftName, setDraftName] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const trimmed = draftName.trim();
  const nameError = trimmed === '' ? 'Error: the run needs a name' : undefined;

  function submitRename(event: FormEvent) {
    event.preventDefault();
    if (nameError || trimmed === run.name) return;
    onRename(trimmed);
    setDraftName(trimmed);
    toast('Run renamed.', 'ok');
  }

  async function copyLog() {
    const text = run.log.map((line) => `${line.time} ${line.kind} ${line.message}`).join('\n');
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
          onClick={(event) => {
            event.preventDefault();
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

      <dl className="details__numbers">
        <div className="details__number">
          <dt>Duration</dt>
          <dd className="mg-mono">{formatDuration(run.durationSeconds)}</dd>
        </div>
        <div className="details__number">
          <dt>Steps</dt>
          <dd className="mg-mono">{run.steps.length}</dd>
        </div>
        <div className="details__number">
          <dt>Retries</dt>
          <dd className="mg-mono">{run.retries}</dd>
        </div>
      </dl>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">
            Log <Count plain>{run.log.length}</Count>
          </Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview" className="details__panel">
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

          <h3 className="details__heading">Steps</h3>
          <Table caption={`Steps of ${run.id}, in order`}>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Step</th>
                <th scope="col">State</th>
                <th scope="col">Took</th>
              </tr>
            </thead>
            <tbody>
              {run.steps.map((step, index) => (
                <tr key={step.name}>
                  <td className="mg-mono">{index + 1}</td>
                  <td>{step.name}</td>
                  <td>
                    <Status tone={step.state}>{step.label}</Status>
                  </td>
                  <td className="mg-mono">{formatDuration(step.seconds)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TabPanel>

        <TabPanel value="log" className="details__panel">
          <div className="details__toolbar">
            <span className="details__hint">Last {run.log.length} lines</span>
            <Button size="sm" glyph="#" onClick={copyLog}>
              Copy all
            </Button>
          </div>
          <div className="details__log" tabIndex={0} role="region" aria-label="Log lines">
            <RunLog>
              {run.log.map((line, index) => (
                <RunLogEntry key={index} time={line.time} kind={line.kind} {...(line.tone ? { tone: line.tone } : {})}>
                  {line.message}
                </RunLogEntry>
              ))}
            </RunLog>
          </div>
        </TabPanel>

        <TabPanel value="settings" className="details__panel">
          <form className="details__form" onSubmit={submitRename}>
            <Field label="Run name" hint="Shown in the run list and the page title." error={nameError}>
              <Input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
            </Field>
            <div>
              <Button type="submit" variant="primary" disabled={Boolean(nameError) || trimmed === run.name}>
                Rename
              </Button>
            </div>
          </form>

          <h3 className="details__heading">Delete</h3>
          <p className="details__hint">Removes the run and its log for good.</p>
          <div>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete run
            </Button>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open, returnValue) => {
          setConfirmOpen(open);
          if (!open && returnValue === 'delete') onDelete();
        }}
        title={`Delete run ${run.id}?`}
        description="This deletes the run and its log. It cannot be undone."
        footer={
          <>
            <Button variant="ghost" type="button" data-mg-close="" data-mg-autofocus="">
              Cancel
            </Button>
            <Button variant="danger" type="submit" value="delete">
              Delete run
            </Button>
          </>
        }
      />
    </div>
  );
}
