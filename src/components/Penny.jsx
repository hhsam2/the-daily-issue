import { Face } from './Reporter.jsx'

// Editor Penny: the newsroom's senior editor.
// Silver bob, round glasses, red editing pencil behind her ear, mustard cardigan.
const SKIN = '#F2CBA8'
const SKIN_D = '#E2AD86'
const HAIR = '#B4B0B8'
const HAIR_D = '#94909B'
const HAIR_L = '#D8D5DB'
const INK = '#2A2730'
const KNIT = '#D9A441'
const KNIT_D = '#C08B2C'
const RED = '#C2412D'

export default function Penny({ size = 48, mood = 'smile', bust = true, reading = false, title = 'Editor Penny' }) {
  const vb = bust ? '46 32 108 108' : '0 0 200 196'
  return (
    <svg viewBox={vb} width={size} height={size * (bust ? 1 : 0.98)} role="img" aria-label={title} overflow="visible">
      {!bust && <ellipse cx="100" cy="194" rx="62" ry="6" fill="#000" opacity=".08" />}

      {/* back hair (bob) */}
      <path d="M52 88c-4-36 18-60 48-60s52 24 48 60c-1 14 2 26 8 34-12 6-28 4-36-4H80c-8 8-24 10-36 4 6-8 9-20 8-34z" fill={HAIR_D} />

      {/* body: shirt + cardigan */}
      <g transform="translate(0 -14)">
      <path d="M44 210c0-38 22-62 56-62s56 24 56 62z" fill={KNIT} />
      <path d="M86 148l14 26 14-26z" fill="#FFFDF8" />
      <path d="M86 148l-8 10 12 10zM114 148l8 10-12 10z" fill="#FFFDF8" />
      <path d="M100 174v36" stroke={KNIT_D} strokeWidth="2.5" />
      <circle cx="104" cy="186" r="2.6" fill={KNIT_D} />
      <circle cx="104" cy="200" r="2.6" fill={KNIT_D} />
      {/* cardigan rib */}
      <path d="M86 148c-2 10 4 22 14 26M114 148c2 10-4 22-14 26" stroke={KNIT_D} strokeWidth="3" fill="none" />
      </g>

      {/* neck */}
      <path d="M91 120h18v15c-5 3-13 3-18 0z" fill={SKIN_D} />

      {/* red pencil tucked behind her left ear */}
      <g transform="rotate(-24 140 78)">
        <rect x="112" y="74" width="46" height="7" rx="1.5" fill={RED} />
        <path d="M158 74l10 3.5-10 3.5z" fill="#F2D6A8" />
        <path d="M165 76.4l3 1.1-3 1.1z" fill={INK} />
      </g>
      {/* ears + earrings */}
      <ellipse cx="61" cy="88" rx="7" ry="9" fill={SKIN} />
      <ellipse cx="139" cy="88" rx="7" ry="9" fill={SKIN} />
      <circle cx="61" cy="101" r="2.6" fill={RED} />
      <circle cx="139" cy="101" r="2.6" fill={RED} />

      {/* head */}
      <ellipse cx="100" cy="86" rx="38" ry="41" fill={SKIN} />

      {/* fringe, swept to one side */}
      <path d="M60 82c-2-28 16-46 40-46 26 0 42 18 40 42-6-12-16-22-30-26-10 14-28 24-50 30z" fill={HAIR} />
      <path d="M110 40c12 4 22 14 26 26" stroke={HAIR_L} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      {/* side locks over the ears */}
      <path d="M60 80c-2 16 0 30 6 40-8 2-14-2-16-8 2-12 4-22 10-32z" fill={HAIR} />
      <path d="M140 74c4 16 2 32-6 46 8 2 14-2 16-8-2-14-4-26-10-38z" fill={HAIR} />

      <Face cx={100} cy={88} mood={reading ? 'smile' : mood} look={reading ? 1 : 0} />

      {/* round glasses */}
      <g fill="none" stroke={INK} strokeWidth="2.4">
        <circle cx="85" cy="88" r="11" fill="#fff" fillOpacity=".18" />
        <circle cx="115" cy="88" r="11" fill="#fff" fillOpacity=".18" />
        <path d="M96 87q4-3 8 0" />
        <path d="M74 86l-12-3M126 86l12-3" />
      </g>

      {reading && (
        <g transform="translate(0 -14)">
          {/* hands holding a proof sheet */}
          <rect x="70" y="150" width="60" height="50" rx="2" fill="#FFFDF8" transform="rotate(-6 100 175)" />
          <g stroke="#C9C3B6" strokeWidth="2.4" strokeLinecap="round" transform="rotate(-6 100 175)">
            <path d="M78 162h44M78 171h38M78 180h44M78 189h26" />
          </g>
          <path d="M104 171h12" stroke={RED} strokeWidth="2.6" strokeLinecap="round" transform="rotate(-6 100 175)" />
          <ellipse cx="70" cy="184" rx="9" ry="7" fill={SKIN} />
          <ellipse cx="130" cy="178" rx="9" ry="7" fill={SKIN} />
        </g>
      )}
    </svg>
  )
}
