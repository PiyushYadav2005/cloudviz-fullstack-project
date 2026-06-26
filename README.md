# CloudViz — Cloud Resource Monitoring Dashboard

A production-structured MERN application that monitors cloud resource usage (CPU, memory,
storage, network) in real time, raises threshold-based email alerts, and generates
cost-optimization recommendations — the project described in the brief, built end-to-end.

```
IBM Cloud SDK / Simulator → Node.js (Express) → MongoDB → Socket.io → React Dashboard
                                   │
                                   ├─ Alert engine (threshold check + email via Nodemailer)
                                   └─ Cost-optimization engine (rightsizing recommendations)
```

It runs fully **without any IBM Cloud account**: a built-in telemetry simulator generates
realistic, evolving CPU/memory/storage/network data per server (with occasional traffic
spikes) so every feature — alerts, charts, recommendations, email — works out of the box.
Flip one environment variable and it switches to pulling real metrics through the IBM Cloud
SDK instead.

---

## How the 5-step pipeline from the brief maps to this codebase

| Spec step | Where it lives |
|---|---|
| **1. Collect resource data** from IBM Cloud APIs | `backend/src/services/ibmCloud.service.js` — `getSnapshot()` routes to either the live IBM Cloud Monitoring REST call (`fetchLiveSnapshot`) or the simulator (`generateSimulatedSnapshot`) |
| **2. Process data** in Node.js into formatted JSON | `backend/src/services/metrics.service.js` — `collectAndProcess()` persists the snapshot to MongoDB and shapes the API/socket payload |
| **3. Display dashboard** with charts | `frontend/src/components/charts/*`, `frontend/src/components/dashboard/GaugeRing.jsx` — Recharts line charts + a custom radial gauge for each metric |
| **4. Generate alerts** (threshold → email) | `backend/src/services/alert.service.js` + `email.service.js` — breach detection, severity escalation, auto-resolve, Nodemailer delivery |
| **5. Cost optimization recommendations** | `backend/src/services/costOptimization.service.js` — averages usage over a lookback window and classifies each server as idle/underutilized, right-sized, or overloaded, mirroring how AWS Compute Optimizer / GCP Recommender / Azure Advisor reason about rightsizing |

The **real-life e-commerce sale spike example** in the brief is reproducible directly: tag a
server `bursty` (the seed script does this for `checkout-api`) and the simulator will
periodically inject a CPU/memory/network spike — watch it light up the gauge rings, fire a
critical alert + email, and show up live on the dashboard via Socket.io, with zero polling
delay.

---

## Architecture (component-based, both tiers)

### Backend — layered, one responsibility per file

```
backend/src/
├── config/        # db, IBM Cloud auth, email transporter — environment wiring only
├── models/        # Server, Metric, Alert, Threshold, Recommendation (Mongoose schemas)
├── services/      # ibmCloud, metrics, alert, email, costOptimization — all business logic
├── controllers/   # thin HTTP handlers that call services and shape responses
├── routes/        # one Express router per domain (servers, metrics, alerts, thresholds, recommendations)
├── middleware/     # errorHandler, validateRequest (Joi), rateLimiter
├── jobs/          # metricsPoller.job.js — the node-cron scheduler that drives the pipeline
├── sockets/       # socket.js — Socket.io room setup for real-time push
├── utils/         # logger, apiResponse envelope, constants, seed script
├── app.js         # Express app: middleware + routes wired together
└── server.js      # boot: DB connect → HTTP server → Socket.io → scheduler → listen
```

Controllers never talk to MongoDB directly and services never know about `req`/`res` —
that separation is what makes this swappable (e.g. add a GraphQL layer later without
touching business logic) and testable in isolation.

### Frontend — React, component-based, real-time by default

```
frontend/src/
├── api/            # one thin client per resource (serverApi, metricsApi, alertApi, ...)
├── context/        # SocketContext — single shared Socket.io connection for the whole app
├── hooks/          # useFleetOverview, useServerMetrics, useAlerts, useRecommendations
│                   #   — own their own REST load + live socket merge, components stay dumb
├── components/
│   ├── layout/         AppLayout, Sidebar, Topbar
│   ├── dashboard/      GaugeRing (signature radial gauge), ServerCard, ServerGrid, StatCard, OverviewSummary
│   ├── charts/         UsageLineChart, MultiMetricChart, UsageBarChart (Recharts, dark-themed)
│   ├── alerts/         AlertFeed, AlertItem
│   ├── recommendations/ RecommendationPanel, RecommendationCard
│   ├── servers/        ServerTable, AddServerModal
│   └── common/         Button, Badge, Modal, Loader, EmptyState
├── pages/          # Dashboard, Servers, ServerDetail, Alerts, Recommendations, Settings
└── utils/severity.js  # single source of truth for "what color does this number get"
```

Every page is a thin composition of hooks + components — no page fetches data inline, and
no component owns its own `fetch` call.

---

## Running it locally

### 1. Backend

```bash
cd backend
cp .env.example .env        # defaults already work — USE_SIMULATED_DATA=true needs no IBM account
npm install
npm run seed                 # creates 4 demo servers (one tagged "bursty" for spike alerts)
npm run dev                  # http://localhost:5000, polls every minute by default
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                  # http://localhost:5173
```

Open the dashboard — within a minute (or click **Refresh**) you'll see live gauges,
real-time chart updates over the socket, and, once `checkout-api` spikes, an alert email
(if SMTP is configured) plus a downsize/scale-up recommendation appearing for idle/bursty
instances after a few polling cycles.

### 3. Switching to real IBM Cloud data

In `backend/.env`:

```
USE_SIMULATED_DATA=false
IBM_CLOUD_API_KEY=<your IAM API key>
IBM_MONITORING_GUID=<your IBM Cloud Monitoring instance GUID>
IBM_MONITORING_API_HOST=https://<region>.monitoring.cloud.ibm.com
```

`ibmCloud.service.js` authenticates with `IamAuthenticator` from `ibm-cloud-sdk-core` and
calls the IBM Cloud Monitoring (Sysdig-compatible) data API — register each `Server`
document's `instanceId` to match the resource ID tagged in your IBM Cloud Monitoring
instance. Any live-call failure falls back to the simulator automatically so the dashboard
never goes blank.

---

## Key engineering decisions worth knowing for an interview walkthrough

- **Threshold evaluation keeps one active Alert per metric per server** (updates severity
  in place rather than spamming a new row every poll cycle) and **auto-resolves** it the
  moment usage drops back under threshold — mirrors how real alerting systems (PagerDuty,
  CloudWatch Alarms) behave.
- **Cost optimization requires a minimum sample count** before recommending anything, so a
  single noisy reading right after a server is registered can't trigger a false "downsize"
  suggestion — the same reason real rightsizing tools use 14–30 day lookback windows.
- **Socket.io uses a single shared room** (`dashboard`) rather than per-server channels,
  since the typical admin dashboard has every server visible at once; this keeps the event
  fan-out trivial to reason about at this scale.
- **The IBM Cloud integration is isolated to one file** (`ibmCloud.service.js`) behind a
  `getSnapshot(server)` contract — every other service, controller, and the entire frontend
  is completely unaware of whether data is simulated or live.
