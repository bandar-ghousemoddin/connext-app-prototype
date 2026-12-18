# ConnextGo — Move Anything, Anywhere

## Porter & Rapido — Reverse Engineering and Feature Analysis (Connext assignment)

**Prepared for:** Connext India — Full Stack Developer assignment
**Prepared by:** Ghousemoddin Bandar
**Objective:** Study the Porter and Rapido apps (flow, features, booking, pricing, tracking, payments and UI/UX) and use the findings to build a basic working Connext application prototype.

> Note: This analysis is based on the publicly visible customer-facing flows of both apps. Internal systems (dispatch algorithms, driver-side apps, pricing engines) are inferred from the customer experience and standard industry practice, and are marked as such where relevant.

---

## 1. Porter — Feature Analysis

Porter is an intracity logistics platform. Its core promise is **transparent, on-demand truck booking** — replacing the offline process of negotiating with local tempo/truck owners, where pricing is opaque and availability is uncertain.

### 1.1 App flow (customer journey)

1. **Home screen** — Service tiles up front: *Trucks*, *Two-wheelers (parcel)*, *Packers & Movers*, *Intercity / courier*. Saved addresses and recent bookings are one tap away.
2. **Location entry** — Pickup and drop with map pin + address search, saved addresses (Home/Office), and the option to add stops.
3. **Vehicle selection** — Vehicles listed by **load capacity and body size** (e.g. Tata Ace ~750 kg, Pickup 8 ft ~1.25 ton, Tata 407 ~2.5 ton), each with an upfront fare estimate. This is Porter's most important UX idea: the user chooses by *what fits*, not by vehicle names they may not know.
4. **Booking details** — Goods type, optional labour/loading help, scheduled time (now or later), receiver contact details.
5. **Fare & confirmation** — Itemised fare (base fare, distance fare, labour charges, GST), coupon application, payment method, then *Confirm booking*.
6. **Driver assignment** — Nearby partner is assigned; the customer sees driver name, photo, rating, vehicle number and can call/chat.
7. **Live tracking** — Real-time map tracking with status stages (driver arriving → loading → in transit → delivered), shareable tracking link for the receiver.
8. **Delivery & closure** — OTP / proof of delivery at drop, final invoice (GST invoice for businesses), rating and feedback.

### 1.2 Key features

| Area | Features |
|---|---|
| Booking | Instant and scheduled bookings, multi-stop trips, repeat/rebook, saved addresses |
| Vehicles | Two-wheeler parcel, mini trucks, pickups, larger trucks, packers & movers, intercity |
| Pricing | Upfront fare estimate before booking; base + per-km by vehicle; add-ons (labour, extra stops, waiting); coupons; toll/permit extra at actuals |
| Tracking | Live GPS tracking, status timeline, share trip link, ETA updates, notifications |
| Payments | UPI, cards, net-banking, wallets, cash to driver; GST invoicing; Porter wallet/credits |
| Trust | Verified driver partners, ratings, goods-transit insurance options, customer support, e-POD |
| Business | Porter for Enterprise — API, dashboard, bulk bookings, monthly billing |


### 1.3 Booking process (Porter)
Pickup/drop with map pin and saved addresses → vehicle by capacity → goods type, labour and schedule (now/later) → itemised fare → confirm → partner assigned. Multi-stop and repeat bookings are supported; businesses get dashboard/API booking.

### 1.4 Pricing process (Porter)
Upfront estimate = base fare + per-km rate by vehicle size, plus add-ons (labour/loading, extra stops, waiting time), coupons, GST and tolls at actuals. GST invoice is issued, important for business customers.

### 1.5 Tracking process (Porter)
Live GPS map with stage timeline (partner arriving → loading → in transit → delivered), ETA updates, notifications and a shareable tracking link for the receiver.

### 1.6 Order management process (Porter)
Every order has an ID, route, vehicle, fare breakup, partner and status; history, rebook, invoices/e-POD and support are managed per order. Cancellation is free before partner arrival (policy-based charges after).

### 1.7 UI observations (Porter)
Capacity-first vehicle cards, fare visible before confirmation, saved addresses and recent bookings reduce taps; the main risk is users choosing the wrong vehicle size, so a load guide would help.

### 1.8 Strengths and gaps

- **Strengths:** Price transparency vs offline market; capacity-based vehicle selection; strong B2B offering; reliable intracity supply.
- **Gaps/opportunities:** Goods-only focus (no passenger rides); fare can change with waiting/extra distance causing disputes; first-time users may still be unsure which vehicle fits their goods (a load-size guide/estimator would help).

---

## 2. Rapido — Feature Analysis

Rapido is a ride-hailing platform best known for **bike taxis** — positioning itself as the fastest and most affordable way through congested city traffic — and has expanded into autos, cabs and parcel delivery.

### 2.1 Customer booking journey

1. **Home screen** — Pickup/drop search at the top, service tiles (*Bike*, *Auto*, *Cab*, *Parcel*), saved places, offers banner.
2. **Location entry** — Map-based pin drop with address search and recent/saved locations.
3. **Ride selection** — Ride types listed with **fare and ETA side by side** (Bike, Bike Premium, Auto, Cab Mini/Sedan), so the trade-off between price and comfort is visible at a glance.
4. **Fare review & payment** — Upfront fare, coupon, payment method (UPI, card, wallet, cash), then *Book*.
5. **Captain assignment** — A nearby captain is matched; customer sees captain name, rating, vehicle number and a **ride OTP**.
6. **Pickup** — Captain navigates to pickup; customer shares OTP to start the ride (prevents wrong-rider pickup).
7. **Live tracking** — Real-time route tracking, share trip with family, in-app chat/call (number masking), SOS/emergency button.
8. **Drop & payment** — Fare finalised (adjustments for route change/tolls), payment, invoice, rating and tip option.

### 2.2 Key features

| Area | Features |
|---|---|
| Services | Bike taxi, auto, cab (mini/sedan/XL), parcel delivery, Rapido for Business |
| Booking | Instant rides, scheduled rides, saved places, rebook, ride for someone else |
| Pricing | Upfront fare; base + per-km; surge/dynamic pricing in peak hours; coupons and passes/subscriptions |
| Tracking | Live GPS, ETA, share trip, route display, status notifications |
| Payments | UPI, cards, Rapido wallet, cash; postpaid options via partners |
| Safety | Ride OTP, verified captains, helmet policy for bike taxis, SOS, trip sharing, masked calling |
| Retention | Coins/loyalty, referral offers, power-pass subscriptions |


### 2.3 Ride/service selection (Rapido)
Bike, Bike Premium, Auto, Cab Mini/Sedan/XL and Parcel are shown with fare + ETA side by side, so price vs comfort/speed is decided in one glance.

### 2.4 Pricing process (Rapido)
Upfront fare = base fare + per-km rate, with dynamic/surge pricing at peak hours, coupons/passes and toll adjustments; breakup is available on the invoice.

### 2.5 Tracking process (Rapido)
Live route tracking with ETA, status notifications, share-trip for family, in-app chat/masked calling and SOS.

### 2.6 Payment process (Rapido)
UPI, cards, Rapido wallet and cash; payment method is chosen before booking and charged/finalised at drop, with invoice and optional tip.

### 2.7 UI/UX observations (Rapido)
Very fast happy path (search → select → book), strong safety communication (OTP, SOS, sharing), saved places and offers on home; surge surprises are the main UX risk.

### 2.8 Strengths and gaps

- **Strengths:** Bike taxi speed in traffic and low fares; simple, fast booking flow (few taps); strong safety communication (OTP, SOS, sharing).
- **Gaps/opportunities:** Surge pricing can surprise users; bike rides are weather-exposed and single-passenger; goods movement is limited to small parcels (no trucks/shifting).

---

## 3. Comparison Table

| Aspect | Porter | Rapido |
|---|---|---|
| Core service | Goods delivery — trucks, tempos, packers & movers | Passenger rides — bike taxi, auto, cab (+ small parcels) |
| Primary user need | "Move my goods at a fair, known price" | "Reach faster and cheaper than a cab" |
| Vehicle selection logic | By **load capacity / body size** | By **comfort, speed and price** |
| Booking flow | Pickup/drop → vehicle → goods details → fare → confirm | Pickup/drop → ride type → fare → confirm |
| Pricing model | Base fare + per-km by vehicle size; add-ons (labour, stops, waiting) | Base fare + per-km; dynamic/surge pricing at peak |
| Fare transparency | Itemised estimate with GST invoice | Upfront fare with breakup on invoice |
| Driver assignment | Nearest available partner vehicle (inferred matching by location, vehicle type, rating) | Nearest captain (inferred matching by location, rating, acceptance) |
| Tracking | Live map, status stages, shareable link for receiver | Live map, ETA, share trip with family |
| Verification | Delivery OTP / e-POD | Ride-start OTP |
| Payments | UPI, cards, wallets, cash; business billing | UPI, cards, wallet, cash |
| Safety/trust | Verified partners, ratings, goods insurance | Verified captains, SOS, helmet policy, masked calls |
| Business offering | Strong B2B (API, dashboard, monthly billing) | Rapido for Business (employee commute) |
| Key differentiator | Transparent truck pricing vs offline negotiation | Fastest, cheapest intra-city ride |

**Insight:** Porter and Rapido solve opposite halves of urban mobility — *things* and *people* — with remarkably similar product machinery: location entry, vehicle/ride selection with upfront fare, partner matching, OTP verification, live tracking, digital payments and ratings. A combined app can reuse one booking engine for both.

---

## 4. UX Findings

1. **Upfront fare before commitment** is the single biggest trust builder in both apps; users abandon flows where price appears only at the end.
2. **Selection by outcome, not jargon** — Porter shows capacity ("up to 750 kg"), Rapido shows ETA + fare. Connext shows both capacity/passengers and fare on every vehicle card.
3. **Fewest taps to book** — saved places, recent locations and default payment method reduce the happy path to ~4 taps.
4. **OTP at pickup** is a small feature with outsized trust impact (right driver, right customer/goods).
5. **Status timeline** (assigned → arriving → arrived → in progress → completed) reduces support calls because users can self-serve "where is my driver?".
6. **Share-trip** turns every booking into a safety feature and a viral loop.
7. **Fare breakup on demand** — headline total first, itemisation one tap away; this prototype shows the full breakup before confirming.
8. **Clear cancellation policy** with free cancellation before partner arrival reduces booking hesitation.

---

## 5. ConnextGo Application — Workflows Implemented in the Prototype

The prototype, branded **ConnextGo — Move Anything, Anywhere**, combines both journeys into one app with four services: **Send Goods, Bike Taxi, Auto, Cab**, plus Profile/Wallet/Offers and an in-app Analysis page.

### 5.1 Booking workflow

```
Home (choose service)
  → Pickup & drop selection (preset areas, swap button, distance + time estimate)
  → Vehicle selection (capacity/passengers, ETA, fare per vehicle)
  → Fare estimate breakdown + payment method
  → Confirm booking
  → Partner assigned (name, rating, trips, vehicle number) + pickup OTP
  → Live tracking timeline (simulated stages)
  → Completed / Cancelled → saved to booking history
```

### 5.2 Pricing workflow

- Distance is estimated between pickup and drop areas (road-factor adjusted).
- Fare = **base fare + (per-km rate × distance) + platform fee + 5% GST − welcome discount**.
- Per-km rate varies by vehicle, following Porter's capacity-based pricing for goods and Rapido's comfort-based pricing for rides.
- The full breakup is shown **before** confirming; the total is locked at booking.

### 5.3 Tracking workflow

- Stages: *Searching → Partner assigned → Partner arriving → Arrived at pickup → Trip in progress → Completed*.
- The prototype simulates stage progression on a timer; in production this is driven by the partner's GPS stream over WebSockets.
- Cancellation is allowed until the trip starts, mirroring both apps' policies.

### 5.4 Payment workflow

- Methods: UPI, Card, Cash, Connext Wallet (selected before booking, charged on completion in production).
- Fare, payment method and booking ID are stored with every booking for invoicing.

### 5.5 Order management workflow

- Every booking is saved with ID (`CNX…`), service, vehicle, route, distance, fare, payment method, partner and status.
- **My Bookings** lists history with status badges (active / completed / cancelled), persisted in MySQL through the Spring Boot API (`GET /api/bookings`), with `localStorage` as the offline-demo fallback.

### 5.6 Cancellation workflow
Customer can cancel from the tracking screen until the trip starts (backend rejects cancellation after IN_PROGRESS/COMPLETED). Cancelled bookings remain visible in My Bookings with a cancelled status badge, mirroring Porter/Rapido order history.

### 5.7 Rating, support and safety workflow
Partner rating and trip count are shown before pickup; after completion the customer journey ends with rating/feedback (live demo) and support/safety options are documented in the Profile screen and §7 roadmap (SOS, trip sharing, masked calling, goods insurance). In production, support tickets carry the booking ID and full order context.

---

## 6. Architecture

### 6.1 Implemented architecture (this repository) — Java Full Stack

The prototype is implemented as a real full-stack application, not only a UI mock:

```
React + Vite frontend (nginx in Docker, :5173)
        │  REST /api/*  (nginx proxies to backend; CORS for Vite dev server)
        ▼
Spring Boot 3.3 backend (Java 17, :8080) — layered design
├── controller/   ConnextController — services, fare quote, bookings, advance/cancel
├── service/      FareService (fare engine) · BookingService (lifecycle, partner + OTP)
├── repository/   Spring Data JPA repositories
├── model/        ServiceOffering (vehicle catalogue) · Booking · BookingStatus
├── dto/          Validated request/response records
└── config/       CORS · global exception handler · catalogue seeder
        │  Spring Data JPA / Hibernate
        ▼
MySQL 8 (Docker Compose)  ·  H2 in-memory (dev profile + tests)
```

Implemented backend behaviour:

- **Vehicle catalogue** seeded in the database (parcel bike, Mini Truck, Pickup 8 ft, Tata 407, bike taxi, auto, cab Mini/Sedan/XL) with base fare, per-km rate, capacity and ETA — `GET /api/services`.
- **Fare engine** — base + per-km × distance + platform fee + 5% GST − welcome discount, itemised breakup returned by `POST /api/fare/quote` and stored on every booking.
- **Booking lifecycle** — `POST /api/bookings` assigns a partner (name, rating, vehicle number) and pickup OTP with status `ASSIGNED`; `PATCH /api/bookings/{id}/advance` moves tracking ARRIVING → ARRIVED → IN_PROGRESS → COMPLETED; `PATCH /api/bookings/{id}/cancel` cancels before trip start. Invalid transitions and same pickup/drop are rejected with clear errors.
- **Persistence** — bookings and fare breakup stored via JPA; history served by `GET /api/bookings`. The React UI calls these APIs when the backend is up (header shows "API connected") and falls back to local simulation for standalone demo.
- **Ops** — Actuator health endpoint, Docker Compose (MySQL + backend + frontend with healthchecks), non-root backend container, MockMvc integration tests covering catalogue, fare maths, lifecycle, cancellation and validation.

### 6.2 Production architecture (proposed)

```
Mobile/Web clients
      │
API Gateway ── Auth service (OTP login, JWT)
      ├── Booking service      (create/cancel/track orders)
      ├── Pricing service      (fare rules, surge, coupons, GST)
      ├── Matching service     (nearest partner by geo-index, e.g. Redis GEO / PostGIS)
      ├── Tracking service     (WebSocket GPS streaming, ETA via maps API)
      ├── Payment service      (UPI/card gateway, wallet, refunds, invoices)
      ├── Notification service (push/SMS/WhatsApp status updates)
      └── Partner service      (onboarding, KYC, ratings, payouts)
Databases: PostgreSQL (orders/users), Redis (live locations, sessions), S3 (POD/invoices)
```

Key design decisions carried over from the analysis:

- **One booking engine, two verticals** — goods and rides share location, pricing, matching, tracking and payment services; only vehicle catalogue and fare rules differ.
- **Fare locked at booking** with itemised breakup stored on the order, to avoid end-of-trip disputes.
- **OTP-verified start** for both rides and goods pickup.
- **Event-driven status updates** so tracking, notifications and support all read the same order state machine.

---

## 7. Future Scope

1. Real maps integration (address search, route polyline, live ETA) and GPS-based tracking.
2. Partner app with job offers, navigation, earnings and payout dashboard.
3. Scheduled bookings, multi-stop goods trips, labour/loading add-ons (Porter-style).
4. Dynamic pricing, coupons, passes and loyalty (Rapido-style).
5. Packers & movers and intercity goods; cab rentals and outstation rides.
6. Business dashboard with GST invoicing, bulk bookings and API access.
7. Safety suite: SOS, trip sharing links, masked calling, goods insurance.
8. Ratings, feedback and support chat with order-context awareness.

---

*Prototype implementation: see `README.md` for run instructions. The in-app "Porter vs Rapido Analysis" page summarises this document for reviewers.*
