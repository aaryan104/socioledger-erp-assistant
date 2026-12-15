# SocioLedger Jewellery ERP Assistant — Unofficial Concept Demo

An independent proof-of-concept for a role-aware multilingual conversational layer over jewellery ERP workflows. This project is not affiliated with or integrated into SocioLedger production systems. All records are fictional sample data.

## Scope
- Separate owner and customer demo accounts.
- Owner dashboard for jewellery inventory, orders, payment balances and delivery alerts.
- Customer-specific order tracking and manufacturing progress.
- Customer change requests saved as Pending Review; owner approval or rejection is required.
- Backend-authorized data retrieval. The LLM explains only authorized facts and never executes SQL or modifies orders.
- Responsive UI using a warm neutral and gold visual direction inspired by the public SocioLedger website, without copying its private UI.

## Stack
React + Vite, Tailwind-style CSS, FastAPI, SQLAlchemy, SQLite, Pydantic, JWT, bcrypt, OpenAI API, Pytest.

## Demo accounts
- Owner: `owner@socioledger.demo` / `Owner@123`
- Customer: `riya@example.demo` / `Customer@123`

## Security and demo limitations
Use sample data only. Never commit `.env`, API keys, database files or tokens. Configure `OPENAI_API_KEY` only as a backend secret. Configure a strong `JWT_SECRET`, restrictive CORS origins, persistent storage/database and HTTPS before sharing a public demo. Demo balances and inventory calculations are illustrative, not a statutory ledger or production inventory valuation.

## Status
Repository initialized. Application source and deployment configuration are being added and tested before a live URL is shared.
