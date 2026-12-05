import { useState, useEffect } from 'react'
import { api } from './api'

// Demo examples. Each one fills the form and says what should happen.
const EXAMPLES = [
  {
    label: 'Duplicate title',
    title: 'Online Enrollment System for Small Colleges',
    programId: '1',
    expect: 'Blocked with 409 (rule 7). It is 100% the same as an existing title.',
  },
  {
    label: 'New title',
    title: 'Fish Pond Water Quality Sensor Network',
    programId: '1',
    expect: 'Accepted and saved as pending (rules 5 and 7).',
  },
  {
    label: 'No program',
    title: 'Fish Pond Water Quality Sensor Network',
    programId: '',
    expect: 'Rejected: Program does not exist (rule 6).',
  },
]

export default function CheckTitle() {
  const [programs, setPrograms] = useState([])
  const [title, setTitle] = useState('')
  const [abstract, setAbstract] = useState('')
  const [programId, setProgramId] = useState('')
  const [result, setResult] = useState(null)   // the answer of the check
  const [message, setMessage] = useState(null) // { type: 'ok' or 'error', text }

  function useExample(ex) {
    setTitle(ex.title)
    setProgramId(ex.programId)
    setAbstract('')
    setResult(null)
    setMessage(null)
  }

  // Load the programs for the dropdown.
  useEffect(() => {
    api.get('programs.php').then(setPrograms).catch(() => setPrograms([]))
  }, [])

  // CHECK: ask the server for the closest existing titles.
  async function check() {
    setMessage(null)
    if (!title.trim()) {
      setMessage({ type: 'error', text: 'Type a title first.' })
      return
    }
    try {
      const data = await api.get('proposals.php?check=' + encodeURIComponent(title.trim()))
      setResult(data)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  // SUBMIT: send the proposal. PHP checks it again (rules 5, 6 and 7).
  async function submit() {
    setMessage(null)
    try {
      const saved = await api.post('proposals.php', {
        title,
        abstract,
        program_id: Number(programId),
      })
      setMessage({ type: 'ok', text: `Submitted. Status: ${saved.status}.` })
      setTitle('')
      setAbstract('')
      setResult(null)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
      // Rule 7: the server answers 409 with the closest titles.
      if (err.status === 409) {
        setResult({ limit: err.data.limit, blocked: true, closest: err.data.closest })
      }
    }
  }

  return (
    <section className="section">
      <p className="kicker">Student</p>
      <h1 className="display lg">Check &amp;<br />submit title</h1>
      <p className="muted">Check your title first. Then submit it for approval.</p>
      
      <div className="examples">
        <p className="kicker">Try these examples (demo)</p>
        <div className="chips">
          {EXAMPLES.map((ex) => (
            <button key={ex.label} type="button" className="chip" onClick={() => useExample(ex)}>
              {ex.label}
            </button>
          ))}
        </div>
        <ul className="expect">
          {EXAMPLES.map((ex) => (
            <li key={ex.label}><strong>{ex.label}:</strong> {ex.expect}</li>
          ))}
        </ul>
      </div>

      <div className="form">
        <label>Research title</label>
        <input
          placeholder="Type your proposed title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label>Program</label>
        <select value={programId} onChange={(e) => setProgramId(e.target.value)}>
          <option value="">Choose a program</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>{p.program_name}</option>
          ))}
        </select>

        <label>Abstract (optional)</label>
        <textarea
          placeholder="A short description of your research"
          value={abstract}
          onChange={(e) => setAbstract(e.target.value)}
        />

        <div className="btn-row">
          <button className="btn-black" onClick={check}>Check title</button>
          <button className="btn-red" onClick={submit}>Submit proposal</button>
        </div>

        {message && (
          <p className={message.type === 'ok' ? 'ok' : 'error'}>{message.text}</p>
        )}
      </div>

      {result && (
        <div className="result">
          <p className="kicker">Closest existing titles (limit {result.limit}%)</p>
          {result.blocked ? (
            <p className="error">Too similar. This title will be blocked.</p>
          ) : (
            <p className="ok">No title is too similar. You can submit.</p>
          )}
          <ul className="matches">
            {result.closest.map((c) => (
              <li key={c.id}>
                <span>{c.title}</span>
                <span className={c.similarity >= result.limit ? 'pct hot' : 'pct'}>
                  {c.similarity}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="muted" style={{ marginTop: 24, maxWidth: 720 }}>
        The server checks every proposal again, even if you skip the check button.
      </p>
    </section>
  )
}