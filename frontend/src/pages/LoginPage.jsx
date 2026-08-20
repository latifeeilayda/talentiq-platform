import { useState } from 'react'
import { ArrowRight, BarChart3, CheckCircle2, FileSearch, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiError } from '../api/client'
import Brand from '../components/Brand'
import { useAuth } from '../context/AuthContext'

const demoAccounts = [
  { role: 'Recruiter demo', email: 'recruiter@talentiq.dev', password: 'Recruiter123!' },
  { role: 'Candidate demo', email: 'candidate@talentiq.dev', password: 'Candidate123!' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: 'recruiter@talentiq.dev', password: 'Recruiter123!' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(form)
      navigate('/dashboard')
    } catch (err) {
      setError(apiError(err, 'Login failed.'))
    } finally {
      setBusy(false)
    }
  }

  function selectDemo(account) {
    setForm({ email: account.email, password: account.password })
    setError('')
  }

  return (
    <div className="auth-shell">
      <section className="auth-visual">
        <div className="auth-orb auth-orb-one" />
        <div className="auth-orb auth-orb-two" />
        <div className="relative z-10 flex h-full max-w-2xl flex-col justify-between p-8 lg:p-14">
          <Brand />
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/10 px-3 py-1.5 text-xs font-bold text-teal">
              <Sparkles size={14} /> Recruitment intelligence, made clear
            </div>
            <h1 className="font-display text-4xl font-black leading-[1.08] text-white lg:text-6xl">
              Find the potential<br /><span className="text-teal">behind the profile.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300">
              Parse resumes, understand fit, and move candidates through a transparent hiring journey—all in one workspace.
            </p>
            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {[['CV intelligence', FileSearch], ['Explainable matching', BarChart3], ['Role-based access', ShieldCheck]].map(([label, Icon]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <Icon className="mb-3 text-teal" size={22} />
                  <span className="text-xs font-bold text-slate-200">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">Built as a transparent HR-tech portfolio project.</p>
        </div>
      </section>
      <section className="grid min-h-screen place-items-center bg-white p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Brand /></div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-dark">Welcome back</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-ink">Sign in to TalentIQ</h2>
          <p className="mt-2 text-sm text-slate-500">Use a demo account or your candidate account.</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {demoAccounts.map((account) => (
              <button key={account.role} type="button" className="demo-account" onClick={() => selectDemo(account)}>
                <CheckCircle2 size={16} />
                <span>{account.role}</span>
              </button>
            ))}
          </div>

          <form className="mt-7 space-y-5" onSubmit={submit}>
            <label className="field-label">Email address
              <input className="field-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" />
            </label>
            <label className="field-label">Password
              <input className="field-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" />
            </label>
            {error && <div className="alert-error">{error}</div>}
            <button className="btn-primary w-full justify-center" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} />
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">
            New candidate? <Link className="font-bold text-teal-dark hover:underline" to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  )
}
