import { useState, useEffect } from 'react'
import { api } from './api'

const FILTERS = ['pending', 'approved', 'rejected', 'all']

export default function ReviewProposals({ onChange }) {
  const [rows, setRows] = useState([])
  const [filter, setFilter] = useState('pending')
  const [message, setMessage] = useState('')

  // Loads the list, then tells the menu how many are still pending.
  function load() {
    api.get('proposals.php')
      .then((data) => {
        setRows(data)
        if (onChange) onChange(data.filter((p) => p.status === 'pending').length)
      })
      .catch((err) => setMessage(err.message))
  }

  useEffect(() => { load() }, [])

  // Rule 4: only the coordinator can approve or reject. PHP checks it too.
  async function decide(id, status) {
    setMessage('')
    try {
      await api.put('proposals.php?id=' + id, { status })
      load()
    } catch (err) {
      setMessage(err.message)
    }
  }

  const shown = filter === 'all' ? rows : rows.filter((r) => r.status === filter)

  return (
    <section className="section">
      <p className="kicker">Research Coordinator</p>
      <h1 className="display lg">Review<br />proposals</h1>
      <p className="muted">Approve or reject the titles students submitted.</p>

      <div className="chips" style={{ marginTop: 20 }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={filter === f ? 'chip on' : 'chip'}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {message && <p className="error">{message}</p>}

      <div className="items">
        {shown.length === 0 && <p className="muted">Nothing to show here.</p>}
        {shown.map((p) => (
          <div className="item" key={p.id}>
            <div className="item-top">
              <h3>{p.title}</h3>
              <span className={'badge ' + p.status}>{p.status}</span>
            </div>
            <p className="meta">Student {p.username} · {p.program_name} · {p.submitted_at}</p>
            {p.abstract && <p>{p.abstract}</p>}
            {p.status === 'pending' && (
              <div className="item-actions">
                <button className="btn-black btn-sm" onClick={() => decide(p.id, 'approved')}>Approve</button>
                <button className="btn-line btn-sm" onClick={() => decide(p.id, 'rejected')}>Reject</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}