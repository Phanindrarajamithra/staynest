# StayNest

A full-stack hostel/PG rental platform for students. Search hostels by city, college, or area; view details, save favorites, and contact owners.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Mobile | Expo (React Native) + NativeWind |
| Owner Web | Next.js 14 + Tailwind CSS |
| Admin Web | Next.js 14 + Tailwind CSS + Recharts |
| Backend | Node.js + Express (MVC) |
| Database | MongoDB + Mongoose |
| Auth | JWT |
| Images | Cloudinary |
| Maps | Google Maps API |

## Folder Structure

```
staynest/
├── apps/
│   ├── mobile/          # Expo app (student + owner flows)
│   ├── owner-web/       # Next.js owner dashboard (:3001)
│   └── admin-web/       # Next.js admin dashboard (:3000)
├── packages/
│   ├── shared-types/    # TypeScript interfaces
│   └── api-client/      # Axios API client
├── backend/             # Express API (:5000)
│   └── src/
│       ├── config/      # DB, Cloudinary, env
│       ├── models/      # User, Hostel, Favorite
│       ├── controllers/ # Business logic
│       ├── routes/      # API routes
│       ├── middleware/  # Auth, validation, errors
│       └── utils/       # JWT, distance, pagination
├── .env.example
└── package.json         # npm workspaces root
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (optional for dev — falls back to base64)
- Google Maps API key (for owner web map picker)

## Setup

1. **Clone and install**

```bash
cd staynest
npm install
```

2. **Environment variables**

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

Fill in `MONGODB_URI`, `JWT_SECRET`, and optionally Cloudinary and Google Maps keys.

3. **Seed database**

```bash
npm run seed
```

Default accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@staynest.com | admin123 |
| Owner | owner@staynest.com | owner123 |

4. **Start backend**

```bash
npm run dev:backend
```

API runs at `http://localhost:5000`

5. **Start apps**

```bash
npm run dev:admin-web    # http://localhost:3000
npm run dev:owner-web    # http://localhost:3001
npm run dev:mobile       # Expo dev server
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register (student/owner)
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user

### Hostels
- `GET /api/hostels` — List with filters
- `GET /api/hostels/:id` — Details
- `POST /api/hostels` — Create (owner)
- `PUT /api/hostels/:id` — Update (owner)
- `DELETE /api/hostels/:id` — Delete
- `GET /api/hostels/mine` — Owner's listings

### Favorites
- `GET /api/favorites` — User favorites
- `POST /api/favorites` — Add favorite
- `DELETE /api/favorites/:hostelId` — Remove

### Admin
- `GET /api/admin/analytics`
- `GET /api/admin/users`
- `GET /api/admin/hostels/pending`
- `PUT /api/admin/approve/:id`
- `PUT /api/admin/reject/:id`

### Upload
- `POST /api/upload` — Image upload (Cloudinary)

## User Roles

- **Student** — Search, view, favorite hostels (mobile)
- **Owner** — Manage listings (mobile + owner web)
- **Admin** — Approve listings, manage users (admin web)

## License

MIT
