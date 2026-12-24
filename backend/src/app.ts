import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import {
  AppError,
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";
import { apiRouter } from "./routes/index.js";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        env.corsOrigins.includes("*") ||
        env.corsOrigins.includes(origin)
      ) {
        callback(null, true);
        return;
      }

      callback(new AppError(403, "CORS_FORBIDDEN", "Origin tidak diizinkan."));
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;