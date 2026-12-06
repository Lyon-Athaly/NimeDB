import { env } from "../../config/env.js";
import { AppError } from "../../middlewares/error.middleware.js";
import type {
  KitsuAnimeCollectionResponse,
  KitsuListAnimeParams,
} from "./kitsu.types.js";

const JSON_API_MEDIA_TYPE = "application/vnd.api+json";

function isAnimeCollection(value: unknown): value is KitsuAnimeCollectionResponse {
  if (!value || typeof value !== "object") return false;

  const data = Reflect.get(value, "data");
  return Array.isArray(data);
}

export async function fetchKitsuAnime(
  params: KitsuListAnimeParams,
): Promise<KitsuAnimeCollectionResponse> {
  const url = new URL(`${env.kitsuApiUrl}/anime`);
  url.searchParams.set("page[limit]", String(params.limit));
  url.searchParams.set("page[offset]", String(params.offset));
  url.searchParams.set("include", "categories");
  url.searchParams.set("sort", "id");

  if (params.search) {
    url.searchParams.set("filter[text]", params.search);
  }

  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        Accept: JSON_API_MEDIA_TYPE,
        "Content-Type": JSON_API_MEDIA_TYPE,
        "User-Agent": "NimeDB/1.0 (academic project)",
      },
      signal: AbortSignal.timeout(env.kitsuTimeoutMs),
    });
  } catch (error) {
    throw new AppError(
      502,
      "KITSU_UNREACHABLE",
      "Kitsu API tidak dapat dihubungi.",
      error instanceof Error ? error.message : undefined,
    );
  }

  if (!response.ok) {
    const responseBody = (await response.text()).slice(0, 500);

    throw new AppError(
      502,
      "KITSU_REQUEST_FAILED",
      `Kitsu API mengembalikan HTTP ${response.status}.`,
      responseBody || undefined,
    );
  }

  const payload: unknown = await response.json();

  if (!isAnimeCollection(payload)) {
    throw new AppError(
      502,
      "INVALID_KITSU_RESPONSE",
      "Format respons Kitsu API tidak sesuai.",
    );
  }

  return payload;
}
