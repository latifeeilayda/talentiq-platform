import { useEffect, useState } from 'react'
import { CheckCircle2, RotateCcw, Send, Sparkles } from 'lucide-react'
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from 'recharts'
import api, { apiError } from '../api/client'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'

const labels = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree']

export default function AssessmentPage() {
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [retaking, setRetaking] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/assessments/questions'), api.get('/assessments/me')])
      .then(([questionsResponse, resultResponse]) => { setQuestions(questionsResponse.data); setResult(resultResponse.data) })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (Object.keys(answers).length !== questions.length) { setError('Please answer all six statements.'); return }
    setBusy(true); setError('')
    try {
      const payload = { answers: questions.map((question) => ({ category: question.category, score: answers[question.category] })) }
      const { data } = await api.post('/assessments/submit', payload)
      setResult(data); setRetaking(false); setAnswers({})
    } catch (err) { setError(apiError(err)) } finally { setBusy(false) }
  }

  if (loading) return <LoadingState label="Loading behavioral profile…" />
  const showResult = result && !retaking
  const chartData = result ? [
    { label: 'Problem solving', score: result.problemSolving },
    { label: 'Teamwork', score: result.teamwork },
    { label: 'Communication', score: result.communication },
    { label: 'Adaptability', score: result.adaptability },
    { label: 'Leadership', score: result.leadership },
    { label: 'Learning agility', score: result.learningAgility },
  ] : []

  return (
    <>
      <PageHeader eyebrow="Behavioral signals" title="Potential assessment" description="A concise self-assessment that complements experience data. Results are informative signals—not automated hiring decisions." action={showResult && <button className="btn-secondary" onClick={() => setRetaking(true)}><RotateCcw size={16} />Retake assessment</button>} />
      {error && <div className="alert-error mb-5">{error}</div>}
      {showResult ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <section className="card p-6 sm:p-8">
            <div className="flex items-center justify-between"><div><p className="card-eyebrow">Talent profile</p><h3 className="card-title">Behavioral radar</h3></div><div className="rounded-2xl bg-teal/10 px-4 py-3 text-center"><div className="text-2xl font-black text-teal-dark">{Math.round(result.overallScore)}</div><div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Overall</div></div></div>
            <div className="mt-4 h-[360px]"><ResponsiveContainer width="100%" height="100%"><RadarChart data={chartData} outerRadius="72%"><PolarGrid stroke="#dbe3ea" /><PolarAngleAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} /><Radar dataKey="score" stroke="#16a68f" fill="#35d0ba" fillOpacity={0.35} strokeWidth={2} /></RadarChart></ResponsiveContainer></div>
          </section>
          <section className="card p-6 sm:p-8">
            <p className="card-eyebrow">Score details</p><h3 className="card-title">Six dimensions</h3>
            <div className="mt-7 space-y-5">{chartData.map((item) => <div key={item.label}><div className="mb-2 flex justify-between text-sm"><span className="font-bold text-slate-700">{item.label}</span><span className="font-black text-ink">{item.score}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-teal-dark to-teal" style={{ width: `${item.score}%` }} /></div></div>)}</div>
            <div className="mt-8 rounded-2xl bg-slate-50 p-4 text-xs leading-5 text-slate-500"><Sparkles className="mr-2 inline text-gold" size={15} />Completed {new Date(result.completedAt).toLocaleDateString()}. Recruiters can use this profile as one contextual signal alongside skills and experience.</div>
          </section>
        </div>
      ) : (
        <form className="mx-auto max-w-4xl space-y-4" onSubmit={submit}>
          {questions.map((question, index) => <div className="card p-5 sm:p-6" key={question.category}><div className="flex gap-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink text-sm font-black text-teal">{index + 1}</div><div className="flex-1"><div className="text-xs font-bold uppercase tracking-widest text-teal-dark">{question.label}</div><h3 className="mt-2 text-base font-bold leading-6 text-ink">{question.prompt}</h3><div className="mt-5 grid grid-cols-5 gap-2">{labels.map((label, scoreIndex) => { const score = scoreIndex + 1; const selected = answers[question.category] === score; return <button key={label} type="button" title={label} className={`assessment-option ${selected ? 'assessment-option-active' : ''}`} onClick={() => setAnswers({ ...answers, [question.category]: score })}><span className="text-base font-black">{score}</span><span className="hidden text-[9px] sm:block">{label}</span></button> })}</div></div></div></div>)}
          <div className="flex items-center justify-between rounded-2xl bg-ink p-5 text-white"><div><div className="text-sm font-bold">{Object.keys(answers).length} of {questions.length} answered</div><div className="mt-1 text-xs text-slate-400">You can update your answers later.</div></div><button className="btn-primary" disabled={busy}><Send size={17} />{busy ? 'Calculating…' : 'See my profile'}</button></div>
        </form>
      )}
      {showResult && <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400"><CheckCircle2 className="text-teal-dark" size={14} />Assessment completed</div>}
    </>
  )
}
