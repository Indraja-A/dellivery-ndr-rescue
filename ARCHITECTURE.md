# Architecture — Dellivery NDR Rescue

## System Diagram

```
TMS Sandbox (NDR Feed, 30 req/min, 50/page, random 500s)
       │  Polling via Bottleneck (minTime: 2100ms) + Exponential Backoff
       ▼
Backend Orchestrator (Node.js + Express + MongoDB Atlas)
  ├── NDR Sync Service (deduplicated by AWB / NDR ID)
  ├── Multilingual NDR Agent (en, hi, hinglish, ta)
  │     ├── Deterministic Rules & Natural-Language Outcome Extractor
  │     ├── PII Masking (piiMask.js) before LLM prompts & logs
  │     └── OpenAI gpt-4.1-mini safe fallback
  ├── Idempotent TMS Write-Back (SHA-256 Idempotency-Key header)
  └── Reminder & Escalation Scheduler (1 reminder, then escalate to ops)
       │
       ▼
Operations Console (React 19 + Vite on Vercel)
  ├── Live Metrics & Rescue Rate
  ├── Conversation Timeline, Human Takeover, Human Reply & Reopen
  └── Brand Config API (tone, allowed actions, languages)
```

## Data Model (MongoDB Atlas)

- **`Shipment`**: `awb` (unique), `ndrId`, `brand`, `reasonCode`, `status` (`open | contacted | resolved | escalated | rto | opted_out`), `outcome`, `address` (`line1`, `landmark`, `city`, `pincode`), `timeline` (event history with timestamps and `idempotencyKey`), `lastContactedAt`.
- **`Conversation`**: `conversationId` (unique), `shipment` (ObjectId ref), `awb`, `brand`, `reasonCode`, `language` (`en | hi | hinglish | ta`), `status` (`active | resolved | escalated | closed | opted_out`), `humanTakeover` (boolean), `outcome`, `outcomeDetails` (`pendingIntent`, `pendingDetails`), `startedAt`, `resolvedAt`, `lastMessageAt`.
- **`Message`**: `conversation` (ObjectId ref), `sender` (`customer | agent | system | human_operator`), `text`, `language`, `messageType` (`text | system | action | human | reminder`), `createdAt`.
- **`BrandConfig`**: `brandName`, `displayName`, `tone` (`friendly | professional | casual`), `defaultLanguage`, `supportedLanguages`, `allowReschedule`, `allowAddressUpdate`, `allowPrepaidSwitch`, `reminderEnabled`.

## Key Trade-offs

1. **Deterministic Extraction + LLM Fallback vs. Pure LLM**: Handling dates, slots, pincodes, STOP, and abuse deterministically first keeps latency low, prevents hallucinated dates/discounts, and keeps cost around **INR 0.06 per rescued shipment** (well under the INR 10 target), while `gpt-4.1-mini` handles open-ended off-topic steering.
2. **Polling + Idempotency Keys vs. Webhooks Alone**: Because the TMS webhook can drop events and responses to successful writes can be lost, polling (`per_page=50`) combined with deterministic `Idempotency-Key` headers guarantees no missed NDRs and zero duplicate reschedules.
3. **Web Ops Console + Eval Hooks vs. Live WhatsApp BSP**: Focused on the full end-to-end orchestration, TMS write-back, and human-in-the-loop ops console within the 5-day pilot scope; live WhatsApp Business API webhook transport and outbound voice calls are deferred to Week 2.
