import { day, active } from './plan.js'
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.runtime.openOptionsPage()
})
let pending = Promise.resolve()
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return
  // Serialize updates across tabs so simultaneous impressions don't overwrite each other.
  pending = pending
    .then(async () => {
      if (message.reset && sender.url.startsWith(chrome.runtime.getURL(''))) {
        await chrome.storage.local.remove('metrics')
        return
      }
      const { plan, metrics = [] } = await chrome.storage.local.get(['plan', 'metrics'])
      if (!plan || plan.id !== message.id) return
      const { site, event, topic } = message
      if (site === 'quiz') {
        if (
          !['correct', 'wrong'].includes(event) ||
          !sender.url.startsWith(chrome.runtime.getURL(''))
        )
          return
      } else if (
        !['youtube', 'x'].includes(site) ||
        !active(plan) ||
        !plan[site] ||
        !['view', 'open', 'restore'].includes(event)
      )
        return
      if (topic && !plan.topics.some((t) => t.name === topic)) return
      const date = day()
      const values = metrics.filter((row) => row.id === plan.id)
      let row = values.find((r) => r.date === date && r.site === site && r.topic === topic)
      if (!row) {
        row = { date, id: plan.id, site, topic }
        values.push(row)
      }
      row[event] = (row[event] || 0) + 1
      await chrome.storage.local.set({ metrics: values.slice(-1500) })
    })
    .then(() => reply(true))
    .catch(() => reply(false))
  return true
})
