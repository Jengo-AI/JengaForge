# JengaForge 🏗️

> **Curated AI tools and models registry with Gemini-powered recommendations, workflow stack builder, and side-by-side radar comparisons.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-jenga--forge.vercel.app-FFD100?style=for-the-badge&logo=vercel&logoColor=black)](https://jenga-forge.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg?style=for-the-badge)](./LICENSE)
[![CI Status](https://img.shields.io/badge/CI-Passing-success?style=for-the-badge&logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)
[![Last Verified](https://img.shields.io/badge/Last%20Verified-October%202026-FF8C00?style=for-the-badge)](./constants.ts)

![JengaForge Architecture Banner](./public/social-card.png)

---

## 🌟 What is JengaForge?

**Jenga** (*Swahili: to build, to construct*) + **Forge** (*to shape, to engineer*).

JengaForge is an open-source, living repository and workflow architect for creators, developers, and engineers navigating the fast-moving AI ecosystem. Rather than just listing tools, JengaForge helps teams evaluate capabilities, build interoperable "Stacks," and identify deprecated or superseded models before committing engineering resources.

- **Live Production App:** [jenga-forge.vercel.app](https://jenga-forge.vercel.app)
- **GitHub Topics:** `ai-tools` · `generative-ai` · `llm` · `gemini` · `react` · `vite` · `firebase` · `tailwindcss` · `africa` · `kenya`

---

## ✨ Key Features

- **Living AI Tools & Models Registry:** Curated directory of 26 verified tools and models across 8 key verticals (Frontier LLMs, AI Coding IDEs, Image Generation, Video Generation, Audio/Speech, Productivity, Autonomous Agents, and Prompt Engineering). Each entry includes pricing tiers, capability radars, and last-verified timestamps.
- **Workflow Stacks Architect & AI Workflow Synthesizer:** Combine complementary tools into end-to-end pipelines, clone curated starter stacks, or synthesize bounded multi-step architectures via Gemini 4 (`POST /api/workflow/suggest`). Save to Cloud Firestore and share public `/stack/:id` links.
- **Interactive Multi-Model Radar Comparisons:** Side-by-side parametric radar benchmarks comparing up to 5 tools simultaneously with sticky baseline locking across Ease of Use, Raw Power, Community Adoption, Cost Efficiency, and Ecosystem Integration.
- **Server-Proxied Gemini Architecture Advisor (JengaAgent):** Conversational assistant (`POST /api/chat`) and workflow synthesizer powered by `@google/genai` (`gemini-4-hydrogen`) executing securely on the Express backend.
- **Community Upvotes, Reviews & Submissions:** Deterministic atomic tool upvoting (`toolUpvotes` + `toolStats`), verified 1-review-per-user ratings, and a moderated `PENDING_REVIEW` tool submission workflow visible in your Profile.
- **Global Search & Command Palette (`⌘K` / `/`):** Fast multi-dimensional search indexing tools, stacks, categories, and tags with full keyboard arrow navigation.
- **Active Deprecation Tracking:** Proactive labeling of discontinued, acquired, or legacy models (e.g., Sora Interactive, Runway Gen-2, DALL·E standalone) with recommended modern migration paths.
- **Brutalist Infrastructure Aesthetic:** High-contrast Kenyan-inspired design system (`#0A0A0A` Jengo Black, `#FFD100` Bunifu Yellow, `#FAF9F5` Paper White) featuring line-based construction motifs and lazy-loaded Three.js + HTML5 Canvas drafting visuals.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | React 19, TypeScript, Vite |
| **Styling & Design System** | Tailwind CSS v4, Jengo AI Design Language v1.0 |
| **Animation & Visuals** | Framer Motion (`motion/react`), Three.js (`@react-three/fiber`, lazy-loaded), HTML5 Canvas |
| **Data Visualization** | Recharts (Radar benchmarks, capability matrices) |
| **Backend & Storage** | Firebase Authentication, Cloud Firestore (hardened `firestore.rules`), Express 5 / Node.js server |
| **AI Integration** | Server-side Google Gen AI SDK (`@google/genai`, `gemini-4-hydrogen`) |
| **Icons & Typography** | Lucide React, Space Grotesk, Inter, JetBrains Mono |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20.x or 22.x
- npm 10+

### 1. Clone & Install
```bash
git clone https://github.com/Jengo-AI/JengaForge.git
cd JengaForge
npm install
```

### 2. Configure Environment (Optional)
Copy the example environment file:
```bash
cp .env.example .env
```

To enable the server-side Gemini Assistant and Workflow Synthesizer routes (`/api/chat` and `/api/workflow/suggest`), set your API key in `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Firebase Configuration
- **Local development:** run `npx firebase-tools emulators:start --only auth,firestore --project demo-jengaforge` with Java 21 installed, then start the app and open `http://localhost:3000`. Use a mock account from the local Google popup. The SDK uses the loopback Auth (9099) and Firestore (8085) emulators; do not use real credentials.
- **Vercel Preview:** set `VITE_FIREBASE_PREVIEW_CONFIG` for **Preview only** (and each intended custom preview environment). Paste the JSON object for a dedicated, non-production Firebase Web App with its `projectId`, `authDomain`, `apiKey`, `messagingSenderId`, and `appId`. These are public client identifiers, not a service-account key. Use the stage project's default `<projectId>.firebaseapp.com` auth domain and default Firestore database. Ensure the Vercel system environment variables are exposed. If the config is missing, malformed, or identifies production, the catalog is available but the Firebase SDK is not started.
- **Production:** the production build uses the existing `firebase-applet-config.json`. A build lacking both Vercel environment markers only enables production Firebase on the existing canonical host, `jenga-forge.vercel.app`; elsewhere it defaults to catalog-only. A preview-marked build never switches to production Firebase based on hostname. Use a fresh production build rather than promoting a preview artifact.

Before hosted testing, confirm the preview Web App and browser key belong to the same separate Firebase project in its console. Enable the Google provider there, add the exact preview hostname to that project's Authorized Domains, and apply this repository's Firestore rules and indexes to **that project only**. If using App Check, scope its browser site key to the matching environment. As a smoke test: verify the intended project, sign in with a test account, save and reload a disposable stack, test the share URL from a signed-out window, and verify that a second test account cannot edit the first account's stack. Under the current rules, saved stacks are publicly readable; use dummy data only. Remove the disposable stack after testing. Do not enable or run real model calls as part of this Firebase check.

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Verify, Test & Build
```bash
npm run lint
npm run typecheck
npm test
npm run build
```

---

## 📋 The Living AI Registry (Status: October 2026)

JengaForge tracks the frontier shift toward reasoning models, deep research agents, and autonomous multimodal pipelines:

| Model / Tool | Category | Status | Primary Focus |
|---|---|---|---|
| **Claude Sonnet 5.5** | LLM | `Active` | Coding precision benchmark, next-gen Computer Use, 40% cost reduction |
| **Claude Opus 5.5** | LLM | `Active` | Autonomous architecture, zero-shot complex logic, senior reasoning |
| **GPT-6 Astra** | LLM | `Active` | Multi-agent orchestration, infinite collaborative canvas, deep verification |
| **Gemini 4 Argon** | LLM | `Active` | Enterprise frontier model with 1M context for software engineering & cyber |
| **Gemini 3.1 Pro** | LLM | `Active` | Deep System 3 reasoning, 5M+ context window, cross-modal orchestration |
| **Grok 4.7** | LLM | `Active` | Coding endurance self-verification and real-time global telemetry |
| **DeepSeek-V4.1-Flash** | LLM | `Active` | Sovereign open-weight visual understanding, high math/logic efficiency |
| **Cursor Agent (v3)** | Dev Tools | `Active` | Multi-file codebase synthesis and autonomous repository generation |
| **v0.dev (V3)** | Dev Tools | `Active` | Instant full-stack UI and component generation |
| **Runway Gen-4.5** | Video Gen | `Active` | Directing control, camera stabilization, physics rendering |
| **Google Veo 3.1** | Video Gen | `Active` | 1080p cinematic generation with synchronized audio |
| **FLUX 3 Image** | Image Gen | `Active` | 4K multimodal foundation, bounding-box composition, pixel layout control |
| **Midjourney V8.2** | Image Gen | `Active` | Instruction-based edits, 2K/4K HD native outputs, aesthetic personalization |
| **Sora Interactive** | Video Gen | `Deprecated` | Discontinued March 24, 2026. Superseded by Runway Gen-4.5 and Veo 3.1 |
| **DALL·E Standalone** | Image Gen | `Deprecated` | Subsumed natively inside ChatGPT canvas |
| **Runway Gen-2** | Video Gen | `Deprecated` | Superseded by Runway Gen-4.5 World Engine |

---

## 🤝 Contributing

We welcome community contributions, tool submissions, and dataset updates!

- **Suggest a New AI Tool / Model:** Open an issue using the [Tool Suggestion Template](.github/ISSUE_TEMPLATE/suggest_tool.yml).
- **Report Outdated Info or Deprecation:** Open an issue using the [Report Outdated Info Template](.github/ISSUE_TEMPLATE/report_outdated.yml).
- **Code Contributions:** Please ensure your changes pass `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before opening a Pull Request.

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE) — free for community and commercial use.

Built with pride by the **Jengo AI** engineering collective · Nairobi, Kenya 🇰🇪
