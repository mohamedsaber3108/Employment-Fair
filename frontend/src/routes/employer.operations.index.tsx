import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/employer/operations/")({
  beforeLoad: () => {
    throw redirect({ to: "/employer/operations/interviews" });
  },
});
