import { createFileRoute } from "@tanstack/react-router";

import { TestCasesPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/test-cases")({
  head: () => ({
    meta: pageMetadata(
      "Test case library",
      "Browse reusable software test procedures, expected outcomes, and execution status.",
    ),
  }),
  component: TestCasesPage,
});