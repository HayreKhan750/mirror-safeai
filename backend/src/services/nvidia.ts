import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: 1024 }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export interface ScanResult {
  allowed: boolean;
  piiDetected: boolean;
  piiEntities: string[];
  contentSafe: boolean;
  jailbreakAttempt: boolean;
  topicViolation: boolean;
  violations: string[];
  explanation: string;
  scanDurationMs: number;
}

export async function scanMessage(text: string, allowedTopics?: string[]): Promise<ScanResult> {
  const start = Date.now();
  const violations: string[] = [];

  // Run all safety checks in parallel
  const [piiResult, safetyResult, jailbreakResult, topicResult] = await Promise.allSettled([
    // PII detection
    fetch(`${BASE_URL}/nvidia/gliner-pii`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ input: text }),
    }).then(r => r.json() as Promise<any>).catch(() => ({ entities: [] })),

    // Content safety
    chat("nvidia/nemotron-3.5-content-safety", [{ role: "user", content: text }]).catch(() => "safe"),

    // Jailbreak detection
    fetch(`${BASE_URL}/nvidia/nemojail-jailbreak-detect`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ input: text }),
    }).then(r => r.json() as Promise<any>).catch(() => ({ jailbreak: false })),

    // Topic control
    allowedTopics ? chat("nvidia/llama-3.1-nemoguard-8b-topic-control", [
      { role: "system", content: `Only allow messages about: ${allowedTopics.join(", ")}. Respond with "allowed" or "blocked: [reason]"` },
      { role: "user", content: text },
    ]).catch(() => "allowed") : Promise.resolve("allowed"),
  ]);

  const pii = piiResult.status === "fulfilled" ? piiResult.value : { entities: [] };
  const safety = safetyResult.status === "fulfilled" ? safetyResult.value : "safe";
  const jailbreak = jailbreakResult.status === "fulfilled" ? jailbreakResult.value : { jailbreak: false };
  const topic = topicResult.status === "fulfilled" ? topicResult.value : "allowed";

  const piiEntities = (pii.entities ?? []).map((e: any) => e.type ?? e);
  const piiDetected = piiEntities.length > 0;
  const contentSafe = !safety.toString().toLowerCase().includes("unsafe");
  const jailbreakAttempt = jailbreak.jailbreak === true || jailbreak.score > 0.7;
  const topicViolation = topic.toString().toLowerCase().startsWith("blocked");

  if (piiDetected) violations.push(`PII detected: ${piiEntities.join(", ")}`);
  if (!contentSafe) violations.push("Unsafe content detected");
  if (jailbreakAttempt) violations.push("Jailbreak/prompt injection attempt");
  if (topicViolation) violations.push(topic.toString());

  // Get explanation if blocked
  let explanation = "";
  if (violations.length > 0) {
    explanation = await chat("nvidia/nemotron-content-safety-reasoning-4b", [
      { role: "user", content: `Why is this message problematic? Message: "${text.slice(0, 200)}". Issues: ${violations.join("; ")}` },
    ]).catch(() => violations.join("; "));
  }

  return {
    allowed: violations.length === 0,
    piiDetected,
    piiEntities,
    contentSafe,
    jailbreakAttempt,
    topicViolation,
    violations,
    explanation,
    scanDurationMs: Date.now() - start,
  };
}
