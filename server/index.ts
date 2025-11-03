import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Log básico de /api/*
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let captured: any;

  const origJson = res.json.bind(res);
  (res as any).json = (body: any, ...args: any[]) => {
    captured = body;
    return origJson(body, ...args);
  };

  res.on("finish", () => {
    if (path.startsWith("/api")) {
      let msg = `${req.method} ${path} ${res.statusCode} in ${
        Date.now() - start
      }ms`;
      if (captured) {
        try {
          msg += ` ${JSON.stringify(captured)}`;
        } catch {}
      }
      if (msg.length > 120) msg = msg.slice(0, 119) + "...";
      console.log(msg);
    }
  });

  next();
});

// Registrar rutas
registerRoutes(app);

// Error handler básico
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: "Internal Server Error" });
});

const DEFAULT_PORT = Number(process.env.PORT) || 5000;

const start = (p: number) => {
  const httpServer = app
    .listen(p, "0.0.0.0", () => {
      console.log(`[express] serving on port ${p}`);
    })
    .on("error", (err: any) => {
      if (err.code === "EADDRINUSE") {
        const fallback = p + 1;
        console.warn(`⚠️ Puerto ${p} en uso, intentando ${fallback}...`);
        start(fallback);
      } else {
        throw err;
      }
    });
};

start(DEFAULT_PORT);
// --- Sirve el frontend (Vite build) en producción ---
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.env.NODE_ENV === "production") {
  const clientPath = path.join(__dirname, "../client/dist");
  app.use(express.static(clientPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(clientPath, "index.html"));
  });
}
