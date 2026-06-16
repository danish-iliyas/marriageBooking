# Marriage Booking App — Module-Wise Breakdown & Work Plan

Each module is self-contained. One developer or one sprint can own each module.
Modules marked **[Backend]** and **[Mobile]** can be worked in parallel by two people.

---

## Module 1 — Project Foundation
**Sprint 1 | Week 1**

### Goal
Get the project scaffolded, all tooling configured, and base components ready so every later module can build on a stable base.

### Tasks

**[Mobile]**
- `npx create-expo-app marriageBookingApp --template expo-template-blank-typescript`
- Configure ESLint + Prettier + Husky pre-commit hook
- Setup React Navigation v6 (all stacks defined as empty screens)
- Setup Redux Toolkit store + RTK Query base API
- Create theme: `colors.ts`, `fonts.ts`, `spacing.ts`
- Build base component library:
  - `AppButton` (primary, secondary, outline, danger variants)
  - `AppInput` (with error state, label, icon)
  - `AppCard` (shadow, rounded)
  - `AppBadge` (status colors)
  - `AppModal` (bottom sheet + center modal)
  - `AppLoader` (fullscreen + inline)
  - `ScreenWrapper` (safe area + scroll wrapper)
  - `AppHeader` (back button, title, right action)
  - `StarRating` (display + input mode)
  - `PriceTag` (₹ format with strike-through discount)
  - `EmptyState` (icon + message + CTA)
  - `ErrorBoundary`

**[Backend]**
- `npm init` Node.js + Express + TypeScript
- Prisma setup + PostgreSQL connection
- Full Prisma schema (all tables as designed)
- `prisma migrate dev` + seed script (2 cities, 5 halls, packages)
- JWT auth middleware
- Global error handler middleware
- Request logger (Morgan)
- Zod validation middleware
- Folder structure: routes / controllers / services / utils

### Deliverable
Running Expo app showing theme colors. Running Express server returning `{"status": "ok"}` on `/api/health`.

---

## Module 2 — Authentication
**Sprint 1 | Week 2**

### Goal
Users can register/login via mobile OTP or Google. Role-based sessions work.

### Tasks

**[Mobile]**
- `SplashScreen` — 2s logo animation → route to auth or home
- `OnboardingScreen` — 3-slide intro (show only on first launch via AsyncStorage flag)
- `LoginScreen` — mobile number input + "Send OTP" button
- `OTPVerifyScreen` — 6-digit OTP input, 60s resend timer, 3-attempt limit
- `ProfileSetupScreen` — name, email (shown if new user)
- Google Sign-In button (Firebase + `@react-native-google-signin`)
- Store JWT in `SecureStore`, auto-refresh on expiry
- `authSlice` — stores user profile, role, tokens
- `useAuth` hook — login/logout/refresh helper

**[Backend]**
- `POST /api/auth/send-otp` — generate 6-digit OTP, store in Redis (5 min TTL), send via MSG91
- `POST /api/auth/verify-otp` — verify, create user if new, return JWT + refresh token
- `POST /api/auth/google-login` — verify Google ID token via Firebase Admin SDK
- `POST /api/auth/refresh-token`
- `POST /api/auth/logout` — invalidate refresh token
- Role guard middleware (`requireRole('user' | 'owner' | 'admin')`)

### Deliverable
Full login/register flow working on device. JWT stored securely. Role routing works.

---

## Module 3 — City & Hall Discovery
**Sprint 2 | Weeks 3–4**

### Goal
Users can browse cities, see halls, filter/sort, and land on a hall detail page.

### Tasks

**[Mobile]**
- `CitySelectionScreen`
  - Grid/list of city cards (image + name + hall count)
  - Search bar with debounce
  - "Popular Cities" section at top
- `HallListingScreen`
  - FlatList of `HallCard` components
  - Filter bottom sheet: price range slider, capacity, AC/Non-AC, indoor/outdoor, parking, rating
  - Sort: Price Low-High, Rating, Popularity
  - Pull-to-refresh
- `HallCard` component:
  - Hall image, name, stars, rent, discount badge, capacity, starting package price
- `HallDetailScreen`
  - Horizontal image gallery (tap → full screen)
  - Basic info (name, address, phone, email)
  - Google Map (static map image → tap opens Google Maps app)
  - Facilities grid (AC, Parking, Generator, Rooms, Security, Wheelchair)
  - Pricing section (rent, discount, advance %, security deposit)
  - Reviews preview (top 3 + "See All")
  - CTA buttons: Book Now, View Packages, Check Availability, Add to Wishlist
- `HallGalleryScreen` — full-screen image viewer with swipe

**[Backend]**
- `GET /api/cities` — all active cities with hall count
- `GET /api/cities/:id` — city detail
- `GET /api/halls` — paginated list with filters (query params: city, minPrice, maxPrice, capacity, ac, parking, sort)
- `GET /api/halls/:id` — full hall detail
- `GET /api/halls/:id/images`
- `GET /api/halls/:id/reviews?limit=3`

### Deliverable
Full discovery flow from city → hall list → hall detail working with real API data.

---

## Module 4 — Packages, Tent & Raw Material
**Sprint 2 | Week 4**

### Goal
Users can explore all service tiers and pricing before deciding to book.

### Tasks

**[Mobile]**
- `PackagesListScreen` — grid of package cards (Wedding, Tilak, Haldi, etc.) with icons
- `PackageDetailScreen`
  - Guest-count pricing table (slab rows)
  - "What's Included" list with checkmark icons
  - "Book This Package" CTA → pre-fills booking step 1
- `TentPackagesScreen` — list of tent options (Basic, Premium, Luxury, Royal) for the hall
- `TentPackageDetailScreen` — guest-slab pricing, included items
- `RawMaterialScreen`
  - Accordion per guest slab (0–100, 101–200, etc.)
  - Expand to show item list + total cost
  - "I'll arrange food myself" note

**[Backend]**
- `GET /api/packages` — all package types
- `GET /api/halls/:id/packages` — packages available for specific hall
- `GET /api/halls/:id/packages/:pkgId/pricing` — slab pricing
- `GET /api/halls/:id/tent-packages`
- `GET /api/halls/:id/tent-packages/:tentId/pricing`
- `GET /api/halls/:id/raw-material`

### Deliverable
User can browse all packages, see per-slab pricing, and understand inclusions.

---

## Module 5 — Booking Flow + Live Price Calculator
**Sprint 3 | Weeks 5–6**

### Goal
The core booking journey — 4-step wizard with a live total that updates as user makes selections.

### Tasks

**[Mobile]**
- `bookingCartSlice` — state for: selected hall, package, tent, addons, guest count, date, total
- `AvailabilityCalendarScreen`
  - Month view, dates colored: green (available), red (booked), grey (past)
  - Tap available date → pre-select for booking
  - Data fetched per month via API
- `BookingStep1Screen` — date picker, package selector, guest count stepper
- `BookingStep2Screen` — customer name, mobile, email, address, special requests
- `BookingStep3Screen`
  - Add-Ons grid by category (Decoration, Catering, Photography, Entertainment, Makeup, Transport)
  - Each add-on card: image, name, price, +/- quantity selector
  - **Live Price Calculator** (sticky bottom bar):
    - Hall Rent
    - Package Cost
    - Tent Package Cost
    - Selected Add-Ons (each line item)
    - Subtotal, GST (18%), Grand Total
    - Updates instantly on every selection change
- `BookingStep4Screen` — payment options (Pay 20% advance / Pay 50% / Pay Full)
- Step progress indicator component (Step 1 of 4)

**[Backend]**
- `GET /api/halls/:id/availability?month=YYYY-MM` — returns array of booked dates
- `GET /api/addons?hall_id=X&category=Y`
- `POST /api/bookings` — create booking, lock the date
- `GET /api/bookings/my` — user's booking history
- `GET /api/bookings/:id` — booking detail

### Deliverable
Complete 4-step booking flow. Live price updates. Calendar shows real availability.

---

## Module 6 — Payments (Razorpay)
**Sprint 3 | Week 6**

### Goal
Secure payment collection with Razorpay. Booking confirmed only after payment success.

### Tasks

**[Mobile]**
- Install `react-native-razorpay`
- `PaymentScreen`
  - Show order summary (what they're paying for + amount)
  - Open Razorpay checkout (UPI, Card, Net Banking, Wallet options)
  - Handle: success, failure, dismiss
- `BookingConfirmationScreen`
  - Green checkmark animation
  - Booking ID, hall name, date, amount paid
  - "View Booking" and "Go Home" CTAs
  - Share booking via WhatsApp button
- Payment failure screen with retry option

**[Backend]**
- `POST /api/payments/create-order` — create Razorpay order, return order_id
- `POST /api/payments/verify` — verify Razorpay signature (HMAC SHA256), update booking status
- `POST /api/payments/webhook` — Razorpay webhook handler (backup verification)
- Update booking status to `confirmed` on successful payment
- Send WhatsApp notification via MSG91 on booking confirmed

### Deliverable
Real payment works in test mode. Booking status flips to confirmed on success. WhatsApp message sent.

---

## Module 7 — User Account & Social Features
**Sprint 4 | Week 7**

### Goal
Profile, bookings history, wishlist, comparison, reviews, referral.

### Tasks

**[Mobile]**
- `ProfileScreen` — avatar, name, email, phone, edit profile, logout
- `MyBookingsScreen` — tabs: Upcoming | Completed | Cancelled
- `BookingDetailScreen` — full booking info, payment history, cancel button
- `WishlistScreen` — saved halls grid, swipe-to-remove, tap → hall detail
- `HallComparisonScreen`
  - Select 2–3 halls (via compare button on hall card)
  - Side-by-side: rent, capacity, rating, facilities, AC, parking
  - "Book" button per column
- `ReviewWriteScreen` — star rating + text + up to 3 photos (post-event only)
- `ReferralScreen` — referral code display, copy, share, track how many used + discount earned

**[Backend]**
- `GET/POST/DELETE /api/wishlist`
- `POST /api/reviews` — only allowed if booking status = completed
- `GET /api/reviews/hall/:id` — paginated with avg rating
- `GET /api/user/profile`, `PUT /api/user/profile`
- `POST /api/user/upload-avatar` (Cloudinary)
- `GET /api/user/referral-stats`
- Referral logic: on new user signup with referral_code → grant discount coupon to referrer

### Deliverable
User can manage profile, view booking history, save halls, compare, write reviews, share referral code.

---

## Module 8 — Smart Features (AI Planner, Checklist, Notifications, i18n)
**Sprint 4 | Week 8**

### Goal
Value-add features that differentiate the app.

### Tasks

**[Mobile]**
- `AIBudgetPlannerScreen`
  - Inputs: city, guest count, budget, event type
  - Submit → API returns ranked suggestions: best hall + package + tent + addons combo that fits budget
  - Each suggestion shows total cost and what's included
  - "Book This Plan" CTA
- `EventChecklistScreen`
  - Auto-generated checklist by event type (Wedding = 30 items, Tilak = 12 items, etc.)
  - User can check items off (stored locally)
  - Timeline: items tagged with "2 weeks before", "1 day before", "day of event"
- `NotificationsScreen` — list all in-app notifications, mark read
- FCM push notification setup (`@react-native-firebase/messaging`)
  - Request permission on login
  - Handle foreground + background + quit state notifications
- i18n setup (`i18next` + `react-i18next`)
  - `en.json` + `hi.json` translation files
  - Language toggle in Settings
- `SettingsScreen` — language, notification preferences, change mobile, delete account
- Deep linking: `marriagehall://hall/:id` → opens HallDetailScreen
- Social share: share hall details image card via RN Share API

**[Backend]**
- `POST /api/ai-planner/suggest`
  - Input: city_id, guest_count, budget, event_type
  - Logic: filter halls by city + capacity, sort packages by fit to budget, rank by rating
  - Return top 3 combinations with cost breakdown
- `GET /api/checklists/:event_type` — static checklist data per event type
- `POST /api/notifications/send` — internal service to push via FCM
- Notification triggers: booking confirmed, payment received, 3-day reminder before event

### Deliverable
AI planner returns real suggestions. Notifications work. App available in Hindi. Deep links open correct screens.

---

## Module 9 — Hall Owner Panel *(FUTURE — Phase 2, not built in v1)*

> **Decision:** In v1, the Admin manages all hall listings directly after coordinating with owners offline.
> Hall owners only receive WhatsApp notifications (booking confirmed, payment received).
> The DB schema (`hall_owners` table, `owner_id` on halls, `role = 'owner'`) is designed now so this module can be plugged in later with zero schema changes.

### When to build this (trigger points):
- You have 50+ halls and admin work is becoming a bottleneck
- Hall owners are asking for self-service control
- You want to expand to new cities without manual onboarding

### What gets built in Phase 2:
**[Mobile — Owner Screens]**
- `OwnerDashboardScreen` — bookings this month, revenue, pending enquiries
- `OwnerHallListScreen` / `OwnerHallEditScreen` — manage their hall details
- `OwnerImageUploadScreen` — categorized image management
- `OwnerPackageManageScreen` / `OwnerAddonManageScreen` — self-service pricing
- `OwnerBookingListScreen` / `OwnerBookingDetailScreen` — confirm/cancel bookings
- `OwnerCalendarScreen` / `OwnerAnalyticsScreen`
- `OwnerEnquiriesScreen` / `OwnerPayoutsScreen`
- `KYCSubmitScreen` — Aadhar, GSTIN, bank passbook upload

**[Backend]**
- Unlock `/api/owner/*` routes (already stubbed, just add `requireRole('owner')` guard)
- Payout calculation: confirmed payments − platform commission %
- Enquiry reply → WhatsApp notification to customer

---

## Module 10 — Admin Panel
**Sprint 5 | Week 10**

### Goal
Platform admins can oversee everything, approve halls, review KYC, handle disputes.

### Tasks

**[Admin Web — React + Vite or React Native screens]**
- `AdminDashboard` — platform-wide stats: total halls, bookings today, revenue this month, pending KYC
- `AdminCityManage` — add/edit/delete cities, upload city image, mark popular
- `AdminHallApproval` — review new hall submissions, approve/reject with note
- `AdminKYCReview` — view submitted documents, approve/reject owner KYC
- `AdminHallList` — search all halls, toggle active/inactive, view detail
- `AdminBookingList` — all bookings, filter by status, date, city
- `AdminPaymentList` — all payments, manual verify, initiate refund
- `AdminUserList` — search users, view profile, block/unblock
- `AdminReports`
  - Revenue report (daily/weekly/monthly) with chart
  - Booking report (by city, by hall, by event type)
  - Popular halls report
  - Export to CSV

**[Backend]**
- All `/api/admin/*` routes (guarded by `requireRole('admin')`)
- `PUT /api/admin/halls/:id/approve`
- `PUT /api/admin/kyc/:id/approve`
- `POST /api/admin/refund/:payment_id`
- `GET /api/admin/reports/revenue?period=monthly`

### Deliverable
Admin can manage the entire platform without touching the database directly.

---

## Module 11 — Polish, Performance & Launch
**Sprint 6 | Week 11**

### Tasks

**Performance**
- [ ] FlatList optimization: `getItemLayout`, `keyExtractor`, `removeClippedSubviews`
- [ ] Image optimization: `react-native-fast-image` with caching headers
- [ ] RTK Query cache: set appropriate `keepUnusedDataFor` per endpoint
- [ ] Offline support: persist city list, wishlist, past bookings in Redux Persist

**Error Handling**
- [ ] Sentry integration (mobile + backend)
- [ ] Global React Error Boundary with friendly error screen
- [ ] Network error handler (retry button, offline banner)
- [ ] Backend: unhandled promise rejection handler + Sentry

**Security**
- [ ] Certificate pinning (for production)
- [ ] ProGuard rules for Android release
- [ ] App Transport Security for iOS
- [ ] Razorpay key stored in environment variables (never in repo)

**Store Submission**
- [ ] App icon (1024×1024 + all required sizes)
- [ ] Splash screen
- [ ] Screenshots for Play Store (phone + 10-inch tablet)
- [ ] App description in English + Hindi
- [ ] Privacy Policy page (required for both stores)
- [ ] `eas build --platform android --profile production`
- [ ] Google Play Console submission
- [ ] Apple App Store Connect submission (if iOS needed)

---

## Module Dependency Map

```
Module 1 (Foundation)
    │
    ├──► Module 2 (Auth)
    │        │
    │        ▼
    │    Module 3 (Discovery)
    │        │
    │        ├──► Module 4 (Packages)
    │        │
    │        └──► Module 5 (Booking Flow)
    │                 │
    │                 └──► Module 6 (Payments)
    │                           │
    │        ┌─────────────────┘
    │        ▼
    │    Module 7 (User Features)
    │
    ├──► Module 8 (Smart Features) — parallel with 7
    │
    ├──► Module 9 (Owner Panel) — PHASE 2, skip for v1
    │
    ├──► Module 10 (Admin Panel) — parallel with 7 & 8 (handles all hall management in v1)
    │
    └──► Module 11 (Polish) — after all above
```

---

## Sprint Summary Table

| Sprint | Weeks | Modules | Focus |
|--------|-------|---------|-------|
| Sprint 1 | 1–2 | 1, 2 | Foundation + Auth |
| Sprint 2 | 3–4 | 3, 4 | Discovery + Packages |
| Sprint 3 | 5–6 | 5, 6 | Booking + Payments |
| Sprint 4 | 7–8 | 7, 8 | User Features + Smart Features |
| Sprint 5 | 9–10 | 10, 11 | Admin Panel + Polish + Launch |

**Total: 10 weeks solo / 6 weeks with 2 developers (parallel modules)**
**Module 9 (Owner Panel) → Phase 2, built after v1 launch**

---

## Minimum Viable Product (MVP) Scope

If you want to launch faster, build only these modules first:

| Module | Include in MVP? |
|--------|----------------|
| 1 — Foundation | Yes |
| 2 — Auth | Yes |
| 3 — Discovery | Yes |
| 4 — Packages | Yes |
| 5 — Booking Flow | Yes |
| 6 — Payments | Yes |
| 7 — User Features | Partial (My Bookings + Profile only) |
| 8 — Smart Features | No (add post-launch) |
| 9 — Owner Panel | **NO — Phase 2 only** (Admin manages halls in v1) |
| 10 — Admin Panel | Yes (full — this is how halls get managed in v1) |
| 11 — Polish | Yes (at least crash reporting + store assets) |

**MVP Timeline: 6 weeks solo, 4 weeks with 2 developers**

---

## Environment Variables Reference

```env
# Mobile (.env)
EXPO_PUBLIC_API_BASE_URL=https://api.yourapp.com/api/v1
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxx
EXPO_PUBLIC_GOOGLE_MAPS_KEY=AIza...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=xxx

# Backend (.env)
DATABASE_URL=postgresql://user:pass@host:5432/marriage_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_super_secret
JWT_REFRESH_SECRET=your_refresh_secret
MSG91_API_KEY=xxx
MSG91_TEMPLATE_ID=xxx
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
FIREBASE_SERVICE_ACCOUNT_JSON='{...}'
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
PLATFORM_COMMISSION_PERCENT=10
```
