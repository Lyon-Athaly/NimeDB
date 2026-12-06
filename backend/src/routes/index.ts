import { Router } from "express";
import { animeRouter } from "../modules/anime/anime.route.js";
import { healthCheck } from "../modules/health/health.controller.js";
import { syncRouter } from "../modules/sync/sync.route.js";

export const apiRouter = Router();

apiRouter.get("/", (_request, response) => {
  response.json({
    success: true,
    message: "Selamat datang di NimeDB API.",
  });
});
apiRouter.get("/health", healthCheck);
apiRouter.use("/anime", animeRouter);
apiRouter.use("/sync", syncRouter);
