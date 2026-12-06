'use client'

import { useCallback, useEffect, useState } from 'react'

const THEME_STORAGE_KEY = 'clinora-theme'

type Theme = 'light' | 'dark'

function getSavedTheme(): Theme {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function usePersistentTheme() {
  const [darkMode, setDarkMode] = useState(false)
  const [themeLoaded, setThemeLoaded] = useState(false)

  useEffect(() => {
    setDarkMode(getSavedTheme() === 'dark')
    setThemeLoaded(true)
  }, [])

  useEffect(() => {
    if (!themeLoaded) return

    const theme: Theme = darkMode ? 'dark' : 'light'
    document.documentElement.classList.toggle('clinical-dark', darkMode)
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [darkMode, themeLoaded])

  useEffect(() => {
    const syncTheme = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && (event.newValue === 'dark' || event.newValue === 'light')) {
        setDarkMode(event.newValue === 'dark')
      }
    }

    window.addEventListener('storage', syncTheme)
    return () => window.removeEventListener('storage', syncTheme)
  }, [])

  const toggleDarkMode = useCallback(() => {
    setDarkMode((current) => !current)
  }, [])

  return { darkMode, toggleDarkMode }
}
