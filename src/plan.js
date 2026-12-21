import { library, kindFor, catalog } from './library.js'
export function topic(name, weight, kind = kindFor(name), query = '') {
  return { name, weight, kind, query }
}
export const initial = {
  goal: 'I want to understand economics, AI and entrepreneurship, while keeping up with current affairs, tennis and Formula 1.',
  mode: 'Balanced',
  intensity: 30,
  until: '',
  youtube: true,
  x: true,
  diversity: false,
  enabled: false,
  topics: [35, 20, 15, 10, 10, 10].map((weight, i) => {
    const kind = Object.keys(library)[i]
    return topic(library[kind].name, weight, kind)
  }),
}
export function day(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')
}
export const expired = (p) => !!p.until && p.until < day()
export const active = (p) => p.enabled && !expired(p)
export function normalize(rows, total = 100) {
  if (!rows.length) return []
  const sum = rows.reduce((a, t) => a + t.weight, 0)
  const raw = rows.map((t) => total * (sum ? t.weight / sum : 1 / rows.length))
  const base = raw.map(Math.floor)
  const priority = raw.map((n, i) => ({ i, r: n - base[i] })).sort((a, b) => b.r - a.r)
  for (let i = 0, left = total - base.reduce((a, b) => a + b, 0); i < left; i++)
    base[priority[i].i]++
  return rows.map((t, i) => ({ ...t, weight: base[i] }))
}
export function adjust(rows, i, amount) {
  if (rows.length === 1) return normalize(rows)
  const weight = Math.max(0, Math.min(100, Math.round(amount)))
  const others = normalize(
    rows.filter((_, j) => j !== i),
    100 - weight,
  )
  others.splice(i, 0, { ...rows[i], weight })
  return others
}
export function modePlan(p, mode) {
  const presets = {
    Balanced: [30, 1, 1],
    Study: [50, 2, 0.15],
    Productivity: [40, 1.5, 0.4],
    Relaxation: [15, 0.5, 3],
    Discovery: [35, 1, 1],
  }
  const [intensity, work, fun] = presets[mode]
  return {
    ...p,
    mode,
    intensity,
    diversity: mode === 'Discovery',
    topics: normalize(
      p.topics.map((t) => {
        const base = initial.topics.find((i) => i.kind === t.kind)?.weight || 25
        return {
          ...t,
          weight:
            mode === 'Discovery' ? 1 : base * (['sports', 'fun'].includes(t.kind) ? fun : work),
        }
      }),
    ),
  }
}
// Largest cumulative deficit first. Placement is independent of topic selection.
export function allocator(p, seed = 0) {
  const counts = p.topics.map(() => 0)
  let slots = 0,
    placed = 0
  return () => {
    if (Math.round((++slots * p.intensity) / 100) <= placed) return null
    placed++
    const scores = p.topics.map((t, i) => placed * t.weight - 100 * counts[i])
    const i = scores.indexOf(Math.max(...scores))
    return { topic: p.topics[i], index: seed + counts[i]++ }
  }
}
export function deadline(text, now = new Date()) {
  const date = new Date(now)
  const iso = text.match(/\b(20\d\d-\d\d-\d\d)\b/)
  if (iso && day(new Date(iso[1] + 'T12:00')) === iso[1]) return iso[1]
  const named = text.match(
    /(?:until|through|by|ends?|on)\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d\d))?/i,
  )
  if (named) {
    const m = 'jan feb mar apr may jun jul aug sep oct nov dec'.indexOf(named[1].toLowerCase()) / 4
    date.setFullYear(Number(named[3] || now.getFullYear()), m, +named[2])
    if (date.getMonth() !== m) return ''
    if (!named[3] && day(date) < day(now)) date.setFullYear(date.getFullYear() + 1)
    return day(date)
  }
  const rel = text.match(
    /(?:for|next|in)\s+(\d{1,3}|one|two|three|four|a)\s+(weeks?|days?|months?)/i,
  )
  if (!rel) return ''
  const n = Number(rel[1]) || { one: 1, two: 2, three: 3, four: 4, a: 1 }[rel[1].toLowerCase()]
  if (/^month/i.test(rel[2])) date.setMonth(date.getMonth() + n)
  else date.setDate(date.getDate() + n * (/^week/i.test(rel[2]) ? 7 : 1))
  return day(date)
}
export function parseGoal(text, p, ai) {
  const goal = text.trim()
  const pct = [...goal.matchAll(/(\d{1,3})\s*%/g)]
  const intensity = pct.length === 1 ? Math.max(0, Math.min(100, +pct[0][1])) : p.intensity
  const study = /\b(exam|study|studying|practice|test|homework)\b/i.test(goal)
  const clauses = goal
    .replace(
      /(?:until|through|by|ends?|on)\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+20\d\d)?/gi,
      '',
    )
    .replace(
      /(?:for|in|next)\s+(?:the\s+next\s+)?(?:\d{1,3}|one|two|three|four|a)\s+(?:weeks?|days?|months?)/gi,
      '',
    )
    .split(/[.,;!?]|\b(?:and|but|while)\b/i)
  const topics = []
  const push = (t) => {
    if (
      t.name &&
      !topics.some((x) => x.name.toLowerCase() === t.name.toLowerCase()) &&
      topics.length < 10
    )
      topics.push(t)
  }
  if (ai) {
    for (const t of ai) {
      if (!t || typeof t.name !== 'string' || !t.name.trim() || !(t.weight > 0 && t.weight <= 100))
        continue
      const name = t.name.trim().slice(0, 48)
      const kind = kindFor(name)
      const query = String(t.query || name).slice(0, 100)
      const rank = (Array.isArray(t.picks) ? t.picks : [])
        .map((i) => catalog[i]?.[2])
        .filter((id) => library[kind]?.videos.some((v) => v[2] === id))
      const row = topic(
        name,
        Number(t.weight),
        kind,
        rank.length || name === library[kind]?.name ? '' : query,
      )
      row.discovery = query
      row.rank = rank
      push(row)
    }
  }
  if (!topics.length) {
    for (const s of clauses) {
      if (/\b(no|avoid|exclude|remove|block|without|reduce|less|stop)\b/i.test(s)) continue
      const share = pct.length > 1 ? Number(s.match(/(\d+)\s*%/)?.[1]) : 0
      const kinds = Object.keys(library).filter((k) => library[k].match.test(s))
      for (const k of kinds) {
        const key = library[k]
        const weight = share || initial.topics.find((t) => t.kind === k)?.weight || 30
        push(topic(key.name, weight, k))
      }
      if (!kinds.length) {
        const name = s
          .replace(
            /^.*?\b(?:learn|about|study|master|practice|explore|keep|learning|studying|improve|understand|more|focus on|related to|devoted to|covering)\s+/i,
            '',
          )
          .replace(/\d+\s*%|[.!?]/g, '')
          .trim()
        if (
          name.length > 1 &&
          !/^(these|those|these topics|it|this topic|\d+)$|\b(until|through|feed|recommendations?|content|days?|weeks?|months?)\b/i.test(
            name,
          )
        )
          push(topic(name.slice(0, 48), share || 20, 'custom'))
      }
    }
  }
  if (!topics.length) push(topic(goal.slice(0, 48), 100, 'custom'))
  return {
    ...p,
    goal,
    intensity,
    until: deadline(goal),
    mode: study ? 'Study' : 'Custom',
    topics: normalize(topics),
  }
}
export async function smartTopics(text, signal) {
  const model = globalThis.LanguageModel
  if (!model) throw Error('Chrome AI is unavailable')
  const session = await model.create({ signal })
  try {
    const schema = {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          weight: { type: 'integer' },
          query: { type: 'string' },
          picks: { type: 'array', items: { type: 'integer' } },
        },
        required: ['name', 'weight', 'query', 'picks'],
      },
    }
    const menu = catalog.map(([name, source], i) => i + ' ' + name + ' (' + source + ')').join('\n')
    return JSON.parse(
      await session.prompt(
        'Choose picks as an ordered array of integer indices of relevant videos in this catalog, or [] if none. Catalog\n' +
          menu +
          '\nPlan 1 to 6 positive learning topics only. Group AP Statistics subtopics as AP Statistics. Exclude unwanted subjects. Return JSON array with name, relative integer weight (total 100), and concise specific educational search query for each. Goal: ' +
          text,
        { responseConstraint: schema, signal },
      ),
    )
  } finally {
    session.destroy()
  }
}
