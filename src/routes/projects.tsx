import { createFileRoute } from "@tanstack/react-router";

import { ProjectsPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: pageMetadata(
      "Project portfolio",
      "Review project health, delivery progress, and quality work across your DevFlow workspace.",
    ),
  }),
  component: ProjectsPage,
});