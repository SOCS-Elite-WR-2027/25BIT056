import { useEffect, useState, useCallback } from 'react'

export function useRouter() {
  const [path, setPath] = useState(() => window.location.pathname || '/')

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname || '/')
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    const [pathname, hash] = to.split('#')
    const targetPath = pathname || '/'

    if (options.replace) {
      window.history.replaceState({}, '', targetPath + (hash ? `#${hash}` : ''))
    } else {
      window.history.pushState({}, '', targetPath + (hash ? `#${hash}` : ''))
    }
    setPath(targetPath)

    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 60)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  return { path, navigate }
}
