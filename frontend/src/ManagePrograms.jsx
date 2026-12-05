import { useState, useEffect } from 'react'
import { api } from './api'

export default function ManagePrograms() {
  const [rows, setRows] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editId, setEditId] = useState(null)
  const [message, setMessage] = useState(null)

  function load() {
    api.get('programs.php')
      .then(setRows)
      .catch((err) => setMessage({ type: 'error', text: err.message }))
  }

  useEffect(() => { load() }, [])

  function reset() {
    setName('')
    setDescription('')
    setEditId(null)
  }

  // Add a new program, or save the one being edited.
  async function save() {
    setMessage(null)
    try {
      if (editId) {
        await api.put('programs.php?id=' + editId, { program_name: name, description })
      } else {
        await api.post('programs.php', { program_name: name, description })
      }
      setMessage({ type: 'ok', text: editId ? 'Program updated.' : 'Program added.' })
      reset()
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  // Fills the form with the program, then scrolls up so you can see the form.
  function edit(p) {
    setEditId(p.id)
    setName(p.program_name)
    setDescription(p.description || '')
    setMessage(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // The server refuses with 409 if the program still has research records.
  async function remove(p) {
    if (!window.confirm('Delete ' + p.program_name + '?')) return
    setMessage(null)
    try {
      await api.del('programs.php?id=' + p.id)
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <section className="section">
      <p className="kicker">Research Coordinator</p>
      <h1 className="display lg">Manage<br />programs</h1>
      <p className="muted">Add, edit or delete the programs.</p>

      <div className="form">
        <label>{editId ? 'Edit program' : 'New program'}</label>
        <input
          placeholder="Program name (example: BSIT)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label>Description</label>
        <input
          placeholder="Bachelor of Science in..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="btn-row">
          <button className="btn-red" onClick={save}>{editId ? 'Save changes' : 'Add program'}</button>
          {editId && <button className="btn-line" onClick={reset}>Cancel</button>}
        </div>
        {message && <p className={message.type === 'ok' ? 'ok' : 'error'}>{message.text}</p>}
      </div>

      <div className="items">
        {rows.map((p) => (
          <div className="item" key={p.id}>
            <div className="item-top">
              <h3>{p.program_name}</h3>
            </div>
            <p className="meta">{p.description}</p>
            <div className="item-actions">
              <button className="btn-black btn-sm" onClick={() => edit(p)}>Edit</button>
              <button className="btn-line btn-sm" onClick={() => remove(p)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}