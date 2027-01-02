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
