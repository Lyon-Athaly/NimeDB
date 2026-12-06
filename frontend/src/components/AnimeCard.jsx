import { useApp } from '../context/AppContext'
import Icon from './Icon'
import { PosterArt, Score } from './UI'

export default function AnimeCard({ anime, navigate, rank, wide = false }) {
  const { myList, favorites, addToList, toggleFavorite } = useApp()
  const listItem = myList.find((item) => item.animeId === anime.id)
  const isFavorite = favorites.includes(anime.id)

  return (
    <article className={`anime-card ${wide ? 'wide' : ''}`}>
      <button className="poster-button" type="button" onClick={() => navigate(`/anime/${anime.slug}`)} aria-label={`Buka ${anime.title}`}>
        <PosterArt anime={anime} />
        {rank && <span className="rank-badge">#{rank}</span>}
        <span className="card-score"><Score value={anime.score} compact /></span>
      </button>
      <div className="anime-card-body">
        <div className="anime-card-title-row">
          <button className="title-link" onClick={() => navigate(`/anime/${anime.slug}`)}>{anime.title}</button>
          <button
            className={`heart-button ${isFavorite ? 'active' : ''}`}
            type="button"
            onClick={() => toggleFavorite(anime.id)}
            aria-label={isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
          >
            <Icon name="heart" size={18} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        <p>{anime.type} · {anime.year || '—'} · {anime.episodes || '?'} eps</p>
        <div className="genre-line">
          {anime.genres.slice(0, 2).map((genre) => <span key={genre}>{genre}</span>)}
        </div>
        {wide && <p className="card-synopsis">{anime.synopsis}</p>}
        <button
          type="button"
          className={`card-list-button ${listItem ? 'added' : ''}`}
          onClick={() => !listItem && addToList(anime.id)}
        >
          <Icon name={listItem ? 'check' : 'plus'} size={16} />
          {listItem ? listItem.status : 'Tambah ke List'}
        </button>
      </div>
    </article>
  )
}
