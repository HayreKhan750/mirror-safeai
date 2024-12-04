import { Router, Request, Response } from "express";
import { db } from "../index";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string ?? "50");
  const offset = parseInt(req.query.offset as string ?? "0");
  const onlyBlocked = req.query.blocked === "true";
  const query = onlyBlocked
    ? "SELECT * FROM scan_logs WHERE allowed = 0 ORDER BY created_at DESC LIMIT ? OFFSET ?"
    : "SELECT * FROM scan_logs ORDER BY created_at DESC LIMIT ? OFFSET ?";
  const logs = db.prepare(query).all(limit, offset);
  const total = (db.prepare(onlyBlocked ? "SELECT COUNT(*) as c FROM scan_logs WHERE allowed = 0" : "SELECT COUNT(*) as c FROM scan_logs").get() as any).c;
  res.json({ logs, total, limit, offset });
});

export default router;
