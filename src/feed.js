import { allocator, active } from './plan.js'
import { resource, artFor } from './library.js'

const isYT = location.hostname === 'www.youtube.com'
const site = isYT ? 'youtube' : 'x'
const home = () => location.pathname === (isYT ? '/' : '/home')
const selectors = isYT
  ? 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer ytd-rich-item-renderer'
  : 'main [data-testid="primaryColumn"] article[data-testid="tweet"]'
const skip =
  'ytd-ad-slot-renderer,ytd-display-ad-renderer,ytd-promoted-sparkles-web-renderer,ytd-in-feed-ad-layout-renderer,[data-testid="placementTracking"],[data-testid="promotedIndicator"],[aria-label="Promoted"]'
function keyOf(el) {
  if (
    !el.getClientRects().length ||
    el.closest('[hidden],[aria-hidden="true"],[data-testid="placementTracking"]') ||
    el.querySelector(skip)
  )
    return
  if (!isYT && /^(Ad|Promoted|Sponsored)$/m.test(el.innerText)) return
  if (
    el.querySelector('video') &&
    ![...el.querySelectorAll('video')].every((v) => v.paused || v.muted)
  )
    return
  if (isYT && el.closest('ytd-rich-shelf-renderer')) return
  return el
    .querySelector(isYT ? 'a[href*="/watch?v="]' : 'a[href*="/status/"] time')
    ?.closest('a')
    ?.getAttribute('href')
}
const visible = new Map(),
  decisions = new Map()
let plan,
  next,
  changed = false,
  running = false,
  scheduled = 0
function send(event, topic) {
  if (chrome.runtime?.id)
    chrome.runtime.sendMessage({ event, site, topic, id: plan.id }).catch(() => {})
}
function expose(record) {
  if (!record.seen) {
    record.seen = true
    send('view', record.pick?.topic.name || '')
  }
}
function check(el) {
  const record = visible.get(el)
  if (!record) return
  clearTimeout(record.timer)
  if (document.visibilityState === 'visible' && record.inView && !record.seen) {
    record.timer = setTimeout(() => {
      if (el.isConnected && home() && active(plan)) expose(record)
    }, 700)
  }
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, intersectionRatio } of entries) {
      const record = visible.get(target)
      if (record) {
        record.inView = intersectionRatio >= 0.5
        check(target)
      }
    }
  },
  { threshold: [0.5] },
)
document.addEventListener('visibilitychange', () => {
  visible.forEach((_, el) => check(el))
  schedule()
})
function decorate(el, r) {
  const card = document.createElement('div')
  card.setAttribute('data-feedchanger', '')
  const root = card.attachShadow({ mode: 'closed' })
  const item = resource(r.pick.topic, r.pick.index, site, plan.diversity)
  const dark = isYT
    ? document.documentElement.hasAttribute('dark')
    : getComputedStyle(document.body).backgroundColor.match(/\d+/)?.[0] < 120
  const pos = el.style.position
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
  card.style.cssText =
    'position:absolute;inset:0;z-index:5;display:block;overflow:hidden;isolation:isolate;container-type:size;'
  const append = (parent, tag, text = '') => {
    const child = document.createElement(tag)
    child.textContent = text
    return parent.appendChild(child)
  }
  append(
    root,
    'style',
    `
    *{box-sizing:border-box} section{height:100%;justify-content:center;background:${dark ? '#202026' : '#f6f4ff'};color:${dark ? '#faf9ff' : '#201937'};font:14px/1.35 system-ui;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;border:1px solid #8b73dc55}
    header{display:flex;align-items:center;justify-content:space-between;gap:6px;color:${dark ? '#c1adff' : '#6141cd'};font-weight:700;font-size:12px}
    button{color:inherit;font:inherit;cursor:pointer;background:none;border:0;text-decoration:underline;padding:3px}
    a{color:inherit;text-decoration:none;display:flex;flex:1;min-height:0;flex-direction:column;gap:6px}
    a:hover strong{text-decoration:underline} strong{font-size:16px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    span{opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
    i{flex:1;max-height:260px;border-radius:10px;background-size:300% 300%;background-image:url("${chrome.runtime.getURL('covers.webp')}")}
    @container (max-height:190px){i{display:none}section{gap:3px;padding:6px 12px}strong{font-size:14px;-webkit-line-clamp:1}}
    @container (max-height:93px){span{display:none}}
  `,
  )
  const section = append(root, 'section')
  const header = append(section, 'header', '✦ FeedChanger')
  const restore = append(header, 'button', 'Show original')
  restore.type = 'button'
  const link = append(section, 'a')
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  const art = artFor(item.topic)
  append(link, 'i').style.backgroundPosition =
    (art % 3) * 50 + '% ' + Math.floor(art / 3) * 50 + '%'
  append(link, 'strong', item.title)
  append(link, 'span', item.source + ' · ' + item.topic.name)
  link.title = item.source + ' · ' + item.title
  link.href = item.url
  for (const name of ['click', 'pointerdown', 'mousedown', 'keydown', 'touchstart', 'auxclick'])
    card.addEventListener(name, (e) => e.stopPropagation())
  function opened() {
    expose(r)
    send('open', item.topic.name)
  }
  link.addEventListener('click', opened)
  link.addEventListener('auxclick', (e) => {
    if (e.button === 1) opened()
  })
  const children = new Set()
  r.refresh = () => {
    if (card.parentNode !== el) el.append(card)
    for (const child of el.children) {
      if (child !== card && child instanceof HTMLElement && !child.inert) {
        child.inert = true
        children.add(child)
      }
    }
  }
  r.undo = () => {
    card.remove()
    children.forEach((c) => (c.inert = false))
    el.style.position = pos
    r.refresh = null
    r.undo = null
  }
  restore.onclick = (e) => {
    e.stopPropagation()
    expose(r)
    send('restore', item.topic.name)
    r.restored = true
    r.undo()
  }
  r.refresh()
}
function release(el, r) {
  observer.unobserve(el)
  clearTimeout(r.timer)
  r.undo?.()
  r.mounted = false
  visible.delete(el)
}
function reset() {
  visible.forEach((r, el) => release(el, r))
  decisions.clear()
  running = false
}
function scan() {
  scheduled = 0
  if (!chrome.runtime?.id || !plan || !plan[site] || !active(plan) || !home()) {
    if (running) reset()
    return
  }
  if (!running) {
    next = allocator(
      plan,
      plan.topics.some((t) => t.rank?.length) ? 0 : Math.floor(Math.random() * 3),
    )
    running = true
  }
  const candidates = new Map()
  for (const el of document.querySelectorAll(selectors)) {
    const key = keyOf(el)
    if (key && el.offsetHeight >= 70 && el.offsetWidth >= 200) candidates.set(el, key)
  }
  visible.forEach((r, el) => {
    if (candidates.get(el) !== r.key) release(el, r)
  })
  candidates.forEach((key, el) => {
    if (visible.has(el)) {
      visible.get(el).refresh?.()
      return
    }
    let decision = decisions.get(key)
    if (!decision) {
      decision = { key, pick: next() }
      decisions.set(key, decision)
      if (decisions.size > 2000) decisions.delete(decisions.keys().next().value)
    }
    if (decision.mounted) return
    decision.mounted = true
    decision.inView = false
    visible.set(el, decision)
    if (decision.pick && !decision.restored) decorate(el, decision)
    observer.observe(el)
  })
}
function schedule() {
  if (!scheduled) scheduled = setTimeout(scan, 160)
}
new MutationObserver(() => {
  if (running || (plan?.enabled && home())) schedule()
}).observe(document.documentElement, { childList: true, subtree: true })
setInterval(() => {
  if (running || (plan?.enabled && home())) schedule()
}, 2500)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.plan) {
    changed = true
    reset()
    plan = changes.plan.newValue
    schedule()
  }
})
chrome.storage.local.get('plan').then((s) => {
  if (!changed) {
    plan = s.plan
    schedule()
  }
})
