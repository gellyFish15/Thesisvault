import { useState, useEffect } from 'react'
import { api } from './api'

export default function Archive() {
  const [programs, setPrograms] = useState([])
  const [rows, setRows] = useState(null)
  const [keyword, setKeyword] = useState('')
  const [year, setYear] = useState('')
  const [programId, setProgramId] = useState('')
  const [error, setError] = useState('')

  function search(e) {
    if (e) e.preventDefault()
    setError('')
    const q = new URLSearchParams()
    if (keyword.trim()) q.set('keyword', keyword.trim())
    if (year) q.set('year', year)
    if (programId) q.set('program_id', programId)
    const text = q.toString()
    api.get('research.php' + (text ? '?' + text : ''))
      .then(setRows)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    api.get('programs.php').then(setPrograms).catch(() => setPrograms([]))
    search()
  }, [])

  return (
    <section className="section">
      <p className="kicker">Archive</p>
      <h1 className="display lg">Approved<br />research</h1>
      <p className="muted">Search by keyword, year or program. This page is read only.</p>

      <form className="filters" onSubmit={search}>
        <div className="grow">
          <label>Keyword</label>
          <input placeholder="Title, author or abstract" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        </div>
        <div>
          <label>Year</label>
          <input type="number" placeholder="2022" value={year} onChange={(e) => setYear(e.target.value)} />
        </div>
        <div>
          <label>Program</label>
          <select value={programId} onChange={(e) => setProgramId(e.target.value)}>
            <option value="">All programs</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>{p.program_name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-red">Search</button>
      </form>

      {error && <p className="error">{error}</p>}
      {rows === null && !error && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && <p className="muted" style={{ marginTop: 20 }}>No research found.</p>}

      <div className="items">
        {rows && rows.map((r) => (
          <div className="item" key={r.id}>
            <div className="item-top">
              <h3>{r.title}</h3>
              <span className="badge approved">{r.year}</span>
            </div>
            <p className="meta">{r.authors} · {r.program_name}</p>
            {r.abstract && <p>{r.abstract}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}