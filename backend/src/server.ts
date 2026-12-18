import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { env } from "./lib/env.js";
import authPlugin from "./plugins/authenticate.js";
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import { ai } from "./ai/index.js";

const app = Fastify({ logger: true });

// CORS_ORIGIN may be a comma-separated list (prod frontend + localhost).
const allowedOrigins = env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);
await app.register(cors, {
  origin: (origin, cb) => {
    // Allow non-browser clients (no Origin header) and any listed origin.
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
  credentials: true,
});
await app.register(multipart, { limits: { fileSize: 25 * 1024 * 1024 } }); // 25MB
await app.register(authPlugin);

await app.register(authRoutes);
await app.register(courseRoutes);

app.get("/api/health", async () => ({
  status: "ok",
  aiProvider: ai.name,
}));

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  app.log.info(`Pathwise backend running on :${env.PORT} (AI provider: ${ai.name})`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
