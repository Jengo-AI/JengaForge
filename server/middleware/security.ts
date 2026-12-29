import { Express, Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit, { ipKeyGenerator, type Store } from "express-rate-limit";
import hpp from "hpp";
import express from "express";
import path from "path";
import { isIP } from "node:net";
import { isAllowedOrigin } from "../../services/securityUtils.js";

export function getRateLimitClientIp(req: Pick<Request, 'ip' | 'socket'>): string {
  // Only use the client IP resolved by Express's configured trusted-proxy chain.
  const ip = req.ip ?? '';
  return isIP(ip) ? ip : req.socket.remoteAddress || '127.0.0.1';
}

export function configureSecurity(app: Express, { workers = false } = {}) {
  // Configure trust proxy safely for Cloud Run / reverse-proxy deployments (dev preview & production):
  // - If TRUST_PROXY is explicitly set ("false", hop count like "1", or subnet name like "loopback"), honor it.
  // - Never set boolean `true` directly (avoid permissive bypass); map "true" to 1 hop.
  // - Default to 1 reverse proxy hop so the trusted X-Forwarded-For chain from Cloud Run are handled cleanly.
  const rawTrustProxy = process.env.TRUST_PROXY;
  if (workers) {
    app.set("trust proxy", false);
  } else if (rawTrustProxy !== undefined) {
    if (rawTrustProxy === "false") {
      app.set("trust proxy", false);
    } else if (rawTrustProxy === "true") {
      app.set("trust proxy", 1);
    } else {
      const parsedNumber = Number(rawTrustProxy);
      app.set("trust proxy", Number.isFinite(parsedNumber) ? parsedNumber : rawTrustProxy);
    }
  } else {
    app.set("trust proxy", 1);
  }

  // Security Headers
  app.use(helmet({
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    contentSecurityPolicy: process.env.NODE_ENV === "production"
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
              "'self'",
              "'unsafe-inline'",
              "https://www.google.com/recaptcha/",
              "https://www.gstatic.com/recaptcha/",
              "https://apis.google.com",
            ],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
            imgSrc: ["'self'", "data:", "blob:", "https:"],
            connectSrc: [
              "'self'",
              "https://*.googleapis.com",
              "https://*.firebaseio.com",
              "https://*.firebaseapp.com",
              "https://*.gstatic.com",
              "https://www.google.com/recaptcha/",
              "wss://*.firebaseio.com",
            ],
            frameSrc: [
              "'self'",
              "https://*.firebaseapp.com",
              "https://accounts.google.com",
              "https://www.google.com/recaptcha/",
            ],
            workerSrc: ["'self'", "blob:"],
          },
        }
      : false,
  }));

  // Only the dedicated static guide URLs may load optional, consent-gated Clarity.
  app.use('/discover', (_req, res, next) => {
    res.setHeader("Referrer-Policy", "no-referrer");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Content-Security-Policy", "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; script-src 'self' https://www.clarity.ms https://*.clarity.ms; script-src-attr 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https://*.clarity.ms https://c.bing.com; connect-src 'self' https://*.clarity.ms https://c.bing.com; frame-src 'none'; worker-src 'self' blob:");
    }
    next();
  });

  // Strict CORS policy
  app.use(cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    credentials: false,
  }));

  // Strict payload limits
  app.use(express.json({ limit: "50kb" }));
  app.use(express.urlencoded({ extended: true, limit: "50kb" }));
  app.use(hpp());

  // Static assets from public folder
  if (!workers) app.use(express.static(path.join(process.cwd(), 'public')));
}

export type RateScope = "api" | "chat" | "workflow";
export const ratePolicies = {
  api: { windowMs: 15 * 60_000, limit: 200, error: "Too many requests from this IP, please try again after 15 minutes" },
  chat: { windowMs: 60_000, limit: 30, error: "Chat rate limit exceeded. Please wait a moment before sending another message." },
  workflow: { windowMs: 60_000, limit: 10, error: "AI workflow synthesis rate limit reached. Please wait a moment before synthesizing another workflow." },
} as const;

export function createRateLimiters(options: {
  store?: (scope: RateScope) => Store;
  clientIp?: (req: Request) => string;
} = {}) {
  const limiter = (scope: RateScope) => {
    const { windowMs, limit, error } = ratePolicies[scope];
    return rateLimit({
      windowMs, limit,
      ...(options.store ? { store: options.store(scope) } : {}),
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => ipKeyGenerator(options.clientIp?.(req) ?? getRateLimitClientIp(req)),
      message: { error },
    });
  };
  return { apiLimiter: limiter("api"), chatLimiter: limiter("chat"), workflowSynthesisLimiter: limiter("workflow") };
}

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  if (req.path.startsWith('/api')) {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(`[API] ${req.method} ${req.path} -> ${res.statusCode} (${duration}ms)`);
    });
  }
  next();
}

export function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof Error && err.name === "RateLimitStorageUnavailable") {
    res.status(503).json({ error: "Rate limiting is temporarily unavailable. Please try again later." });
    return;
  }
  const kind = err && typeof err === "object" && "type" in err ? err.type : undefined;
  if (kind === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }
  if (kind === "entity.too.large") {
    res.status(413).json({ error: "Request body exceeds the size limit." });
    return;
  }
  console.error("Unhandled Server Error");
  res.status(500).json({ error: "Internal Server Error" });
}
