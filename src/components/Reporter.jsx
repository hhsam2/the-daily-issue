import { shopItem, normalizeOutfit, HAIR_COLORS } from '../lib/content.js'
const SKIN = '#F7D5B8'
const SKIN_D = '#EBB994'
const HAIR = '#3B2A22'
const HAIR_L = '#5A4135'
const INK = '#2A2730'

// Darken a hex color a little (for shading)
export function shade(hex, amt = -0.18) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + c * amt)))
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((c) => c.toString(16).padStart(2, '0')).join('')
}

/* ---------- face parts (shared with other characters) ---------- */
export function Face({ cx = 100, cy = 84, mood = 'happy', look = 0 }) {
  const ex = look * 1.6
  return (
    <g>
      {/* brows */}
      <path d={`M${cx - 21} ${cy - 13}q5 -3 10 0M${cx + 11} ${cy - 13}q5 -3 10 0`} stroke={HAIR} strokeWidth="2.2" fill="none" strokeLinecap="round"
        transform={mood === 'think' ? `rotate(-4 ${cx} ${cy})` : undefined} />
      {/* eyes */}
      {mood === 'hot' ? (
        <g>
          <path d={`M${cx - 21} ${cy - 1}h11M${cx + 10} ${cy - 1}h11`} stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d={`M${cx - 20} ${cy - 1}q5 6 10 0M${cx + 11} ${cy - 1}q5 6 10 0`} fill={INK} />
        </g>
      ) : (
        <g>
          <ellipse cx={cx - 15 + ex} cy={cy} rx="4.4" ry="5.4" fill={INK} />
          <ellipse cx={cx + 15 + ex} cy={cy} rx="4.4" ry="5.4" fill={INK} />
          <circle cx={cx - 13.6 + ex} cy={cy - 2} r="1.6" fill="#fff" />
          <circle cx={cx + 16.4 + ex} cy={cy - 2} r="1.6" fill="#fff" />
        </g>
      )}
      {/* cheeks */}
      <ellipse cx={cx - 24} cy={cy + 11} rx="6.5" ry="3.8" fill="#F09A93" opacity={mood === 'hot' ? 0.9 : 0.55} />
      <ellipse cx={cx + 24} cy={cy + 11} rx="6.5" ry="3.8" fill="#F09A93" opacity={mood === 'hot' ? 0.9 : 0.55} />
      {/* nose */}
      <path d={`M${cx - 1} ${cy + 8}q2 2 4 0`} stroke={SKIN_D} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* mouth */}
      {mood === 'happy' && <path d={`M${cx - 8} ${cy + 14}q8 9 16 0z`} fill="#8E3B3B" />}
      {mood === 'smile' && <path d={`M${cx - 6} ${cy + 15}q6 5 12 0`} stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {mood === 'think' && <path d={`M${cx - 4} ${cy + 17}q5 -3 9 0`} stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {mood === 'talk' && <ellipse cx={cx} cy={cy + 16} rx="4" ry="3.4" fill="#8E3B3B" />}
      {mood === 'hot' && <g><path d={`M${cx - 7} ${cy + 13}q7 -3 14 0q0 8 -7 8q-7 0 -7 -8z`} fill="#8E3B3B" /><ellipse cx={cx} cy={cy + 18} rx="3.5" ry="2" fill="#E77F86" /></g>}
    </g>
  )
}

export function Sneaker({ x, y, flip = false, accent = '#B5452F' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      {/* sole */}
      <path d="M-4 15h42a3 3 0 0 1 0 6H-1a3 3 0 0 1-3-3z" fill="#E7DCC6" />
      {/* upper */}
      <path d="M-2 15c0-7 3-13 10-14l8-1c4 0 6 3 9 6 4 1 11 3 12 9z" fill="#FFFDF8" />
      {/* toe cap + heel tab */}
      <path d="M28 7c5 1 9 3 9 8h-10c0-3 0-6 1-8z" fill="#F0EBE1" />
      <path d="M-2 15c0-5 1-9 4-11v11z" fill={accent} />
      {/* side stripe */}
      <path d="M9 13l9-7" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      {/* laces */}
      <path d="M16 3l4 3M19 1.5l4 3M22 1l3 3" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  )
}

/* ---------- held items (drawn at chest height, center x=100) ---------- */
function Held({ item, accent }) {
  if (item === 'notes') {
    return (
      <g>
        <rect x="80" y="152" width="40" height="32" rx="3" fill="#FFFDF8" />
        <path d="M86 152v-4M93 152v-4M100 152v-4M107 152v-4M114 152v-4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M86 162h28M86 169h24M86 176h16" stroke="#B8AF9F" strokeWidth="2" strokeLinecap="round" />
        <path d="M118 140l8 30" stroke="#E2B13C" strokeWidth="4" strokeLinecap="round" />
        <path d="M126 170l1 4" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    )
  }
  if (item === 'mic') {
    return (
      <g transform="rotate(-18 120 160)">
        <rect x="116" y="150" width="9" height="30" rx="3" fill={INK} />
        <rect x="114" y="149" width="13" height="7" rx="2" fill={accent} />
        <circle cx="120.5" cy="140" r="10" fill="#4A4650" />
        <path d="M113 136q7-6 14 0" stroke="#7C7782" strokeWidth="1.6" fill="none" />
      </g>
    )
  }
  if (item === 'cup') {
    return (
      <g>
        <path d="M108 144h24l-3 36h-18z" fill="#E9F3F6" />
        <path d="M109.5 156h21l-2 22h-17z" fill="#9C6A47" opacity=".85" />
        <path d="M106 144q14-12 28 0z" fill="#F3F8FA" />
        <path d="M122 136l6-18" stroke="#2E8B6F" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M113 160v16" stroke="#fff" strokeWidth="2" opacity=".7" strokeLinecap="round" />
      </g>
    )
  }
  if (item === 'phone') {
    return (
      <g>
        <rect x="87" y="148" width="26" height="40" rx="5" fill={INK} />
        <rect x="90" y="152" width="20" height="31" rx="2" fill="#9CC3E6" />
        <circle cx="96" cy="160" r="3" fill="#fff" opacity=".9" />
        <path d="M101 160h6M94 168h13M94 174h9" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".85" />
      </g>
    )
  }
  if (item === 'camera') {
    return (
      <g>
        <rect x="76" y="150" width="48" height="30" rx="6" fill={INK} />
        <rect x="82" y="145" width="12" height="7" rx="2" fill={INK} />
        <circle cx="100" cy="165" r="11" fill="#5F6470" stroke="#EDE7DC" strokeWidth="2.5" />
        <circle cx="103" cy="162" r="3" fill="#fff" opacity=".6" />
        <circle cx="117" cy="156" r="2" fill="#E2B13C" />
      </g>
    )
  }
  return null
}

/* ---------- clothing pieces ---------- */
const BODY = 'M70 132c8-8 52-8 60 0l12 18-4 50c-20 6-56 6-76 0l-4-50z'

function Bottom({ b }) {
  if (b.kind === 'skirt') {
    const d = shade(b.color, -0.2)
    return (
      <g>
        <path d="M82 212h14v22H83zM104 212h14l-1 22h-13z" fill={SKIN} />
        <path d="M82 224h15v10H83zM103 224h15l-1 10h-14z" fill="#FFFDF8" />
        <path d="M70 196h60l8 26H62z" fill={b.color} />
        <path d="M80 198l-4 24M92 198l-1 24M108 198l1 24M120 198l4 24" stroke={d} strokeWidth="2" />
      </g>
    )
  }
  const seam = shade(b.color, 0.22)
  const hem = shade(b.color, -0.25)
  return (
    <g>
      <path d="M74 198h24l-1 38H76z" fill={b.color} />
      <path d="M102 198h24l-2 38h-21z" fill={b.color} />
      <path d="M86 206v28M114 206v28" stroke={seam} strokeWidth="1.6" />
      <path d="M75 232h22M103 232h22" stroke={hem} strokeWidth="3" />
    </g>
  )
}

function Top({ t, accent }) {
  const c = t.color
  const d = shade(c, -0.22)
  if (t.kind === 'hoodie') {
    return (
      <g>
        <ellipse cx="100" cy="126" rx="28" ry="10" fill={d} />
        <rect x="92" y="112" width="16" height="14" rx="4" fill={SKIN_D} />
        <path d={BODY} fill={c} />
        <path d="M120 134l10-2 12 18-4 50c-6 2-12 3-18 4z" fill="#000" opacity=".08" />
        <path d="M80 176h40l4 20H76z" fill={d} opacity=".55" />
        <path d="M80 176h40" stroke={d} strokeWidth="2" />
        <path d="M62 196c20 6 56 6 76 0v6c-20 6-56 6-76 0z" fill={d} />
        <path d="M93 130l-2 22M107 130l2 22" stroke="#F4EFE6" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="91" cy="154" r="2.2" fill="#F4EFE6" /><circle cx="109" cy="154" r="2.2" fill="#F4EFE6" />
      </g>
    )
  }
  if (t.kind === 'stripe') {
    return (
      <g>
        <rect x="92" y="112" width="16" height="16" rx="4" fill={SKIN_D} />
        <clipPath id="stripe-body"><path d={BODY} /></clipPath>
        <path d={BODY} fill={c} />
        <g clipPath="url(#stripe-body)" fill={t.accent}>
          {[140, 152, 164, 176, 188].map((y) => <rect key={y} x="55" y={y} width="90" height="5" />)}
        </g>
        <path d="M86 129q14 9 28 0" stroke={shade(t.accent, 0.1)} strokeWidth="3" fill="none" />
        <path d="M120 134l10-2 12 18-4 50c-6 2-12 3-18 4z" fill="#000" opacity=".06" />
      </g>
    )
  }
  if (t.kind === 'knit') {
    return (
      <g>
        <rect x="92" y="112" width="16" height="16" rx="4" fill={SKIN_D} />
        <path d={BODY} fill={c} />
        <path d="M84 128q16 12 32 0" stroke={d} strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* cable stitches */}
        <path d="M88 140q-4 6 0 12t0 12 0 12 0 12M112 140q4 6 0 12t0 12 0 12 0 12" stroke={d} strokeWidth="2.6" fill="none" />
        <path d="M100 138v54" stroke={d} strokeWidth="1.6" strokeDasharray="3 3" />
        <path d="M120 134l10-2 12 18-4 50c-6 2-12 3-18 4z" fill="#000" opacity=".07" />
        {/* ribbed hem */}
        <path d="M62 194c20 6 56 6 76 0v8c-20 6-56 6-76 0z" fill={d} />
        <path d="M70 197v7M78 198v7M86 199v7M94 199v7M102 199v7M110 199v7M118 198v7M126 197v7" stroke={shade(c, -0.35)} strokeWidth="1.3" />
      </g>
    )
  }
  if (t.kind === 'cardigan') {
    return (
      <g>
        <rect x="92" y="112" width="16" height="16" rx="4" fill={SKIN_D} />
        <path d={BODY} fill="#FBF8F1" />
        <path d="M86 129q14 8 28 0" stroke="#E6DFD2" strokeWidth="2.5" fill="none" />
        <path d="M70 132c6-5 14-6 18-6l8 74c-12 1-24 0-34-2l-4-48z" fill={c} />
        <path d="M130 132c-6-5-14-6-18-6l-8 74c12 1 24 0 34-2l4-48z" fill={c} />
        <path d="M120 134l10-2 12 18-4 50c-6 2-12 3-18 4z" fill="#000" opacity=".08" />
        {[150, 166, 182].map((y) => <circle key={y} cx="99" cy={y} r="2.4" fill="#F1E6D2" />)}
        <path d="M62 194c8 3 22 5 34 6v8c-12-1-26-3-34-6zM138 194c-8 3-22 5-34 6v8c12-1 26-3 34-6z" fill={d} />
      </g>
    )
  }
  if (t.kind === 'suit') {
    return (
      <g>
        <rect x="92" y="112" width="16" height="16" rx="4" fill={SKIN_D} />
        <path d={BODY} fill={c} />
        <path d="M86 128l14 12 14-12 -6 30h-16z" fill="#F7F5F0" />
        <path d="M100 136l-4 4 3 34h2l3-34z" fill={t.accent} />
        <path d="M96 132l4 5 4-5z" fill={shade(t.accent, -0.2)} />
        <path d="M86 128l14 14-10 22-6-24zM114 128l-14 14 10 22 6-24z" fill={shade(c, 0.18)} />
        <path d="M120 134l10-2 12 18-4 50c-6 2-12 3-18 4z" fill="#000" opacity=".12" />
        <circle cx="100" cy="184" r="2.2" fill="#0F1116" />
        <path d="M112 152h10" stroke="#F7F5F0" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  }
  if (t.kind === 'trench') {
    return (
      <g>
        <rect x="92" y="112" width="16" height="16" rx="4" fill={SKIN_D} />
        <path d="M70 132c8-8 52-8 60 0l12 18-2 58c-22 6-58 6-80 0l-2-58z" fill={c} />
        <path d="M86 126l14 14 14-14 4 10-18 18-18-18z" fill={d} />
        <path d="M120 134l10-2 12 18-2 58c-6 2-14 3-20 4z" fill="#000" opacity=".08" />
        <path d="M100 140v68" stroke={d} strokeWidth="2" />
        {[156, 172, 188].map((y) => <g key={y}><circle cx="92" cy={y} r="2.4" fill="#5B4632" /><circle cx="108" cy={y} r="2.4" fill="#5B4632" /></g>)}
        <rect x="60" y="178" width="80" height="8" fill={d} />
        <rect x="94" y="176" width="12" height="12" rx="2" fill="none" stroke="#5B4632" strokeWidth="2.4" />
      </g>
    )
  }
  return <path d={BODY} fill={c} />
}

function Hat({ h }) {
  if (!h || h.kind === 'none') return null
  const d = shade(h.color, -0.25)
  if (h.kind === 'beret') {
    return (
      <g transform="rotate(-10 98 42)">
        <ellipse cx="98" cy="42" rx="42" ry="14" fill={h.color} />
        <path d="M58 46c10 7 70 7 80 0" stroke={d} strokeWidth="3" fill="none" />
        <ellipse cx="86" cy="37" rx="16" ry="4" fill="#fff" opacity=".18" />
        <path d="M98 28v-6" stroke={shade(h.color, -0.2)} strokeWidth="5" strokeLinecap="round" />
      </g>
    )
  }
  if (h.kind === 'cap') {
    return (
      <g>
        <path d="M60 56c2-22 20-34 40-34s38 12 40 34z" fill={h.color} />
        <path d="M60 56h-24c-4 0-4 8 2 9l24 1z" fill={d} />
        <path d="M60 56h80" stroke={d} strokeWidth="3" />
        <circle cx="100" cy="23" r="3.5" fill={d} />
        <path d="M100 24v32" stroke={d} strokeWidth="1.5" opacity=".6" />
        <ellipse cx="84" cy="36" rx="12" ry="4" fill="#fff" opacity=".18" />
      </g>
    )
  }
  if (h.kind === 'fedora') {
    return (
      <g>
        <ellipse cx="100" cy="52" rx="58" ry="11" fill={d} />
        <path d="M68 50c0-18 4-30 14-32 6-1 10 4 18 4s12-5 18-4c10 2 14 14 14 32z" fill={h.color} />
        <rect x="68" y="40" width="64" height="9" fill="#1F1B18" />
        <rect x="112" y="26" width="18" height="15" fill="#FFFDF8" transform="rotate(8 121 33)" />
        <text x="121" y="37" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="5.4" fill="#1F1B18" transform="rotate(8 121 33)">PRESS</text>
        <path d="M80 26q20-6 40 0" stroke="#fff" strokeWidth="2" opacity=".15" fill="none" />
      </g>
    )
  }
  return null
}

/* ---------- hair (back part is drawn behind the head, front part on top) ---------- */
function HairBack({ style, c, accent }) {
  const l = shade(c, 0.35)
  if (style === 'ponytail') {
    return (
      <g>
        <path d="M58 86c-4-34 14-54 42-54s46 20 42 54c-2 18-8 26-14 30H72c-8-4-12-14-14-30z" fill={c} />
        <path d="M134 60c22 2 30 26 22 50-3 10-6 18-14 22-4 2-7-1-5-5 7-14 8-30 2-44z" fill={c} />
        <path d="M146 78c4 10 4 22 0 32" stroke={l} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <rect x="131" y="58" width="11" height="9" rx="3" fill={accent} transform="rotate(25 136 62)" />
      </g>
    )
  }
  if (style === 'bob') return <path d="M54 88c-4-38 14-58 46-58s50 20 46 58c-1 14-3 26-7 34H61c-4-8-6-20-7-34z" fill={c} />
  if (style === 'long') {
    return (
      <g>
        <path d="M56 86c-4-36 14-56 44-56s48 20 44 56l8 62c-10 7-24 8-32 6l-6-42H86l-6 42c-8 2-22 1-32-6z" fill={c} />
        <path d="M60 110c0 14 2 26-2 38M140 110c0 14-2 26 2 38" stroke={l} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (style === 'curly') {
    return <g fill={c}>{[[62, 96], [138, 96], [60, 78], [140, 78]].map(([x, y]) => <circle key={x + '' + y} cx={x} cy={y} r="11" />)}</g>
  }
  return null
}

function HairFront({ style, c }) {
  const l = shade(c, 0.35)
  if (style === 'ponytail') {
    return (
      <g>
        <path d="M58 84c-3-26 14-44 42-44s44 16 42 42c-8-1-17-6-23-14-2 6-8 11-14 13 1-5 0-9-2-12-6 9-20 15-45 15z" fill={c} />
        <path d="M58 84c-2 14 1 28 7 38 1-14 0-28-7-38z" fill={c} />
        <path d="M78 52q10-6 22-6" stroke={l} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (style === 'bob') {
    return (
      <g>
        <path d="M57 84c-3-28 15-44 43-44s46 16 43 44c-6 0-12-4-16-10-3 5-9 8-15 8-4 0-8-2-12-5-4 3-9 5-14 5-7 0-12-3-15-8-4 6-9 10-14 10z" fill={c} />
        <path d="M57 82c-3 16-1 32 5 40h9c-4-12-6-26-14-40zM143 82c3 16 1 32-5 40h-9c4-12 6-26 14-40z" fill={c} />
        <path d="M80 50q12-6 26-4" stroke={l} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (style === 'long') {
    return (
      <g>
        <path d="M58 86c-3-28 14-46 42-46s44 16 42 42c-16 0-32-8-40-22-6 14-22 24-44 26z" fill={c} />
        <path d="M58 84c-5 22-3 46 5 62 3-22 2-44-5-62zM142 82c5 22 3 46-5 62-3-22-2-44 5-62z" fill={c} />
        <path d="M108 50q14 4 22 16" stroke={l} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (style === 'short') {
    return (
      <g>
        <path d="M59 82c-4-30 14-46 41-46s45 16 41 46c-3-7-6-12-10-15-5 4-12 6-18 6-3-4-4-7-4-10-6 6-15 9-26 9-6 0-11-1-14-4-5 4-8 9-10 14z" fill={c} />
        <path d="M59 80c-1 6 0 12 2 16h4c-1-6-2-11-6-16zM141 80c1 6 0 12-2 16h-4c1-6 2-11 6-16z" fill={c} />
        <path d="M82 46q12-5 26-2" stroke={l} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (style === 'sidepart') {
    return (
      <g>
        <path d="M58 84c-4-32 14-48 42-48s46 16 42 48c-5-10-12-18-22-23 3 6 3 11 1 15-14-10-36-12-52-4-5 3-9 7-11 12z" fill={c} />
        <path d="M59 82c-1 6 0 11 2 15h4c-1-6-2-10-6-15zM141 82c1 6 0 11-2 15h-4c1-6 2-10 6-15z" fill={c} />
        <path d="M118 48q-14 2-26 10" stroke={l} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    )
  }
  if (style === 'curly') {
    const pts = [[64, 66], [72, 52], [86, 44], [100, 41], [114, 44], [128, 52], [136, 66], [80, 58], [94, 54], [108, 54], [121, 59], [62, 82], [138, 82]]
    return (
      <g fill={c}>
        {pts.map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="11" />)}
        {[[86, 44], [114, 44], [100, 41]].map(([x, y]) => <circle key={'h' + x} cx={x - 3} cy={y - 4} r="3" fill={l} opacity=".7" />)}
      </g>
    )
  }
  return null
}

/**
 * Reporter character.
 * outfit: { hat, top, bottom, item }  (ids from SHOP in content.js)
 * hold: overrides the held item for scenes (mic | cup | phone | notes | none)
 * mood: happy | smile | think | talk | hot
 */
export default function Reporter({ outfit = {}, size = 200, face = false, hold, mood = 'happy', look = 0, x, y, width, height }) {
  const o = normalizeOutfit(outfit)
  const hat = shopItem('hat', o.hat)
  const top = shopItem('top', o.top)
  const bottom = shopItem('bottom', o.bottom)
  const accent = hat.kind === 'beret' || hat.kind === 'cap' ? hat.color : '#B5452F'
  const hairColor = (HAIR_COLORS.find((h) => h.id === o.hairColor) || HAIR_COLORS[1]).color
  const sleeve = top.kind === 'stripe' ? '#E9E2D3' : top.color
  const cuff = top.kind === 'stripe' ? top.accent : shade(top.color, -0.22)
  const acc = o.item
  const item = hold || (['notes', 'camera'].includes(acc) ? acc : 'none')
  const armsDown = item === 'none'
  const vb = face ? '42 14 116 116' : '0 0 200 262'
  const dims = width ? { x, y, width, height } : { width: size, height: face ? size : size * 1.31 }

  return (
    <svg viewBox={vb} {...dims} role="img" aria-label="Reporter character" overflow="visible">
      {!face && <ellipse cx="100" cy="252" rx="52" ry="6" fill="#000" opacity=".1" />}

      <HairBack style={o.hair} c={hairColor} accent={accent} />

      {!face && (
        <g>
          <Bottom b={bottom} />
          <Sneaker x={97} y={232} flip accent={accent} />
          <Sneaker x={103} y={232} accent={accent} />
          <Top t={top} accent={accent} />

          {acc === 'pass' && (
            <g>
              <path d="M88 128l8 34M112 128l-8 34" stroke={accent} strokeWidth="2.4" />
              <rect x="89" y="160" width="22" height="16" rx="2" fill="#fff" />
              <rect x="92" y="163" width="6" height="7" fill="#D9CBB0" />
              <path d="M100 165h8M100 169h6" stroke={INK} strokeWidth="1.3" />
            </g>
          )}

          {/* arms */}
          {armsDown ? (
            <g>
              <path d="M70 140q-10 26-8 50" stroke={sleeve} strokeWidth="17" fill="none" strokeLinecap="round" />
              <path d="M130 140q10 26 8 50" stroke={sleeve} strokeWidth="17" fill="none" strokeLinecap="round" />
              <path d="M62 188v4M138 188v4" stroke={cuff} strokeWidth="17" strokeLinecap="round" />
              <circle cx="62" cy="200" r="7.5" fill={SKIN} /><circle cx="138" cy="200" r="7.5" fill={SKIN} />
            </g>
          ) : (
            <g>
              <path d="M70 140q-14 24 8 32" stroke={sleeve} strokeWidth="17" fill="none" strokeLinecap="round" />
              <path d="M130 140q14 24-8 32" stroke={sleeve} strokeWidth="17" fill="none" strokeLinecap="round" />
              <Held item={item} accent={accent} />
              <circle cx="82" cy="172" r="7.5" fill={SKIN} />
              <circle cx={item === 'cup' || item === 'mic' ? 120 : 118} cy={item === 'mic' ? 164 : 172} r="7.5" fill={SKIN} />
            </g>
          )}
        </g>
      )}

      {/* head */}
      <circle cx="60" cy="88" r="7" fill={SKIN_D} />
      <circle cx="140" cy="88" r="7" fill={SKIN_D} />
      <circle cx="100" cy="82" r="41" fill={SKIN} />
      <HairFront style={o.hair} c={hairColor} />

      <Hat h={hat} />

      <Face cx={100} cy={88} mood={mood} look={look} />

      {acc === 'glasses' && (
        <g fill="none" stroke={INK} strokeWidth="2.2">
          <circle cx="85" cy="88" r="9.5" /><circle cx="115" cy="88" r="9.5" /><path d="M94.5 88h11" />
        </g>
      )}
      {mood === 'hot' && (
        <g fill="#7FC4E8" stroke="#4F9CC7" strokeWidth="1">
          <path d="M146 62q7 10 0 15q-7-5 0-15z" />
          <path d="M56 68q6 9 0 13q-6-4 0-13z" />
          <path d="M138 108q5 7 0 10q-5-3 0-10z" />
        </g>
      )}
    </svg>
  )
}
