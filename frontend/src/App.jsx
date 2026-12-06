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
import { getUpdates } from './notify'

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
  const [newCount, setNewCount] = useState(0)         // student: decisions not seen yet
  const [pendingCount, setPendingCount] = useState(0) // coordinator: proposals waiting

  // When the page opens, ask the API if we are already logged in.
  useEffect(() => {
    api.get('login.php')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // Coordinator: count the proposals that are still pending.
  function refreshPending() {
    api.get('proposals.php')
      .then((rows) => setPendingCount(rows.filter((p) => p.status === 'pending').length))
      .catch(() => setPendingCount(0))
  }

  // Count the numbers for the red badges when someone logs in.
  useEffect(() => {
    if (user && user.role === 'coordinator') {
      refreshPending()
      setNewCount(0)
    } else if (user && user.role === 'student') {
      setPendingCount(0)
      api.get('proposals.php')
        .then((rows) => {
          const count = getUpdates(rows).length
          setNewCount(count)
          // A student with new decisions is taken to My Proposals.
          if (count > 0) setPage('mine')
        })
        .catch(() => setNewCount(0))
    } else {
      setNewCount(0)
      setPendingCount(0)
    }
  }, [user])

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
    const badges = { mine: newCount, review: pendingCount }

    let content
    if (current === 'check') content = <CheckTitle />
    else if (current === 'archive') content = <Archive />
    else if (current === 'mine') content = <MyProposals onSeen={() => setNewCount(0)} />
        else if (current === 'review') content = <ReviewProposals onChange={setPendingCount} />
    else if (current === 'records') content = <ManageResearch />
    else if (current === 'programs') content = <ManagePrograms />

    return (
      <div className="page">
        <header className="nav">
          <div className="brand">THESISVAULT<sup>®</sup></div>
          <div className="nav-right">
            <span className="who">{user.full_name === roleName ? roleName : user.full_name + ' · ' + roleName}</span>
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
              {badges[i.key] > 0 && (
                <span className="dot">{badges[i.key] > 9 ? '9+' : badges[i.key]}</span>
              )}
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