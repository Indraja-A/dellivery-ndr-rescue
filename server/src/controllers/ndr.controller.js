
import { syncNdrEvents } from "../services/tms/tmsNdr.service.js";

export async function synchronizeNdrController(req, res, next) {
  try {
    const status = req.body?.status || req.query?.status || "open";

    const allowedStatuses = ["open", "all"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid NDR status",
      });
    }

    const result = await syncNdrEvents({
      status: status === "all" ? undefined : status,
    });

    return res.json(result);
  } catch (error) {
    next(error);
  }
}
