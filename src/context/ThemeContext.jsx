import { createContext, useContext, useEffect, useState } from 'react'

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
  const [density, setDensity] = useState(() => readPref(DENSITY_STORAGE_KEY, 'comfortable'))
  const [dateFormat, setDateFormat] = useState(() => readPref(DATE_FORMAT_STORAGE_KEY, 'medium'))

  // Ensure light theme is always active
  useEffect(() => {
    document.documentElement.classList.remove('dark')
    try {
      window.localStorage.removeItem('fintelyx_theme_v1')
    } catch {
      // ignore storage errors
    }
  }, [])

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

  return (
    <ThemeContext.Provider
      value={{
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
