# PHASE 2 Security QA

## Manual testing flow

1. Apply `backend/sql/phase2_security_migration.sql`.
2. Start a chapter test and confirm a `test_attempts` row is created.
3. Start the same test again and confirm question order differs.
4. Trigger one tab switch or app leave event and confirm warning 1.
5. Trigger the second event and confirm final warning.
6. Trigger the third event and confirm automatic submission.
7. Repeat with timer expiry and confirm `auto_submit_reason = timer_expired`.
8. Exit fullscreen on web and confirm warning feedback without immediate submission.

## Expected records

- `test_attempts.warning_count` increments on tab or app switches.
- `test_attempts.fullscreen_exit_count` increments on web fullscreen exits.
- `test_attempt_events` stores every security incident and submit reason.
- `results.test_attempt_id` links the scored result back to the secure attempt.

## Deployment notes

- Make sure reverse proxies do not strip auth headers on secure attempt routes.
- Use HTTPS in production so fullscreen and browser policies behave consistently.
- Keep server time in sync with NTP because attempt expiry depends on accurate timestamps.
