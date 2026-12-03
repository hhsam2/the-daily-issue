import { useEffect, useState } from 'react'

export function useRoute() {
  const get = () => (window.location.hash.replace(/^#\/?/, '') || 'front').split('/')
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const go = (path) => { window.location.hash = '/' + path }
