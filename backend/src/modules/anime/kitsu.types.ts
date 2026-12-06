export interface KitsuIdentifier {
  id: string;
  type: string;
}

export interface KitsuRelationship {
  data?: KitsuIdentifier | KitsuIdentifier[] | null;
}

export interface KitsuImageSet {
  tiny?: string | null;
  small?: string | null;
  medium?: string | null;
  large?: string | null;
  original?: string | null;
}

export interface KitsuAnimeAttributes {
  slug?: string | null;
  synopsis?: string | null;
  description?: string | null;
  canonicalTitle?: string | null;
  titles?: {
    en?: string | null;
    en_jp?: string | null;
    ja_jp?: string | null;
  } | null;
  averageRating?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  subtype?: string | null;
  showType?: string | null;
  status?: string | null;
  episodeCount?: number | null;
  episodeLength?: number | null;
  ageRating?: string | null;
  nsfw?: boolean | null;
  popularityRank?: number | null;
  ratingRank?: number | null;
  posterImage?: KitsuImageSet | null;
  coverImage?: KitsuImageSet | null;
}

export interface KitsuAnimeResource extends KitsuIdentifier {
  type: "anime";
  attributes: KitsuAnimeAttributes;
  relationships?: Record<string, KitsuRelationship>;
  links?: {
    self?: string;
  };
}

export interface KitsuIncludedResource extends KitsuIdentifier {
  attributes?: Record<string, unknown>;
}

export interface KitsuAnimeCollectionResponse {
  data: KitsuAnimeResource[];
  included?: KitsuIncludedResource[];
  meta?: {
    count?: number;
  };
  links?: Record<string, string | null>;
}

export interface KitsuListAnimeParams {
  limit: number;
  offset: number;
  search?: string;
}
