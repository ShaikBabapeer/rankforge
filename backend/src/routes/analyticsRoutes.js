const express = require('express');
const controller = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const roles = require('../config/roles');

const router = express.Router();

router.get(
  '/student',
  authenticate,
  authorize(roles.STUDENT),
  controller.getStudentAnalytics
);
router.get(
  '/leaderboard',
  authenticate,
  authorize(roles.STUDENT, roles.COLLEGE_ADMIN, roles.SUPER_ADMIN),
  controller.getLeaderboards
);

module.exports = router;
