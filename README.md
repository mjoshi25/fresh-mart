# ASMJ Fresh Mart — Kids Learning & Play Corner

## Consolidated repair
- Reworked the Kids Fun Corner JavaScript initialization to run after DOM readiness.
- Bound each Play Now card directly to its game.
- Kept game initialization independent from language tracing.
- Added direct handlers for all six language selectors and Previous/Next controls.
- Added colour pen selection, eraser, clear/retry, and pointer drawing for touch, mouse and stylus.
- Updated the script cache-busting version to `kids-fun.js?v=5`.

## Included activities
- Fruit Memory
- Count the Fruits
- Fruit or Veggie?
- Guess the Fruit
- Odia, English, Hindi, Kannada, Telugu and Marathi character tracing.

## Verification
- `node --check` passed for `kids-fun.js`.
- Homepage IDs and script reference checked against JavaScript event bindings.
- ZIP integrity checked.
- Maven is not installed in the build environment; Maven packaging and live browser/device testing have not been completed.


## Website visitor counter
- A compact **Visitors** count is displayed in the shared top header across pages.
- Counts unique browser identifiers recorded since the feature is deployed; it is not a historical count from before deployment.
- A random first-party `asmj_visitor` cookie is used (up to one year). A new visit session is counted after 30 minutes of inactivity.
- Raw IP addresses are not stored. Admin routes, static assets and health checks are excluded.
- Clearing cookies or switching browser/device may count the same person again. The counter is an approximate browser count, not verified human identities.
- Visitor records are stored in MongoDB collection `visitor_records`.

## Phase 47 — Mobile navigation and visitor analytics
- Fixed the mobile dropdown layout by overriding inherited navigation flex distribution; menu links now stack in a compact, scrollable panel with consistent touch targets instead of being spaced across a tall panel.
- Preserved the existing role-specific customer, vendor and admin navigation links.
- Added the same unique visitor count to the public landing-page header; it uses the existing shared visitor model value, not a second counter.
- Expanded the admin Reports and Analytics page with unique browsers, total visit sessions, first-time visitors today, and visitors active in the last five minutes.
- Session count increments after 30 minutes of inactivity. The active count is an approximate recent-browser activity metric, not a real-time connected-user count.
- Visitor analytics remain first-party and do not store raw IP addresses.

## Phase 47 verification status
- ZIP integrity and static source checks passed.
- Verified the homepage visitor badge is bound to the shared `totalUniqueVisitors` model attribute.
- Verified the admin reports view receives and renders the four visitor metrics.
- Maven is not installed in this environment; Java compilation, MongoDB aggregation/runtime, Thymeleaf rendering and live Android-browser testing remain pending.


## Phase 49 — Alphabet completion and kids activities
- Expanded the native alphabet selector with additional script letters and conjuncts for Odia, Hindi/Marathi, Kannada and Telugu.
- Changed the alphabet selector from a single horizontal row to a responsive multi-row, scrollable grid so final letters are not hidden off-screen.
- Added Find the Odd One Out and Healthy Food Hero activities, each with short shuffled rounds and feedback.
- Existing games and manual tracing controls are retained.


## Phase 56 – Neighbourhood grocery marketplace
- Expanded the catalogue to vegetables, fruits, grocery staples, packaged food, dairy, beverages, personal care and household products.
- Added starter grocery catalogue entries for rice, atta, dals, sugar, salt, cooking oil, tea, coffee, biscuits and detergent.
- Vendors can request products with the expanded category and unit choices and set prices per kg, litre, pack or item.
- Customers can select multiple quantities for kg/litre products and multiple packs/units for packaged products.
- Active coupons are shown on product cards and again in the cart when the selected vendor has opted in.
- Existing coupon rules are preserved: admin-created fixed-amount discounts, minimum subtotal, expiry, vendor participation, coupon code validation at checkout.
- Existing ₹100 minimum order and direct customer-to-vendor payment flow remain unchanged.


## Phase 56 – Neighbourhood grocery marketplace
- Expanded catalogue categories to vegetables, fruits, grocery, dairy, packaged food, beverages, personal care and household.
- Added starter grocery entries: rice, wheat atta, toor dal, moong dal, sugar, salt, cooking oil, tea, coffee, biscuits and detergent.
- Vendors can request products using expanded category and unit options and set prices per kg, litre, pack or item.
- Customers can select fractional kg/litre quantities and multiple packs/items.
- Active coupons are shown on product cards and in the cart when the selected vendor has opted in.
- Preserved fixed-amount coupon, minimum subtotal, expiry, vendor participation and checkout code validation rules.
- Preserved ₹100 minimum order and direct customer-to-vendor payment flow.


## Phase 57 – Visit Store storefront
- Added a Visit Store link to each public product card.
- Added a public storefront route using the vendor registration number and only approved vendor accounts/stores.
- Storefront lists all active, in-stock products for that vendor across all supported categories.
- Added store-local product search and category filters.
- Preserved product pack/quantity selection, cart add flow and vendor coupon presentation.
- Storefront does not expose vendor email or private account details.
