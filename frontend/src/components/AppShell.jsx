import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import Icon from './Icon'
import { Logo } from './UI'

const navItems = [
  { label: 'Beranda', path: '/', icon: 'home' },
  { label: 'Jelajahi', path: '/discover', icon: 'compass' },
  { label: 'My List', path: '/my-list', icon: 'list' },
  { label: 'Forum', path: '/forum', icon: 'message' },
]

export default function AppShell({ children, pathname, navigate }) {
  const { currentUser, toast, logout } = useApp()
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    setMobileOpen(false)
    setProfileOpen(false)
  }, [pathname])

  useEffect(() => {
    const close = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/discover?search=${encodeURIComponent(trimmed)}` : '/discover')
  }

  const isActive = (path) => (path === '/' ? pathname === '/' : pathname.startsWith(path))

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand-button" onClick={() => navigate('/')}><Logo /></button>
          <nav className="desktop-nav" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <button key={item.path} className={isActive(item.path) ? 'active' : ''} onClick={() => navigate(item.path)}>
                {item.label}
              </button>
            ))}
          </nav>
          <form className="global-search" onSubmit={submitSearch}>
            <Icon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari judul anime..." aria-label="Cari anime" />
            <kbd>Enter</kbd>
          </form>
          <div className="topbar-actions">
            <button className="icon-button notification-button" aria-label="Notifikasi">
              <Icon name="bell" />
              <span />
            </button>
            {currentUser ? (
              <div className="profile-menu" ref={profileRef}>
                <button className="profile-trigger" onClick={() => setProfileOpen((open) => !open)}>
                  <span className="avatar small">{currentUser.avatar}</span>
                  <span className="profile-trigger-copy"><strong>{currentUser.username}</strong><small>{currentUser.role}</small></span>
                  <Icon name="chevronDown" size={15} />
                </button>
                {profileOpen && (
                  <div className="profile-dropdown">
                    <button onClick={() => navigate('/profile')}><Icon name="user" /> Profil Saya</button>
                    <button onClick={() => navigate('/studio')}><Icon name="megaphone" /> Studio Promosi</button>
                    <button><Icon name="settings" /> Pengaturan</button>
                    <span />
                    <button className="danger" onClick={() => { logout(); navigate('/') }}><Icon name="logout" /> Keluar</button>
                  </div>
                )}
              </div>
            ) : (
              <button className="button primary small" onClick={() => navigate('/login')}>Masuk</button>
            )}
            <button className="icon-button mobile-menu-button" onClick={() => setMobileOpen((open) => !open)} aria-label="Buka menu">
              <Icon name={mobileOpen ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="mobile-menu">
            <form className="mobile-search" onSubmit={submitSearch}>
              <Icon name="search" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari anime..." />
            </form>
            {navItems.map((item) => (
              <button key={item.path} className={isActive(item.path) ? 'active' : ''} onClick={() => navigate(item.path)}>
                <Icon name={item.icon} /> {item.label}
              </button>
            ))}
            <button onClick={() => navigate('/profile')}><Icon name="user" /> Profil</button>
          </div>
        )}
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>Temukan cerita favoritmu, kelola tontonan, dan terhubung dengan komunitas anime Indonesia.</p>
          </div>
          <div><h4>NimeDB</h4><button onClick={() => navigate('/discover')}>Jelajahi Anime</button><button onClick={() => navigate('/my-list')}>My Anime List</button><button onClick={() => navigate('/forum')}>Forum Komunitas</button></div>
          <div><h4>Informasi</h4><button>Tentang Kami</button><button>Panduan Komunitas</button><button>Kebijakan Privasi</button></div>
          <div><h4>Untuk Studio</h4><button onClick={() => navigate('/studio')}>Promosikan Anime</button><button>Partner NimeDB</button><button>Pusat Bantuan</button></div>
        </div>
        <div className="footer-bottom"><span>© 2026 NimeDB. Dibuat untuk proyek pembelajaran.</span><span>Bahasa Indonesia · UTC+7</span></div>
      </footer>

      {toast && (
        <div className={`toast ${toast.type}`} key={toast.id}>
          <span><Icon name={toast.type === 'success' ? 'check' : 'bell'} size={17} /></span>
          {toast.message}
        </div>
      )}

      <nav className="mobile-bottom-nav" aria-label="Navigasi seluler">
        {navItems.map((item) => (
          <button key={item.path} className={isActive(item.path) ? 'active' : ''} onClick={() => navigate(item.path)}>
            <Icon name={item.icon} size={20} /><span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
