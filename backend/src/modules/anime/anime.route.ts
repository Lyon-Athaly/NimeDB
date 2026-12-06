import { Router } from "express";
import { getAnimeDetail, listAnime } from "./anime.controller.js";

export const animeRouter = Router();

animeRouter.get("/", listAnime);
animeRouter.get("/:slug", getAnimeDetail);
