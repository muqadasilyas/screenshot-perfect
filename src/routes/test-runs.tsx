import { createFileRoute } from "@tanstack/react-router";

import { TestRunsPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/test-runs")({
  head: () => ({
    meta: pageMetadata(
      "Test run history",
      "Record software test results and review the DevFlow execution history.",
    ),
  }),
  component: TestRunsPage,
});