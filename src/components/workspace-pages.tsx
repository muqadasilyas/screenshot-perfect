import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bug,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  ChartNoAxesCombined,
  Clock3,
  FilePlus2,
  Filter,
  FolderKanban,
  ListTodo,
  MoreHorizontal,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { useWorkspace } from "@/data/workspace-store";
import {
  summarizeTestResults,
  type Defect,
  type DefectStatus,
  type Priority,
  type Project,
  type Task,
  type TaskStatus,
  type TeamMember,
  type TestCase,
  type TestStatus,
  type UserRole,
} from "@/data/mock-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { WorkspaceShell } from "@/components/workspace-shell";

const taskStatuses: TaskStatus[] = ["Backlog", "To Do", "In Progress", "In Review", "Done"];
const taskStatusTone: Record<TaskStatus, string> = {
  Backlog: "bg-muted-foreground/50",
  "To Do": "bg-primary",
  "In Progress": "bg-warning",
  "In Review": "bg-info",
  Done: "bg-success",
};
const taskPriorityEdge: Record<Priority, string> = {
  Low: "border-l-border",
  Medium: "border-l-info/50",
  High: "border-l-warning",
  Critical: "border-l-destructive",
};
const testStatuses: TestStatus[] = ["Not Run", "Passed", "Failed", "Blocked"];
const priorities: Priority[] = ["Low", "Medium", "High", "Critical"];
const roles: UserRole[] = ["Project Manager", "Developer", "QA Engineer"];
const defectStatuses: DefectStatus[] = ["Open", "Assigned", "In Progress", "Resolved", "Closed", "Reopened"];

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-5 border-b border-border/80 pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 border-l-2 border-primary/70 pl-4">
        <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase text-primary"><span className="size-1.5 rounded-full bg-primary" />{eyebrow}</p>
        <h1 className="text-3xl font-semibold leading-tight text-foreground">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`grid min-w-0 gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  );
}

function SearchField({ value, onChange, placeholder = "Search" }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <div className="relative min-w-[190px] flex-1 sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="pl-9" aria-label={placeholder} />
    </div>
  );
}

function StatusPill({ value }: { value: string }) {
  const statusClass = value === "Passed" || value === "Done" || value === "Resolved" || value === "Active"
    ? "border-success/20 bg-success/10 text-success"
    : value === "Failed" || value === "Critical" || value === "Reopened"
      ? "border-destructive/20 bg-destructive/10 text-destructive"
      : value === "Blocked" || value === "In Progress" || value === "In Review" || value === "Assigned"
        ? "border-warning/25 bg-warning/15 text-warning-foreground"
        : "border-border bg-muted text-muted-foreground";
  return <Badge variant="outline" className={`whitespace-nowrap rounded-sm px-2 py-1 font-medium ${statusClass}`}>{value}</Badge>;
}

function PriorityPill({ value }: { value: string }) {
  const className = value === "Critical" ? "text-destructive" : value === "High" ? "text-warning-foreground" : "text-muted-foreground";
  return <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${className}`}><span className="size-1.5 rounded-full bg-current" />{value}</span>;
}

function Metric({ label, value, note, icon: Icon, tone = "primary" }: { label: string; value: string | number; note: string; icon: typeof Activity; tone?: "primary" | "success" | "warning" | "danger" }) {
  const iconTone = tone === "success" ? "bg-success/10 text-success" : tone === "warning" ? "bg-warning/15 text-warning-foreground" : tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary";
  return (
    <div className="min-w-0 border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
        </div>
        <span className={`grid size-9 shrink-0 place-items-center rounded-md ${iconTone}`}><Icon className="size-4" /></span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function AvatarLabel({ name, subtitle }: { name: string; subtitle?: string }) {
  const initials = name.split(" ").map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase();
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar className="size-8 shrink-0"><AvatarFallback className="bg-accent text-[10px] font-semibold text-accent-foreground">{initials || "DF"}</AvatarFallback></Avatar>
      <div className="min-w-0"><p className="truncate text-xs font-medium">{name}</p>{subtitle && <p className="truncate text-[10px] text-muted-foreground">{subtitle}</p>}</div>
    </div>
  );
}

function ProjectCreateDialog() {
  const { addProject } = useWorkspace();
  const [open, setOpen] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    addProject({ name: String(form.get("name") ?? "").trim(), description: String(form.get("description") ?? "").trim() });
    setOpen(false);
    toast.success("Project created");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />New project</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Start a project</DialogTitle><DialogDescription>Add a project to your workspace.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Project name"><Input name="name" placeholder="e.g. Mobile onboarding" required maxLength={70} /></Field>
          <Field label="Description"><Textarea name="description" placeholder="What is the team building?" required maxLength={220} /></Field>
          <DialogFooter><Button type="submit"><Plus />Create project</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskCreateDialog() {
  const { addTask, projects, team } = useWorkspace();
  const [open, setOpen] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    addTask({
      title: String(form.get("title") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      project: String(form.get("project") ?? projects[0]?.name ?? ""),
      assignee: String(form.get("assignee") ?? team[0]?.name ?? "Alex Morgan"),
      priority: String(form.get("priority") ?? "Medium") as Priority,
      dueDate: String(form.get("dueDate") ?? ""),
      status: "To Do",
    });
    setOpen(false);
    toast.success("Task added to the board");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />New task</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create a task</DialogTitle><DialogDescription>Give the team a clear next step.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Task title" className="sm:col-span-2"><Input name="title" required maxLength={100} placeholder="What needs to be done?" /></Field>
          <Field label="Description" className="sm:col-span-2"><Textarea name="description" required maxLength={260} placeholder="Add context and acceptance details" /></Field>
          <Field label="Project"><select name="project" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{projects.map((project) => <option key={project.id}>{project.name}</option>)}</select></Field>
          <Field label="Assignee"><select name="assignee" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{team.map((member) => <option key={member.id}>{member.name}</option>)}</select></Field>
          <Field label="Priority"><select name="priority" defaultValue="Medium" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></Field>
          <Field label="Due date"><Input type="date" name="dueDate" /></Field>
          <DialogFooter className="sm:col-span-2"><Button type="submit"><Plus />Create task</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MemberCreateDialog() {
  const { addMember } = useWorkspace();
  const [open, setOpen] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    addMember({ name: String(form.get("name") ?? "").trim(), email: String(form.get("email") ?? "").trim(), role: String(form.get("role") ?? "Developer") as UserRole });
    setOpen(false);
    toast.success("Invitation added to the team");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />Add member</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Invite a teammate</DialogTitle><DialogDescription>Add a team member to this local demo workspace.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Full name"><Input name="name" required maxLength={70} /></Field>
          <Field label="Work email"><Input name="email" type="email" required maxLength={120} /></Field>
          <Field label="Workspace role"><select name="role" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{roles.map((role) => <option key={role}>{role}</option>)}</select></Field>
          <DialogFooter><Button type="submit"><Plus />Invite member</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TestCaseCreateDialog() {
  const { addTestCase, projects, team } = useWorkspace();
  const [open, setOpen] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const steps = String(form.get("steps") ?? "").split("\n").map((step) => step.trim()).filter(Boolean);
    if (steps.length === 0) {
      toast.error("Add at least one test step");
      return;
    }
    addTestCase({
      title: String(form.get("title") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      project: String(form.get("project") ?? projects[0]?.name ?? ""),
      module: String(form.get("module") ?? "").trim(),
      preconditions: String(form.get("preconditions") ?? "").trim(),
      steps,
      expected: String(form.get("expected") ?? "").trim(),
      priority: String(form.get("priority") ?? "Medium") as Priority,
      type: String(form.get("type") ?? "Functional") as TestCase["type"],
      assignedTo: String(form.get("assignedTo") ?? team[0]?.name ?? "Alex Morgan"),
    });
    setOpen(false);
    toast.success("Test case created");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />New test case</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Write a test case</DialogTitle><DialogDescription>Capture repeatable steps and an expected outcome.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2"><Input name="title" required maxLength={120} /></Field>
          <Field label="Description" className="sm:col-span-2"><Textarea name="description" required maxLength={260} /></Field>
          <Field label="Project"><select name="project" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{projects.map((project) => <option key={project.id}>{project.name}</option>)}</select></Field>
          <Field label="Module"><Input name="module" required maxLength={60} placeholder="Checkout" /></Field>
          <Field label="Priority"><select name="priority" defaultValue="Medium" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></Field>
          <Field label="Test type"><select name="type" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{["Functional", "Regression", "Smoke", "Integration"].map((type) => <option key={type}>{type}</option>)}</select></Field>
          <Field label="Assigned QA engineer" className="sm:col-span-2"><select name="assignedTo" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{team.filter((member) => member.role === "QA Engineer").map((member) => <option key={member.id}>{member.name}</option>)}</select></Field>
          <Field label="Preconditions" className="sm:col-span-2"><Textarea name="preconditions" required /></Field>
          <Field label="Test steps (one per line)" className="sm:col-span-2"><Textarea name="steps" required className="min-h-24" placeholder="Open the page\nComplete the action\nReview the result" /></Field>
          <Field label="Expected result" className="sm:col-span-2"><Textarea name="expected" required /></Field>
          <DialogFooter className="sm:col-span-2"><Button type="submit"><Plus />Save test case</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DefectCreateDialog({ initialProject }: { initialProject?: string }) {
  const { addDefect, projects, testCases, team } = useWorkspace();
  const [open, setOpen] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    addDefect({
      title: String(form.get("title") ?? "").trim(),
      project: String(form.get("project") ?? projects[0]?.name ?? ""),
      relatedCase: String(form.get("relatedCase") ?? "—"),
      severity: String(form.get("severity") ?? "Medium") as Defect["severity"],
      priority: String(form.get("priority") ?? "Medium") as Priority,
      assignee: String(form.get("assignee") ?? team[0]?.name ?? "Alex Morgan"),
      description: String(form.get("description") ?? "").trim(),
      steps: String(form.get("steps") ?? "").trim(),
      expected: String(form.get("expected") ?? "").trim(),
      actual: String(form.get("actual") ?? "").trim(),
    });
    setOpen(false);
    toast.success("Defect reported");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />Report defect</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Report a defect</DialogTitle><DialogDescription>Record enough detail for a teammate to reproduce it.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Summary" className="sm:col-span-2"><Input name="title" required maxLength={120} /></Field>
          <Field label="Project"><select name="project" defaultValue={initialProject} className="h-9 rounded-md border border-input bg-background px-3 text-sm">{projects.map((project) => <option key={project.id}>{project.name}</option>)}</select></Field>
          <Field label="Related test case"><select name="relatedCase" className="h-9 rounded-md border border-input bg-background px-3 text-sm"><option value="—">Not linked</option>{testCases.map((testCase) => <option key={testCase.id} value={testCase.id}>{testCase.id} · {testCase.title}</option>)}</select></Field>
          <Field label="Severity"><select name="severity" defaultValue="Medium" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></Field>
          <Field label="Priority"><select name="priority" defaultValue="Medium" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></Field>
          <Field label="Assignee" className="sm:col-span-2"><select name="assignee" className="h-9 rounded-md border border-input bg-background px-3 text-sm">{team.map((member) => <option key={member.id}>{member.name}</option>)}</select></Field>
          <Field label="Description" className="sm:col-span-2"><Textarea name="description" required /></Field>
          <Field label="Steps to reproduce" className="sm:col-span-2"><Textarea name="steps" required /></Field>
          <Field label="Expected result"><Textarea name="expected" required /></Field>
          <Field label="Actual result"><Textarea name="actual" required /></Field>
          <DialogFooter className="sm:col-span-2"><Button type="submit"><Bug />Save defect</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DashboardPage() {
  const { projects, tasks, testCases, testRuns, defects, activity } = useWorkspace();
  const summary = summarizeTestResults(testCases);
  const chartData = useMemo(() => {
    const grouped = new Map<string, { day: string; Passed: number; Failed: number; Blocked: number }>();
    for (const run of [...testRuns].reverse()) {
      const day = run.date.slice(5);
      const point = grouped.get(day) ?? { day, Passed: 0, Failed: 0, Blocked: 0 };
      point[run.result] += 1;
      grouped.set(day, point);
    }
    return [...grouped.values()].slice(-7);
  }, [testRuns]);
  const openTasks = tasks.filter((task) => task.status !== "Done").length;
  const openDefects = defects.filter((defect) => !["Resolved", "Closed"].includes(defect.status)).length;
  const recentTasks = tasks.slice(0, 4);

  return <WorkspaceShell>
    <PageHeading eyebrow="Tuesday, December 10" title="Good morning, Alex" description="Here’s what’s moving across your projects and quality checks today." action={<Button asChild variant="outline"><Link to="/reports"><ChartNoAxesCombined />View reports</Link></Button>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Active projects" value={projects.filter((project) => project.status === "Active").length} note="Across the workspace" icon={FolderKanban} />
      <Metric label="Open tasks" value={openTasks} note="Needs progress or review" icon={ListTodo} tone="warning" />
      <Metric label="Test pass rate" value={`${summary.passRate}%`} note={`${summary.passed} passed of ${summary.total - summary.notRun} executed`} icon={ShieldCheck} tone="success" />
      <Metric label="Open defects" value={openDefects} note={`${defects.filter((defect) => defect.severity === "Critical" && defect.status !== "Resolved").length} critical need attention`} icon={Bug} tone="danger" />
    </div>

    <div className="mt-7 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
      <section className="min-w-0 border bg-card p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div><h2 className="text-sm font-semibold">Test execution trend</h2><p className="mt-1 text-xs text-muted-foreground">Recent runs across your projects</p></div>
          <Badge variant="outline" className="rounded-sm">{testRuns.length} runs</Badge>
        </div>
        <div className="h-64 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={5}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
              <Tooltip cursor={{ fill: "var(--muted)" }} />
              <Bar dataKey="Passed" fill="var(--success)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Failed" fill="var(--destructive)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Blocked" fill="var(--warning)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="min-w-0 border bg-card p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between"><div><h2 className="text-sm font-semibold">Quality snapshot</h2><p className="mt-1 text-xs text-muted-foreground">Current test case outcomes</p></div><Link to="/test-cases" className="text-xs font-medium text-primary">Test cases <ArrowRight className="ml-1 inline size-3.5" /></Link></div>
        <div className="flex items-center gap-4">
          <div className="h-40 w-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={[{ name: "Passed", value: summary.passed }, { name: "Failed", value: summary.failed }, { name: "Blocked", value: summary.blocked }, { name: "Not Run", value: summary.notRun }]} dataKey="value" innerRadius={45} outerRadius={66} paddingAngle={3}>
                {["var(--success)", "var(--destructive)", "var(--warning)", "var(--muted)"].map((color) => <Cell key={color} fill={color} />)}
              </Pie><Tooltip /></PieChart>
            </ResponsiveContainer>
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            {[ ["Passed", summary.passed, "bg-success"], ["Failed", summary.failed, "bg-destructive"], ["Blocked", summary.blocked, "bg-warning"], ["Not run", summary.notRun, "bg-muted-foreground/40"] ].map(([label, count, color]) => (
              <div key={String(label)} className="flex items-center justify-between gap-2 text-xs"><span className="flex items-center gap-2 text-muted-foreground"><span className={`size-2 rounded-full ${color}`} />{label}</span><span className="font-semibold tabular-nums text-foreground">{count}</span></div>
            ))}
          </div>
        </div>
        <div className="mt-4 border-t pt-4"><div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Execution progress</span><span className="font-semibold">{summary.total === 0 ? 0 : Math.round(((summary.total - summary.notRun) / summary.total) * 100)}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${summary.total === 0 ? 0 : ((summary.total - summary.notRun) / summary.total) * 100}%` }} /></div></div>
      </section>
    </div>

    <div className="mt-7 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
      <section className="min-w-0 border bg-card">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4"><div><h2 className="text-sm font-semibold">Priority tasks</h2><p className="mt-1 text-xs text-muted-foreground">The next work across your team</p></div><Button asChild size="sm" variant="ghost"><Link to="/tasks">All tasks<ArrowRight /></Link></Button></div>
        <Table><TableHeader><TableRow><TableHead>Task</TableHead><TableHead className="hidden sm:table-cell">Assignee</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{recentTasks.map((task) => <TableRow key={task.id}><TableCell className="max-w-[220px]"><p className="truncate text-xs font-medium">{task.title}</p><p className="mt-1 text-[10px] text-muted-foreground">{task.id} · {task.project}</p></TableCell><TableCell className="hidden sm:table-cell"><AvatarLabel name={task.assignee} /></TableCell><TableCell><PriorityPill value={task.priority} /></TableCell><TableCell><StatusPill value={task.status} /></TableCell></TableRow>)}</TableBody></Table>
      </section>
      <section className="min-w-0 border bg-card">
        <div className="flex items-center justify-between border-b px-5 py-4"><div><h2 className="text-sm font-semibold">Recent activity</h2><p className="mt-1 text-xs text-muted-foreground">Latest updates from your team</p></div><Button asChild size="sm" variant="ghost"><Link to="/activity">Activity<ArrowRight /></Link></Button></div>
        <div className="divide-y">{activity.slice(0, 5).map((item) => <div key={item.id} className="flex gap-3 px-5 py-3.5"><AvatarLabel name={item.actor} /><div className="min-w-0 flex-1"><p className="text-xs text-foreground">{item.detail} <span className="font-medium">{item.context}</span></p><p className="mt-1 text-[10px] text-muted-foreground">{item.time}</p></div></div>)}</div>
      </section>
    </div>
  </WorkspaceShell>;
}

export function ProjectsPage() {
  const { projects, tasks, testCases, defects } = useWorkspace();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [selected, setSelected] = useState<Project | null>(null);
  const filtered = projects.filter((project) => project.name.toLowerCase().includes(search.toLowerCase()) && (status === "All statuses" || project.status === status));
  return <WorkspaceShell>
    <PageHeading eyebrow="Workspace" title="Projects" description="Plan delivery and keep quality work connected to every project." action={<ProjectCreateDialog />} />
    <div className="mb-5 flex flex-wrap items-end gap-3"><SearchField value={search} onChange={setSearch} placeholder="Search projects" /><SelectField label="Status" value={status} onChange={setStatus} options={["All statuses", "Active", "Planning", "On hold", "Completed"].map((value) => ({ value, label: value }))} className="w-44" /><p className="ml-auto pb-2 text-xs text-muted-foreground">{filtered.length} projects</p></div>
    <div className="grid gap-4 xl:grid-cols-2">{filtered.map((project) => {
      const projectTasks = tasks.filter((task) => task.project === project.name);
      const projectTests = testCases.filter((testCase) => testCase.project === project.name);
      const projectDefects = defects.filter((defect) => defect.project === project.name && !["Resolved", "Closed"].includes(defect.status));
      return <article key={project.id} className="border bg-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4"><div className="flex min-w-0 gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><FolderKanban className="size-5" /></span><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{project.id}</p><h2 className="mt-1 truncate text-base font-semibold">{project.name}</h2></div></div><StatusPill value={project.status} /></div>
        <p className="mt-4 min-h-10 text-sm leading-6 text-muted-foreground">{project.description}</p>
        <div className="mt-4"><div className="mb-2 flex justify-between text-xs"><span className="text-muted-foreground">Delivery progress</span><span className="font-semibold">{project.progress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} /></div></div>
        <div className="mt-5 grid grid-cols-3 gap-3 border-y py-4 text-xs"><div><p className="text-muted-foreground">Tasks</p><p className="mt-1 font-semibold">{projectTasks.filter((task) => task.status === "Done").length}<span className="font-normal text-muted-foreground"> / {projectTasks.length}</span></p></div><div><p className="text-muted-foreground">Test cases</p><p className="mt-1 font-semibold">{projectTests.length}</p></div><div><p className="text-muted-foreground">Open defects</p><p className="mt-1 font-semibold">{projectDefects.length}</p></div></div>
        <div className="mt-4 flex items-center justify-between gap-3"><p className="text-xs text-muted-foreground">Led by <span className="font-medium text-foreground">{project.manager}</span></p><Button variant="outline" size="sm" onClick={() => setSelected(project)}>Project details<ArrowRight /></Button></div>
      </article>;
    })}</div>
    {filtered.length === 0 && <div className="border border-dashed py-16 text-center"><FolderKanban className="mx-auto size-8 text-muted-foreground" /><p className="mt-3 text-sm font-medium">No projects match your filters</p><p className="mt-1 text-xs text-muted-foreground">Try a different search or status.</p></div>}
    <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><DialogContent><DialogHeader><DialogTitle>{selected?.name}</DialogTitle><DialogDescription>{selected?.description}</DialogDescription></DialogHeader>{selected && <div className="grid gap-4 sm:grid-cols-2"><div className="border p-4"><p className="text-xs text-muted-foreground">Project manager</p><p className="mt-2 text-sm font-medium">{selected.manager}</p></div><div className="border p-4"><p className="text-xs text-muted-foreground">Current phase</p><div className="mt-2"><StatusPill value={selected.status} /></div></div><div className="border p-4"><p className="text-xs text-muted-foreground">Start date</p><p className="mt-2 text-sm font-medium">{selected.startDate}</p></div><div className="border p-4"><p className="text-xs text-muted-foreground">Target date</p><p className="mt-2 text-sm font-medium">{selected.dueDate || "Not set"}</p></div><div className="sm:col-span-2"><Button asChild variant="outline"><Link to="/tasks">View project tasks<ArrowRight /></Link></Button></div></div>}</DialogContent></Dialog>
  </WorkspaceShell>;
}

export function TasksPage() {
  const { tasks, projects, updateTaskStatus } = useWorkspace();
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All projects");
  const filtered = tasks.filter((task) => task.title.toLowerCase().includes(search.toLowerCase()) && (projectFilter === "All projects" || task.project === projectFilter));
  const handleDrop = (event: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain");
    if (taskId) updateTaskStatus(taskId, status);
  };
  return <WorkspaceShell>
    <PageHeading eyebrow="Delivery" title="Task board" description="Move work through delivery, from the first idea to a completed release." action={<TaskCreateDialog />} />
    <div className="mb-6 flex flex-wrap items-end gap-3"><SearchField value={search} onChange={setSearch} placeholder="Search tasks" /><SelectField label="Project" value={projectFilter} onChange={setProjectFilter} options={["All projects", ...projects.map((project) => project.name)].map((value) => ({ value, label: value }))} className="w-56" /><span className="ml-auto flex items-center gap-2 pb-2 text-xs text-muted-foreground"><Filter className="size-3.5" />{filtered.length} tasks</span></div>
    <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
      <div className="grid min-w-[1260px] grid-cols-5 gap-4">{taskStatuses.map((status) => {
      const columnTasks = filtered.filter((task) => task.status === status);
      return <section key={status} className="min-w-0 rounded-md border border-border/70 bg-secondary/65 p-3" onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleDrop(event, status)}>
        <div className="mb-3 flex items-center justify-between border-b border-border/70 px-1 pb-3 pt-1"><h2 className="flex items-center gap-2 text-xs font-semibold"><span className={`size-2 rounded-full ${taskStatusTone[status]}`} />{status}</h2><Badge variant="secondary" className="min-w-6 justify-center rounded-full px-1.5 tabular-nums">{columnTasks.length}</Badge></div>
        <div className="min-h-40 space-y-2.5">{columnTasks.map((task) => <TaskCard key={task.id} task={task} onStatus={updateTaskStatus} />)}</div>
      </div>;
    })}</div>
    </div>
  </WorkspaceShell>;
}

function TaskCard({ task, onStatus }: { task: Task; onStatus: (id: string, status: TaskStatus) => void }) {
  return <article draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", task.id)} className={`cursor-grab rounded-md border border-l-2 bg-card p-4 transition-shadow hover:shadow-md active:cursor-grabbing ${taskPriorityEdge[task.priority]}`}>
    <div className="flex items-start justify-between gap-2"><span className="text-[11px] font-medium text-muted-foreground">{task.id}</span><PriorityPill value={task.priority} /></div>
    <h3 className="mt-2 text-sm font-semibold leading-5">{task.title}</h3>
    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{task.description}</p>
    <div className="mt-3 border-t pt-3"><div className="flex items-center justify-between gap-2"><AvatarLabel name={task.assignee} /><span className="shrink-0 text-[11px] text-muted-foreground">{task.dueDate.slice(5)}</span></div><Select value={task.status} onValueChange={(value) => onStatus(task.id, value as TaskStatus)}><SelectTrigger className="mt-3 h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{taskStatuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select></div>
  </article>;
}

export function TeamPage() {
  const { team, updateTeamMember } = useWorkspace();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All roles");
  const filtered = team.filter((member) => `${member.name} ${member.email}`.toLowerCase().includes(search.toLowerCase()) && (roleFilter === "All roles" || member.role === roleFilter));
  return <WorkspaceShell>
    <PageHeading eyebrow="People" title="Team" description="Manage workspace roles and see how work is distributed." action={<MemberCreateDialog />} />
    <div className="mb-5 flex flex-wrap items-end gap-3"><SearchField value={search} onChange={setSearch} placeholder="Search teammates" /><SelectField label="Role" value={roleFilter} onChange={setRoleFilter} options={["All roles", ...roles].map((value) => ({ value, label: value }))} className="w-52" /><p className="ml-auto pb-2 text-xs text-muted-foreground">{filtered.length} teammates</p></div>
    <div className="border bg-card"><Table><TableHeader><TableRow><TableHead>Teammate</TableHead><TableHead>Role</TableHead><TableHead className="hidden md:table-cell">Projects</TableHead><TableHead className="hidden md:table-cell">Active tasks</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{filtered.map((member) => <TableRow key={member.id}><TableCell><AvatarLabel name={member.name} subtitle={member.email} /></TableCell><TableCell><Select value={member.role} onValueChange={(value) => { updateTeamMember(member.id, { role: value as UserRole }); toast.success(`${member.name}'s role updated`); }}><SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger><SelectContent>{roles.map((role) => <SelectItem key={role} value={role}>{role}</SelectItem>)}</SelectContent></Select></TableCell><TableCell className="hidden md:table-cell text-xs">{member.projects}</TableCell><TableCell className="hidden md:table-cell text-xs">{member.tasks}</TableCell><TableCell><StatusPill value={member.status} /></TableCell></TableRow>)}</TableBody></Table></div>
    <div className="mt-6 grid gap-3 sm:grid-cols-3"><Metric label="Team members" value={team.length} note="People in this workspace" icon={Users} /><Metric label="Project managers" value={team.filter((member) => member.role === "Project Manager").length} note="Coordinating delivery" icon={FolderKanban} /><Metric label="QA engineers" value={team.filter((member) => member.role === "QA Engineer").length} note="Protecting product quality" icon={ShieldCheck} tone="success" /></div>
  </WorkspaceShell>;
}

export function TestCasesPage() {
  const { testCases, projects, team } = useWorkspace();
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All projects");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [selectedCase, setSelectedCase] = useState<TestCase | null>(null);
  const filtered = testCases.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()) && (projectFilter === "All projects" || item.project === projectFilter) && (statusFilter === "All statuses" || item.lastStatus === statusFilter));
  return <WorkspaceShell>
    <PageHeading eyebrow="Quality engineering" title="Test cases" description="A reusable test library for every module, flow, and release." action={<TestCaseCreateDialog />} />
    <div className="mb-5 flex flex-wrap items-end gap-3"><SearchField value={search} onChange={setSearch} placeholder="Search test cases" /><SelectField label="Project" value={projectFilter} onChange={setProjectFilter} options={["All projects", ...projects.map((project) => project.name)].map((value) => ({ value, label: value }))} className="w-56" /><SelectField label="Status" value={statusFilter} onChange={setStatusFilter} options={["All statuses", ...testStatuses].map((value) => ({ value, label: value }))} className="w-40" /><span className="ml-auto pb-2 text-xs text-muted-foreground">{filtered.length} cases</span></div>
    <div className="border bg-card"><Table><TableHeader><TableRow><TableHead>Test case</TableHead><TableHead className="hidden lg:table-cell">Project / module</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Assigned QA</TableHead></TableRow></TableHeader><TableBody>{filtered.map((item) => <TableRow key={item.id} className="cursor-pointer" onClick={() => setSelectedCase(item)}><TableCell className="max-w-[320px]"><p className="text-xs font-semibold">{item.id} · {item.title}</p><p className="mt-1 truncate text-[10px] text-muted-foreground lg:hidden">{item.project} · {item.module}</p></TableCell><TableCell className="hidden lg:table-cell"><p className="text-xs">{item.project}</p><p className="mt-1 text-[10px] text-muted-foreground">{item.module} · {item.type}</p></TableCell><TableCell><PriorityPill value={item.priority} /></TableCell><TableCell><StatusPill value={item.lastStatus} /></TableCell><TableCell className="hidden md:table-cell"><AvatarLabel name={item.assignedTo} /></TableCell></TableRow>)}</TableBody></Table></div>
    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><CircleHelp className="size-4" />Select a row to inspect the full procedure. {team.length} teammates are available in this workspace.</div>
    <Dialog open={Boolean(selectedCase)} onOpenChange={(open) => !open && setSelectedCase(null)}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{selectedCase?.id} · {selectedCase?.title}</DialogTitle><DialogDescription>{selectedCase?.project} / {selectedCase?.module}</DialogDescription></DialogHeader>{selectedCase && <div className="space-y-5"><div className="flex flex-wrap gap-2"><StatusPill value={selectedCase.lastStatus} /><PriorityPill value={selectedCase.priority} /><Badge variant="outline" className="rounded-sm">{selectedCase.type}</Badge></div><p className="text-sm leading-6 text-muted-foreground">{selectedCase.description}</p><div><h3 className="text-xs font-semibold">Preconditions</h3><p className="mt-1 text-sm text-muted-foreground">{selectedCase.preconditions}</p></div><div><h3 className="text-xs font-semibold">Test steps</h3><ol className="mt-2 space-y-2">{selectedCase.steps.map((step, index) => <li key={`${selectedCase.id}-${index}`} className="flex gap-3 text-sm"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-semibold">{index + 1}</span><span className="pt-1 text-muted-foreground">{step}</span></li>)}</ol></div><div className="border-l-2 border-success pl-3"><h3 className="text-xs font-semibold">Expected result</h3><p className="mt-1 text-sm text-muted-foreground">{selectedCase.expected}</p></div><Button asChild><Link to="/test-runs"><ClipboardCheck />Execute this case</Link></Button></div>}</DialogContent></Dialog>
  </WorkspaceShell>;
}

export function TestRunsPage() {
  const { testCases, testRuns, executeTestCase, team } = useWorkspace();
  const [selectedId, setSelectedId] = useState(testCases[0]?.id ?? "");
  const [result, setResult] = useState<Exclude<TestStatus, "Not Run">>("Passed");
  const selectedCase = testCases.find((item) => item.id === selectedId);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const actual = String(form.get("actual") ?? "").trim();
    const notes = String(form.get("notes") ?? "").trim();
    if (!selectedCase || !actual) {
      toast.error("Choose a test case and record its actual result");
      return;
    }
    executeTestCase(selectedCase.id, result, actual, notes, team[0]?.name ?? "Alex Morgan");
    event.currentTarget.reset();
    toast.success(`Run recorded as ${result.toLowerCase()}`);
  };
  return <WorkspaceShell>
    <PageHeading eyebrow="Quality engineering" title="Test runs" description="Execute a test, compare actual behavior, and preserve the result for the team." />
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="border bg-card p-5 sm:p-6"><div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">New execution</p><h2 className="mt-2 text-lg font-semibold">Record a test run</h2><p className="mt-1 text-xs text-muted-foreground">Use a saved test case as the execution checklist.</p></div>
        <form onSubmit={submit} className="space-y-4">
          <SelectField label="Test case" value={selectedId} onChange={setSelectedId} options={testCases.map((item) => ({ value: item.id, label: `${item.id} · ${item.title}` }))} />
          {selectedCase && <div className="space-y-3 border bg-muted/40 p-4"><p className="text-xs font-medium">{selectedCase.project} · {selectedCase.module}</p><ol className="space-y-2">{selectedCase.steps.map((step, index) => <li key={`${selectedCase.id}-${index}`} className="flex gap-2 text-xs text-muted-foreground"><span className="font-semibold text-foreground">{index + 1}.</span>{step}</li>)}</ol><p className="border-t pt-3 text-xs"><span className="font-semibold">Expected:</span> <span className="text-muted-foreground">{selectedCase.expected}</span></p></div>}
          <Field label="Actual result"><Textarea name="actual" required placeholder="What happened when you followed the steps?" /></Field>
          <Field label="Execution notes"><Textarea name="notes" placeholder="Browser, build, environment, or follow-up" /></Field>
          <SelectField label="Outcome" value={result} onChange={(value) => setResult(value as Exclude<TestStatus, "Not Run">)} options={["Passed", "Failed", "Blocked"].map((value) => ({ value, label: value }))} />
          <Button type="submit" className="w-full"><CheckCircle2 />Save test run</Button>
        </form>
      </section>
      <section className="min-w-0 border bg-card"><div className="flex items-center justify-between border-b px-5 py-4"><div><h2 className="text-sm font-semibold">Recent executions</h2><p className="mt-1 text-xs text-muted-foreground">A traceable history of quality checks</p></div><Badge variant="outline" className="rounded-sm">{testRuns.length} runs</Badge></div><div className="divide-y">{testRuns.map((run) => <article key={run.id} className="px-5 py-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-semibold">{run.caseId} · {run.caseTitle}</p><p className="mt-1 text-[10px] text-muted-foreground">{run.project} · {run.date} · {run.tester}</p></div><StatusPill value={run.result} /></div><p className="mt-3 text-xs text-muted-foreground"><span className="font-medium text-foreground">Actual:</span> {run.actual || run.notes || "No execution notes were recorded."}</p>{run.notes && run.actual && <p className="mt-1 text-[10px] text-muted-foreground">Notes: {run.notes}</p>}</article>)}</div></section>
    </div>
  </WorkspaceShell>;
}

export function DefectsPage() {
  const { defects, updateDefectStatus, projects } = useWorkspace();
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All projects");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const filtered = defects.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()) && (projectFilter === "All projects" || item.project === projectFilter) && (statusFilter === "All statuses" || item.status === statusFilter));
  return <WorkspaceShell>
    <PageHeading eyebrow="Quality engineering" title="Defects" description="Triage product issues, assign owners, and track each fix through verification." action={<DefectCreateDialog />} />
    <div className="mb-5 flex flex-wrap items-end gap-3"><SearchField value={search} onChange={setSearch} placeholder="Search defects" /><SelectField label="Project" value={projectFilter} onChange={setProjectFilter} options={["All projects", ...projects.map((project) => project.name)].map((value) => ({ value, label: value }))} className="w-56" /><SelectField label="Status" value={statusFilter} onChange={setStatusFilter} options={["All statuses", ...defectStatuses].map((value) => ({ value, label: value }))} className="w-44" /><span className="ml-auto pb-2 text-xs text-muted-foreground">{filtered.length} defects</span></div>
    <div className="border bg-card"><Table><TableHeader><TableRow><TableHead>Defect</TableHead><TableHead className="hidden lg:table-cell">Project</TableHead><TableHead>Severity</TableHead><TableHead>Assignee</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{filtered.map((item) => <TableRow key={item.id}><TableCell className="max-w-[360px]"><p className="text-xs font-semibold">{item.id} · {item.title}</p><p className="mt-1 truncate text-[10px] text-muted-foreground">Reported {item.reportedAt} · {item.relatedCase}</p></TableCell><TableCell className="hidden lg:table-cell text-xs">{item.project}</TableCell><TableCell><PriorityPill value={item.severity} /></TableCell><TableCell><AvatarLabel name={item.assignee} /></TableCell><TableCell><Select value={item.status} onValueChange={(value) => { updateDefectStatus(item.id, value as DefectStatus); toast.success(`${item.id} moved to ${value}`); }}><SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger><SelectContent>{defectStatuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select></TableCell></TableRow>)}</TableBody></Table></div>
    {filtered.length === 0 && <div className="py-16 text-center text-sm text-muted-foreground">No defects match these filters.</div>}
  </WorkspaceShell>;
}

export function ReportsPage() {
  const { testCases, testRuns, defects, projects } = useWorkspace();
  const [project, setProject] = useState("All projects");
  const cases = testCases.filter((item) => project === "All projects" || item.project === project);
  const runs = testRuns.filter((item) => project === "All projects" || item.project === project);
  const filteredDefects = defects.filter((item) => project === "All projects" || item.project === project);
  const summary = summarizeTestResults(cases);
  const resultData = ["Passed", "Failed", "Blocked", "Not Run"].map((name) => ({ name, count: cases.filter((item) => item.lastStatus === name).length }));
  const chartData = projects.map((item) => ({ name: item.name.split(" ")[0] ?? item.name, pass: summarizeTestResults(testCases.filter((testCase) => testCase.project === item.name)).passRate, defects: defects.filter((defect) => defect.project === item.name && !["Resolved", "Closed"].includes(defect.status)).length }));
  return <WorkspaceShell>
    <PageHeading eyebrow="Insights" title="Reports & analytics" description="Understand delivery health and quality trends across your portfolio." action={<SelectField label="Project" value={project} onChange={setProject} options={["All projects", ...projects.map((item) => item.name)].map((value) => ({ value, label: value }))} className="w-56" />} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Test pass rate" value={`${summary.passRate}%`} note={`${summary.passed} passing cases`} icon={ShieldCheck} tone="success" /><Metric label="Executed cases" value={summary.total - summary.notRun} note={`${summary.notRun} cases not run`} icon={ClipboardCheck} /><Metric label="Failed runs" value={runs.filter((run) => run.result === "Failed").length} note="Across the selected project" icon={XCircle} tone="danger" /><Metric label="Open defects" value={filteredDefects.filter((item) => !["Resolved", "Closed"].includes(item.status)).length} note="Awaiting resolution" icon={Bug} tone="warning" /></div>
    <div className="mt-7 grid gap-6 xl:grid-cols-2">
      <section className="min-w-0 border bg-card p-5 sm:p-6"><h2 className="text-sm font-semibold">Test case health</h2><p className="mt-1 text-xs text-muted-foreground">Current status by case</p><div className="mt-5 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={resultData} layout="vertical" margin={{ left: 8 }}><CartesianGrid stroke="var(--border)" horizontal={false} /><XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} width={65} /><Tooltip /><Bar dataKey="count" fill="var(--chart-1)" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="min-w-0 border bg-card p-5 sm:p-6"><h2 className="text-sm font-semibold">Project quality comparison</h2><p className="mt-1 text-xs text-muted-foreground">Pass rate and open defect count</p><div className="mt-5 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} /><Tooltip /><Bar dataKey="pass" name="Pass rate %" fill="var(--success)" radius={[2, 2, 0, 0]} /><Bar dataKey="defects" name="Open defects" fill="var(--destructive)" radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
    </div>
  </WorkspaceShell>;
}

export function ActivityPage() {
  const { activity } = useWorkspace();
  const [filter, setFilter] = useState("All activity");
  const filtered = activity.filter((item) => filter === "All activity" || item.kind === filter.toLowerCase());
  const iconFor = (kind: string) => kind === "test" ? ClipboardCheck : kind === "defect" ? Bug : kind === "project" ? FolderKanban : kind === "team" ? Users : ListTodo;
  return <WorkspaceShell>
    <PageHeading eyebrow="Workspace" title="Activity" description="A shared timeline of delivery and quality updates." action={<SelectField label="Activity type" value={filter} onChange={setFilter} options={["All activity", "Task", "Test", "Defect", "Project", "Team"].map((value) => ({ value, label: value }))} className="w-48" />} />
    <div className="max-w-3xl divide-y border bg-card">{filtered.map((item) => { const Icon = iconFor(item.kind); return <article key={item.id} className="flex gap-4 px-5 py-5"><span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"><Icon className="size-4" /></span><div className="min-w-0 flex-1"><p className="text-sm"><span className="font-semibold">{item.actor}</span> {item.detail}</p><p className="mt-1 text-xs text-primary">{item.context}</p><p className="mt-2 text-[10px] text-muted-foreground">{item.time}</p></div></article>; })}</div>
    {filtered.length === 0 && <p className="max-w-3xl border border-dashed py-12 text-center text-sm text-muted-foreground">No activity in this category yet.</p>}
  </WorkspaceShell>;
}

export function NotificationsPage() {
  const { notifications, markAllNotificationsRead, markNotificationRead } = useWorkspace();
  const unread = notifications.filter((item) => !item.read).length;
  return <WorkspaceShell>
    <PageHeading eyebrow="Workspace" title="Notifications" description="Keep up with assignments, execution results, and project deadlines." action={<Button variant="outline" onClick={() => { markAllNotificationsRead(); toast.success("All notifications marked as read"); }} disabled={unread === 0}><Check />Mark all as read</Button>} />
    <div className="max-w-3xl border bg-card"><div className="flex items-center justify-between border-b px-5 py-4"><p className="text-xs font-medium">Inbox</p><p className="text-xs text-muted-foreground">{unread} unread</p></div>{notifications.map((item) => <article key={item.id} className={`flex gap-4 border-b px-5 py-4 last:border-b-0 ${item.read ? "" : "bg-primary/[0.03]"}`}><span className={`mt-1 size-2 shrink-0 rounded-full ${item.read ? "bg-muted" : "bg-primary"}`} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.detail}</p></div><Badge variant="outline" className="rounded-sm">{item.type}</Badge></div><p className="mt-2 text-[10px] text-muted-foreground">{item.time}</p></div>{!item.read && <Button variant="ghost" size="icon" aria-label={`Mark ${item.title} read`} onClick={() => markNotificationRead(item.id)}><Check className="size-4" /></Button>}</article>)}</div>
  </WorkspaceShell>;
}

export function SettingsPage() {
  const { role, setRole } = useWorkspace();
  const [saved, setSaved] = useState(false);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [qualityAlerts, setQualityAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const setTheme = (checked: boolean) => {
    setDarkMode(checked);
    document.documentElement.classList.toggle("dark", checked);
  };
  return <WorkspaceShell>
    <PageHeading eyebrow="Workspace" title="Settings" description="Tune your demo profile and workspace preferences." />
    <div className="grid gap-8 xl:grid-cols-[220px_1fr]">
      <nav className="flex gap-2 overflow-auto xl:flex-col"><a href="#profile" className="whitespace-nowrap border-b-2 border-primary px-2 py-2 text-xs font-medium">Profile</a><a href="#notifications" className="whitespace-nowrap px-2 py-2 text-xs text-muted-foreground">Notifications</a><a href="#preferences" className="whitespace-nowrap px-2 py-2 text-xs text-muted-foreground">Preferences</a></nav>
      <div className="max-w-3xl space-y-8">
        <section id="profile" className="border bg-card p-5 sm:p-6"><div className="mb-5"><h2 className="text-sm font-semibold">Profile</h2><p className="mt-1 text-xs text-muted-foreground">Your local demo identity and workspace role.</p></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name"><Input defaultValue="Alex Morgan" /></Field><Field label="Email address"><Input type="email" defaultValue="alex.morgan@devflow.io" /></Field><SelectField label="Current role" value={role} onChange={(value) => setRole(value as UserRole)} options={roles.map((value) => ({ value, label: value }))} /><Field label="Workspace"><Input value="DevFlow Product Studio" readOnly /></Field></div><div className="mt-5 flex justify-end"><Button onClick={() => { setSaved(true); toast.success("Profile preferences saved locally"); }}><Check />{saved ? "Saved" : "Save changes"}</Button></div></section>
        <section id="notifications" className="border bg-card p-5 sm:p-6"><div className="mb-5"><h2 className="text-sm font-semibold">Notifications</h2><p className="mt-1 text-xs text-muted-foreground">Choose which updates appear in your workspace.</p></div><div className="divide-y"><PreferenceRow title="Email updates" description="Receive assignment and deadline summaries." checked={emailUpdates} onCheckedChange={setEmailUpdates} /><PreferenceRow title="Quality alerts" description="Highlight failed and blocked test runs." checked={qualityAlerts} onCheckedChange={setQualityAlerts} /></div></section>
        <section id="preferences" className="border bg-card p-5 sm:p-6"><div className="mb-5"><h2 className="text-sm font-semibold">Appearance</h2><p className="mt-1 text-xs text-muted-foreground">Change how this workspace looks on this device.</p></div><PreferenceRow title="Dark theme" description="Use the darker workspace palette." checked={darkMode} onCheckedChange={setTheme} /></section>
        <div className="flex items-start gap-3 border-l-2 border-info bg-info/5 p-4"><CircleHelp className="mt-0.5 size-4 shrink-0 text-info" /><p className="text-xs leading-5 text-muted-foreground">DevFlow is running with sample workspace data. Profile and theme choices are local to this browser preview.</p></div>
      </div>
    </div>
  </WorkspaceShell>;
}

function PreferenceRow({ title, description, checked, onCheckedChange }: { title: string; description: string; checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  return <div className="flex items-center justify-between gap-5 py-4"><div className="min-w-0"><p className="text-sm font-medium">{title}</p><p className="mt-1 text-xs text-muted-foreground">{description}</p></div><Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={title} /></div>;
}

export function LoginPage() {
  const navigate = useNavigate();
  const { setRole } = useWorkspace();
  const [registering, setRegistering] = useState(false);
  const [role, setSelectedRole] = useState<UserRole>("QA Engineer");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRole(role);
    toast.success(registering ? "Demo workspace ready" : "Welcome back to DevFlow");
    void navigate({ to: "/" });
  };
  return <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.85fr]">
    <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
      <Link to="/" className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"><ShieldCheck /></span><span className="text-lg font-semibold">DevFlow</span></Link>
      <div className="max-w-lg"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-sidebar-primary">Software delivery, together</p><h1 className="text-4xl font-semibold leading-tight">Build with confidence. Ship with quality.</h1><p className="mt-5 max-w-md text-sm leading-6 text-sidebar-foreground/65">Bring your projects, team workflows, and test execution into one connected workspace.</p><div className="mt-8 flex gap-6 text-xs text-sidebar-foreground/60"><span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-sidebar-primary" />Project delivery</span><span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-sidebar-primary" />Quality insights</span></div></div>
      <p className="text-xs text-sidebar-foreground/45">A collaborative workspace for software teams</p>
    </div>
    <div className="flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center gap-2 text-sm font-semibold lg:hidden"><span className="grid size-8 place-items-center rounded bg-primary text-primary-foreground"><ShieldCheck className="size-4" /></span>DevFlow</Link>
        <div className="mb-8"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{registering ? "Get started" : "Welcome back"}</p><h2 className="mt-2 text-2xl font-semibold">{registering ? "Create your account" : "Sign in to DevFlow"}</h2><p className="mt-2 text-sm text-muted-foreground">{registering ? "Start a sample workspace for your team." : "Use any email and password to enter the demo workspace."}</p></div>
        <form onSubmit={submit} className="space-y-4">
          {registering && <Field label="Your name"><Input name="name" autoComplete="name" required /></Field>}
          <Field label="Work email"><Input name="email" type="email" autoComplete="email" required defaultValue={registering ? "" : "alex.morgan@devflow.io"} /></Field>
          <Field label="Password"><Input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} required minLength={6} defaultValue={registering ? "" : "devflow-demo"} /></Field>
          <SelectField label="Workspace role" value={role} onChange={(value) => setSelectedRole(value as UserRole)} options={roles.map((value) => ({ value, label: value }))} />
          <Button className="mt-2 w-full" type="submit">{registering ? "Create demo account" : "Sign in"}<ArrowRight /></Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">{registering ? "Already have an account?" : "New to DevFlow?"} <Button variant="link" className="h-auto p-0" onClick={() => setRegistering((value) => !value)}>{registering ? "Sign in" : "Create an account"}</Button></p>
        <p className="mt-8 border-t pt-5 text-center text-xs text-muted-foreground">This is a mock sign-in for the DevFlow frontend demo. No account is created.</p>
      </div>
    </div>
  </div>;
}