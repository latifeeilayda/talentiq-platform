import { useEffect, useState } from 'react'
import { CheckCircle2, FileText, Save, Sparkles, UploadCloud } from 'lucide-react'
import api, { apiError } from '../api/client'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'

const initial = {
  headline: '', summary: '', location: '', yearsExperience: 0,
  educationLevel: '', englishLevel: '', remotePreferred: true,
  skills: '', languages: '', certifications: '',
}

const toCsv = (items) => (items || []).join(', ')
const toArray = (value) => value.split(',').map((item) => item.trim()).filter(Boolean)

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [parseResult, setParseResult] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const { data } = await api.get('/candidates/me')
      setProfile(data)
      setForm({
        headline: data.headline || '', summary: data.summary || '', location: data.location || '',
        yearsExperience: data.yearsExperience || 0, educationLevel: data.educationLevel || '',
        englishLevel: data.englishLevel || '', remotePreferred: data.remotePreferred,
        skills: toCsv(data.skills), languages: toCsv(data.languages), certifications: toCsv(data.certifications),
      })
    } catch (err) { setError(apiError(err)) }
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true); setError(''); setMessage('')
    try {
      const payload = { ...form, yearsExperience: Number(form.yearsExperience), skills: toArray(form.skills), languages: toArray(form.languages), certifications: toArray(form.certifications) }
      const { data } = await api.put('/candidates/me', payload)
      setProfile(data); setMessage('Your talent profile has been updated.')
    } catch (err) { setError(apiError(err)) } finally { setBusy(false) }
  }

  async function upload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true); setError(''); setMessage(''); setParseResult(null)
    try {
      const body = new FormData(); body.append('file', file)
      const { data } = await api.post('/candidates/me/cv', body, { headers: { 'Content-Type': 'multipart/form-data' } })
      setParseResult(data); setMessage(data.message); await load()
    } catch (err) { setError(apiError(err)) } finally { setUploading(false); event.target.value = '' }
  }

  if (!profile && !error) return <LoadingState label="Building your talent profile…" />

  return (
    <>
      <PageHeader eyebrow="Meta profile" title="Your talent profile" description="Combine structured information, CV-derived skills, and behavioral signals into a profile recruiters can understand." />
      {error && <div className="alert-error mb-5">{error}</div>}
      {message && <div className="alert-success mb-5"><CheckCircle2 size={17} />{message}</div>}
      <div className="grid gap-6 xl:grid-cols-[.72fr_1.28fr]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-card">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-teal">Profile strength</p>
            <div className="mt-5 flex items-end gap-2"><span className="text-5xl font-black">{profile?.profileCompletion || 0}</span><span className="mb-1 text-xl text-slate-400">%</span></div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-teal transition-all" style={{ width: `${profile?.profileCompletion || 0}%` }} /></div>
            <p className="mt-4 text-xs leading-5 text-slate-400">Add a CV, skills, education, and a clear summary to improve profile completeness.</p>
          </section>
          <section className="card p-6">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-teal/10 text-teal-dark"><FileText size={20} /></div><div><h3 className="font-extrabold text-ink">CV Reader</h3><p className="mt-1 text-xs leading-5 text-slate-500">PDF, DOCX or TXT · max 10 MB</p></div></div>
            {profile?.cvUploaded && <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700"><CheckCircle2 className="mr-2 inline" size={15} />{profile.cvFileName}</div>}
            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-4 py-5 text-sm font-bold text-slate-500 transition hover:border-teal hover:bg-teal/5 hover:text-teal-dark">
              <UploadCloud size={19} />{uploading ? 'Parsing CV…' : 'Upload or replace CV'}
              <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={upload} disabled={uploading} />
            </label>
            {parseResult && <div className="mt-4 rounded-xl bg-slate-50 p-4"><div className="flex items-center gap-2 text-xs font-bold text-ink"><Sparkles size={14} className="text-gold" />Detected {parseResult.detectedSkills.length} skills</div><div className="mt-2 flex flex-wrap gap-1.5">{parseResult.detectedSkills.map((skill) => <span className="skill-chip skill-match" key={skill}>{skill}</span>)}</div></div>}
          </section>
        </div>
        <form className="card p-6 sm:p-8" onSubmit={save}>
          <div className="mb-6"><p className="card-eyebrow">Structured profile</p><h3 className="card-title">Professional information</h3></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="field-label sm:col-span-2">Professional headline<input className="field-input" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} maxLength={160} placeholder="e.g. Java Developer & IoT Security Researcher" /></label>
            <label className="field-label sm:col-span-2">About you<textarea className="field-input min-h-28 resize-y" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} maxLength={2000} placeholder="Describe your expertise, interests, and goals…" /></label>
            <label className="field-label">Location<input className="field-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Antalya" /></label>
            <label className="field-label">Years of experience<input className="field-input" type="number" min="0" max="60" value={form.yearsExperience} onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })} /></label>
            <label className="field-label">Education level<select className="field-input" value={form.educationLevel} onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}><option value="">Select level</option><option>High School</option><option>Associate Degree</option><option>Bachelor&apos;s Degree</option><option>Master&apos;s Degree</option><option>PhD</option></select></label>
            <label className="field-label">English level<select className="field-input" value={form.englishLevel} onChange={(e) => setForm({ ...form, englishLevel: e.target.value })}><option value="">Select level</option><option>Beginner</option><option>Intermediate</option><option>Upper Intermediate</option><option>Advanced</option><option>Native</option></select></label>
            <label className="field-label sm:col-span-2">Skills <span className="field-hint">comma-separated</span><textarea className="field-input min-h-20" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="java, spring boot, react, docker" /></label>
            <label className="field-label">Languages <span className="field-hint">comma-separated</span><input className="field-input" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} placeholder="Turkish, English" /></label>
            <label className="field-label">Certifications <span className="field-hint">comma-separated</span><input className="field-input" value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} /></label>
            <label className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700"><input type="checkbox" className="h-4 w-4 accent-teal-dark" checked={form.remotePreferred} onChange={(e) => setForm({ ...form, remotePreferred: e.target.checked })} />I am open to remote opportunities</label>
          </div>
          <div className="mt-7 flex justify-end"><button className="btn-primary" disabled={busy}><Save size={17} />{busy ? 'Saving…' : 'Save profile'}</button></div>
        </form>
      </div>
    </>
  )
}
