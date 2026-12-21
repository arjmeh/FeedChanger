import { chromium } from 'playwright'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const ext = resolve('dist')
const ctx = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless: true,
  args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext],
  viewport: { width: 1440, height: 1080 },
})
const errors = []
try {
  const worker =
    ctx.serviceWorkers()[0] || (await ctx.waitForEvent('serviceworker', { timeout: 8000 }))
  const base = worker.url().replace('worker.js', '')
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(base + 'index.html')
  const button = (name) => p.getByRole('button', { name, exact: true })
  await button('Edit goal').waitFor()
  await p.evaluate(() => document.fonts.ready)
  for (const w of [1440, 1024, 768, 375]) {
    await p.setViewportSize({ width: w, height: 1020 })
    await p.screenshot({ path: '/tmp/fc-' + w + '.png', fullPage: true })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), w)
  }
  await p.setViewportSize({ width: 1280, height: 900 })
  await button('Edit goal').click()
  await button('Try AP Statistics').click()
  await button('Build mix').click()
  console.log(await p.locator('dialog').innerText())
  await button('Update studio').click()
  await button('Apply mix').click()
  await button('Pause mix').waitFor()
  console.log(await p.evaluate(() => chrome.storage.local.get('plan')))
  const plan = await p.evaluate(async () => (await chrome.storage.local.get('plan')).plan)
  assert.equal(plan.topics[0].name, 'AP Statistics')
  assert.equal(plan.topics.length, 1)
  assert.equal(plan.intensity, 30)
  await button('Discover').click()
  await button('0.25').click()
  await p.getByText(/Correct\. Multiply/).waitFor()
  await button('Insights').click()
  await p.getByText(/1 attempt/).waitFor()
  await button('Feed studio').click()
  await p.reload()
  await button('Pause mix').waitFor()
  const popup = await ctx.newPage()
  await popup.goto(base + 'popup.html')
  await popup.getByText('30% of slots').waitFor()
  await popup.close()
  const slot = '[data-feedchanger]'
  for (const yt of [true, false]) {
    const feed = await ctx.newPage()
    feed.on('pageerror', (e) => errors.push(e.message))
    feed.setDefaultTimeout(5000)
    const host = yt ? 'https://www.youtube.com/' : 'https://x.com/home'
    const start = yt
      ? '<ytd-browse page-subtype="home"><ytd-rich-grid-renderer>'
      : '<main><div data-testid="primaryColumn">'
    const html = (i) =>
      yt
        ? `<ytd-rich-item-renderer><a href="/watch?v=${i}">Video ${i}</a>${i === 0 ? '<ytd-ad-slot-renderer></ytd-ad-slot-renderer>' : ''}</ytd-rich-item-renderer>`
        : `<article data-testid="tweet"><a href="/user/status/${i}"><time>Post ${i}</time></a>${i === 0 ? '<div data-testid="promotedIndicator">Ad</div>' : ''}</article>`
    await feed.route(host, (r) =>
      r.fulfill({
        contentType: 'text/html',
        body:
          `<style>ytd-rich-item-renderer,article{display:block;width:350px;height:245px;border:1px solid #ddd}ytd-rich-grid-renderer,main>div{display:grid;grid-template-columns:repeat(3,355px)}</style>` +
          start +
          Array.from({ length: 11 }, (_, i) => html(i)).join(''),
      }),
    )
    await feed.goto(host)
    await feed.waitForFunction(() => document.querySelectorAll('[data-feedchanger]').length === 3)
    await feed.waitForTimeout(1100)
    await feed.screenshot({ path: '/tmp/fc-' + (yt ? 'youtube' : 'x') + '.png' })
    assert.equal(await feed.locator('a[inert]').count(), 3)
    const readMetrics = () =>
      p.evaluate(async () => (await chrome.storage.local.get('metrics')).metrics || [])
    const stats = async () => (await readMetrics()).filter((r) => r.site === (yt ? 'youtube' : 'x'))
    console.log(await stats())
    assert.equal((await stats()).find((r) => r.topic)?.view, 3)
    const card = feed.locator(slot).first()
    const box = await card.boundingBox()
    await feed.mouse.click(box.x + box.width - 58, box.y + 28)
    await feed.waitForFunction(() => document.querySelectorAll('[data-feedchanger]').length === 2)
    await ctx.route('https://www.youtube.com/**', (r) => r.fulfill({ body: 'Lesson' }))
    await ctx.route('https://x.com/**', (r) =>
      r.request().url().endsWith('/home') ? r.fallback() : r.fulfill({ body: 'Posts' }),
    )
    const link = await feed.locator(slot).first().boundingBox()
    const opened = ctx.waitForEvent('page', { timeout: 4000 })
    await feed.mouse.click(link.x + 100, link.y + 100)
    await (await opened).close()
    await feed.evaluate(() => history.pushState(null, '', '/other'))
    await feed.locator(slot).first().waitFor({ state: 'detached' })
    assert.equal(await feed.locator('[inert]').count(), 0)
    assert.equal((await stats()).find((r) => r.topic)?.restore, 1)
    assert.equal((await stats()).find((r) => r.topic)?.open, 1)
    await feed.evaluate((path) => {
      history.pushState(null, '', path)
      document.body.append(document.createElement('div'))
    }, host)
    await feed.locator(slot).first().waitFor()
    await button('Pause mix').click()
    await feed.locator(slot).first().waitFor({ state: 'detached' })
    await button('Resume mix').click()
    await feed.locator(slot).first().waitFor()
    await feed.close()
  }
  await button('Insights').click()
  const download = p.waitForEvent('download')
  await button('Export daily counts').click()
  const file = await download
  assert.ok(file.suggestedFilename().endsWith('.json'))
  await button('Settings').click()
  await button('Clear insight history').click()
  await button('Clear history').click()
  await p.getByText('History cleared.').waitFor()
  assert.deepEqual(errors, [])
  console.log('Extension smoke tests passed')
} finally {
  await ctx.close()
}
