import express from "express";
import path from "path";
import { configureSecurity, createRateLimiters, requestLogger, errorHandler } from "./server/middleware/security";
import { createApiRouter } from "./server/routes/apiRoutes";

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  // 1. Configure security headers, CORS, body parsers, trust proxy, and static assets
  const limiters = createRateLimiters();
  const apiRouter = createApiRouter(limiters);
  configureSecurity(app);

  // 2. Request Telemetry & Observability Logging
  app.use(requestLogger);

  // 3. API Rate Limiting & Routes
  app.use("/api", limiters.apiLimiter);
  app.use("/api", apiRouter);
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  // 4. Vite middleware for development / Static bundle serving for production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/discover/*path', (_req, res) => {
      res.status(404).type('text/plain').send('Guide not found.');
    });
    app.get('/discover', (_req, res) => {
      res.status(404).type('text/plain').send('Guide not found.');
    });
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 5. Global Error Handling Middleware to prevent leaking stack traces
  app.use(errorHandler);

  app.listen(port, "0.0.0.0", () => {
    console.log(`[JengaForge] Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
