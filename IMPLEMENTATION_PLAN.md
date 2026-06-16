# Marriage Booking App — Complete Implementation Plan

## Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Mobile | React Native (Expo SDK 51+) | Cross-platform iOS + Android |
| Navigation | React Navigation v6 | Standard, well-maintained |
| State | Redux Toolkit + RTK Query | API caching + global state |
| UI | React Native Paper + custom | Material Design base, customizable |
| Backend | Node.js + Express.js | Fast REST APIs |
| Database | PostgreSQL | Relational, strong for bookings |
| Cache | Redis | Session, calendar availability |
| ORM | Prisma | Type-safe DB access |
| Auth | JWT + Firebase Auth | OTP & Google login |
| Payments | Razorpay | Best for India (UPI, cards, net banking) |
| Storage | Cloudinary | Image upload + CDN |
| Maps | Google Maps SDK | Hall location + directions |
| Notifications | Firebase Cloud Messaging | Push notifications |
| WhatsApp | Twilio / MSG91 | Booking alerts via WhatsApp |
| SMS | MSG91 / Fast2SMS | OTP delivery |
| Hosting | Railway / Render (backend) | Easy Node.js deploy |
| CDN | Cloudflare | Fast asset delivery |

---

## What Was Missing — Added to Plan

1. **Payment Gateway (Razorpay)** — UPI, cards, wallets, EMI for Indian users
2. **Cancellation & Refund Policy** — Per-hall cancellation rules, automated refund triggers
3. **Wishlist / Saved Halls** — Users save favorite halls for later comparison
4. **Hall Comparison** — Side-by-side compare 2–3 halls (rent, capacity, facilities)
5. **In-App Chat / Enquiry** — Customer ↔ Hall Owner messaging before booking
6. **Hall Owner KYC / Verification** — Document upload, admin approval before listing
7. **Multi-language (Hindi + English)** — i18n support, critical for UP/Delhi market
8. **Booking Cancellation Flow** — User cancels, refund calculated per policy
9. **Event Checklist** — Auto-generated per event type (tilak, wedding, reception)
10. **Deep Linking & Social Sharing** — Share hall page via WhatsApp/Instagram
11. **Referral System** — Refer a friend → discount on next booking
12. **Offline Caching** — City list, favorite halls, past bookings available offline
13. **Document Upload** — Aadhar/ID for booking verification
14. **Hall Availability API** — Expose for Google Calendar integration (future)
15. **Analytics Dashboard (Hall Owner)** — Views, enquiries, conversion rate per hall

---

## Database Schema (Complete)

```sql
-- Users
users { id, name, mobile, email, password_hash, profile_pic, referral_code, referred_by, role[user|owner|admin], created_at }

-- Cities
cities { id, city_name, city_image, state, popular, status, created_at }

-- Hall Owners
hall_owners { id, user_id, business_name, gst_number, kyc_status[pending|approved|rejected], bank_account, ifsc_code }

-- Marriage Halls
marriage_halls { id, owner_id, city_id, name, slug, address, lat, lng, phone, email, rating, total_reviews, capacity, hall_rent, discount, advance_percent, security_deposit, description, ac[bool], parking[bool], generator[bool], rooms[bool], security[bool], wheelchair[bool], indoor[bool], outdoor[bool], status[active|inactive|pending], created_at }

-- Hall Images
hall_images { id, hall_id, image_url, image_type[gallery|stage|dining|parking|rooms], sort_order }

-- Packages
packages { id, package_name, description, icon }

-- Hall Packages (which hall offers which packages)
hall_packages { id, hall_id, package_id, is_available }

-- Package Pricing (per guest slab per hall)
package_pricing { id, hall_id, package_id, min_people, max_people, price }

-- Tent Packages
tent_packages { id, hall_id, tent_name, description }

-- Tent Pricing
tent_pricing { id, tent_package_id, min_people, max_people, price, includes_json }

-- Raw Material Pricing
raw_material_pricing { id, hall_id, min_people, max_people, price, items_json }

-- Add-Ons
addons { id, hall_id, category[decoration|catering|photography|entertainment|makeup|transport], name, price, description, image_url }

-- Bookings
bookings { id, user_id, hall_id, package_id, tent_package_id, booking_date, event_date, guest_count, hall_rent, package_cost, tent_cost, addon_cost, raw_material_cost, total_amount, advance_paid, balance_amount, status[pending|confirmed|completed|cancelled], cancellation_reason, cancellation_date, created_at }

-- Booking Addons
booking_addons { id, booking_id, addon_id, quantity, price }

-- Payments
payments { id, booking_id, user_id, amount, payment_type[advance|partial|full|refund], payment_method, razorpay_order_id, razorpay_payment_id, status[pending|success|failed], paid_at }

-- Reviews
reviews { id, hall_id, user_id, booking_id, rating, comment, images_json, reply, created_at }

-- Wishlist
wishlists { id, user_id, hall_id, created_at }

-- Enquiries / Chat
enquiries { id, user_id, hall_id, message, reply, status[open|replied|closed], created_at }

-- Notifications
notifications { id, user_id, title, body, type, reference_id, is_read, created_at }

-- Cancellation Policies
cancellation_policies { id, hall_id, days_before_event, refund_percent }
```

---

## App Screens (Complete List)

### Onboarding & Auth
- `SplashScreen`
- `OnboardingScreen` (3 slides — first launch only)
- `LoginScreen` (Mobile OTP / Google)
- `OTPVerifyScreen`
- `ProfileSetupScreen`

### Main App (User)
- `CitySelectionScreen`
- `HallListingScreen`
- `HallDetailScreen`
- `HallGalleryScreen` (full-screen swipeable images)
- `PackagesListScreen`
- `PackageDetailScreen`
- `TentPackagesScreen`
- `TentPackageDetailScreen`
- `RawMaterialScreen`
- `AvailabilityCalendarScreen`
- `BookingStep1Screen` (date, package, guests)
- `BookingStep2Screen` (customer info)
- `BookingStep3Screen` (price summary + add-ons)
- `BookingStep4Screen` (payment options)
- `PaymentScreen` (Razorpay WebView)
- `BookingConfirmationScreen`
- `BookingDetailScreen`
- `MyBookingsScreen`
- `WishlistScreen`
- `HallComparisonScreen`
- `SearchScreen` (global search)
- `ProfileScreen`
- `NotificationsScreen`
- `EnquiryScreen`
- `ReviewWriteScreen`
- `AIBudgetPlannerScreen`
- `EventChecklistScreen`
- `ReferralScreen`
- `SettingsScreen` (language, notifications, account)

### Hall Owner Panel — FUTURE PHASE 2
> Not built in v1. Admin manages all halls directly.
> Schema is designed to support this later — `hall_owners` table and `owner_id` on halls are kept in the DB.
> When ready, add `role = 'owner'` users and build these screens:
- `OwnerDashboardScreen`
- `OwnerHallListScreen` / `OwnerHallEditScreen`
- `OwnerImageUploadScreen`
- `OwnerPackageManageScreen` / `OwnerAddonManageScreen`
- `OwnerBookingListScreen` / `OwnerBookingDetailScreen`
- `OwnerCalendarScreen` / `OwnerAnalyticsScreen`
- `OwnerEnquiriesScreen` / `OwnerPayoutsScreen`
- `KYCSubmitScreen`

### Admin Panel (React web or React Native)
- `AdminDashboardScreen`
- `AdminCityManageScreen`
- `AdminHallApprovalScreen`
- `AdminHallListScreen`
- `AdminBookingListScreen`
- `AdminPaymentScreen`
- `AdminKYCReviewScreen`
- `AdminUserListScreen`
- `AdminReportsScreen`

---

## Backend API Structure

```
/api/v1
  /auth
    POST /send-otp
    POST /verify-otp
    POST /google-login
    POST /refresh-token
    POST /logout

  /cities
    GET /                     (list all active cities)
    GET /:id                  (city detail)
    GET /:id/halls            (halls in city with filters)

  /halls
    GET /                     (list + filter + search)
    GET /:id                  (hall detail)
    GET /:id/images
    GET /:id/packages
    GET /:id/tent-packages
    GET /:id/addons
    GET /:id/raw-material
    GET /:id/availability     (?month=YYYY-MM)
    GET /:id/reviews
    POST /:id/enquiry

  /packages
    GET /                     (all package types)
    GET /:id/pricing

  /bookings
    POST /                    (create booking)
    GET /my                   (user's bookings)
    GET /:id                  (booking detail)
    PUT /:id/cancel

  /payments
    POST /create-order        (Razorpay order)
    POST /verify              (webhook + manual verify)
    GET /booking/:id          (payment history)

  /addons
    GET /                     (list by category)
    GET /:id

  /reviews
    POST /                    (submit review)
    GET /hall/:id

  /wishlist
    GET /
    POST /
    DELETE /:hall_id

  /notifications
    GET /
    PUT /:id/read
    PUT /read-all

  /user
    GET /profile
    PUT /profile
    POST /upload-avatar
    GET /referral-stats

  /ai-planner
    POST /suggest             (guests + budget → suggestions)

  /owner
    (FUTURE PHASE 2 — not built in v1)
    (All hall management done via /admin routes in v1)

  /admin
    (full CRUD for all resources)
```

---

## Phase-by-Phase Development Plan

### Phase 1 — Foundation (Weeks 1–2)
- [ ] Expo project setup with TypeScript
- [ ] Folder structure, ESLint, Prettier
- [ ] React Navigation stack setup (all routes defined)
- [ ] Redux Toolkit + RTK Query configured
- [ ] Theme system (colors, fonts, spacing tokens)
- [ ] Reusable base components (Button, Card, Input, Badge, Modal, Loading)
- [ ] Backend: Node.js + Express + Prisma + PostgreSQL
- [ ] Prisma schema with all tables
- [ ] DB migration and seed data (cities, sample halls)
- [ ] JWT auth middleware
- [ ] Error handling middleware

### Phase 2 — Auth & Core Screens (Weeks 3–4)
- [ ] Splash + Onboarding screens
- [ ] OTP login (MSG91 integration)
- [ ] Google Sign-In (Firebase)
- [ ] Profile setup
- [ ] City Selection screen with search
- [ ] API: /auth and /cities endpoints

### Phase 3 — Hall Discovery (Weeks 5–6)
- [ ] Hall Listing screen with filter drawer
- [ ] Hall Detail screen (all sections)
- [ ] Image Gallery (full-screen swiper)
- [ ] Google Maps integration (hall location)
- [ ] Packages list + detail screens
- [ ] Tent packages + Raw material screens
- [ ] API: /halls, /packages endpoints

### Phase 4 — Booking Flow (Weeks 7–8)
- [ ] Availability Calendar (mark booked/available dates)
- [ ] Booking Steps 1–4 (multi-step form)
- [ ] Add-On Services selection with live price calculator
- [ ] Booking summary screen
- [ ] API: /bookings, /addons endpoints

### Phase 5 — Payments (Week 9)
- [ ] Razorpay SDK integration
- [ ] Advance / Partial / Full payment options
- [ ] Payment confirmation screen
- [ ] Razorpay webhook handler
- [ ] Receipt generation (PDF via react-native-print or email)

### Phase 6 — User Features (Week 10)
- [ ] My Bookings screen + detail
- [ ] Booking cancellation + refund logic
- [ ] Wishlist (save/remove halls)
- [ ] Hall Comparison (select 2–3 halls, side-by-side)
- [ ] Reviews & Rating (post booking only)
- [ ] Notifications screen
- [ ] Referral system (share code, track usage)

### Phase 7 — Smart Features (Week 11)
- [ ] AI Budget Planner screen
- [ ] Event Checklist (auto-generated by event type)
- [ ] Multi-language (Hindi / English via i18n)
- [ ] Global Search screen
- [ ] Deep linking (share hall page link)
- [ ] WhatsApp notification (MSG91 / Twilio)
- [ ] FCM push notifications

### Phase 8 — Hall Owner Panel (FUTURE — not in v1)
> Skipped for v1. Admin handles everything.
> Build this in v2 when scaling to self-service hall onboarding.

### Phase 8 — Admin Panel (Week 12)
- [ ] Admin web dashboard (React or React Native)
- [ ] City management
- [ ] Hall approval / KYC review
- [ ] Booking & payment oversight
- [ ] Reports: revenue, bookings, popular halls

### Phase 10 — Polish & Launch (Week 14)
- [ ] Offline caching (city list, wishlists, past bookings)
- [ ] Performance optimization (FlatList, image lazy load)
- [ ] Error boundaries + crash reporting (Sentry)
- [ ] App icon, splash screen, store assets
- [ ] Google Play Store submission
- [ ] App Store submission

---

## Folder Structure

```
marriageBookingApp/
├── src/
│   ├── api/                    # RTK Query API slices
│   │   ├── authApi.ts
│   │   ├── hallsApi.ts
│   │   ├── bookingsApi.ts
│   │   ├── packagesApi.ts
│   │   └── ...
│   ├── components/             # Reusable UI components
│   │   ├── common/             # Button, Input, Card, Badge, etc.
│   │   ├── hall/               # HallCard, HallGallery, FacilityBadge
│   │   ├── booking/            # BookingStepHeader, PriceRow, AddonCard
│   │   └── calendar/           # AvailabilityCalendar
│   ├── screens/                # One folder per flow
│   │   ├── auth/
│   │   ├── cities/
│   │   ├── halls/
│   │   ├── packages/
│   │   ├── booking/
│   │   ├── payment/
│   │   ├── profile/
│   │   ├── owner/
│   │   └── admin/
│   ├── navigation/
│   │   ├── AppNavigator.tsx    # Root navigator
│   │   ├── AuthStack.tsx
│   │   ├── UserStack.tsx
│   │   ├── OwnerStack.tsx
│   │   └── AdminStack.tsx
│   ├── store/                  # Redux store + slices
│   │   ├── store.ts
│   │   ├── authSlice.ts
│   │   ├── cartSlice.ts        # Booking cart (selected addons etc.)
│   │   └── uiSlice.ts
│   ├── hooks/                  # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useBookingCart.ts
│   │   ├── useLocation.ts
│   │   └── useNotifications.ts
│   ├── utils/
│   │   ├── currency.ts         # ₹ formatter
│   │   ├── dateUtils.ts
│   │   ├── validators.ts
│   │   └── deepLink.ts
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── fonts.ts
│   │   ├── spacing.ts
│   │   └── index.ts
│   ├── i18n/
│   │   ├── en.json
│   │   └── hi.json
│   └── constants/
│       ├── config.ts           # API base URL, Razorpay key
│       └── enums.ts
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── app.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── package.json
├── app.json
├── package.json
└── tsconfig.json
```

---

## Key Third-Party Packages

```json
{
  "dependencies": {
    "expo": "~51.0.0",
    "@react-navigation/native": "^6.x",
    "@react-navigation/stack": "^6.x",
    "@react-navigation/bottom-tabs": "^6.x",
    "@reduxjs/toolkit": "^2.x",
    "react-redux": "^9.x",
    "react-native-paper": "^5.x",
    "react-native-maps": "^1.x",
    "@react-native-google-signin/google-signin": "^12.x",
    "react-native-razorpay": "^2.x",
    "react-native-calendar-picker": "^7.x",
    "react-native-image-viewing": "^0.x",
    "react-native-image-picker": "^7.x",
    "react-native-share": "^10.x",
    "react-native-reanimated": "^3.x",
    "@react-native-async-storage/async-storage": "^1.x",
    "react-native-fast-image": "^8.x",
    "i18next": "^23.x",
    "react-i18next": "^14.x",
    "react-native-pdf": "^6.x",
    "@notifee/react-native": "^7.x",
    "@react-native-firebase/app": "^20.x",
    "@react-native-firebase/messaging": "^20.x"
  }
}
```

---

## Security Checklist

- [ ] JWT with short expiry (15 min) + refresh token rotation
- [ ] OTP rate limiting (max 3 attempts per 10 min)
- [ ] Razorpay webhook signature verification
- [ ] Input validation (Zod on backend)
- [ ] SQL injection protection via Prisma parameterized queries
- [ ] Image upload file type + size validation (Cloudinary)
- [ ] HTTPS only (SSL certificate)
- [ ] Role-based API guards (user/owner/admin)
- [ ] Sensitive data never logged
- [ ] Android ProGuard / iOS bitcode enabled for release
