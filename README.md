# Personal Notes App (NoteWorthy)

A full-stack Personal Notes web application with JWT HTTP-only cookie authentication, built with **MongoDB**, **Express.js**, **Next.js (App Router)**, and **Tailwind CSS**.

**Live Demo:** [https://note-worthy-kappa.vercel.app](https://note-worthy-kappa.vercel.app)

## Project Structure

```text
notes-app/
├── backend/    # Express + Mongoose API
└── frontend/   # Next.js App Router UI
```

## 1. Environment Setup

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your credentials:

```bash
cd backend
cp .env.example .env
```

Required variables:
- `PORT=5000`
- `MONGO_URI` – Your MongoDB connection string
- `JWT_SECRET` – A strong random secret for signing JWTs
- `CLIENT_URL=http://localhost:3000`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` – Optional Nodemailer SMTP credentials for welcome emails (registration still succeeds if left unconfigured)

### Frontend (`frontend/.env.local`)

Copy `frontend/.env.local.example` to `frontend/.env.local`:

```bash
cd frontend
cp .env.local.example .env.local
```

Required variables:
- `NEXT_PUBLIC_API_URL=/api` (or `http://localhost:5000/api` for direct local API calls)
- `BACKEND_URL=http://localhost:5000` (used by Next.js rewrites to proxy `/api/*`)

## 2. Install Dependencies & Run Locally

Open two terminals in `notes-app/`:

### Terminal 1 – Backend

```bash
cd backend
npm install
npm run dev
```

The API server runs at `http://localhost:5000`.

### Terminal 2 – Frontend

```bash
cd frontend
npm install
npm run dev
```

The Next.js app runs at `http://localhost:3000`.
