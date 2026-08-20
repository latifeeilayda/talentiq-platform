export default function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal font-black text-ink shadow-glow">T</div>
      {!compact && (
        <div>
          <div className="text-lg font-extrabold tracking-tight text-white">Talent<span className="text-teal">IQ</span></div>
          <div className="text-[10px] font-semibold uppercase tracking-[.22em] text-slate-400">People intelligence</div>
        </div>
      )}
    </div>
  )
}
