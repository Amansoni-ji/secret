# Haat checks

Browser tests for the website (`haat/index.html`), the phone app (`haat/app.html`) and the Android build.
They use Playwright with the preinstalled Chromium and expect the site on `http://localhost:8765`.

    cd haat && python3 -m http.server 8765 &
    bash haat-tests/run-all.sh /tmp/haat-out

| Script | What it checks |
|---|---|
| test.js | Website end to end: admin, storefront, checkout, point of sale, settings (`"errs": []` = pass) |
| mob.js | Phone app main flows: fulfil, new order, product edit, search |
| mob2.js | Web and app share one store in the same browser |
| flows.js | App filters, sort, refunds, drafts, checkouts, alerts, live view, swipe to close |
| crawl.js | Taps every button on every app screen and lists dead or erroring ones |
| fuzz.js / fuzzctl.js | Puts script payloads in every stored text field and opens every page; must report 0 hits. fuzzctl proves the detector works |
| urlfuzz.js | Payloads in URL ids on web and app |
| storage-full-app.js / -web.js | Fill storage; the app and website must say the change was not saved |
| large-text.js | Every app screen with text at 130% (the APK follows the phone's font size up to 130%); lists anything that spills off screen |
| round8.js | Dark mode follows the phone (browser or Android shell), Menu > Appearance overrides it and is remembered; disabled buttons and sheets look right in dark |
| round9.js | Big shop (600 products, 800 customers, 2,500 orders): long lists show 50 at a time with "Show more", search finds rows past the first 50 (customers also by phone, inventory by SKU), look-ups stay correct, list screens open fast on a slow CPU |
| round10.js | Website with a big shop: Inventory has search and 50-row pages with correct Committed counts; the shop shows 24 products with Load more; the Admin button no longer covers the footer. Storage meter on web and app backup screens, and a warning once storage passes 80% |
| round11.js | Website admin dark mode: follows the device, Account menu > Appearance (Auto, Light, Dark) overrides it and is remembered; shop, landing page and till keep their own colours; store preview links use the store's text colour |
| round12.js | Accessibility: every dialog and sheet has a name, Tab stays inside it, focus goes back to the button that opened it; signup and setup are in a main landmark, the theme editor preview has no extra banner or footer, button names include their visible text, no empty table headers |
| round13.js | How the phone app moves (timings from the reference recording): sheets slide away when closed and close with a quick flick, long sheets drag up to full height, tab content fades while the header stays put, detail screens fade in and out, going back returns to the same place in a list, big titles shrink into the top bar, the title menu fades out, every tappable thing shows a pressed state in light and dark, haptics fire for the right moments, nothing moves under reduce motion, digits are even width, frames stay smooth with a 4x slower CPU |
| round14.js | The phone Menu and Quick sale: the Menu fades in as a dark full-screen page, sections open and close with a slide and are remembered, Tab skips closed sections, Close goes back to the same place, the backup warning shows when the store is not backed up; Back never bounces to a finished form (new order, fulfil, cancel); Quick sale adds products, options and custom amounts, refuses more than the stock, adds by SKU with Enter (a Bluetooth scanner types this way), takes discounts, notes, cash with change and UPI or card, refuses stale stock, keeps the stock when storage is full, writes a paid Point of Sale order the web admin can open, and stays smooth with a 4x slower CPU |
| round15.js | Home on the phone: the greeting follows the time of day (checked at four fixed times) and today's sales line is right; the setup guide has the same 7 steps as the web admin, starts closed with the next step one tap away, ticks steps off when they are done on the phone or the web (including a backup saved through Android), slides open and closed and remembers it, opens one step at a time, can be hidden with Undo and brought back from Settings (also hiding it in the web admin); Edit Home turns numbers on and off (never the last one), switches line and bars and the period before, and keeps the choices; items sold and average order value are right per day and in total; the Today range says Today and Yesterday; tips show one at a time, can be dismissed, put off for 3 days (and come back), or marked helpful or not, and go away when they no longer fit; dark contrast, reduced motion, smooth with a 4x slower CPU |
| round16.js | Orders screens on the phone, like the reference app: the list has a heading for each day, a facts line (customer, items, time, delivery) and coloured tags; the status tabs change the list in place with a 100 ms fade, are pressed buttons in a named group, and the chosen tab slides into view on a 320 px phone and stays in view when you come back; every empty list (no match, empty tab, no orders, no drafts, no abandoned checkouts) explains itself and offers one way on; the order and draft pages are white cards on grey whose headings are just their words, with the fulfil date, Add tracking, a payment reminder and which order of the customer's this is (1st to 13th checked); the timeline has day headings, newest first, and a comment is added in place as plain text while the box keeps focus and sits above the tab bar; customers never join after their first order, including stores saved before; Show more eases in only the new rows; tags and small text pass 4.5:1 in light and dark; nothing fades with reduced motion; frames stay smooth at 4x slower CPU. |
| round17.js | Products screens on the phone, like the reference app: product rows have no lines, the name on up to two lines and a facts line (how many are available, amber when low and red when none, and how many variants), a green dot for an active product (read out as Active) and a tag for a draft; the status tabs change the list in place with a 100 ms fade as pressed buttons in a named group; empty lists (no match, an empty tab, no products, nothing to count) explain themselves and offer one way on; inventory puts its hint first, shows each row's option, SKU and a Low stock / Out of stock word, and a saved count (rounded, never below 0) changes its own row in place and survives a reload; Show more eases in only the new rows; the product page is white cards on grey with Media, Pricing, Publishing and Variants or Inventory headings; the name box grows for a long name, Enter ends it, and the name moves into the top bar after scrolling past it and follows typing; Cancel and Save stay whole on a 320 px phone; text passes 4.5:1 and the green dot 3:1 in light and dark; nothing fades with reduced motion; frames stay smooth at 4x slower CPU. |
| round7.js | Packing slips print from the app (browser print or the Android print service), Share order details, slip text stays text |
| round6.js | Back up and restore (app, website and the Android save path); junk, damaged and hostile backup files are refused or made harmless |
| round5.js | Add a large phone photo to a product (app and website; it is shrunk to fit), refuse non-images, remove a photo, website Undo after delete and cancel |
| round4.js | Edit customer contact and address, order notes (app and website), Undo after delete, archive, cancel and mark-as-paid in the app |
| round3.js | App search (SKU, phone, tracking, codes, pages, recent searches, Enter), WhatsApp links on app and website, stricter add-customer, discount and product checks |
| desc.js | Product description editor saves |
| perf.js | Screen draw times with the CPU slowed 4x (not pass/fail; watch for jumps) |
| csp.js | Runs the APK's bundled files under the APK's security policy, offline (build the APK first) |

Android: `bash haat-android/build.sh` needs `apt-get install apksigner zipalign android-sdk-platform-23 dalvik-exchange`.

## Website dark mode CSS

The dark rules at the end of `haat/styles.css` are generated. After changing colours in `styles.css`, run
`python3 haat-tests/tools/gen-dark-css.py` from the repo root: it rewrites the block between `/* DARK:GEN */` and
`/* DARK:HAND */` and keeps the hand-tuned rules after `/* DARK:HAND */`. Then run `round11.js` and look at the screenshots.
