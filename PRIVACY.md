# FeedChanger beta data handling

FeedChanger has no backend, ad network, analytics service, or API key. It uses the storage permission and content scripts limited to www.youtube.com and x.com. Scripts load across these hosts so they can detect navigation back to Home. Feed processing runs on supported Home routes while the relevant plan is active.

The extension uses page structure, visible elements, link identifiers and ad indicators to identify eligible slots and prevent repeats. These identifiers stay in memory for the Home visit. Original titles, post bodies, account credentials, cookies and native browsing histories are not included in the stored metrics.

The applied goal, topic labels, search terms, preferences and aggregate results are stored in Chrome local extension storage on this device. Different Chrome profiles do not sync. Counters are grouped by plan, local day, topic and site, bounded to 1,500 rows. Changing plans starts new counts and old rows are discarded on the next measured event. Settings can erase history, and removing the extension clears its local storage. Exported files and separately saved studio preview data remain until you delete them.

If you choose Chrome AI, the extension supplies the typed goal and the bundled catalog to Chrome's built-in model. Chrome manages model availability and downloads. The local rules require no model. You can review and edit suggestions before applying.

The extension displays cards in third-party pages. Treat displayed interests as visible to people with access to your screen or browser. Opening a link sends its destination or search terms to the selected service. The destination may associate a click with your account. Native platforms may continue to register an underlying item as shown even while the extension covers it. The extension cannot control their processing.
