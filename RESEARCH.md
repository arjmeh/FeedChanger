# FeedChanger research and pilot design

## The product decision

Start with one measurable promise. A student can reserve three of every ten eligible home recommendations for a specific exam until a chosen date, across two sites, and undo any individual suggestion. Measure how much of that plan reaches the viewport. Check understanding separately.

A generic AI feed editor would face competition from platforms and extensions already shipping adjacent features. The most useful first audience is someone with a near-term deadline, a syllabus, and an existing browsing routine. AP Statistics makes a good pilot because it offers defined skills and public assessment material.

## Competitive evidence

This comparison uses public product descriptions. It does not establish market share, retention, recommendation quality, or uniqueness.

| Product | Evidence and implication |
| --- | --- |
| [Feed Diet](https://chromewebstore.google.com/detail/feed-diet-block-youtube-v/ndhioedicmlaicmpmmibheakfacddhhc) | Describes rules that hide or blur material on YouTube and X. Natural language alone is a weak differentiator. |
| [Mendal](https://chromewebstore.google.com/detail/mendal/pamempaibgedfpplcdbjlaekodbllmbp) | Advertises AI-assisted filtering across YouTube, X and LinkedIn. Cross-site rules already exist. |
| [The Great Filter](https://chromewebstore.google.com/detail/the-great-filter-ai-conte/mhkjebedimoomcekbamfhijlcnopfkio) | Markets filtering for clickbait, spoilers and unwanted subjects. Test whether people value a useful replacement when they want less distraction. |
| [EduFeed](https://chromewebstore.google.com/detail/edufeed-%E2%80%93-productive-yout/cpppgdcmmigbddkhaaifjfmogcppoknd) and [Immersion Feed](https://chromewebstore.google.com/detail/immersion-feed-for-youtub/hcmdfglekkfhgnflhomjbmkekpegcidf) | Both describe intentional replacements for YouTube Home. Positive curation already has competitors too. |
| [YouTube's announcement](https://blog.youtube/news-and-events/innovation-youtube-era-made-on-viewers-creators/) | YouTube describes conversationally designed, saved home feeds. The announcement does not establish access for every account. Time limits and a consistent cross-site measurement protocol are worth testing. |

## Implementation and tradeoffs

1. **Keep the intervention reversible.** Manifest V3 [content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) can work with the page DOM. FeedChanger observes existing cards and overlays a labeled suggestion on selected ones. Avoiding moves in a virtualized timeline preserves native layout. Underlying platform impressions may still happen. A platform can change markup at any time.
2. **Separate placement and mix.** For the first n eligible items in a Home visit, schedule round(n × placement / 100) interventions. Each time, choose the topic with the largest gap between its cumulative target and actual allotment. This avoids independent random streaks. The denominator excludes unrecognized or ineligible slots. Short sessions, re-renders, and scrolling make seen percentages differ from scheduled ones. A user who closes the page after one item may see no intervention.
3. **Keep discovery auditable.** The [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api) supports local generation with availability checks. Provide a catalog and ask for indices and search terms. Validate indices against the selected family. Never construct an arbitrary external URL from model output. Use curated material first, then explicitly labeled searches. For AP Statistics the starter sequence includes [probability](https://www.youtube.com/watch?v=3ER8OkqBdpE), [sampling distributions](https://www.youtube.com/watch?v=z0Ry_3_qhDw), [confidence intervals](https://www.youtube.com/watch?v=TqOeMYtOc1w) and [margin of error](https://www.youtube.com/watch?v=hlM7zdf7zwU). Finite libraries will repeat. Source rotation and a maintained syllabus are higher priorities than more sites.
4. **Limit observation.** Use [local extension storage](https://developer.chrome.com/docs/extensions/reference/api/storage) and aggregate by date and topic. [Intersection Observer](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) can report overlap with the viewport. The half-visible, 700 ms rule is a product definition. It cannot verify gaze. An open can be a search, a profile or a video. Future watch-time measurement would need a separate design and explicit disclosure.
5. **Audit viewpoint quality.** For economics, compare the mechanisms in [money supply and inflation](https://www.youtube.com/watch?v=gi7jx5IJtik) and [cost-push inflation](https://www.youtube.com/watch?v=3A-nAw2tY_4). Ask what observations would distinguish them. These mechanisms can coexist. A [Keynes and Hayek dramatization](https://www.youtube.com/watch?v=GTQnarzmTOc) can introduce a disagreement. It needs context. Broad searches cannot reliably distinguish expert dissent from misinformation. The beta makes no viewpoint-balance guarantee.

## How to test the behavioral claim

Changing exposure can have a large effect on activity without changing knowledge. In a randomized Facebook and Instagram study, switching to chronological feeds shifted exposure and use, while the researchers detected no significant change in political knowledge over three months. This is a caution about proxies in a different domain. It does not estimate FeedChanger's effect. [Guess et al., Science, 2023](https://collaborate.princeton.edu/en/publications/how-do-social-media-feed-algorithms-affect-attitudes-and-behavior/)

Practice itself can change the result. A study of prose learning found better delayed retention after retrieval practice than after repeated studying. Give all groups the same access to practice and use different, unseen questions for evaluation. [Roediger and Karpicke, Psychological Science, 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)

### Proposed pilot

- Recruit consenting adults studying introductory statistics. Before any school or youth study, arrange appropriate review, participant protections and permissions. Do not send browsing histories to a research server.
- Give each participant an anonymous study code. Record baseline skill with an independent test and a short prior-usage questionnaire. Randomize **people** within baseline skill bands to 0%, 15%, 30% or 50% placement for 14 days. Use AP Statistics as the only topic. The 0% arm records eligible views. The beta supports manual assignment and local export. Recruitment and randomization are external to the extension.
- Keep sources, quiz availability, instructions and duration consistent. Never require a minimum amount of scrolling. Ask participants to export before changing plans and record pauses separately. Record technical failures and withdrawals, including participants with no eligible slots.
- Use a blinded, parallel-form assessment seven days after the intervention ends. Include new questions on interpreting intervals, independence and the standard error of a sample mean. [College Board's public AP Statistics materials](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions) provide examples of skills and scoring. Keep evaluation items separate from resources and practice.
- Pre-register the primary contrast as 30% versus 0% on delayed score, adjusted for baseline score. Analyze by assigned group. Report confidence intervals, attrition and missing-data sensitivity. Treat 15% and 50% as exploratory dose comparisons. Use pilot score variance, a meaningful score difference and attrition estimates to plan a powered follow-up. Thousands of slots from one person still count as one participant.
- Report exposure per person, opens per 100 suggestions, restorations per 100 suggestions, reported annoyance, time spent outside the feed studying and whether users kept the plan. Keep people with undefined ratios visible in reporting. A student who learns more while scrolling less is a positive outcome.

## Release gates

Before a store submission, test populated signed-in accounts with consent across both Home layouts, light and dark themes, localized ad labels, infinite scroll, keyboard navigation and immediate restoration. Validate the model path on eligible hardware. Review the [Chrome Web Store policies](https://developer.chrome.com/docs/webstore/program-policies/policies) and [Limited Use requirements](https://developer.chrome.com/docs/webstore/program-policies/limited-use), the platforms' current terms, privacy disclosures and artwork licenses. Do not claim store approval, proven academic gains or universal platform coverage.

**Verification in this build.** Automated tests exercise date handling, both supplied prompts, exclusions, relative shares, zero placement, pacing and catalog selection. The Chromium suite uses controlled YouTube and X DOM fixtures with the unpacked extension. On the separate signed-out public check, YouTube had no recommendations and X returned a navigation failure. Signed-in behavior and a real model generation remain unverified.
