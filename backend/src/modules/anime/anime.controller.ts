import type { RequestHandler } from "express";
import {
  AnimeSeason,
  AnimeStatus,
  AnimeType,
} from "../../../generated/prisma/enums.js";
import { AppError } from "../../middlewares/error.middleware.js";
import {
  findAnime,
  findAnimeBySlug,
  type AnimeListFilters,
} from "./anime.service.js";

function stringQuery(value: unknown, maxLength = 100): string | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim();
  return normalized ? normalized.slice(0, maxLength) : undefined;
}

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

function enumQuery<T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): T | undefined {
  const normalized = stringQuery(value)?.toUpperCase();

  if (!normalized) return undefined;

  if (!allowed.includes(normalized as T)) {
    throw new AppError(
      400,
      "INVALID_QUERY",
      `${field} tidak valid. Nilai yang diperbolehkan: ${allowed.join(", ")}.`,
    );
  }

  return normalized as T;
}

const allowedSorts: AnimeListFilters["sort"][] = [
  "rating",
  "popularity",
  "newest",
  "title",
  "updated",
];

export const listAnime: RequestHandler = async (request, response) => {
  const rawSort = stringQuery(request.query["sort"])?.toLowerCase();

  if (rawSort && !allowedSorts.includes(rawSort as AnimeListFilters["sort"])) {
    throw new AppError(
      400,
      "INVALID_QUERY",
      `sort tidak valid. Nilai yang diperbolehkan: ${allowedSorts.join(", ")}.`,
    );
  }

  const search = stringQuery(request.query["q"]);
  const genre = stringQuery(request.query["genre"], 80)?.toLowerCase();
  const type = enumQuery(request.query["type"], Object.values(AnimeType), "type");
  const status = enumQuery(
    request.query["status"],
    Object.values(AnimeStatus),
    "status",
  );
  const season = enumQuery(
    request.query["season"],
    Object.values(AnimeSeason),
    "season",
  );
  const filters: AnimeListFilters = {
    page: integerQuery(request.query["page"], 1, 1, 10_000, "page"),
    limit: integerQuery(request.query["limit"], 20, 1, 50, "limit"),
    sort: (rawSort as AnimeListFilters["sort"] | undefined) ?? "rating",
    ...(search ? { search } : {}),
    ...(genre ? { genre } : {}),
    ...(request.query["year"] !== undefined
      ? {
          year: integerQuery(request.query["year"], 0, 1900, 2200, "year"),
        }
      : {}),
    ...(type ? { type } : {}),
    ...(status ? { status } : {}),
    ...(season ? { season } : {}),
  };

  const result = await findAnime(filters);

  response.json({
    success: true,
    ...result,
  });
};

export const getAnimeDetail: RequestHandler = async (request, response) => {
  const rawSlug = request.params["slug"];
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;

  if (!slug) {
    throw new AppError(400, "INVALID_ANIME_SLUG", "Slug anime wajib diisi.");
  }

  const anime = await findAnimeBySlug(slug);

  response.json({
    success: true,
    data: anime,
  });
};
