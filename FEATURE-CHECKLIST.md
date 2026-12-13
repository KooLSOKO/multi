# Multi by Earny feature checklist

Feature target: the documented and observed Designer HQ journey, with a distinct Multi interface. Checked items work in the first, browser-local build. A checklist item stays open until it works in the user journey identified by its section.

## Public website

- [x] Responsive dark homepage, Multi wordmark, homepage navigation and demo entry.
- [x] Product overview covering studio tools, client workflow, AI and white-label capabilities.
- [x] Free, Team and White Label pricing cards with a primary ZAR price and quiet USD estimates. VAT wording appears on proposed paid prices.
- [x] Public FAQ, footer navigation and entry points to the studio demo and sample room.
- [x] Interactive homepage tour with a rotating sample project preview, scroll-linked client workflow, agent and white-label examples, and plan comparison.
- [ ] Verified customer proof, proper contact path, privacy, terms, data processing and security pages.
- [x] Public signup and sign-in demo entry points and sample client-room link.
- [ ] Supabase-backed account creation, Google OAuth and live client sign-in.
- [ ] Verify earned pricing claims, VAT status and actual checkout before enabling sales.

## Authentication and onboarding

- [x] Walk through the demo account, optional phone, starting workflow, studio profile, tools and welcome screens, then enter the existing project desk.
- [ ] Production studio email code, Google sign-in, expiry, retry handling, session management and logout.
- [ ] Create studio with identity, logo, slug, timezone and default process.
- [ ] Setup checklist with live completion states.
- [ ] Invite staff with owner/admin/member roles and revoke access.
- [ ] Resolve studio and client context from verified membership and hostname.
- [ ] Client invite and passwordless room access, studio-switching and invitation expiry.
- [ ] Verify account recovery, user deletion, studio export and tenant isolation.

## Studio workspace

- [x] Compact workspace sidebar, project list, active phases and review counts.
- [x] Add client and project, advance phase, share reviews and keep earlier decisions.
- [ ] Dashboard with all active work, due dates, next actions, owner and recent activity.
- [ ] Project/room switcher, global search, updates inbox, timers, notepad and configurable navigation.
- [ ] Client contacts, logo/colour, project archives, acquisition/intake and studio defaults.
- [ ] Tasks with assignee, dates, client and studio scopes, status/board, subtasks and completion.
- [ ] Week calendar, events, deadlines, milestones, timeline and phase rescheduling.
- [ ] Process template builder with custom stages, item types, ownership, questions, generated tasks, duplication and versioning.
- [ ] Form builder, sharing, responses, discovery workshops and editable strategy drafts.
- [ ] Internal and client-specific file libraries with versions, folders, upload, move, controlled sharing and download-all.
- [ ] Documents with PDF/Figma view, versions and client publication.
- [ ] Boards with image/video references, visual directions, comments, share and stop sharing.
- [ ] Canvas with images, notes, shapes/arrows, zoom, live cursors, comments and mentions.
- [ ] Chrome capture extension for user-selected references and boards.
- [ ] Artifacts with links, GitHub previews, HTML/ZIP uploads on an isolated origin, pinning and publishing.

## Client room and handover

- [x] Sample room with project progress, review, approval and change requests. Decisions reflect in the studio and survive reload.
- [ ] Invite-only room with welcome card, overview, timeline, contact and conversation.
- [ ] Private studio drafts and per-item sharing, revocation and version-pinned approvals.
- [ ] Client tabs for paperwork, documents, library, boards, canvas, forms and Brand Hub.
- [ ] Inline comments, notifications, replies, revision requests and approval history.
- [ ] Public-link and restricted brand hubs with identity assets, typography, palettes, guidelines and downloads.
- [ ] Client-facing artifacts and tools published only after an authorized decision.
- [ ] Handover and export, expired links, and documented read-only access on cancellation.

## Proposals, contracts, payments and plans

- [ ] Proposal creation, versioning, publication, acceptance and PDF.
- [ ] Contracts, versions, addendums, signatures, evidence records and signed PDF.
- [ ] Deposit and final invoices, numbering, line items, due dates, PDF, reminders and pay link.
- [ ] Finance overview with received/open/spent totals, expenses, manual payment and payment reconciliation.
- [ ] Studio-level recurring billing and entitlements for clients, team seats, storage and capabilities.
- [ ] Studio-to-client payments kept separate from Multi subscription payments.
- [ ] Custom domain verification/TLS, studio branding, sender domain verification and custom client helper.
- [ ] Limits, plan change, failed payment, cancellation, read-only access and export verified.

## Integrations, administration and MCP

- [ ] Personal connections for Google Calendar, read-only calendar feed, GitHub and Pinterest.
- [ ] Studio connections for Slack, Google Drive and Dropbox, with owner-controlled access.
- [ ] Accounting and checkout adapters. Benchmark includes Xero, QuickBooks, Stripe and manually tracked payment links. Evaluate Paystack for Multi subscriptions.
- [ ] Workspace settings for profile, appearance, language, notifications, team, logo, emails and clients.
- [ ] Remote MCP read tools for project context, tasks, decisions and brand assets with revocable authorization.
- [ ] Drafting tools, studio knowledge/skills, agent mention workflow and audited approval for external writes.
- [ ] Branded help agent for client-room questions and clear escalation to the studio.
- [ ] Cross-tenant access checks, audit logs, retention, backups/restore, retries, keyboard/mobile QA and accessible states.

## Browser-local workspace refinement

- [x] Responsive workspace sidebar and icon rail, grouped work navigation, search and activity.
- [x] Active and archived client views with a plan limit applied on creation and restoration. Sample projects are exempt.
- [x] Studio tasks, calendar events, process templates, form drafts and local responses.
- [x] Manual finance entries, reference records and basic canvas notes.
- [x] Homepage product mockups and local brand logos with reduced-motion support.
- [ ] Server-side plan entitlement enforcement with real authentication, shared records and a payment provider.
- [ ] Cloud uploads and sharing, collaborative boards/canvas and live integrations.

## Benchmark evidence and gaps

- Designer HQ public homepage, price comparison, FAQ, security, terms and data processing pages.
- Signed-in Earny workspace: dashboard, calendar, tasks, finance, forms, process, documents, library, artifacts, boards, canvas, settings, billing, integrations and first client-setup step.
- Public documentation confirms studio email code or Google and client email code. Verify post-code onboarding, an actual client session, paid controls, signatures and checkout separately.
- Next implementation slice: real tenant and client-room authentication, membership, projects, and versioned reviews across sessions.

[Designer HQ homepage and pricing](https://designerhq.app/) · [Security](https://designerhq.app/security) · [Terms](https://designerhq.app/terms) · [Data processing](https://designerhq.app/dpa)

Homepage integration marks are sourced from [Gil Barbara’s Logos collection](https://github.com/gilbarbara/logos). Workspace navigation uses [Lucide](https://lucide.dev/) icons. Demo avatar photos are from [Unsplash](https://unsplash.com/). Product images depict a fictional sample project.
