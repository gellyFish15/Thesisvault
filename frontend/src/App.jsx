import { useState, useEffect } from 'react'
import { api } from './api'
import Home from './Home'
import Login from './Login'
import CheckTitle from './CheckTitle'
import MyProposals from './MyProposals'
import Archive from './Archive'
import ReviewProposals from './ReviewProposals'
import ManageResearch from './ManageResearch'
import ManagePrograms from './ManagePrograms'

// The menu: each role only sees its own pages.
const MENU = {
  student: [
    { key: 'check', label: 'Check & Submit Title' },
    { key: 'archive', label: 'Archive' },
    { key: 'mine', label: 'My Proposals' },
  ],
  coordinator: [
    { key: 'review', label: 'Review Proposals' },
    { key: 'records', label: 'Manage Research' },
    { key: 'programs', label: 'Manage Programs' },
  ],
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showLogin, setShowLogin] = useState(false)
  const [page, setPage] = useState(null)

  // When the page opens, ask the API if we are already logged in.
  useEffect(() => {
    api.get('login.php')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function logout() {
    await api.del('login.php')
    setUser(null)
    setPage(null)
  }

  function handleLogin(u) {
    setUser(u)
    setPage(null)
    setShowLogin(false)
  }

  if (loading) {
    return <div className="page"><p className="muted pad">Loading...</p></div>
  }

  // Logged in: menu on top, page below.
  if (user) {
    const items = MENU[user.role] || []
    const current = page || (items[0] && items[0].key)
    const roleName = user.role === 'coordinator' ? 'Research Coordinator' : 'Student'

    let content
    if (current === 'check') content = <CheckTitle />
    else if (current === 'archive') content = <Archive />
    else if (current === 'mine') content = <MyProposals />
    else if (current === 'review') content = <ReviewProposals />
    else if (current === 'records') content = <ManageResearch />
    else if (current === 'programs') content = <ManagePrograms />
    else {
      const label = items.find((i) => i.key === current)?.label
      content = (
        <section className="section">
          <h1 className="display lg">{label}</h1>
          <p className="muted">This page is built next.</p>
        </section>
      )
    }

    return (
      <div className="page">
        <header className="nav">
          <div className="brand">THESISVAULT<sup>®</sup></div>
          <div className="nav-right">
            <span className="who">{user.full_name} · {roleName}</span>
            <button className="btn-line" onClick={logout}>Log out</button>
          </div>
        </header>
        <div className="subnav">
          {items.map((i) => (
            <button
              key={i.key}
              className={current === i.key ? 'active' : ''}
              onClick={() => setPage(i.key)}
            >
              {i.label}
            </button>
          ))}
        </div>
        {content}
      </div>
    )
  }

  // Not logged in: front page, and the login popup when LOGIN is clicked.
  return (
    <>
      <Home onLoginClick={() => setShowLogin(true)} />
      {showLogin && <Login onLogin={handleLogin} onClose={() => setShowLogin(false)} />}
    </>
  )
}