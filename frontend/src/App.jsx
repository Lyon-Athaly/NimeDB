import AppShell from './components/AppShell'
import { animeData } from './data/animeData'
import { useApp } from './context/AppContext'
import { useRoute } from './hooks/useRoute'
import AnimeDetailPage from './pages/AnimeDetailPage'
import AuthPage from './pages/AuthPage'
import DiscoverPage from './pages/DiscoverPage'
import ForumPage from './pages/ForumPage'
import HomePage from './pages/HomePage'
import MyListPage from './pages/MyListPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import StudioPage from './pages/StudioPage'
import ThreadPage from './pages/ThreadPage'

export default function App() {
  const { pathname, searchParams, navigate } = useRoute()
  const { threads } = useApp()

  if (pathname === '/login') return <AuthPage mode="login" navigate={navigate} />
  if (pathname === '/register') return <AuthPage mode="register" navigate={navigate} />
  if (pathname === '/forgot-password') return <AuthPage mode="forgot" navigate={navigate} />

  let page

  if (pathname === '/') page = <HomePage navigate={navigate} />
  else if (pathname === '/discover') page = <DiscoverPage navigate={navigate} searchParams={searchParams} />
  else if (pathname === '/my-list') page = <MyListPage navigate={navigate} />
  else if (pathname === '/forum') page = <ForumPage navigate={navigate} searchParams={searchParams} />
  else if (pathname === '/profile') page = <ProfilePage navigate={navigate} />
  else if (pathname === '/studio') page = <StudioPage navigate={navigate} />
  else if (pathname.startsWith('/anime/')) {
    const anime = animeData.find((item) => item.id === pathname.split('/')[2])
    page = anime ? <AnimeDetailPage anime={anime} navigate={navigate} /> : <NotFoundPage navigate={navigate} />
  } else if (pathname.startsWith('/forum/')) {
    const thread = threads.find((item) => item.id === decodeURIComponent(pathname.split('/')[2]))
    page = thread ? <ThreadPage thread={thread} navigate={navigate} /> : <NotFoundPage navigate={navigate} />
  } else page = <NotFoundPage navigate={navigate} />

  return <AppShell pathname={pathname} navigate={navigate}>{page}</AppShell>
}
