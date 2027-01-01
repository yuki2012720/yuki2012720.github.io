(() => {
  if (window.__hangetsuInsights || location.hostname !== 'yuki12720.org' || navigator.webdriver || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
  window.__hangetsuInsights = true
  const endpoint = '/api/insights/collect'
  let visit, active = 0, visibleSince = 0, sent = false, maxScroll = 0, lastPath = ''
  const day = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
  const eligible = () => !/^\/(api|editor|admin|insights)(\/|$)/.test(location.pathname)
  const ignored = () => { try { return localStorage.getItem('hangetsu-insights-optout') === '1' } catch { return false } }
  function visitor() {
    const key = 'hangetsu-daily-visitor'
    try {
      const old = JSON.parse(localStorage.getItem(key) || 'null')
      if (old?.day === day() && typeof old.id === 'string') return old.id
      const next = { day: day(), id: crypto.randomUUID() }
      localStorage.setItem(key, JSON.stringify(next))
      return next.id
    } catch { return crypto.randomUUID() }
  }
  function elapsed() { return active + (visibleSince ? Math.max(0, performance.now() - visibleSince) : 0) }
  function send(final = false) {
    if (!visit || ignored()) return
    const body = JSON.stringify({ ...visit, activeMs: Math.floor(elapsed()), scroll: maxScroll })
    if (final && navigator.sendBeacon?.(endpoint, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) { sent = true; return }
    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body, credentials: 'omit', keepalive: true }).then(r => { if (r.ok) sent = true }).catch(() => {})
  }
  function start() {
    visit = null
    lastPath = location.pathname
    if (!eligible() || ignored()) return
    active = 0; maxScroll = 0; sent = false
    visibleSince = document.visibilityState === 'visible' ? performance.now() : 0
    let referrer = ''
    try { referrer = new URL(document.referrer).origin } catch {}
    visit = { id: crypto.randomUUID(), visitor: visitor(), path: location.pathname, title: document.title.slice(0, 200), referrer, day: day() }
    if (visibleSince) send()
  }
  function changePage() { if (location.pathname !== lastPath) { send(true); start() } }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (visibleSince) active += performance.now() - visibleSince
      visibleSince = 0
      send(true)
    } else {
      if (visit?.day !== day()) start()
      visibleSince = performance.now()
      if (!sent) send()
    }
  })
  window.addEventListener('scroll', () => {
    const article = document.querySelector('article') || document.querySelector('main') || document.documentElement
    const end = article.getBoundingClientRect().bottom + window.scrollY - window.innerHeight
    maxScroll = Math.max(maxScroll, end > 0 ? Math.min(100, Math.round(window.scrollY / end * 100)) : 100)
  }, { passive: true })
  window.addEventListener('pagehide', () => {
    if (visibleSince) active += performance.now() - visibleSince
    visibleSince = 0
    send(true)
  })
  window.addEventListener('pageshow', event => { if (event.persisted) { if (visit?.day !== day()) start(); visibleSince = document.visibilityState === 'visible' ? performance.now() : 0 } })
  window.addEventListener('popstate', changePage)
  document.addEventListener('pjax:complete', changePage)
  document.addEventListener('pjax:success', changePage)
  setInterval(() => {
    changePage()
    if (document.visibilityState !== 'visible') return
    if (visit?.day !== day()) start()
    else send()
  }, 30000)
  start()
})()
