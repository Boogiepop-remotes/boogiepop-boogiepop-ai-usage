import { NavLink } from 'react-router-dom'
import { Text } from '../ui'

const TABS = [
  { to: '/', label: 'Resumen' },
  { to: '/detalle', label: 'Detalle' },
]

const SNOWFLAKE_EMAIL = String(import.meta.env.VITE_SNOWFLAKE_EMAIL || '').trim()

/** Navbar: tabs a las dos pantallas a la izquierda, email de sesión a la derecha. */
export function NavTabs() {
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
      {SNOWFLAKE_EMAIL ? (
        <Text muted className="text-sm">
          {SNOWFLAKE_EMAIL}
        </Text>
      ) : null}
    </nav>
  )
}
