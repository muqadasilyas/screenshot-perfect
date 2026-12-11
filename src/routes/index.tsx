import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMetadata(
      "Workspace overview",
      "Monitor project delivery, task progress, and software quality from your DevFlow workspace.",
    ),
  }),
  component: DashboardPage,
});
