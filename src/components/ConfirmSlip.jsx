// Newspaper-style confirm box ("Editor's desk" notice slip)
export default function ConfirmSlip({ title, lines = [], keep = 'Cancel', confirm = 'Delete', onConfirm, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="slip" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <p className="slip-kicker">Editor’s desk</p>
        <h3 className="slip-title">{title}</h3>
        <div className="slip-body">{lines.map((l) => <p key={l}>{l}</p>)}</div>
        <div className="slip-actions">
          <button onClick={onClose} autoFocus>{keep}</button>
          <button className="danger" onClick={() => { onConfirm(); onClose() }}>{confirm}</button>
        </div>
      </div>
    </div>
  )
}
