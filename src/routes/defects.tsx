import { createFileRoute } from "@tanstack/react-router";

import { DefectsPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/defects")({
  head: () => ({
    meta: pageMetadata(
      "Defect tracker",
      "Triage reported software defects, assign owners, and follow fixes through resolution.",
    ),
  }),
  component: DefectsPage,
});