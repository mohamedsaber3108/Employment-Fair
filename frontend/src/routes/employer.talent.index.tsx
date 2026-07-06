import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/employer/talent/")({
  beforeLoad: () => {
    throw redirect({ to: "/employer/talent/positions" });
  },
});
