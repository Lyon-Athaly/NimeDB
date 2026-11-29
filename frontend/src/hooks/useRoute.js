import { useCallback, useEffect, useState } from 'react'

const currentLocation = () => `${window.location.pathname}${window.location.search}`

export function useRoute() {
  const [location, setLocation] = useState(currentLocation)

  useEffect(() => {
    const handlePopState = () => setLocation(currentLocation())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    if (options.replace) window.history.replaceState({}, '', to)
    else window.history.pushState({}, '', to)
    window.scrollTo({ top: 0, behavior: options.instant ? 'auto' : 'smooth' })
    setLocation(currentLocation())
  }, [])

  const url = new URL(location, window.location.origin)

  return {
    location,
    pathname: url.pathname,
    searchParams: url.searchParams,
    navigate,
  }
}
