import { useEffect, useState } from 'react'

type ThemeChoice = 'light' | 'dark'

const STORAGE_KEY = 'boogiepop-ai-usage:theme'

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function readStoredTheme(): ThemeChoice | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  )
}

/**
 * Switch claro/oscuro con íconos de sol/luna, fijo abajo a la izquierda de la pantalla — no en la
 * navbar, para que quede accesible sin importar el scroll de la página. `ToggleGroup` de `src/ui`
 * solo admite `label` de texto, así que este control es propio (mismo criterio que
 * `PaymentMethodPicker` en streaming-landing).
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeChoice>(() => readStoredTheme() ?? (systemPrefersDark() ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const handleChange = (value: ThemeChoice) => {
    setTheme(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // localStorage puede no estar disponible (modo privado) — el toggle sigue andando en memoria.
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="fixed bottom-4 left-4 z-50 flex gap-1 rounded-full border border-bp-border bg-bp-muted-bg p-1 shadow-lg"
    >
      <button
        type="button"
        role="radio"
        aria-checked={theme === 'light'}
        aria-label="Tema claro"
        onClick={() => handleChange('light')}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
          theme === 'light' ? 'bg-bp-primary bp-nav-tab-active' : 'text-bp-muted hover:text-bp-body'
        }`}
      >
        <SunIcon />
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={theme === 'dark'}
        aria-label="Tema oscuro"
        onClick={() => handleChange('dark')}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
          theme === 'dark' ? 'bg-bp-primary bp-nav-tab-active' : 'text-bp-muted hover:text-bp-body'
        }`}
      >
        <MoonIcon />
      </button>
    </div>
  )
}
