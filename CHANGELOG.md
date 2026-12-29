# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

- Make the catalog first-run copy honest, add Privacy and Terms footer links, and stop auto-importing leftover browser stack drafts on sign-in. Signed-in users can import those drafts only after an explicit choice.
- Add a weekly AI tools email signup and a public Submit a tool / Partner form. Leads are stored write-only in Cloud Firestore after consent. Deploy the updated `firestore.rules` before relying on hosted signup.
- Bump `lucide-react` from 1.88.0 to 1.91.0.

- Add crawlable public AI-tool discovery, comparison and workflow-stack guides, canonical XML sitemap, robots.txt, search ownership tags, and optional consent-gated guide-only analytics (disabled by default). Defer nonessential hero and ambient canvas loading to capable, idle desktops and keep hero text immediately visible. Keep app routes and private workspaces unchanged.

- Add the Whizi, ChatSequel, and Xquik community suggestions. Leave editorial ratings and charts blank until reviewed; unrated entries do not affect the score average.

- Validate and bound assistant conversation history in both the client and API. Return consistent JSON errors for invalid or oversized requests without logging request-body or upstream error contents.
- Keep unknown API routes out of the SPA fallback and respect the host-provided port in the standalone server.

## [4.1.0] - 2026-11-17

### Codebase Audit Fixes, Gemini 4 Server Proxy & Security Hardening
- **Server-Side Gemini 4 Proxy & Schema Validation (`server/services/aiService.ts`, `services/geminiService.ts`, `server/routes/apiRoutes.ts`)**:
  - Upgraded server-side Gemini model to `gemini-4-hydrogen` with `@google/genai` (`^3.4.0`), `Type`-checked structured JSON response schema for workflow synthesis, and strict `validIds` canonical post-filtering.
  - Consolidated all assistant and workflow synthesis requests exclusively through `/api/chat` and `/api/workflow/suggest` Express proxy routes, removing legacy browser key handling across `Profile.tsx`, `EditProfileModal.tsx`, `ApiDocs.tsx`, `Documentation.tsx`, `Support.tsx`, and `.env.example`.
  - Updated `/api/sysinfo` (`version: "4.1.0"`), guarded pagination params with `Number.isFinite`, and cleaned duplicate route clones.
- **Firestore Security Rules, PII Isolation & Atomic Upvotes (`firestore.rules`, `firebase-blueprint.json`, `services/toolService.ts`, `services/reviewService.ts`, `scripts/syncRules.ts`)**:
  - Separated public upvote tallies (`toolStats/{toolId}`) from private voter records (`toolUpvotes/{toolId}_{userId}`) with atomic `writeBatch` updates in `toolService.toggleToolUpvote()`.
  - Deployed hardened `firestore.rules` enforcing exact document field schemas, server timestamps (`isServerTimestamp`), public HTTPS SSRF regex checks on avatars and submissions, and `@firebase/eslint-plugin-security-rules` lint compliance (`eslint.config.js`).
- **Frontend Stability, Performance & UX Fixes (`App.tsx`, `index.css`, `components/*`, `pages/*`)**:
  - Defined `--color-dark-850`, `--color-dark-750`, and Google Fonts (`Inter`, `Space Grotesk`, `JetBrains Mono`) in `index.css`.
  - Extracted Three.js scene into lazy-loaded `components/HeroCanvas.tsx` and enabled `React.lazy` code splitting across all routes plus `<ScrollToTop />` navigation reset in `App.tsx`.
  - Fixed `ToolDetails.tsx` upvote tally initialization, auth gating, and `ReviewSection.tsx` review update prefill/deduplication.
  - Replaced `window.confirm`/`alert` in `Stacks.tsx` with an inline React delete confirmation modal and error banner; wired `?tools=` pre-selection in `ComparisonPage.tsx`, `?q=` auto-run in `Assistant.tsx`, and working `Copy Stack` in `StackDetails.tsx`.
  - Added `Submitted Tools` status visibility (`PENDING_REVIEW`, `APPROVED`, `REJECTED`) in `Profile.tsx` and `SubmitToolModal` confirmation notice in `Home.tsx`.
  - Added interactive `POST /api/workflow/suggest` tab and dynamic registry metrics in `ApiDocs.tsx`; removed dead buttons and pulsing telemetry indicators across pages.
- **Test Suites & Documentation Sync (`tests/*`, `README.md`, `PRD.md`, `PLANNING.md`, `TASKS.md`, `AGENTS.md`, `pages/Documentation.tsx`, `pages/Support.tsx`, `pages/PrivacyPolicy.tsx`, `pages/TermsOfService.tsx`)**:
  - Fixed category fixtures in `tests/firestoreRules.test.ts` and `tests/e2eWorkflows.test.ts`; added proxy error-handling specs, SSRF avatar assertions (`tests/security.test.ts`), and `toolStats`/`toolUpvotes`/review-schema threat-matrix tests.
  - Updated all repository and in-app documentation to match the November 2026 v4.1 architecture.

## [4.0.0] - 2026-10-13

### Strictly Bounded AI Workflow Synthesis Engine
- **Dedicated Workflow Synthesis Feature (`components/AIWorkflowSuggester.tsx`, `services/geminiService.ts`, `server/services/aiService.ts`)**:
  - Implemented the AI Workflow Architect powered by `gemini-3.8-flash`.
  - Constrained the AI exclusively to suggesting multi-step AI workflow toolchains and pipeline integrations.
  - Enforced a hard boundary preventing the AI from referencing or hallucinating any model or tool outside the JengaForge canonical repository.
  - Added deterministic schema output (`workflowTitle`, `targetObjective`, `estimatedComplexity`, `steps`, `canonicalToolIds`, `summary`) and integrated one-click "Save As Stack" directly into authenticated Firestore workspaces.
- **REST Workflow Endpoint & Rate Limiting (`server/routes/apiRoutes.ts`, `types.ts`)**:
  - Added dedicated POST `/api/workflow/suggest` endpoint protected by IP rate limiting and server-side model validation.
  - Integrated BYOK client-side execution when `USER_GEMINI_API_KEY` is present in `localStorage`.
- **Automated Constraint Invariant Tests (`tests/e2eWorkflows.test.ts`)**:
  - Added Subtest 5 verifying that system prompt invariants explicitly forbid non-workflow tasks and mandate 100% adherence to repository tool IDs.

## [3.9.0] - 2026-10-08

### Production Security, Emulator Testing & Modular Architecture
- **Firebase Emulator Security Threat Matrix (`tests/firestoreRules.test.ts`, `firebase.json`, `firestore.indexes.json`)**:
  - Implemented real behavioral security testing against all 11 threat vectors: cross-user profile tampering, forged submission ownership, status modification, extra-field injection, non-canonical tool voting, cross-user vote casting, duplicate review creation, review author takeover, profile metric alteration, client timestamp forging, and unauthenticated writes.
  - Added `firebase.json` emulator configuration and `firestore.indexes.json` composite indexes.
- **Dedicated GitHub Security Workflows (`.github/workflows/codeql.yml`, `.github/workflows/dependency-review.yml`, `.github/workflows/ci.yml`)**:
  - Added dedicated CodeQL static analysis workflow (`codeql.yml`) targeting JavaScript/TypeScript with `security-extended` and `security-and-quality` suites.
  - Added GitHub Dependency Review action workflow (`dependency-review.yml`) for pull requests with high-severity alert gates.
  - Configured CI pipeline with Java 21 setup and automatic Firebase Emulator execution for rules testing.
- **Server-Only Timestamp Semantics Enforcement (`firestore.rules`, `services/stackService.ts`)**:
  - Tightened Firestore security rules to strictly mandate `isServerTimestamp(val)` (`val == request.time`), rejecting arbitrary client-supplied ISO timestamp strings on create/update.
  - Migrated `stackService.ts` to `serverTimestamp()` on create and update with normalized client deserialization.
- **Modular Express Backend Architecture (`server/routes/`, `server/middleware/`, `server/services/`, `server.ts`)**:
  - Decoupled `server.ts` into clean modular architectural layers: `server/middleware/security.ts`, `server/services/aiService.ts`, and `server/routes/apiRoutes.ts`.
  - Resolved `trust proxy` configuration: explicitly reads `TRUST_PROXY` environment variable, defaulting to 1 in production and `false` in local development.
  - Refactored AI prompt generation into `aiService.ts` to dynamically consume the active canonical `TOOLS_REGISTRY` without stale hard-coded ecosystem assertions.
- **Firebase App Check Abuse Protection (`firebase.ts`, `.env.example`)**:
  - Added client-side Firebase App Check integration with `ReCaptchaV3Provider` and debug token support for development environments.


### Client Firestore Server Timestamp & Read Path Hardening
- **Active `serverTimestamp()` Integration (`services/toolService.ts`, `services/reviewService.ts`)**:
  - Replaced client-generated ISO timestamp writes (`new Date().toISOString()`) with Firestore's atomic `serverTimestamp()`, aligning application writes with security rule constraints.
  - Added robust timestamp deserialization in `reviewService.ts` (`normalizeTimestamp`), seamlessly converting Firestore `Timestamp` objects and ISO strings for UI rendering without crashes.
- **Canonical Registry Validation on Read Paths (`services/toolService.ts`)**:
  - Added canonical registry verification in `hasUserUpvoted(toolId)` to prevent clients from querying arbitrary or non-canonical document references.
- **Client Error Redaction across All Firestore Services (`services/reviewService.ts`)**:
  - Applied `sanitizeClientErrorMessage()` to review submissions, ensuring internal Firebase error traces and paths are masked from users.

### Production Hardening & Security Pipeline Resolution
- **Automated Registry & Security Rules Synchronization (`scripts/syncRules.ts`, `package.json`)**:
  - Implemented automated sync script `scripts/syncRules.ts` that derives `canonicalToolIds()` directly from `TOOLS_REGISTRY`, removing duplicate sources of truth.
  - Linked sync script to `npm test` and CI workflow pipelines to prevent configuration divergence.
- **Strict Exact-Schema Document Enforcement (`firestore.rules`)**:
  - Replaced permissive field matching on `toolSubmissions` with exact schema constraint `hasExactFields(...)`, rejecting arbitrary extra fields injected by malicious actors.
- **Server Timestamp Support (`firestore.rules`, `services/toolService.ts`)**:
  - Added `isTimestampOrServerTimestamp()` validator allowing both strict ISO strings and atomic `request.time` server timestamps for `createdAt` and `updatedAt`.
- **Sanitized Client Error Handling (`services/securityUtils.ts`, `services/toolService.ts`)**:
  - Added `sanitizeClientErrorMessage()` to redact raw Firestore/Firebase errors, project identifiers, and stack traces before surfacing feedback in the UI.
- **Dynamic AI Model Registry Integration (`server.ts`)**:
  - Removed static hard-coded model/tool worldviews from the assistant prompt in `server.ts`.
  - Implemented `buildSystemInstruction()` to dynamically ground the Gemini system instruction with real-time `TOOLS_REGISTRY` and `FEATURED_STACKS`.
- **Configurable Reverse-Proxy Trust (`server.ts`)**:
  - Replaced hard-coded `trust proxy = 1` with configurable `TRUST_PROXY` environment variable handling.
- **Dedicated Firestore Security Rules Test Suite (`tests/firestoreRules.test.ts`)**:
  - Added automated security invariant test suite verifying canonical synchronization, exact schemas, UID forging protection, upvote/review authorizations, SSRF boundaries, and profile immutability.
- **Enhanced Security CI Pipeline (`.github/workflows/ci.yml`)**:
  - Added GitHub Dependency Review, CodeQL security scanning, npm audit with strict thresholds, and automated rules validation.

## [3.8.1] - 2026-10-07

### Architectural Unification & Zero-Trust Hardening
- **Decommissioned Obsolete Server Endpoints (`server.ts`)**:
  - Completely removed legacy in-memory submission and upvote endpoints (`POST /api/v2/tools/submit`, `POST /api/v2/tools/:id/upvote`) and ephemeral trackers (`toolSubmissions`, `upvotedMap`).
  - Unified the architecture to use authenticated, persistent Firestore operations with cryptographic user verification, eliminating the split-architecture vulnerability.
- **Firestore Canonical Registry Enforcement (`firestore.rules`, `services/toolService.ts`)**:
  - Embedded `canonicalToolIds()` validation in Firestore rules to guarantee that `toolUpvotes`, user `savedToolIds`, `reviews`, and custom `stacks` can only reference canonical JengaForge tools.
  - Added CEL rule `data.toolIds.hasOnly(canonicalToolIds())` preventing arbitrary or spoofed tool IDs across all stack documents.
- **Deep Firestore URL & SSRF Defense (`firestore.rules`, `services/securityUtils.ts`, `components/SubmitToolModal.tsx`)**:
  - Replaced weak scheme prefix checks with RE2 regex rule `isSafePublicHttpsUrl(url)` directly in Firestore security rules.
  - Rejects localhost, loopback, private RFC 1918 IPv4 ranges (10.*, 172.16-31.*, 192.168.*), AWS/GCP cloud metadata (169.254.169.254), and internal domain names (.local, .internal, .lan, .corp, .test), strictly requiring HTTPS.
- **Shared Production Security Module & Test Refactoring (`services/securityUtils.ts`, `tests/security.test.ts`)**:
  - Extracted `isValidHttpUrl`, `isAllowedOrigin`, and `sanitizeProfileUpdates` into `services/securityUtils.ts`.
  - Replaced all duplicated test logic with direct imports of production implementations, ensuring test assertions validate the actual runtime code.
- **Developer API Docs Realignment (`pages/ApiDocs.tsx`)**:
  - Updated API docs and interactive console to reflect real REST endpoints (`/api/v2/tools`, `/api/v2/tools/:id`, `/api/v2/stacks/featured`, `/api/v2/stats`, `/api/chat`, `/api/health`).
  - Updated BYOK documentation copy to accurately reflect zero-trust browser-side execution rather than deprecated header transmission.

### Security, Persistence & CI Hardening
- **Authenticated & Persistent Tool Submissions (`services/toolService.ts`, `server.ts`, `firestore.rules`)**:
  - Migrated tool submissions from ephemeral in-memory state to persistent Cloud Firestore (`toolSubmissions/{submissionId}`).
  - Locked `submittedBy` strictly to `request.auth.uid` via Firestore security rules and client derivation.
  - Hardened `/api/v2/tools/submit` to require valid `Authorization: Bearer <token>`, returning HTTP 401 for unauthenticated calls.
- **Persistent Multi-Instance Upvote Architecture (`services/toolService.ts`, `firestore.rules`)**:
  - Replaced volatile server-memory IP tracking with persistent Firestore documents (`toolUpvotes/{toolId}_{userId}`).
  - Enforced deterministic idempotency: exactly 1 upvote per user per tool.
- **Stack Registry Integrity & Canonical Validation (`services/stackService.ts`, `tests/security.test.ts`)**:
  - Implemented `filterCanonicalToolIds` to validate tool lists against the canonical registry, rejecting arbitrary or malicious tool IDs.
- **Client Metric Lockdown (`context/AuthContext.tsx`, `firestore.rules`)**:
  - Locked `masteryLevel` and `stacksCreated` as server-controlled metrics; client mutations are rejected by Firestore security rules.
- **Review Update Lifecycle & Verified Identity (`services/reviewService.ts`, `firestore.rules`)**:
  - Fixed update lifecycle bug by preserving original `createdAt` and setting `updatedAt`.
  - Verified reviewer identity directly from `auth.currentUser` rather than untrusted client payloads.
- **CORS Policy Hardening (`server.ts`)**:
  - Tightened origin allowlist by eliminating broad wildcard matches in favor of exact production and preview hostnames.
- **Automated Testing & CI Pipeline (`tests/`, `.github/workflows/ci.yml`, `.github/dependabot.yml`)**:
  - Built comprehensive automated security and data-integrity test suite (`tests/security.test.ts`, `tests/registry.test.ts`).
  - Added `npm test` and `npm run typecheck` scripts.
  - Updated CI to run lint, typecheck, automated test execution, dependency vulnerability audit (`npm audit`), and build.
  - Configured automated Dependabot dependency updates.
- **Production Efficiency & Sanitized Errors (`firebase.ts`, `context/AuthContext.tsx`)**:
  - Removed startup test connection probe in production.
  - Sanitized Firestore error handling to avoid leaking internal collection paths and user identifiers.

## [3.7.0] - 2026-10-04

### Security & Architecture Hardening
- **Gemini BYOK Client-Side Isolation (`services/geminiService.ts`, `server.ts`)**:
  - Enforced zero-trust boundary for user API keys. When Bring-Your-Own-Key is used, requests are executed client-side via `@google/genai` directly from the user's browser, preventing user keys from ever touching proxy headers, server traces, or backend logs.
  - Hardened `/api/chat` to exclusively use `process.env.GEMINI_API_KEY` in server-proxy mode.
- **CORS Allowlist Enforcement (`server.ts`)**:
  - Replaced open `cors()` with an origin allowlist restricted to `https://jenga-forge.vercel.app`, `https://jengaforge.ai`, and local development ports.
- **Community Tool Moderation Workflow (`server.ts`, `components/SubmitToolModal.tsx`)**:
  - Submissions are assigned `PENDING_REVIEW` status in a staging queue rather than directly polluting the live canonical registry.
  - Implemented SSRF-resistant URL validation (`isValidHttpUrl`) verifying public DNS hostnames and rejecting private RFC 1918 IPs, link-local addresses, and `.local`/`.internal` domains.
- **Database Idempotency & Firestore Rules Hardening (`firestore.rules`, `services/reviewService.ts`)**:
  - Converted review creation to deterministic document IDs (`reviews/{userId}_{toolId}`) with Firestore rules enforcement, guaranteeing a strict 1-review-per-user-per-tool constraint at the database layer.
  - Hardened user document mutation rules preventing modification of `id`, `email`, and `joinedAt`.
  - Sanitized `updateProfile` in `context/AuthContext.tsx` with field-level whitelisting.

### Repo Hygiene & Ecosystem Sync
- Removed redundant `bun.lock` to unify dependency management around standard `package-lock.json` and `npm`.
- Synchronized all tool registry entries in `constants.ts` with `status: "Active" | "Watch" | "Deprecated"` and `lastVerified: "October 2026"`.
- Updated server ecosystem telemetry, assistant dates, and model references.

## [3.6.0] - 2026-10-03

### Added
- **Mandatory Real-Time Model Sync Agent Directive (`AGENTS.md`)**:
  - Codified the permanent first-task protocol requiring agents to run Google web searches for latest model updates, deprecations, and version bumps before modifying model constants.
- **October 2026 Frontier Model Landscape Sync (`constants.ts`, `README.md`)**:
  - **Anthropic Claude**: Added **Claude Sonnet 5.5** (Sept 28, 2026 coding benchmark) and **Claude Opus 5.5** (Sept 22, 2026 senior reasoning).
  - **OpenAI**: Added **GPT-6 Astra** (Sept 22, 2026 frontier flagship) with multi-agent orchestration.
  - **Google DeepMind**: Added **Gemini 4 Argon** (Oct 1, 2026 enterprise 1M-token model) and updated Gemini 3.1 Pro.
  - **xAI**: Added **Grok 4.7** (Sept 21, 2026 coding endurance and self-verification).
  - **DeepSeek**: Added **DeepSeek-V4.1-Flash** (Sept 10, 2026 native visual understanding open-weight model).
  - **Image & Video**: Added **FLUX 3 Image** (Oct 2, 2026 4K layout control), **Midjourney V8.2** (instruction edits & 4K HD), and **Runway Gen-4.5**.
  - **Active Workflows Sync**: Updated `FEATURED_STACKS` across Autonomous Developer, Cinematic Video Creator, and Deep Research to reference the verified live frontier tools.
  - **Deprecation Pipeline**: Documented legacy and discontinued status for Sora Interactive, DALL·E standalone, Runway Gen-2, and legacy copy generators with visual UI badges and alert notices.


## [3.5.0] - 2026-04-20

### Added
- **Global Search & Command Palette System (`components/GlobalSearchModal.tsx`)**:
  - Implemented real-time multi-dimensional search spanning AI Tools, Featured Workflows/Stacks, Categories, and quick utilities.
  - Multi-criteria matching: tool/stack names, descriptions, categories, tags, pricing tiers, roles, and integrated tool lists.
  - Global keyboard navigation (`⌘K` / `Ctrl+K` and `/` quick shortcut triggers) with arrow key selection (`↑`/`↓`), `Enter` navigation, and `Esc` dismissal.
  - Category filter tabs (`All`, `Tools`, `Workflows`, `Categories`) with live match counts.
  - Trending search shortcuts, recent search history persistence via `localStorage`, and instant fallback actions.
  - Seamless navigation bar integration across desktop and mobile headers (`components/Layout.tsx`).
- **High-Performance Kinetic Blueprint Canvas Animation (`components/AmbientBackground.tsx`)**:
  - Upgraded global ambient background with hardware-accelerated 60fps HTML5 Canvas rendering.
  - Interactive laser crosshair reticle and horizontal/vertical guide beams tracking cursor with smooth mathematical lerp damping.
  - Real-time digital drafting coordinate readout (`[ X : Y ] CAD.01`) in JetBrains Mono.
  - Interactive seismic pulse shockwaves radiating dynamically across grid lines upon mouse clicks.
  - 28 floating construction micro-sparks and luminous blueprint data nodes with breathing luminescence.
  - Architectural blueprint calibration ruler notches (`000` - `192`) and signature Jengo hazard stripe top rule.
  - Battery-friendly lifecycle optimization pausing rendering on tab blur and fully respecting `prefers-reduced-motion`.


## [3.4.0] - 2026-04-20

### Added
- **Kinetic Architectural 3D Forge & Blueprint Grid (`components/Robot3D.tsx`)**:
  - Replaced literal static box with an architectural assemblage of 6 interlocking construction beams/bricks with sharp wireframe edges, glowing octahedral forge core, and damped 3D cursor parallax.
  - Added `ArchitecturalGrid` with perspective-tilted blueprint wireframe lines, expanding scan wave pulses, and origin crosshairs.
  - Upgraded `ParticleField` to 180 deterministic harmonic construction embers with interactive cursor deflection and dual-axis wave physics.
  - Replaced external HDR network assets with pure local multi-directional procedural lighting.
  - Built-in `prefers-reduced-motion` support honoring WCAG accessibility standards.
- **Ambient GPU-Accelerated Blueprint & Cursor Spotlight (`components/AmbientBackground.tsx`)**:
  - Created a global 60fps GPU compositor ambient background with hairline blueprint grid, smooth lerp-damped cursor aura (`#FFD100`/`#FF8C00`), and architectural survey corner brackets across all app routes via `Layout.tsx`.

## [3.3.0] - 2026-04-20

### Added
- **Jengo AI Design Language v1.0 Branded Favicon**:
  - Created flat, line-based construction block and J-foundation vector favicon (`public/favicon.svg` and `public/favicon.ico`) in Bunifu Yellow (`#FFD100`) and Jengo Black (`#0A0A0A`).
  - Configured standard and high-density SVG/ICO links and Apple touch icons in `index.html`.
- **OpenGraph & Twitter Card SEO Infrastructure**:
  - Created 1200x630 social card assets (`public/social-card.png`, `public/social-card.svg`, `public/og-image.png`) with signature 45° hazard stripes, architectural blueprint grid, and Bunifu Suite branding.
  - Enhanced `index.html` with complete OpenGraph metadata, Twitter `summary_large_image` cards, author/keyword tags, and Schema.org JSON-LD `WebApplication` structured data.
- **Interactive Social Card Share Modal (`components/SocialShareModal.tsx`)**:
  - Interactive social share dialog featuring live social card rendering and direct 1-click share intents for X (Twitter), LinkedIn, WhatsApp, Telegram, Reddit, and native device share (`navigator.share`).
  - Direct share link copy with instant visual confirmation (zero `window.alert` violation).
  - Developer Markdown badges and HTML embed snippets with one-click clipboard copying for READMEs and blogs.
  - Seamlessly integrated across Tool Details (`ToolDetails.tsx`), Stack Blueprints (`StackDetails.tsx`), Tool Directory Cards (`ToolCard.tsx`), and global Header/Footer (`Layout.tsx`).

## [3.2.0] - 2026-04-20

### Added
- **Full-Stack REST Tool Integration (`services/toolService.ts`)**:
  - Connected frontend client to Express backend routes (`/api/v2/tools`, `/api/v2/tools/:id`, `/api/v2/stats`, `/api/health`).
  - Added resilient client-side fallback with query filtering and pagination when backend is offline.
  - Live server health badge with real-time ping latency display on Directory Explore screen.
- **Crowdsourced Tool Submission Portal (`SubmitToolModal.tsx`)**:
  - Interactive submission modal for creators to publish AI models, agents, and frameworks.
  - Direct integration with `POST /api/v2/tools/submit` validation and instant directory propagation.
- **Live Tool Upvoting & Engagement (`ToolDetails.tsx`)**:
  - Live upvote button with active state toggle hitting `POST /api/v2/tools/:id/upvote`.
  - Share link button with clipboard copy confirmation.
- **Interactive Developer API Explorer & Console (`ApiDocs.tsx`)**:
  - Live API testing console allowing developers to test GET/POST endpoints against the live Express server.
  - Real-time ecosystem metrics dashboard (Total Tools in DB, Average Rating, Reviews count).
  - Multi-language client code generator (cURL, TypeScript/fetch, Python/requests) with one-click copy.

### Added
- 3D Interactive Animation UI/UX with Framer Motion.
- Advanced parallax effects on Hero sections.
- 3D tilt interactions on Tool Cards.

## [3.1.0] - 2026-04-20

### Added
- **Full-Stack Backend Infrastructure (`server.ts`)**:
  - Implemented server-side Gemini AI proxy route (`POST /api/chat`) with strict request sanitization, dedicated rate-limiting (30 req/min), and BYOK header support.
  - Deployed RESTful Tools API (`GET /api/v2/tools` and `/api/v2/tools/:id`) with query search, multi-category filters, sorting, and pagination metadata.
  - Added Featured Stacks API (`GET /api/v2/stacks/featured`).
  - Added System Info (`GET /api/sysinfo`) and Health checks (`GET /api/health`).
- **Enhanced Comparison Matrix (`ComparisonPage.tsx`)**:
  - Added support for comparing up to 5 tools simultaneously.
  - Implemented "Freeze Baseline Tool" capability with sticky positioning, visual badges, and instant benchmark locking.
  - Added live registry filtering within the comparison picker.
- **Directory Pagination & Filter Sync (`Home.tsx`)**:
  - Implemented responsive pagination controls (9 tools per page) with page number navigation and item counts.
  - Full URL search parameter synchronization (`useSearchParams`) for category, query, sort, and page state.
- **Firestore Legacy Migration**:
  - Automatic migration script in `AuthContext` to transition any legacy `localStorage` stacks into the user's Firestore collection.
- **Developer Documentation (`ApiDocs.tsx`)**:
  - Documented live `/api/v2/tools`, `/api/v2/stacks/featured`, and `/api/chat` endpoints.

## [3.0.0] - 2026-03-14

### Changed
- **Major Data Update**: Shifted the timeline to April 2026.
- Updated `TOOLS_REGISTRY` to include the latest Generation 5 models and real-time updates:
  - Gemini 3.1 Pro (Google)
  - ChatGPT 5.4 (OpenAI)
  - Claude 4.7 Opus & Sonnet (Anthropic)
  - Grok 4.3 (xAI)
  - Sora Interactive (OpenAI)
  - Devin v2 & v0.dev (V3)
  - DeepSeek-V4 (China)
  - Midjourney v8
- Updated Gemini AI Assistant prompt to reflect the April 2026 landscape.
- Updated UI verification badges to "Verified 2026".
- Refactored `ToolDetails.tsx` to use lazy initialization for `useState` and `useMemo` for derived states.

## [2.0.0] - 2025-12-08

### Added
- Introduced the concept of "Agentic Systems" vs "Chatbots".
- Added `FEATURED_STACKS` for curated tool collections.
- Added comprehensive tool specifications (power, ease of use, community, cost efficiency, integration).

### Changed
- Shifted timeline to December 2025.
- Renamed `MOCK_TOOLS` to `TOOLS_REGISTRY` to signify production-ready live data.
- Updated Gemini AI Assistant prompt to reflect the December 2025 landscape.

## [1.0.0] - 2024-10-01

### Added
- Initial release of JengaForge AI Tools Repository.
- Basic tool listing and filtering.
- Integration with Gemini 2.0.
- User authentication and profile management.
- Custom stack creation.
