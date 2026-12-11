import { createFileRoute } from "@tanstack/react-router";

import { SettingsPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: pageMetadata(
      "Workspace settings",
      "Adjust the local demo profile, notification preferences, and DevFlow appearance.",
    ),
  }),
  component: SettingsPage,
});