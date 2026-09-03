import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '../layout/AppLayout'
import { UsageDataProvider } from '../data/UsageDataContext'
import { ResumenPage } from '../pages/ResumenPage'
import { DetallePage } from '../pages/DetallePage'
import { AuthGate } from '../auth/AuthGate'

/**
 * Rutas relativas cuando el Shell se monta bajo `/hub/react-remote/*` en el host
 * (`Routes` descendiente). Rutas desde la raíz cuando corre solo con `BrowserRouter`.
 *
 * `UsageDataProvider` vive acá (no en `App.tsx`) porque el entrypoint de Module Federation
 * (`RemoteShell.tsx`) renderiza `AppRoutes` directamente, sin pasar por `App.tsx`.
 */
export function AppRoutes() {
  return (
    <UsageDataProvider>
      <AuthGate>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<ResumenPage />} />
          <Route path="detalle" element={<DetallePage />} />
          <Route path="*" element={<ResumenPage />} />
        </Route>
      </Routes>
    </AuthGate>
    </UsageDataProvider>
  )
}
