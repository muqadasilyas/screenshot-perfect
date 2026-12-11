import { createFileRoute } from "@tanstack/react-router";

import { NotificationsPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: pageMetadata(
      "Workspace notifications",
      "Review DevFlow assignment, test execution, and project deadline notifications.",
    ),
  }),
  component: NotificationsPage,
});