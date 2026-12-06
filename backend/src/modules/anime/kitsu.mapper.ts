import {
  AnimeSeason,
  AnimeStatus,
  AnimeType,
  ExternalSource,
} from "../../../generated/prisma/enums.js";
import type {
  KitsuAnimeResource,
  KitsuIdentifier,
  KitsuImageSet,
  KitsuIncludedResource,
} from "./kitsu.types.js";

export interface AnimeWriteData {
  slug: string;
  kitsuId: string;
  title: string;
  titleEnglish: string | null;
  titleJapanese: string | null;
  synopsis: string | null;
  posterUrl: string | null;
  bannerUrl: string | null;
  type: AnimeType;
  status: AnimeStatus;
  season: AnimeSeason;
  seasonYear: number | null;
  episodes: number | null;
  durationMinutes: number | null;
  ageRating: string | null;
  isAdult: boolean;
  averageScore: number | null;
  popularityRank: number | null;
  ratingRank: number | null;
  startDate: Date | null;
  endDate: Date | null;
  source: ExternalSource;
  sourceUrl: string | null;
  lastSyncedAt: Date;
}

export interface NormalizedGenre {
  name: string;
  slug: string;
}

export interface NormalizedTag {
  name: string;
  slug: string;
}

const GENRE_SLUGS = new Set([
  "action",
  "adventure",
  "comedy",
  "drama",
  "fantasy",
  "horror",
  "mystery",
  "romance",
  "science-fiction",
  "slice-of-life",
  "sports",
  "supernatural",
  "thriller",
]);

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function positiveInteger(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0
    ? value
    : null;
}

function imageUrl(image: KitsuImageSet | null | undefined): string | null {
  return (
    nonEmptyString(image?.original) ??
    nonEmptyString(image?.large) ??
    nonEmptyString(image?.medium) ??
    nonEmptyString(image?.small) ??
    nonEmptyString(image?.tiny)
  );
}

function dateOnly(value: unknown): Date | null {
  const raw = nonEmptyString(value);

  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return null;
  }

  const parsed = new Date(`${raw}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function animeType(value: unknown): AnimeType {
  switch (nonEmptyString(value)?.toLowerCase()) {
    case "tv":
      return AnimeType.TV;
    case "movie":
      return AnimeType.MOVIE;
    case "ova":
      return AnimeType.OVA;
    case "ona":
      return AnimeType.ONA;
    case "special":
      return AnimeType.SPECIAL;
    case "music":
      return AnimeType.MUSIC;
    default:
      return AnimeType.UNKNOWN;
  }
}

function animeStatus(value: unknown): AnimeStatus {
  switch (nonEmptyString(value)?.toLowerCase()) {
    case "finished":
      return AnimeStatus.FINISHED;
    case "current":
      return AnimeStatus.CURRENT;
    case "upcoming":
    case "unreleased":
      return AnimeStatus.UPCOMING;
    case "tba":
      return AnimeStatus.TBA;
    default:
      return AnimeStatus.UNKNOWN;
  }
}

function seasonFromDate(startDate: Date | null): AnimeSeason {
  if (!startDate) {
    return AnimeSeason.UNKNOWN;
  }

  const month = startDate.getUTCMonth() + 1;

  if (month <= 3) return AnimeSeason.WINTER;
  if (month <= 6) return AnimeSeason.SPRING;
  if (month <= 9) return AnimeSeason.SUMMER;
  return AnimeSeason.FALL;
}

function normalizedScore(value: unknown): number | null {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  // Kitsu returns a 0-100 rating. NimeDB stores a 0-10 score.
  return Math.min(10, Math.round((parsed / 10) * 100) / 100);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function mapKitsuAnime(resource: KitsuAnimeResource): AnimeWriteData {
  const attributes = resource.attributes;
  const title =
    nonEmptyString(attributes.canonicalTitle) ??
    nonEmptyString(attributes.titles?.en) ??
    nonEmptyString(attributes.titles?.en_jp) ??
    nonEmptyString(attributes.titles?.ja_jp) ??
    `Kitsu Anime ${resource.id}`;
  const slug = nonEmptyString(attributes.slug) ?? `${slugify(title)}-${resource.id}`;
  const startDate = dateOnly(attributes.startDate);

  return {
    slug,
    kitsuId: resource.id,
    title,
    titleEnglish:
      nonEmptyString(attributes.titles?.en) ?? nonEmptyString(attributes.titles?.en_jp),
    titleJapanese: nonEmptyString(attributes.titles?.ja_jp),
    synopsis:
      nonEmptyString(attributes.synopsis) ?? nonEmptyString(attributes.description),
    posterUrl: imageUrl(attributes.posterImage),
    bannerUrl: imageUrl(attributes.coverImage),
    type: animeType(attributes.subtype ?? attributes.showType),
    status: animeStatus(attributes.status),
    season: seasonFromDate(startDate),
    seasonYear: startDate?.getUTCFullYear() ?? null,
    episodes: positiveInteger(attributes.episodeCount),
    durationMinutes: positiveInteger(attributes.episodeLength),
    ageRating: nonEmptyString(attributes.ageRating),
    isAdult: attributes.nsfw === true || attributes.ageRating === "R18",
    averageScore: normalizedScore(attributes.averageRating),
    popularityRank: positiveInteger(attributes.popularityRank),
    ratingRank: positiveInteger(attributes.ratingRank),
    startDate,
    endDate: dateOnly(attributes.endDate),
    source: ExternalSource.KITSU,
    sourceUrl: nonEmptyString(resource.links?.self),
    lastSyncedAt: new Date(),
  };
}

function relationshipIdentifiers(resource: KitsuAnimeResource): KitsuIdentifier[] {
  const value =
    resource.relationships?.["categories"]?.data ??
    resource.relationships?.["genres"]?.data;

  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function extractCategories(
  resource: KitsuAnimeResource,
  included: KitsuIncludedResource[],
): NormalizedGenre[] {
  const identifiers = relationshipIdentifiers(resource);
  const includedByKey = new Map(
    included.map((item) => [`${item.type}:${item.id}`, item] as const),
  );
  const uniqueGenres = new Map<string, NormalizedGenre>();

  for (const identifier of identifiers) {
    const item = includedByKey.get(`${identifier.type}:${identifier.id}`);
    const name =
      nonEmptyString(item?.attributes?.["title"]) ??
      nonEmptyString(item?.attributes?.["name"]);

    if (!name) continue;

    const slug =
      nonEmptyString(item?.attributes?.["slug"])?.slice(0, 80) ?? slugify(name);

    if (slug) {
      uniqueGenres.set(slug, { name: name.slice(0, 80), slug });
    }
  }

  return [...uniqueGenres.values()];
}

export function extractGenres(
  resource: KitsuAnimeResource,
  included: KitsuIncludedResource[],
): NormalizedGenre[] {
  return extractCategories(resource, included).filter(({ slug }) =>
    GENRE_SLUGS.has(slug),
  );
}

export function extractTags(
  resource: KitsuAnimeResource,
  included: KitsuIncludedResource[],
): NormalizedTag[] {
  return extractCategories(resource, included).filter(
    ({ slug }) => !GENRE_SLUGS.has(slug),
  );
}
