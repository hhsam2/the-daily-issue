import { useState } from 'react'
import { useStore, update } from '../lib/store.js'
import { SHOP, SLOTS, HAIRSTYLES, HAIR_COLORS } from '../lib/content.js'
import Reporter from '../components/Reporter.jsx'

export default function DressUp() {
  const s = useStore()
  const p = s.profile
  const [slot, setSlot] = useState('hair')
  const [preview, setPreview] = useState(p.outfit)
  const [buying, setBuying] = useState(null)
  const [msg, setMsg] = useState(null)

  const owned = (sl, id) => p.owned.includes(sl + ':' + id)
  const trying = JSON.stringify(preview) !== JSON.stringify(p.outfit)

  const wear = (sl, id) => {
    update((n) => { n.profile.outfit[sl] = id })
    setPreview((pv) => ({ ...pv, [sl]: id }))
  }
  const buy = () => {
    const { sl, item } = buying
    update((n) => {
      if (n.profile.xp < item.price) return
      n.profile.xp -= item.price
      n.profile.owned.push(sl + ':' + item.id)
      n.profile.outfit[sl] = item.id
    })
    setPreview((pv) => ({ ...pv, [sl]: item.id }))
    setMsg(`You bought the ${item.name}! −${item.price} XP`)
    setBuying(null)
  }

  return (
    <>
      <div className="row" style={{ alignItems: 'baseline', marginBottom: 6 }}>
        <h2 className="h-serif" style={{ fontSize: 32, margin: 0 }}>Dress Up</h2>
        <span className="spacer" />
        <span className="wallet">Your XP <b>{p.xp}</b></span>
      </div>
      <p className="muted" style={{ marginTop: 0 }}>Earn XP by writing, fixing, and publishing. Then spend it on new looks for your reporter. Tap an item to try it on.</p>

      <div className="dress">
        <div className="dress-left">
          <div className="stage">
            <Reporter outfit={preview} size={250} />
            {trying && <span className="trying">Trying on</span>}
          </div>
          {trying && (
            <button className="btn sm ghost" style={{ marginTop: 8 }} onClick={() => setPreview(p.outfit)}>Back to my current look</button>
          )}
          {msg && <div className="toast ok">{msg}</div>}
        </div>

        <div>
          <div className="tabs">
            {SLOTS.map(([k, label]) => (
              <button key={k} className={slot === k ? 'on' : ''} onClick={() => setSlot(k)}>{label}</button>
            ))}
          </div>
          {slot === 'hair' ? (
            <>
              <p className="small muted" style={{ marginTop: 0 }}>Hair is free. Change it as often as you like.</p>
              <div className="shop-grid">
                {HAIRSTYLES.map((h) => {
                  const wearing = p.outfit.hair === h.id
                  return (
                    <div key={h.id} className={'shop-card' + (preview.hair === h.id ? ' on' : '')} onClick={() => wear('hair', h.id)}>
                      <div className="shop-thumb face-thumb"><Reporter outfit={{ ...preview, hair: h.id, hat: 'no-hat' }} size={112} face /></div>
                      <div className="shop-name">{h.name}</div>
                      <div className="shop-price">Free</div>
                      {wearing ? <span className="stamp">Wearing</span> : <button className="btn sm">Wear</button>}
                    </div>
                  )
                })}
              </div>
              <p style={{ fontWeight: 700, margin: '20px 0 8px' }}>Hair color</p>
              <div className="opts">
                {HAIR_COLORS.map((c) => (
                  <button key={c.id} className={'swatch' + (p.outfit.hairColor === c.id ? ' on' : '')} style={{ background: c.color }} onClick={() => wear('hairColor', c.id)} aria-label={c.id + ' hair'} />
                ))}
              </div>
            </>
          ) : (
          <div className="shop-grid">
            {SHOP[slot].map((item) => {
              const has = owned(slot, item.id)
              const wearing = p.outfit[slot] === item.id
              const previewing = preview[slot] === item.id
              const short = item.price - p.xp
              return (
                <div key={item.id} className={'shop-card' + (previewing ? ' on' : '')} onClick={() => setPreview({ ...preview, [slot]: item.id })}>
                  <div className="shop-thumb"><Reporter outfit={{ ...preview, [slot]: item.id }} size={92} /></div>
                  <div className="shop-name">{item.name}</div>
                  <div className="shop-price">{item.price ? `${item.price} XP` : 'Free'}</div>
                  <div onClick={(e) => e.stopPropagation()}>
                    {wearing ? (
                      <span className="stamp">Wearing</span>
                    ) : has ? (
                      <button className="btn sm" onClick={() => wear(slot, item.id)}>Wear</button>
                    ) : short > 0 ? (
                      <button className="btn sm" disabled>Need {short} more XP</button>
                    ) : (
                      <button className="btn sm primary" onClick={() => setBuying({ sl: slot, item })}>Buy</button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          )}
        </div>
      </div>

      {buying && (
        <div className="overlay" onClick={() => setBuying(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Buy the {buying.item.name}?</h3>
            <div style={{ display: 'grid', placeItems: 'center', margin: '8px 0 12px' }}>
              <Reporter outfit={{ ...preview, [buying.sl]: buying.item.id }} size={140} />
            </div>
            <p style={{ margin: 0 }}>This costs <b>{buying.item.price} XP</b>. You will have <b>{p.xp - buying.item.price} XP</b> left.</p>
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
              <button className="btn ghost" onClick={() => setBuying(null)}>Not now</button>
              <button className="btn primary" onClick={buy}>Buy for {buying.item.price} XP</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
