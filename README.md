[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) [![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/safeai/pulls)

# SafeAI Gateway — The AI Firewall for Any Business

> Drop-in compliance middleware for every AI deployment. Scan everything. Block violations. Log everything.

SafeAI is a reverse proxy that sits between your application and any AI provider (OpenAI, Claude, your own LLM). Every message is scanned for PII, harmful content, jailbreaks, and topic violations — with a full compliance dashboard.

## Features

- **PII Detection** — GLiNER detects names, SSNs, emails, passport numbers (GDPR/HIPAA)
- **Content Safety** — Dual-layer NemoGuard + nemotron-3.5 harmful content detection
- **Jailbreak Detection** — nemojail catches prompt injection and manipulation attempts
- **Topic Enforcement** — Configure allowed topics per deployment
- **Audit Trail** — Every blocked message logged with reason (for compliance teams)
- **Safety Explanations** — nemotron-content-safety-reasoning explains WHY content was blocked
- **Zero-Latency Design** — Parallel scanning, <50ms overhead on most queries
- **Dashboard** — Real-time violation dashboard with statistics and trends

## Architecture

```
Your App → SafeAI Gateway → AI Provider (OpenAI/Claude/etc.)
              ↓
         [PII Scan] [Safety Check] [Jailbreak Detect] [Topic Control]
              ↓
         Allow / Block / Redact / Log
```

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite + Recharts
- **Backend**: Node.js + Express + TypeScript (reverse proxy)
- **Database**: SQLite for audit logs
- **AI**: 8 NVIDIA NIM endpoints (run in parallel)

## Quick Start

```bash
git clone https://github.com/HayreBuilds/safeai.git
cd safeai
cp .env.example .env

cd backend && npm install
cd ../frontend && npm install

cd backend && npm run dev
cd ../frontend && npm run dev
```

## Using SafeAI as a Proxy

Point your existing AI integration at SafeAI instead of OpenAI:

```javascript
// Before
const openai = new OpenAI({ baseURL: 'https://api.openai.com/v1' });

// After - SafeAI scans every message transparently
const openai = new OpenAI({ baseURL: 'http://your-safeai-server/api/proxy' });
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/proxy/chat` | Proxied chat completions with scanning |
| POST | `/api/scan/message` | Scan a single message |
| GET | `/api/logs` | Get violation audit logs |
| GET | `/api/stats` | Dashboard statistics |
| POST | `/api/config` | Update scanning configuration |
| GET | `/api/config` | Get current configuration |

## NVIDIA Endpoints Used

- `nvidia/gliner-pii` — PII detection in every message
- `nvidia/nemotron-3.5-content-safety` — Harmful/toxic content blocking
- `nvidia/llama-3.1-nemoguard-8b-content-safety` — Deep content safety check
- `nvidia/llama-3.1-nemoguard-8b-topic-control` — Topic boundary enforcement
- `nvidia/nemojail-jailbreak-detect` — Prompt injection detection
- `nvidia/nemotron-content-safety-reasoning-4b` — Violation explanation (audit trail)
- `nvidia/llama-3.1-nemotron-nano-8b-v1` — Fast classification (high throughput)
- `nvidia/nemotron-3-content-safety` — Second-layer safety redundancy

## License

MIT
