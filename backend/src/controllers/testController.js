const pool = require('../config/db');
const {
  MAX_TAB_WARNINGS,
  buildAttemptQuestions,
  gradeAttemptPayload,
  normalizeAnswerPayload,
  parseJsonField
} = require('../utils/examSecurity');
const {
  createGeneratedTitle,
  pickQuestionsForBlueprint
} = require('../utils/testBlueprints');

const serializeResult = (row) => ({
  resultId: row.id,
  totalQuestions: row.total_questions,
  correctAnswers: row.correct_answers,
  wrongAnswers: row.wrong_answers,
  unanswered: row.unanswered,
  scorePercentage: Number(row.score_percentage),
  accuracyPercentage: Number(row.accuracy_percentage || 0),
  timeTakenSeconds: row.time_taken_seconds,
  breakdown: parseJsonField(row.result_breakdown_json, {
    sectionBreakdown: [],
    chapterBreakdown: []
  })
});

const getAttemptById = async (executor, attemptId, userId, lock = false) => {
  const lockClause = lock ? ' FOR UPDATE' : '';
  const [rows] = await executor.query(
    `SELECT * FROM test_attempts WHERE id = ? AND user_id = ? LIMIT 1${lockClause}`,
    [attemptId, userId]
  );

  return rows[0] || null;
};

const getExistingResultForAttempt = async (executor, attemptId) => {
  const [rows] = await executor.query(
    `SELECT id, total_questions, correct_answers, wrong_answers, unanswered, score_percentage, accuracy_percentage, result_breakdown_json, time_taken_seconds
     FROM results
     WHERE test_attempt_id = ?
     LIMIT 1`,
    [attemptId]
  );

  return rows[0] || null;
};

const getDetailedQuestionRows = async (executor, testId) => {
  const [rows] = await executor.query(
    `SELECT
        q.id,
        q.question_text,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.correct_option,
        COALESCE(tsq.subject_id, base_subject.id) AS subject_id,
        COALESCE(tsq.chapter_id, base_chapter.id) AS chapter_id,
        ts.id AS section_id,
        ts.title AS section_title,
        ts.display_order AS section_order,
        COALESCE(section_subject.name, base_subject.name) AS subject_name,
        COALESCE(section_chapter.name, base_chapter.name) AS chapter_name
     FROM questions q
     INNER JOIN tests base_test ON base_test.id = q.test_id
     INNER JOIN chapters base_chapter ON base_chapter.id = base_test.chapter_id
     INNER JOIN subjects base_subject ON base_subject.id = base_chapter.subject_id
     LEFT JOIN test_section_questions tsq ON tsq.question_id = q.id
     LEFT JOIN test_sections ts ON ts.id = tsq.section_id
     LEFT JOIN subjects section_subject ON section_subject.id = tsq.subject_id
     LEFT JOIN chapters section_chapter ON section_chapter.id = tsq.chapter_id
     WHERE q.test_id = ?
     ORDER BY COALESCE(ts.display_order, 999), q.id ASC`,
    [testId]
  );

  return rows;
};

const getSectionsForTest = async (executor, testId) => {
  const [rows] = await executor.query(
    `SELECT ts.id, ts.title, ts.display_order, ts.total_questions, ts.subject_id, s.name AS subject_name
     FROM test_sections ts
     LEFT JOIN subjects s ON s.id = ts.subject_id
     WHERE ts.test_id = ?
     ORDER BY ts.display_order ASC`,
    [testId]
  );

  return rows;
};

const logAttemptEvent = async (executor, attemptId, eventType, warningCount, metadata = null) => {
  await executor.query(
    `INSERT INTO test_attempt_events (test_attempt_id, event_type, warning_after_event, metadata_json)
     VALUES (?, ?, ?, ?)`,
    [attemptId, eventType, warningCount, metadata ? JSON.stringify(metadata) : null]
  );
};

const finalizeAttempt = async (connection, attempt, options = {}) => {
  const existingResult = await getExistingResultForAttempt(connection, attempt.id);
  if (existingResult) {
    return {
      alreadySubmitted: true,
      status: attempt.status,
      result: serializeResult(existingResult)
    };
  }

  const questions = parseJsonField(attempt.question_payload_json, []);
  const answers = normalizeAnswerPayload(
    options.answers || parseJsonField(attempt.answer_payload_json, [])
  );
  const graded = gradeAttemptPayload(questions, answers);
  const breakdown = {
    sectionBreakdown: graded.sectionBreakdown,
    chapterBreakdown: graded.chapterBreakdown
  };
  const submittedAt = options.submittedAt || new Date();
  const computedTimeTaken = Math.max(
    0,
    Math.floor((submittedAt.getTime() - new Date(attempt.started_at).getTime()) / 1000)
  );
  const timeTakenSeconds =
    typeof options.timeTakenSeconds === 'number' ? options.timeTakenSeconds : computedTimeTaken;
  const status = options.status || 'submitted';

  const [result] = await connection.query(
    `INSERT INTO results
     (user_id, test_id, test_attempt_id, total_questions, correct_answers, wrong_answers, unanswered, score_percentage, accuracy_percentage, result_breakdown_json, time_taken_seconds)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      attempt.user_id,
      attempt.test_id,
      attempt.id,
      graded.totalQuestions,
      graded.correctAnswers,
      graded.wrongAnswers,
      graded.unanswered,
      graded.scorePercentage,
      graded.accuracyPercentage,
      JSON.stringify(breakdown),
      timeTakenSeconds
    ]
  );

  await connection.query(
    `UPDATE test_attempts
     SET status = ?, submitted_at = ?, auto_submit_reason = ?, answer_payload_json = ?, review_payload_json = ?, warning_count = ?, fullscreen_exit_count = ?
     WHERE id = ?`,
    [
      status,
      submittedAt,
      options.autoSubmitReason || null,
      JSON.stringify(answers),
      JSON.stringify(options.reviewQuestionIds ?? parseJsonField(attempt.review_payload_json, [])),
      options.warningCount ?? attempt.warning_count,
      options.fullscreenExitCount ?? attempt.fullscreen_exit_count,
      attempt.id
    ]
  );

  return {
    alreadySubmitted: false,
    status,
    result: {
      resultId: result.insertId,
      totalQuestions: graded.totalQuestions,
      correctAnswers: graded.correctAnswers,
      wrongAnswers: graded.wrongAnswers,
      unanswered: graded.unanswered,
      scorePercentage: graded.scorePercentage,
      accuracyPercentage: graded.accuracyPercentage,
      breakdown,
      timeTakenSeconds
    }
  };
};

const listAdvancedTests = async (req, res, next) => {
  try {
    const testType = req.query.type || 'daily';
    const examCategory = req.query.examCategory || 'eamcet';
    const [rows] = await pool.query(
      `SELECT
          t.id,
          t.title,
          t.test_type,
          t.exam_category,
          t.duration_minutes,
          t.total_questions,
          t.schedule_date,
          t.generated_by_system,
          GROUP_CONCAT(DISTINCT ts.title ORDER BY ts.display_order SEPARATOR ' | ') AS section_titles
       FROM tests t
       LEFT JOIN test_sections ts ON ts.test_id = t.id
       WHERE t.is_published = 1
         AND t.test_type = ?
         AND t.exam_category = ?
       GROUP BY t.id
       ORDER BY COALESCE(t.schedule_date, DATE(t.created_at)) DESC, t.created_at DESC`,
      [testType, examCategory]
    );

    return res.json({
      testType,
      examCategory,
      tests: rows.map((row) => ({
        ...row,
        securityMode: 'strict'
      }))
    });
  } catch (error) {
    return next(error);
  }
};

const listStudentTestFeed = async (req, res, next) => {
  try {
    const examCategory = req.query.examCategory || 'eamcet';
    const [rows] = await pool.query(
      `SELECT
          t.id,
          t.title,
          t.test_type,
          t.exam_category,
          t.duration_minutes,
          t.total_questions,
          t.schedule_date,
          ch.name AS chapter_name
       FROM tests t
       LEFT JOIN chapters ch ON ch.id = t.chapter_id
       WHERE t.is_published = 1
         AND t.exam_category = ?
       ORDER BY
         CASE t.test_type
           WHEN 'daily' THEN 1
           WHEN 'weekly' THEN 2
           WHEN 'mock' THEN 3
           ELSE 4
         END,
         COALESCE(t.schedule_date, DATE(t.created_at)) DESC,
         t.created_at DESC`,
      [examCategory]
    );

    const grouped = rows.reduce(
      (accumulator, row) => {
        const key = row.test_type === 'chapter' ? 'chapter' : row.test_type;
        accumulator[key].push({
          ...row,
          securityMode: 'strict'
        });
        return accumulator;
      },
      { daily: [], weekly: [], mock: [], chapter: [] }
    );

    return res.json({
      examCategory,
      feed: grouped
    });
  } catch (error) {
    return next(error);
  }
};

const generateAdvancedTest = async (req, res, next) => {
  try {
    const testType = req.params.type;
    const examCategory = req.body.examCategory || 'eamcet';
    const scheduleDate = req.body.scheduleDate || new Date().toISOString().slice(0, 10);
    const forceRegenerate = Boolean(req.body.forceRegenerate);

    if (!['daily', 'weekly', 'mock'].includes(testType)) {
      return res.status(400).json({ message: 'Only daily, weekly, and mock generation is supported.' });
    }

    const [existing] = await pool.query(
      `SELECT id, title
       FROM tests
       WHERE test_type = ? AND exam_category = ? AND schedule_date = ?
       LIMIT 1`,
      [testType, examCategory, scheduleDate]
    );

    if (existing.length && !forceRegenerate) {
      return res.status(409).json({
        message: 'A generated test already exists for this date and exam category.',
        existingTest: existing[0]
      });
    }

    const [questionBank] = await pool.query(
      `SELECT
          q.id AS source_question_id,
          q.question_text,
          q.option_a,
          q.option_b,
          q.option_c,
          q.option_d,
          q.correct_option,
          q.explanation,
          s.id AS subject_id,
          s.name AS subject_name,
          ch.id AS chapter_id,
          ch.name AS chapter_name
       FROM questions q
       INNER JOIN tests source_test ON source_test.id = q.test_id
       INNER JOIN chapters ch ON ch.id = source_test.chapter_id
       INNER JOIN subjects s ON s.id = ch.subject_id
       WHERE source_test.is_published = 1`
    );

    const { config, selectedQuestions, sectionPlan } = pickQuestionsForBlueprint(
      questionBank,
      examCategory,
      testType
    );

    if (!selectedQuestions.length) {
      return res.status(400).json({
        message: 'Not enough question-bank data exists yet. Create more chapter tests first.'
      });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      if (existing.length && forceRegenerate) {
        await connection.query('DELETE FROM tests WHERE id = ?', [existing[0].id]);
      }

      const [testResult] = await connection.query(
        `INSERT INTO tests
         (title, chapter_id, test_type, exam_category, duration_minutes, total_questions, schedule_date, is_published, generated_by_system, instructions_text, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)`,
        [
          createGeneratedTitle(examCategory, testType, scheduleDate),
          selectedQuestions[0].chapter_id,
          testType,
          examCategory,
          config.durationMinutes,
          selectedQuestions.length,
          scheduleDate,
          'Secure exam mode is mandatory. Use section navigation, mark review items, and submit only after final verification.',
          req.user.id
        ]
      );

      const sectionIdByTitle = new Map();

      for (const section of sectionPlan) {
        const subjectSource = selectedQuestions.find((item) => item.subject_name === section.subjectName);
        const [sectionResult] = await connection.query(
          `INSERT INTO test_sections (test_id, subject_id, title, display_order, total_questions)
           VALUES (?, ?, ?, ?, ?)`,
          [
            testResult.insertId,
            subjectSource?.subject_id || null,
            section.title,
            section.displayOrder,
            section.totalQuestions
          ]
        );
        sectionIdByTitle.set(section.title, sectionResult.insertId);
      }

      const uniqueChapterIds = [...new Set(selectedQuestions.map((question) => question.chapter_id))];
      for (const chapterId of uniqueChapterIds) {
        await connection.query(
          'INSERT INTO test_chapter_maps (test_id, chapter_id) VALUES (?, ?)',
          [testResult.insertId, chapterId]
        );
      }

      for (const selectedQuestion of selectedQuestions) {
        const [questionResult] = await connection.query(
          `INSERT INTO questions
           (test_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            testResult.insertId,
            selectedQuestion.question_text,
            selectedQuestion.option_a,
            selectedQuestion.option_b,
            selectedQuestion.option_c,
            selectedQuestion.option_d,
            selectedQuestion.correct_option,
            selectedQuestion.explanation || null
          ]
        );

        await connection.query(
          `INSERT INTO test_section_questions
           (section_id, question_id, source_question_id, subject_id, chapter_id)
           VALUES (?, ?, ?, ?, ?)`,
          [
            sectionIdByTitle.get(selectedQuestion.generatedSectionTitle),
            questionResult.insertId,
            selectedQuestion.source_question_id,
            selectedQuestion.subject_id,
            selectedQuestion.chapter_id
          ]
        );
      }

      await connection.commit();

      return res.status(201).json({
        message: `${testType} test generated successfully.`,
        testId: testResult.insertId,
        totalQuestions: selectedQuestions.length,
        sections: sectionPlan
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return next(error);
  }
};

const listChapterTests = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.id, t.title, t.test_type, t.exam_category, t.duration_minutes, t.total_questions,
              s.name AS subject_name, ch.name AS chapter_name
       FROM tests t
       INNER JOIN chapters ch ON ch.id = t.chapter_id
       INNER JOIN subjects s ON s.id = ch.subject_id
       WHERE t.is_published = 1 AND t.test_type = 'chapter'
       ORDER BY t.created_at DESC`
    );

    return res.json({
      tests: rows.map((row) => ({
        ...row,
        securityMode: 'strict'
      }))
    });
  } catch (error) {
    return next(error);
  }
};

const createChapterTest = async (req, res, next) => {
  try {
    const { title, chapterId, durationMinutes, totalQuestions, questions, examCategory } = req.body;

    if (!title || !chapterId || !durationMinutes || !totalQuestions || !Array.isArray(questions) || !questions.length) {
      return res.status(400).json({ message: 'Test metadata and questions are required.' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [testResult] = await connection.query(
        `INSERT INTO tests (title, chapter_id, test_type, exam_category, duration_minutes, total_questions, is_published, created_by)
         VALUES (?, ?, 'chapter', ?, ?, ?, 1, ?)`,
        [title, chapterId, examCategory || 'eamcet', durationMinutes, totalQuestions, req.user.id]
      );

      for (const item of questions) {
        await connection.query(
          `INSERT INTO questions
           (test_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            testResult.insertId,
            item.questionText,
            item.optionA,
            item.optionB,
            item.optionC,
            item.optionD,
            item.correctOption,
            item.explanation || null
          ]
        );
      }

      await connection.commit();
      return res.status(201).json({ message: 'Chapter test created successfully.', testId: testResult.insertId });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return next(error);
  }
};

const startTest = async (req, res, next) => {
  try {
    const { testId } = req.params;
    const [tests] = await pool.query(
      `SELECT id, title, test_type, exam_category, duration_minutes, total_questions, instructions_text
       FROM tests
       WHERE id = ? AND is_published = 1
       LIMIT 1`,
      [testId]
    );

    if (!tests.length) {
      return res.status(404).json({ message: 'Test not found.' });
    }

    const questions = await getDetailedQuestionRows(pool, testId);
    const persistedSections = await getSectionsForTest(pool, testId);
    const { publicQuestions, secureQuestions, sections } = buildAttemptQuestions(questions);
    const expiresAt = new Date(Date.now() + tests[0].duration_minutes * 60 * 1000);
    const [attempt] = await pool.query(
      `INSERT INTO test_attempts
       (user_id, test_id, status, warning_count, fullscreen_exit_count, expires_at, question_payload_json, answer_payload_json, review_payload_json)
       VALUES (?, ?, 'in_progress', 0, 0, ?, ?, '[]', '[]')`,
      [req.user.id, testId, expiresAt, JSON.stringify(secureQuestions)]
    );

    return res.json({
      attemptId: attempt.insertId,
      maxWarnings: MAX_TAB_WARNINGS,
      test: {
        ...tests[0],
        securityMode: 'strict',
        expiresAt: expiresAt.toISOString()
      },
      sections: persistedSections.length
        ? persistedSections.map((section) => ({
            id: section.id,
            title: section.title,
            subjectName: section.subject_name,
            totalQuestions: section.total_questions,
            displayOrder: section.display_order
          }))
        : sections,
      questions: publicQuestions,
      reviewQuestionIds: []
    });
  } catch (error) {
    return next(error);
  }
};

const saveAttemptProgress = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers array is required.' });
    }

    const [attempts] = await pool.query(
      'SELECT id, status, expires_at FROM test_attempts WHERE id = ? AND user_id = ? LIMIT 1',
      [attemptId, req.user.id]
    );

    if (!attempts.length) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    if (attempts[0].status !== 'in_progress') {
      return res.status(409).json({ message: 'Attempt is already closed.' });
    }

    await pool.query('UPDATE test_attempts SET answer_payload_json = ? WHERE id = ?', [
      JSON.stringify(normalizeAnswerPayload(answers)),
      attemptId
    ]);

    return res.json({
      message: 'Attempt progress saved.',
      savedAnswers: normalizeAnswerPayload(answers).length
    });
  } catch (error) {
    return next(error);
  }
};

const updateAttemptReviewState = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const questionIds = Array.isArray(req.body.questionIds)
      ? [...new Set(req.body.questionIds.map((value) => Number(value)).filter(Boolean))]
      : null;

    if (!questionIds) {
      return res.status(400).json({ message: 'questionIds must be an array of numeric question ids.' });
    }

    const [attempts] = await pool.query(
      'SELECT id, status FROM test_attempts WHERE id = ? AND user_id = ? LIMIT 1',
      [attemptId, req.user.id]
    );

    if (!attempts.length) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    if (attempts[0].status !== 'in_progress') {
      return res.status(409).json({ message: 'Attempt is already closed.' });
    }

    await pool.query('UPDATE test_attempts SET review_payload_json = ? WHERE id = ?', [
      JSON.stringify(questionIds),
      attemptId
    ]);

    return res.json({
      message: 'Review markers updated.',
      questionIds
    });
  } catch (error) {
    return next(error);
  }
};

const getResultDetail = async (req, res, next) => {
  try {
    const { resultId } = req.params;
    const [rows] = await pool.query(
      `SELECT
          r.*,
          t.title,
          t.test_type,
          t.exam_category
       FROM results r
       INNER JOIN tests t ON t.id = r.test_id
       WHERE r.id = ? AND r.user_id = ?
       LIMIT 1`,
      [resultId, req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Result not found.' });
    }

    return res.json({
      result: {
        ...serializeResult(rows[0]),
        title: rows[0].title,
        testType: rows[0].test_type,
        examCategory: rows[0].exam_category
      }
    });
  } catch (error) {
    return next(error);
  }
};

const submitAttempt = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { answers, timeTakenSeconds } = req.body;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const attempt = await getAttemptById(connection, attemptId, req.user.id, true);
      if (!attempt) {
        await connection.rollback();
        return res.status(404).json({ message: 'Attempt not found.' });
      }

      if (attempt.status !== 'in_progress') {
        const existingResult = await getExistingResultForAttempt(connection, attempt.id);
        await connection.commit();
        return res.json({
          message: 'Attempt already submitted.',
          attemptStatus: attempt.status,
          result: existingResult ? serializeResult(existingResult) : null
        });
      }

      const normalizedAnswers = Array.isArray(answers)
        ? normalizeAnswerPayload(answers)
        : parseJsonField(attempt.answer_payload_json, []);
      const isExpired = new Date(attempt.expires_at).getTime() <= Date.now();
      const outcome = await finalizeAttempt(connection, attempt, {
        answers: normalizedAnswers,
        status: isExpired ? 'auto_submitted' : 'submitted',
        autoSubmitReason: isExpired ? 'timer_expired' : null,
        submittedAt: new Date(),
        timeTakenSeconds:
          typeof timeTakenSeconds === 'number' ? timeTakenSeconds : undefined
      });

      await logAttemptEvent(
        connection,
        attempt.id,
        isExpired ? 'timer_expired' : 'manual_submit',
        attempt.warning_count,
        { source: isExpired ? 'submit_after_expiry' : 'manual_submit' }
      );

      await connection.commit();
      return res.json({
        message: isExpired ? 'Time ended. Test auto-submitted.' : 'Test submitted successfully.',
        autoSubmitted: isExpired,
        attemptStatus: outcome.status,
        result: outcome.result
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return next(error);
  }
};

const recordSecurityEvent = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { eventType, metadata } = req.body;

    if (!['tab_switch', 'fullscreen_exit'].includes(eventType)) {
      return res.status(400).json({ message: 'Unsupported security event type.' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const attempt = await getAttemptById(connection, attemptId, req.user.id, true);
      if (!attempt) {
        await connection.rollback();
        return res.status(404).json({ message: 'Attempt not found.' });
      }

      if (attempt.status !== 'in_progress') {
        const existingResult = await getExistingResultForAttempt(connection, attempt.id);
        await connection.commit();
        return res.json({
          message: 'Attempt already closed.',
          attemptStatus: attempt.status,
          result: existingResult ? serializeResult(existingResult) : null
        });
      }

      if (new Date(attempt.expires_at).getTime() <= Date.now()) {
        const timeoutOutcome = await finalizeAttempt(connection, attempt, {
          status: 'auto_submitted',
          autoSubmitReason: 'timer_expired'
        });
        await logAttemptEvent(connection, attempt.id, 'timer_expired', attempt.warning_count, metadata);
        await connection.commit();
        return res.json({
          message: 'Time ended. Test auto-submitted.',
          autoSubmitted: true,
          attemptStatus: timeoutOutcome.status,
          result: timeoutOutcome.result
        });
      }

      const nextWarningCount =
        eventType === 'tab_switch' ? attempt.warning_count + 1 : attempt.warning_count;
      const nextFullscreenExitCount =
        eventType === 'fullscreen_exit'
          ? attempt.fullscreen_exit_count + 1
          : attempt.fullscreen_exit_count;

      if (eventType === 'tab_switch' && nextWarningCount >= MAX_TAB_WARNINGS) {
        const outcome = await finalizeAttempt(connection, attempt, {
          status: 'auto_submitted',
          autoSubmitReason: 'tab_switch_limit',
          warningCount: nextWarningCount,
          fullscreenExitCount: nextFullscreenExitCount
        });

        await logAttemptEvent(connection, attempt.id, 'tab_switch', nextWarningCount, metadata);
        await logAttemptEvent(connection, attempt.id, 'auto_submit', nextWarningCount, {
          reason: 'tab_switch_limit'
        });
        await connection.commit();

        return res.json({
          message: 'Third tab switch detected. Test auto-submitted.',
          warningCount: nextWarningCount,
          fullscreenExitCount: nextFullscreenExitCount,
          maxWarnings: MAX_TAB_WARNINGS,
          autoSubmitted: true,
          attemptStatus: outcome.status,
          result: outcome.result
        });
      }

      await connection.query(
        'UPDATE test_attempts SET warning_count = ?, fullscreen_exit_count = ? WHERE id = ?',
        [nextWarningCount, nextFullscreenExitCount, attempt.id]
      );

      await logAttemptEvent(connection, attempt.id, eventType, nextWarningCount, metadata);
      await connection.commit();

      const warningMessage =
        eventType === 'tab_switch'
          ? nextWarningCount === 1
            ? 'First warning: tab switch detected.'
            : 'Final warning: another tab switch will auto-submit the test.'
          : 'Fullscreen was exited. Resume fullscreen immediately.';

      return res.json({
        message: warningMessage,
        warningCount: nextWarningCount,
        fullscreenExitCount: nextFullscreenExitCount,
        maxWarnings: MAX_TAB_WARNINGS,
        autoSubmitted: false,
        attemptStatus: 'in_progress'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return next(error);
  }
};

const handleAttemptTimeout = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const attempt = await getAttemptById(connection, attemptId, req.user.id, true);

      if (!attempt) {
        await connection.rollback();
        return res.status(404).json({ message: 'Attempt not found.' });
      }

      const outcome = await finalizeAttempt(connection, attempt, {
        status: 'auto_submitted',
        autoSubmitReason: 'timer_expired'
      });

      await logAttemptEvent(connection, attempt.id, 'timer_expired', attempt.warning_count, {
        source: 'client_timer'
      });
      await connection.commit();

      return res.json({
        message: 'Timer expired. Test auto-submitted.',
        autoSubmitted: true,
        attemptStatus: outcome.status,
        result: outcome.result
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createChapterTest,
  generateAdvancedTest,
  getResultDetail,
  handleAttemptTimeout,
  listAdvancedTests,
  listChapterTests,
  listStudentTestFeed,
  recordSecurityEvent,
  saveAttemptProgress,
  startTest,
  submitAttempt,
  updateAttemptReviewState
};
