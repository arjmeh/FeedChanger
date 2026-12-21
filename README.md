# FeedChanger

Decide how much room to give a goal on YouTube and X Home. This unpacked desktop Chrome extension starts disabled. One plan covers both sites in the same Chrome profile.

## Try it in Chrome

1. Use the supplied `dist` directory or extract `FeedChanger.zip`. Choose the directory containing `manifest.json`.
2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select that directory. Keep the folder in place. Chrome's [installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) shows the controls.
3. In **Feed studio**, click **Edit goal → Try AP Statistics**. Check the date and site switches. For your own text use **Build mix** or, where available, **Use Chrome AI**. Review the suggested shares, then choose **Update studio → Apply mix**.
4. Reload any already-open [YouTube Home](https://www.youtube.com/) or [X Home](https://x.com/home) tabs. Accounts without a populated Home feed may have no eligible slots. Select **Show original** on any suggestion. The toolbar popup pauses both sites or opens the studio.
5. **Discover** contains direct lessons, creator profiles, searches and practice questions for selected subjects. **Insights** shows the current applied plan. Export counts before applying a different plan. The settings gear clears local history.

Opening `dist/index.html` directly gives a local studio preview with separate settings. Only the installed extension can change feeds.

## How to read the numbers

- **Share of eligible slots** sets the intervention rate independently on each site. At 30%, about three of ten supported recommendations get a card. Zero measures eligible slot views without overlaying anything. The end date includes the entire local calendar day.
- **Topic mix** splits those cards. With placement at 30%, a 35% finance share targets about 10.5% of all eligible slots. To use the six percentages as a full replacement mix, set placement to 100%. The range controls rebalance the other topics. The preview samples topics, so its four examples aren't an estimate of exposure.
- **Exposure** counts an item after at least half of it intersects the viewport for 700 ms in a visible tab, or after interacting with a card. One item counts once per Home visit while remembered. Deduplication is bounded to 2,000 recent keys. Reloading, leaving Home or changing plans resets this in-memory sequence.
- **Opens** count clicks on suggested links in the feeds. A search click is included. They cannot establish a viewing duration or completion. **Quiz accuracy** includes repeat attempts in Discover on the applied mix. Unapplied previews do not record answers.
- **Export daily counts** saves JSON for the selected site plus all quiz attempts. Each row contains date, site, topic (blank for ordinary slots), slotTarget, and applicable counts for view, open, restore, correct or wrong. Missing counts mean zero. topicTarget is the share within suggestions. These files can reveal interests.

## What the beta supports

The extension covers eligible desktop Home slots with reversible, labeled cards. It leaves the native feed order in place. It does not train a platform's recommendation system, alter mobile apps, block specific original posts, or classify watch history. It skips recognized ad containers, nonstandard slots and unsupported pages. A site redesign, localized ad labels or a virtualized layout can cause missed or misidentified slots. The extension doesn't control what happens on external destinations.

The local library has eight topic families. Video links are curated manually. X offers profile links and searches, not a live index of individual posts. Unrecognized topics use searches. Open a topic to specify an exact search phrase if the default mapping is too broad. Illustrations represent topics and are original artwork, independent of the linked creators. The perspectives option adds debate material and search prompts. Search results have no credibility guarantee.

The optional [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) can propose topics, search terms and ranked catalog picks. Chrome may need a model download. Build mix works offline using English rules. Date parsing recognizes ISO dates, named English months and common relative durations. Always review the result before applying. No API key or server is needed.

## Development

Use Node 22.12+ or a compatible newer version. From the project root run the following.

```sh
npm ci
npm run build
npm test
npx playwright install chromium --no-shell
npm run smoke
```

The build produces `dist`. Reload the extension and site tabs after rebuilding. For studio-only development use `npm run dev` at http://127.0.0.1:5173. To package a clean build run `(cd dist && zip -q -r ../FeedChanger.zip .)`.

The browser suite loads the real unpacked extension in a disposable Chromium profile and intercepts site requests with test pages. It never needs a personal profile. For an optional signed-out network diagnostic, run `node tests/public.js`. No automated test signs into a platform.

- `src/plan.js` handles parsing, schedules, presets, and allocation.
- `src/library.js` contains resource links, quiz items, and source selection.
- `src/feed.js` handles site adapters, SPA navigation, reversible overlays and visibility.
- `src/worker.js` serializes local event counters. `src/app.jsx` contains the studio and popup.

See [research and pilot design](RESEARCH.md) and [local data handling](PRIVACY.md).
