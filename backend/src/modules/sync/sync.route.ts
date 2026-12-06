import { Router } from "express";
import { requireSyncSecret } from "../../middlewares/sync-secret.middleware.js";
import { syncAnimeFromKitsu } from "./sync.controller.js";

export const syncRouter = Router();

syncRouter.post("/kitsu/anime", requireSyncSecret, syncAnimeFromKitsu);
