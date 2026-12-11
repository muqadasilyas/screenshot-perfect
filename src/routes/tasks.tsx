import { createFileRoute } from "@tanstack/react-router";

import { TasksPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: pageMetadata(
      "Task board",
      "Plan, filter, and move software delivery work through the DevFlow task board.",
    ),
  }),
  component: TasksPage,
});