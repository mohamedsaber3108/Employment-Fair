import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/candidate/discover/")({
  beforeLoad: () => {
    throw redirect({ to: "/candidate/discover/companies" });
  },
});
