# System Architecture

```
TMS Sandbox (NDR Feed, 30 req/min, 50/page)
       │  (Polling with Bottleneck + Exponential Backoff)
       ▼
Backend Orchestrator (Node.js + Express + MongoDB Atlas)
  ├── NDR Sync Service (deduplicated by AWB/NDR ID)
  ├── Multilingual NDR Agent (en, hi, hinglish, ta)
  │     ├── Deterministic Rules & Outcome Extractor
  │     ├── PII Masking (piiMask.js) before LLM/logs
  │     └── OpenAI gpt-4.1-mini safe fallback
  ├── Idempotent TMS Write-Back (Idempotency-Key SHA-256)
  └── Reminder & Escalation Scheduler
       │
       ▼
Operations Console (React 19 + Vite on Vercel)
  ├── Live Metrics & Rescue Rate
  ├── Conversation Timeline & Human Takeover
  └── Brand Config (tone, allowed actions, languages)
```

## Key Design Decisions

1. **Idempotency & Rate Limiting**: All TMS calls pass through a Bottleneck limiter (`minTime: 2100ms`, <= 30 req/min) with retry/backoff on `429`/`5xx`, and every write call (`reattempt`, `address`, `payment-mode`, `rto`, `opt-out`) sends a deterministic `Idempotency-Key` header.
2. **Privacy by Design**: `piiMask.js` strips phone numbers, addresses, and pincodes from LLM prompts, application logs, and ops responses.
3. **Human Handover**: Enabling `humanTakeover` immediately halts automated AI replies and allows ops agents to reply directly or reopen conversations.
