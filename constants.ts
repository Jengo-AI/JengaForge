import { Tool, ToolCategory, ToolStack, StarterStack } from './types.js';

export const TOOLS_REGISTRY: Tool[] = [
  // --- Frontier LLMs ---
  {
    id: "claude-5-5-sonnet",
    name: "Claude Sonnet 5.6",
    description: "Anthropic’s everyday coding and professional-work model, generally available since December 21, 2026. Sonnet 5.6 is available in the Claude apps on Free; paid plans can also use it in Claude Code. API model: claude-sonnet-5-6. Structured outputs can occasionally fail schema validation; API clients should handle schema_enforcement_failed and validate responses.",
    category: ToolCategory.LLM,
    pricing: "Freemium",
    rating: 5.0,
    tags: ["Coding", "Computer Use", "Precision", "Multi-file"],
    websiteUrl: "https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6",
    status: "Active",
    specs: { easeOfUse: 95, power: 100, community: 99, costEfficiency: 90, integration: 98 }
  },
  {
    id: "claude-5-5-opus",
    name: "Claude Opus 5.6",
    description: "Anthropic’s model for complex coding, reasoning and professional work, generally available since December 21, 2026. Available on paid Claude plans; Enterprise activation depends on organization settings. API model: claude-opus-5-6. API use requires 30-day retention unless eligible for zero data retention; structured outputs can occasionally fail schema validation.",
    category: ToolCategory.LLM,
    pricing: "Paid",
    rating: 5.0,
    tags: ["Architect", "Reasoning", "Autonomous"],
    websiteUrl: "https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6",
    status: "Active",
    specs: { easeOfUse: 92, power: 100, community: 96, costEfficiency: 84, integration: 98 }
  },
  {
    id: "gpt-6-astra",
    name: "GPT-6.3 Astra",
    description: "OpenAI released GPT-6.3 Astra in the API on December 11, 2026 for coding, analysis, and research. Supported inputs and availability depend on the product and endpoint.",
    category: ToolCategory.LLM,
    pricing: "Paid",
    rating: 4.9,
    tags: ["Agentic", "Canvas", "Verification", "Multimodal"],
    websiteUrl: "https://developers.openai.com/api/docs/models",
    status: "Active",
    specs: { easeOfUse: 99, power: 99, community: 100, costEfficiency: 76, integration: 100 }
  },
  {
    id: "gemini-4-argon",
    name: "Gemini 4 Carbon",
    description: "Google’s multimodal reasoning model. It replaces Gemini 4 Argon, which Google removed from the AI Studio picker on December 15, 2026. Requests to the old Argon API ID now route to Carbon at Carbon rates.",
    category: ToolCategory.LLM,
    pricing: "Paid",
    rating: 5.0,
    tags: ["Multimodal","Reasoning","API"],
    websiteUrl: "https://aistudio.google.com/docs/models/gemini-4-carbon",
    status: "Active",
    specs: { easeOfUse: 94, power: 100, community: 96, costEfficiency: 94, integration: 100 }
  },
  {
    id: "gemini-3-1",
    name: "Gemini 3.1 Pro Preview",
    description: "Google’s Gemini API preview accepts text, images, video, audio and PDFs, with a documented input limit of 1,048,576 tokens.",
    category: ToolCategory.LLM,
    pricing: "Freemium",
    rating: 5.0,
    tags: ["1M Context","Multimodal","Preview"],
    websiteUrl: "https://aistudio.google.com/docs/models/gemini-3.1-pro-preview",
    status: "Active",
    specs: { easeOfUse: 95, power: 98, community: 96, costEfficiency: 95, integration: 100 }
  },
  {
    id: "grok-4-7",
    name: "Grok 4.7",
    description: "An xAI Grok model entry. Check the provider for available versions and features.",
    category: ToolCategory.LLM,
    pricing: "Paid",
    rating: 4.9,
    tags: ["Real-time", "Coding", "Self-Verification"],
    websiteUrl: "https://grok.com",
    status: "Active",
    specs: { easeOfUse: 94, power: 98, community: 93, costEfficiency: 88, integration: 88 }
  },
  {
    id: "deepseek-v4-1-flash",
    name: "DeepSeek-V4.1-Flash-1214",
    description: "December 14, 2026 update to DeepSeek V4.1 Flash. Consult DeepSeek's model documentation for API availability and pricing.",
    category: ToolCategory.LLM,
    pricing: "Freemium",
    rating: 4.9,
    tags: ["Language Model", "API"],
    websiteUrl: "https://api-docs.deepseek.com/news/news261214/",
    status: "Active",
    specs: { easeOfUse: 90, power: 97, community: 98, costEfficiency: 100, integration: 92 }
  },
  {
    id: "perplexity-ultra",
    name: "Perplexity Max",
    description: "Perplexity’s premium personal subscription includes expanded research features. Max subscribers can select GPT-6.3 Astra in Search and Computer, where it replaced GPT-6.2 Astra. Ultra is an effort setting, not a subscription tier.",
    category: ToolCategory.PRODUCTIVITY,
    pricing: "Paid",
    rating: 4.9,
    tags: ["Search", "Research", "Real-time"],
    websiteUrl: "https://www.perplexity.ai/help-center/en/articles/11680686-perplexity-max",
    status: "Active",
    specs: { easeOfUse: 98, power: 95, community: 94, costEfficiency: 90, integration: 88 }
  },

  // --- Image Generation ---
  {
    id: "flux-3-image",
    name: "FLUX 3.1 Image",
    description: "Black Forest Labs released FLUX 3.1 Image on December 3, 2026. It supports image generation, mask-based edits, multiple references, and up to 4K output.",
    category: ToolCategory.IMAGE_GEN,
    pricing: "Freemium",
    rating: 5.0,
    tags: ["Photorealism", "4K", "Mask Editing", "Image References"],
    websiteUrl: "https://bfl.ai/blog/flux-3-1",
    status: "Active",
    specs: { easeOfUse: 88, power: 100, community: 98, costEfficiency: 95, integration: 88 }
  },
  {
    id: "midjourney-v8-2",
    name: "Midjourney V9",
    description: "Midjourney V9 became the default on December 9, 2026. It supports longer prompts, optional Thinking mode, and a 4K upscaler. Image edits use the updated V8.2 Edit Model.",
    category: ToolCategory.IMAGE_GEN,
    pricing: "Paid",
    rating: 5.0,
    tags: ["Aesthetic", "Style", "Thinking Mode", "4K Upscaling"],
    websiteUrl: "https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version",
    status: "Active",
    specs: { easeOfUse: 75, power: 99, community: 100, costEfficiency: 65, integration: 55 }
  },

  // --- Video Generation ---
  {
    id: "runway-gen-4-5",
    name: "Runway Gen-4.5",
    description: "Runway’s video generation model supports text-to-video and image-to-video. See Runway’s guide for available settings and output limits.",
    category: ToolCategory.VIDEO_GEN,
    pricing: "Paid",
    rating: 4.9,
    tags: ["Video Generation", "Text-to-Video", "Image-to-Video"],
    websiteUrl: "https://help.runwayml.com/hc/en-us/articles/46974685288467-Creating-with-Gen-4-5",
    status: "Active",
    specs: { easeOfUse: 82, power: 99, community: 95, costEfficiency: 65, integration: 90 }
  },
  {
    id: "veo-3-1",
    name: "Google Veo 3.1",
    description: "Google’s video generation model remains generally available on Google Cloud. The Gemini Developer API preview endpoints shut down October 22, 2026; Google recommends Gemini Omni 1.2 Flash there. Cloud availability and pricing differ.",
    category: ToolCategory.VIDEO_GEN,
    pricing: "Freemium",
    rating: 4.8,
    tags: ["Cinematic", "Audio-Sync", "Google"],
    websiteUrl: "https://docs.cloud.google.com/gemini/platform/models/veo/3-1-generate",
    status: "Active",
    specs: { easeOfUse: 92, power: 96, community: 85, costEfficiency: 82, integration: 98 }
  },
  {
    id: "sora-interactive",
    name: "Sora Interactive (Deprecated)",
    description: "OpenAI discontinued Sora’s web and app experiences on April 26, 2026 and the Sora API on September 24, 2026.",
    category: ToolCategory.VIDEO_GEN,
    pricing: "Paid",
    rating: 3.5,
    tags: ["Deprecated", "Discontinued", "Historical"],
    websiteUrl: "https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation",
    status: "Deprecated",
    deprecatedReason: "Discontinued: the Sora app, web experience, and API are no longer available.",
    specs: { easeOfUse: 40, power: 40, community: 45, costEfficiency: 30, integration: 20 }
  },
  {
    id: "runway-gen-2",
    name: "Runway Gen-2 (Deprecated)",
    description: "First-generation commercial generative video model. Deprecated in favor of Runway Gen-4.5 and Gen-3 Alpha architecture.",
    category: ToolCategory.VIDEO_GEN,
    pricing: "Paid",
    rating: 3.0,
    tags: ["Deprecated", "Legacy", "Video"],
    websiteUrl: "https://runwayml.com",
    status: "Deprecated",
    deprecatedReason: "Superseded by Gen-4.5 World Engine.",
    specs: { easeOfUse: 50, power: 30, community: 40, costEfficiency: 35, integration: 25 }
  },
  {
    id: "dalle-standalone",
    name: "DALL·E Standalone (Deprecated)",
    description: "Standalone web interface for DALL·E. Superseded by integrated multimodal generation inside ChatGPT canvas and frontier diffusion models like Flux.2 Pro.",
    category: ToolCategory.IMAGE_GEN,
    pricing: "Paid",
    rating: 3.2,
    tags: ["Deprecated", "Legacy", "Image Generation"],
    websiteUrl: "https://openai.com",
    status: "Deprecated",
    deprecatedReason: "Subsumed into ChatGPT canvas; standalone API endpoint legacy.",
    specs: { easeOfUse: 60, power: 45, community: 50, costEfficiency: 40, integration: 30 }
  },
  {
    id: "copy-ai",
    name: "Copy.ai (Legacy Copywriting)",
    description: "Early-generation single-prompt template copy generator. Legacy standalone copy tools have been largely superseded by long-context frontier LLMs and autonomous marketing agents.",
    category: ToolCategory.PRODUCTIVITY,
    pricing: "Freemium",
    rating: 3.4,
    tags: ["Deprecated", "Legacy", "Copywriting"],
    websiteUrl: "https://copy.ai",
    status: "Deprecated",
    deprecatedReason: "Superseded by frontier reasoning LLMs and autonomous multi-agent pipelines.",
    specs: { easeOfUse: 70, power: 40, community: 55, costEfficiency: 45, integration: 40 }
  },

  // --- Developer Tools ---
  {
    id: "cursor-agent",
    name: "Grok Build 2.0 (formerly Cursor Agent)",
    description: "xAI unified the Grok Build terminal interface with Cursor’s agent software in Grok Build 2.0. The product includes desktop and terminal coding workflows.",
    category: ToolCategory.DEV_TOOLS,
    pricing: "Freemium",
    rating: 5.0,
    tags: ["IDE", "Auto-Coding", "Productivity"],
    websiteUrl: "https://grok.com/product/build",
    status: "Active",
    specs: { easeOfUse: 95, power: 100, community: 100, costEfficiency: 88, integration: 100 }
  },
  {
    id: "v0-dev",
    name: "v0 by Vercel",
    description: "Vercel’s browser-based app builder for generating, previewing and deploying web apps. Its model picker is separate from the product name.",
    category: ToolCategory.DEV_TOOLS,
    pricing: "Freemium",
    rating: 5.0,
    tags: ["UI/UX", "Full-Stack", "React"],
    websiteUrl: "https://v0.app",
    status: "Active",
    specs: { easeOfUse: 100, power: 96, community: 95, costEfficiency: 90, integration: 98 }
  },

  // --- Audio ---
  {
    id: "elevenlabs-v3",
    name: "Eleven v4",
    description: "ElevenLabs text-to-speech model for expressive narration. Eleven v4 Turbo is the low-latency variant; Eleven Dubbing v2.5 handles translation separately. Voice Design v4 is a separate voice-design and remix model, now available through the API.",
    category: ToolCategory.AUDIO,
    pricing: "Paid",
    rating: 5.0,
    tags: ["Voice", "Emotion", "Accents"],
    websiteUrl: "https://elevenlabs.io",
    status: "Active",
    specs: { easeOfUse: 96, power: 99, community: 95, costEfficiency: 65, integration: 98 }
  },
  {
    id: "suno-v4",
    name: "Suno v6.1",
    description: "Suno’s v6.1 generates songs from prompts with improved clarity and prompt adherence. Paid plans can also use v6.1-wild for more varied takes; free accounts use v6-mini. Earlier v6 models remain available.",
    category: ToolCategory.AUDIO,
    pricing: "Freemium",
    rating: 4.9,
    tags: ["Music", "Stems", "Song Generation"],
    websiteUrl: "https://suno.com",
    status: "Active",
    specs: { easeOfUse: 98, power: 95, community: 99, costEfficiency: 92, integration: 72 }
  },

  // --- Specialized Agents ---
  {
    id: "meta-muse",
    name: "Meta Muse",
    description: "Meta’s personal AI agent for research, planning, and everyday tasks. Access varies by region; Meta announced Muse in India for adults on iOS and WhatsApp, with Android to follow. Muse Charm is separate hardware.",
    category: ToolCategory.AGENT,
    pricing: "Freemium",
    rating: null,
    tags: ["Personal Agent","Planning","Research"],
    websiteUrl: "https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/",
    status: "Active",
    specs: null
  },
  {
    id: "grok-bot",
    name: "Grok Bot",
    description: "A persistent AI teammate for delegated tasks, scheduled routines, and connected apps. It is separate from the Grok chat app and requires an eligible plan for ongoing use.",
    category: ToolCategory.AGENT,
    pricing: "Paid",
    rating: null,
    tags: ["Proactive Agent","Scheduled Tasks","Connectors"],
    websiteUrl: "https://docs.grok.com/grok-bot/overview",
    status: "Active",
    specs: null
  },
  {
    id: "chatgpt-dots",
    name: "ChatGPT dots",
    description: "OpenAI’s personal AI assistants can follow through on work and run recurring checks on eligible plans. Meeting transcription and action-item support is rolling out on macOS to eligible Business and Enterprise users, with participant consent and Enterprise admin enablement.",
    category: ToolCategory.AGENT,
    pricing: "Paid",
    rating: null,
    tags: ["Personal Agent","Scheduled Checks","Connectors"],
    websiteUrl: "https://openai.com/index/introducing-dots/",
    status: "Active",
    specs: null
  },
  {
    id: "claude-duet",
    name: "Claude Duet",
    description: "Anthropic’s proactive work agent uses connected apps. Model and effort selection is available on Pro, Max, Ultra and eligible Team plans; Enterprise access is in private beta. Availability varies by country and organization settings.",
    category: ToolCategory.AGENT,
    pricing: "Paid",
    rating: null,
    tags: ["Proactive Agent","Work Apps","Connectors"],
    websiteUrl: "https://claude.com/product/claude-duet",
    status: "Active",
    specs: null
  },
  {
    id: "chatgpt-skydive",
    name: "ChatGPT Skydive",
    description: "A ChatGPT desktop feature that can guide you through on-screen tasks or do them with permission. Supports Mac (macOS 26 or newer) and Windows. Plan and regional eligibility apply; a limited holiday trial for eligible Plus and Business Standard users ends January 2, 2027.",
    category: ToolCategory.AGENT,
    pricing: "Paid",
    rating: null,
    tags: ["Computer Use","macOS","Windows","Voice"],
    websiteUrl: "https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows",
    status: "Active",
    specs: null
  },
  {
    id: "gemini-agent",
    name: "Gemini agent",
    description: "Google’s personal agent for handing off tasks in one ongoing conversation. The free Agent tab began rolling out in the US, Canada, Australia and South Korea; this is separate from Gemini Live.",
    category: ToolCategory.AGENT,
    pricing: "Free",
    rating: null,
    tags: ["Personal Agent","Background Tasks","Regional Rollout"],
    websiteUrl: "https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/",
    status: "Active",
    specs: null
  },
  {
    id: "deepseek-v4",
    name: "DeepSeek-V4-Pro-0813",
    description: "DeepSeek lists V4-Pro-0813 under the paid deepseek-v4-pro API model name, separate from its V4.1 Flash offering.",
    category: ToolCategory.LLM,
    pricing: "Paid",
    rating: 4.9,
    tags: ["Reasoning","Language Model","API"],
    websiteUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    status: "Active",
    specs: { easeOfUse: 75, power: 98, community: 96, costEfficiency: 100, integration: 88 }
  },
  {
    id: "devin-ai",
    name: "Devin v2",
    description: "The world's first fully autonomous AI software engineer. The late 2026 v2 rollout enables multi-repo scaling, test synthesis, and automatic bug hunting.",
    category: ToolCategory.AGENT,
    pricing: "Enterprise",
    rating: 4.9,
    tags: ["Software Engineering", "Autonomous", "Multi-Repo"],
    websiteUrl: "https://cognition-labs.com",
    status: "Active",
    specs: { easeOfUse: 85, power: 100, community: 88, costEfficiency: 75, integration: 94 }
  },
  {
    id: "crewai-enterprise",
    name: "CrewAI",
    description: "Framework for orchestrating role-playing, autonomous AI agents. By fostering collaborative intelligence, CrewAI empowers agents to work together seamlessly.",
    category: ToolCategory.AGENT,
    pricing: "Freemium",
    rating: 4.7,
    tags: ["Orchestration", "Multi-Agent", "Framework"],
    websiteUrl: "https://crewai.com",
    status: "Active",
    specs: { easeOfUse: 75, power: 92, community: 98, costEfficiency: 85, integration: 95 }
  },
  {
    id: "multion-v2",
    name: "MultiOn",
    description: "AI agent that navigates the web for you. Automates browser tasks, fills forms, and extracts data across any website.",
    category: ToolCategory.AGENT,
    pricing: "Paid",
    rating: 4.6,
    tags: ["Web Automation", "Browser", "RPA"],
    websiteUrl: "https://multion.ai",
    status: "Active",
    specs: { easeOfUse: 88, power: 85, community: 80, costEfficiency: 75, integration: 82 }
  },
  {
    id: "auto-gpt-v2",
    name: "AutoGPT v2",
    description: "An experimental open-source attempt to make autonomous systems self-directing. Chaining together LLM thoughts to autonomously achieve set goals.",
    category: ToolCategory.AGENT,
    pricing: "Free",
    rating: 4.5,
    tags: ["Open-Source", "Autonomous", "Experimental"],
    websiteUrl: "https://agpt.co",
    status: "Watch",
    specs: { easeOfUse: 60, power: 90, community: 100, costEfficiency: 95, integration: 70 }
  },

  // --- Prompt Engineering ---
  {
    id: "langsmith-v2",
    name: "LangSmith",
    description: "LangChain’s platform for tracing and evaluating AI applications. LangSmith Managed Agents is a separate capability for running persistent agents and is available on Plus and Enterprise plans.",
    category: ToolCategory.PROMPT_ENGINEERING,
    pricing: "Paid",
    rating: 4.8,
    tags: ["Tracing", "Evaluation", "Optimization"],
    websiteUrl: "https://smith.langchain.com",
    status: "Active",
    specs: { easeOfUse: 80, power: 98, community: 95, costEfficiency: 82, integration: 100 }
  },
  {
    id: "promptlayer-v3",
    name: "PromptLayer v3",
    description: "Middleware for tracking and managing prompt templates. Features a visual dashboard to A/B test prompts in production without deploying code.",
    category: ToolCategory.PROMPT_ENGINEERING,
    pricing: "Freemium",
    rating: 4.7,
    tags: ["A/B Testing", "Analytics", "Middleware"],
    websiteUrl: "https://promptlayer.com",
    status: "Active",
    specs: { easeOfUse: 92, power: 90, community: 85, costEfficiency: 88, integration: 96 }
  },
  {
    id: "google-ai-studio",
    name: "Google AI Studio",
    description: "Google’s browser playground for testing Gemini prompts and structured outputs. Google added Gemini Helium on December 18, 2026 for high-volume and multi-step tasks; Helium is also available through the Gemini API.",
    category: ToolCategory.PROMPT_ENGINEERING,
    pricing: "Free",
    rating: 4.9,
    tags: ["Playground", "Structured Output", "Gemini"],
    websiteUrl: "https://aistudio.google.com/app/prompts/new_chat",
    status: "Active",
    specs: { easeOfUse: 95, power: 97, community: 90, costEfficiency: 100, integration: 92 }
  },

  // Community suggestions #22, #19 and #18. Descriptions sourced from the providers.
  {
    id: "whizi",
    name: "Whizi",
    description: "An AI workspace for switching among models in one conversation. A limited free tier is available; file uploads and media generation depend on the paid plan.",
    category: ToolCategory.PRODUCTIVITY,
    pricing: "Freemium",
    rating: null,
    tags: ["Multi-model", "Research", "Chat"],
    websiteUrl: "https://whizi.io/",
    status: "Active",
    specs: null
  },
  {
    id: "chatsequel",
    name: "ChatSequel",
    description: "A free, independent Chrome and Edge extension for timed ChatGPT follow-ups in selected tabs. It can draft an editable handoff using conversation content available on the page.",
    category: ToolCategory.PRODUCTIVITY,
    pricing: "Free",
    rating: null,
    tags: ["Browser Extension", "ChatGPT", "Handoff"],
    websiteUrl: "https://vertexforth.com/en/prax9/chatsequel/",
    status: "Active",
    specs: null
  },
  {
    id: "xquik",
    name: "Xquik",
    description: "An independent paid service for researching public X posts, replies, and profiles, with monitoring and webhook options. It is not affiliated with X.",
    category: ToolCategory.PRODUCTIVITY,
    pricing: "Paid",
    rating: null,
    tags: ["Social Research", "Monitoring", "API"],
    websiteUrl: "https://xquik.com/",
    status: "Active",
    specs: null
  },
];

export const STARTER_STACKS: StarterStack[] = [
  {
    id: "starter-autonomous-fullstack",
    name: "Autonomous Full-Stack Engineering",
    author: "Jengo (AI Synthesized)",
    role: "Full-Stack Software Architecture",
    tagline: "From UI prompt to deployed, self-debugging production web app",
    badge: "Featured",
    workflowPhase: "Software Development",
    targetObjective: "Ship full-stack web applications with autonomous agent code generation and testing",
    description: "Architectural pipeline leveraging v0 for frontend components, Grok Build 2.0 and Claude Sonnet 5.6 for complex multi-file logic, and Devin v2 for autonomous bug fixing and background CI resolution.",
    tools: ["v0-dev", "cursor-agent", "claude-5-5-sonnet", "devin-ai"],
    suggestedByAI: true,
    steps: [
      { phase: "UI & Component Scaffolding", toolId: "v0-dev", action: "Rapid generation of responsive Tailwind React UI components" },
      { phase: "Agentic Code Synthesis", toolId: "cursor-agent", action: "Multi-file refactoring, local codebase indexing, and fast code editing" },
      { phase: "Deep Architectural Reasoning", toolId: "claude-5-5-sonnet", action: "Zero-shot complex algorithm design, API contract verification, and security review" },
      { phase: "Autonomous Issue Resolution", toolId: "devin-ai", action: "End-to-end background testing, dependency migrations, and multi-repo bug fixing" }
    ]
  },
  {
    id: "starter-african-commerce-fintech",
    name: "African Commerce & Mobile Money Engine",
    author: "Jengo (AI Synthesized)",
    role: "Fintech & Local Commerce",
    tagline: "Localized commerce automation tailored for M-Pesa & regional logistics",
    badge: "Regional Frontier",
    workflowPhase: "African Commerce",
    targetObjective: "Build, automate, and reconcile mobile money commerce with sovereign local reasoning",
    description: "Specialized Pan-African commerce pipeline using CrewAI autonomous agents for M-Pesa transaction reconciliation, DeepSeek-V4.1-Flash-1214 for cost-effective reasoning, and Gemini 4 Carbon for reviewing transaction anomalies.",
    tools: ["crewai-enterprise", "deepseek-v4-1-flash", "gemini-4-argon"],
    suggestedByAI: true,
    steps: [
      { phase: "Agentic Reconciliation", toolId: "crewai-enterprise", action: "Multi-agent autonomous workers reconciling M-Pesa STK push and ledger settlement webhooks" },
      { phase: "Sovereign Low-Latency Intelligence", toolId: "deepseek-v4-1-flash", action: "High-throughput, cost-efficient local intent routing and customer service triage" },
      { phase: "Audit & Risk Compliance", toolId: "gemini-4-argon", action: "1M context audit of transaction records, anomaly verification, and regulatory compliance" }
    ]
  },
  {
    id: "starter-cinematic-multimedia",
    name: "Cinematic Multimedia Studio",
    author: "Jengo (AI Synthesized)",
    role: "Creative Media & Video",
    tagline: "Complete 4K visual generation, video generation, and emotive voice production",
    badge: "Creative Powerhouse",
    workflowPhase: "Multimedia & Design",
    targetObjective: "Produce cinematic commercial videos and dynamic advertising assets without a physical studio",
    description: "Studio-grade creative toolchain utilizing FLUX 3.1 Image for photorealistic visual art and layout, Runway Gen-4.5 and Veo 3.1 for cinematic video synthesis, and Eleven v4 for expressive voiceover.",
    tools: ["flux-3-image", "runway-gen-4-5", "veo-3-1", "elevenlabs-v3"],
    suggestedByAI: true,
    steps: [
      { phase: "Concept Art & Storyboarding", toolId: "flux-3-image", action: "High-fidelity 4K image generation with precise typography and composition" },
      { phase: "Dynamic Scene Synthesis", toolId: "runway-gen-4-5", action: "Generates high-motion cinematic sequences with strict camera trajectory control" },
      { phase: "Ultra-Realistic Scene Continuity", toolId: "veo-3-1", action: "Google Veo 3.1 high-definition cinematic video rendering and visual consistency" },
      { phase: "Emotive Studio Voiceovers", toolId: "elevenlabs-v3", action: "Ultra-expressive multi-lingual voice acting with human breathing and tonal nuance" }
    ]
  },
  {
    id: "starter-frontier-deep-research",
    name: "Frontier Deep Research & Synthesis",
    author: "Jengo (AI Synthesized)",
    role: "Research & Intelligence",
    tagline: "Live web citation, truth verification, and million-token synthesis",
    badge: "Deep Reasoning",
    workflowPhase: "Intelligence & Research",
    targetObjective: "Exhaustive competitor intelligence, technical papers audit, and verifiable synthesis",
    description: "Deep research stack combining Perplexity Max for live web grounded queries, xAI Grok 4.7 for real-time validation and bias checking, and Gemini 4 Carbon for cross-document analysis.",
    tools: ["perplexity-ultra", "grok-4-7", "gemini-4-argon"],
    suggestedByAI: true,
    steps: [
      { phase: "Real-Time Web Grounding", toolId: "perplexity-ultra", action: "Deep citations across live scientific journals, industry news, and technical docs" },
      { phase: "Multi-Source Verification", toolId: "grok-4-7", action: "Real-time verification, unfiltered perspective synthesis, and counter-claim testing" },
      { phase: "Massive Corpus Synthesis", toolId: "gemini-4-argon", action: "Synthesizes multi-hundred-page research corpora into actionable executive PRDs" }
    ]
  },
  {
    id: "starter-prompt-eval-ops",
    name: "Prompt Engineering & EvalOps",
    author: "Jengo (AI Synthesized)",
    role: "LLM Operations & Testing",
    tagline: "Structured prompting, production observability, and zero-code A/B testing",
    badge: "Ops & Observability",
    workflowPhase: "Prompt Engineering",
    targetObjective: "Test, benchmark, and deploy enterprise prompts with real-time tracing and telemetry",
    description: "Production prompt engineering workflow using Google AI Studio for rapid few-shot prototyping, PromptLayer v3 for version control and A/B testing, and LangSmith for latency and hallucination tracing.",
    tools: ["google-ai-studio", "promptlayer-v3", "langsmith-v2"],
    suggestedByAI: true,
    steps: [
      { phase: "Prompt Prototyping", toolId: "google-ai-studio", action: "Interactive experimentation with system instructions, structured output schemas, and Gemini tuning" },
      { phase: "A/B Testing & Registry", toolId: "promptlayer-v3", action: "Prompt versioning, live traffic A/B split-testing, and non-technical prompt updates" },
      { phase: "Production Telemetry", toolId: "langsmith-v2", action: "End-to-end token latency profiling, failure clustering, and dataset evaluation" }
    ]
  }
];

export const FEATURED_STACKS: ToolStack[] = STARTER_STACKS;


export const getToolById = (id: string): Tool | undefined => TOOLS_REGISTRY.find(t => t.id === id);

export function getAverageEditorialScore(): number {
  const rated = TOOLS_REGISTRY.flatMap(({ rating }) => rating === null ? [] : [rating]);
  return rated.length ? Number((rated.reduce((sum, rating) => sum + rating, 0) / rated.length).toFixed(2)) : 0;
}

export interface ToolRegistryQueryParams {
  q?: string;
  category?: string;
  pricing?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function queryToolsRegistry(params: ToolRegistryQueryParams = {}) {
  const q = (params.q || '').toLowerCase().trim();
  const category = (params.category || '').trim();
  const pricing = (params.pricing || '').trim();
  const sort = (params.sort || 'relevance').toLowerCase().trim();
  const page = Number.isFinite(params.page) && (params.page as number) >= 1 ? Math.floor(params.page as number) : 1;
  const limit = Number.isFinite(params.limit) && (params.limit as number) >= 1 ? Math.min(100, Math.floor(params.limit as number)) : 20;

  let filtered = TOOLS_REGISTRY.filter((tool) => {
    const matchQuery =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.tags.some((tag) => tag.toLowerCase().includes(q));
    const matchCategory = !category || category === 'All' || tool.category.toLowerCase() === category.toLowerCase();
    const matchPricing = !pricing || pricing === 'All' || tool.pricing.toLowerCase() === pricing.toLowerCase();
    return matchQuery && matchCategory && matchPricing;
  });

  if (sort === 'rating') {
    filtered = [...filtered].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  } else if (sort === 'name') {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }

  const total = filtered.length;
  const startIndex = (page - 1) * limit;
  const data = filtered.slice(startIndex, startIndex + limit);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export function getRelatedTools(tool: Tool, limit = 5): Tool[] {
  return TOOLS_REGISTRY
    .filter((t) => t.id !== tool.id && (t.category === tool.category || t.tags.some((tag) => tool.tags.includes(tag))))
    .slice(0, limit);
}
