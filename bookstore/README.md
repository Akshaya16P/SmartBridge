# BookStore — MERN Stack Application

A full-stack online bookstore where readers can browse the catalog, search and
filter by genre/author/language, read and leave reviews, and buy or reserve
books. Includes an admin dashboard for catalog and order management.

## Stack
- **MongoDB** + Mongoose — data storage
- **Express.js** — REST API
- **React** (Vite) — frontend UI
- **Node.js** — server runtime
- **JWT** — authentication, with role-based access (`user` / `admin`)

## Project structure
```
bookstore/
  backend/     Express API, Mongoose models, JWT auth, seed script
  frontend/    React (Vite) app — catalog, cart, auth, admin dashboard
```

## Getting started

### 1. Backend
```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET as needed
npm install
npm run seed               # loads sample books + an admin account
npm run dev                 # starts API on http://localhost:5000
```
Demo admin login (after seeding): `admin@bookstore.com` / `admin1234`

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # starts UI on http://localhost:5173
```

The Vite dev server proxies `/api` requests to the backend, so both must be
running for the app to work end to end.

## Feature map (epics → implementation)

| Epic | What's implemented |
|---|---|
| **Authentication & user management** | Register/login with hashed passwords (bcrypt), JWT sessions, role-based routes (`user`/`admin`), profile page |
| **Book catalog & discovery** | Full-text search, genre/author/price filters, sorting, pagination, genre chips on the homepage |
| **Book details & reviews** | Book detail page, star ratings, one review per user per book, live rating average recalculation |
| **Cart & checkout** | Client-side cart (persisted in localStorage), quantity controls, checkout as a **purchase** or **reservation**, atomic stock decrement via a Mongo transaction |
| **Admin panel** | Dashboard stats (books, users, orders, revenue, low-stock alerts), full book CRUD, order status management |
| **Responsive, cross-device UI** | Fluid grid layouts, mobile-safe breakpoints, accessible focus states, reduced-motion support |

## API overview
All endpoints are prefixed with `/api`.

- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /books`, `GET /books/:id`, `GET /books/meta/genres`
- `POST /books`, `PUT /books/:id`, `DELETE /books/:id` (admin)
- `GET /reviews/book/:bookId`, `POST /reviews/book/:bookId`, `DELETE /reviews/:id`
- `POST /orders`, `GET /orders/my`, `GET /orders` (admin), `PUT /orders/:id/status` (admin)
- `GET /admin/stats`, `GET /admin/users`, `PUT /admin/users/:id/role`

## Notes
- This environment doesn't have a running MongoDB instance or internet access
  to install packages, so the code hasn't been executed end-to-end here —
  install dependencies and run it locally (or in Claude Code) using the steps
  above.
