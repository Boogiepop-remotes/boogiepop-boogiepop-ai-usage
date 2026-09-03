import { NavLink } from 'react-router-dom'
import { useAppAuth } from '../auth/AuthGate'
import { Button, Text } from '../ui'

const TABS = [
  { to: '/', label: 'Resumen' },
  { to: '/detalle', label: 'Detalle' },
]

const SNOWFLAKE_EMAIL = String(import.meta.env.VITE_SNOWFLAKE_EMAIL || '').trim()

/** Navbar: tabs a las dos pantallas a la izquierda, email de sesión + cerrar sesión a la derecha. */
export function NavTabs() {
  const { enabled, snapshot, busy, logout } = useAppAuth()
  // Host-bridge sessions (embedded in the hub) are logged out from the hub shell, not here —
  // logoutStandalone() only clears a local token this session never had.
  const canLogout = enabled && snapshot.source === 'token+me'

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-bp-border pb-2">
      <div className="flex gap-2">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              `rounded-t-[0.375rem] px-3 py-1.5 text-sm font-medium ${
                isActive ? 'bg-bp-primary bp-nav-tab-active' : 'text-bp-muted hover:text-bp-body'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
      <div className="flex items-center gap-3">
        {SNOWFLAKE_EMAIL ? (
          <Text muted className="text-sm">
            {SNOWFLAKE_EMAIL}
          </Text>
        ) : null}
        {canLogout ? (
          <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => void logout()}>
            Cerrar sesión
          </Button>
        ) : null}
      </div>
    </nav>
  )
}
