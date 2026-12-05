import { useState, useEffect } from 'react'
import { api } from './api'

// Everything that is different between the two logins is kept here.
const ROLES = {
  student: {
    tab: 'Student',
    title: 'Student login',
    idLabel: 'Student ID',
    placeholder: '2024-1-00001',
    demoUser: '2024-1-00001',
    demoPass: 'student@123',
    wrongRole: 'This is not a student account. Use the Research Coordinator login.',
  },
  coordinator: {
    tab: 'Research Coordinator',
    title: 'Research Coordinator login',
    idLabel: 'Username',
    placeholder: 'coordinator',
    demoUser: 'coordinator',
    demoPass: 'coord@123',
    wrongRole: 'This is not a coordinator account. Use the Student login.',
  },
}

export default function Login({ onLogin, onClose }) {
  const [role, setRole] = useState('student')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const r = ROLES[role]

  // Pressing Esc closes the popup.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Switching tabs clears the form.
  function pickRole(next) {
    setRole(next)
    setUsername('')
    setPassword('')
    setError('')
  }

  function fillDemo() {
    setUsername(r.demoUser)
    setPassword(r.demoPass)
    setError('')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      const user = await api.post('login.php', { username, password })
      // The account must match the tab that was chosen.
      if (user.role !== role) {
        await api.del('login.php')
        setError(r.wrongRole)
        return
      }
      onLogin(user)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-x" onClick={onClose} aria-label="Close">×</button>

        <p className="kicker">Login</p>
        <h2 className="display sm">{r.title}</h2>

        <div className="tabs">
          {Object.keys(ROLES).map((key) => (
            <button
              key={key}
              type="button"
              className={role === key ? 'active' : ''}
              onClick={() => pickRole(key)}
            >
              {ROLES[key].tab}
            </button>
          ))}
        </div>

        <form onSubmit={submit}>
          <label className="field">{r.idLabel}</label>
          <input
            placeholder={r.placeholder}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <label className="field">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn-red full">Log in</button>
        </form>

        {error && <p className="error">{error}</p>}

        <div className="demo">
          <p><strong>Demo account ({r.tab})</strong></p>
          <p>{r.idLabel}: <code>{r.demoUser}</code></p>
          <p>Password: <code>{r.demoPass}</code></p>
          <button type="button" className="btn-line" onClick={fillDemo}>Fill in</button>
        </div>
      </div>
    </div>
  )
}