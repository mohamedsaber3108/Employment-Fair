import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-16">
      <div className="mb-8 inline-flex items-center gap-2 text-usam-primary">
        <span className="font-display text-2xl font-bold tracking-tight">USAM</span>
      </div>
      <svg
        viewBox="0 0 120 120"
        className="mb-6 h-28 w-28 text-usam-primary/80"
        aria-hidden="true"
        fill="none"
      >
        <path d="M60 28 L108 52 L60 76 L12 52 Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M30 62 V82 C30 88 44 96 60 96 C76 96 90 88 90 82 V62" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M100 56 V78" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="82" r="4" fill="currentColor" />
      </svg>
      <h1 className="font-display text-3xl font-bold text-foreground">
        This page doesn't exist
      </h1>
      <p className="mt-3 max-w-md text-center text-sm text-muted-foreground">
        The page you're looking for may have moved or been removed.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-usam-primary px-5 text-sm font-medium text-white transition-colors hover:bg-usam-primary/90"
        >
          Go to Homepage
        </Link>
        <Link
          to="/candidate"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          Browse the Fair
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "USAM — Implement Fair · Career Event Platform" },
      {
        name: "description",
        content:
          "USAM Implement Fair is Egypt's premier in-person career fair. Discover companies, get AI-matched, attend live sessions, and meet recruiters in Cairo.",
      },
      { name: "author", content: "USAM" },
      { property: "og:title", content: "USAM — Employment Fair OS" },
      {
        property: "og:description",
        content:
          "Where Egyptian talent meets opportunity — in person. Join the fair, get matched, get hired.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Manrope:wght@300;400;500;600;700;800&family=Noto+Kufi+Arabic:wght@300;400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
