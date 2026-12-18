# ConnextGo — Demo Guide

**Move Anything, Anywhere** · Connext assignment prototype by Ghousemoddin Bandar

- **Live demo (no login):** https://muse.ai/s/connext-app-prototype-xkg6xqbxyxixgdx0xc/RSaPj5rPstTUzJxaBNMA7iGArIDxyR0diRZxBaQbbvY
- **GitHub:** https://github.com/bandar-ghousemoddin/connext-app-prototype
- **Analysis:** [`ANALYSIS.md`](./ANALYSIS.md) · **Setup:** [`README.md`](./README.md)

## 2-Minute Demo Script (what to say)

1. **Opening (15 sec):** "I studied Porter for goods and Rapido for rides. Both use the same machinery — location, vehicle selection with upfront fare, partner matching, OTP, live tracking and digital payment. So I built **ConnextGo**, one app for goods and rides, as a Java Full Stack project: Spring Boot, React, MySQL and Docker."
2. **Home (15 sec):** Point out Send Goods, Bike Taxi, Auto, Cab and Packers & Movers in one app, plus wallet, offers and profile.
3. **Booking (40 sec):** "Send Goods, Koramangala to Whitefield. Vehicles are shown by capacity like Porter, with fare and ETA like Rapido. The fare breakup — base, distance, platform fee, GST and welcome discount — comes from my backend fare engine. I choose UPI and confirm."
4. **Tracking (30 sec):** "Partner assigned with rating, vehicle number and pickup OTP. Tracking moves through arriving, picked up, in transit and delivered. Cancellation is allowed before the trip starts, and every booking is saved in My Bookings."
5. **Analysis + close (20 sec):** Open the Analysis tab. "This is the Porter vs Rapido comparison and the workflows I documented. The full research is in ANALYSIS.md, the code is on GitHub, and Docker runs everything with one command. I am ready to build the production version with real maps, dispatch and payments."

## Exact Click Steps — Live Link

1. Open the live demo link above in any browser (phone or laptop).
2. Tap **Send Goods** → choose pickup/drop → select **Mini Truck** → review fare breakup → choose **UPI** → **Confirm booking**.
3. Note the driver card (name, rating, vehicle number) and **OTP**; watch the tracking timeline advance to **Delivered**; give a star rating.
4. Open **My Bookings** to show the completed booking in history.
5. Book a **Bike Taxi** with Schedule Later + Cash, then **Cancel** it to show cancellation and cancelled status.
6. Open **Analysis** tab for Porter vs Rapido comparison and workflow documentation.
7. Open **Profile** for wallet, offers and support/safety.

## Run the Full Stack with Docker

```bash
git clone https://github.com/bandar-ghousemoddin/connext-app-prototype.git
cd connext-app-prototype
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173 (header badge: "Java Full Stack · API connected")
- Backend health: http://localhost:8080/actuator/health → `{"status":"UP"}`
- Stop: `Ctrl+C`, then `docker compose down`

Dev mode without Docker/MySQL: `cd backend && mvn spring-boot:run -Dspring-boot.run.profiles=dev` (H2), then `npm install && npm run dev`.

## API Demo (curl)

```bash
# Vehicle catalogue
curl http://localhost:8080/api/services

# Fare quote (Mini Truck, 10 km)
curl -X POST http://localhost:8080/api/fare/quote \
  -H "Content-Type: application/json" \
  -d '{"serviceCode":"mini-truck","distanceKm":10}'

# Create booking (partner + OTP assigned, status ASSIGNED)
curl -X POST http://localhost:8080/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"pickupLocation":"Koramangala","dropLocation":"Whitefield","serviceCode":"cab-sedan","distanceKm":12,"paymentMethod":"UPI"}'

# Advance tracking / cancel / history
curl -X PATCH http://localhost:8080/api/bookings/1/advance
curl -X PATCH http://localhost:8080/api/bookings/1/cancel
curl http://localhost:8080/api/bookings
```

## Deliverables Checklist (HR ask → proof)

| HR ask | Show this |
|---|---|
| Porter analysis (flow/UI, features, booking, pricing, tracking, order management) | ANALYSIS.md §1.1–§1.8 |
| Rapido analysis (journey, selection, pricing, tracking, payment, UI/UX) | ANALYSIS.md §2.1–§2.8 |
| Workflow documentation | ANALYSIS.md §5.1–§5.7 |
| Working prototype, essential screens, smooth journey | Live demo link + Docker run |
| Demo of basic functionalities | This DEMO.md script + click steps |

## Likely HR Questions — Short Answers

- **Why Java Full Stack?** "It is my core stack and matches the role. Spring Boot gives clean layered APIs, JPA/MySQL persistence, validation, tests and Docker deployment."
- **How is fare calculated?** "Base fare + per-km × distance + platform fee + 5% GST − welcome discount, computed in the backend FareService and stored on the booking, so the fare is locked and itemised."
- **How does tracking work here vs production?** "Here the status lifecycle ASSIGNED → ARRIVING → ARRIVED → IN_PROGRESS → COMPLETED is advanced through the API and simulated in the UI. In production, partner GPS over WebSockets drives the same state machine."
- **How would matching/dispatch work?** "Nearest partner by geo-index (Redis GEO/PostGIS), filtered by vehicle type, rating and acceptance — documented in ANALYSIS.md §6.2."
- **What is different from Porter/Rapido?** "One booking engine for goods and rides, one history, one wallet — Porter is goods-only and Rapido is ride-first."
- **What next if selected?** "Real maps and GPS, partner app, payments gateway, scheduled/multi-stop bookings, business dashboard with GST invoicing, and the safety suite — roadmap in ANALYSIS.md §7."
- **Are tests included?** "Yes — backend MockMvc integration tests cover catalogue seeding, fare maths, booking lifecycle, cancellation and validation. Run `cd backend && mvn test`."

## Author

**Ghousemoddin Bandar** — Full Stack Developer (Java · Spring Boot · React · MySQL · Docker)
GitHub: https://github.com/bandar-ghousemoddin
