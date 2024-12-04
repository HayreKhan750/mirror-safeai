import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { scanMessage } from "../services/nvidia";
import { db } from "../index";

const router = Router();

// POST /api/scan/message
router.post("/message", async (req: Request, res: Response) => {
  try {
    const { message, allowedTopics } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });

    const result = await scanMessage(message, allowedTopics);

    // Log to DB
    db.prepare(`INSERT INTO scan_logs (id, message_preview, allowed, violations, pii_detected, jailbreak_attempt, scan_duration_ms) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(uuidv4(), message.slice(0, 100), result.allowed ? 1 : 0, JSON.stringify(result.violations), result.piiDetected ? 1 : 0, result.jailbreakAttempt ? 1 : 0, result.scanDurationMs);

    if (!result.allowed) {
      return res.status(403).json({ allowed: false, violations: result.violations, explanation: result.explanation, scanDurationMs: result.scanDurationMs });
    }

    res.json({ allowed: true, scanDurationMs: result.scanDurationMs, clean: result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stats
router.get("/stats", (_req: Request, res: Response) => {
  const total = (db.prepare("SELECT COUNT(*) as c FROM scan_logs").get() as any).c;
  const blocked = (db.prepare("SELECT COUNT(*) as c FROM scan_logs WHERE allowed = 0").get() as any).c;
  const pii = (db.prepare("SELECT COUNT(*) as c FROM scan_logs WHERE pii_detected = 1").get() as any).c;
  const jailbreaks = (db.prepare("SELECT COUNT(*) as c FROM scan_logs WHERE jailbreak_attempt = 1").get() as any).c;
  const avgMs = (db.prepare("SELECT AVG(scan_duration_ms) as a FROM scan_logs").get() as any).a ?? 0;
  res.json({ total, blocked, blockRate: total ? `${Math.round((blocked / total) * 100)}%` : "0%", piiDetections: pii, jailbreakAttempts: jailbreaks, avgScanMs: Math.round(avgMs) });
});

export default router;
