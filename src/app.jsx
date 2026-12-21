import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  SlidersHorizontal,
  Compass,
  ChartNoAxesColumn,
  Settings,
  Layers,
  ChevronDown,
  Check,
  ArrowUpRight,
  Sparkles,
  Pencil,
  CalendarDays,
  Plus,
  TrendingUp,
  BrainCircuit,
  Rocket,
  Globe2,
  Trophy,
  Clapperboard,
  ChartSpline,
  CodeXml,
  BookOpen,
  Ellipsis,
  Info,
  ArrowRight,
  RefreshCw,
  X,
  Pause,
  Play,
  Trash2,
  ShieldCheck,
  Download,
  ChartPie,
  Eye,
  MousePointerClick,
  GraduationCap,
  Briefcase,
  Armchair,
  Scale,
  LoaderCircle,
  Search,
} from 'lucide-react'
import {
  initial,
  topic,
  adjust,
  normalize,
  day,
  modePlan,
  parseGoal,
  smartTopics,
  active,
  expired,
} from './plan.js'
import { library, resource, artFor, kindFor } from './library.js'
import { read, save, watch, installed } from './storage.js'
import './style.css'

const modes = {
  Balanced: Layers,
  Study: GraduationCap,
  Productivity: Briefcase,
  Relaxation: Armchair,
  Discovery: Compass,
  Custom: SlidersHorizontal,
}
const colors = [
  '#7756ec',
  '#468cf7',
  '#12b99c',
  '#f4a536',
  '#f16683',
  '#9b78e9',
  '#0eafcc',
  '#ae65b8',
  '#587dc9',
  '#b78550',
]
const pictos = [
  TrendingUp,
  BrainCircuit,
  Rocket,
  Globe2,
  Trophy,
  Clapperboard,
  ChartSpline,
  BookOpen,
  CodeXml,
]
const tabs = { 'Feed studio': SlidersHorizontal, Discover: Compass, Insights: ChartNoAxesColumn }
const sample =
  'I have an AP Statistics exam in two weeks covering probability, sampling distributions and confidence intervals. Make 30% of my feed about these until December 30th.'
const dateText = (p) =>
  p.until
    ? 'Until ' +
      new Date(p.until + 'T12:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Ongoing'
const enabledSites = (p) => ['youtube', 'x'].filter((k) => p[k])
const label = (s) => (s === 'youtube' ? 'YouTube' : 'X')
function Logo() {
  return (
    <div className="logo">
      <img src="mark.svg" alt="" />
      FeedChanger
    </div>
  )
}
function Site({ name }) {
  return name === 'youtube' ? (
    <svg viewBox="0 0 28 20" width="21" aria-label="YouTube">
      <rect width="28" height="20" rx="5.8" fill="#f00" />
      <path d="M11 5l8 5-8 5z" fill="#fff" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="16" fill="currentColor" aria-label="X">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.154h7.594l5.243 6.932zM17.61 20.644h2.039L6.486 3.24H4.298z" />
    </svg>
  )
}
function Dialog({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div className="modal">
        <div className="line">
          <h2>{title}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function Slider({ value, name, set, color = '#704de8', min = 0, max = 100 }) {
  return (
    <input
      aria-label={name}
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => set(+e.target.value)}
      style={{ '--tint': color, '--fill': ((value - min) * 100) / (max - min) + '%' }}
    />
  )
}
function Choice({ on, change, children }) {
  return (
    <button
      type="button"
      className="choice line"
      role="switch"
      aria-checked={on}
      onClick={() => change(!on)}
    >
      {children}
      <i />
    </button>
  )
}
function Platforms({ p, change }) {
  return (
    <div className="sites">
      {['youtube', 'x'].map((s) => (
        <Choice key={s} on={p[s]} change={(v) => change({ [s]: v })}>
          <span>
            <Site name={s} />
            {label(s)} Home
          </span>
        </Choice>
      ))}
    </div>
  )
}
function GoalEditor({ p, update, close }) {
  const [form, setForm] = useState(p),
    [busy, setBusy] = useState(false),
    [notice, tell] = useState(''),
    [available, availability] = useState('')
  const abort = useRef(null)
  const needsBuild = form.goal !== p.goal && !notice
  useEffect(() => {
    globalThis.LanguageModel?.availability()
      .then(availability)
      .catch(() => {})
    return () => abort.current?.abort()
  }, [])
  const change = (patch) => setForm((f) => ({ ...f, ...patch }))
  const generate = async (ai) => {
    let result
    if (ai) {
      setBusy(true)
      abort.current = new AbortController()
      try {
        result = await smartTopics(form.goal, abort.current.signal)
      } catch {
        result = null
      }
      setBusy(false)
    }
    const parsed = parseGoal(form.goal, form, Array.isArray(result) ? result : null)
    setForm(parsed)
    tell(
      (ai && !result ? 'AI unavailable. Used local rules. ' : '') +
        'Review the mix and timing below.',
    )
  }
  return (
    <Dialog title="Edit goal" close={close}>
      <label>
        What do you want to learn?
        <textarea
          disabled={busy}
          maxLength="500"
          value={form.goal}
          onChange={(e) => {
            change({ goal: e.target.value })
            tell('')
          }}
        />
      </label>
      <div className="actions wrap">
        <button
          className="link"
          disabled={busy}
          onClick={() => {
            setForm(parseGoal(sample, form))
            tell('Review the example mix and timing below.')
          }}
        >
          Try AP Statistics
        </button>
        <button
          className="secondary"
          disabled={!form.goal.trim() || busy}
          onClick={() => generate(false)}
        >
          <Sparkles />
          Build mix
        </button>
        {available && available !== 'unavailable' && (
          <button
            className="secondary"
            disabled={busy || !form.goal.trim()}
            onClick={() => generate(true)}
          >
            {busy ? <LoaderCircle className="spin" /> : <BrainCircuit />}
            {available === 'downloadable' ? 'Download & use AI' : 'Use Chrome AI'}
          </button>
        )}
      </div>
      <p className="hint" role="status">
        {busy
          ? 'Preparing the on-device model…'
          : notice ||
            'Build mix uses local rules. You can also keep the current topics and just edit your goal.'}
      </p>
      <div className="tokens">
        {form.topics.map((t) => (
          <span key={t.name}>
            {t.name} · {t.weight}%
          </span>
        ))}
      </div>
      <div className="line">
        <b>Share of eligible slots</b>
        <b>{form.intensity}%</b>
      </div>
      <Slider
        value={form.intensity}
        name="Share of eligible slots"
        min={0}
        set={(intensity) => change({ intensity })}
      />
      <p className="hint">
        {form.intensity
          ? 'The topic mix divides these suggestions. The other ' +
            (100 - form.intensity) +
            '% stay unchanged.'
          : 'Observation only. Counts eligible views without changing any slots.'}
      </p>
      <label className="line">
        End date{' '}
        <input
          type="date"
          min={day()}
          value={form.until}
          onChange={(e) => change({ until: e.target.value })}
        />
      </label>
      {form.until && (
        <button className="link" onClick={() => change({ until: '' })}>
          Make ongoing
        </button>
      )}
      {expired(form) && <p>Choose a future date or make this ongoing.</p>}
      <Platforms p={form} change={change} />
      {needsBuild ? (
        <>
          <button
            className="primary full"
            disabled={busy || !form.goal.trim()}
            onClick={() => generate(false)}
          >
            Build and review mix <ArrowRight />
          </button>
          <button
            className="link full"
            disabled={busy || expired(form) || !form.goal.trim() || !enabledSites(form).length}
            onClick={() => {
              update(form)
              close()
            }}
          >
            Keep current topics
          </button>
        </>
      ) : (
        <button
          className="primary full"
          disabled={busy || expired(form) || !form.goal.trim() || !enabledSites(form).length}
          onClick={() => {
            update(form)
            close()
          }}
        >
          Update studio <ArrowRight />
        </button>
      )}
    </Dialog>
  )
}
function TopicEditor({ p, index, close, update }) {
  const original = p.topics[index]
  const [name, set] = useState(original?.name || ''),
    [percent, amount] = useState(original?.weight ?? 15),
    [query, search] = useState(original?.query || '')
  const valid =
    name.trim() &&
    !p.topics.some((t, i) => i !== index && t.name.toLowerCase() === name.trim().toLowerCase())
  const done = (topics) => {
    update({ ...p, topics, mode: 'Custom' })
    close()
  }
  return (
    <Dialog title={original ? 'Edit topic' : 'Add topic'} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          const copy = [...p.topics]
          copy[index] =
            original && name.trim() === original.name && query.trim() === original.query
              ? { ...original, weight: percent }
              : topic(name.trim(), percent, kindFor(name), query.trim())
          done(adjust(copy, index, percent))
        }}
      >
        <label>
          Topic name
          <input
            autoFocus
            placeholder="e.g. AP Statistics"
            required
            maxLength="48"
            value={name}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Specific search (optional)
          <input
            maxLength="100"
            placeholder="e.g. practice with confidence intervals"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <p className="hint">
          {query || kindFor(name) === 'custom'
            ? 'Uses platform search links for this topic.'
            : 'Uses the ' + library[kindFor(name)].name + ' library. Add a search to override it.'}
        </p>
        {p.topics.length > 1 || !original ? (
          <>
            <div className="line">
              <b>Topic share</b>
              <b>{percent}%</b>
            </div>
            <Slider name="Topic share" value={percent} set={amount} />
          </>
        ) : null}
        {!valid && name.trim() && <p>Choose a unique topic name.</p>}
        <div className="line end">
          {original && p.topics.length > 1 && (
            <button
              className="link red"
              type="button"
              onClick={() => done(normalize(p.topics.filter((_, i) => i !== index)))}
            >
              <Trash2 />
              Remove
            </button>
          )}
          <button className="primary" disabled={!valid}>
            {original ? 'Save topic' : 'Add topic'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
function Mix({ p, update, open }) {
  const drag = useRef()
  return (
    <section className="box mix">
      <div className="line">
        <h2>
          Topic mix{' '}
          <button
            className="icon help"
            aria-label="How topic shares work"
            onClick={() => open('help')}
          >
            <Info size={16} />
          </button>
        </h2>
        <button
          className="link"
          disabled={p.topics.length >= 10}
          onClick={() => open(p.topics.length)}
        >
          <Plus />
          Add topic
        </button>
      </div>
      <div className="stack">
        {p.topics.map(
          (t, i) =>
            t.weight > 0 && (
              <i
                key={t.name}
                title={t.name + ' ' + t.weight + '%'}
                style={{ background: colors[i], flex: t.weight }}
              />
            ),
        )}
      </div>
      {p.topics.map((t, i) => {
        const Icon = pictos[artFor(t)]
        return (
          <div className="row" key={t.name} style={{ '--tint': colors[i] }}>
            <button className="topic" onClick={() => open(i)}>
              <i>
                <Icon size={19} />
              </i>
              <span>{t.name}</span>
            </button>
            {p.topics.length > 1 ? (
              <div
                onPointerDown={() => (drag.current = p.topics)}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
                onBlur={() => (drag.current = null)}
              >
                <Slider
                  value={t.weight}
                  color={colors[i]}
                  name={t.name + ' share'}
                  set={(value) =>
                    update({
                      ...p,
                      mode: 'Custom',
                      topics: adjust(drag.current || p.topics, i, value),
                    })
                  }
                />
              </div>
            ) : (
              <span />
            )}
            <button className="num" onClick={() => open(i)}>
              {t.weight}%
            </button>
            <button className="icon" aria-label={'Edit ' + t.name} onClick={() => open(i)}>
              <Ellipsis size={18} />
            </button>
          </div>
        )
      })}
      {p.topics.length === 1 && (
        <div className="single">
          <div className="line">
            <b>Share of eligible slots</b>
            <b>{p.intensity}%</b>
          </div>
          <Slider
            name="Placement"
            value={p.intensity}
            min={0}
            set={(intensity) => update({ ...p, intensity })}
          />
          <p className="hint">
            About {p.intensity} of every 100 eligible slots will feature {p.topics[0].name}. The
            remaining {100 - p.intensity} keep their original recommendations.
          </p>
        </div>
      )}
      <div className="line sum">
        <span>
          <Check size={16} />
          Total allocation
        </span>
        <b>100%</b>
      </div>
    </section>
  )
}
function Picks({ p, go, expanded = false }) {
  const [site, choose] = useState(enabledSites(p)[0] || 'youtube'),
    [seed, shuffle] = useState(0),
    [filter, select] = useState('')
  const platform = p[site] ? site : enabledSites(p)[0] || site
  const topics = p.topics
    .filter((t) => t.weight > 0 && (!filter || filter === t.name))
    .sort((a, b) => b.weight - a.weight)
  const list = []
  for (let i = 0; i < (expanded ? 7 : 4); i++)
    for (const t of topics) {
      const r = resource(t, i + seed, platform, p.diversity)
      if (!list.some((l) => l.url === r.url) && (expanded || list.length < 4)) list.push(r)
    }
  return (
    <section className={'box picks ' + (expanded ? 'expanded' : '')}>
      <div className="line wrap">
        <h2>{expanded ? 'Resources' : 'Feed preview'}</h2>
        <div className="seg">
          {(enabledSites(p).length ? enabledSites(p) : ['youtube', 'x']).map((s) => (
            <button
              aria-label={label(s) + ' preview'}
              aria-pressed={platform === s}
              key={s}
              onClick={() => {
                choose(s)
                shuffle(0)
              }}
            >
              <Site name={s} />
              {s === 'youtube' ? 'YouTube' : ''}
            </button>
          ))}
        </div>
      </div>
      {expanded && (
        <div className="tokens">
          <button className={!filter ? 'selected' : ''} onClick={() => select('')}>
            All topics
          </button>
          {p.topics
            .filter((t) => t.weight)
            .map((t) => (
              <button
                key={t.name}
                className={filter === t.name ? 'selected' : ''}
                onClick={() => select(t.name)}
              >
                {t.name}
              </button>
            ))}
        </div>
      )}
      <div className="results">
        {list.map(({ title, topic, source, url, type }) => {
          const a = artFor(topic)
          return (
            <a key={url} href={url} target="_blank" rel="noreferrer" className="pick">
              <div
                className="thumb"
                style={{ backgroundPosition: (a % 3) * 50 + '% ' + Math.floor(a / 3) * 50 + '%' }}
              >
                {type === 'Search' ? (
                  <Search />
                ) : type === 'Profile' ? (
                  <ArrowUpRight />
                ) : (
                  <Play fill="white" />
                )}
              </div>
              <div>
                <b>{title}</b>
                <small>{source}</small>
                <span>
                  <i style={{ background: colors[p.topics.indexOf(topic)] }} />
                  {topic.name}
                  {type === 'Debate' ? ' · Debate' : ''}
                </span>
              </div>
            </a>
          )
        })}
      </div>
      {!expanded && (
        <div className="line foot">
          <button className="link" onClick={go}>
            Explore all <ArrowRight size={16} />
          </button>
          <button className="icon" aria-label="Refresh preview" onClick={() => shuffle(seed + 1)}>
            <RefreshCw size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
function Practice({ p }) {
  const questions = p.topics
    .filter((t) => t.weight)
    .flatMap((t) => (library[t.kind]?.quiz || []).map((q) => [t, ...q]))
  const [i, next] = useState(0),
    [answer, choose] = useState(null)
  if (!questions.length) return null
  const [t, title, answers, correct, why] = questions[i % questions.length]
  return (
    <section className="box practice">
      <h2>
        <GraduationCap />
        Quick practice
      </h2>
      <p>{title}</p>
      {!p.id && (
        <p className="hint">Practice preview · Apply this mix in the extension to save scores.</p>
      )}
      <div className="actions wrap">
        {answers.map((a, j) => (
          <button
            key={j}
            className={'secondary ' + (answer !== null && j === correct ? 'correct' : '')}
            disabled={answer !== null}
            onClick={() => {
              choose(j)
              if (installed && p.id)
                chrome.runtime.sendMessage({
                  id: p.id,
                  site: 'quiz',
                  event: j === correct ? 'correct' : 'wrong',
                  topic: t.name,
                })
            }}
          >
            {a}
          </button>
        ))}
      </div>
      {answer !== null && (
        <>
          <p role="status">
            {answer === correct ? 'Correct. ' : 'Not quite. '}
            {why}
          </p>
          <button
            className="link"
            onClick={() => {
              next(i + 1)
              choose(null)
            }}
          >
            {questions.length > 1 ? 'Next question' : 'Try again'}
            <ArrowRight />
          </button>
        </>
      )}
    </section>
  )
}
function exportCounts(rows, p) {
  const data = rows.map(({ id, ...counts }) => ({
    ...counts,
    slotTarget: p.intensity,
    topicTarget: p.topics.find((t) => t.name === counts.topic)?.weight,
  }))
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.download = 'feedchanger-' + day() + '.json'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function Insights({ p, metrics }) {
  const [site, filter] = useState('')
  const rows = metrics.filter(
    (r) => r.id === p.id && (!site || r.site === site || r.site === 'quiz'),
  )
  const count = (key, topic) =>
    rows.reduce((n, r) => n + (topic === undefined || topic === r.topic ? r[key] || 0 : 0), 0)
  const total = count('view'),
    shown = total - count('view', ''),
    answers = count('correct') + count('wrong')
  const rate = (n, d) => (d ? ((100 * n) / d).toFixed(1).replace(/\.0$/, '') + '%' : '—')
  return (
    <>
      <section className="box">
        <div className="line wrap">
          <h2>Applied mix</h2>
          <select
            aria-label="Filter platform"
            value={site}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">Both platforms</option>
            <option value="youtube">YouTube</option>
            <option value="x">X</option>
          </select>
        </div>
        <p>{p.id ? p.goal : 'Apply a mix in the extension to start measuring exposure.'}</p>
        <div className="stats">
          {[
            [
              Eye,
              'Exposure',
              rate(shown, total),
              shown + ' of ' + total + ' slots · ' + p.intensity + '% target',
            ],
            [MousePointerClick, 'Opens', count('open'), count('restore') + ' originals restored'],
            [
              GraduationCap,
              'Quiz accuracy',
              rate(count('correct'), answers),
              answers + (answers === 1 ? ' attempt' : ' attempts') + ' · all platforms',
            ],
          ].map(([Icon, title, value, sub]) => (
            <div key={title}>
              <h3>
                <Icon />
                {title}
              </h3>
              <strong>{value}</strong>
              <small>{sub}</small>
            </div>
          ))}
        </div>
        <div className="line wrap">
          <h2>Share of suggestions</h2>
          <button className="link" onClick={() => exportCounts(rows, p)} disabled={!rows.length}>
            <Download />
            Export daily counts
          </button>
        </div>
        <div className="breakdown">
          <b>Topic</b>
          <b>Target</b>
          <b>Seen</b>
          <b>Opens</b>
        </div>
        {p.topics.map((t) => (
          <div className="breakdown" key={t.name}>
            <span>{t.name}</span>
            <span>{t.weight}%</span>
            <span>{rate(count('view', t.name), shown)}</span>
            <span>{count('open', t.name)}</span>
          </div>
        ))}
        <p className="hint">
          A slot counts after 700 ms at least half visible in a visible tab, or an interaction.
          Opens count clicks on suggestions in feeds. They don’t measure watch time. Practice scores
          include retries. Applying a different plan starts new counts.
        </p>
      </section>
    </>
  )
}
function Popup({ p }) {
  return (
    <div className="popover">
      <div className="line">
        <Logo />
        <span>{!p.id ? 'Setup' : expired(p) ? 'Ended' : active(p) ? 'Active' : 'Paused'}</span>
      </div>
      <p>{p.id ? p.goal : 'Choose a goal to start shaping your home feeds.'}</p>
      {p.id && (
        <>
          <div className="line">
            <b>{p.intensity}% of slots</b>
            {dateText(p)}
          </div>
          <p>{enabledSites(p).map(label).join(' + ')}</p>
        </>
      )}
      <button className="primary full" onClick={() => chrome.runtime.openOptionsPage()}>
        Open feed studio <ArrowUpRight />
      </button>
      {p.id && !expired(p) && (
        <button className="secondary full" onClick={() => save({ ...p, enabled: !p.enabled })}>
          {active(p) ? (
            <>
              <Pause />
              Pause
            </>
          ) : (
            <>
              <Play />
              Resume
            </>
          )}
        </button>
      )}
    </div>
  )
}
function App({ snapshot }) {
  const [stored, store] = useState(snapshot),
    [p, update] = useState(snapshot.plan || initial),
    [tab, go] = useState('Feed studio'),
    [modal, open] = useState(null),
    [message, tell] = useState('')
  const live = stored.plan || initial
  const close = () => open(null)
  useEffect(() => watch(store), [])
  useEffect(() => {
    if (live.id && live.id !== p.id) update(live)
  }, [live.id])
  const [, setDay] = useState(day())
  useEffect(() => {
    const timer = setInterval(() => setDay(day()), 10000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => tell(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [message])
  if (document.body.classList.contains('popup')) return <Popup p={live} />
  const Mode = modes[p.mode]
  const comparable = (plan) =>
    JSON.stringify({ ...plan, enabled: false }, [
      ...Object.keys(initial),
      'id',
      'name',
      'kind',
      'weight',
      'query',
      'rank',
      'discovery',
    ])
  const dirty = comparable(p) !== comparable(live)
  const applied = !!live.id && !dirty
  const apply = async () => {
    const plan = { ...p, enabled: installed, id: applied ? live.id : crypto.randomUUID() }
    try {
      await save(plan)
      update(plan)
      store({ ...stored, plan })
      tell(
        installed
          ? 'Mix active on ' + enabledSites(plan).map(label).join(' and ') + ' Home.'
          : 'Preview saved in this browser. Load the extension to change your feeds.',
      )
    } catch {
      tell('Could not save your plan. Check browser storage.')
    }
  }
  const patch = (obj) => update({ ...p, ...obj })
  return (
    <>
      <header>
        <div className="shell navbar">
          <Logo />
          <nav>
            {Object.entries(tabs).map(([name, Icon]) => (
              <button
                key={name}
                aria-current={tab === name ? 'page' : undefined}
                onClick={() => go(name)}
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <div className="actions">
            <button className="status" onClick={() => open('settings')}>
              <i className={active(live) ? 'on' : ''} />
              {!installed
                ? 'Preview mode'
                : !live.id
                  ? 'Not active'
                  : expired(live)
                    ? 'Ended'
                    : active(live)
                      ? 'Active'
                      : 'Paused'}
            </button>
            <button className="icon" aria-label="Settings" onClick={() => open('settings')}>
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        <div className="line heading wrap">
          <h1>{tab}</h1>
          {tab === 'Feed studio' ? (
            <div className="actions">
              <button className="secondary" onClick={() => open('mode')}>
                <Mode />
                {p.mode}
                <ChevronDown size={15} />
              </button>
              <button
                className="primary"
                disabled={expired(p) || !enabledSites(p).length}
                onClick={applied && active(live) ? () => save({ ...live, enabled: false }) : apply}
              >
                {applied && active(live) ? (
                  <>
                    <Pause />
                    Pause mix
                  </>
                ) : installed ? (
                  <>
                    {applied ? 'Resume mix' : 'Apply mix'}
                    <Check />
                  </>
                ) : (
                  <>
                    Save mix
                    <Check />
                  </>
                )}
              </button>
            </div>
          ) : (
            <button className="secondary" onClick={() => go('Feed studio')}>
              <SlidersHorizontal />
              Edit mix
            </button>
          )}
        </div>
        {tab === 'Feed studio' ? (
          <>
            <section className="hero">
              <div className="kicker">
                <Sparkles size={18} fill="currentColor" />
                Your goal
              </div>
              <p>{p.goal}</p>
              <div className="actions wrap">
                <button className="edit" onClick={() => open('goal')}>
                  <Pencil />
                  Edit goal
                </button>
                <button className={expired(p) ? 'red' : ''} onClick={() => open('goal')}>
                  <CalendarDays />
                  {expired(p) ? 'Ended · ' : ''}
                  {dateText(p)}
                </button>
                <button onClick={() => open('goal')}>
                  <ChartPie />
                  {p.intensity}% of feed
                </button>
              </div>
            </section>
            <div className="columns">
              <Mix {...{ p, update, open }} />
              <Picks p={p} go={() => go('Discover')} />
            </div>
            <section className="box placement">
              <h2>Platforms</h2>
              <Platforms p={p} change={patch} />
              {!enabledSites(p).length && <p>Turn on at least one platform to apply your mix.</p>}
              <Choice on={p.diversity} change={(diversity) => patch({ diversity })}>
                <span>
                  <Scale />
                  Include debates and alternative viewpoint searches
                </span>
              </Choice>
            </section>
          </>
        ) : tab === 'Discover' ? (
          <>
            <Practice key={p.goal} p={applied ? p : { ...p, id: null }} />
            {p.topics.some((t) => t.kind === 'stats') && (
              <a
                className="link exam"
                href="https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions"
                target="_blank"
                rel="noreferrer"
              >
                College Board AP Statistics past papers <ArrowUpRight />
              </a>
            )}
            <Picks p={p} expanded />
          </>
        ) : (
          <Insights p={live} metrics={stored.metrics || []} />
        )}
        <footer>
          <ShieldCheck />
          Stored on this device{' '}
          <button className="link" onClick={() => open('help')}>
            How it works
          </button>
        </footer>
      </main>
      {modal === 'goal' && <GoalEditor {...{ p, update, close }} />}
      {typeof modal === 'number' && <TopicEditor {...{ p, update, close }} index={modal} />}
      {modal === 'mode' && (
        <Dialog title="Choose a mode" close={close}>
          <p className="hint">
            A preset adjusts shares for your existing topics, placement and perspective settings.
          </p>
          {['Balanced', 'Study', 'Productivity', 'Relaxation', 'Discovery'].map((key, i) => {
            const Icon = modes[key]
            return (
              <button
                key={key}
                className="option"
                onClick={() => {
                  update(modePlan(p, key))
                  close()
                }}
              >
                <Icon />
                <span>
                  {key}
                  <small>
                    {
                      [
                        '30% · Standard topic weights',
                        '50% · Prioritize learning',
                        '40% · Reduce leisure topics',
                        '15% · Favor sports and entertainment',
                        '35% · Equal shares and more perspectives',
                      ][i]
                    }
                  </small>
                </span>
                {key === p.mode && <Check />}
              </button>
            )
          })}
        </Dialog>
      )}
      {modal === 'help' && (
        <Dialog title="How your mix works" close={close}>
          <p>
            FeedChanger covers about {p.intensity} in 100 eligible YouTube Home videos and X Home
            posts with labeled suggestions. Select “Show original” to uncover any item.
          </p>
          <p>
            Topic shares divide those {p.intensity} suggestions. For example, {p.topics[0].weight}%
            for {p.topics[0].name} means roughly{' '}
            {Math.round((p.intensity * p.topics[0].weight) / 100)} in 100 eligible slots. The
            preview shows examples by topic.
          </p>
          <p>
            Changes stay in the studio until you apply them. The two platforms use the same plan and
            count slots independently. Your saved topics and counts stay in this browser.
          </p>
          {!installed && (
            <p>
              This is a standalone preview. Load the dist folder in Chrome to use the extension.
            </p>
          )}
        </Dialog>
      )}
      {modal === 'settings' && (
        <Dialog title="Settings" close={close}>
          <p>
            {installed
              ? 'Changes apply to this Chrome profile.'
              : 'This preview saves locally. To use live feeds, enable Developer mode in chrome://extensions and load the unpacked dist folder. Open FeedChanger there to set your plan.'}
          </p>
          {installed && live.id && !expired(live) && (
            <Choice on={live.enabled} change={(enabled) => save({ ...live, enabled })}>
              Enable applied mix
            </Choice>
          )}
          <p>
            Open Edit goal to adjust timing and platforms. Chrome AI appears there when supported.
            Local rules work without a model.
          </p>
          <p className="hint">
            Insights store aggregate views, opens, restores and quiz results locally. No browsing
            history is saved.
          </p>
          <button
            className="secondary full"
            onClick={() => {
              update(initial)
              go('Feed studio')
              close()
            }}
          >
            Load example in studio
          </button>
          {installed && (
            <button className="link red" onClick={() => open('erase')}>
              Clear insight history
            </button>
          )}
        </Dialog>
      )}
      {modal === 'erase' && (
        <Dialog title="Clear insight history?" close={close}>
          <p>This permanently deletes all local counts. Your plan will stay in place.</p>
          <button
            className="secondary red"
            onClick={async () => {
              await chrome.runtime.sendMessage({ reset: true })
              close()
              tell('History cleared.')
            }}
          >
            Clear history
          </button>
        </Dialog>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </>
  )
}
read().then((snapshot) =>
  createRoot(document.getElementById('root')).render(<App snapshot={snapshot} />),
)
