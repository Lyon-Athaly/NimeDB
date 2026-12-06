import type { Prisma } from "../../../generated/prisma/client.js";
import {
  ExternalSource,
  SyncStatus,
} from "../../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { fetchKitsuAnime } from "../anime/kitsu.client.js";
import {
  extractGenres,
  extractTags,
  mapKitsuAnime,
} from "../anime/kitsu.mapper.js";
import type {
  KitsuAnimeResource,
  KitsuIncludedResource,
} from "../anime/kitsu.types.js";

const KITSU_PAGE_LIMIT = 20;

export interface SyncKitsuAnimeOptions {
  pages: number;
  offset: number;
  search?: string;
}

interface SyncOneResult {
  created: boolean;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function syncOneAnime(
  transaction: Prisma.TransactionClient,
  resource: KitsuAnimeResource,
  included: KitsuIncludedResource[],
): Promise<SyncOneResult> {
  const data = mapKitsuAnime(resource);
  const genres = extractGenres(resource, included);
  const tags = extractTags(resource, included);
  const existing = await transaction.anime.findUnique({
    where: { kitsuId: resource.id },
    select: { id: true },
  });

  const anime = existing
    ? await transaction.anime.update({
        where: { id: existing.id },
        data,
        select: { id: true },
      })
    : await transaction.anime.create({
        data,
        select: { id: true },
      });

  if (genres.length + tags.length > 0) {
    const genreIds: number[] = [];
    const tagIds: number[] = [];

    for (const genre of genres) {
      const savedGenre = await transaction.genre.upsert({
        where: { slug: genre.slug },
        update: { name: genre.name },
        create: genre,
        select: { id: true },
      });

      genreIds.push(savedGenre.id);
    }

    for (const tag of tags) {
      const savedTag = await transaction.tag.upsert({
        where: { slug: tag.slug },
        update: { name: tag.name },
        create: tag,
        select: { id: true },
      });

      tagIds.push(savedTag.id);
    }

    await transaction.animeGenre.deleteMany({
      where: { animeId: anime.id },
    });

    await transaction.animeGenre.createMany({
      data: genreIds.map((genreId) => ({
        animeId: anime.id,
        genreId,
      })),
      skipDuplicates: true,
    });

    await transaction.animeTag.deleteMany({
      where: { animeId: anime.id },
    });

    await transaction.animeTag.createMany({
      data: tagIds.map((tagId) => ({
        animeId: anime.id,
        tagId,
      })),
      skipDuplicates: true,
    });
  }

  return { created: existing === null };
}

export async function syncKitsuAnime(options: SyncKitsuAnimeOptions) {
  const job = await prisma.syncJob.create({
    data: {
      source: ExternalSource.KITSU,
      resource: "anime",
      status: SyncStatus.RUNNING,
      cursor: String(options.offset),
    },
  });

  let fetchedCount = 0;
  let createdCount = 0;
  let updatedCount = 0;
  let failedCount = 0;
  let nextOffset = options.offset;
  const errors: string[] = [];

  try {
    for (let page = 0; page < options.pages; page += 1) {
      const payload = await fetchKitsuAnime({
        limit: KITSU_PAGE_LIMIT,
        offset: nextOffset,
        ...(options.search ? { search: options.search } : {}),
      });
      const included = payload.included ?? [];

      if (payload.data.length === 0) break;

      fetchedCount += payload.data.length;

      for (const resource of payload.data) {
        try {
          const result = await prisma.$transaction((transaction) =>
            syncOneAnime(transaction, resource, included),
          );

          if (result.created) createdCount += 1;
          else updatedCount += 1;
        } catch (error) {
          failedCount += 1;

          if (errors.length < 5) {
            errors.push(`Kitsu ID ${resource.id}: ${errorMessage(error)}`);
          }
        }
      }

      nextOffset += payload.data.length;

      await prisma.syncJob.update({
        where: { id: job.id },
        data: {
          cursor: String(nextOffset),
          fetchedCount,
          createdCount,
          updatedCount,
          failedCount,
          ...(errors.length > 0 ? { errorMessage: errors.join("\n") } : {}),
        },
      });

      if (payload.data.length < KITSU_PAGE_LIMIT) break;
    }

    const finalStatus =
      failedCount === 0
        ? SyncStatus.SUCCESS
        : createdCount + updatedCount > 0
          ? SyncStatus.PARTIAL
          : SyncStatus.FAILED;

    return await prisma.syncJob.update({
      where: { id: job.id },
      data: {
        status: finalStatus,
        cursor: String(nextOffset),
        fetchedCount,
        createdCount,
        updatedCount,
        failedCount,
        errorMessage: errors.length > 0 ? errors.join("\n") : null,
        completedAt: new Date(),
      },
    });
  } catch (error) {
    await prisma.syncJob.update({
      where: { id: job.id },
      data: {
        status: SyncStatus.FAILED,
        cursor: String(nextOffset),
        fetchedCount,
        createdCount,
        updatedCount,
        failedCount: failedCount + 1,
        errorMessage: errorMessage(error).slice(0, 10_000),
        completedAt: new Date(),
      },
    });

    throw error;
  }
}
