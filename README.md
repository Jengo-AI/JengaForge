# JengaForge 🏗️

> **AI tool directory with workflow stacks and side-by-side editorial comparisons.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-jenga--forge.vercel.app-FFD100?style=for-the-badge&logo=vercel&logoColor=black)](https://jenga-forge.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg?style=for-the-badge)](./LICENSE)
[![CI Status](https://img.shields.io/badge/CI-Passing-success?style=for-the-badge&logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)

![JengaForge Architecture Banner](./public/social-card.png)

---

## 🌟 What is JengaForge?

**Jenga** (*Swahili: to build, to construct*) + **Forge** (*to shape, to engineer*).

JengaForge is an open-source, living repository and workflow architect for creators, developers, and engineers navigating the fast-moving AI ecosystem. Rather than just listing tools, JengaForge helps teams evaluate capabilities, build interoperable "Stacks," and identify deprecated or superseded models before committing engineering resources.

- **Live Production App:** [jenga-forge.vercel.app](https://jenga-forge.vercel.app)
- **GitHub Topics:** `ai-tools` · `generative-ai` · `llm` · `gemini` · `react` · `vite` · `firebase` · `tailwindcss` · `africa` · `kenya`

---

## ✨ Key Features

- **Living AI Tools & Models Registry:** Editorial directory of tools and models across several categories (Frontier LLMs, AI Coding IDEs, Image Generation, Video Generation, Audio/Speech, Productivity, Autonomous Agents, and Prompt Engineering). Each entry includes pricing tiers, editorial capability scores, and provider links.
- **Workflow Stacks Architect & AI Workflow Synthesizer:** Combine complementary tools into end-to-end pipelines, clone curated starter stacks, and save them to Cloud Firestore. Stacks are private unless you enable link sharing.
- **Interactive Multi-Model Radar Comparisons:** Side-by-side editorial radar scores comparing up to 5 tools simultaneously with sticky baseline locking across Ease of Use, Raw Power, Community Adoption, Cost Efficiency, and Ecosystem Integration.
- **Server-Proxied Gemini Architecture Advisor (JengaAgent):** Conversational assistant (`POST /api/chat`) and workflow synthesizer using the configured Google Gemini model on the Express backend. These routes are disabled for the catalog pilot.
- **Community Upvotes, Reviews & Submissions:** Deterministic atomic tool upvoting (`toolUpvotes` + `toolStats`), verified 1-review-per-user ratings, and a moderated `PENDING_REVIEW` tool submission workflow visible in your Profile.
- **Lead capture:** Weekly AI tools email signup and a public Submit a tool / Partner form. Both require consent and write to Cloud Firestore collections that website visitors cannot read. After merging, deploy `firestore.rules` to the production Firebase project.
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
| **Data Visualization** | Recharts (Editorial scores, capability matrices) |
| **Backend & Storage** | Firebase Authentication, Cloud Firestore (hardened `firestore.rules`), Express 5 / Node.js server |
| **AI Integration** | Server-side Google Gen AI SDK (`@google/genai`) |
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

To enable the server-side Gemini Assistant and Workflow Synthesizer routes (`/api/chat` and `/api/workflow/suggest`), use a staging project and configure these settings in `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=your_supported_google_model_id
ENABLE_AI_ASSISTANT=true
VITE_ENABLE_AI_ASSISTANT=true
```

### 3. Firebase Configuration
- **Local development:** run `npx firebase-tools emulators:start --only auth,firestore --project demo-jengaforge` with Java 21 installed, then start the app and open `http://localhost:3000`. Use a mock account from the local Google popup. The SDK uses the loopback Auth (9099) and Firestore (8085) emulators; do not use real credentials.
- **Vercel Preview:** set `VITE_FIREBASE_PREVIEW_CONFIG` for **Preview only** (and each intended custom preview environment). Paste the JSON object for a dedicated, non-production Firebase Web App with its `projectId`, `authDomain`, `apiKey`, `messagingSenderId`, and `appId`. These are public client identifiers, not a service-account key. Use the stage project's default `<projectId>.firebaseapp.com` auth domain and default Firestore database. Ensure the Vercel system environment variables are exposed. If the config is missing, malformed, or identifies production, the catalog is available but the Firebase SDK is not started.
- **Production:** the production build uses the existing `firebase-applet-config.json`. A build lacking both Vercel environment markers only enables production Firebase on the existing canonical host, `jenga-forge.vercel.app`; elsewhere it defaults to catalog-only. A preview-marked build never switches to production Firebase based on hostname. Use a fresh production build rather than promoting a preview artifact.

Before hosted testing, confirm the preview Web App and browser key belong to the same separate Firebase project in its console. Enable the Google provider there, add the exact preview hostname to that project's Authorized Domains, and apply this repository's Firestore rules and indexes to **that project only**. Newsletter and partner forms also need those updated rules, including the write-only `newsletterSignups` and `partnerLeads` collections. If using App Check, scope its browser site key to the matching environment. As a smoke test: verify the intended project, sign in with a test account, save and reload a disposable stack, test the share URL from a signed-out window, and verify that a second test account cannot edit the first account's stack. Stacks are private by default. Explicitly enable link sharing for the test stack before checking shared access, then revoke it and verify access is withdrawn. Use dummy data only. Remove the disposable stack after testing. Do not enable or run real model calls as part of this Firebase check.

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

## Discovery and launch operations

Use the [post-launch discovery and measurement runbook](./docs/post-launch-discovery.md) for sitemap, ownership verification, public guides, privacy-controlled analytics and performance checks.

## 📋 About the catalog

Descriptions, categories, and scores are editorial aids, not independent measurements or aggregate community reviews. Check each provider's official page before relying on a model name, availability, capability, or price.

To run the standalone backend after building, use `NODE_ENV=production npm start`.
Vercel publishes the Vite `dist/` directory and packages the API separately; the standalone server bundle stays in `build-artifacts/`.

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

### Catalog release verification

Last verified **2026-12-15** against provider release notes:

- [OpenAI GPT-6.3 Astra](https://help.openai.com/en/articles/9624314-model-release-notes)
- [xAI Grok Build 2.0 and the Cursor transition](https://grok.com/news/cursor-is-now-grok-build)
- [ElevenLabs Eleven v4](https://elevenlabs.io/blog/eleven-v4)
- [Suno v6](https://help.suno.com/en/articles/13924481)
- [Black Forest Labs FLUX 3.1 Image](https://bfl.ai/blog/flux-3-1)
- [Midjourney V9 default and compatibility](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version)
- [Runway Gen-4.5](https://help.runwayml.com/hc/en-us/articles/46974685288467-Creating-with-Gen-4-5)
- [DeepSeek Flash December 14 update](https://api-docs.deepseek.com/news/news261214/)
- [Perplexity Max](https://www.perplexity.ai/help-center/en/articles/11680686-perplexity-max) and [Ultra effort mode](https://www.perplexity.ai/changelog/effort-mode-gpt-6-astra-and-skills-marketplace)
- [OpenAI Sora discontinuation dates](https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation)

Catalog IDs are stable so existing favorites, stacks, and links keep working. A catalog label update does not change JengaForge's inference backend.
