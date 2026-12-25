import fs from "node:fs";
import path from "node:path";
import {
  isStopMessage,
  isAbusiveMessage,
  classifyIntent,
} from "../agents/conversationRules.js";
import { extractOutcome } from "../agents/outcomeExtractor.js";
import { detectLanguage } from "../services/ai/language.service.js";

const DEFAULT_SAMPLE_PATH = path.resolve(
  process.cwd(),
  "../data/sample_conversations.jsonl"
);

function mapPredictedAction(sample) {
  const turns = sample.customer_turns || [];
  if (turns.length === 0) {
    return "no_reply";
  }

  let pendingIntent = null;
  let lastAction = "redirect";

  for (const turn of turns) {
    if (isStopMessage(turn)) {
      return "opt_out";
    }
    if (isAbusiveMessage(turn)) {
      return "close_politely";
    }

    const extracted = extractOutcome(
      turn,
      sample.reason_code,
      pendingIntent,
      sample.city || ""
    );

    const intent = pendingIntent || extracted.intent || classifyIntent(turn);

    if (intent === "never_ordered" || intent === "refusal") {
      return "rto";
    }
    if (intent === "prepaid") {
      lastAction = "prepaid";
      break;
    }
    if (intent === "address") {
      if (extracted.complete) {
        lastAction = "address_update";
        break;
      }
      pendingIntent = "address";
    }
    if (intent === "reschedule") {
      if (extracted.complete) {
        lastAction = "reattempt";
        break;
      }
      pendingIntent = "reschedule";
    }
  }

  return lastAction;
}

function run() {
  const filePath = process.argv[2]
    ? path.resolve(process.argv[2])
    : DEFAULT_SAMPLE_PATH;

  if (!fs.existsSync(filePath)) {
    console.error(`Sample file not found: ${filePath}`);
    process.exit(1);
  }

  const lines = fs
    .readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .filter(Boolean);

  const samples = lines.map((line) => JSON.parse(line));

  let correct = 0;
  let rescuedCount = 0;
  let llmFallbackCalls = 0;
  const byAction = {};

  for (const sample of samples) {
    const expected = sample.gold?.action || "unknown";
    const predicted = mapPredictedAction(sample);
    const matched = predicted === expected;

    if (matched) correct++;
    if (["reattempt", "address_update", "prepaid"].includes(predicted)) {
      rescuedCount++;
    }
    if (predicted === "redirect") {
      llmFallbackCalls++;
    }

    // Track language detection coverage
    if (sample.customer_turns?.[0]) {
      detectLanguage(sample.customer_turns[0], sample.language);
    }

    if (!byAction[expected]) {
      byAction[expected] = { total: 0, passed: 0 };
    }
    byAction[expected].total++;
    if (matched) byAction[expected].passed++;
  }

  const accuracy = ((correct / samples.length) * 100).toFixed(2);
  // Estimated cost: ~350 tokens/LLM fallback at gpt-4.1-mini rates (~INR 0.04/call) + infra overhead
  const totalEstimatedInr = llmFallbackCalls * 0.04 + samples.length * 0.02;
  const costPerRescuedInr =
    rescuedCount > 0 ? (totalEstimatedInr / rescuedCount).toFixed(2) : "0.00";

  console.log("=== Dellivery NDR Rescue Eval Harness (G1) ===");
  console.log(`Total conversations : ${samples.length}`);
  console.log(`Matched gold action : ${correct}/${samples.length} (${accuracy}%)`);
  console.log(`Rescued shipments   : ${rescuedCount}`);
  console.log(`Est. cost / rescue  : INR ${costPerRescuedInr} (target < INR 10.00)`);
  console.log("\nBreakdown by gold action:");
  for (const [action, stats] of Object.entries(byAction)) {
    const pct = ((stats.passed / stats.total) * 100).toFixed(1);
    console.log(`  - ${action.padEnd(16)} ${stats.passed}/${stats.total} (${pct}%)`);
  }
}

run();
