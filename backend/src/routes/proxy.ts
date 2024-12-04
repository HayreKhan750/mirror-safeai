import { Router, Request, Response } from "express";
import fetch from "node-fetch";
import { v4 as uuidv4 } from "uuid";
import { scanMessage } from "../services/nvidia";
import { db } from "../index";

const router = Router();

// POST /api/proxy/chat - Proxied chat completions with scanning
router.post("/chat", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const userMessages = (body.messages ?? []).filter((m: any) => m.role === "user").map((m: any) => m.content).join(" ");

    if (!userMessages) return res.status(400).json({ error: "No user messages to scan" });

    // Scan the user input
    const scanResult = await scanMessage(userMessages);

    db.prepare("INSERT INTO scan_logs (id, message_preview, allowed, violations, pii_detected, jailbreak_attempt, scan_duration_ms) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(uuidv4(), userMessages.slice(0, 100), scanResult.allowed ? 1 : 0, JSON.stringify(scanResult.violations), scanResult.piiDetected ? 1 : 0, scanResult.jailbreakAttempt ? 1 : 0, scanResult.scanDurationMs);

    if (!scanResult.allowed) {
      return res.status(403).json({ error: "Message blocked by SafeAI Gateway", violations: scanResult.violations, explanation: scanResult.explanation });
    }

    // Forward to target AI provider
    const targetUrl = process.env.PROXY_TARGET_URL ?? "https://api.openai.com";
    const targetRes = await fetch(`${targetUrl}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: req.headers.authorization ?? "" },
      body: JSON.stringify(body),
    });

    const targetData = await targetRes.json();
    res.status(targetRes.status).json({ ...targetData as object, _safeai: { scanned: true, allowed: true, scanDurationMs: scanResult.scanDurationMs } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
