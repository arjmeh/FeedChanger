// Optional diagnostic. No sign-in, private profile data, clicks or posts.
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { initial } from '../src/plan.js'
const ext = resolve('dist')
const ctx = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless: true,
  args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext],
})
try {
  const w = ctx.serviceWorkers()[0] || (await ctx.waitForEvent('serviceworker'))
  await w.evaluate((plan) => chrome.storage.local.set({ plan }), {
    ...initial,
    id: 'public-test',
    enabled: true,
  })
  for (const url of ['https://www.youtube.com/', 'https://x.com/home']) {
    const p = await ctx.newPage()
    try {
      await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
      await p.waitForTimeout(5500)
      console.log(
        url,
        await p.evaluate(() => ({
          path: location.pathname,
          title: document.title,
          home: document.querySelectorAll('ytd-browse[page-subtype=home]').length,
          videos: document.querySelectorAll('ytd-rich-item-renderer').length,
          posts: document.querySelectorAll('article[data-testid=tweet]').length,
          overlays: document.querySelectorAll('[data-feedchanger]').length,
          summary: document.body.innerText.slice(0, 180),
        })),
      )
    } catch (e) {
      console.log(e.message)
    }
    await p.close()
  }
} finally {
  await ctx.close()
}
