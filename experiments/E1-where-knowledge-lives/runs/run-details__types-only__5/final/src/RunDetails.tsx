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
  Tabs,
  toast,
} from 'magik-design-system/react';
import { stateLabels, type RunRecord } from './runData';

interface Props {
  run: RunRecord;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunDetails({ run, onBack, onRename, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [confirming, setConfirming] = useState(false);
  const trimmed = name.trim();
  const nameError = trimmed === '' ? 'Error: the name cannot be empty' : undefined;
  const lastLines = run.log.slice(-20);

  async function copyLog() {
    const text = lastLines.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast('Log copied.', 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  function save() {
    if (nameError) return;
    onRename(trimmed);
    toast('Run renamed.', 'ok');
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
        <h2 className="details__name">{run.name}</h2>
        <Status tone={run.state} size="lg">
          {stateLabels[run.state]}
        </Status>
      </div>

      <dl className="details__stats">
        <div>
          <dt>Duration</dt>
          <dd>{run.duration}</dd>
        </div>
        <div>
          <dt>Steps</dt>
          <dd>{run.steps}</dd>
        </div>
        <div>
          <dt>Retries</dt>
          <dd>{run.retries}</dd>
        </div>
      </dl>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">Log</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        <TabPanel value="overview" className="details__panel">
          <KeyValueList>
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

          <h3 className="details__sub">Steps</h3>
          <ol className="details__steps">
            {run.stepList.map((s) => (
              <li key={s.name} className="details__step">
                <span className="details__step-name">{s.name}</span>
                <Status tone={s.state}>{stateLabels[s.state]}</Status>
                <span className="details__step-time">{s.duration}</span>
              </li>
            ))}
          </ol>
        </TabPanel>

        <TabPanel value="log" className="details__panel">
          <div className="details__log-bar">
            <span className="details__muted">Last {lastLines.length} lines</span>
            <Button size="sm" onClick={copyLog}>
              Copy log
            </Button>
          </div>
          <div className="details__log" role="region" aria-label="Run log" tabIndex={0}>
            <RunLog>
              {lastLines.map((l, i) => (
                <RunLogEntry key={i} time={l.time} kind={l.kind} tone={l.tone}>
                  {l.message}
                </RunLogEntry>
              ))}
            </RunLog>
          </div>
        </TabPanel>

        <TabPanel value="settings" className="details__panel">
          <form
            className="details__form"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <Field label="Run name" error={nameError}>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <div>
              <Button type="submit" variant="primary" disabled={!!nameError || trimmed === run.name}>
                Save name
              </Button>
            </div>
          </form>

          <div className="details__danger">
            <h3 className="details__sub">Delete run</h3>
            <p className="details__muted">Removes {run.id} and its log.</p>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Delete run
            </Button>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete run ${run.id}?`}
        description="This cannot be undone. The run and its log are removed for good."
        footer={
          <>
            <Button variant="ghost" data-mg-close="">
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
