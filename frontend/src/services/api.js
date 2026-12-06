const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api').replace(/\/$/, '')

const palettes = [
  ['#082f26', '#55d69a', '#dfffe8'],
  ['#071b1d', '#198c7a', '#a9ffe9'],
  ['#18241f', '#6c9077', '#d5e6a6'],
  ['#0b1629', '#3467a5', '#b8e6ff'],
  ['#2c1610', '#c66a35', '#ffd79a'],
  ['#241833', '#9a63c7', '#ffc7e2'],
]

const statusLabels = {
  FINISHED: 'Completed',
  CURRENT: 'Ongoing',
  UPCOMING: 'Upcoming',
  TBA: 'TBA',
  UNKNOWN: 'Unknown',
}

const typeLabels = {
  TV: 'TV',
  MOVIE: 'Movie',
  OVA: 'OVA',
  ONA: 'ONA',
  SPECIAL: 'Special',
  MUSIC: 'Music',
  UNKNOWN: 'Unknown',
}

function paletteFor(value) {
  const hash = [...value].reduce((total, character) => total + character.charCodeAt(0), 0)
  return palettes[hash % palettes.length]
}

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...options.headers,
    },
  })

  let payload

  try {
    payload = await response.json()
  } catch {
    throw new ApiError('Server mengirim respons yang tidak valid.', response.status, 'INVALID_RESPONSE')
  }

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload?.error?.message || 'Permintaan ke server gagal.',
      response.status,
      payload?.error?.code,
    )
  }

  return payload
}

export function normalizeAnime(raw) {
  const genres = (raw.genres || []).map((genre) => (typeof genre === 'string' ? genre : genre.name))
  const studios = (raw.studios || []).map((entry) => ({
    ...entry,
    name: entry.name || entry.studio?.name,
  }))
  const slug = raw.slug || String(raw.id)

  return {
    ...raw,
    id: slug,
    databaseId: raw.id,
    slug,
    japaneseTitle: raw.titleJapanese || '',
    typeCode: raw.type,
    type: typeLabels[raw.type] || raw.type || 'Unknown',
    statusCode: raw.status,
    status: statusLabels[raw.status] || raw.status || 'Unknown',
    seasonCode: raw.season,
    season: raw.season ? `${raw.season.charAt(0)}${raw.season.slice(1).toLowerCase()}` : 'Unknown',
    duration: raw.durationMinutes ? `${raw.durationMinutes} min` : '—',
    studio: studios.find((studio) => studio.isMain)?.name || studios[0]?.name || 'Belum tersedia',
    studios,
    genres,
    genreDetails: raw.genres || [],
    score: raw.score ?? 0,
    rank: raw.ratingRank ?? null,
    popularity: raw.popularityRank ?? null,
    symbol: raw.title?.trim()?.charAt(0)?.toUpperCase() || 'N',
    colors: paletteFor(slug),
  }
}

export async function getAnimeList(params = {}, options = {}) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value))
    }
  })

  const suffix = searchParams.size ? `?${searchParams}` : ''
  const payload = await apiRequest(`/anime${suffix}`, { signal: options.signal })

  return {
    data: payload.data.map(normalizeAnime),
    meta: payload.meta,
  }
}

export async function getAnimeDetail(slug, options = {}) {
  const payload = await apiRequest(`/anime/${encodeURIComponent(slug)}`, {
    signal: options.signal,
  })

  return normalizeAnime(payload.data)
}
