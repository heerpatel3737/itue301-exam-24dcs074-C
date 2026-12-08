# MediSlot — Care, on your time.

MediSlot is a multi-speciality clinic appointment booking platform built for the **ITUE301: Advanced Web Development Frameworks** practical examination (Set B). Patients can register, sign in, browse specialists, book in-person or video consultations with automatic fee calculation, and track or cancel their appointments. Doctors can sign in to a dedicated lazy-loaded Doctor Panel to toggle availability and update appointment statuses.

---

## Features

- **Patient & Doctor Authentication**: JWT-based authentication (`1h` expiry) with `bcrypt` password hashing and role-based route protection (`patient`, `doctor`).
- **Healthcare Startup UI**: Responsive React + Vite interface using a calm teal/mint/beige palette (`#F7FAF9`, `#176B68`, `#DCEFEB`, `#F3E6D8`), `Plus Jakarta Sans` headings, `Inter` body text, and accessible form labels.
- **Appointment Booking & Fee Rules**: Supports 8 clinic time slots (`09:00`–`12:30`), `in-person` (100% fee) and `video` (80% fee rounded to nearest rupee) visits, backend fee enforcement, and `HTTP 409` double-booking prevention.
- **Patient Schedule Management**: Reusable presentational `AppointmentCard` with `DD/MM/YYYY` formatting, coloured status badges, `VIDEO` tags, combined client-side status + visit-type filters, and single-item state update on cancellation.
- **Lazy-Loaded Doctor Panel**: Code-split with `React.lazy()` and `Suspense` (`Loading doctor tools…` fallback) into a separate Vite chunk.
- **Caching & Event-Driven Processing**: `node-cache` (`60s` TTL) on `GET /api/v1/doctors` with `X-Cache: MISS/HIT` headers and automatic invalidation on `PATCH /api/v1/doctors/:id`, plus an asynchronous `EventEmitter` SMS reminder listener.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 6, React Router DOM, Context API (`useState`, `useContext`), `React.lazy` & `Suspense`, Fetch API, Lucide Icons, CSS3 |
| Backend | Node.js, Express.js, Mongoose, MongoDB, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`, `cors`, `dotenv` |

---

## Folder Structure

```text
itue301-exam-24DCS074-CSE1-C/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── README.md
└── 24dcs074_SetB_Report.pdf
```

---

## Setup & Installation

### 1. MongoDB Setup

Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/medislot` (or use a MongoDB Atlas connection string).

### 2. Environment Variable Setup

Create `.env` files from the provided `.env.example` templates (never commit `.env`):

**Backend (`backend/.env`):**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Backend Installation, Seeding & Run

```bash
cd backend
npm install
node seed.js
npm start
```

> `npm start` executes `node server.js`. The server starts on `http://localhost:5000`.

### 4. Frontend Installation & Run

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. To create a production build:

```bash
npm run build
```

### 5. Doctor Account Setup

The `/api/v1/auth/register` endpoint enforces `role: "patient"` and ignores any client-supplied role. Running `node seed.js` creates sample clinic doctors (marked `[Sample]`) and a seeded doctor login account:

- **Email:** `doctor@medislot.in`
- **Password:** `Doctor@123`
- **Role:** `doctor`

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new patient account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue 1h JWT |
| `GET` | `/api/v1/doctors` | Public | List all doctors (cached 60s via `node-cache`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle/update doctor availability & invalidate cache |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment with clash & fee validation |
| `GET` | `/api/v1/appointments/my` | Patient | Retrieve logged-in patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Update appointment status |
| `GET` | `/api/v1/appointments` | Doctor | List clinic appointments for the Doctor Panel |

### Authentication Explanation

1. On registration (`POST /api/v1/auth/register`), passwords are salted and hashed with `bcrypt` (`10` salt rounds) before saving to MongoDB, and `role` is forcibly set to `"patient"`. The `password` field uses `select: false` in Mongoose and is never included in API responses.
2. On login (`POST /api/v1/auth/login`), credentials are verified with `bcrypt.compare()`, and a signed JWT containing `{ id, role }` with `expiresIn: "1h"` is returned.
3. Protected routes run `authGuard` (verifies `Bearer <token>` and sets `req.user = { id, role }`) followed by `authorize(...roles)` to enforce role-based access control.

### Richardson Maturity Model Level

**Level 2 (Resources + HTTP Verbs + Status Codes)**  
MediSlot exposes distinct noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) for operations, and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), stopping just short of Level 3 because hypermedia links (HATEOAS) are omitted.

---

## Performance & Lazy Loading Evidence

Measured from `vite build` output in `frontend/`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) | Total Main Gzip |
|---|---|---|---|
| Before Lazy Loading (static import) | `218.37 kB` | `0.00 kB` (bundled in main) | `69.11 kB` |
| After Lazy Loading (`React.lazy` + `Suspense`) | `214.47 kB` | `5.34 kB` (`2.06 kB` gzip) | `68.67 kB` |

---

## Cache Timing Evidence (`GET /api/v1/doctors`)

Measured against `http://localhost:5000/api/v1/doctors` using `node-cache` (`stdTTL: 60` seconds, key `doctors:all`) and local MongoDB (`127.0.0.1:27017`). *(Postman UI screenshot pending manual capture in Postman desktop client.)*

| Run | `X-Cache: MISS` Server Time (ms) | `X-Cache: MISS` Client Roundtrip (ms) | `X-Cache: HIT` Server Time (ms) | `X-Cache: HIT` Client Roundtrip (ms) |
|---|---|---|---|---|
| Run 1 | `12.80 ms` | `14.43 ms` | `1.03 ms` | `2.02 ms` |
| Run 2 | `2.98 ms` | `4.55 ms` | `0.86 ms` | `2.08 ms` |
| Run 3 | `2.66 ms` | `3.78 ms` | `0.71 ms` | `1.83 ms` |
| **Average** | **`6.15 ms`** | **`7.59 ms`** | **`0.87 ms`** | **`1.98 ms`** |

Cache hits are roughly **7x faster** on the server (`0.87 ms` vs `6.15 ms`) because the response is served directly from in-memory `node-cache` without a MongoDB query or network round-trip.

---

## Event-Driven Asynchronous Reminder

`backend/events/appointmentEvents.js` exports a singleton `AppointmentEventEmitter` extending Node's `EventEmitter`. When `POST /api/v1/appointments` saves a booking, it emits `"appointment-booked"` with `{ appointmentNo, doctorName, date, timeSlot }`. The listener registered once at startup in `backend/listeners/reminderListener.js` logs `[REMINDER] start`, simulates a 2-second SMS dispatch using `setTimeout`, and logs `[REMINDER] done` inside `try/catch` blocks so listener errors cannot crash the server.

Observed server console output:
```text
[SRV] [REMINDER] start | 2026-12-08T08:24:38.601Z | Appointment MS2785901410 with Dr. Ananya Mehta [Sample] on 2026-12-09 at 09:30
[SRV] [POST] [/api/v1/appointments] [201] [19.11 ms]
[SRV] [REMINDER] done  | 2026-12-08T08:24:40.606Z | SMS reminder dispatched for MS2785901410 (Dr. Ananya Mehta [Sample], 09:30)
```
The HTTP `201` response is logged at `19.11 ms`, two seconds before `[REMINDER] done`.

---

## Scaling Analysis (3 Load-Balanced Backend Instances)

Running three Node.js instances behind a load balancer breaks stateless service assumptions if state stays in-process: each instance maintains an isolated `node-cache`, so invalidating `doctors:all` on Instance A leaves stale data on Instances B and C; similarly, an in-process `EventEmitter` only executes inside the instance that handled the request and loses queued 2-second timers if that instance restarts. Additionally, concurrent booking requests for the same doctor, date, and slot on two instances can both pass `Appointment.findOne()` simultaneously before either writes, causing a double booking. To keep services truly stateless and consistent at scale, replace `node-cache` with a shared **Redis** cache, offload reminders to a persistent **message/job queue** (e.g., BullMQ with Redis or RabbitMQ), and enforce slot uniqueness at the **database level** using an atomic partial unique index or MongoDB transactions.

---

## Important Implementation Notes

- **Date Normalization**: Appointment dates are normalized to midnight UTC (`Date.UTC(year, month - 1, day)`) in `validateAppointment.js` and formatted using UTC components (`DD/MM/YYYY`) in `AppointmentCard.jsx` to prevent timezone-offset shifts.
- **Backend Fee Authority**: `BookAppointmentPage.jsx` computes the payable fee during render for live display, while `appointmentController.js` recalculates and enforces the fee on the server (`100%` in-person, `Math.round(fee * 0.8)` for video).
- **Security**: All error responses use structured `{ success: false, message }` JSON without exposing stack traces.
