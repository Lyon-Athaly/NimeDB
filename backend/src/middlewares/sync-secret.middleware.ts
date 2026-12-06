import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "./error.middleware.js";

export const requireSyncSecret: RequestHandler = (request, _response, next) => {
  if (!env.syncSecret) {
    next(
      new AppError(
        503,
        "SYNC_NOT_CONFIGURED",
        "SYNC_SECRET belum dikonfigurasi pada server.",
      ),
    );
    return;
  }

  const suppliedSecret = request.header("x-sync-secret");

  if (suppliedSecret !== env.syncSecret) {
    next(new AppError(401, "INVALID_SYNC_SECRET", "Sync secret tidak valid."));
    return;
  }

  next();
};
