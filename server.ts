import express from "express";
import path from "path";
import { createServer as createViteServer, ViteDevServer } from "vite";

type GeminiServiceModule = typeof import("./services/geminiServiceServer");

let geminiServicePromise: Promise<GeminiServiceModule> | null = null;
function getGeminiService(): Promise<GeminiServiceModule> {
  if (!geminiServicePromise) {
    geminiServicePromise = import("./services/geminiServiceServer");
  }
  return geminiServicePromise;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Body parsing checks with higher file/string limits
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Log incoming API requests
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) {
      console.log(`[API Request] ${req.method} ${req.path}`);
    }
    next();
  });

  // Health check responds immediately
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Route for generic Gemini service proxy
  app.post("/api/gemini", async (req, res) => {
    const { functionName, args = [] } = req.body || {};
    try {
      if (!functionName) {
        return res.status(400).json({ error: "Missing functionName in request body" });
      }

      const geminiService = await getGeminiService();
      const fn = (geminiService as Record<string, unknown>)[functionName];
      if (typeof fn !== "function") {
        return res.status(404).json({ error: `Function ${functionName} not found in Gemini Server Service` });
      }

      console.log(`[API Proxy] Invoking backend service function: ${functionName}`);
      const result = await (fn as (...fnArgs: unknown[]) => Promise<unknown>)(...args);
      res.json(result);
    } catch (error: any) {
      console.error(`[API Proxy Error] Failure executing ${functionName}:`, error);
      res.status(500).json({
        error: error?.message || "Internal Server Error",
        details: error?.stack || error?.toString() || "",
      });
    }
  });

  // Server-side proxy to fetch generated Veo video without exposing API keys to the browser
  app.get("/api/video-proxy", async (req, res) => {
    const url = typeof req.query.url === "string" ? req.query.url : "";
    if (!url || !url.startsWith("https://")) {
      return res.status(400).json({ error: "Invalid video URL" });
    }
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY or API_KEY environment variable not set" });
    }
    try {
      const separator = url.includes("?") ? "&" : "?";
      const upstream = await fetch(`${url}${separator}key=${encodeURIComponent(apiKey)}`);
      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: `Failed to fetch video: ${upstream.statusText}` });
      }
      const contentType = upstream.headers.get("content-type") || "video/mp4";
      res.setHeader("Content-Type", contentType);
      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.send(buffer);
    } catch (error: any) {
      console.error("[Video Proxy Error]", error);
      res.status(500).json({ error: error?.message || "Failed to proxy video" });
    }
  });

  // Vite integration middleware or production serving
  if (process.env.NODE_ENV !== "production") {
    let viteInstance: ViteDevServer | null = null;
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    }).then((vite) => {
      viteInstance = vite;
      return vite;
    });

    app.use(async (req, res, next) => {
      try {
        const vite = viteInstance ?? (await vitePromise);
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use((req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express multi-agent server running on http://0.0.0.0:${PORT}`);
    // Pre-warm the server Gemini module in the background after port 3000 is open
    void getGeminiService().catch((err) => {
      console.error("Failed to pre-warm Gemini service module:", err);
    });
  });
}

startServer().catch((err) => {
  console.error("Vite/Express Server failed to boot:", err);
  process.exit(1);
});
