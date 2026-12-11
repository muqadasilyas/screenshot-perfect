import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/components/workspace-pages";
import { pageMetadata } from "@/lib/route-meta";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: pageMetadata(
      "Demo sign in",
      "Enter the DevFlow sample workspace with a mock account and choose a demo role.",
    ),
  }),
  component: LoginPage,
});