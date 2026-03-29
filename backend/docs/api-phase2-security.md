# PHASE 2 Secure Exam System

## Purpose

PHASE 2 upgrades the basic chapter-test flow into a secure attempt lifecycle with:

- randomized question order per attempt
- randomized option order per question
- tab/app switch warning tracking
- fullscreen exit tracking
- timer-driven auto submission
- persistent answer snapshots for secure auto-submit

## Database additions

Run [phase2_security_migration.sql](C:\Users\babap\OneDrive\Documents\New project\backend\sql\phase2_security_migration.sql) after PHASE 1 schema setup.

### New tables

- `test_attempts`
- `test_attempt_events`

### Extended table

- `results.test_attempt_id`

## Attempt lifecycle

1. Student starts test with `GET /api/tests/:testId/start`
2. Backend creates a randomized `test_attempts` row
3. Client stores answers through `PATCH /api/tests/attempts/:attemptId/progress`
4. Client reports security violations through `POST /api/tests/attempts/:attemptId/security-event`
5. Client submits manually or on timeout through:
   - `POST /api/tests/attempts/:attemptId/submit`
   - `POST /api/tests/attempts/:attemptId/timeout`

## Route contract

### Start secure attempt

`GET /api/tests/:testId/start`

Response fields:

- `attemptId`
- `maxWarnings`
- `test.securityMode`
- randomized `questions`

### Save progress

`PATCH /api/tests/attempts/:attemptId/progress`

```json
{
  "answers": [
    {
      "questionId": 14,
      "selectedOptionId": "2f1b9a7a-53b8-43d2-bca2-3e4b7b190488"
    }
  ]
}
```

### Report security event

`POST /api/tests/attempts/:attemptId/security-event`

```json
{
  "eventType": "tab_switch",
  "metadata": {
    "source": "visibilitychange"
  }
}
```

Behavior:

- first tab switch: warning
- second tab switch: final warning
- third tab switch: auto-submit
- fullscreen exits: tracked and warned

### Manual or timed submit

`POST /api/tests/attempts/:attemptId/submit`

`POST /api/tests/attempts/:attemptId/timeout`

## Frontend expectations

### Web

- use `visibilitychange`
- use Fullscreen API
- block `copy`, `paste`, `cut`, `contextmenu`, `selectstart`
- keep countdown timer local and report timeout immediately

### Mobile

- use `AppState`
- keep countdown timer local
- submit automatically on third app switch or timer end

## QA focus

- warning count persists on the attempt row
- randomization differs between fresh attempts
- auto-submit uses last saved answers
- manual submit after expiry is converted to auto-submit
