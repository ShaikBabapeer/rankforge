USE rankforge;

ALTER TABLE tests
  ADD COLUMN IF NOT EXISTS exam_category ENUM('eamcet', 'neet', 'jee_mains') NOT NULL DEFAULT 'eamcet' AFTER test_type,
  ADD COLUMN IF NOT EXISTS schedule_date DATE NULL AFTER total_questions,
  ADD COLUMN IF NOT EXISTS generated_by_system TINYINT(1) NOT NULL DEFAULT 0 AFTER is_published,
  ADD COLUMN IF NOT EXISTS instructions_text TEXT NULL AFTER generated_by_system;

ALTER TABLE test_attempts
  ADD COLUMN IF NOT EXISTS review_payload_json JSON NULL AFTER answer_payload_json;

ALTER TABLE results
  ADD COLUMN IF NOT EXISTS accuracy_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00 AFTER score_percentage,
  ADD COLUMN IF NOT EXISTS result_breakdown_json JSON NULL AFTER accuracy_percentage;

CREATE TABLE IF NOT EXISTS test_sections (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  test_id BIGINT NOT NULL,
  subject_id BIGINT NULL,
  title VARCHAR(120) NOT NULL,
  display_order INT NOT NULL DEFAULT 1,
  total_questions INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_test_sections_test FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_sections_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
  INDEX idx_test_sections_test (test_id),
  INDEX idx_test_sections_display (test_id, display_order)
);

CREATE TABLE IF NOT EXISTS test_section_questions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  section_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  source_question_id BIGINT NULL,
  subject_id BIGINT NULL,
  chapter_id BIGINT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_test_section_questions_section FOREIGN KEY (section_id) REFERENCES test_sections(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_section_questions_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_section_questions_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
  CONSTRAINT fk_test_section_questions_chapter FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE SET NULL,
  INDEX idx_test_section_questions_section (section_id),
  INDEX idx_test_section_questions_question (question_id)
);

CREATE TABLE IF NOT EXISTS test_chapter_maps (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  test_id BIGINT NOT NULL,
  chapter_id BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_test_chapter_maps_test FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_chapter_maps_chapter FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
  UNIQUE KEY uq_test_chapter_maps (test_id, chapter_id),
  INDEX idx_test_chapter_maps_chapter (chapter_id)
);
