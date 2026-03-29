# PHASE 1 API and Architecture

## System boundaries

- Student experience is mobile-first in Expo React Native.
- College Admin and Super Admin primarily use the web dashboard.
- One shared Express API powers all clients.
- MySQL stores multi-tenant college, user, subject, chapter, and test data.

## Folder structure

```text
backend/
  docs/
  sql/
  src/
    config/
    controllers/
    middlewares/
    routes/
    utils/
mobile/
  src/
    components/
    context/
    navigation/
    screens/
web-admin/
  src/
    components/
    layouts/
    pages/
    services/
```

## API routes

### Auth

- `POST /api/auth/register/student`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `GET /api/auth/me`

### Dashboard

- `GET /api/dashboard`

### Colleges and student management

- `GET /api/colleges`
- `POST /api/colleges`
- `POST /api/colleges/students`
- `GET /api/colleges/students`

### Subject and chapter management

- `GET /api/subjects`
- `POST /api/subjects`
- `POST /api/subjects/chapters`
- `PUT /api/subjects/chapters/:id`

### Chapter tests

- `GET /api/tests/chapter`
- `POST /api/tests/chapter`
- `GET /api/tests/:testId/start`
- `POST /api/tests/:testId/submit`

## Sample payloads

### Register student

```json
{
  "name": "Akhil Reddy",
  "email": "akhil@example.com",
  "password": "StrongPass123",
  "collegeCode": "RANK-001"
}
```

### Create chapter test

```json
{
  "title": "Kinematics Basics",
  "chapterId": 4,
  "durationMinutes": 30,
  "totalQuestions": 10,
  "questions": [
    {
      "questionText": "What is the SI unit of acceleration?",
      "optionA": "m/s",
      "optionB": "m/s^2",
      "optionC": "km/h",
      "optionD": "N",
      "correctOption": "B"
    }
  ]
}
```

## Mobile-first UI layout notes

- Student app uses bottom navigation for Home, Tests, Results, and Profile.
- Dashboard cards are compact, thumb-friendly, and stacked for small screens.
- Test-taking screen uses a sticky timer and one-question focus layout for mobile clarity.
- Admin web dashboards collapse from 4-card rows on desktop to 2-card rows on tablet and single-column on mobile.

## PHASE 1 deployment notes

1. Provision a VPS with Node.js 20+, MySQL 8+, and Nginx.
2. Run the SQL schema before booting the API.
3. Configure `.env` and reverse proxy `/api` traffic to Express.
4. Build and serve `web-admin` as static assets.
5. Publish the Expo app through EAS or run in dev mode during QA.
