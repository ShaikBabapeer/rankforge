USE rankforge;

CREATE TABLE IF NOT EXISTS test_attempts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  test_id BIGINT NOT NULL,
  status ENUM('in_progress', 'submitted', 'auto_submitted', 'expired') NOT NULL DEFAULT 'in_progress',
  warning_count INT NOT NULL DEFAULT 0,
  fullscreen_exit_count INT NOT NULL DEFAULT 0,
  question_payload_json JSON NOT NULL,
  answer_payload_json JSON NULL,
  auto_submit_reason VARCHAR(64) NULL,
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  submitted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_test_attempts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_attempts_test FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  INDEX idx_test_attempts_user_test (user_id, test_id),
  INDEX idx_test_attempts_status (status),
  INDEX idx_test_attempts_expiry (expires_at)
);

CREATE TABLE IF NOT EXISTS test_attempt_events (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  test_attempt_id BIGINT NOT NULL,
  event_type ENUM('tab_switch', 'fullscreen_exit', 'timer_expired', 'manual_submit', 'auto_submit') NOT NULL,
  warning_after_event INT NOT NULL DEFAULT 0,
  metadata_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_test_attempt_events_attempt FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
  INDEX idx_test_attempt_events_attempt (test_attempt_id),
  INDEX idx_test_attempt_events_type (event_type)
);

ALTER TABLE results
  ADD COLUMN IF NOT EXISTS test_attempt_id BIGINT NULL AFTER test_id;

ALTER TABLE results
  ADD INDEX idx_results_test_attempt (test_attempt_id);

ALTER TABLE results
  ADD CONSTRAINT fk_results_attempt FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE SET NULL;
