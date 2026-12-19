// SQLite saves time as "2026-12-18 09:15:00" in UTC. Convert it to a JS Date.
export function parseDate(s) {
  return new Date(s.replace(' ', 'T') + 'Z')
}

// "just now", "5 min ago", "3 hr ago", "2 days ago", or a date
export function timeAgo(s) {
  const seconds = Math.floor((Date.now() - parseDate(s)) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return parseDate(s).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

// Full date for the editor: "18 Dec 2026, 5:20 pm"
export function fullDate(s) {
  return parseDate(s).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  })
}

// First ~90 characters of the content, on one line
export function preview(content, length = 90) {
  const text = content.replace(/\s+/g, ' ').trim()
  if (!text) return 'No additional text'
  return text.length > length ? text.slice(0, length) + '…' : text
}