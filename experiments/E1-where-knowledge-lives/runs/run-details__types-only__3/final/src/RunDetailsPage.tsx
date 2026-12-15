import { useState } from 'react';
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
import { formatDuration, totalSeconds, type RunDetails } from './runData';

interface Props {
  run: RunDetails;
  onBack: () => void;
  onDelete: () => void;
}

export function RunDetailsPage({ run, onBack, onDelete }: Props) {
  const [name, setName] = useState(run.name);
  const [draft, setDraft] = useState(run.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const trimmed = draft.trim();
  const canSave = trimmed !== '' && trimmed !== name;

  function save() {
    if (!canSave) return;
    setName(trimmed);
    setDraft(trimmed);
    toast(`Run renamed to “${trimmed}”.`, 'ok');
  }

  async function copyLog() {
    const text = run.log.map((l) => `${l.time}  ${l.text}`).join('\n');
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
          {name}
        </Text>
        <Status tone={run.tone} size="lg">
          {run.state}
        </Status>
      </div>

      <dl className="details__stats">
        <div className="details__stat">
          <dt>Duration</dt>
          <dd>{formatDuration(totalSeconds(run))}</dd>
        </div>
        <div className="details__stat">
          <dt>Steps</dt>
          <dd>{run.steps.length}</dd>
        </div>
        <div className="details__stat">
          <dt>Retries</dt>
          <dd>{run.retries}</dd>
        </div>
      </dl>

      <Tabs defaultValue="overview">
        <TabList label="Run sections" rule>
          <Tab value="overview">Overview</Tab>
          <Tab value="log">
            Log <Count>{run.log.length}</Count>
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

          <SectionRule level={2} meta={String(run.steps.length)}>
            Steps
          </SectionRule>
          <Table caption="Steps of the run, in order">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Step</TableHeaderCell>
                <TableHeaderCell>State</TableHeaderCell>
                <TableHeaderCell variant="num">Took</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {run.steps.map((s, i) => (
                <TableRow key={s.id}>
                  <TableHeaderCell scope="row">
                    {i + 1}. {s.name}
                  </TableHeaderCell>
                  <TableCell>
                    <Status tone={s.tone}>{s.state}</Status>
                  </TableCell>
                  <TableCell variant="num">{formatDuration(s.seconds)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabPanel>

        <TabPanel value="log" className="details__panel">
          <div className="details__logbar">
            <Text variant="small">Last {run.log.length} lines</Text>
            <Button size="sm" glyph="#" onClick={copyLog}>
              Copy log
            </Button>
          </div>
          <div className="details__log" tabIndex={0} role="region" aria-label="Run log">
            <ol className="details__lines">
              {run.log.map((l, i) => (
                <li key={i} className="details__line">
                  <time className="mg-mono details__time">{l.time}</time>
                  <span className="mg-mono">{l.text}</span>
                </li>
              ))}
            </ol>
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
            <Field label="Run name" hint="Shown in the title of this page.">
              <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
            </Field>
            <div>
              <Button type="submit" variant="primary" disabled={!canSave}>
                Save name
              </Button>
            </div>
          </form>

          <SectionRule sub>Danger zone</SectionRule>
          <div className="details__danger">
            <Text variant="ui">Delete this run and its log.</Text>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete run
            </Button>
          </div>
        </TabPanel>
      </Tabs>

      <div>
        <Button variant="ghost" glyph="←" onClick={onBack}>
          Back to run screen
        </Button>
      </div>

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete run ${run.id}?`}
        description="The run and its log will be deleted. This cannot be undone."
        footer={
          <>
            <Button type="button" variant="ghost" data-mg-close="" data-mg-autofocus="">
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setConfirmOpen(false);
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
