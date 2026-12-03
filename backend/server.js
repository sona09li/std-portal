import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import studentRoutes from "./routes/students.js";
import requireAuth from "./middleware/auth.js";

const requiredEnvironment = ["MONGO_URI", "JWT_SECRET"];
for (const name of requiredEnvironment) {
  if (!process.env[name]) throw new Error(`${name} must be configured.`);
}

function hasPlaceholderCredentials(uri) {
  const credentials = uri.match(/^mongodb(?:\+srv)?:\/\/([^@]+)@/i)?.[1] || "";
  return /<[^>]+>|\$\{[^}]+\}|(?:your|db)_password/i.test(credentials);
}

function logMongoError(error) {
  const seen = new Set();
  let current = error;
  for (let depth = 0; current && depth < 3 && !seen.has(current); depth += 1) {
    seen.add(current);
    const name = current.name || "Error";
    const code = current.code ? ` (${current.code})` : "";
    const message = String(current.message || "No error message provided.")
      .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, "[MongoDB URI redacted]")
      .replace(/(password|passwd|pwd)\s*[:=]\s*[^,\s]+/gi, "$1=[redacted]");
    console.error(`MongoDB connection error${depth ? " cause" : ""}: ${name}${code}: ${message}`);
    current = current.cause;
  }
}

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid port number.");
}

if (hasPlaceholderCredentials(process.env.MONGO_URI)) {
  console.error(
    "MONGO_URI contains placeholder credentials. Replace the password placeholder in backend/.env with the Atlas database user's password."
  );
  process.exit(1);
}

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/students", requireAuth, studentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, req, res, next) => {
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "value";
    return res.status(409).json({ message: `${field} already exists.` });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected successfully.");
} catch (error) {
  logMongoError(error);
  if (error.code === 18 || /authentication failed|bad auth/i.test(error.message || "")) {
    console.error("Check the Atlas database username and password.");
  } else if (
    error.name === "MongooseServerSelectionError" ||
    ["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN"].includes(error.code)
  ) {
    console.error(
      "Check the Atlas cluster status, IP access list, DNS, and outbound network access."
    );
  }
  process.exit(1);
}

export default app;

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Student Management API listening on port ${port}`);
  });
}
