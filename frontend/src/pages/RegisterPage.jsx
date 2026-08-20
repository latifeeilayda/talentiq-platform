import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiError } from '../api/client'
import Brand from '../components/Brand'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register(form)
      navigate('/profile')
    } catch (err) {
      setError(apiError(err, 'Registration failed.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200 bg-ink px-6 py-5"><div className="mx-auto flex max-w-6xl items-center justify-between"><Brand /><Link className="flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-white" to="/login"><ArrowLeft size={17} /> Back to sign in</Link></div></header>
      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[.9fr_1.1fr] lg:py-20">
        <div className="pt-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal/10 px-3 py-1.5 text-xs font-bold text-teal-dark"><Sparkles size={14} /> Candidate experience</div>
          <h1 className="mt-6 font-display text-4xl font-black tracking-tight text-ink sm:text-5xl">Turn your experience into a talent profile.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">Upload your CV, verify extracted skills, discover relevant roles, and understand every match score.</p>
          <div className="mt-8 space-y-4">
            {['Build a structured candidate profile', 'Receive explainable job match scores', 'Track every application stage'].map((item) => <div key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-700"><CheckCircle2 className="text-teal-dark" size={20} />{item}</div>)}
          </div>
        </div>
        <div className="card p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-dark">Create profile</p>
          <h2 className="mt-2 text-2xl font-black text-ink">Candidate registration</h2>
          <form className="mt-7 space-y-5" onSubmit={submit}>
            <label className="field-label">Full name
              <input className="field-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} minLength={2} maxLength={120} required autoComplete="name" placeholder="Your full name" />
            </label>
            <label className="field-label">Email address
              <input className="field-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" placeholder="you@example.com" />
            </label>
            <label className="field-label">Password
              <input className="field-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required autoComplete="new-password" placeholder="At least 8 characters" />
            </label>
            {error && <div className="alert-error">{error}</div>}
            <button className="btn-primary w-full justify-center" disabled={busy}>{busy ? 'Creating profile…' : 'Create candidate profile'} <ArrowRight size={18} /></button>
          </form>
          <p className="mt-5 text-xs leading-5 text-slate-400">Recruiter accounts are provisioned by the organization. Public registration creates a candidate account only.</p>
        </div>
      </main>
    </div>
  )
}
