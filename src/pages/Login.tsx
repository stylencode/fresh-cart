import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShoppingBag, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { firebaseConfigured } from '../lib/firebase'
import { friendlyAuthError } from '../lib/util'

const fieldCls =
  'w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20'

export default function Login() {
  const { signIn, signUp, signInWithGoogle, resetPassword } = useAuth()
  const toast = useToast()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (fn: () => Promise<void>) => {
    setError('')
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      const code = (e as { code?: string }).code ?? ''
      console.error('[FreshCart] auth error', code || '(no code)', e)
      setError(friendlyAuthError(code))
    } finally {
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    void run(() => (mode === 'login' ? signIn(email.trim(), password) : signUp(name.trim(), email.trim(), password)))
  }

  const forgot = () => {
    if (!email.trim()) {
      setError('Enter your email above, then tap Forgot?')
      return
    }
    void run(async () => {
      await resetPassword(email.trim())
      toast('Password reset email sent')
    })
  }

  const tabCls = (active: boolean) =>
    `rounded-xl py-2 text-xs transition-all ${
      active ? 'bg-white font-bold text-emerald-700 shadow-sm' : 'font-semibold text-slate-500 hover:text-slate-700'
    }`

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-between px-5 pb-6 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="screen-animate">
        <div className="mb-6 mt-2 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-600/25">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">FreshCart</h1>
          <p className="mt-1 max-w-[260px] text-xs text-slate-500">
            Smart grocery lists, aisle shopping, pantry tracking &amp; family sync.
          </p>
        </div>

        {!firebaseConfigured && (
          <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
            <strong>Firebase isn&apos;t configured yet.</strong> On Vercel, add the six <code>VITE_FIREBASE_*</code>{' '}
            variables under Project Settings &gt; Environment Variables, then redeploy. Locally, copy{' '}
            <code>.env.example</code> to <code>.env.local</code>, fill in your Firebase web app keys and restart the dev server.
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 rounded-2xl bg-cream-200/80 p-1">
          <button type="button" className={tabCls(mode === 'login')} onClick={() => setMode('login')}>
            Sign In
          </button>
          <button type="button" className={tabCls(mode === 'register')} onClick={() => setMode('register')}>
            Create Account
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3.5">
          {mode === 'register' && (
            <label className="block">
              <span className="mb-1 ml-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Full Name</span>
              <span className="relative block">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className={fieldCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Maya Lin" autoComplete="name" required />
              </span>
            </label>
          )}
          <label className="block">
            <span className="mb-1 ml-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Email Address</span>
            <span className="relative block">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="email" className={fieldCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </span>
          </label>
          <label className="block">
            <span className="mb-1 ml-1 mr-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Password</span>
              {mode === 'login' && (
                <button type="button" onClick={forgot} className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700">
                  Forgot?
                </button>
              )}
            </span>
            <span className="relative block">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPw ? 'text' : 'password'}
                className={`${fieldCls} pr-10`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
          >
            <span>{busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            {!busy && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-[11px]">
            <span className="bg-cream-50 px-3 font-medium text-slate-400">or</span>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void run(signInWithGoogle)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
            <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.1 7.4 24 12 24z" />
          </svg>
          Continue with Google
        </button>
      </div>

      <p className="mt-6 text-center text-[11px] text-slate-400">Your lists sync across everyone in your household.</p>
      <p className="mt-2 text-center text-[11px]">
        <Link to="/welcome" className="font-semibold text-emerald-600 hover:text-emerald-700">
          New here? See what FreshCart can do →
        </Link>
      </p>
    </div>
  )
}
