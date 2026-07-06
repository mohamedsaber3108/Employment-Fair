
# USAM Employment Fair OS — Frontend Build Plan

Goal: deliver the **complete frontend** described in `USAM_V3_Final_Master_Build.md`, ready for a backend swap later. Zero backend, 100% static mock data, all interactivity via Zustand. English-only now; tokens + fonts wired so the P3 Arabic/RTL phase is a flip later.

## Stack decision (adapted to this project)

The spec mandates "Vite + React 18 + React Router v6". This project is **TanStack Start (Vite + React 19 + TanStack Router, file-based routing)**. I will keep TanStack Start because it gives the same SPA behavior with better routing ergonomics, and the spec's intent (no backend, no APIs, mock data, Zustand state, design system, feature gates) maps 1:1.

Concrete mapping vs. the spec:

| Spec says | This project uses | Notes |
|---|---|---|
| `src/pages/...` + `react-router-dom` | `src/routes/...` file-based routes | Same URLs, no behavioral change |
| `<BrowserRouter>`, `<Routes>` | `createFileRoute(...)` + auto-generated route tree | Never edit `routeTree.gen.ts` |
| `useNavigate` from `react-router-dom` | `useNavigate` from `@tanstack/react-router` | |
| `<Link to="/x/:id">` | `<Link to="/x/$id" params={{ id }}>` | Dynamic segments use `$param` |
| React 18 | React 19 | No code differences for what we build |
| Tailwind config file | Tailwind v4 via `src/styles.css` `@theme` | Brand tokens go in `:root` + `@theme inline` |
| Google Fonts `<link>` | `<link>` in `__root.tsx` `head()` | Spec-mandated CSS @import won't work in Tailwind v4 |

**No backend, no Supabase, no server functions.** Every server-side concept in the spec (notifications, "real-time" indicators, leaderboards) is simulated client-side with `setTimeout` + Zustand, exactly as the spec instructs.

**Service layer pattern preserved.** All mock-data reads go through `src/services/*.ts` so a future backend swap is a per-file change.

## Architecture invariants (non-negotiable, from spec Sections 0 & 8)

1. **Shared state thread** — every cross-feature action is a Zustand action that ripples to all related stores. No `useState` for data that matters to another component.
2. **Feature gates** — `FEATURE_GATES` constant enforced via `useFeatureGate(name)` hook; gated UI shows `<ComingSoonState>` / countdown when not allowed.
3. **Action ripples** — documented in each store action (e.g. `dropCV` → application + points + badges + employer notification + booth stat).
4. **Dashboard personalization** — driven by `useDashboardConfig(eventStatus)`, not hardcoded.
5. **5 top-level nav groups** per role (candidate / employer), exactly as spec.
6. **Profile score gates matching** — 40 / 70 / 90 / 95 thresholds.
7. **Booth chat = ephemeral; Messages = persistent. Saved = one-sided; Connection = mutual.** Enforced in store shapes.
8. **All animations respect `prefers-reduced-motion`.**

## Folder structure (TanStack-adapted)

```text
src/
  assets/{logo,patterns}/
  components/
    ui/          atoms (Button, Badge, Chip, Avatar, Input, Select, Toggle, Tooltip)
    common/      molecules (Card, Modal, Drawer, Toast, Tabs, Dropdown, StatCard)
    layout/      Sidebar, TopBar, PageWrapper, AuthGuard, RoleSwitcher
    motion/      AnimatedPage, RevealOnScroll, CountUp, StaggerWrapper
    fair/        booth cards, expo map, queue widgets, leaderboard
    employer/    booth editor blocks, kanban, pipeline, lead row
    admin/       event control, check-in station UI
  data/          events, companies, candidates, sessions, users, notifications
  hooks/         useFeatureGate, useDashboardConfig, useProfileScore, useAIMatch, useCountUp, useRevealOnScroll, useStagger, usePrefersReducedMotion
  services/      eventService, candidateService, employerService, matchingService, notificationService
  stores/        useAuthStore, useEventStore, useCandidateStore, useEmployerStore, useNotificationStore, useUIStore
  lib/           feature-gates.ts, points-table.ts, badges.ts, profile-score.ts, matching-algorithm.ts
  types/         index.ts (every interface in the spec)
  routes/        file-based routes mirroring spec URLs
  styles.css     brand tokens, fonts, pattern utilities
```

## Route map (file → URL, all under `src/routes/`)

Public: `index.tsx` (/), `about.tsx`, `contact.tsx`, `auth.tsx`
Candidate: `candidate.tsx` (layout with sidebar) + `candidate.index.tsx`, `candidate.discover.tsx`, `candidate.matches.tsx`, `candidate.jobs.tsx`, `candidate.companies.tsx`, `candidate.journey.tsx`, `candidate.applications.tsx`, `candidate.interviews.tsx`, `candidate.connections.tsx`, `candidate.schedule.tsx`, `candidate.meetings.tsx`, `candidate.sessions.tsx`, `candidate.prepare.tsx`, `candidate.post-fair.tsx`, `candidate.profile.tsx`, `candidate.settings.tsx`
Employer: `employer.tsx` + index, `employer.booth.tsx`, `employer.booth.live.tsx`, `employer.jobs.tsx`, `employer.talent.tsx`, `employer.shortlist.tsx`, `employer.connections.tsx`, `employer.meetings.tsx`, `employer.messages.tsx`, `employer.leads.tsx`, `employer.pipeline.tsx`, `employer.analytics.tsx`, `employer.sponsorship.tsx`, `employer.settings.tsx`, `employer.settings.team.tsx`
Fair (gated to `live`): `fair.$eventId.tsx` (layout) + `.expo`, `.expo.$boothId`, `.stage`, `.sessions`, `.lounge`, `.announcements`
Admin (hidden): `admin.login.tsx`, `admin.overview.tsx`, `admin.events.$id.tsx` + nested tabs, `admin.checkin.station.tsx`
Public profile: `p.$username.tsx`

## Phases & deliverables

Each phase is a discrete implementation pass. I'll build them in order, verifying the build passes after each.

**Phase A — Foundation (spec Phases 0–2)**
- Brand tokens in `src/styles.css` (all 16 colors, shadows, radii); fonts via `<link>` in `__root.tsx` (Sora, Manrope, Noto Kufi Arabic loaded but not yet used)
- Full TypeScript data model (`src/types/index.ts`) — every interface in spec Phase 1
- Mock data: 3 events (live / published / ended), 10 companies (2 platinum, 2 featured, 6 basic) × 3 jobs × recruiters × culture, 20 candidates (5 complete / 10 partial / 5 minimal), 15 sessions, mock meetings/applications/connections/notifications, points + badges for 3 candidates
- Constants: `FEATURE_GATES`, `POINTS_TABLE`, `BADGE_DEFINITIONS`, `PROFILE_SCORE_WEIGHTS`, `MATCH_GATES`
- All 6 Zustand stores with full action ripples documented and implemented
- Service layer (mock now, backend-ready signature)

**Phase B — Design system & shared logic (spec Phases 3–4)**
- Atoms + molecules + organisms (Sidebar 5-group, TopBar, DataTable, FilterPanel, brand pattern SVG)
- Motion hooks + `usePrefersReducedMotion` gate
- Skeleton loaders + empty states per page type
- `useFeatureGate`, `useDashboardConfig`, `useProfileScore`, `useAIMatch`
- Notification scheduler (`setTimeout` based, Zustand-driven)
- Auth guards (mock login, role switcher)

**Phase C — Auth + Onboarding (spec Phase 5)**
- Landing auth modal, role selection
- 6-step candidate onboarding wizard, 4-step employer wizard
- Profile completion widget with real-time score

**Phase D — Candidate Portal (spec Phase 6)**
- Personalized dashboard (3 variants: published / live / ended)
- My Matches (locked-state UI for <40%, gated reveal)
- Browse Jobs + Apply Modal + Applications tracker
- Browse Companies (save → ripple to Fair Map)
- Prepare Hub (5 sections, gated to `published`)
- Profile + Privacy Settings (per spec)
- Post-Fair Summary (gated to `ended`)
- Public Profile `/p/$username` with QR

**Phase E — Employer Portal (spec Phase 7)**
- Dashboard + daily agenda
- Booth Editor (drag-and-drop sections, brand upload, job add)
- Live Booth View (3-panel: queue + CVs/messages + stats)
- Browse Candidates + Shortlist Kanban (5 stages)
- Lead Capture, Interview Pipeline, Messages, Connections
- Team Management with roles
- Analytics + Sponsorship pages

**Phase F — Bidirectional AI Matching (spec Phase 8)**
- Weighted matching algorithm (pure function, 47 data points as spec)
- Match score badges on every job/company/candidate card
- "Why you match" breakdown modal

**Phase G — Live Fair Experience (spec Phase 9, the visual centerpiece)**
- Fair Hub shell with tabs + LIVE badge + announcements ticker
- Expo Hall: grid + SVG map view, filters, leaderboard sidebar, "Now Popular" rotator
- Individual booth (5 tabs) + CV Drop Modal + Waiting Queue + Recruiter Context Card
- Main Stage (video placeholder + chat sidebar)
- Sessions timeline (live / upcoming / past)
- Networking Lounge (speed networking + open grid + group rooms)
- Countdown fallback when event ≠ live

**Phase H — Post-Event & Conversion (spec Phase 10)**
- Interview Pipeline (candidate view)
- Persistent Messages Inbox
- Connections page
- Meeting rating flow

**Phase I — Organizer Control Center (spec Phase 11)**
- `/admin/login` separate from public
- Platform Overview (multi-event grid + YoY)
- Single Event Control (7 tabs)
- Event/Session/Company builders
- Check-in Station (tablet-optimized, bookmarkable)
- Live Event Monitor + Announcements composer

**Phase J — Gamification + Smart Notifications (spec Phase 12)**
- Points engine wired into every action's ripple
- Badge award system + leaderboard
- Notification trigger timeline (T-7d, T-3d, T-1d, meeting-1hr, etc.) via scheduled `setTimeout`
- Notification preferences page

**Phase K — Public Landing (spec Phase 13)**
- Cinematic hero with brand pattern parallax
- Animated stats bar, How It Works journey
- Featured event + companies + jobs
- AI matching interactive demo (mock)
- Networking + gamification + testimonials + sponsors + FAQ + footer CTAs

**Phase L — Polish (spec Phases 14–17)**
- Mobile responsive audit per page
- Accessibility pass: reduce-motion, keyboard nav, focus rings, 44×44px targets, alt text
- Cross-feature ripple verification (manual checklist from spec Section 1)
- Final motion + perf audit
- (Arabic + full RTL stays deferred per your answer)

## Risks & mitigations

- **Scope.** ~14 phases, hundreds of components. I will land them phase-by-phase, each verified before the next. Expect many turns.
- **Tailwind v4 vs spec.** Spec assumes Tailwind v3 `tailwind.config.js`. I'll express the same tokens through `@theme inline` in `styles.css`. Same utilities (`bg-usam-primary`, etc.), different declaration site.
- **TanStack Router strictness.** Every `<Link to>` must reference an existing route. I'll create route files before linking to them in the same batch.
- **Mock "real-time" features.** Speed networking, queue updates, leaderboards, "now popular" — all driven by `setInterval` writing to Zustand. Cleanly removable when backend lands.
- **No `useState` for shared data.** Easy to drift on; I'll enforce in each PR by routing every persisted/cross-component value through a store.
- **Backend swap readiness.** All async-shaped service functions return Promises today so swapping to real fetch later is a per-service change, not a component change.

## What I will NOT do

- No Supabase, no Lovable Cloud, no server functions, no edge functions.
- No `BrowserRouter` / `react-router-dom` (would break this project's shell).
- No CSS `@import` of Google Fonts (Tailwind v4 strips them).
- No editing of `routeTree.gen.ts`.
- No Arabic content / RTL switch in this build (deferred per your choice; tokens stay ready).

## Definition of done (per spec Section 7 MVP + your "complete frontend" ask)

All Phase A–L deliverables shipped, every route in the route map reachable, every store action has its documented ripples, every feature-gated UI degrades correctly across `draft/published/live/ended/archived`, landing page is the cinematic version, build passes, English-only, RTL flag scaffolded but off.

---

**Starting point after approval:** Phase A (foundation + data model + stores). This is the highest-leverage block — everything else compiles against it.
