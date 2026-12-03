import { P } from './Icon.jsx'
import { shade } from './Reporter.jsx'

const COLORS = {
  packed: { main: '#2E5A8A', ribbon: '#D9A53A' },
  firstfix: { main: '#2E7D4F', ribbon: '#B5452F' },
  byline: { main: '#B3261E', ribbon: '#2E3E63' },
  sharp: { main: '#6B4FA0', ribbon: '#D9A53A' },
  streak3: { main: '#D9822B', ribbon: '#B3261E' },
}

// Scalloped rosette edge
function rosette(cx, cy, r, bumps = 18, depth = 3.2) {
  let d = ''
  for (let i = 0; i <= bumps * 2; i++) {
    const a = (Math.PI * i) / bumps - Math.PI / 2
    const rr = i % 2 === 0 ? r + depth : r - depth * 0.2
    const x = cx + rr * Math.cos(a)
    const y = cy + rr * Math.sin(a)
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  return d + 'Z'
}

/** A medal-style badge: ribbon tails, scalloped rosette, stitched ring, icon, shine. */
export default function BadgeMedal({ badge, earned, size = 72 }) {
  const c = earned ? COLORS[badge.id] || COLORS.byline : { main: '#D6D2C8', ribbon: '#C4BFB3' }
  const iconColor = earned ? '#fff' : '#A49F94'
  return (
    <svg viewBox="0 0 80 96" width={size} height={size * 1.2} aria-hidden="true">
      {/* ribbon tails */}
      <path d="M26 52l-10 38 11-6 7 10 8-38z" fill={c.ribbon} />
      <path d="M54 52l10 38-11-6-7 10-8-38z" fill={shade(c.ribbon, -0.15)} />
      {/* rosette */}
      <path d={rosette(40, 40, 33)} fill={shade(c.main, -0.18)} />
      <circle cx="40" cy="40" r="28" fill={c.main} />
      <circle cx="40" cy="40" r="24.5" fill="none" stroke={earned ? 'rgba(255,255,255,.55)' : '#BDB8AC'} strokeWidth="1.3" strokeDasharray="3 2.4" />
      {/* icon */}
      <g transform="translate(26 26) scale(1.17)">
        <path d={P[badge.icon]} fill="none" stroke={iconColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* shine */}
      {earned && <path d="M20 30a22 22 0 0 1 20-14" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".35" fill="none" />}
      {/* lock for badges not earned yet */}
      {!earned && (
        <g transform="translate(52 52)">
          <circle r="9" fill="#fff" stroke="#C9C4B8" strokeWidth="1.2" />
          <rect x="-4.5" y="-1.5" width="9" height="7" rx="1.5" fill="#8C877C" />
          <path d="M-2.8 -1.5v-2a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="#8C877C" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  )
}
