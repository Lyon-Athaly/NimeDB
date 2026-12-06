import type { Prisma } from "../../../generated/prisma/client.js";
import type {
  AnimeSeason,
  AnimeStatus,
  AnimeType,
} from "../../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const listInclude = {
  genres: {
    include: {
      genre: true,
    },
  },
  studios: {
    include: {
      studio: true,
    },
  },
} satisfies Prisma.AnimeInclude;

const detailInclude = {
  ...listInclude,
  tags: {
    include: {
      tag: true,
    },
  },
  outgoingRelations: {
    include: {
      toAnime: {
        select: {
          id: true,
          slug: true,
          title: true,
          posterUrl: true,
          type: true,
        },
      },
    },
  },
  incomingRelations: {
    include: {
      fromAnime: {
        select: {
          id: true,
          slug: true,
          title: true,
          posterUrl: true,
          type: true,
        },
      },
    },
  },
} satisfies Prisma.AnimeInclude;

type AnimeListRecord = Prisma.AnimeGetPayload<{ include: typeof listInclude }>;
type AnimeDetailRecord = Prisma.AnimeGetPayload<{ include: typeof detailInclude }>;

export interface AnimeListFilters {
  page: number;
  limit: number;
  search?: string;
  type?: AnimeType;
  status?: AnimeStatus;
  season?: AnimeSeason;
  year?: number;
  genre?: string;
  sort: "rating" | "popularity" | "newest" | "title" | "updated";
}

function isoDate(value: Date | null): string | null {
  return value?.toISOString().slice(0, 10) ?? null;
}

function toListItem(anime: AnimeListRecord) {
  return {
    id: anime.id,
    slug: anime.slug,
    kitsuId: anime.kitsuId,
    title: anime.title,
    titleEnglish: anime.titleEnglish,
    titleJapanese: anime.titleJapanese,
    synopsis: anime.synopsis,
    posterUrl: anime.posterUrl,
    bannerUrl: anime.bannerUrl,
    type: anime.type,
    status: anime.status,
    season: anime.season,
    year: anime.seasonYear,
    episodes: anime.episodes,
    durationMinutes: anime.durationMinutes,
    ageRating: anime.ageRating,
    isAdult: anime.isAdult,
    score: anime.averageScore === null ? null : Number(anime.averageScore),
    popularityRank: anime.popularityRank,
    ratingRank: anime.ratingRank,
    startDate: isoDate(anime.startDate),
    endDate: isoDate(anime.endDate),
    genres: anime.genres.map(({ genre }) => ({
      id: genre.id,
      name: genre.name,
      slug: genre.slug,
    })),
    studios: anime.studios.map(({ studio, isMain }) => ({
      id: studio.id,
      name: studio.name,
      slug: studio.slug,
      isMain,
    })),
  };
}

function toDetail(anime: AnimeDetailRecord) {
  return {
    ...toListItem(anime),
    source: anime.source,
    sourceUrl: anime.sourceUrl,
    lastSyncedAt: anime.lastSyncedAt?.toISOString() ?? null,
    tags: anime.tags.map(({ tag, relevance, isSpoiler }) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      category: tag.category,
      relevance: Number(relevance),
      isSpoiler,
    })),
    franchiseRelations: [
      ...anime.outgoingRelations.map((relation) => ({
        id: relation.id,
        direction: "OUTGOING" as const,
        relationType: relation.relationType,
        anime: relation.toAnime,
      })),
      ...anime.incomingRelations.map((relation) => ({
        id: relation.id,
        direction: "INCOMING" as const,
        relationType: relation.relationType,
        anime: relation.fromAnime,
      })),
    ],
  };
}

function orderByFor(
  sort: AnimeListFilters["sort"],
): Prisma.AnimeOrderByWithRelationInput[] {
  switch (sort) {
    case "rating":
      return [{ averageScore: "desc" }, { id: "asc" }];
    case "popularity":
      return [{ popularityRank: "asc" }, { id: "asc" }];
    case "newest":
      return [{ startDate: "desc" }, { id: "desc" }];
    case "title":
      return [{ title: "asc" }, { id: "asc" }];
    default:
      return [{ updatedAt: "desc" }, { id: "desc" }];
  }
}

export async function findAnime(filters: AnimeListFilters) {
  const where: Prisma.AnimeWhereInput = {};

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { titleEnglish: { contains: filters.search } },
      { titleJapanese: { contains: filters.search } },
    ];
  }

  if (filters.type) where.type = filters.type;
  if (filters.status) where.status = filters.status;
  if (filters.season) where.season = filters.season;
  if (filters.year) where.seasonYear = filters.year;

  if (filters.genre) {
    where.genres = {
      some: {
        genre: {
          slug: filters.genre,
        },
      },
    };
  }

  const skip = (filters.page - 1) * filters.limit;
  const [total, records] = await Promise.all([
    prisma.anime.count({ where }),
    prisma.anime.findMany({
      where,
      include: listInclude,
      orderBy: orderByFor(filters.sort),
      skip,
      take: filters.limit,
    }),
  ]);

  return {
    data: records.map(toListItem),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
    },
  };
}

export async function findAnimeBySlug(slug: string) {
  const anime = await prisma.anime.findUnique({
    where: { slug },
    include: detailInclude,
  });

  if (!anime) {
    throw new AppError(404, "ANIME_NOT_FOUND", "Anime tidak ditemukan.");
  }

  return toDetail(anime);
}
