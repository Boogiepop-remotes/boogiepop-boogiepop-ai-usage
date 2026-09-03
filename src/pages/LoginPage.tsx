import { type FormEvent, useState } from 'react'
import { useAppAuth } from '../auth/AuthGate'
import './login.css'

/**
 * Canonical Boogiepop login (same UI in every app when Auth is enabled).
 * Source of truth: this seed file — panel copies it on Save & apply.
 * Uses AuthGate's login so the same session flips signedIn → app routes.
 */
export function LoginPage() {
  const { login, busy, error } = useAppAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [localErr, setLocalErr] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLocalErr(null)
    try {
      await login(email, password)
    } catch (err) {
      setLocalErr(err instanceof Error ? err.message : String(err))
    }
  }

  const errMsg = localErr || error

  return (
    <div className="bp-login">
      <div className="bp-login__atmosphere" aria-hidden="true" />
      <form className="bp-login__panel" onSubmit={(e) => void onSubmit(e)}>
        <h1 className="bp-login__brand">
          Boogie<em>pop</em>
        </h1>
        <p className="bp-login__lead">
          Entrá con tu cuenta para continuar en el estudio.
        </p>

        <label className="bp-login__field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="username"
            placeholder="vos@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="bp-login__field">
          <span>Contraseña</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {errMsg ? <p className="bp-login__error">{errMsg}</p> : null}

        <button type="submit" className="bp-login__submit" disabled={busy}>
          {busy ? 'Entrando…' : 'Continuar'}
        </button>

        <p className="bp-login__foot">Cuenta Boogiepop · acceso seguro</p>
      </form>
    </div>
  )
}
