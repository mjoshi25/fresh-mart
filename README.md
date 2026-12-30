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
