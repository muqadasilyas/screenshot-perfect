import { createFileRoute } from "@tanstack/react-router";

import { ActivityPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/activity")({
  head: () => ({
    meta: pageMetadata(
      "Team activity",
      "Follow project, delivery, and quality updates from the DevFlow workspace timeline.",
    ),
  }),
  component: ActivityPage,
});