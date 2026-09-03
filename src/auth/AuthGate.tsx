import {
  createContext,
  useContext,
  type ReactNode,
} from 'react'
import {
  ANONYMOUS_SESSION,
  type BoogiepopSessionSnapshot,
  type TokenStorageKind,
} from '@boogiepop/auth-sdk'
import { useBoogiepopAuth } from '@boogiepop/auth-sdk/react'
import { LoginPage } from '../pages/LoginPage'

const AUTH_ENABLED = String(import.meta.env.VITE_AUTH_ENABLED || '') === '1'
const BOOGIEPOP_API =
  String(import.meta.env.VITE_BOOGIEPOP_API_URL || '').replace(/\/+$/, '') ||
  undefined
const TOKEN_STORAGE: TokenStorageKind =
  String(import.meta.env.VITE_AUTH_TOKEN_STORAGE || 'localStorage') ===
  'sessionStorage'
    ? 'sessionStorage'
    : 'localStorage'

export type AppAuthValue = {
  /** True when VITE_AUTH_ENABLED=1 — SDK session + /me are active. */
  enabled: boolean
  snapshot: BoogiepopSessionSnapshot
  isHydrating: boolean
  busy: boolean
  error: string | null
  /** Standalone login; must use AuthGate's hook so session updates and the app mounts. */
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  reload: () => void
}

const AppAuthContext = createContext<AppAuthValue>({
  enabled: false,
  snapshot: ANONYMOUS_SESSION,
  isHydrating: false,
  busy: false,
  error: null,
  login: async () => {
    throw new Error('Auth is disabled for this app')
  },
  logout: async () => {},
  reload: () => {},
})

/**
 * Session from boogiepop-auth-sdk (login → token → GET /api/auth/me).
 * Use only under AuthGate. When auth is off, returns anonymous / enabled:false.
 */
export function useAppAuth(): AppAuthValue {
  return useContext(AppAuthContext)
}

/**
 * When VITE_AUTH_ENABLED=1:
 * - Activates boogiepop-auth-sdk (login + session).
 * - After login, SDK calls /api/auth/me and fills snapshot.user / roles / abilities.
 * - Unauthenticated visitors see LoginPage; successful login re-renders children (app routes).
 *
 * Host-bridge sessions (hub) skip the login form but still expose /me data via the SDK.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { snapshot, isHydrating, enabled, busy, error, login, logout, reload } =
    useBoogiepopAuth({
      enabled: AUTH_ENABLED,
      apiBaseUrl: BOOGIEPOP_API,
      tokenStorageKind: TOKEN_STORAGE,
    })

  const value: AppAuthValue = {
    enabled: AUTH_ENABLED,
    snapshot: AUTH_ENABLED ? snapshot : ANONYMOUS_SESSION,
    isHydrating: AUTH_ENABLED ? isHydrating : false,
    busy: AUTH_ENABLED ? busy : false,
    error: AUTH_ENABLED ? error : null,
    login,
    logout,
    reload,
  }

  if (!AUTH_ENABLED) {
    return (
      <AppAuthContext.Provider value={value}>{children}</AppAuthContext.Provider>
    )
  }

  if (isHydrating) {
    return (
      <AppAuthContext.Provider value={value}>
        <div className="bp-login">
          <div className="bp-login__atmosphere" aria-hidden="true" />
          <p className="bp-login__lead" style={{ position: 'relative', zIndex: 1 }}>
            Comprobando sesión…
          </p>
        </div>
      </AppAuthContext.Provider>
    )
  }

  const signedIn = snapshot.source === 'host-bridge' || Boolean(snapshot.token)

  return (
    <AppAuthContext.Provider value={value}>
      {signedIn ? children : enabled ? <LoginPage /> : children}
    </AppAuthContext.Provider>
  )
}
