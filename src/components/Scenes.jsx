import Reporter, { Face, Sneaker, shade } from './Reporter.jsx'

const INK = '#2A2730'
const SKIN = '#F7D5B8'
const SKIN_D = '#EBB994'

/* A classmate / interviewee, drawn in the same style as the reporter (200 x 262 frame). */
function Kid({ x, y, s = 1, hair = 'short', hairColor = '#2F2420', top = '#5B8C6A', mood = 'smile', hold = 'none', look = 0, apron, skin = SKIN }) {
  const topD = shade(top, -0.22)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="100" cy="252" rx="48" ry="6" fill="#000" opacity=".1" />
      {hair === 'bob' && <path d="M56 90c-4-36 14-56 44-56s48 20 44 56c-1 14-4 24-8 30H64c-4-6-7-16-8-30z" fill={hairColor} />}
      {/* legs + shoes */}
      <path d="M76 198h22v38H78zM102 198h22l-2 38h-20z" fill="#5A5560" />
      <Sneaker x={97} y={232} flip accent={top} />
      <Sneaker x={103} y={232} accent={top} />
      {/* body */}
      <rect x="92" y="112" width="16" height="16" rx="4" fill={SKIN_D} />
      <path d="M70 132c8-8 52-8 60 0l10 18-3 50c-20 6-54 6-74 0l-3-50z" fill={top} />
      <path d="M86 128q14 10 28 0" stroke={topD} strokeWidth="3" fill="none" />
      {apron && <path d="M82 140h36l4 60c-14 3-30 3-44 0z" fill={apron} />}
      {apron && <path d="M82 140l-6-12M118 140l6-12" stroke={apron} strokeWidth="3" />}
      {/* arms */}
      {hold === 'none' && (
        <g>
          <path d="M70 140q-10 26-8 50M130 140q10 26 8 50" stroke={top} strokeWidth="16" fill="none" strokeLinecap="round" />
          <circle cx="62" cy="198" r="7" fill={skin} /><circle cx="138" cy="198" r="7" fill={skin} />
        </g>
      )}
      {hold === 'phone' && (
        <g>
          <path d="M70 140q-14 24 10 30M130 140q14 24-10 30" stroke={top} strokeWidth="16" fill="none" strokeLinecap="round" />
          <rect x="88" y="146" width="24" height="38" rx="5" fill={INK} />
          <rect x="91" y="150" width="18" height="29" rx="2" fill="#FFD6E0" />
          <path d="M100 158l-4-4a3 3 0 0 1 4-3 3 3 0 0 1 4 3z" fill="#E0566F" />
          <circle cx="84" cy="170" r="7" fill={skin} /><circle cx="116" cy="170" r="7" fill={skin} />
        </g>
      )}
      {hold === 'fan' && (
        <g>
          <path d="M70 140q-10 26-8 50" stroke={top} strokeWidth="16" fill="none" strokeLinecap="round" />
          <circle cx="62" cy="198" r="7" fill={skin} />
          <path d="M130 140q22 8 18-22" stroke={top} strokeWidth="16" fill="none" strokeLinecap="round" />
          <g transform="rotate(-20 150 100)">
            <path d="M150 112l-26-36a40 40 0 0 1 52 0z" fill="#F2B8B0" />
            <path d="M150 112l-18-40M150 112l-6-42M150 112l6-42M150 112l18-40" stroke="#D98B80" strokeWidth="1.6" />
          </g>
          <circle cx="148" cy="116" r="7" fill={skin} />
        </g>
      )}
      {hold === 'cup' && (
        <g>
          <path d="M70 140q-10 26-8 50" stroke={top} strokeWidth="16" fill="none" strokeLinecap="round" />
          <circle cx="62" cy="198" r="7" fill={skin} />
          <path d="M130 140q14 24-10 30" stroke={top} strokeWidth="16" fill="none" strokeLinecap="round" />
          <path d="M104 146h22l-3 30h-16z" fill="#EAF3F6" />
          <path d="M105 156h20l-2 18h-15z" fill="#C88A5A" opacity=".8" />
          <path d="M102 146q13-10 26 0z" fill="#F3F8FA" />
          <circle cx="118" cy="170" r="7" fill={skin} />
        </g>
      )}
      {/* head */}
      <circle cx="60" cy="88" r="7" fill={SKIN_D} /><circle cx="140" cy="88" r="7" fill={SKIN_D} />
      <circle cx="100" cy="84" r="40" fill={skin} />
      {hair === 'short' && <path d="M58 86c-4-32 14-50 42-50s46 18 42 50c-4-6-8-14-9-20-14 8-40 10-66 4-4 4-7 10-9 16z" fill={hairColor} />}
      {hair === 'bob' && <path d="M60 80c2-24 18-38 40-38s38 14 40 38c-14-2-28-8-36-18-8 10-24 16-44 18z" fill={hairColor} />}
      {hair === 'bun' && (
        <g fill={hairColor}>
          <circle cx="100" cy="36" r="16" />
          <path d="M58 86c-4-32 14-48 42-48s46 16 42 48c-10-4-20-14-26-22-10 12-34 20-58 22z" />
        </g>
      )}
      <Face cx={100} cy={90} mood={mood} look={look} />
    </g>
  )
}

function Bubble({ x, y, w, h, text, tail = 'left', size = 15, tailX }) {
  const tx = tailX ?? (tail === 'left' ? x + 24 : x + w - 24)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <path d={`M${tx - 8} ${y + h - 1}l${tail === 'left' ? -6 : 6} 16 ${tail === 'left' ? 18 : -18}-16`} fill="#FFFDF8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x={tx - 10} y={y + h - 4} width="20" height="5" fill="#FFFDF8" />
      <text x={x + w / 2} y={y + h / 2 + size / 3} textAnchor="middle" fontFamily="Pretendard Variable, Pretendard, system-ui, sans-serif" fontWeight="700" fontSize={size} fill={INK}>{text}</text>
    </g>
  )
}

function PlasticCup({ x, y, s = 1, tilt = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <path d="M-11 0h22l-3 30h-16z" fill="#CFE2EA" />
      <path d="M3 0h8l-3 30h-6z" fill="#B7D0DB" />
      <path d="M-10 9h20l-1.5 6h-17z" fill="#9C6A47" opacity=".9" />
      <path d="M-6 17v10" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <path d="M-13 0q13-10 26 0z" fill="#E6F0F4" />
      <rect x="-13" y="-1" width="26" height="3" rx="1.5" fill="#B7D0DB" />
      <path d="M2 -6l5-14" stroke="#2E8B6F" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

/* ---------------- scenes (640 x 400) ---------------- */

function Cafe({ outfit }) {
  return (
    <>
      {/* wall + floor */}
      <rect width="640" height="400" fill="#EED9BA" />
      <rect y="212" width="640" height="10" fill="#D9BC93" />
      <rect y="300" width="640" height="100" fill="#B98559" />
      <path d="M0 300h640M0 348h640M64 300l-20 100M192 300l-10 100M320 300v100M448 300l10 100M576 300l20 100" stroke="#A57549" strokeWidth="2" />
      {/* window with street */}
      <rect x="22" y="34" width="150" height="150" rx="6" fill="#CFE8F2" />
      <rect x="22" y="128" width="150" height="56" fill="#9CCB9E" />
      <circle cx="56" cy="128" r="22" fill="#7FB58E" /><circle cx="140" cy="134" r="18" fill="#6AA27C" />
      <rect x="22" y="34" width="150" height="150" rx="6" fill="none" stroke="#7A5434" strokeWidth="8" />
      <path d="M97 34v150M22 108h150" stroke="#7A5434" strokeWidth="5" />
      <path d="M18 190h158" stroke="#7A5434" strokeWidth="8" strokeLinecap="round" />
      {/* menu board */}
      <rect x="404" y="24" width="190" height="96" rx="6" fill="#2F3A34" stroke="#7A5434" strokeWidth="6" />
      <text x="499" y="51" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="19" fill="#F4EFE6">MENU</text>
      <path d="M420 70h70M420 86h56M420 102h64M512 70h62M512 86h50M512 102h58" stroke="#F4EFE6" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      {/* "Bring your tumbler" sign */}
      <g transform="translate(-42 0)"><rect x="226" y="40" width="104" height="62" rx="4" fill="#FFFDF8" transform="rotate(-3 278 71)" />
      <g transform="rotate(-3 278 71)">
        <rect x="240" y="54" width="16" height="30" rx="4" fill="#4E7A55" /><rect x="239" y="50" width="18" height="7" rx="2" fill={INK} />
        <text x="296" y="70" textAnchor="middle" fontFamily="Pretendard Variable, system-ui, sans-serif" fontWeight="800" fontSize="12" fill={INK}>Tumbler</text>
        <text x="296" y="86" textAnchor="middle" fontFamily="Pretendard Variable, system-ui, sans-serif" fontWeight="800" fontSize="12" fill="#B83A26">₩300 off</text>
      </g></g>
      {/* pendant lamp over table */}
      <path d="M300 0v128" stroke={INK} strokeWidth="2" />
      <path d="M276 150q24-32 48 0z" fill="#2E5A4C" />
      <ellipse cx="300" cy="154" rx="46" ry="12" fill="#FFE7A8" opacity=".55" />
      {/* counter (right) with barista */}
      <Kid x={444} y={126} s={0.6} hair="bun" hairColor="#4A3426" top="#EDE6DA" apron="#2E5A4C" mood="smile" />
      <rect x="420" y="234" width="220" height="18" fill="#D7B58C" />
      <rect x="430" y="252" width="210" height="110" fill="#8E6340" />
      <path d="M430 284h210M430 322h210" stroke="#7A5434" strokeWidth="3" />
      <rect x="566" y="176" width="64" height="58" rx="6" fill="#B8BCC2" />
      <rect x="580" y="210" width="14" height="14" fill={INK} /><circle cx="612" cy="192" r="6" fill="#E2B13C" />
      <PlasticCup x={448} y={204} /><PlasticCup x={474} y={204} /><PlasticCup x={461} y={186} s={0.9} />
      {/* customer at café table, holding a plastic cup */}
      <Kid x={232} y={158} s={0.6} hair="short" hairColor="#2F2420" top="#E2B13C" mood="think" hold="cup" look={-1} />
      <rect x="226" y="268" width="150" height="12" rx="3" fill="#7A5434" />
      <path d="M300 280v70M276 352h48" stroke="#5E3F27" strokeWidth="7" strokeLinecap="round" />
      <PlasticCup x={350} y={240} s={0.9} />
      <rect x="236" y="256" width="26" height="12" rx="2" fill="#FFFDF8" />
      {/* customer's thought bubble: plastic cup or tumbler? */}
      <circle cx="318" cy="186" r="4" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <circle cx="330" cy="172" r="7" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <rect x="318" y="112" width="96" height="52" rx="24" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <PlasticCup x={342} y={128} s={0.75} />
      <text x="366" y="146" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="800" fontSize="20" fill="#B83A26">?</text>
      <rect x="380" y="124" width="16" height="26" rx="4" fill="#4E7A55" /><rect x="379" y="120" width="18" height="6" rx="2" fill={INK} />
      {/* trash bin with cups */}
      <path d="M398 318h44l-4 60h-36z" fill="#6C7A73" />
      <rect x="394" y="312" width="52" height="9" rx="3" fill="#56635C" />
      <PlasticCup x={410} y={292} tilt={-18} s={0.75} /><PlasticCup x={430} y={290} tilt={16} s={0.75} />
      {/* reporter interviewing */}
      <Reporter x={34} y={158} width={164} height={215} outfit={outfit} hold="mic" mood="talk" look={1} />
      <Bubble x={30} y={100} w={176} h={42} text="Why plastic today?" tail="right" tailX={140} size={14} />
    </>
  )
}

function Homework({ outfit }) {
  return (
    <>
      <rect width="640" height="400" fill="#DCE3EE" />
      <rect y="300" width="640" height="100" fill="#B7A48C" />
      <path d="M0 300h640" stroke="#9C8A73" strokeWidth="3" />
      {/* window at night */}
      <rect x="380" y="34" width="190" height="140" rx="6" fill="#2B3A5A" stroke="#F4EFE6" strokeWidth="8" />
      <path d="M475 34v140" stroke="#F4EFE6" strokeWidth="6" />
      <circle cx="530" cy="76" r="18" fill="#F6E7A6" /><circle cx="538" cy="70" r="16" fill="#2B3A5A" />
      {[[410, 70], [440, 110], [500, 130], [420, 140], [552, 140]].map(([sx, sy]) => <circle key={sx} cx={sx} cy={sy} r="2.2" fill="#F6E7A6" />)}
      <path d="M368 26c14 40 14 120 2 160h-12V26z" fill="#C4524B" /><path d="M582 26c-14 40-14 120-2 160h12V26z" fill="#C4524B" />
      {/* wall shelf */}
      <rect x="214" y="70" width="130" height="8" rx="2" fill="#8E6340" />
      <rect x="222" y="40" width="12" height="30" fill="#B83A26" /><rect x="236" y="44" width="10" height="26" fill="#3C6E9F" /><rect x="248" y="38" width="14" height="32" fill="#E2B13C" />
      <rect x="264" y="48" width="10" height="22" fill="#4E7A55" transform="rotate(12 269 59)" />
      <circle cx="318" cy="58" r="12" fill="#6AA27C" /><rect x="308" y="58" width="20" height="12" rx="3" fill="#C9805A" />
      {/* student at desk */}
      <Kid x={380} y={124} s={0.7} hair="short" top="#E2B13C" mood="smile" look={1} />
      {/* desk */}
      <rect x="300" y="242" width="340" height="16" fill="#8E6340" />
      <rect x="316" y="258" width="308" height="64" fill="#9A6E48" />
      <path d="M330 290h280" stroke="#7A5434" strokeWidth="2" /><rect x="456" y="270" width="40" height="6" rx="3" fill="#E2B13C" />
      <rect x="316" y="322" width="14" height="56" fill="#7A5434" /><rect x="610" y="322" width="14" height="56" fill="#7A5434" />
      {/* desk lamp */}
      <path d="M548 236l-58 0 26-64z" fill="#FFE7A8" opacity=".35" />
      <rect x="590" y="234" width="34" height="8" rx="3" fill={INK} />
      <path d="M607 234v-52l-34-16" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M552 152l30 10-8 20z" fill="#3C6E9F" />
      <circle cx="573" cy="166" r="4" fill={INK} />
      {/* laptop */}
      <path d="M470 170h104l-6 66h-92z" fill="#C9CDD3" />
      <rect x="480" y="178" width="86" height="50" rx="2" fill="#F7F8FA" />
      <rect x="486" y="184" width="44" height="12" rx="6" fill="#DDE3EA" />
      <rect x="487" y="186" width="8" height="7" rx="2" fill="#3C6E9F" /><circle cx="489.5" cy="189.5" r="1" fill="#fff" /><circle cx="492.5" cy="189.5" r="1" fill="#fff" />
      <rect x="514" y="200" width="46" height="12" rx="6" fill="#9CC3E6" />
      <rect x="486" y="216" width="36" height="8" rx="4" fill="#DDE3EA" />
      <path d="M456 236h132l-8 8H464z" fill="#A9AEB6" />
      {/* books */}
      <rect x="320" y="224" width="70" height="10" fill="#B5452F" /><rect x="326" y="214" width="62" height="10" fill="#4E7A55" /><rect x="318" y="234" width="76" height="9" fill="#3C6E9F" />
      {/* reporter with mic */}
      <Reporter x={60} y={140} width={186} height={244} outfit={outfit} hold="mic" mood="talk" look={1} />
      <Bubble x={160} y={130} w={196} h={46} text="How does AI help you?" tail="left" />
    </>
  )
}

function Social({ outfit }) {
  return (
    <>
      <rect width="640" height="400" fill="#EAE4D7" />
      <rect y="300" width="640" height="100" fill="#CDBFA6" />
      {/* lockers */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x={250 + i * 44} y="110" width="42" height="190" fill={i % 2 ? '#7FA6C9' : '#8CB1D2'} stroke="#5D7F9F" strokeWidth="2" />
          <path d={`M${258 + i * 44} 130h26M${258 + i * 44} 136h26M${258 + i * 44} 142h26`} stroke="#5D7F9F" strokeWidth="2" />
          <rect x={282 + i * 44} y="200" width="4" height="16" rx="1" fill="#41607C" />
        </g>
      ))}
      {/* bulletin board */}
      <rect x="40" y="50" width="170" height="110" rx="4" fill="#C9A274" stroke="#7A5434" strokeWidth="6" />
      <rect x="56" y="64" width="50" height="38" fill="#FFFDF8" transform="rotate(-4 81 83)" />
      <rect x="120" y="70" width="70" height="44" fill="#F7E3A1" transform="rotate(3 155 92)" />
      <rect x="70" y="112" width="60" height="36" fill="#F3C9C4" transform="rotate(2 100 130)" />
      <circle cx="81" cy="66" r="3" fill="#B5452F" /><circle cx="155" cy="72" r="3" fill="#3C6E9F" /><circle cx="100" cy="114" r="3" fill="#4E7A55" />
      {/* clock */}
      <circle cx="566" cy="56" r="30" fill="#8E6340" /><circle cx="566" cy="56" r="25" fill="#FFFDF8" />
      <path d="M566 56v-15M566 56l11 6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M0 300h640" stroke="#B5A68B" strokeWidth="3" />
      {/* teen on phone */}
      <Kid x={360} y={118} s={0.92} hair="bob" hairColor="#2B1F1B" top="#E0566F" mood="smile" hold="phone" look={0} />
      {/* floating notifications around the phone */}
      <g transform="translate(56 34)">
        <path d="M486 200q20-14 30-34M480 186q6-26 26-44M470 182q-4-20 6-36" stroke="#E0566F" strokeWidth="2" strokeDasharray="4 5" fill="none" />
        <circle cx="526" cy="160" r="20" fill="#E0566F" stroke="#fff" strokeWidth="3" />
        <path d="M526 171l-9-9a5.5 5.5 0 0 1 9-6.5 5.5 5.5 0 0 1 9 6.5z" fill="#fff" />
        <circle cx="512" cy="124" r="17" fill="#3C6E9F" stroke="#fff" strokeWidth="3" />
        <path d="M504 120h16M504 127h10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="462" y="112" width="34" height="22" rx="11" fill="#E2B13C" stroke="#fff" strokeWidth="3" />
        <text x="479" y="128" textAnchor="middle" fontFamily="system-ui" fontWeight="800" fontSize="13" fill="#fff">99+</text>
      </g>
      <Bubble x={236} y={44} w={180} h={44} text="Just 5 more minutes…" tail="right" size={14} />
      {/* reporter */}
      <Reporter x={70} y={150} width={180} height={236} outfit={outfit} hold="notes" mood="think" look={1} />
    </>
  )
}

function Heat({ outfit }) {
  return (
    <>
      <rect width="640" height="400" fill="#F2E3C9" />
      <rect y="296" width="640" height="104" fill="#C8A981" />
      {/* chalkboard */}
      <rect x="40" y="40" width="260" height="130" rx="4" fill="#2F4A3C" stroke="#8E6340" strokeWidth="8" />
      <circle cx="96" cy="100" r="20" fill="none" stroke="#F4EFE6" strokeWidth="3" />
      <path d="M96 70v-10M96 140v-10M66 100h-10M136 100h-10M75 79l-7-7M117 121l7 7M117 79l7-7M75 121l-7 7" stroke="#F4EFE6" strokeWidth="3" strokeLinecap="round" />
      <text x="214" y="96" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="700" fontSize="28" fill="#F4EFE6">July</text>
      <path d="M170 120h90" stroke="#F4EFE6" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {/* window with sun */}
      <rect x="430" y="36" width="180" height="150" rx="6" fill="#FFD27A" stroke="#FFFDF8" strokeWidth="8" />
      <path d="M520 36v150" stroke="#FFFDF8" strokeWidth="6" />
      <circle cx="568" cy="96" r="34" fill="#FF9A3C" />
      <circle cx="568" cy="96" r="48" fill="#FF9A3C" opacity=".25" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${456 + i * 18} 170q6-10 0-20q-6-10 0-20`} stroke="#E46A2E" strokeWidth="3" fill="none" strokeLinecap="round" />)}
      {/* thermometer */}
      <rect x="350" y="50" width="22" height="110" rx="11" fill="#FFFDF8" />
      <rect x="357" y="62" width="8" height="84" rx="4" fill="#E04B3A" />
      <circle cx="361" cy="152" r="14" fill="#E04B3A" />
      <text x="361" y="40" textAnchor="middle" fontFamily="system-ui" fontWeight="800" fontSize="16" fill="#E04B3A">35°C</text>
      {/* student fanning at desk */}
      <Kid x={384} y={136} s={0.74} hair="short" hairColor="#3A2A22" top="#7FA6C9" mood="hot" hold="fan" />
      <rect x="360" y="266" width="200" height="14" fill="#A0744E" />
      <rect x="364" y="280" width="192" height="50" fill="#B98A5E" />
      <rect x="374" y="330" width="10" height="44" fill="#7A5434" /><rect x="536" y="330" width="10" height="44" fill="#7A5434" />
      {/* desk fan */}
      <g transform="translate(600 300)">
        <rect x="-4" y="0" width="8" height="40" fill={INK} /><rect x="-18" y="38" width="36" height="8" rx="3" fill={INK} />
        <circle cx="0" cy="-6" r="24" fill="#FFFDF8" />
        <path d="M0 -6l-14-10M0 -6l16-6M0 -6l-2 18" stroke="#9CC3E6" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* reporter */}
      <Reporter x={90} y={152} width={176} height={232} outfit={outfit} hold="notes" mood="hot" />
    </>
  )
}

const SCENES = { 'plastic-ban': Cafe, 'ai-homework': Homework, 'teen-social-media': Social, 'summer-vacation': Heat }

export default function Scene({ topicId, outfit, className }) {
  const S = SCENES[topicId] || Homework
  return (
    <div className="photo-wrap" style={{ height: '100%' }}>
    <svg viewBox="0 0 640 400" className={className} role="img" aria-label="Illustration of our reporter on assignment" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: 'auto' }}>
      <S outfit={outfit} />
    </svg>
    </div>
  )
}
