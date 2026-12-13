import express from "express";
import { config } from "./config";
import { prisma } from "./db";
import { initStorage } from "./storage";
import { requireAuth } from "./middleware/auth";
import { errorHandler } from "./middleware/errorHandler";
import { authRouter } from "./routes/auth.routes";
import { filesRouter } from "./routes/files.routes";
import { meRouter } from "./routes/me.routes";
import { scheduleRouter } from "./routes/schedule.routes";
import { subjectsRouter } from "./routes/subjects.routes";

const app = express();

app.use(express.json());

app.get("/api/health", (_, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRouter);

app.use("/api", requireAuth);
app.use("/api/me", meRouter);
app.use("/api/schedule", scheduleRouter);
app.use("/api/subjects", subjectsRouter);
app.use("/api/files", filesRouter);

app.use(errorHandler);

async function main() {
  await prisma.$connect();
  await initStorage();
  app.listen(config.port, () => {
    console.log(`Backend listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start (чи запущено `docker compose up -d`?):", err);
  process.exit(1);
});
