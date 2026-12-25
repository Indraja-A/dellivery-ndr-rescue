 # Dellivery NDR Rescue — Discovery

## Problem
Dellivery's 40-person NDR team manually contacts customers after failed delivery attempts. The pilot aims to improve customer reach, reduce RTO and automate valid delivery recovery actions.

## Users
- NDR operations agents: monitor cases and take over conversations.
- Operations managers: track rescue and resolution metrics.
- Customers: resolve delivery issues in their preferred language.
- TMS team: maintain accurate shipment records.

## Current workflow
Failed delivery → spreadsheet entry → manual customer call → manual coordination → TMS update. Delayed contact can lead to RTO.

## Proposed workflow
TMS NDR synchronization → multilingual customer conversation → intent detection → validated delivery action → TMS write-back → operations monitoring and human takeover.

## Success metrics
- Contact every NDR within 30 minutes.
- Reduce RTO from 31% to below 24%.
- Achieve reattempt success above 70%.
- Median resolution time below 2 hours.

## Scope
NDR synchronization, retries, pagination, idempotent writes, multilingual messaging, rescheduling, serviceable address correction, COD-to-prepaid conversion, refusal/RTO handling, STOP opt-out, conversation history, operations dashboard and human takeover.

## Out of scope
Refunds, discounts, free-delivery promises, replacing the TMS and storing customer call recordings.

## Risks and mitigations
- TMS failures: retries and backoff.
- Duplicate events: deduplication and idempotency keys.
- Invalid addresses: pincode serviceability checks.
- Language errors: supported languages and safe fallbacks.
- Privacy: mask personal information in AI prompts and logs.
- Opt-out: immediately stop further automated messages.
- Human requests: disable automated replies during takeover.

## Dependencies
TMS API access, tenant credentials, approved customer messaging channel and shipment data.

## Acceptance criteria
The platform synchronizes NDRs, handles supported multilingual requests, validates and writes back actions, maintains conversation history, enforces STOP and human takeover, and displays operational metrics.
