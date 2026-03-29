const pool = require('../config/db');

const average = (values) => {
  if (!values.length) {
    return 0;
  }

  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2));
};

const getStudentAnalytics = async (req, res, next) => {
  try {
    const [resultRows] = await pool.query(
      `SELECT
          r.id,
          r.score_percentage,
          r.accuracy_percentage,
          r.time_taken_seconds,
          r.result_breakdown_json,
          r.created_at,
          t.title,
          t.test_type,
          t.exam_category
       FROM results r
       INNER JOIN tests t ON t.id = r.test_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    const chapterMap = new Map();
    resultRows.forEach((result) => {
      const breakdown = result.result_breakdown_json
        ? JSON.parse(result.result_breakdown_json)
        : { chapterBreakdown: [] };

      (breakdown.chapterBreakdown || []).forEach((chapter) => {
        if (!chapterMap.has(chapter.name)) {
          chapterMap.set(chapter.name, {
            name: chapter.name,
            attemptedQuestions: 0,
            correctAnswers: 0,
            accuracyPercentage: 0
          });
        }

        const bucket = chapterMap.get(chapter.name);
        bucket.attemptedQuestions += chapter.attemptedQuestions || 0;
        bucket.correctAnswers += chapter.correctAnswers || 0;
        bucket.accuracyPercentage = bucket.attemptedQuestions
          ? Number(((bucket.correctAnswers / bucket.attemptedQuestions) * 100).toFixed(2))
          : 0;
      });
    });

    const [rankRows] = await pool.query(
      `SELECT
          u.id AS user_id,
          u.name,
          AVG(r.score_percentage) AS average_score
       FROM users u
       INNER JOIN results r ON r.user_id = u.id
       WHERE u.role = 'student'
       GROUP BY u.id
       ORDER BY average_score DESC, u.name ASC`
    );

    const rank = rankRows.findIndex((row) => Number(row.user_id) === Number(req.user.id)) + 1;

    return res.json({
      summary: {
        testsTaken: resultRows.length,
        averageScore: average(resultRows.map((row) => Number(row.score_percentage))),
        averageAccuracy: average(resultRows.map((row) => Number(row.accuracy_percentage))),
        averageTimeMinutes: average(resultRows.map((row) => Number(row.time_taken_seconds) / 60)),
        rank: rank || null
      },
      weakChapters: Array.from(chapterMap.values())
        .sort((left, right) => left.accuracyPercentage - right.accuracyPercentage)
        .slice(0, 5),
      recentResults: resultRows.slice(0, 8).map((row) => ({
        id: row.id,
        title: row.title,
        testType: row.test_type,
        examCategory: row.exam_category,
        scorePercentage: Number(row.score_percentage),
        accuracyPercentage: Number(row.accuracy_percentage),
        createdAt: row.created_at
      })),
      leaderboardPreview: rankRows.slice(0, 5).map((row, index) => ({
        rank: index + 1,
        userId: row.user_id,
        name: row.name,
        averageScore: Number(Number(row.average_score).toFixed(2))
      }))
    });
  } catch (error) {
    return next(error);
  }
};

const getLeaderboards = async (req, res, next) => {
  try {
    const [studentRows] = await pool.query(
      `SELECT
          u.id AS user_id,
          u.name,
          c.name AS college_name,
          AVG(r.score_percentage) AS average_score,
          AVG(r.accuracy_percentage) AS average_accuracy,
          COUNT(r.id) AS tests_taken
       FROM users u
       INNER JOIN results r ON r.user_id = u.id
       LEFT JOIN colleges c ON c.id = u.college_id
       WHERE u.role = 'student'
       GROUP BY u.id, u.name, c.name
       ORDER BY average_score DESC, average_accuracy DESC, tests_taken DESC
       LIMIT 20`
    );

    const [collegeRows] = await pool.query(
      `SELECT
          c.id AS college_id,
          c.name,
          AVG(r.score_percentage) AS average_score,
          AVG(r.accuracy_percentage) AS average_accuracy,
          COUNT(DISTINCT u.id) AS active_students
       FROM colleges c
       INNER JOIN users u ON u.college_id = c.id AND u.role = 'student'
       INNER JOIN results r ON r.user_id = u.id
       GROUP BY c.id, c.name
       ORDER BY average_score DESC, average_accuracy DESC, active_students DESC
       LIMIT 10`
    );

    const [topResults] = await pool.query(
      `SELECT
          r.id,
          u.name AS student_name,
          t.title,
          r.score_percentage,
          r.accuracy_percentage,
          r.created_at
       FROM results r
       INNER JOIN users u ON u.id = r.user_id
       INNER JOIN tests t ON t.id = r.test_id
       ORDER BY r.score_percentage DESC, r.accuracy_percentage DESC, r.created_at DESC
       LIMIT 10`
    );

    return res.json({
      studentRankings: studentRows.map((row, index) => ({
        rank: index + 1,
        userId: row.user_id,
        name: row.name,
        collegeName: row.college_name,
        averageScore: Number(Number(row.average_score).toFixed(2)),
        averageAccuracy: Number(Number(row.average_accuracy).toFixed(2)),
        testsTaken: row.tests_taken
      })),
      collegeRankings: collegeRows.map((row, index) => ({
        rank: index + 1,
        collegeId: row.college_id,
        name: row.name,
        averageScore: Number(Number(row.average_score).toFixed(2)),
        averageAccuracy: Number(Number(row.average_accuracy).toFixed(2)),
        activeStudents: row.active_students
      })),
      topPerformers: topResults.map((row) => ({
        resultId: row.id,
        studentName: row.student_name,
        title: row.title,
        scorePercentage: Number(row.score_percentage),
        accuracyPercentage: Number(row.accuracy_percentage),
        createdAt: row.created_at
      }))
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getLeaderboards,
  getStudentAnalytics
};
