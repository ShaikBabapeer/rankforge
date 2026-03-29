# RankForge

RankForge is a mobile-first exam preparation platform for EAMCET, NEET, and JEE Mains. This repository now includes PHASE 1, PHASE 2, and PHASE 3 foundations, covering authentication, secure attempt controls, scheduled tests, mock exams, analytics, and leaderboard workflows across backend, mobile, and web admin surfaces.

## Monorepo apps

- `backend` - Express.js API with MySQL, JWT auth, bcrypt password hashing
- `mobile` - Expo React Native app for students, college admins, and super admins
- `web-admin` - React dashboard for college admins and super admins

## Quick start

1. Install dependencies in each workspace.
2. Copy `backend/.env.example` to `backend/.env`.
3. Run the SQL in `backend/sql/phase1_schema.sql`.
4. Start the services with the workspace scripts in the root `package.json`.

Detailed phase docs:

- `backend/docs/api-phase1.md`
- `backend/docs/api-phase2-security.md`
- `backend/docs/api-phase3-advanced-tests.md`
- `docs/phase1-testing-and-deployment.md`
- `docs/phase2-security-testing.md`
- `docs/phase3-advanced-testing.md`
