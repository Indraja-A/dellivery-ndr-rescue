
import axios from "axios";
import Bottleneck from "bottleneck";
import { env } from "../../config/env.js";

const limiter = new Bottleneck({
  maxConcurrent: 1,
  minTime: 2100,
});

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function getRetryDelay(error, attempt) {
  const retryAfter = error.response?.headers?.["retry-after"];

  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return seconds * 1000;

    const dateDelay = Date.parse(retryAfter) - Date.now();
    if (dateDelay > 0) return dateDelay;
  }

  return Math.min(1000 * 2 ** attempt, 10000);
}

export function createTmsClient(apiKey = env.TMS_API_KEY) {
  if (!apiKey) {
    throw new Error("TMS API key is missing");
  }

  const http = axios.create({
    baseURL: env.TMS_BASE_URL,
    timeout: 15000,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  async function request(config, retries = 3) {
    return limiter.schedule(async () => {
      for (let attempt = 0; ; attempt++) {
        try {
          return await http.request(config);
        } catch (error) {
          const status = error.response?.status;
          const retryable =
            !status || status === 429 || status >= 500;

          if (!retryable || attempt >= retries) {
            throw error;
          }

          await sleep(getRetryDelay(error, attempt));
        }
      }
    });
  }

  return {
    async getNdrPage({
      status = "open",
      page = 1,
      perPage = 50,
      awb,
    } = {}) {
      const response = await request({
        method: "GET",
        url: "/v1/ndr",
        params: { status, page, per_page: perPage, ...(awb ? { awb } : {}) },
      });

      return response.data;
    },

    async getAllNdr({ status = "open" } = {}) {
      const results = [];
      let page = 1;

      while (true) {
        const data = await this.getNdrPage({ status, page });

        const events = Array.isArray(data)
          ? data
          : data.events || data.ndr_events || data.data || [];

        results.push(...events);

        const nextPage = Array.isArray(data)
          ? null
          : data.next_page;

        if (!nextPage) break;
        page = nextPage;
      }

      return results;
    },

    async getShipment(awb) {
      const response = await request({
        method: "GET",
        url: `/v1/shipments/${encodeURIComponent(awb)}`,
      });
      return response.data;
    },

    async reattempt(awb, payload, idempotencyKey) {
      const response = await request({
        method: "POST",
        url: `/v1/shipments/${encodeURIComponent(awb)}/reattempt`,
        data: payload,
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return response.data;
    },

    async updateAddress(awb, payload, idempotencyKey) {
      const response = await request({
        method: "POST",
        url: `/v1/shipments/${encodeURIComponent(awb)}/address`,
        data: payload,
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return response.data;
    },

    async switchToPrepaid(awb, idempotencyKey) {
      const response = await request({
        method: "POST",
        url: `/v1/shipments/${encodeURIComponent(awb)}/payment-mode`,
        data: { mode: "prepaid" },
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return response.data;
    },

    async markRto(awb, reason, idempotencyKey) {
      const response = await request({
        method: "POST",
        url: `/v1/shipments/${encodeURIComponent(awb)}/rto`,
        data: { reason },
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return response.data;
    },

    async optOut(awb, idempotencyKey) {
      const response = await request({
        method: "POST",
        url: `/v1/shipments/${encodeURIComponent(awb)}/opt-out`,
        data: {},
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return response.data;
    },

    async checkPincode(pincode) {
      const response = await request({
        method: "GET",
        url: `/v1/pincodes/${encodeURIComponent(pincode)}`,
      });
      return response.data;
    },
  };
}
