# PHASE 3 Advanced Test System

## Scope

PHASE 3 adds:

- auto-generated daily tests
- auto-generated weekly tests
- full mock tests with sections
- mark-for-review persistence
- result breakdowns by section and chapter
- student analytics
- student and college leaderboards

## Database additions

Run [phase3_advanced_tests.sql](C:\Users\babap\OneDrive\Documents\New project\backend\sql\phase3_advanced_tests.sql) after PHASE 2.

### New structures

- `test_sections`
- `test_section_questions`
- `test_chapter_maps`

### Extended structures

- `tests.exam_category`
- `tests.schedule_date`
- `tests.generated_by_system`
- `tests.instructions_text`
- `test_attempts.review_payload_json`
- `results.accuracy_percentage`
- `results.result_breakdown_json`

## Advanced test routes

### Student feed

- `GET /api/tests/feed?examCategory=eamcet`
- `GET /api/tests/advanced?type=daily&examCategory=eamcet`

### Generation

- `POST /api/tests/generate/daily`
- `POST /api/tests/generate/weekly`
- `POST /api/tests/generate/mock`

Sample payload:

```json
{
  "examCategory": "eamcet",
  "scheduleDate": "2026-03-29",
  "forceRegenerate": false
}
```

### Secure attempt updates

- `PATCH /api/tests/attempts/:attemptId/progress`
- `PATCH /api/tests/attempts/:attemptId/review`
- `POST /api/tests/attempts/:attemptId/submit`
- `GET /api/tests/results/:resultId`

## Analytics routes

- `GET /api/analytics/student`
- `GET /api/analytics/leaderboard`

## Generation strategy

Daily, weekly, and mock papers are built from the published chapter-test question bank.

- daily: short mixed drill
- weekly: medium mixed assessment
- mock: section-based exam simulation

The generated test:

1. chooses the exam blueprint by `examCategory`
2. selects questions by subject distribution
3. clones questions into a new test
4. creates `test_sections`
5. maps section-question relationships for section navigation and result breakdown

## Result breakdown shape

Stored in `results.result_breakdown_json`:

```json
{
  "sectionBreakdown": [
    {
      "name": "Physics Section",
      "totalQuestions": 40,
      "attemptedQuestions": 38,
      "correctAnswers": 29
    }
  ],
  "chapterBreakdown": [
    {
      "name": "Kinematics",
      "accuracyPercentage": 72.73
    }
  ]
}
```
