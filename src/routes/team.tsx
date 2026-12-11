import { createFileRoute } from "@tanstack/react-router";

import { TeamPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: pageMetadata(
      "Team directory",
      "Manage demo workspace teammates, roles, and work distribution in DevFlow.",
    ),
  }),
  component: TeamPage,
});