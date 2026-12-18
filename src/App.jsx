import { useEffect, useMemo, useRef, useState } from 'react';

/*
 * Connext App Prototype
 * ---------------------
 * A single-page prototype combining the two journeys studied in ANALYSIS.md:
 *   - Porter-style goods delivery (vehicle by load capacity, fare by distance)
 *   - Rapido-style ride booking (bike taxi / auto / cab, OTP, live tracking)
 * Java Full Stack: when the Spring Boot backend is running, fare quotes,
 * bookings and tracking go through its REST APIs (see backend/). If the
 * backend is offline, the UI gracefully falls back to local simulation,
 * so the standalone demo still works. Bookings also persist in localStorage.
 */

// Preset service areas with approximate coordinates used to estimate distance.
const AREAS = [
  { name: 'MG Road', x: 0, y: 0 },
  { name: 'Koramangala', x: 4, y: -5 },
  { name: 'Indiranagar', x: 5, y: 2 },
  { name: 'Whitefield', x: 14, y: 4 },
  { name: 'Hebbal', x: -2, y: 9 },
  { name: 'Electronic City', x: 6, y: -14 },
  { name: 'Silk Board', x: 3, y: -8 },
  { name: 'HSR Layout', x: 6, y: -7 },
  { name: 'Yeshwanthpur', x: -7, y: 7 },
  { name: 'Banashankari', x: -4, y: -7 },
];

// Service catalogue: each service offers vehicle options with Porter/Rapido-style pricing.
const SERVICES = [
  {
    id: 'goods', icon: '🚚', title: 'Send Goods', tagline: 'Trucks & tempos for shifting and delivery',
    vehicles: [
      { id: 'parcel-bike', name: 'Two-Wheeler Parcel', capacity: 'Up to 20 kg', base: 49, perKm: 12, eta: '8 min' },
      { id: 'mini-truck', name: 'Mini Truck', capacity: 'Up to 750 kg', base: 299, perKm: 28, eta: '15 min' },
      { id: 'pickup-8ft', name: 'Pickup 8 ft', capacity: 'Up to 1.25 ton', base: 449, perKm: 36, eta: '20 min' },
      { id: 'tata-407', name: 'Tata 407', capacity: 'Up to 2.5 ton', base: 799, perKm: 52, eta: '30 min' },
    ],
  },
  {
    id: 'bike', icon: '🏍️', title: 'Bike Taxi', tagline: 'Fastest way through city traffic',
    vehicles: [
      { id: 'bike-std', name: 'Bike', capacity: '1 passenger', base: 25, perKm: 9, eta: '3 min' },
      { id: 'bike-premium', name: 'Bike Premium', capacity: '1 passenger · newer bikes', base: 40, perKm: 13, eta: '5 min' },
    ],
  },
  {
    id: 'auto', icon: '🛺', title: 'Auto', tagline: 'Affordable everyday rides',
    vehicles: [
      { id: 'auto-std', name: 'Auto Rickshaw', capacity: 'Up to 3 passengers', base: 35, perKm: 15, eta: '4 min' },
    ],
  },
  {
    id: 'cab', icon: '🚕', title: 'Cab', tagline: 'Comfortable AC rides for family & office',
    vehicles: [
      { id: 'cab-mini', name: 'Cab Mini', capacity: 'Up to 4 passengers', base: 80, perKm: 18, eta: '6 min' },
      { id: 'cab-sedan', name: 'Cab Sedan', capacity: 'Up to 4 passengers · extra legroom', base: 110, perKm: 22, eta: '7 min' },
      { id: 'cab-xl', name: 'Cab XL', capacity: 'Up to 6 passengers', base: 160, perKm: 28, eta: '9 min' },
    ],
  },
];

const DRIVERS = [
  { name: 'Ramesh Kumar', rating: 4.8, trips: 3240, vehicleNo: 'KA 05 MN 4821' },
  { name: 'Suresh Yadav', rating: 4.7, trips: 2185, vehicleNo: 'KA 03 AB 7714' },
  { name: 'Imran Sheikh', rating: 4.9, trips: 5120, vehicleNo: 'KA 51 CD 2093' },
  { name: 'Venkatesh R', rating: 4.6, trips: 1640, vehicleNo: 'KA 02 EF 9056' },
];

const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'ConnextGo Wallet'];

// Spring Boot API base. In Docker, nginx proxies /api to the backend (same
// origin); in local dev the backend runs on :8080. Override with VITE_API_BASE_URL.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:8080');

async function api(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

const CATEGORY_TITLES = { goods: 'Send Goods', bike: 'Bike Taxi', auto: 'Auto', cab: 'Cab' };
const STATUS_STAGE = { ASSIGNED: 1, ARRIVING: 2, ARRIVED: 3, IN_PROGRESS: 4, COMPLETED: 5, CANCELLED: 1 };

// Normalise a backend BookingResponse into the shape the UI already renders.
function mapBackendBooking(b) {
  return {
    id: b.bookingCode,
    backendId: b.id,
    service: CATEGORY_TITLES[b.category] || b.category,
    vehicle: b.serviceName,
    pickup: b.pickupLocation,
    drop: b.dropLocation,
    distanceKm: b.distanceKm,
    fare: Math.round(b.totalFare),
    payment: b.paymentMethod,
    driver: { name: b.partnerName, rating: b.partnerRating, trips: 0, vehicleNo: b.partnerVehicleNumber },
    otp: b.otp,
    status: b.status === 'COMPLETED' ? 'completed' : b.status === 'CANCELLED' ? 'cancelled' : 'active',
    createdAt: b.createdAt,
  };
}

// Tracking stages, mirroring the status timeline in Porter/Rapido.
const STAGES = ['Searching for partner', 'Partner assigned', 'Partner arriving', 'Arrived at pickup', 'Trip in progress', 'Completed'];

const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

function distanceKm(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  // Straight-line estimate scaled by a road factor, minimum 1.5 km.
  return Math.max(1.5, Math.sqrt(dx * dx + dy * dy) * 1.3);
}

function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem('connext-bookings') || '[]');
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState('home'); // home | book | track | history | analysis
  const [service, setService] = useState(SERVICES[0]);
  const [pickup, setPickup] = useState(AREAS[0].name);
  const [drop, setDrop] = useState(AREAS[1].name);
  const [vehicleId, setVehicleId] = useState(SERVICES[0].vehicles[1].id);
  const [payment, setPayment] = useState('UPI');
  const [bookings, setBookings] = useState(loadBookings);
  const [active, setActive] = useState(null); // current booking being tracked
  const [stage, setStage] = useState(0);
  const [backendOnline, setBackendOnline] = useState(false);
  const timer = useRef(null);

  const vehicle = service.vehicles.find((v) => v.id === vehicleId) || service.vehicles[0];
  const km = useMemo(
    () => distanceKm(AREAS.find((a) => a.name === pickup), AREAS.find((a) => a.name === drop)),
    [pickup, drop]
  );

  // Fare estimate breakdown, shown before confirming (a key Porter/Rapido pattern).
  const localFare = useMemo(() => {
    const distanceFare = vehicle.perKm * km;
    const platformFee = 12;
    const gst = (vehicle.base + distanceFare) * 0.05;
    const discount = 30; // first-ride / welcome offer
    const total = vehicle.base + distanceFare + platformFee + gst - discount;
    return { base: vehicle.base, distanceFare, platformFee, gst, discount, total };
  }, [vehicle, km]);

  // Prefer the backend fare quote; fall back to the identical local calculation.
  const [serverFare, setServerFare] = useState(null);
  useEffect(() => {
    let cancelled = false;
    api('/api/fare/quote', {
      method: 'POST',
      body: JSON.stringify({ serviceCode: vehicle.id, distanceKm: Number(km.toFixed(1)) }),
    })
      .then((q) => { if (!cancelled) { setServerFare(q); setBackendOnline(true); } })
      .catch(() => { if (!cancelled) { setServerFare(null); setBackendOnline(false); } });
    return () => { cancelled = true; };
  }, [vehicle.id, km]);
  const fare = serverFare
    ? { base: serverFare.baseFare, distanceFare: serverFare.distanceFare, platformFee: serverFare.platformFee,
        gst: serverFare.gst, discount: serverFare.discount, total: serverFare.totalFare }
    : localFare;

  // On load, merge bookings stored in the backend database into history.
  useEffect(() => {
    api('/api/bookings')
      .then((list) => {
        setBackendOnline(true);
        const mapped = list.map(mapBackendBooking);
        setBookings((local) => {
          const known = new Set(mapped.map((b) => b.id));
          return [...mapped, ...local.filter((b) => !known.has(b.id))];
        });
      })
      .catch(() => setBackendOnline(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem('connext-bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Simulated live tracking: advance one stage every 4 seconds.
  useEffect(() => {
    if (!active || active.status !== 'active') return undefined;
    timer.current = setInterval(async () => {
      if (active.backendId) {
        try {
          const updated = await api(`/api/bookings/${active.backendId}/advance`, { method: 'PATCH' });
          setStage(STATUS_STAGE[updated.status] ?? 1);
          if (updated.status === 'COMPLETED') {
            clearInterval(timer.current);
            finishBooking(active.id, 'completed');
          }
          return;
        } catch { /* backend went offline: fall through to local simulation */ }
      }
      setStage((s) => {
        const next = Math.min(s + 1, STAGES.length - 1);
        if (next === STAGES.length - 1) {
          clearInterval(timer.current);
          finishBooking(active.id, 'completed');
        }
        return next;
      });
    }, 4000);
    return () => clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id]);

  function chooseService(s) {
    setService(s);
    setVehicleId(s.vehicles[0].id);
    setView('book');
  }

  function swapLocations() {
    setPickup(drop);
    setDrop(pickup);
  }

  async function confirmBooking() {
    // Real booking through the Spring Boot API when the backend is up.
    try {
      const created = await api('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          pickupLocation: pickup, dropLocation: drop, serviceCode: vehicle.id,
          distanceKm: Number(km.toFixed(1)), paymentMethod: payment,
        }),
      });
      const booking = mapBackendBooking(created);
      setBackendOnline(true);
      setBookings((b) => [booking, ...b]);
      setActive(booking);
      setStage(STATUS_STAGE[created.status] ?? 1);
      setView('track');
      return;
    } catch { setBackendOnline(false); /* offline: local simulation below */ }
    const driver = DRIVERS[Math.floor(Math.random() * DRIVERS.length)];
    const booking = {
      id: `CNX${Date.now().toString().slice(-8)}`,
      service: service.title,
      vehicle: vehicle.name,
      pickup,
      drop,
      distanceKm: Number(km.toFixed(1)),
      fare: Math.round(fare.total),
      payment,
      driver,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setBookings((b) => [booking, ...b]);
    setActive(booking);
    setStage(1); // partner assigned immediately in the simulation
    setView('track');
  }

  function finishBooking(id, status) {
    setBookings((b) => b.map((x) => (x.id === id ? { ...x, status } : x)));
    setActive((a) => (a && a.id === id ? { ...a, status } : a));
  }

  async function cancelBooking() {
    clearInterval(timer.current);
    if (active.backendId) {
      try { await api(`/api/bookings/${active.backendId}/cancel`, { method: 'PATCH' }); } catch { /* offline */ }
    }
    finishBooking(active.id, 'cancelled');
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand" onClick={() => setView('home')}>
          <span className="brand-mark">C</span>
          <div>
            <strong>ConnextGo</strong>
            <small>Move Anything, Anywhere</small>
          </div>
        </div>
        <nav>
          <button className={view === 'home' ? 'active' : ''} onClick={() => setView('home')}>Home</button>
          <button className={view === 'history' ? 'active' : ''} onClick={() => setView('history')}>My Bookings</button>
          <button className={view === 'analysis' ? 'active' : ''} onClick={() => setView('analysis')}>Porter vs Rapido Analysis</button>
          <button className={view === 'profile' ? 'active' : ''} onClick={() => setView('profile')}>Profile</button>
          <span className="chip" title="Spring Boot REST API status">
            {backendOnline ? '🟢 Java Full Stack · API connected' : '⚪ Demo mode · start backend for live API'}
          </span>
        </nav>
      </header>

      {view === 'home' && (
        <main>
          <section className="hero">
            <h1>ConnextGo — Move Anything, Anywhere.</h1>
            <p>Book a truck for shifting, a bike taxi to beat traffic, an auto or a cab — with upfront fares, OTP-verified pickup and live tracking.</p>
          </section>
          <section className="service-grid">
            {SERVICES.map((s) => (
              <button key={s.id} className="service-card" onClick={() => chooseService(s)}>
                <span className="service-icon">{s.icon}</span>
                <strong>{s.title}</strong>
                <small>{s.tagline}</small>
                <span className="service-cta">Book now →</span>
              </button>
            ))}
          </section>
          <section className="trust-row">
            <div>💰<strong>Upfront fare</strong><small>No surprises at drop</small></div>
            <div>🔐<strong>OTP pickup</strong><small>Verified partner</small></div>
            <div>📍<strong>Live tracking</strong><small>Share trip with family</small></div>
            <div>⭐<strong>Rated partners</strong><small>Quality-checked drivers</small></div>
          </section>
        </main>
      )}

      {view === 'book' && (
        <main className="booking">
          <h2>{service.icon} {service.title}</h2>

          <div className="card">
            <label>Pickup location
              <select value={pickup} onChange={(e) => setPickup(e.target.value)}>
                {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
              </select>
            </label>
            <button className="swap" onClick={swapLocations} title="Swap pickup and drop">⇅</button>
            <label>Drop location
              <select value={drop} onChange={(e) => setDrop(e.target.value)}>
                {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
              </select>
            </label>
            <p className="distance">Estimated distance: <strong>{km.toFixed(1)} km</strong> · approx. {Math.round(km * 3.2)} min</p>
            {pickup === drop && <p className="warn">Pickup and drop are the same area — please choose a different drop.</p>}
          </div>

          <div className="card">
            <h3>Choose vehicle</h3>
            {service.vehicles.map((v) => (
              <label key={v.id} className={`vehicle ${vehicleId === v.id ? 'selected' : ''}`}>
                <input type="radio" name="vehicle" checked={vehicleId === v.id} onChange={() => setVehicleId(v.id)} />
                <span className="vehicle-info">
                  <strong>{v.name}</strong>
                  <small>{v.capacity} · arrives in {v.eta}</small>
                </span>
                <strong>{money(v.base + v.perKm * km)}</strong>
              </label>
            ))}
          </div>

          <div className="card">
            <h3>Fare estimate</h3>
            <dl className="fare">
              <div><dt>Base fare</dt><dd>{money(fare.base)}</dd></div>
              <div><dt>Distance fare ({km.toFixed(1)} km × {money(vehicle.perKm)})</dt><dd>{money(fare.distanceFare)}</dd></div>
              <div><dt>Platform fee</dt><dd>{money(fare.platformFee)}</dd></div>
              <div><dt>GST (5%)</dt><dd>{money(fare.gst)}</dd></div>
              <div className="discount"><dt>Welcome offer</dt><dd>−{money(fare.discount)}</dd></div>
              <div className="total"><dt>Total payable</dt><dd>{money(fare.total)}</dd></div>
            </dl>
            <h3>Payment method</h3>
            <div className="pay-row">
              {PAYMENT_METHODS.map((p) => (
                <button key={p} className={payment === p ? 'chip active' : 'chip'} onClick={() => setPayment(p)}>{p}</button>
              ))}
            </div>
            <button className="primary" disabled={pickup === drop} onClick={confirmBooking}>
              Confirm booking · {money(fare.total)}
            </button>
          </div>
        </main>
      )}

      {view === 'track' && active && (
        <main className="booking">
          <h2>{active.status === 'completed' ? '✅ Trip completed' : active.status === 'cancelled' ? '❌ Booking cancelled' : '📍 Live tracking'}</h2>
          <div className="card">
            <p><strong>{active.service} · {active.vehicle}</strong> — {active.pickup} → {active.drop}</p>
            <p>Booking ID: <strong>{active.id}</strong> · {active.distanceKm} km · {money(active.fare)} via {active.payment}</p>
            {active.status === 'active' && (
              <p className="otp">Share this OTP with your partner to start: <strong>{active.otp}</strong></p>
            )}
            <div className="driver">
              <span className="avatar">{active.driver.name[0]}</span>
              <div>
                <strong>{active.driver.name}</strong>
                <small>⭐ {active.driver.rating}{active.driver.trips ? ` · ${active.driver.trips.toLocaleString('en-IN')} trips` : ''} · {active.driver.vehicleNo}</small>
              </div>
              <span className="driver-actions">📞 💬</span>
            </div>
          </div>

          <div className="card">
            <ol className="timeline">
              {STAGES.map((label, i) => (
                <li key={label} className={active.status === 'cancelled' ? 'muted' : i < stage ? 'done' : i === stage ? 'current' : ''}>
                  <span className="dot" /> {label}
                </li>
              ))}
            </ol>
            {active.status === 'active' && stage < 4 && (
              <button className="danger" onClick={cancelBooking}>Cancel booking</button>
            )}
            {active.status !== 'active' && (
              <button className="primary" onClick={() => setView('home')}>Book another trip</button>
            )}
          </div>
        </main>
      )}

      {view === 'history' && (
        <main className="booking">
          <h2>My Bookings</h2>
          {bookings.length === 0 && <p className="card">No bookings yet. Your completed and cancelled trips will appear here.</p>}
          {bookings.map((b) => (
            <div key={b.id} className="card history-item">
              <div>
                <strong>{b.service} · {b.vehicle}</strong>
                <small>{b.pickup} → {b.drop} · {new Date(b.createdAt).toLocaleString('en-IN')}</small>
                <small>{b.id} · {b.distanceKm} km · paid via {b.payment}</small>
              </div>
              <div className="history-side">
                <strong>{money(b.fare)}</strong>
                <span className={`status ${b.status}`}>{b.status}</span>
              </div>
            </div>
          ))}
        </main>
      )}


      {view === 'profile' && (
        <main className="booking">
          <h2>👤 Profile</h2>
          <div className="card">
            <p><strong>Ghousemoddin Bandar</strong></p>
            <p>Full Stack Developer · Bengaluru, Karnataka</p>
            <p>⭐ 4.9 customer rating · {bookings.length} booking(s) in history</p>
          </div>
          <div className="card">
            <h3>💳 ConnextGo Wallet</h3>
            <p>Balance: <strong>₹250</strong> · Cashback and refunds are credited here in production.</p>
            <h3>🎁 Offers</h3>
            <p><strong>WELCOME30</strong> — ₹30 off your first booking (applied in fare estimate).</p>
            <p><strong>FIRSTFREE</strong> — first goods move free up to ₹100 (campaign concept from market study).</p>
          </div>
          <div className="card">
            <h3>🛟 Support & safety</h3>
            <p>24×7 support, trip sharing, SOS and masked calling are part of the production roadmap documented in ANALYSIS.md. For this prototype, use My Bookings to review completed/cancelled trips and rate your partner after a completed trip.</p>
          </div>
        </main>
      )}

      {view === 'analysis' && <Analysis />}


      <footer>ConnextGo — Connext assignment prototype · Java Full Stack (Spring Boot + React + MySQL, Docker) · Built by Ghousemoddin Bandar · Analysis based on Porter & Rapido app flows</footer>
    </div>
  );
}

// In-app summary of ANALYSIS.md so reviewers can see the research inside the prototype.
function Analysis() {
  const rows = [
    ['Core service', 'Intracity goods delivery: trucks, tempos, packers & movers', 'Bike taxi, auto and cab rides; parcel delivery'],
    ['Booking flow', 'Pickup/drop → vehicle by load size → fare → confirm → driver assigned', 'Pickup/drop → ride type → fare → confirm → captain assigned'],
    ['Pricing', 'Base fare + per-km rate by vehicle capacity; labour & loading add-ons', 'Base fare + per-km; surge pricing in peak hours'],
    ['Tracking', 'Live GPS tracking, share trip link, delivery OTP / e-POD', 'Live tracking, ride OTP, share trip, SOS button'],
    ['Payments', 'UPI, cards, wallets, cash; GST invoice for businesses', 'UPI, cards, wallets, cash; in-app wallet'],
    ['Trust & safety', 'Verified drivers, goods insurance options, ratings', 'Verified captains, helmet policy, ratings, emergency support'],
    ['Key strength', 'Transparent truck pricing vs offline negotiation', 'Fast, affordable bike rides that beat traffic'],
  ];
  return (
    <main className="booking">
      <h2>Porter vs Rapido — Feature Analysis</h2>
      <div className="card">
        <table className="compare">
          <thead><tr><th>Aspect</th><th>Porter</th><th>Rapido</th></tr></thead>
          <tbody>
            {rows.map(([aspect, porter, rapido]) => (
              <tr key={aspect}><td><strong>{aspect}</strong></td><td>{porter}</td><td>{rapido}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>What Connext takes from both</h3>
        <ul>
          <li><strong>From Porter:</strong> vehicle selection by capacity, upfront fare breakdown, goods-booking journey, GST invoice readiness.</li>
          <li><strong>From Rapido:</strong> one-tap ride booking, OTP-verified pickup, live tracking timeline, wallet/UPI/cash payments.</li>
          <li><strong>Connext differentiator:</strong> goods and rides in one app with a single booking history and payment profile.</li>
        </ul>
        <p>Full research, workflows and architecture are documented in <code>ANALYSIS.md</code> in this repository.</p>
      </div>
    </main>
  );
}
