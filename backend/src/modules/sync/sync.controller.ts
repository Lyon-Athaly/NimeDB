import type { RequestHandler } from "express";
import { AppError } from "../../middlewares/error.middleware.js";
import { syncKitsuAnime } from "./sync.service.js";

function integerQuery(
  value: unknown,
  fallback: number,
  minimum: number,
  maximum: number,
  field: string,
): number {
  if (value === undefined) return fallback;

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    throw new AppError(
      400,
      "INVALID_QUERY",
      `${field} harus berupa bilangan bulat antara ${minimum} dan ${maximum}.`,
    );
  }

  return parsed;
}

export const syncAnimeFromKitsu: RequestHandler = async (request, response) => {
  const rawSearch = request.query["q"];
  const search = typeof rawSearch === "string" ? rawSearch.trim().slice(0, 100) : "";
  const result = await syncKitsuAnime({
    pages: integerQuery(request.query["pages"], 1, 1, 10, "pages"),
    offset: integerQuery(request.query["offset"], 0, 0, 1_000_000, "offset"),
    ...(search ? { search } : {}),
  });

  response.status(201).json({
    success: true,
    message: "Sinkronisasi katalog Kitsu selesai.",
    data: result,
  });
};
