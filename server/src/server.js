
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { startReminderScheduler } from "./services/reminderScheduler.service.js";

async function startServer() {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log(
      `Dellivery API running on http://localhost:${env.PORT}`
    );

    startReminderScheduler();
  });
}

startServer();
