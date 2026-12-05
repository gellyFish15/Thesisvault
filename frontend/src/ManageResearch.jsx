import { useState, useEffect } from 'react'
import { api } from './api'

const EMPTY = { title: '', authors: '', year: '', abstract: '', pdf_file: '', program_id: '' }

// Demo examples shown on the right side of the form.
const EXAMPLES = [
  {
    label: 'Valid record',
    programName: 'BSIT',
    expect: 'Saved. The new record appears at the top of the list.',
    data: {
      title: 'Barangay Waste Segregation Tracking App',
      authors: 'Maria Santos, Juan Reyes',
      year: '2024',
      abstract: 'A web app that helps barangays record and track household waste segregation.',
      pdf_file: 'waste-tracker.pdf',
      program_id: '1',
    },
  },
  {
    label: 'Invalid year',
    programName: 'BSIT',
    expect: 'Rejected by the server with 422: year must be between 1990 and 2100.',
    data: {
      title: 'Old Record Test',
      authors: 'Test Author',
      year: '1800',
      abstract: '',
      pdf_file: 'old.pdf',
      program_id: '1',
    },
  },
]

export default function ManageResearch() {
  const [rows, setRows] = useState([])
  const [programs, setPrograms] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [message, setMessage] = useState(null)

  function load() {
    api.get('research.php')
      .then(setRows)
      .catch((err) => setMessage({ type: 'error', text: err.message }))
  }

  useEffect(() => {
    api.get('programs.php').then(setPrograms).catch(() => setPrograms([]))
    load()
  }, [])

  // Changes one field of the form.
  function set(field, value) {
    setForm({ ...form, [field]: value })
  }

  function reset() {
    setForm(EMPTY)
    setEditId(null)
  }

  // Fills the form with an example.
  function fillExample(ex) {
    setForm(ex.data)
    setEditId(null)
    setMessage(null)
  }

  // Add a new record, or save the one being edited. PHP checks the rules.
  async function save() {
    setMessage(null)
    const body = { ...form, year: Number(form.year), program_id: Number(form.program_id) }
    try {
      if (editId) {
        await api.put('research.php?id=' + editId, body)
      } else {
        await api.post('research.php', body)
      }
      setMessage({ type: 'ok', text: editId ? 'Record updated.' : 'Record added.' })
      reset()
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  function edit(r) {
    setEditId(r.id)
    setForm({
      title: r.title,
      authors: r.authors,
      year: String(r.year),
      abstract: r.abstract || '',
      pdf_file: r.pdf_file || '',
      program_id: String(r.program_id),
    })
    setMessage(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function remove(r) {
    if (!window.confirm('Delete "' + r.title + '"?')) return
    setMessage(null)
    try {
      await api.del('research.php?id=' + r.id)
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <section className="section">
      <p className="kicker">Research Coordinator</p>
      <h1 className="display lg">Manage<br />research</h1>
      <p className="muted">Add, edit or delete the research records.</p>

      <div className="split">
        <div className="form">
          <label>{editId ? 'Edit record' : 'New record'}</label>
          <input placeholder="Title" value={form.title} onChange={(e) => set('title', e.target.value)} />

          <label>Authors</label>
          <input placeholder="Author names" value={form.authors} onChange={(e) => set('authors', e.target.value)} />

          <label>Year</label>
          <input type="number" placeholder="2024" value={form.year} onChange={(e) => set('year', e.target.value)} />

          <label>Program</label>
          <select value={form.program_id} onChange={(e) => set('program_id', e.target.value)}>
            <option value="">Choose a program</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>{p.program_name}</option>
            ))}
          </select>

          <label>Abstract</label>
          <textarea placeholder="A short description" value={form.abstract} onChange={(e) => set('abstract', e.target.value)} />

          <label>PDF file name</label>
          <input placeholder="sample.pdf" value={form.pdf_file} onChange={(e) => set('pdf_file', e.target.value)} />

          <div className="btn-row">
            <button className="btn-red" onClick={save}>{editId ? 'Save changes' : 'Add record'}</button>
            {editId && <button className="btn-line" onClick={reset}>Cancel</button>}
          </div>
          {message && <p className={message.type === 'ok' ? 'ok' : 'error'}>{message.text}</p>}
        </div>

        <aside className="example-card">
          <p className="kicker">Example record (demo)</p>
          {EXAMPLES.map((ex) => (
            <div className="example" key={ex.label}>
              <h4>{ex.label}</h4>
              <dl>
                <dt>Title</dt><dd>{ex.data.title}</dd>
                <dt>Authors</dt><dd>{ex.data.authors}</dd>
                <dt>Year</dt><dd>{ex.data.year}</dd>
                <dt>Program</dt><dd>{ex.programName}</dd>
                <dt>Abstract</dt><dd>{ex.data.abstract || '(empty)'}</dd>
                <dt>PDF</dt><dd>{ex.data.pdf_file}</dd>
              </dl>
              <p className="expect-text">{ex.expect}</p>
              <button type="button" className="btn-black btn-sm" onClick={() => fillExample(ex)}>
                Use this example
              </button>
            </div>
          ))}
        </aside>
      </div>

      <div className="items">
        {rows.map((r) => (
          <div className="item" key={r.id}>
            <div className="item-top">
              <h3>{r.title}</h3>
              <span className="badge approved">{r.year}</span>
            </div>
            <p className="meta">{r.authors} · {r.program_name}</p>
            <div className="item-actions">
              <button className="btn-black btn-sm" onClick={() => edit(r)}>Edit</button>
              <button className="btn-line btn-sm" onClick={() => remove(r)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}