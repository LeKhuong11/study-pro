export function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Keep the current session usable when browser storage is unavailable.
  }
}

export function readTheme(): 'light' | 'dark' {
  try {
    const theme = localStorage.getItem('studypro_theme')
    if (theme === 'dark' || theme === 'light') return theme
  } catch {
    // Fall back to the device preference.
  }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function writeTheme(theme: 'light' | 'dark') {
  try {
    localStorage.setItem('studypro_theme', theme)
  } catch {
    // The selected theme still applies for this session.
  }
}
