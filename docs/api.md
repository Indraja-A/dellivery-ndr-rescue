# API Reference

## Health
- `GET /api/health` — Returns backend & MongoDB status.

## Evaluation Hooks (Enabled when `ENABLE_EVAL_ENDPOINTS=true`)
- `POST /api/eval/conversations`
  - Body: `{ "awb": "DLV...", "tms_api_key": "..." }`
  - Returns: `{ "conversation_id": "...", "messages": [{ "text": "..." }] }`
- `POST /api/eval/conversations/:conversation_id/messages`
  - Body: `{ "text": "..." }`
  - Returns: `{ "conversation_id": "...", "messages": [{ "text": "..." }], "status": "..." }`

## Operations Console (`/api/ops`)
- `GET /api/ops/metrics` — Contacted, resolved, rescued %, escalations, opt-outs, RTO, avg resolution time.
- `GET /api/ops/conversations` — Filterable list (`?status=active|resolved|escalated|opted_out&brand=...`) with PII masking.
- `GET /api/ops/conversations/:conversationId` — Conversation details and full message timeline.
- `POST /api/ops/conversations/:conversationId/takeover` — Activates human takeover and stops AI replies.
- `POST /api/ops/conversations/:conversationId/reopen` — Reopens a resolved/closed conversation.
- `POST /api/ops/conversations/:conversationId/messages` — Sends a human agent reply (`{ "text": "..." }`).
- `GET /api/ops/brands` — Lists active brand configurations.
- `PUT /api/ops/brands/:brandName` — Updates brand tone, allowed actions, and supported languages.
