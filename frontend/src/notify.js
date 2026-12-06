// Keeps track of which proposal decisions the student has already seen.
// It is saved in the browser, one list per student.

function keyFor(studentId) {
  return 'thesisvault_seen_' + studentId
}

// Each proposal is remembered by its id and its time, so a reset database starts fresh.
function proposalKey(p) {
  return p.id + '|' + p.submitted_at
}

function readSeen(studentId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(studentId))) || {}
  } catch {
    return {}
  }
}

// Decided proposals (approved or rejected) that the student has not seen yet.
export function getUpdates(rows) {
  return rows.filter((p) => {
    if (p.status === 'pending') return false
    return readSeen(p.student_id)[proposalKey(p)] !== p.status
  })
}

// Remember the current status of every proposal as seen.
export function markSeen(rows) {
  if (rows.length === 0) return
  const seen = {}
  rows.forEach((p) => { seen[proposalKey(p)] = p.status })
  try {
    localStorage.setItem(keyFor(rows[0].student_id), JSON.stringify(seen))
  } catch {
    // If the browser blocks storage, the banner simply shows again next time.
  }
}