# Dellivery NDR Rescue

AI-powered Non-Delivery Report (NDR) rescue platform for D2C shipments. It reaches customers in English, Hindi, Hinglish, and Tamil, resolves delivery exceptions (rescheduling, serviceable address correction, COD-to-prepaid conversion, refusal/RTO, and STOP opt-out), writes outcomes idempotently back to the TMS, and provides a live Operations Console with human takeover.

## Live Deployment & Access

- **Operations Console (Vercel)**: `https://dellivery-ndr-rescue-app-sr21.vercel.app` (no login required; works directly in incognito)
- **Backend API (Render)**: `https://dellivery-ndr-rescue-m6fk.onrender.com`
- **Test / Eval Hooks** (enabled via `ENABLE_EVAL_ENDPOINTS=true`):
  - `POST /api/eval/conversations` with `{"awb", "tms_api_key"}`
  - `POST /api/eval/conversations/:conversation_id/messages` with `{"text"}`

## Setup

### Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

### Environment Variables (`server/.env.example` & `client/`)
- Backend (`server/.env.example`): `PORT`, `MONGO_URI`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `TMS_BASE_URL`, `TMS_API_KEY`, `CLIENT_URL`, `ENABLE_EVAL_ENDPOINTS`, `REMINDER_AFTER_MINUTES`, `ESCALATE_AFTER_MINUTES`
- Frontend (`client/.env`): `VITE_API_BASE_URL=https://dellivery-ndr-rescue-m6fk.onrender.com/api`

### Run Eval Harness (G1)
```bash
cd server
node src/scripts/runEvalHarness.js ../data/sample_conversations.jsonl
```

## Feature Status

| Feature | Status |
| --- | --- |
| Discovery Note (`docs/discovery.md`) | Completed |
| TMS Client (30 req/min rate limit, backoff, pagination, `Idempotency-Key`) | Completed |
| Multilingual NDR Agent (`en`, `hi`, `hinglish`, `ta`) | Completed |
| Write-back & Per-Shipment Timeline (Reschedule, Address + Pincode, Prepaid, RTO, STOP) | Completed |
| Ops Console (Metrics, Filters, Drawer Timeline, Human Takeover, Reply, Reopen) | Completed |
| PII Masking, No-Promise Guardrails, STOP Opt-Out | Completed |
| G1 Eval Harness (300 sample conversations, ₹0.06/rescue est.) | Completed |
| G2 Brand Config API & Model (`BrandConfig`) | Completed (API + Model) |
| Live WhatsApp Business API / Outbound Voice | Deferred to Week 2 |

## AI Usage Log

- **Runtime LLM (`gpt-4.1-mini`)**: Used as a safe conversational fallback in `server/src/services/ai/openai.service.js` with PII-masked prompts (`piiMask.js`) and strict system guardrails (`promptBuilder.js`).
- **Development Assistance**: Used AI coding assistants for boilerplate scaffolding, React component modularization, multilingual regex/extractor refinement, and documentation review. All logic was verified via `node --check`, `vite build`, and live Render + Atlas + Vercel integration tests.
