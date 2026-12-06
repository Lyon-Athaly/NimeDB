import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimeSeason,
  AnimeStatus,
  AnimeType,
} from "../../../generated/prisma/enums.js";
import { extractGenres, extractTags, mapKitsuAnime } from "./kitsu.mapper.js";
import type {
  KitsuAnimeResource,
  KitsuIncludedResource,
} from "./kitsu.types.js";

const resource: KitsuAnimeResource = {
  id: "1",
  type: "anime",
  links: { self: "https://kitsu.io/api/edge/anime/1" },
  attributes: {
    slug: "cowboy-bebop",
    canonicalTitle: "Cowboy Bebop",
    titles: {
      en: "Cowboy Bebop",
      en_jp: "Cowboy Bebop",
      ja_jp: "カウボーイビバップ",
    },
    averageRating: "82.28",
    startDate: "1998-04-03",
    endDate: "1999-04-24",
    subtype: "TV",
    status: "finished",
    episodeCount: 26,
    episodeLength: 25,
    ageRating: "R",
    nsfw: false,
    popularityRank: 44,
    ratingRank: 210,
    posterImage: { original: "https://example.test/poster.jpg" },
  },
  relationships: {
    categories: {
      data: [
        { id: "150", type: "categories" },
        { id: "51", type: "categories" },
      ],
    },
  },
};

const included: KitsuIncludedResource[] = [
  {
    id: "150",
    type: "categories",
    attributes: { title: "Action", slug: "action" },
  },
  {
    id: "51",
    type: "categories",
    attributes: { title: "Space", slug: "space" },
  },
];

test("mapKitsuAnime menormalisasi data katalog", () => {
  const anime = mapKitsuAnime(resource);

  assert.equal(anime.slug, "cowboy-bebop");
  assert.equal(anime.titleJapanese, "カウボーイビバップ");
  assert.equal(anime.type, AnimeType.TV);
  assert.equal(anime.status, AnimeStatus.FINISHED);
  assert.equal(anime.season, AnimeSeason.SPRING);
  assert.equal(anime.seasonYear, 1998);
  assert.equal(anime.averageScore, 8.23);
  assert.equal(anime.episodes, 26);
});

test("kategori utama menjadi genre dan kategori tematik menjadi tag", () => {
  assert.deepEqual(extractGenres(resource, included), [
    { name: "Action", slug: "action" },
  ]);
  assert.deepEqual(extractTags(resource, included), [
    { name: "Space", slug: "space" },
  ]);
});
