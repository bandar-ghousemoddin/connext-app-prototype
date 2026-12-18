# ConnextGo — Move Anything, Anywhere

### Connext assignment prototype · Java Full Stack (Spring Boot + React + MySQL + Docker)

A working prototype of the **Connext** application, built after reverse-engineering the **Porter** (goods delivery) and **Rapido** (bike taxi / rides) apps. It combines both journeys into one app — send goods with trucks and tempos, or book a bike taxi, auto or cab — with upfront fares, OTP-verified pickup and live tracking.

Built as a **Java Full Stack** project: React frontend, Spring Boot REST API, JPA/Hibernate persistence, MySQL in Docker (H2 for zero-setup dev), all runnable with one Docker Compose command.

> Assignment for Connext India — Full Stack Developer role, by **Ghousemoddin Bandar**.
>
> **▶ Live demo (no login, open in any browser):** https://muse.ai/s/connext-app-prototype-xkg6xqbxyxixgdx0xc/RSaPj5rPstTUzJxaBNMA7iGArIDxyR0diRZxBaQbbvY
>
> **💻 GitHub repository:** https://github.com/bandar-ghousemoddin/connext-app-prototype
>
> **📄 Research:** [`ANALYSIS.md`](./ANALYSIS.md) · **🎬 Demo guide:** [`DEMO.md`](./DEMO.md)

## Assignment Deliverables — HR Requirement → Where It Is

| HR requirement | Delivered in |
|---|---|
| Porter analysis — app flow & UI, key features, booking / pricing / tracking / order management | [`ANALYSIS.md`](./ANALYSIS.md) §1 (explicit sub-sections 1.1–1.7) |
| Rapido analysis — booking journey, ride/service selection, pricing, tracking, payment, UI/UX | [`ANALYSIS.md`](./ANALYSIS.md) §2 (explicit sub-sections 2.1–2.7) |
| Comparison + findings applied to the prototype | `ANALYSIS.md` §3–§4; in-app **Porter vs Rapido Analysis** tab |
| Basic documentation of application workflows | `ANALYSIS.md` §5 (booking, pricing, tracking, payment, order management, cancellation, rating/support) |
| Working Connext app prototype — essential screens, core functionalities, smooth user journey | Live demo link above + this repo (React frontend + Spring Boot API + MySQL, Docker Compose) |
| Demo of implemented basic functionalities | [`DEMO.md`](./DEMO.md) — 2-minute script, exact click steps, Docker steps, API curl examples |
| Deadline | 19 December 2026, 5:00 PM IST |

## Features

- **Home services** — Send Goods, Bike Taxi, Auto and Cab in one app
- **Pickup & drop selection** — preset service areas with swap, distance and time estimate
- **Vehicle selection** — capacity/passenger info, arrival ETA and fare per vehicle (Porter-style for goods, Rapido-style for rides)
- **Fare estimate breakdown** — base fare, distance fare, platform fee, GST (5%) and welcome discount, computed by the backend fare engine
- **Payment methods** — UPI, Card, Cash, Connext Wallet
- **Partner assignment** — driver name, rating, vehicle number and pickup OTP, assigned by the backend
- **Live tracking** — status timeline ASSIGNED → ARRIVING → ARRIVED → IN_PROGRESS → COMPLETED, advanced through the API, with cancellation before trip start
- **Booking history** — persisted in the database via the API (merged with local history in the UI)
- **Graceful offline demo** — if the backend is not running, the UI falls back to local simulation so the prototype still demos anywhere; a header badge shows "API connected" vs "Demo mode"
- **In-app analysis page** — Porter vs Rapido feature comparison for reviewers
- **Profile, wallet & offers** — customer profile, ConnextGo Wallet balance, welcome offers and support/safety section

## Architecture

```
┌────────────────────────────┐        REST /api/*        ┌──────────────────────────────┐
│  React + Vite frontend     │ ────────────────────────▶ │  Spring Boot 3.3 backend     │
│  (nginx in Docker, :5173)  │   nginx proxies /api      │  Java 17 · layered design    │
│  Home · Booking · Tracking │ ◀──────────────────────── │  controller → service →      │
│  History · Analysis        │        JSON responses     │  repository → JPA entities   │
└────────────────────────────┘                           └──────────────┬───────────────┘
                                                                        │ Spring Data JPA
                                                         ┌──────────────▼───────────────┐
                                                         │  MySQL 8 (Docker)            │
                                                         │  H2 in-memory (dev profile)  │
                                                         │  service_offerings · bookings│
                                                         └──────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, plain CSS (mobile-first, app-like layout) |
| Backend | Java 17, Spring Boot 3.3, Spring Web, Spring Data JPA, Bean Validation, Actuator |
| Database | MySQL 8 (Docker / production profile), H2 in-memory (dev profile + tests) |
| Packaging | Docker Compose — frontend (nginx) + backend (Temurin JRE, non-root) + MySQL with healthchecks |
| Tests | JUnit 5 + MockMvc integration tests (fare quote, booking lifecycle, cancellation, validation) |

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/services` | Vehicle catalogue (goods, bike, auto, cab) with base fare, per-km rate, capacity, ETA |
| POST | `/api/fare/quote` | Fare breakup for a service + distance (base, distance, platform fee, GST, discount, total) |
| POST | `/api/bookings` | Create booking — assigns partner + OTP, status `ASSIGNED` |
| GET | `/api/bookings` | Booking history, newest first |
| GET | `/api/bookings/{id}` | Single booking |
| PATCH | `/api/bookings/{id}/advance` | Advance tracking one step (→ ARRIVING → ARRIVED → IN_PROGRESS → COMPLETED) |
| PATCH | `/api/bookings/{id}/cancel` | Cancel booking (allowed until trip starts) |
| GET | `/actuator/health` | Health check (`{"status":"UP"}`) |

## Run with Docker (recommended, one command)

```bash
cp .env.example .env        # optional; defaults work as-is
docker compose up --build
```

Then open **http://localhost:5173**. The backend API is on http://localhost:8080 (try `/actuator/health` and `/api/services`), MySQL on port 3306. Stop with `Ctrl+C`, then `docker compose down`.

## Run Locally (dev mode, no MySQL needed)

Terminal 1 — backend with in-memory H2:

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Terminal 2 — frontend:

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. The header badge should show "🟢 Java Full Stack · API connected".

Run backend tests:

```bash
cd backend && mvn test
```

## Project Structure

```
connext-app-prototype/
├── src/                  React frontend (App.jsx, styles.css)
├── backend/              Spring Boot API
│   └── src/main/java/com/bandar/connext/
│       ├── controller/   REST endpoints
│       ├── service/      Fare engine + booking lifecycle
│       ├── repository/   Spring Data JPA repositories
│       ├── model/        ServiceOffering, Booking, BookingStatus
│       ├── dto/          Request/response records
│       └── config/       CORS, exception handler, catalogue seeder
├── docker-compose.yml    MySQL + backend + frontend
├── Dockerfile            Frontend build → nginx (proxies /api to backend)
├── nginx.conf
├── ANALYSIS.md           Porter & Rapido reverse-engineering + workflows
├── DEMO.md               2-minute demo script + HR Q&A
└── README.md
```

## Demo Flow (2 minutes)

1. **Home** — point out goods + rides in one app (the Connext differentiator) and the "API connected" badge.
2. **Send Goods** — Koramangala → Whitefield, choose Mini Truck, show the fare breakup from the backend fare engine.
3. **Confirm booking** — partner assigned with rating, vehicle number and OTP; booking saved in MySQL via the API.
4. **Live tracking** — watch the status timeline advance through the backend; mention cancellation before trip start.
5. **My Bookings** — history served from the database.
6. **Porter vs Rapido Analysis** tab — walk through the comparison and what Connext takes from each.
7. Optionally show `GET /api/services` and `/actuator/health` in the browser, and the layered backend code.

## Documentation

- [`ANALYSIS.md`](./ANALYSIS.md) — Porter and Rapido feature analysis, comparison table, UX findings, Connext workflows and architecture.
- [`DEMO.md`](./DEMO.md) — 2-minute demo script, live-link click steps, Docker run steps, API curl examples and likely HR Q&A.

## Author

**Ghousemoddin Bandar** — Full Stack Developer (Java · Spring Boot · React · MySQL · Docker)
GitHub: https://github.com/bandar-ghousemoddin
