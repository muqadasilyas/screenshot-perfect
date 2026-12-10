import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  initialWorkspace,
  type ActivityItem,
  type Defect,
  type DefectStatus,
  type NotificationItem,
  type Project,
  type Task,
  type TaskStatus,
  type TeamMember,
  type TestCase,
  type TestRun,
  type TestStatus,
  type UserRole,
  type WorkspaceData,
} from "./mock-data";

type NewProject = Pick<Project, "name" | "description">;
type NewTask = Omit<Task, "id" | "comments">;
type NewMember = Pick<TeamMember, "name" | "email" | "role">;
type NewTestCase = Omit<TestCase, "id" | "lastStatus">;
type NewDefect = Omit<Defect, "id" | "reportedAt" | "status" | "comments">;

interface WorkspaceContextValue extends WorkspaceData {
  setRole: (role: UserRole) => void;
  addProject: (input: NewProject) => void;
  addTask: (input: NewTask) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  addMember: (input: NewMember) => void;
  updateTeamMember: (id: string, changes: Partial<Pick<TeamMember, "name" | "email" | "role" | "status">>) => void;
  addTestCase: (input: NewTestCase) => void;
  executeTestCase: (caseId: string, result: Exclude<TestStatus, "Not Run">, actual: string, notes: string, tester: string) => void;
  addDefect: (input: NewDefect) => void;
  updateDefectStatus: (id: string, status: DefectStatus) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function makeId(prefix: string, count: number) {
  return `${prefix}-${String(count + 1).padStart(3, "0")}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function makeActivity(actor: string, detail: string, context: string, kind: ActivityItem["kind"]): ActivityItem {
  return { id: `A-${Date.now()}`, actor, detail, context, time: "Just now", kind };
}

export function parseStoredWorkspace(raw: string | null): WorkspaceData | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const data = parsed as Record<string, unknown>;
    const arrays = ["projects", "tasks", "team", "testCases", "testRuns", "defects", "notifications", "activity"];
    if (!arrays.every((key) => Array.isArray(data[key]))) return null;
    const roles: UserRole[] = ["Project Manager", "Developer", "QA Engineer"];
    return {
      projects: data["projects"] as Project[],
      tasks: data["tasks"] as Task[],
      team: data["team"] as TeamMember[],
      testCases: data["testCases"] as TestCase[],
      testRuns: data["testRuns"] as TestRun[],
      defects: data["defects"] as Defect[],
      notifications: data["notifications"] as NotificationItem[],
      activity: data["activity"] as ActivityItem[],
      role: roles.includes(data["role"] as UserRole) ? (data["role"] as UserRole) : initialWorkspace.role,
    };
  } catch {
    return null;
  }
}

export function WorkspaceDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(initialWorkspace);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const restored = parseStoredWorkspace(window.localStorage.getItem("devflow-workspace-v1"));
      if (restored) setData(restored);
    } catch {
      // Storage is optional; the workspace remains usable with the bundled mock data.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem("devflow-workspace-v1", JSON.stringify(data));
    } catch {
      // Storage limits or browser privacy settings do not block local interactions.
    }
  }, [data, hydrated]);

  const value = useMemo<WorkspaceContextValue>(() => ({
    ...data,
    setRole: (role) => setData((current) => ({ ...current, role })),
    addProject: (input) => setData((current) => ({
      ...current,
      projects: [...current.projects, { ...input, id: makeId("PRJ", current.projects.length + 200), status: "Planning", manager: "Alex Morgan", startDate: today(), dueDate: "", progress: 0, memberIds: ["u1"] }],
      activity: [makeActivity("Alex Morgan", "created a project", input.name, "project"), ...current.activity],
    })),
    addTask: (input) => setData((current) => ({
      ...current,
      tasks: [{ ...input, id: makeId("DF", current.tasks.length + 475), comments: 0 }, ...current.tasks],
      activity: [makeActivity("Alex Morgan", "created a task", input.title, "task"), ...current.activity],
    })),
    updateTaskStatus: (id, status) => setData((current) => {
      const task = current.tasks.find((item) => item.id === id);
      if (!task) return current;
      return {
        ...current,
        tasks: current.tasks.map((item) => item.id === id ? { ...item, status } : item),
        activity: [makeActivity("Alex Morgan", `moved a task to ${status}`, task.id, "task"), ...current.activity],
      };
    }),
    addMember: (input) => setData((current) => ({
      ...current,
      team: [...current.team, { ...input, id: makeId("u", current.team.length), status: "Invited", projects: 0, tasks: 0 }],
      activity: [makeActivity("Alex Morgan", "invited a teammate", input.name, "team"), ...current.activity],
    })),
    updateTeamMember: (id, changes) => setData((current) => ({
      ...current,
      team: current.team.map((member) => member.id === id ? { ...member, ...changes } : member),
    })),
    addTestCase: (input) => setData((current) => ({
      ...current,
      testCases: [{ ...input, id: makeId("TC", current.testCases.length + 110), lastStatus: "Not Run" }, ...current.testCases],
      activity: [makeActivity("Alex Morgan", "created a test case", input.title, "test"), ...current.activity],
    })),
    executeTestCase: (caseId, result, actual, notes, tester) => setData((current) => {
      const testCase = current.testCases.find((item) => item.id === caseId);
      if (!testCase) return current;
      const run: TestRun = {
        id: makeId("RUN", current.testRuns.length + 278), project: testCase.project, caseId,
        caseTitle: testCase.title, tester, date: today(), result, notes, actual,
        ...(result === "Failed" ? { linkedDefect: "—" } : {}),
      };
      return {
        ...current,
        testCases: current.testCases.map((item) => item.id === caseId ? { ...item, lastStatus: result } : item),
        testRuns: [run, ...current.testRuns],
        activity: [makeActivity(tester, `recorded a ${result.toLowerCase()} test run`, `${caseId} · ${testCase.project}`, "test"), ...current.activity],
      };
    }),
    addDefect: (input) => setData((current) => ({
      ...current,
      defects: [{ ...input, id: makeId("BUG", current.defects.length + 194), status: "Open", reportedAt: today(), comments: 0 }, ...current.defects],
      activity: [makeActivity("Alex Morgan", "reported a defect", input.title, "defect"), ...current.activity],
      notifications: [{ id: `N-${Date.now()}`, title: "New defect reported", detail: `${input.title} · ${input.project}`, type: "Defect", time: "Just now", read: false }, ...current.notifications],
    })),
    updateDefectStatus: (id, status) => setData((current) => {
      const defect = current.defects.find((item) => item.id === id);
      if (!defect) return current;
      return {
        ...current,
        defects: current.defects.map((item) => item.id === id ? { ...item, status } : item),
        activity: [makeActivity("Alex Morgan", `updated defect to ${status}`, id, "defect"), ...current.activity],
      };
    }),
    markAllNotificationsRead: () => setData((current) => ({ ...current, notifications: current.notifications.map((item) => ({ ...item, read: true })) })),
    markNotificationRead: (id) => setData((current) => ({ ...current, notifications: current.notifications.map((item) => item.id === id ? { ...item, read: true } : item) })),
  }), [data]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceDataProvider");
  return context;
}