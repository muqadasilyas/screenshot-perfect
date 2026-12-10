export type UserRole = "Project Manager" | "Developer" | "QA Engineer";
export type Priority = "Low" | "Medium" | "High" | "Critical";
export type TaskStatus = "Backlog" | "To Do" | "In Progress" | "In Review" | "Done";
export type TestStatus = "Not Run" | "Passed" | "Failed" | "Blocked";
export type DefectSeverity = "Critical" | "High" | "Medium" | "Low";
export type DefectStatus = "Open" | "Assigned" | "In Progress" | "Resolved" | "Closed" | "Reopened";

export interface Project {
  id: string;
  name: string;
  description: string;
  status: "Active" | "Planning" | "On hold" | "Completed";
  manager: string;
  startDate: string;
  dueDate: string;
  progress: number;
  memberIds: string[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  assignee: string;
  priority: Priority;
  dueDate: string;
  status: TaskStatus;
  comments: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "Active" | "Invited" | "Away";
  projects: number;
  tasks: number;
}

export interface TestCase {
  id: string;
  title: string;
  project: string;
  module: string;
  priority: Priority;
  type: "Functional" | "Regression" | "Smoke" | "Integration";
  lastStatus: TestStatus;
  assignedTo: string;
  description: string;
  preconditions: string;
  steps: string[];
  expected: string;
}

export interface TestRun {
  id: string;
  project: string;
  caseId: string;
  caseTitle: string;
  tester: string;
  date: string;
  result: Exclude<TestStatus, "Not Run">;
  linkedDefect?: string;
  notes: string;
  actual?: string;
}

export interface Defect {
  id: string;
  title: string;
  project: string;
  relatedCase: string;
  severity: DefectSeverity;
  priority: Priority;
  assignee: string;
  status: DefectStatus;
  reportedAt: string;
  description: string;
  steps: string;
  expected: string;
  actual: string;
  comments: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  type: "Task" | "Test" | "Defect" | "Deadline" | "Comment";
  time: string;
  read: boolean;
}

export interface ActivityItem {
  id: string;
  actor: string;
  detail: string;
  context: string;
  time: string;
  kind: "task" | "test" | "defect" | "project" | "team";
}

export interface WorkspaceData {
  projects: Project[];
  tasks: Task[];
  team: TeamMember[];
  testCases: TestCase[];
  testRuns: TestRun[];
  defects: Defect[];
  notifications: NotificationItem[];
  activity: ActivityItem[];
  role: UserRole;
}

export const initialWorkspace: WorkspaceData = {
  role: "QA Engineer",
  projects: [
    { id: "PRJ-201", name: "Orbit Commerce", description: "A faster, more personal checkout experience for growing retail teams.", status: "Active", manager: "Maya Chen", startDate: "2026-10-12", dueDate: "2026-12-18", progress: 78, memberIds: ["u1", "u2", "u3", "u4"] },
    { id: "PRJ-202", name: "Pulse Mobile", description: "The next generation of our iOS and Android companion apps.", status: "Active", manager: "Alex Morgan", startDate: "2026-09-04", dueDate: "2026-12-22", progress: 64, memberIds: ["u1", "u2", "u5"] },
    { id: "PRJ-203", name: "Atlas API", description: "Reliable, observable services for the entire product suite.", status: "Planning", manager: "Jordan Lee", startDate: "2026-12-01", dueDate: "2027-01-30", progress: 28, memberIds: ["u2", "u3", "u6"] },
    { id: "PRJ-204", name: "Meridian Design System", description: "Shared foundations and accessible patterns for every product team.", status: "Active", manager: "Maya Chen", startDate: "2026-08-20", dueDate: "2026-12-14", progress: 91, memberIds: ["u1", "u4", "u5"] },
  ],
  team: [
    { id: "u1", name: "Alex Morgan", email: "alex.morgan@devflow.io", role: "QA Engineer", status: "Active", projects: 3, tasks: 8 },
    { id: "u2", name: "Maya Chen", email: "maya.chen@devflow.io", role: "Project Manager", status: "Active", projects: 4, tasks: 5 },
    { id: "u3", name: "Jordan Lee", email: "jordan.lee@devflow.io", role: "Developer", status: "Active", projects: 3, tasks: 11 },
    { id: "u4", name: "Sam Rivera", email: "sam.rivera@devflow.io", role: "Developer", status: "Away", projects: 2, tasks: 6 },
    { id: "u5", name: "Priya Kapoor", email: "priya.kapoor@devflow.io", role: "QA Engineer", status: "Active", projects: 3, tasks: 7 },
    { id: "u6", name: "Noah Williams", email: "noah.williams@devflow.io", role: "Developer", status: "Invited", projects: 1, tasks: 0 },
  ],
  tasks: [
    { id: "DF-482", title: "Validate saved payment methods", description: "Confirm cards remain available after sign-out and sign-in.", project: "Orbit Commerce", assignee: "Alex Morgan", priority: "High", dueDate: "2026-12-11", status: "In Progress", comments: 4 },
    { id: "DF-481", title: "Add retry state to checkout", description: "Keep the order summary visible after a payment retry.", project: "Orbit Commerce", assignee: "Jordan Lee", priority: "Critical", dueDate: "2026-12-12", status: "In Review", comments: 7 },
    { id: "DF-480", title: "Review empty cart guidance", description: "Check the new empty-state copy and primary action.", project: "Pulse Mobile", assignee: "Priya Kapoor", priority: "Medium", dueDate: "2026-12-13", status: "To Do", comments: 2 },
    { id: "DF-479", title: "Document token refresh flow", description: "Add refresh and expiry examples to the API guide.", project: "Atlas API", assignee: "Jordan Lee", priority: "Low", dueDate: "2026-12-17", status: "Backlog", comments: 1 },
    { id: "DF-478", title: "Test keyboard focus sequence", description: "Audit keyboard access across the navigation pattern.", project: "Meridian Design System", assignee: "Alex Morgan", priority: "High", dueDate: "2026-12-10", status: "In Progress", comments: 3 },
    { id: "DF-477", title: "Update order confirmation event", description: "Include the payment method in the confirmation payload.", project: "Orbit Commerce", assignee: "Sam Rivera", priority: "Medium", dueDate: "2026-12-19", status: "To Do", comments: 0 },
    { id: "DF-476", title: "Add offline sync coverage", description: "Cover queued edits when a device reconnects.", project: "Pulse Mobile", assignee: "Priya Kapoor", priority: "High", dueDate: "2026-12-16", status: "Backlog", comments: 5 },
    { id: "DF-475", title: "Audit error response schema", description: "Align validation errors across endpoint families.", project: "Atlas API", assignee: "Jordan Lee", priority: "Critical", dueDate: "2026-12-09", status: "Done", comments: 6 },
  ],
  testCases: [
    { id: "TC-118", title: "Complete checkout with a saved card", project: "Orbit Commerce", module: "Checkout", priority: "Critical", type: "Regression", lastStatus: "Passed", assignedTo: "Alex Morgan", description: "Verify the saved-card purchase journey from cart to confirmation.", preconditions: "A signed-in customer has a saved payment method and an in-stock item in their cart.", steps: ["Open the cart and select Continue to checkout.", "Choose the saved card and confirm the billing address.", "Place the order and inspect the confirmation."], expected: "The order is created once and the confirmation displays the correct payment method." },
    { id: "TC-117", title: "Recover from a declined payment", project: "Orbit Commerce", module: "Payments", priority: "High", type: "Functional", lastStatus: "Failed", assignedTo: "Priya Kapoor", description: "Ensure a declined card leaves the cart recoverable.", preconditions: "A customer has an item in the cart and a card configured to decline.", steps: ["Submit the order with the declined card.", "Review the displayed payment error.", "Replace the card and retry."], expected: "The order is not duplicated and the customer can retry with a different card." },
    { id: "TC-116", title: "Sign in with a refreshed session", project: "Pulse Mobile", module: "Authentication", priority: "High", type: "Smoke", lastStatus: "Passed", assignedTo: "Alex Morgan", description: "Confirm access continues after the session refreshes.", preconditions: "The app is installed and the user has an active account.", steps: ["Sign in to the app.", "Wait for the access token to refresh.", "Open the account screen."], expected: "The user remains signed in and their account details load." },
    { id: "TC-115", title: "Queue edits while offline", project: "Pulse Mobile", module: "Sync", priority: "Medium", type: "Integration", lastStatus: "Blocked", assignedTo: "Priya Kapoor", description: "Verify offline edits sync when the network returns.", preconditions: "A test device can switch between online and offline states.", steps: ["Open a record while online.", "Disable network access and edit the record.", "Restore network access and review sync."], expected: "The edit is saved locally and syncs once connectivity returns." },
    { id: "TC-114", title: "Return validation details for invalid input", project: "Atlas API", module: "Validation", priority: "Medium", type: "Functional", lastStatus: "Passed", assignedTo: "Alex Morgan", description: "Check response shape for malformed request fields.", preconditions: "An API test environment is available.", steps: ["Send a request with an invalid email field.", "Inspect the status code and response body."], expected: "The response is a 4xx with a field-level validation message." },
    { id: "TC-113", title: "Use keyboard to navigate a dialog", project: "Meridian Design System", module: "Accessibility", priority: "High", type: "Regression", lastStatus: "Passed", assignedTo: "Priya Kapoor", description: "Confirm focus is contained and restored around dialogs.", preconditions: "The component preview is available in a browser.", steps: ["Open the dialog using the keyboard.", "Tab through each interactive element.", "Close it and check the return focus."], expected: "Focus stays inside the open dialog and returns to the trigger after close." },
    { id: "TC-112", title: "Show a helpful empty cart state", project: "Pulse Mobile", module: "Cart", priority: "Low", type: "Smoke", lastStatus: "Not Run", assignedTo: "Alex Morgan", description: "Review the zero-item state for a new customer.", preconditions: "The signed-in test account has an empty cart.", steps: ["Open the cart from the main navigation."], expected: "An empty-state message and a clear way to browse products are shown." },
    { id: "TC-111", title: "Emit the order-created event once", project: "Orbit Commerce", module: "Events", priority: "Critical", type: "Integration", lastStatus: "Passed", assignedTo: "Priya Kapoor", description: "Ensure a successful payment creates one order event.", preconditions: "Event inspection is enabled in the test environment.", steps: ["Complete a test purchase.", "Review emitted events for the order."], expected: "Exactly one order-created event contains the correct order identifier." },
  ],
  testRuns: [
    { id: "RUN-284", project: "Orbit Commerce", caseId: "TC-118", caseTitle: "Complete checkout with a saved card", tester: "Alex Morgan", date: "2026-12-09", result: "Passed", notes: "Completed on Chrome and Safari." },
    { id: "RUN-283", project: "Orbit Commerce", caseId: "TC-117", caseTitle: "Recover from a declined payment", tester: "Priya Kapoor", date: "2026-12-09", result: "Failed", linkedDefect: "BUG-198", notes: "Retry keeps the original declined-card error." },
    { id: "RUN-282", project: "Pulse Mobile", caseId: "TC-116", caseTitle: "Sign in with a refreshed session", tester: "Alex Morgan", date: "2026-12-08", result: "Passed", notes: "Refresh completed without an interruption." },
    { id: "RUN-281", project: "Pulse Mobile", caseId: "TC-115", caseTitle: "Queue edits while offline", tester: "Priya Kapoor", date: "2026-12-08", result: "Blocked", notes: "Waiting for the staging sync service." },
    { id: "RUN-280", project: "Atlas API", caseId: "TC-114", caseTitle: "Return validation details for invalid input", tester: "Alex Morgan", date: "2026-12-07", result: "Passed", notes: "Field path is present in the response." },
    { id: "RUN-279", project: "Meridian Design System", caseId: "TC-113", caseTitle: "Use keyboard to navigate a dialog", tester: "Priya Kapoor", date: "2026-12-07", result: "Passed", notes: "Focus returns to the trigger." },
  ],
  defects: [
    { id: "BUG-198", title: "Declined card retry repeats the error", project: "Orbit Commerce", relatedCase: "TC-117", severity: "High", priority: "High", assignee: "Jordan Lee", status: "In Progress", reportedAt: "2026-12-09", description: "A valid replacement card is not used after a declined payment.", steps: "Submit with a declined card, replace it, then retry the order.", expected: "The new card is used for the retry.", actual: "The declined-card response is shown again.", comments: 5 },
    { id: "BUG-197", title: "Offline edits can disappear after reconnect", project: "Pulse Mobile", relatedCase: "TC-115", severity: "Critical", priority: "Critical", assignee: "Sam Rivera", status: "Open", reportedAt: "2026-12-08", description: "Queued changes are missing from the record after connectivity returns.", steps: "Edit a record offline, reconnect, then reopen the record.", expected: "The offline edit is synced to the record.", actual: "The original record is displayed.", comments: 8 },
    { id: "BUG-196", title: "Dialog focus skips the close control", project: "Meridian Design System", relatedCase: "TC-113", severity: "Medium", priority: "Medium", assignee: "Jordan Lee", status: "Assigned", reportedAt: "2026-12-07", description: "Keyboard navigation skips the close action in one dialog variant.", steps: "Open the dialog and move through controls with Tab.", expected: "Every interactive control receives focus in order.", actual: "The close control is skipped.", comments: 2 },
    { id: "BUG-195", title: "Validation message is missing the field name", project: "Atlas API", relatedCase: "TC-114", severity: "Low", priority: "Low", assignee: "Jordan Lee", status: "Resolved", reportedAt: "2026-12-05", description: "The error body omits which request field failed validation.", steps: "Submit malformed input and inspect the response body.", expected: "The response identifies the invalid field.", actual: "Only a generic message is returned.", comments: 3 },
    { id: "BUG-194", title: "Checkout summary shifts after retry", project: "Orbit Commerce", relatedCase: "TC-117", severity: "High", priority: "High", assignee: "Sam Rivera", status: "Open", reportedAt: "2026-12-04", description: "The order summary collapses when a payment is retried.", steps: "Trigger a payment retry and review the checkout summary.", expected: "The summary remains visible.", actual: "The summary collapses.", comments: 1 },
  ],
  notifications: [
    { id: "N-1", title: "A task was assigned to you", detail: "Validate saved payment methods · Orbit Commerce", type: "Task", time: "8 min ago", read: false },
    { id: "N-2", title: "Test run needs attention", detail: "TC-117 failed and is linked to BUG-198", type: "Test", time: "24 min ago", read: false },
    { id: "N-3", title: "Deadline coming up", detail: "Keyboard focus sequence is due tomorrow", type: "Deadline", time: "2 hours ago", read: false },
    { id: "N-4", title: "Jordan commented on a defect", detail: "BUG-198 · “I have a fix ready for review.”", type: "Comment", time: "Yesterday", read: true },
    { id: "N-5", title: "New critical defect reported", detail: "Offline edits can disappear after reconnect", type: "Defect", time: "Yesterday", read: true },
  ],
  activity: [
    { id: "A-1", actor: "Alex Morgan", detail: "completed a test run", context: "TC-118 · Orbit Commerce", time: "8 min ago", kind: "test" },
    { id: "A-2", actor: "Jordan Lee", detail: "updated a defect", context: "BUG-198 · In Progress", time: "24 min ago", kind: "defect" },
    { id: "A-3", actor: "Maya Chen", detail: "moved a task to review", context: "DF-481 · Orbit Commerce", time: "1 hour ago", kind: "task" },
    { id: "A-4", actor: "Priya Kapoor", detail: "reported a defect", context: "BUG-197 · Pulse Mobile", time: "Yesterday", kind: "defect" },
    { id: "A-5", actor: "Alex Morgan", detail: "joined the project", context: "Atlas API", time: "Yesterday", kind: "project" },
    { id: "A-6", actor: "Maya Chen", detail: "invited Noah Williams", context: "Development team", time: "Dec 7, 2026", kind: "team" },
  ],
};

export function summarizeTestResults(testCases: TestCase[]) {
  const summary = { total: testCases.length, passed: 0, failed: 0, blocked: 0, notRun: 0, passRate: 0 };
  for (const testCase of testCases) {
    if (testCase.lastStatus === "Passed") summary.passed += 1;
    if (testCase.lastStatus === "Failed") summary.failed += 1;
    if (testCase.lastStatus === "Blocked") summary.blocked += 1;
    if (testCase.lastStatus === "Not Run") summary.notRun += 1;
  }
  const executed = summary.passed + summary.failed + summary.blocked;
  summary.passRate = executed === 0 ? 0 : Math.round((summary.passed / executed) * 100);
  return summary;
}