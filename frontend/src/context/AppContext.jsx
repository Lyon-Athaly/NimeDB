import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { initialReviews, initialThreads, producers } from '../data/animeData'

const AppContext = createContext(null)

const starterList = [
  { animeId: 'astral-bloom', status: 'Watching', progress: 8, score: 9, addedAt: '2026-11-18' },
  { animeId: 'after-rain-cafe', status: 'Completed', progress: 12, score: 9, addedAt: '2026-10-04' },
  { animeId: 'silent-frequency', status: 'Watching', progress: 6, score: 8, addedAt: '2026-11-09' },
  { animeId: 'garden-of-machines', status: 'Plan to Watch', progress: 0, score: 0, addedAt: '2026-11-25' },
]

const starterUser = {
  id: 1,
  name: 'Sandfreni Az',
  username: 'FreniAz',
  email: 'demo@nimedb.id',
  avatar: 'FA',
  role: 'Member',
  joined: 'November 2026',
  bio: 'Menjelajahi cerita baru, satu episode dalam satu waktu.',
}

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readStorage('nimedb-user', starterUser))
  const [myList, setMyList] = useState(() => readStorage('nimedb-list', starterList))
  const [favorites, setFavorites] = useState(() => readStorage('nimedb-favorites', ['astral-bloom', 'after-rain-cafe']))
  const [reviews, setReviews] = useState(() => readStorage('nimedb-reviews', initialReviews))
  const [threads, setThreads] = useState(() => readStorage('nimedb-threads', initialThreads))
  const [campaigns, setCampaigns] = useState(producers)
  const [listIsPublic, setListIsPublic] = useState(true)
  const [toast, setToast] = useState(null)

  useEffect(() => localStorage.setItem('nimedb-list', JSON.stringify(myList)), [myList])
  useEffect(() => localStorage.setItem('nimedb-favorites', JSON.stringify(favorites)), [favorites])
  useEffect(() => localStorage.setItem('nimedb-reviews', JSON.stringify(reviews)), [reviews])
  useEffect(() => localStorage.setItem('nimedb-threads', JSON.stringify(threads)), [threads])
  useEffect(() => {
    if (currentUser) localStorage.setItem('nimedb-user', JSON.stringify(currentUser))
    else localStorage.removeItem('nimedb-user')
  }, [currentUser])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const notify = (message, type = 'success') => setToast({ message, type, id: Date.now() })

  const addToList = (animeId, status = 'Plan to Watch') => {
    setMyList((items) => {
      if (items.some((item) => item.animeId === animeId)) return items
      return [{ animeId, status, progress: 0, score: 0, addedAt: new Date().toISOString().slice(0, 10) }, ...items]
    })
    notify('Anime ditambahkan ke My List')
  }

  const updateListItem = (animeId, updates) => {
    setMyList((items) => items.map((item) => (item.animeId === animeId ? { ...item, ...updates } : item)))
    notify('Perubahan list berhasil disimpan')
  }

  const removeFromList = (animeId) => {
    setMyList((items) => items.filter((item) => item.animeId !== animeId))
    notify('Anime dihapus dari My List', 'neutral')
  }

  const toggleFavorite = (animeId) => {
    const isFavorite = favorites.includes(animeId)
    setFavorites((items) => (isFavorite ? items.filter((id) => id !== animeId) : [...items, animeId]))
    notify(isFavorite ? 'Dihapus dari favorit' : 'Ditambahkan ke favorit')
  }

  const addReview = (animeId, rating, text) => {
    setReviews((items) => [
      {
        id: Date.now(),
        animeId,
        user: currentUser?.username || 'Guest',
        avatar: currentUser?.avatar || 'GU',
        rating,
        date: 'baru saja',
        text,
        likes: 0,
        edited: false,
        mine: true,
      },
      ...items,
    ])
    notify('Review berhasil dipublikasikan')
  }

  const updateReview = (id, text, rating) => {
    setReviews((items) => items.map((review) => (review.id === id ? { ...review, text, rating, edited: true } : review)))
    notify('Review berhasil diperbarui')
  }

  const deleteReview = (id) => {
    setReviews((items) => items.filter((review) => review.id !== id))
    notify('Review berhasil dihapus', 'neutral')
  }

  const addThread = ({ animeId, title, category, text }) => {
    const id = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now()}`
    const thread = {
      id,
      animeId: animeId || null,
      title,
      category,
      author: currentUser?.username || 'Guest',
      avatar: currentUser?.avatar || 'GU',
      replies: 0,
      views: 1,
      lastActive: 'baru saja',
      excerpt: text.slice(0, 120),
      posts: [
        {
          id: Date.now(),
          user: currentUser?.username || 'Guest',
          avatar: currentUser?.avatar || 'GU',
          date: 'baru saja',
          text,
          mine: true,
        },
      ],
    }
    setThreads((items) => [thread, ...items])
    notify('Thread baru berhasil dibuat')
    return id
  }

  const addReply = (threadId, text) => {
    setThreads((items) =>
      items.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              replies: thread.replies + 1,
              lastActive: 'baru saja',
              posts: [
                ...(thread.posts || []),
                {
                  id: Date.now(),
                  user: currentUser?.username || 'Guest',
                  avatar: currentUser?.avatar || 'GU',
                  date: 'baru saja',
                  text,
                  mine: true,
                },
              ],
            }
          : thread,
      ),
    )
    notify('Balasan berhasil dikirim')
  }

  const editPost = (threadId, postId, text) => {
    setThreads((items) =>
      items.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              posts: thread.posts.map((post) => (post.id === postId ? { ...post, text, edited: true } : post)),
            }
          : thread,
      ),
    )
    notify('Postingan berhasil diperbarui')
  }

  const deletePost = (threadId, postId) => {
    setThreads((items) =>
      items.map((thread) =>
        thread.id === threadId
          ? { ...thread, posts: thread.posts.filter((post) => post.id !== postId) }
          : thread,
      ),
    )
    notify('Postingan berhasil dihapus', 'neutral')
  }

  const createCampaign = (title) => {
    setCampaigns((items) => [
      { title, status: 'Menunggu Review', impressions: '0', clicks: '0', ctr: '0%' },
      ...items,
    ])
    notify('Kampanye promosi berhasil diajukan')
  }

  const login = ({ email }) => {
    setCurrentUser({ ...starterUser, email })
    notify('Selamat datang kembali di NimeDB')
  }

  const register = ({ name, username, email }) => {
    const initials = name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    setCurrentUser({ ...starterUser, name, username, email, avatar: initials })
    notify('Akun berhasil dibuat')
  }

  const logout = () => {
    setCurrentUser(null)
    notify('Anda telah keluar dari akun', 'neutral')
  }

  const value = useMemo(
    () => ({
      currentUser,
      myList,
      favorites,
      reviews,
      threads,
      campaigns,
      listIsPublic,
      toast,
      setListIsPublic,
      notify,
      addToList,
      updateListItem,
      removeFromList,
      toggleFavorite,
      addReview,
      updateReview,
      deleteReview,
      addThread,
      addReply,
      editPost,
      deletePost,
      createCampaign,
      login,
      register,
      logout,
    }),
    [currentUser, myList, favorites, reviews, threads, campaigns, listIsPublic, toast],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp harus digunakan di dalam AppProvider')
  return context
}
