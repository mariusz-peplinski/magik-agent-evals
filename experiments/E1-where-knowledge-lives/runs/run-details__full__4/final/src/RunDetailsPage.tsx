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
  toast,
} from 'magik-design-system/react';
import { RUN } from './runData';

interface Props {
  /** Called after the run is deleted. */
  onDeleted: () => void;
}

export function RunDetailsPage({ onDeleted }: Props) {
  const [name, setName] = useState(RUN.name);
  const [draft, setDraft] = useState(RUN.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const draftName = draft.trim();
  const canRename = draftName !== '' && draftName !== name;

  function rename() {
    setName(draftName);
    toast(`Run renamed to “${draftName}”.`, 'ok');
  }

  async function copyLog() {
    const text = RUN.log.map((l) => `${l.time} ${l.kind} ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast('Copied 20 log lines.', 'ok');
    } catch {
      toast('Could not copy the log.', 'error');
    }
  }

  return (
    <div className="details">
      <Breadcrumbs label="Breadcrumbs">
        <BreadcrumbItem href="#">Runs</BreadcrumbItem>
        <BreadcrumbItem>{RUN.id}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="details__title">
        <Text variant="title" as="h1">
          {name}
        </Text>
        <Status tone={RUN.state} size="lg">
          {RUN.stateLabel}
        </Status>
      </div>

      <KeyValueList>
        <KeyValueItem label="Duration" mono>
          {RUN.duration}
        </KeyValueItem>
        <KeyValueItem label="Steps" mono>
          {RUN.steps}
        </KeyValueItem>
        <KeyValueItem label="Retries" mono>
          {RUN.retries}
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
                {RUN.started}
              </KeyValueItem>
              <KeyValueItem label="Finished" mono>
                {RUN.finished}
              </KeyValueItem>
              <KeyValueItem label="Triggered by">{RUN.triggeredBy}</KeyValueItem>
              <KeyValueItem label="Branch" mono>
                {RUN.branch}
              </KeyValueItem>
              <KeyValueItem label="Commit" mono>
                {RUN.commit}
              </KeyValueItem>
            </KeyValueList>

            <Table caption="Steps of the run, in order.">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Step</TableHeaderCell>
                  <TableHeaderCell>State</TableHeaderCell>
                  <TableHeaderCell>Duration</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {RUN.stepList.map((step) => (
                  <TableRow key={step.name}>
                    <TableCell>{step.name}</TableCell>
                    <TableCell>
                      <Status tone={step.state}>{step.label}</Status>
                    </TableCell>
                    <TableCell variant="num">{step.duration}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel value="log">
          <div className="details__panel">
            <section className="details__log" aria-label="Last 20 log lines">
              <RunLog>
                {RUN.log.map((line) => (
                  <RunLogEntry key={line.time + line.kind + line.message} time={line.time} kind={line.kind} tone={line.tone}>
                    {line.message}
                  </RunLogEntry>
                ))}
              </RunLog>
            </section>
            <div>
              <Button onClick={copyLog}>Copy all lines</Button>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="settings">
          <div className="details__panel">
            <form
              className="details__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (canRename) rename();
              }}
            >
              <Field label="Run name" hint="Shown in the run list and in notifications.">
                <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
              </Field>
              <div>
                <Button type="submit" disabled={!canRename}>
                  Rename run
                </Button>
              </div>
            </form>

            <div>
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Delete run
              </Button>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        title={`Delete run ${RUN.id}?`}
        description="This cannot be undone. The run, its steps and its log are removed for good."
        open={confirmOpen}
        onOpenChange={(next, value) => {
          setConfirmOpen(next);
          if (value === 'confirm') {
            toast(`Run ${RUN.id} deleted.`);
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
