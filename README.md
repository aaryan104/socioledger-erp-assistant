# SocioLedger Jewellery ERP Assistant — Unofficial Concept Demo

An interactive, mobile-and-desktop responsive **3D SaaS concept demo** for a role-aware multilingual conversational layer over jewellery ERP workflows.

> **Disclaimer:** This is an independent proof-of-concept and is **not affiliated with, endorsed by, or integrated with SocioLedger production systems**. All inventory, orders, balances, and accounts are fictional sample data.

---

## Key Features & UI Highlights

- **3D Interactive SaaS Experience:**
  - Real-time **Three.js WebGL** faceted diamond & 24K gold orbital vault scene on the Login stage and Owner Overview hero banner (with pointer/touch parallax and automatic CSS fallback).
  - **Framer Motion 3D** perspective tilt KPI cards (`TiltCard3D`), smooth page transitions, and **Light Alabaster / Obsidian Dark** theme toggle.
- **Built for Both Mobile & Desktop:**
  - **Mobile (`< 768px`):** Sticky mobile header, 2×2 KPI grid, touch-friendly inventory/order/payment cards with production stage progress bars, slide-over order detail drawer, and a **floating glass bottom navigation bar** (`Overview`, `Orders`, `AI Ask`, `Requests`, `More`).
  - **Desktop (`≥ 768px`):** Docked glass sidebar, live topbar search, notification alerts popover, Recharts cashflow & weight visualizations, and tabular data ledgers.
- **Role-Based Access & Data Isolation (JWT):**
  - **Owner** accesses business-wide inventory, all customer orders, overdue alerts, outstanding payments, change-request approvals, and full-scope AI queries.
  - **Customers** see **only their own orders**, payment balances, and change requests—they cannot view business-wide inventory or other customers' orders.
- **Multilingual AI Assistant (English / Hindi / Hinglish):**
  - Answers are grounded strictly in authorized backend queries (`SQLAlchemy` + `SQLite`). The LLM never receives DB credentials or executes SQL.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Framer Motion, Three.js, Recharts, Lucide React
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy, SQLite, Pydantic, `python-jose` (JWT), `passlib` + `bcrypt`, OpenAI Python SDK

---

## Demo Accounts

All three accounts are pre-seeded automatically in SQLite when the backend starts (`backend/main.py`) and are also available as **one-tap fill buttons** on the login screen:

| Role | Name | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Owner** | Demo Owner | `owner@socioledger.demo` | `Owner@123` | Full ERP dashboard, inventory, all orders, payments, approvals, full AI |
| **Customer** | Riya Shah | `riya@example.demo` | `Customer@123` | Only Riya's orders (`SL-26041`, `SL-26035`), scoped AI, submit change requests |
| **Customer** | Karan Mehta | `karan@example.demo` | `Customer@123` | Only Karan's orders (`SL-26038`, `SL-26029`), scoped AI, submit change requests |

---

## Local Setup & Run Instructions

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** and **npm**

### 1. Start the Backend (FastAPI)

```bash
cd backend
python -m venv .venv

# Activate virtual environment:
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Windows (CMD):
# .venv\Scripts\activate.bat
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Create your local environment file from the template:
```bash
# Windows:
copy .env.example .env
# macOS / Linux:
cp .env.example .env
```

*(Optional)* Edit `backend/.env` to add `OPENAI_API_KEY` for live LLM responses and set a strong `JWT_SECRET`. Without `OPENAI_API_KEY`, the assistant automatically runs in deterministic demo-rules mode.

Run the API server:
```bash
uvicorn main:app --reload --port 8000
```
- Backend API: `http://localhost:8000`
- Interactive Swagger Docs: `http://localhost:8000/docs`

### 2. Start the Frontend (React + Vite)

Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
- Local Desktop URL: `http://localhost:5173`
- **Test on Mobile (Same Wi-Fi):** Vite runs with `--host 0.0.0.0`, so it prints a `Network: http://<YOUR-LOCAL-IP>:5173` URL. Note that if you open the frontend from a phone on Wi-Fi, set `VITE_API_URL=http://<YOUR-LOCAL-IP>:8000/api` in `frontend/.env` and start `uvicorn` with `--host 0.0.0.0 --port 8000`.

### 3. Production Frontend Build Check
```bash
cd frontend
npm run build
```

---

## Complete Demo Walkthrough

Follow these steps to demonstrate every workflow end-to-end:

### Part 1 — Owner Experience
1. **3D Login Stage:** Open `http://localhost:5173`. Move your cursor/finger over the 3D diamond & gold-ring canvas, toggle Light/Dark mode in the top corner, and tap **Owner** under *One-tap demo accounts*, then click **Enter SaaS Workspace**.
2. **Overview Dashboard:**
   - View the **3D Atelier Vault** hero banner and **4 KPI cards** (`Inventory Items: 4`, `Active Orders: 4`, `Outstanding: ₹1,85,000`, `Overdue Orders: 1`).
   - Inspect **Inventory Snapshot**, **Needs Your Attention** (highlights overdue order `SL-26029`), and the **Order Cashflow** chart.
3. **Inventory Ledger:** Open **Inventory** (or **More → Inventory** on mobile). Filter by `All`, `Gold`, or `Silver` and check the prototype net-weight formula (`Gross − Stone − Reserved = Available Net`).
4. **Orders & Karigar Stage Drawer:** Open **Orders**. Filter by status (`In Production`, `Quality Check`, `Ready for Delivery`, `Delayed`), use the top search bar, and click any order (e.g., `SL-26041`) to open the **slide-over Order Details drawer** showing the 5-step karigar production pipeline.
5. **Payments:** Open **Payments** to view Total Billed vs. Collected vs. Outstanding balances and the stacked Cashflow bar chart.
6. **Multilingual AI Assistant:** Open **AI Ask** and test prompts in English, Hindi, or Hinglish:
   - `"Show available 22K gold stock"`
   - `"Which orders are pending?"`
   - `"22K sona kitna bacha hai?"`
   - `"Show outstanding payments"`

### Part 2 — Customer Experience & Approval Loop
1. **Sign Out & Login as Customer:** Click **Sign out** (bottom of sidebar on desktop, or **More → Sign out** on mobile). Tap **Customer · Riya** (`riya@example.demo` / `Customer@123`) and sign in.
2. **Scoped Visibility:** Confirm Riya only sees **her own 2 orders** (`SL-26041` and `SL-26035`), with no Inventory or Payments tabs exposed.
3. **Customer AI Scope Test:** Open **AI Ask**:
   - Ask `"Where is my order SL-26041?"` or `"What is my pending payment?"` → returns only Riya's records.
   - Ask `"Show available 22K gold stock"` → backend enforces role isolation and restricts access to business-wide stock.
4. **Submit Change Request:** Open **New Req**, pick order `SL-26041`, enter a request (e.g., *"Please change finish from yellow gold to rose gold and confirm delivery impact."*), and click **Submit for Owner Review**. It appears under **Requests** as `Pending Review`.
5. **Owner Approval:** Sign back in as **Owner**. Notice the pending badge on **Requests** (and in the notification bell). Open **Requests** and click **Approve** or **Reject**.
6. **Verify Live Sync:** Sign back in as **Customer · Riya** and open **Requests** to confirm the status and owner decision note updated live.

---

## Real AI Configuration (Optional)

The backend reads `OPENAI_API_KEY` and `OPENAI_MODEL` (default `gpt-4o-mini`) from `backend/.env`:
- **With `OPENAI_API_KEY`:** The backend fetches authorized JSON facts for the user's role and passes only those facts to OpenAI to reply in the user's language (`ai_used: true`).
- **Without `OPENAI_API_KEY`:** The backend uses deterministic rule-based replies (`ai_used: false`).
- **Security rule:** Never place `OPENAI_API_KEY` in `frontend/`, `VITE_*` env vars, browser storage, or Git.

---

## Deployment Notes (Render + Vercel)

- **Backend (Render):** `render.yaml` is preconfigured for the `backend/` folder (`uvicorn main:app --host 0.0.0.0 --port $PORT`). Add `OPENAI_API_KEY` and a strong `JWT_SECRET` in Render's secret environment settings.
- **Frontend (Vercel):** `frontend/vercel.json` handles SPA rewrites. Set `VITE_API_URL` to `https://<YOUR-BACKEND-DOMAIN>/api` before deploying `frontend/`.
- **Production Hardening Reminder:** Before any real public/production launch, replace SQLite with managed PostgreSQL, restrict FastAPI CORS origins to your Vercel domain, enforce HTTPS, add rate limiting, audit logging, and validate metal/accounting formulas with domain experts.
