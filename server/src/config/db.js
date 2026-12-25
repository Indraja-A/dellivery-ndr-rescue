
import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  try {
    const connection = await mongoose.connect(env.MONGO_URI);

    console.log("MongoDB Atlas connected:", connection.connection.host);
    console.log("Database:", connection.connection.name);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
