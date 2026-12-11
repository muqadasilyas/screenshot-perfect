import { createFileRoute } from "@tanstack/react-router";

import { ReportsPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: pageMetadata(
      "Quality reports",
      "Compare test pass rates, execution results, and open defects across DevFlow projects.",
    ),
  }),
  component: ReportsPage,
});