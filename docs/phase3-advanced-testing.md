# PHASE 3 QA and Deployment Notes

## Manual QA flow

1. Apply `backend/sql/phase3_advanced_tests.sql`.
2. Ensure there are enough published chapter-test questions in Physics, Chemistry, Mathematics, and Biology.
3. Generate one daily, one weekly, and one mock test.
4. Confirm `test_sections` and `test_section_questions` are populated.
5. Start a generated mock test and verify section data is returned.
6. Save review markers and confirm `test_attempts.review_payload_json` updates.
7. Submit and confirm `results.accuracy_percentage` and `results.result_breakdown_json` are stored.
8. Open analytics routes and confirm weak chapters, rank, and leaderboard data resolve.

## Expected behavior

- daily tests are short and mixed
- weekly tests are medium-length and mixed
- mock tests are section-based and include review workflows
- student analytics expose score, accuracy, time, weak chapters, and rank
- leaderboard route exposes student and college rankings

## Operational notes

- generation endpoints should eventually be called by a scheduler or automation once PHASE 4 notifications are added
- question bank depth matters: mocks degrade in quality if there are too few source questions per subject
- section mappings should be treated as source-of-truth for mock navigation and breakdown analytics
