import { createContext, useContext, useEffect, useState } from 'react'

const THEME_STORAGE_KEY = 'fintelyx_theme_v1'
const DENSITY_STORAGE_KEY = 'fintelyx_density_v1'
const DATE_FORMAT_STORAGE_KEY = 'fintelyx_date_format_v1'

const ThemeContext = createContext(null)

function readPref(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readPref(THEME_STORAGE_KEY, 'light'))
  const [density, setDensity] = useState(() => readPref(DENSITY_STORAGE_KEY, 'comfortable'))
  const [dateFormat, setDateFormat] = useState(() => readPref(DATE_FORMAT_STORAGE_KEY, 'medium'))

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.density = density
    try {
      window.localStorage.setItem(DENSITY_STORAGE_KEY, density)
    } catch {
      // ignore storage errors
    }
  }, [density])

  useEffect(() => {
    try {
      window.localStorage.setItem(DATE_FORMAT_STORAGE_KEY, dateFormat)
    } catch {
      // ignore storage errors
    }
  }, [dateFormat])

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        isDark: theme === 'dark',
        density,
        setDensity,
        dateFormat,
        setDateFormat,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return ctx
}
