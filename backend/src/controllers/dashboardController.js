const pool = require('../config/db');
const roles = require('../config/roles');

const getDashboard = async (req, res, next) => {
  try {
    if (req.user.role === roles.STUDENT) {
      const [summaryRows] = await pool.query(
        `SELECT
          COUNT(CASE WHEN test_type = 'daily' THEN 1 END) AS daily_tests,
          COUNT(CASE WHEN test_type = 'weekly' THEN 1 END) AS weekly_tests,
          COUNT(CASE WHEN test_type = 'mock' THEN 1 END) AS mock_tests
         FROM tests
         WHERE is_published = 1`
      );

      const [performanceRows] = await pool.query(
        `SELECT
          COUNT(*) AS attempted_tests,
          IFNULL(ROUND(AVG(score_percentage), 2), 0) AS average_score,
          IFNULL(ROUND(AVG(accuracy_percentage), 2), 0) AS average_accuracy
         FROM results
         WHERE user_id = ?`,
        [req.user.id]
      );

      const [recentRows] = await pool.query(
        `SELECT
            r.id,
            r.score_percentage,
            r.result_breakdown_json,
            t.title,
            t.test_type
         FROM results r
         INNER JOIN tests t ON t.id = r.test_id
         WHERE r.user_id = ?
         ORDER BY r.created_at DESC
         LIMIT 5`,
        [req.user.id]
      );

      const [rankRows] = await pool.query(
        `SELECT
            u.id,
            AVG(r.score_percentage) AS average_score
         FROM users u
         INNER JOIN results r ON r.user_id = u.id
         WHERE u.role = 'student'
         GROUP BY u.id
         ORDER BY average_score DESC`
      );

      const weakChapterMap = new Map();
      recentRows.forEach((row) => {
        const parsed = row.result_breakdown_json ? JSON.parse(row.result_breakdown_json) : { chapterBreakdown: [] };
        (parsed.chapterBreakdown || []).forEach((chapter) => {
          if (!weakChapterMap.has(chapter.name)) {
            weakChapterMap.set(chapter.name, { totalAttempted: 0, totalCorrect: 0 });
          }

          const bucket = weakChapterMap.get(chapter.name);
          bucket.totalAttempted += chapter.attemptedQuestions || 0;
          bucket.totalCorrect += chapter.correctAnswers || 0;
        });
      });

      const weakChapters = Array.from(weakChapterMap.entries())
        .map(([name, stats]) => ({
          name,
          accuracy: stats.totalAttempted
            ? Number(((stats.totalCorrect / stats.totalAttempted) * 100).toFixed(2))
            : 0
        }))
        .sort((left, right) => left.accuracy - right.accuracy)
        .slice(0, 3);

      return res.json({
        role: roles.STUDENT,
        cards: {
          dailyTest: summaryRows[0].daily_tests,
          weeklyTest: summaryRows[0].weekly_tests,
          mockTests: summaryRows[0].mock_tests,
          performanceSummary: performanceRows[0]
        },
        insights: {
          rank: rankRows.findIndex((row) => Number(row.id) === Number(req.user.id)) + 1 || null,
          weakChapters,
          recentResults: recentRows.map((row) => ({
            id: row.id,
            title: row.title,
            testType: row.test_type,
            scorePercentage: Number(row.score_percentage)
          }))
        }
      });
    }

    if (req.user.role === roles.COLLEGE_ADMIN) {
      const [statsRows] = await pool.query(
        `SELECT
          COUNT(DISTINCT u.id) AS total_students,
          COUNT(DISTINCT r.id) AS test_participation,
          IFNULL(ROUND(AVG(r.score_percentage), 2), 0) AS performance_reports
         FROM users u
         LEFT JOIN results r ON r.user_id = u.id
         WHERE u.college_id = ? AND u.role = 'student'`,
        [req.user.college_id]
      );

      return res.json({
        role: roles.COLLEGE_ADMIN,
        cards: statsRows[0]
      });
    }

    const [systemRows] = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM colleges WHERE is_active = 1) AS total_colleges,
        (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = 1) AS active_students,
        (SELECT COUNT(*) FROM results) AS system_statistics`
    );

    return res.json({
      role: roles.SUPER_ADMIN,
      cards: systemRows[0]
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboard
};
