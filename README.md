# Dellivery NDR Rescue

AI-powered Non-Delivery Report (NDR) rescue platform for D2C shipments. It reaches customers in English, Hindi, Hinglish, and Tamil, resolves delivery exceptions (rescheduling, serviceable address correction, COD-to-prepaid conversion, refusal/RTO, and STOP opt-out), writes outcomes idempotently back to the TMS, and provides a live Operations Console with human takeover.

## Repository Structure

- `client/` — React + Vite operations console (`Overview`, `Conversations`, `Performance`, `Team`, `Compliance`, `Settings`)
- `server/` — Express + MongoDB backend, TMS client with rate limiting/retries/idempotency, multilingual NDR agent, reminder scheduler, and evaluation hooks
- `docs/` — Discovery note (`discovery.md`), architecture (`architecture.md`), API reference (`api.md`), and setup/deployment guide (`setup.md`)

## Quick Start

### Backend
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

### Run Eval Harness (G1)
```bash
cd server
node src/scripts/runEvalHarness.js ../data/sample_conversations.jsonl
```
