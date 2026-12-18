# RailReserve — Smart Railway Ticket Booking & Management Portal

Full-stack MERN application for intercity Express, Superfast, Vande Bharat, and Suburban Local/MEMU/DEMU train search, atomic seat booking, PNR enquiry, simulated live status, and railway administration.

> **Academic Demonstration Notice:** All train schedules, fares, live status telemetry, and PNR records are simulated demonstration data. RailReserve is not affiliated with Indian Railways or IRCTC.

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT authentication, bcryptjs, Helmet, express-rate-limit

## Setup & Running Locally

### 1. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 2. Configure Environment

Verify `server/.env` (already configured for local MongoDB):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/railreserve
JWT_SECRET=railreserve_academic_dev_secret_change_in_production_2026
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Sample Data

Make sure MongoDB is running on `127.0.0.1:27017`, then run:

```bash
cd server
npm run seed
```

### 4. Start Backend & Frontend

In one terminal:

```bash
cd server
npm run dev
```

In another terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Accounts & Sample PNRs

- **Admin:** `admin@railreserve.in` / `Admin@123`
- **Customer 1:** `aarav@railreserve.in` / `Customer@123`
- **Customer 2:** `priya@railreserve.in` / `Customer@123`
- **Sample PNRs:** `4521897630`, `8934120567`, `6120943811`
