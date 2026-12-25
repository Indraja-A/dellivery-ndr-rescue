
import axios from "axios";
import { env } from "../config/env.js";

async function createTestNdr() {
  try {
    const response = await axios.post(
      `${env.TMS_BASE_URL}/v1/sandbox/ndr`,
      {
        reason_code: "FUTURE_DELIVERY_REQUESTED",
        language: "en",
        customer_name: "NDR Test Customer",
      },
      {
        headers: {
          Authorization: `Bearer ${env.TMS_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    console.log("\nFRESH TEST NDR CREATED!");
    console.dir(response.data, { depth: null });
  } catch (error) {
    console.error("Test NDR creation failed:", error.response?.data || error.message);
  }
}

createTestNdr();
