import { useState, useEffect } from 'react'
import { api } from './api'

export default function MyProposals() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  // Rule 3: the server only sends this student's own proposals.
  useEffect(() => {
    api.get('proposals.php')
      .then(setRows)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <section className="section">
      <p className="kicker">Student</p>
      <h1 className="display lg">My<br />proposals</h1>
      <p className="muted">You only see the titles you submitted.</p>

      {error && <p className="error">{error}</p>}
      {rows === null && !error && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && <p className="muted" style={{ marginTop: 20 }}>No proposals yet.</p>}

      <div className="items">
        {rows && rows.map((p) => (
          <div className="item" key={p.id}>
            <div className="item-top">
              <h3>{p.title}</h3>
              <span className={'badge ' + p.status}>{p.status}</span>
            </div>
            <p className="meta">{p.program_name} · {p.submitted_at}</p>
          </div>
        ))}
      </div>
    </section>
  )
}