export default function MatchScore({ score, size = 'md' }) {
  const color = score >= 80 ? '#16a685' : score >= 60 ? '#f0a43d' : '#ec6d7a'
  const px = size === 'lg' ? 84 : 52
  return (
    <div className="match-ring" style={{ width: px, height: px, background: `conic-gradient(${color} ${score * 3.6}deg, #e8edf2 0deg)` }}>
      <div className="match-ring-inner" style={{ width: px - 10, height: px - 10 }}>
        <span className={size === 'lg' ? 'text-lg font-black' : 'text-xs font-extrabold'}>{Math.round(score)}%</span>
      </div>
    </div>
  )
}
