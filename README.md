# ASMJ Fresh Mart – Phase 1
Independent Spring Boot / Thymeleaf / MongoDB project.

## Run locally
Java 17, Maven 3.9+, MongoDB required.
Set MONGODB_URI to your MongoDB connection URI including database name, e.g. mongodb://localhost:27017/freshmart.
Run `mvn spring-boot:run` and open http://localhost:8080.

## Deploy on Render
1. Push this project to a new GitHub repository.
2. Render > New > Blueprint > select repository.
3. Set MONGODB_URI as a secret environment variable using your MongoDB Atlas connection string and database name.
4. Deploy. Health check is /actuator/health.

No WhatsApp integration or payment gateway is included. Phase 1 includes landing page, logo/favicon, registration, login, logout, and basic authenticated dashboard. Vendor approval, admin accounts, shopping, commission and legal pages remain future phases. Vendor registration does not yet establish an approved vendor shop.

Phase 2: Configure ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) on Render before first deployment. The first admin is created on startup; public registration cannot create admins. Existing admin passwords are not reset from environment variables. Vendors submit shop profiles for admin review. Rejected vendors can revise and resubmit. Approved profiles are locked pending an admin editing workflow. Shopping and product visibility remain Phase 3+.

## Phase 4
- Mandatory 10-digit Indian mobile number for new customer and vendor accounts. Existing accounts are not backfilled.
- Shared responsive styling for existing non-landing pages, including authentication, dashboards and catalogue.
- Public draft privacy policy at /privacy. Operator contact details and legal review are required before launch.
- Session cart, one vendor per cart, integer quantity per catalogue unit, current-price recalculation and ₹100 minimum subtotal display. Checkout and order persistence are Phase 5.
- Existing Render configuration is retained; no new environment variables.

## Phases 5–6
- Session cart checkout persists immutable order line prices and commission rate snapshots. Customer/vendor order history, cancellation before acceptance, vendor acceptance/rejection/completion, direct UPI reference reporting and vendor verification, and cash collection on completion are included.
- Admin `/admin/commissions` configures minimum and three contiguous slabs (defaults ₹100, ₹150, ₹550 and 4%, 5%, 6%). Completed orders become due; admin records per-order settlement reference. No payment gateway, WhatsApp, delivery fee calculation, refunds, stock decrement or automated settlement reminders are included.
- Vendor configures a direct UPI ID on shop profile; customer sees it only after vendor acceptance. Delivery address is collected; delivery availability/charges must be confirmed separately and are not calculated.
- No new environment variables. Preserve existing MongoDB collections. Existing Phase 4 session carts are not migrated. Test with a fresh login after deployment.

## Phase 7 — Common product images and marketplace information
- Admin manages one image per common catalogue item at `/admin/catalogue`. Customer and vendor product cards share the image; vendors do not need to upload photos.
- 13 bundled, generated WebP produce images are included for the seeded catalogue. New products use a local placeholder until an image is uploaded.
- Optional Cloudinary upload accepts JPG, PNG and WebP up to 3 MB. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in Render if custom uploads are required. Do not commit credentials. Existing bundled images work without Cloudinary.
- Cloudinary URLs use automatic format/quality and 600px width. Reset restores the bundled image or generic placeholder. Reset/replacement does not delete old Cloudinary assets; manage unused assets in Cloudinary.
- Images appear on admin catalogue, vendor products, customer browse and cart. Product image is common, not vendor-specific.
- Public `/info` explains shopping, direct payment and vendor onboarding. Existing customer/vendor order history remains unchanged. No in-app support ticket workflow is included in this release.
- No database migration or mandatory new environment variables. Verify image upload, fallback, role access and existing order flows before deployment.

## Phase 12
- Public and customer catalogue use a dedicated full-width responsive layout, not the dashboard sidebar grid.
- Wide search, category filters, result counts and distinct empty/no-match states.
- Product availability remains limited to approved vendors, active catalogue entries and in-stock offers.
- No database migration. Verify catalogue on desktop/mobile and guest/customer sessions after deployment.

## Phase 13 – Role navigation and cart recovery
- Centralized role-specific sidebars. Customers see Browse products, My orders and My cart only; vendors and admins see their respective menus.
- Restored customer sidebar on the authenticated catalogue; guests retain the full-width catalogue.
- Fixed nullable cart query parameter checks that caused the reported Thymeleaf exception.
- Added a branded access-denied page; existing CUSTOMER, VENDOR and ADMIN route restrictions remain enforced.
- No database schema changes. Static template, route and archive checks performed; Maven and live browser tests unavailable in this environment.

Phase 14: fixes Thymeleaf fragment precedence by moving conditional/role checks onto th:block wrappers, preserving role-specific navigation and full-width content layout.

## Phase 19 – Order tracking and responsive decisions
- New orders get an atomic MongoDB counter-based tracking ID `FM-000001-9876543210` using the registered customer mobile. The original UUID remains the internal key and existing orders retain their UUID display.
- The customer, vendor and admin commission screens display the tracking ID; action routes continue to use the internal ID.
- Vendor accept/reject share one CSRF-protected form and align horizontally on desktop and mobile (stack only at extremely narrow widths). Rejection has distinct styling.
- Counter gaps can occur when checkout races or an insert fails; numbers are unique, not guaranteed gap-free. The full customer mobile is visible on authorized order pages; treat it as personal data.
- No new environment variables or data migration. Verify new checkout, duplicate submissions, legacy orders, mobile layout and vendor decisions against the deployed database before production use.


## Phase 25 – customer location and vendor service area
- Vendor and admin configure up to 100 explicit six-digit PIN codes.
- New orders require a customer address and serviceable PIN for pickup and delivery.
- Address is saved on the order and reused as the customer's checkout default.
- Existing shops must configure serviceable PIN codes before receiving new orders.
- Historical orders without customer address display an explanatory message.
- No geographic radius or PIN lookup service is used. A PIN code is not proof of physical location.

## Phase 26 – optional vendor service area
No serviceable PIN configuration is required for ordering. Unmatched PIN codes do not block checkout; vendor sees a warning before accepting. Blank PIN list removes configured codes. Customer address and valid PIN remain required. Older orders show no assessment available.

## Phase 27 – saved customer checkout address
The customer account address pre-fills checkout. A successful new order updates only the five saved address fields, including clearing a removed landmark. Pickup and delivery orders both update the customer location; the separate delivery destination remains per-order only. Each order retains its own customer address snapshot. Duplicate order submissions do not overwrite the latest saved address.

Phase 27 build correction: renamed duplicate-order local variable to avoid collision with existing checkout variable.

## Phase 28 – Landing page acquisition

- Redesigned responsive public homepage, hero and customer/vendor calls to action.
- Featured offers reuse the approved-shop, active-product, in-stock catalogue; empty state supported.
- Registration links preselect customer or vendor while keeping the role editable.
- Added customer/vendor benefits and shopping steps. Existing payment, commission, checkout and security rules are unchanged.
- Featured offers are alphabetically selected (maximum six), not ranked or sponsored. Conversion analytics and FAQ were deferred; no tracking or unverified claims added.
- Maven, browser, MongoDB and deployment tests not run in this environment.


## Phase 30 — Vendor registration numbers
- Vendors receive a permanent FM-REG-000001 style public reference; customers and administrators do not consume sequence values.
- Startup creates a partial unique MongoDB index and assigns missing numbers to existing vendors in account-ID order. The atomic counter is shared across instances; existing numbers are preserved and sequence gaps are expected.
- Public catalogue and cart links use the registration number. Legacy email and vendorId URLs redirect to the new URL. Invalid references return an empty scoped catalogue.
- Admin vendor search accepts shop name or registration number; vendor profile and admin lists show the reference.
- The deployment MongoDB user needs permission to create indexes and update accounts/counters. Back up the database before production deployment. Startup migration requires MongoDB connectivity. Internal relationships remain unchanged.


## Phase 32 — Public registration role script
Spring Security explicitly permits unauthenticated GET access to /js/registration-role.js. The Phase 31 role synchronization and form retention are unchanged. Verify in an incognito browser that the script returns 200 and switching roles updates the address bar without submitting the form.

## Phases 33–37: customer shopping and order chat
- Customer dashboard provides direct shopping, cart, orders and payment history shortcuts.
- Cart checkout adds guidance and preserves existing minimum, location and payment validation.
- Customer payment history is available at `/customer/payments`; vendor payment history remains unchanged.
- Order-scoped customer/vendor chat persists messages in MongoDB (`order_messages`). Only the order participants can view or send messages. Existing orders can be used to start a conversation.
- Privacy page draft labels and release instructions removed from the public page. The legal policy still requires operator review before publication.

## Phases 38–40: Operations management
- Vendor order status/search filters and order summary counts; existing direct-payment and commission workflow retained.
- Vendor inventory search, listed/availability filters and owner-scoped availability actions; quantity tracking remains out of scope.
- Admin user role/search filters and customer/vendor counts; existing activation/suspension and vendor approval workflow retained.
- Validate with `mvn test` and `mvn package`; smoke-test vendor orders, inventory, admin filters and direct-payment workflows against a test database.

## Phases 41–44
- Commission dashboard shows outstanding and settled totals; settlement remains manual with a required reference. Commission uses pre-discount subtotal.
- Admin creates fixed-discount coupons with expiry and minimum subtotal. Approved vendors opt in/out; checkout validates code, vendor and expiry. No usage cap or percentage coupons.
- Customer/vendor notification bell opens latest 50 order/payment/fulfilment updates. Mark-all-read is stored per user. Feed reflects current order state, not a separate event history; no push or email.
- Vendor marks pickup orders ready and paid delivery orders dispatched. Existing complete action remains available after payment; no driver assignment or delivery tracking.
- Legacy orders without fulfilment state show PENDING. No automatic migration required.


## Phases 45–46
- Admin reports at /admin/reports, default last 30 days, India timezone, maximum 366-day range and 10,000 orders per report. Metrics use order creation date; completed sales are net of discounts, verified payments are payment-status based, commission is stored order commission. Vendor rows group by shop name.
- Shared responsive and accessibility CSS added to pages using fresh-theme.css.
- Existing data and workflows unchanged. Reports are read-only and do not export files.

## Phase 45–46 compilation hotfix
- Corrected notification feed to use MongoTemplate.find(Query, FreshOrder.class).
- Preserved the existing query, sorting, and 50-order limit.
- Maven compilation and live MongoDB/browser tests were not run in this environment.

## Runtime and navigation correction
- Added public FreshOrder getters for created, updated and customer, required by Thymeleaf order and notification templates.
- Added a shared branded header to authenticated application pages, including mobile role-based navigation and favicon coverage.
- Existing order/payment actions and data are unchanged. Verify notification, vendor order and vendor payment pages with existing records after deployment.


## Kids Fun Corner
- Added a no-login Kids Fun Corner section to the public landing page with four client-side mini-games: Fruit Memory, Count the Fruits, Fruit or Veggie sorting, and Guess the Fruit.
- Games run locally in the browser; no child account, personal data, external game service, advertising, or backend endpoint is used.
- Responsive game cards, keyboard focus styles, accessible status feedback and reduced-motion support are included.
- Game scores are temporary for the current page session and are not stored or transmitted.
- Validate the homepage on desktop and mobile and run `mvn test` / `mvn package` before production deployment.


## Kids Fun Corner – interaction and language tracing update

- Reworked game launch handling with delegated click events so the complete game card, including its visible “Play now” label, starts the selected game. The game panel is explicitly revealed and scrolls into view.
- Added starter character tracing sequences for Odia, English, Hindi, Kannada, Telugu and Marathi.
- Tracing supports touch, stylus and mouse through Pointer Events; includes clear, previous and next controls and progress display.
- Practice is local to the browser. No child account, personal details, remote API or tracking is used.
- Language sequences are starter practice sets, not a claim of a complete or pedagogically reviewed alphabet curriculum.

### Validation for this update
- `node --check` passed for `static/js/kids-fun.js`.
- Homepage structure and required game/tracing controls were checked.
- Full Maven build and real-device/browser interaction testing were not run in this environment. Test the six scripts and pointer tracing on Android/iOS touch browsers before production release.

## Kids Fun Corner – tracing reliability update
- Replaced canvas-rendered guide glyphs with a large DOM text guide so Odia, Hindi, Kannada, Telugu and Marathi characters use the device's installed script fonts and remain visible.
- Added selectable green, pink, blue, orange and purple tracing pens, plus an eraser tool and clear-board action.
- Added explicit click handlers to each complete game card so Play Now starts the selected mini-game.
- Added cache-busting version `kids-fun.js?v=3` so browsers fetch the corrected interactions after deployment.
- Validation: JavaScript syntax check passed; source structure and control IDs inspected. Maven and real-device/browser testing still required before production deployment.
