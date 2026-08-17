# Wantace 24-Hour Build

A full-stack, configuration-driven estimation tool and owner panel for roofing and exterior services.

## Project Structure
- `/backend`: Node.js + Express API with SQLite database.
- `/frontend`: React + Vite frontend application.

## Prerequisites
- Node.js (v18+ recommended)
- npm

## How to Run Locally

### 1. Backend Setup
```bash
cd backend
npm install
npx knex migrate:latest
npx knex seed:run
npm run dev
```
The backend server will start on `http://localhost:3001`.

### 2. Frontend Setup
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend will be available at `http://localhost:5173`.

## Test Credentials
To access the Owner Panel (`/owner`), use the following credentials:
- **Username**: `marcus`
- **Password**: `books`

## Features
- **Public Estimator**: Multi-step configuration-driven flow to calculate estimates.
- **Owner Panel**: Protected by basic auth, allows modifying live rates, multipliers, and active questions. View all captured leads.
- **Dynamic Configuration**: All rates and multipliers live strictly on the backend and are never sent to the public client.
