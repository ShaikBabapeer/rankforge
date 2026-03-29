# PHASE 1 Testing Flow and Deployment

## Testing flow

1. Seed at least one super admin directly in MySQL.
2. Login as super admin and create a college with a unique code.
3. Register a student using the new college code.
4. Login as college admin and add more students.
5. Create a subject, add chapters, and publish a chapter test.
6. Login as a student, start a test, submit answers, and verify the result row is created.
7. Check role dashboards for updated counts and averages.

## Manual QA checklist

- Student registration rejects invalid college codes.
- JWT-protected routes reject missing or expired tokens.
- College admins cannot create colleges.
- Super admins can manage subjects and chapters.
- Students can only start and submit published tests.
- Result scoring handles correct, wrong, and unanswered counts.
- Mobile layouts remain readable on narrow screens.
- Web dashboard stacks correctly below 900px width.

## VPS deployment

### Backend

1. Install Node.js 20+, PM2, Nginx, and MySQL 8+.
2. Copy the `backend` folder and create `backend/.env`.
3. Run `mysql -u root -p < backend/sql/phase1_schema.sql`.
4. Start the API with `pm2 start src/server.js --name rankforge-api`.
5. Proxy `/api` from Nginx to `http://127.0.0.1:5000`.

### Web admin

1. Install dependencies in `web-admin`.
2. Run `npm run build`.
3. Serve the generated assets through Nginx.

### Mobile

1. Install Expo dependencies in `mobile`.
2. Replace the demo auth state with API-backed persistence.
3. Build with EAS for Android and iOS when PHASE 2 security hardening is added.
