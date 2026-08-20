export default function LoadingState({ label = 'Loading intelligence…' }) {
  return (
    <div className="grid min-h-[320px] place-items-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal" />
        <p className="text-sm font-semibold text-slate-500">{label}</p>
      </div>
    </div>
  )
}
