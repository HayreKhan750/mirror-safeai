import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import Database from "better-sqlite3";

dotenv.config();

import scanRoutes from "./routes/scan";
import proxyRoutes from "./routes/proxy";
import logsRoutes from "./routes/logs";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");

const db = new Database(process.env.DB_PATH ?? "./db.sqlite");
db.exec(`
  CREATE TABLE IF NOT EXISTS scan_logs (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
    message_preview TEXT,
    allowed INTEGER,
    violations TEXT,
    pii_detected INTEGER,
    jailbreak_attempt INTEGER,
    scan_duration_ms INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT
  );
  INSERT OR IGNORE INTO config VALUES ('allowed_topics', '[]');
  INSERT OR IGNORE INTO config VALUES ('block_pii', '1');
  INSERT OR IGNORE INTO config VALUES ('block_jailbreaks', '1');
  INSERT OR IGNORE INTO config VALUES ('block_unsafe_content', '1');
`);
export { db };

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("combined"));
app.use("/api/", rateLimit({ windowMs: 1 * 60 * 1000, max: 1000 }));

app.use("/api/scan", scanRoutes);
app.use("/api/proxy", proxyRoutes);
app.use("/api/logs", logsRoutes);

app.get("/api/health", (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as c FROM scan_logs").get() as any).c;
  const blocked = (db.prepare("SELECT COUNT(*) as c FROM scan_logs WHERE allowed = 0").get() as any).c;
  res.json({ status: "ok", service: "SafeAI Gateway", version: "1.0.0", totalScanned: total, blocked, blockRate: total ? `${Math.round((blocked / total) * 100)}%` : "0%" });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🛡️  SafeAI Gateway running on port ${PORT}`);
  console.log(`   NVIDIA Key: ${process.env.NVIDIA_API_KEY ? "✓ Configured" : "✗ Missing"}\n`);
});

export default app;
