# HireO AI — Full Platform Refactor

A premium, scalable, and fully Dockerized AI Job Search SaaS platform built with a modern monorepo architecture. 

## Features
- **Premium Dark-Mode UI**: Glassmorphism aesthetic, micro-animations, and fluid responsive design.
- **AI Matching Algorithm**: Parses resumes and scores them against job descriptions locally using Jaccard Similarity and TF-IDF term extraction.
- **Smart Filtering**: Salary, tech stack, work type (remote/hybrid), and experience-level job filtering.
- **Recruiter Pipeline**: A dedicated Employer Dashboard with Kanban-style applicant tracking.
- **Enterprise-Grade Auth**: NextAuth.js setup supporting both standard Email/Password credentials and LinkedIn OAuth 2.0.
- **Hardened Backend**: Zod request schema validation, Helmet security headers, Express Rate Limiting, and CORS whitelisting.

---

## Architecture Overview

This project is structured as a Monorepo using npm workspaces:

```text
hireo-ai/
├── apps/
│   ├── web/               // Frontend Next.js 14 App Router
│   └── api/               // Backend Express.js Server
├── packages/
│   └── db/                // Shared Prisma Database package
├── docker-compose.yml     // Local PostgreSQL and Redis
├── vercel.json            // Vercel deployment config for the web client
└── render.yaml            // Render Infrastructure-as-code deployment for API & DB
```

---

## Local Development Setup

### 1. Prerequisites
- Node.js (v20+)
- Docker (for local PostgreSQL database)
- PostgreSQL (if not using Docker)

### 2. Installation
Install dependencies across the entire workspace from the root directory:
```bash
npm install
```

### 3. Environment Variables
Copy the `.env.example` file and configure it:
```bash
cp .env.example .env
```
_Note: For LinkedIn OAuth to work on the frontend, you must obtain a `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` from [LinkedIn Developers](https://www.linkedin.com/developers/)._

### 4. Database Initialization
Spin up the local PostgreSQL database using docker-compose:
```bash
docker-compose up -d db
```

Push the Prisma schema to generate tables:
```bash
cd packages/db
npx prisma db push
```

### 5. Running the Application
Start both the Frontend (Vercel/Next) and the Backend API:
```bash
npm run dev
```
- **Web App**: http://localhost:3000
- **API Server**: http://localhost:5000

---

## Deployment Guide

We utilize a decoupled deployment strategy for maximum scalability:
- **Frontend**: Deployed serverlessly to Vercel.
- **Backend & Database**: Deployed to Render via Docker containerization and managed PostgreSQL.

### 1. Deploying the Backend (Render)
Render is configured using Infrastructure-as-Code via `render.yaml`. 
1. Connect your GitHub repository to Render.
2. Select "Blueprint" deployment and point it to the root of your repo.
3. Render will automatically provision:
   - A managed PostgreSQL instance.
   - A background worker building from `apps/api/Dockerfile`.
4. Ensure you inject the `JWT_SECRET` environment variable manually in the Render dashboard for security.

### 2. Deploying the Frontend (Vercel)
The `vercel.json` file handles monorepo root mapping natively.
1. Import your GitHub repository into Vercel.
2. Ensure the Framework Preset is set to `Next.js`.
3. Vercel will auto-detect the configuration and build `apps/web`.
4. Add the following Environment Variables in the Vercel Dashboard:
   - `NEXT_PUBLIC_API_URL` (Set to your deployed Render API URL)
   - `NEXTAUTH_URL` (Set to your Vercel production URL)
   - `NEXTAUTH_SECRET` (Generate a random string)
   - `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET`

---

## API Documentation

| Endpoint | Method | Protected | Description |
|---|---|---|---|
| `/api/auth/register` | `POST` | No | Creates a new user (Candidate or Employer). Validated via Zod. |
| `/api/auth/login` | `POST` | No | Returns JWT session token. |
| `/api/jobs` | `GET` | Yes | Retrieves paginated jobs with smart filtering params (`minSalary`, `workType`, `limit`). |
| `/api/resume/upload` | `POST` | Yes | Parses a PDF/DOCX resume file using pdf-parse/mammoth. |
| `/api/resume/tailor` | `POST` | Yes | Returns an AI comparison score comparing a resume to a Target JD. |
| `/health` | `GET` | No | Docker/Render liveness probe endpoint. |

## CI/CD Pipeline
A GitHub Actions workflow (`.github/workflows/ci.yml`) is included that automatically tests builds and Prisma validation on every Pull Request and Push to `main`.
