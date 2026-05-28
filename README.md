# Roomiva — Hostel Management Mobile App

A production-ready mobile application for hostel/PG/co-living management, built for the Indian market.

## Tech Stack

### Frontend
- React Native Expo (TypeScript)
- Zustand (state management)
- Axios (API client)
- React Navigation (custom navigator)
- Reanimated (animations)
- Expo Secure Store (token storage)

### Backend
- Node.js + Express.js
- Prisma ORM
- PostgreSQL (Supabase)
- JWT Authentication
- Zod (validation)

## Project Structure

```
roomiva/
├── backend/
│   ├── prisma/           # Database schema
│   ├── src/
│   │   ├── config/       # Database & constants
│   │   ├── middleware/    # Auth, validation, upload
│   │   ├── routes/       # API routes
│   │   ├── utils/        # Helpers & activity logger
│   │   ├── validators/   # Zod schemas
│   │   └── index.js      # Express entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── screens/      # App screens by role
│   │   ├── navigation/   # App navigator & tab bar
│   │   ├── store/        # Zustand stores
│   │   ├── services/     # API service layer
│   │   ├── theme/        # Colors & theme
│   │   ├── types/        # TypeScript types
│   │   └── constants/    # App constants
│   ├── App.tsx
│   └── package.json
└── README.md
```

## Features

- **Multi-role access** — Super Admin, Owner, Warden, Staff, Tenant
- **Hostel management** — CRUD for hostels, floors, rooms, beds
- **Tenant management** — Add, check-in, check-out, transfer, documents
- **Payment tracking** — Manual entry for UPI, Cash, GPay, PhonePe, Paytm
- **Complaint management** — Raise, assign, resolve, track
- **Owner billing** — ₹5/tenant monthly invoicing
- **Analytics** — Occupancy, revenue, complaint stats
- **Notifications** — In-app notification system
- **Activity logs** — Full audit trail

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database URL and secrets
npx prisma generate
npx prisma migrate dev
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npx expo start
```

## API Endpoints

| Module | Endpoints |
|--------|-----------|
| Auth | POST /api/auth/register, /login, /refresh, GET /me |
| Hostels | GET/POST/PUT/DELETE /api/hostels |
| Floors | GET /api/floors/hostel/:id, POST/DELETE /api/floors |
| Rooms | GET /api/rooms/floor/:id, POST/PUT/DELETE /api/rooms |
| Beds | GET /api/beds/room/:id, POST /allocate, /vacate, /transfer |
| Tenants | GET/POST/PUT/DELETE /api/tenants |
| Payments | GET/POST/PUT/DELETE /api/payments |
| Complaints | GET/POST/PUT/DELETE /api/complaints |
| Staff | GET/POST/PUT/DELETE /api/staff |
| Billing | GET/POST /api/billing |
| Notifications | GET/PUT /api/notifications |
| Analytics | GET /api/analytics/dashboard, /occupancy, /revenue |
| Activity | GET /api/activity |

## Business Model

Roomiva charges hostel owners **₹5 per active tenant per month**.

## License

Private — All rights reserved.
