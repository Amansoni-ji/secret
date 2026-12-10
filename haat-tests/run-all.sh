#!/usr/bin/env bash
# Runs every Haat check. Needs the site served on :8765 (cd haat && python3 -m http.server 8765).
# Usage: bash haat-tests/run-all.sh [output-dir]   (screenshots and logs go to the output dir)
set -u
cd "$(dirname "$0")"
OUT="${1:-/tmp/haat-test-out}"; mkdir -p "$OUT"/{shots,mob,ui}
curl -s -o /dev/null http://localhost:8765/app.html || { (cd ../haat && python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 1; }
run() { echo "== $1"; shift; timeout 590 "$@" > "$OUT/$(basename "$2" .js).log" 2>&1; echo "exit $?"; grep -E '"errs"|XSS HITS|PAGE ERRORS|hits|cspViolations' "$OUT/$(basename "$2" .js).log" | head -6; }
run "web suite"         node test.js "$OUT"
run "app flows (old)"   node mob.js "$OUT"
run "web/app sync"      node mob2.js "$OUT"
run "app flows (new)"   node flows.js
run "xss fuzz control"  node fuzzctl.js
run "xss fuzz"          node fuzz.js
run "url fuzz"          node urlfuzz.js
run "storage full (app)" node storage-full-app.js
run "storage full (web)" node storage-full-web.js
run "description editor" node desc.js
run "search, WhatsApp, form checks" node round3.js "$OUT"
run "edit customer, order notes, undo" node round4.js "$OUT"
run "product photos, website undo" node round5.js "$OUT"
run "backup and restore" node round6.js "$OUT"
run "print slips, share, large text" node round7.js "$OUT"
run "dark mode and appearance" node round8.js "$OUT"
run "big shops: paging, search, speed" node round9.js "$OUT"
run "website big shop, storage meter" node round10.js "$OUT"
run "website dark mode" node round11.js "$OUT"
run "accessibility: dialogs, focus, landmarks" node round12.js "$OUT"
run "motion, press states, haptics" node round13.js "$OUT"
run "menu, quick sale, back" node round14.js "$OUT"
run "home: greeting, setup guide, numbers, tips" node round15.js "$OUT"
run "orders: day groups, tabs in place, cards, timeline" node round16.js "$OUT"
run "products: rows, tabs in place, inventory, product cards" node round17.js "$OUT"
run "customers: rows, search in place, show more, customer cards" node round18.js "$OUT"
run "analytics, live view, reading the home chart" node round19.js "$OUT"
run "discounts, search, alerts" node round20.js "$OUT"
run "tab spinner, page skeletons, website ghosts" node round22.js "$OUT"
run "touch feedback like the reference" node round24.js
run "search clear, share, search listing, discount dates and limits, receipts, segments, definitions, vibration" node round28.js
echo "== large text (130%) at 360px"; node large-text.js "" 360 1.3
[ -d ../haat-android/app/assets ] && run "apk csp" node csp.js
echo "== button crawler (lists dead or erroring buttons; links that open the web admin are expected)"
timeout 590 node crawl.js "$OUT" home,orders,order/1086,order/1050,fulfil/1086,refund/1050,neworder,drafts,draft/D1,checkouts,products,product/p2,product/new,inventory,menu,sale,customers,customer/c1,analytics,live,discounts,discount/WELCOME10 > "$OUT/crawl.log" 2>&1
grep -E "ERROR" "$OUT/crawl.log" || echo "no button errors"
echo "logs in $OUT"
