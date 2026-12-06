import Icon from './Icon'

export function Logo({ compact = false }) {
  return (
    <div className="logo" aria-label="NimeDB">
      <span className="logo-mark"><span>N</span></span>
      {!compact && <span className="logo-word">Nime<span>DB</span></span>}
    </div>
  )
}

export function PosterArt({ anime, size = 'card', className = '' }) {
  if (!anime) return <div className={`poster-art ${size} ${className}`} />
  const [dark, accent, light] = anime.colors || ['#12352a', '#58d492', '#dfffe9']
  return (
    <div
      className={`poster-art ${size} ${className}`}
      style={{ '--poster-dark': dark, '--poster-accent': accent, '--poster-light': light }}
      role="img"
      aria-label={`Poster ${anime.title}`}
    >
      {anime.posterUrl ? (
        <img className="poster-image" src={anime.posterUrl} alt={`Poster ${anime.title}`} loading="lazy" />
      ) : (
        <>
          <span className="poster-orbit orbit-one" />
          <span className="poster-orbit orbit-two" />
          <span className="poster-symbol">{anime.symbol}</span>
          <div className="poster-copy">
            <small>NimeDB</small>
            <strong>{anime.title}</strong>
            <span>{anime.japaneseTitle}</span>
          </div>
        </>
      )}
    </div>
  )
}

export function Score({ value, compact = false }) {
  const numericValue = Number(value)
  return (
    <span className={`score ${compact ? 'compact' : ''}`}>
      <Icon name="star" size={compact ? 13 : 15} fill="currentColor" />
      {Number.isFinite(numericValue) && numericValue > 0 ? numericValue.toFixed(2) : '—'}
    </span>
  )
}

export function PageState({ type = 'loading', title, description, action, onAction }) {
  return (
    <div className={`page-state ${type}`}>
      {type === 'loading' ? <span className="loading-spinner" /> : <Icon name="alert" size={28} />}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && <button className="button primary small" onClick={onAction}>{action}</button>}
    </div>
  )
}

export function Stars({ value, onChange, size = 20 }) {
  const max = 10
  if (!onChange) {
    return (
      <span className="stars-readonly" aria-label={`Rating ${value} dari 10`}>
        <Icon name="star" size={size} fill="currentColor" />
        <strong>{value}/10</strong>
      </span>
    )
  }
  return (
    <div className="rating-picker" aria-label="Pilih rating">
      {Array.from({ length: max }, (_, index) => index + 1).map((number) => (
        <button
          key={number}
          type="button"
          className={number <= value ? 'active' : ''}
          onClick={() => onChange(number)}
          aria-label={`${number} dari 10`}
        >
          <Icon name="star" size={size} fill="currentColor" />
        </button>
      ))}
      <span>{value ? `${value}/10` : 'Pilih nilai'}</span>
    </div>
  )
}

export function SectionHeader({ eyebrow, title, description, action, onAction }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && (
        <button className="text-button" type="button" onClick={onAction}>
          {action} <Icon name="chevronRight" size={17} />
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon = 'bookmark', title, description, action, onAction }) {
  return (
    <div className="empty-state">
      <span><Icon name={icon} size={28} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <button className="button primary small" onClick={onAction}>{action}</button>}
    </div>
  )
}

export function Modal({ title, children, onClose, wide = false }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Tutup modal"><Icon name="close" /></button>
        </header>
        {children}
      </section>
    </div>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="toggle-row">
      <button
        type="button"
        className={`toggle ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
      >
        <span />
      </button>
      <span>{label}</span>
    </label>
  )
}
