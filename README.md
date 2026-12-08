# SwiftParcel Courier Booking & Tracking System

ITUE301 practical — Task 1 frontend.

SwiftParcel is a small courier site. Customers sign in, estimate a parcel charge, and review sample shipments. Agents can open a separate panel. This task is frontend only. There is no API and no database yet.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Vite prints a local URL, usually http://localhost:5173/

## Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Login | Public |
| `/book` | Book a parcel | Signed-in user |
| `/my-parcels` | Parcel cards | Signed-in user |
| `/agent` | Agent panel | Agent role only |

`NavBar` uses React Router `Link`, so moving between pages does not reload the browser.

## Login

`AuthContext` keeps `customer`, `token`, and `role`, plus `login()` and `logout()`. Task 1 has no backend, so login stores a demo token in the browser. Choose **Customer** or **Agent** on the form.

## Charge formula

The booking page calculates the estimate during render. It is not kept in its own state variable.

```text
Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
```

## Parcel card

`ParcelCard` only displays the props it receives: `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel`.

- Booked is blue, in transit is orange, out for delivery is purple, delivered is green, cancelled is grey.
- The EXPRESS tag appears only for express service.
- Cancel appears only when the status is booked, and it calls `onCancel(trackingId)`.

## Task 2 — API integration & lazy loading

### Environment configuration

Create `frontend/.env` from `frontend/.env.example`:

```text
VITE_API_URL=http://localhost:5000
```

### Connected API endpoints

- `POST /api/v1/auth/login` and `POST /api/v1/auth/register` in `LoginPage` and `AuthContext`
- `GET /api/v1/hubs` and `POST /api/v1/parcels` in `BookParcelPage`
- `GET /api/v1/parcels/my` and `PATCH /api/v1/parcels/:id/cancel` in `MyParcelsPage` (with `Authorization: Bearer <token>`, HTTP `401` auto-logout/redirect to `/`, status filter, and in-place state update on cancel)

### Lazy loading & role guard

- `AgentPanel` is loaded with `React.lazy()` and `<Suspense fallback={<p className="panel">Loading agent tools…</p>}>` in `App.jsx`.
- `ProtectedRoute` redirects non-agent users from `/agent` to `/my-parcels`.

### Main JS bundle size (before vs. after `React.lazy`)

Measured with `npm run build` (`vite v8.4.1`) in `frontend/`:

| Stage | Main JS Bundle | Gzip | Separate AgentPanel Chunk |
| --- | --- | --- | --- |
| Before lazy loading (`index-6m0yU0cd.js`) | 271.33 kB | 85.69 kB | None (bundled in main) |
| After lazy loading (`index-DQpwCsUa.js`) | 272.28 kB | 86.18 kB | `AgentPanel-BT_srme8.js` (1.02 kB, 0.44 kB gzip) |

Build logs are saved in [evidence/task2/build-before-lazy.txt](evidence/task2/build-before-lazy.txt) and [evidence/task2/build-after-lazy.txt](evidence/task2/build-after-lazy.txt).

## Task 3 — Express backend, JWT auth, MongoDB Atlas & Postman

### Run the backend

1. Copy `backend/.env.example` to `backend/.env` (already generated with a random `JWT_SECRET`).
2. Paste your MongoDB Atlas connection string into `MONGO_URI` inside `backend/.env` (database name: `swiftparcel`).
3. Start the server:

```bash
cd backend
npm install
npm start
```

Backend runs on `http://localhost:5000`.

### REST API endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public (assigns `customer` role) |
| `POST` | `/api/v1/auth/login` | Public |
| `GET` | `/api/v1/hubs` | Public |
| `PATCH` | `/api/v1/hubs/:id` | Agent only |
| `POST` | `/api/v1/parcels` | Customer only |
| `GET` | `/api/v1/parcels/my` | Customer only |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent only |

### Richardson Maturity Model (Level 2)

This API implements **Richardson Maturity Model Level 2**:
- **Level 1 (Resources):** Uses noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/my`, `/api/v1/auth/login`) instead of a single RPC endpoint.
- **Level 2 (HTTP Verbs & Status Codes):** Uses standard HTTP methods (`GET` for reads, `POST` for creation, `PATCH` for partial updates) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- It stops at Level 2 (does not include Level 3 HATEOAS hypermedia `_links` in JSON responses).

### Postman collection

Import both files into Postman Desktop:
- Collection: [postman/SwiftParcel.postman_collection.json](postman/SwiftParcel.postman_collection.json)
- Environment: [postman/SwiftParcel.postman_environment.json](postman/SwiftParcel.postman_environment.json)

Test scripts automatically populate `customerToken`, `agentToken`, `hubId`, `inactiveHubId`, and `parcelId` after login/register, `GET /api/v1/hubs`, and `POST /api/v1/parcels`.

## Task 4 — MongoDB schemas, business rules & validation

### Schemas & indexes

- Collections use exact names `Customer`, `Hub`, and `Parcel` with `timestamps: true`.
- `Customer`: `name`, `email` (unique, lowercase), `password` (`select: false`), `phone`, `role` (`customer`, `agent`, `admin`; default `customer`).
- `Hub`: `name`, `city`, `pincode` (6-digit regex `/^\d{6}$/`), `isOperational` (default `true`).
- `Parcel`: `trackingId` (`SP...`, unique), `customerId`, `originHubId`, `destinationCity`, `weightKg` (`0.1`–`30`), `serviceType` (`standard` | `express`), `charge` (server-calculated, `min: 0`), `status` (`booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`).
- Compound index on `Parcel`: `{ customerId: 1, createdAt: -1 }`.

### Hub seeding & business rules

- On startup, `seedHubs()` upserts 3 hubs (`Colombo Central Hub`, `Kandy Regional Hub`, and non-operational `Galle South Hub`) without duplicates.
- `POST /api/v1/parcels` rejects nonexistent or non-operational hubs with `400`, computes `charge` on the server (ignoring client-supplied `charge`), generates an `SP` tracking ID, and returns `201`.
- `GET /api/v1/parcels/my` filters by `req.user.id`, sorts newest first, and populates `originHubId` with `name` and `city`.
- `PATCH /api/v1/parcels/:id/cancel` allows only the parcel owner and only when `status === 'booked'`.
- `PATCH /api/v1/parcels/:id/status` enforces `booked → in-transit → out-for-delivery → delivered` and rejects backward/skipped transitions with `400`.
- Error handler maps `ValidationError` → `400`, duplicate key `11000` → `409`, and `CastError` → `400`.

### Creating an agent account in MongoDB Compass

1. Register a normal user from the frontend **Register** tab (or `POST /api/v1/auth/register`), e.g. `agent@swiftparcel.com` (registration always saves `role: "customer"`).
2. Open **MongoDB Compass** connected to your Atlas Cluster0, expand database `swiftparcel`, and open collection `Customer`.
3. Find the user document (`agent@swiftparcel.com`), click the **Edit Document** (pencil) icon, change `"role": "customer"` to `"role": "agent"`, and click **Update**.
4. Log in with that email and password on the frontend or Postman (`2b. Auth - Login Agent`) to receive a JWT with `role: "agent"`.

### Required screenshots for submission

1. **MongoDB Compass**: `swiftparcel` database showing `Customer`, `Hub` (3 seeded hubs including 1 non-operational), and `Parcel` documents.
2. **Postman Desktop**: Successful `201` parcel booking, `200` `/parcels/my` with populated `originHubId`, and `400` validation/transition error responses.
3. **Browser + DevTools**: Frontend registration/login, parcel booking returning `SP...` tracking ID, `/my-parcels` cards/filtering/cancel, and DevTools **Network (Slow 3G)** showing `AgentPanel` chunk loading only on `/agent`.

## Task 5 — Caching, EventEmitter & scaling analysis

### Hub caching (`node-cache`)

- `GET /api/v1/hubs` caches the hub list under key `hubs:all` with a 60-second TTL (`stdTTL: 60`).
- Responses include `X-Cache: MISS` when fetched from MongoDB Atlas and `X-Cache: HIT` when served from `node-cache`.
- `PATCH /api/v1/hubs/:id` (agent only) invalidates `hubs:all`, so the next `GET /api/v1/hubs` returns `X-Cache: MISS` with updated hub data.

### Cache performance measurements (`GET /api/v1/hubs`)

Measured against `http://localhost:5000/api/v1/hubs` (saved in [evidence/task5/cache-timings.txt](evidence/task5/cache-timings.txt)):

| Request | Run 1 | Run 2 | Run 3 | Average |
| --- | --- | --- | --- | --- |
| `X-Cache: MISS` (MongoDB Atlas) | 129.98 ms | 121.22 ms | 118.44 ms | 123.21 ms |
| `X-Cache: HIT` (`node-cache`) | 5.62 ms | 2.62 ms | 2.36 ms | 3.53 ms |

Cache HIT responses are much faster because `node-cache` reads directly from local server RAM instead of waiting for a remote database query over the network to MongoDB Atlas.

### Asynchronous booking notifications (`EventEmitter`)

- [backend/events/parcelEvents.js](file:///c:/itue301-exam/backend/events/parcelEvents.js) exports a shared `ParcelEvents` instance extending `EventEmitter`.
- [backend/listeners/notificationListener.js](file:///c:/itue301-exam/backend/listeners/notificationListener.js) registers the `'parcel-booked'` listener once at startup (`server.js`), logs `[NOTIFY] start` and `[NOTIFY] done` around a 2-second simulated SMS delay, and catches listener errors safely.
- `POST /api/v1/parcels` emits `'parcel-booked'` (`trackingId`, `destinationCity`, `email`) and returns HTTP `201` immediately without awaiting the 2-second delay (verified in [evidence/task5/eventemitter-log.txt](evidence/task5/eventemitter-log.txt)).

### Scaling analysis (multi-instance deployment)

Running `node-cache` across three backend instances causes each server to hold separate in-memory data, so a hub update invalidated on one instance leaves stale caches on the other two; replacing `node-cache` with a shared **Redis** cache ensures every instance reads and invalidates the same state. Similarly, Node's in-process `EventEmitter` only delivers events inside the current process and drops pending notifications if the server crashes, so multi-server deployments should replace it with a durable message queue such as **RabbitMQ**. Moving both cache and event queues out of local process memory keeps each backend instance **stateless**, allowing a load balancer to scale or restart servers freely without losing consistency or events.

## Git

Real environment files are ignored. Do not commit `.env` or any file that contains a database password or API secret.
