# Store Ratings

A simple store ratings application with a Node/Express + MongoDB backend and a React (Vite) frontend.

This repository contains two main folders:

- `server/` — Express backend, Mongoose models, authentication, and admin/owner routes.
- `client/` — React + Vite frontend (single-page app).

## Features

- User roles: ADMIN, OWNER, USER
- Admin panel: dashboard, users, stores, create user/store
- Owner panel: manage owned stores and view ratings
- Users can rate stores and view average ratings
- Simple JWT-based auth and route protection

## Quick start

Prerequisites:

- Node.js 18+ (or compatible modern Node.js)
- npm
- MongoDB (local or hosted) and a connection string

1. Clone the repo

```powershell
git clone <repo-url>
cd store-ratings
```

2. Server setup

```powershell
cd server
npm install
```

Create a `.env` file in the `server/` folder (example below) and set `MONGO_URI` and `JWT_SECRET`.

Example `.env`:

```
MONGO_URI=mongodb://localhost:27017/store_ratings
JWT_SECRET=change_this_to_a_secure_random_value
PORT=4000
```

Start the server:

```powershell
# development with automatic restart
npm run dev

# or start normally
npm start
```

Seed an admin user (creates a default admin so you can log in):

```powershell
npm run seed
```

3. Client setup

```powershell
cd ../client
npm install
npm run dev
```

Open the app in the browser (Vite usually runs at `http://localhost:5173`).

## API endpoints (overview)

See `server/routes/` for details. Main endpoints include:

- `POST /auth/login` — login
- `POST /auth/signup` — signup
- `GET /stores` — list stores
- `POST /stores/:id/rate` — submit rating
- Admin routes (protected): `/admin/*`
- Owner routes (protected): `/owner/*`
