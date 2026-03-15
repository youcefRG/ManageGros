# Wholesale Distribution Admin Dashboard

## Tech Stack

- React + TypeScript (Vite)
- Material UI
- Redux Toolkit
- Axios
- React Router
- Recharts

## Setup

1. Install dependencies

   ```bash
   cd dashboard
   npm install
   ```

2. Configure environment

   - Copy [.env.example](file:///c:/Users/youce/Desktop/MANGERGROS/dashboard/.env.example) to `.env`
   - Default backend URL: `http://localhost:3000/api`

3. Start dev server

   ```bash
   npm run dev
   ```

## Authentication

- Login endpoint: `POST /api/auth/login`
- JWT is stored in `localStorage` (key: `wdms_token`)
- Protected routes redirect to `/login` if not authenticated.

## Pages

- Dashboard (stats + charts)
- Products (CRUD + search + pagination)
- Clients (CRUD + search + pagination)
- Orders (list + create + status updates)
- Deliveries (list + assign/start/complete)
- Invoices (list + create)
- Payments (list + register)
- Expenses (list + create)
- Reports (sales/products/profit/expenses/delivery performance)

## Backend Requirements

- Swagger: `GET /api/docs`
- Auth header: `Authorization: Bearer <token>`
- IDs are strings (Prisma cuid), not numbers.
