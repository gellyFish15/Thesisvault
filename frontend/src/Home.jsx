import { useState } from 'react'

// The front page. It has icons instead of photos, and a LOGIN button in the top bar.

function BooksIcon({ size = 150 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor"
         strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="42" width="48" height="10" rx="2" />
      <rect x="12" y="30" width="42" height="10" rx="2" />
      <rect x="6" y="18" width="44" height="10" rx="2" />
      <path d="M16 47h6M20 35h6M14 23h6" />
    </svg>
  )
}

// What each role can do. The titles match the menu buttons after login.
const ROLES = [
  {
    name: 'Student',
    intro: 'Looks for past research and proposes a new title.',
    items: [
      { title: 'Check & Submit Title', text: 'See the closest existing titles, then submit your proposal.' },
      { title: 'Archive', text: 'Search approved research by keyword, year and program.' },
      { title: 'My Proposals', text: 'Follow the status of your own titles.' },
    ],
  },
  {
    name: 'Research Coordinator',
    intro: 'Keeps the archive and decides on proposals.',
    items: [
      { title: 'Review Proposals', text: 'Approve or reject the titles students submit.' },
      { title: 'Manage Research', text: 'Add, edit or delete research records.' },
      { title: 'Manage Programs', text: 'Add, edit or delete programs.' },
    ],
  },
]

// Example only: this is what the title checker shows.
const PREVIEW = [
  { title: 'Online Enrollment System for Small Colleges', similarity: 100 },
  { title: 'Reading Comprehension Strategies for Grade 6 Learners', similarity: 35.4 },
]
const LIMIT = 60

export default function Home({ onLoginClick }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="page">
      <header className="nav">
        <a className="nav-left" href="#home" onClick={() => setMenuOpen(false)}>
          <div className="brand">THESISVAULT<sup>®</sup></div>
          <div className="brand-sub">Research archive<br />Title checker</div>
        </a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#roles" onClick={() => setMenuOpen(false)}>Roles</a>
          <a href="#preview" onClick={() => setMenuOpen(false)}>Preview</a>
        </nav>
        <div className="nav-right">
          <button className="btn-nav" onClick={onLoginClick}>Login</button>
          <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
      </header>

      <section className="hero" id="home">
        <div>
          <p className="kicker">01 / 03</p>
          <h1 className="display xl">Know<br />before you<br />propose</h1>
          <p className="lead">Search years of capstone research. Check your title before you submit it.</p>
          <button className="btn-red" onClick={onLoginClick}>Log in →</button>
        </div>
        <div className="hero-art">
          <div className="circle" />
          <div className="icon"><BooksIcon /></div>
          <span className="script">Check first.</span>
          <span className="cross" style={{ top: '30%', left: '2%' }}>+</span>
          <span className="cross" style={{ bottom: '12%', right: '6%' }}>+</span>
        </div>
      </section>

      <section className="section" id="roles">
        <p className="kicker"><span className="num">02</span>Who uses it</p>
        <h2 className="display lg">Two roles</h2>
        <div className="roles">
          {ROLES.map((r) => (
            <div className="role" key={r.name}>
              <h3 className="display md">{r.name}</h3>
              <p className="muted">{r.intro}</p>
              <ul>
                {r.items.map((i) => (
                  <li key={i.title}>
                    <strong>{i.title}</strong>
                    <span>{i.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section alt" id="preview">
        <p className="kicker"><span className="num">03</span>See it in action</p>
        <h2 className="display lg">Check before<br />you submit</h2>
        <div className="preview">
          <p className="preview-label">Example title</p>
          <div className="preview-input">Online Enrollment System for Small Colleges</div>

          <p className="preview-label">Closest existing titles (limit {LIMIT}%)</p>
          <ul className="matches">
            {PREVIEW.map((m) => (
              <li key={m.title}>
                <span>{m.title}</span>
                <span className={m.similarity >= LIMIT ? 'pct hot' : 'pct'}>{m.similarity}%</span>
              </li>
            ))}
          </ul>

          <p className="error">Too similar. This title would be blocked.</p>
          <p className="muted preview-note">Example only. Log in to check your own title.</p>
        </div>
      </section>

      <footer className="footer">
        <span>ThesisVault®</span>
        <span>Gelle Nicole Sario · BSIT-3D</span>
        <span>© 2026</span>
      </footer>
    </div>
  )
}