import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getAnimeList } from '../services/api'

const AppContext = createContext(null)

const starterList = []

const starterUser = {
  id: 1,
  name: 'Pengguna NimeDB',
  username: 'member',
  email: '',
  avatar: 'ND',
  role: 'Member',
  joined: new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date()),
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
  const [currentUser, setCurrentUser] = useState(() => readStorage('nimedb-user-v2', null))
  const [myList, setMyList] = useState(() => readStorage('nimedb-list-v2', starterList))
  const [favorites, setFavorites] = useState(() => readStorage('nimedb-favorites-v2', []))
  const [reviews, setReviews] = useState(() => readStorage('nimedb-reviews-v2', []))
  const [threads, setThreads] = useState(() => readStorage('nimedb-threads-v2', []))
  const [campaigns, setCampaigns] = useState(() => readStorage('nimedb-campaigns-v2', []))
  const [animeData, setAnimeData] = useState([])
  const [catalogTotal, setCatalogTotal] = useState(0)
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')
  const [listIsPublic, setListIsPublic] = useState(true)
  const [toast, setToast] = useState(null)

  useEffect(() => localStorage.setItem('nimedb-list-v2', JSON.stringify(myList)), [myList])
  useEffect(() => localStorage.setItem('nimedb-favorites-v2', JSON.stringify(favorites)), [favorites])
  useEffect(() => localStorage.setItem('nimedb-reviews-v2', JSON.stringify(reviews)), [reviews])
  useEffect(() => localStorage.setItem('nimedb-threads-v2', JSON.stringify(threads)), [threads])
  useEffect(() => localStorage.setItem('nimedb-campaigns-v2', JSON.stringify(campaigns)), [campaigns])
  useEffect(() => {
    if (currentUser) localStorage.setItem('nimedb-user-v2', JSON.stringify(currentUser))
    else localStorage.removeItem('nimedb-user-v2')
  }, [currentUser])

  const loadCatalog = useCallback(async (signal) => {
    setCatalogLoading(true)
    setCatalogError('')

    try {
      const firstPage = await getAnimeList({ page: 1, limit: 50, sort: 'rating' }, { signal })
      const remainingPages = Array.from(
        { length: Math.max(0, firstPage.meta.totalPages - 1) },
        (_, index) => index + 2,
      )
      const remaining = await Promise.all(
        remainingPages.map((page) => getAnimeList({ page, limit: 50, sort: 'rating' }, { signal })),
      )
      const merged = [firstPage, ...remaining].flatMap((result) => result.data)

      setAnimeData([...new Map(merged.map((anime) => [anime.id, anime])).values()])
      setCatalogTotal(firstPage.meta.total)
    } catch (error) {
      if (error.name !== 'AbortError') {
        setCatalogError(error.message || 'Katalog anime gagal dimuat.')
      }
    } finally {
      if (!signal?.aborted) setCatalogLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadCatalog(controller.signal)
    return () => controller.abort()
  }, [loadCatalog])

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
    const username = email.split('@')[0] || 'member'
    setCurrentUser({ ...starterUser, email, username, name: username, avatar: username.slice(0, 2).toUpperCase() })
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
      animeData,
      catalogTotal,
      catalogLoading,
      catalogError,
      myList,
      favorites,
      reviews,
      threads,
      campaigns,
      listIsPublic,
      toast,
      setListIsPublic,
      reloadCatalog: () => loadCatalog(),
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
    [currentUser, animeData, catalogTotal, catalogLoading, catalogError, myList, favorites, reviews, threads, campaigns, listIsPublic, toast, loadCatalog],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp harus digunakan di dalam AppProvider')
  return context
}
