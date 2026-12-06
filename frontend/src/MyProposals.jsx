import { useState, useEffect } from 'react'
import { api } from './api'
import { getUpdates, markSeen } from './notify'

export default function MyProposals({ onSeen }) {
  const [rows, setRows] = useState(null)
  const [updates, setUpdates] = useState([])
  const [error, setError] = useState('')

  // Rule 3: the server only sends this student's own proposals.
  useEffect(() => {
    api.get('proposals.php')
      .then((data) => {
        setRows(data)
        setUpdates(getUpdates(data)) // the banner for this visit
        markSeen(data)               // the student is looking at them now
        if (onSeen) onSeen()         // clears the red number on the menu
      })
      .catch((err) => setError(err.message))
  }, [])

  const isNew = (p) => updates.some((u) => u.id === p.id)

  return (
    <section className="section">
      <p className="kicker">Student</p>
      <h1 className="display lg">My<br />proposals</h1>
      <p className="muted">You only see the titles you submitted.</p>

      {updates.length > 0 && (
        <div className="notice">
          <p className="kicker">New update{updates.length > 1 ? 's' : ''}</p>
          {updates.map((u) => (
            <p key={u.id} className={u.status === 'approved' ? 'ok' : 'error'}>
              Your proposal "{u.title}" was {u.status} by the research coordinator.
            </p>
          ))}
          <button className="btn-black btn-sm" onClick={() => setUpdates([])}>Got it</button>
        </div>
      )}

      {error && <p className="error">{error}</p>}
      {rows === null && !error && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && <p className="muted" style={{ marginTop: 20 }}>No proposals yet.</p>}

      <div className="items">
        {rows && rows.map((p) => (
          <div className="item" key={p.id}>
            <div className="item-top">
              <h3>{p.title}{isNew(p) && <span className="tag">New</span>}</h3>
              <span className={'badge ' + p.status}>{p.status}</span>
            </div>
            <p className="meta">{p.program_name} · {p.submitted_at}</p>
          </div>
        ))}
      </div>
    </section>
  )
}